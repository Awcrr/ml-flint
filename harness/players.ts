//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A player is whatever chooses the tokens: a model behind an API, or a fixed script. The harness hands it views
// and it hands back tokens; it never touches the room, so a model player has no way to look behind the views.
//
// A model player is the same for every model: it keeps the conversation, the spend and the transcript, and leaves
// only the API to a backend, which turns the conversation into one request and the response into one Reply.

import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { NUDGE } from './brief.ts';
import type { Model, Rates } from './models.ts';

/** A frame (a JPEG, or a PNG from a build that drew them), and its file in the run's folder (for the transcript). */
export interface Frame {
  image: Buffer;
  file: string;
}

/** What one action produced: the frames taken while the room moved, then the frame at rest (none if the action was
 * refused), and the text that goes with them. */
export interface Seen {
  frames: Frame[];
  text: string;
}

/** One reply: the actions to play, in order, or why the player stopped. */
export interface Move {
  tokens: string[];
  stop?: string;
  /** What the player said or thought on the way, for watching a run; never fed back. */
  note?: string;
  /** What it said, without what it thought: a memo, when it was asked for one. */
  text?: string;
  /** Seconds spent on requests refused as too many or busy, and waiting to send them again, and held for a suite's
   * daily spend limit (holdFor), which are not the model's time. */
  waited?: number;
}

export interface Spend {
  costUsd: number;
  usage: Record<string, number>;
}

export interface Player {
  /** First the opening view; after that, one Seen per action of the last move, in order, and what the harness says
   * after them, if anything (brief.ts): a memo ask, which wants words (`wantsWords`), or after a reply that called no
   * act, that the room is not solved (NOT_SOLVED), which wants an action. */
  next(options: { seen: Seen[]; said?: string; wantsWords?: boolean }): Promise<Move>;
  spend(): Spend;
  /** The conversation so far, with images replaced by their frame files. */
  transcript(): unknown[];
  /** A player going on from this conversation as it stands, on a copy of it, where the backend can carry on from its
   * own state (Backend.fork): for a quiz after play asked a question at a time, each from the play's end. */
  fork?(): Player;
}

/** Tokens as a price list counts them: input not read from the cache, output (thinking included), and cache reads
 * and writes. */
export interface Usage {
  input: number;
  output: number;
  cacheWrite: number;
  cacheRead: number;
}
const KINDS = ['input', 'output', 'cacheWrite', 'cacheRead'] as const;

/** What becomes of old frames as a conversation grows: cleared, as below, or all kept. */
export type OldFrames = 'clear' | 'keep';

/** When old frames are cleared, the same for every model: once a request's prompt passes 100k tokens, the results of
 * all but the last ten actions are emptied, and only in batches of at least 40k tokens, since each clear rewrites the
 * cached conversation. Claude's server does the clearing (claude.ts asks it to); the Gemini backend does its own. */
export const CLEARING = { trigger: 100_000, keep: 10, atLeast: 40_000 };

/** One reply of a model, in the harness's terms. */
export interface Reply {
  /** What it thought, as far as the API shows it (Claude and Gemini give summaries of their thinking). */
  reasoning: string[];
  /** What it said. */
  text: string[];
  /** The actions it asked for, in order. */
  actions: string[];
  /** Why it stopped short: it refused, or ran out of output tokens. */
  stop?: 'refused' | 'cut-off';
  usage: Usage;
  /** The action results a backend cleared from the request that drew this reply, where it clears them itself: how
   * many more, and about how many tokens they took. (Claude's server reports its own clearing in raw; Claude's backend
   * clears only a request that would pass the API's limits, claude.ts.) */
  cleared?: { results: number; tokens: number };
  /** Where the backend had got to once this reply came back (what it had cleared, and what it knew of the last request
   * and of the model's context), which it starts from to go on from this reply in a conversation rebuilt from the
   * record (quiz-after.ts), each backend in its own terms. */
  state?: unknown;
  /** Seconds spent before it on requests refused as too many or busy, and waiting to send them again, and on requests
   * whose prompt was blocked outright and sent again (blocked). */
  waited?: number;
  /** How many times its request's prompt was blocked outright, naming no category, and sent again before it came (Gemini
   * 4 Argon's long conversations, gemini.ts); each was charged, in its usage. */
  blocked?: number;
  /** The response as the API returned it, which the backend sends back on later turns as far as the API needs it
   * (Claude: its content, thinking signatures included; Gemini: its content, thought signatures included). */
  raw: unknown;
}

/** The conversation so far: the opening, then each reply with what its actions produced (fewer than it asked for
 * if the harness stopped part way through), and what the harness said after them, if anything (said: a memo ask).
 * Where a reply came back empty and was asked for again, the nudge it was asked for with follows what it answered,
 * the opening (openingNudge) or a turn's results (nudge), from then on. */
export interface Log {
  opening: Seen;
  openingNudge?: string;
  turns: { reply: Reply; results: Seen[]; said?: string; nudge?: string }[];
}

/** A provider's API: the whole conversation in, as one request, and the model's next reply out. */
export interface Backend {
  /** What every request carries besides the conversation, as the backend sends it, for the transcript. */
  request: object;
  /** The system prompt it sends (brief.ts), the room's own, kept as text in the transcript. */
  system: string;
  reply(log: Log): Promise<Reply>;
  /** A backend in the state this one is in, for a conversation forked from its own (Player.fork). */
  fork?(): Backend;
}

/** The file a suite with a daily spend limit keeps while the spend of the last 24 hours is at it (suite.ts
 * --daily-limit), named by DAILY_HOLD in the environment it starts its runs in. While it is there, a model player
 * sends nothing: it waits before its next request, the room as it was, until the suite takes the file away. The
 * seconds held, which this returns, are not the model's time. */
async function holdFor(): Promise<number> {
  const holdFile = process.env.DAILY_HOLD;
  if (!holdFile || !existsSync(holdFile)) return 0;
  const heldFrom = Date.now();
  try { console.log(`held: ${readFileSync(holdFile, 'utf8').trim()}`); } catch { /* taken away as it was read */ }
  while (existsSync(holdFile)) await new Promise((wake) => setTimeout(wake, 30_000));
  return (Date.now() - heldFrom) / 1000;
}

/** When the time "HH:MM" in UTC next comes after `after` (ms). */
const nextAt = ({ hhmm, after }: { hhmm: string; after: number }): number => {
  const [hours, minutes] = hhmm.split(':').map(Number);
  const at = new Date(after);
  at.setUTCHours(hours, minutes, 0, 0);
  return at.getTime() > after ? at.getTime() : at.getTime() + 24 * 60 * 60 * 1000;
};

/** Wait out a spent budget (Gateway.spent in site.ts): a gateway's budget may be shared, and once others' spend has
 * used it up it comes back only at its reset (Gateway.budgetResetsUtc), so a run refused for it waits until then, and a
 * minute more, before asking again; refused again after that reset, or where the gateway gives none, it asks again
 * every five minutes. The backend counts the time as waiting, not the model's, and the room waits as it was. An eval's
 * runs say so in the file BUDGET_SPENT names in their environment, what they were told and when they will ask again, so
 * that it starts no billed run meanwhile (eval.ts); budgetBack takes the file away. */
export async function waitForBudget({ message, resetsUtc, refusedSince }: { message: string; resetsUtc?: string; refusedSince: number }): Promise<void> {
  const reset = resetsUtc ? nextAt({ hhmm: resetsUtc, after: refusedSince }) + 60_000 : 0;
  const until = Math.max(reset, Date.now() + 5 * 60_000);
  const said = message.replace(/\s+/g, ' ').slice(0, 400);
  const file = process.env.BUDGET_SPENT;
  if (file) {
    // Written whole and then moved into place, since many runs write it and the eval reads it as they do.
    try { writeFileSync(`${file}.${process.pid}`, JSON.stringify({ said, until })); renameSync(`${file}.${process.pid}`, file); } catch { /* the eval looks again */ }
  }
  console.log(`held: the provider's budget is spent; asking again at ${new Date(until).toISOString().slice(0, 16)} UTC: ${said}`);
  await new Promise((wake) => setTimeout(wake, until - Date.now()));
}

/** A request went through after a refusal for a spent budget: the budget is back, so the eval may start runs again. */
export function budgetBack(): void {
  const file = process.env.BUDGET_SPENT;
  if (file) rmSync(file, { force: true });
}

/** A model as a player: its backend, its entry in the model table, its rates, and the conversation, which the
 * harness keeps and only ever appends to. With `resume`, the conversation goes on from a recorded one (quiz-after.ts):
 * its opening and turns, and its last reply, whose results the next call brings. */
export function modelPlayer(id: string, model: Model, rates: Rates, backend: Backend, { resume }: { resume?: { log: Log; last: Reply; from: string } } = {}): Player {
  let log: Log | undefined = resume?.log;
  let last: Reply | undefined = resume?.last;
  const usage = { input: 0, output: 0, cacheWrite: 0, cacheRead: 0, requests: 0, emptyReplies: 0, nudges: 0, waitedSeconds: 0, heldSeconds: 0, blockedPrompts: 0 };
  // The tokens of requests whose prompt passed the price's threshold, which are charged at the rates above it.
  const above: Usage = { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 };
  const charge = (u: Usage, r: Rates) => (u.input * r.input + u.output * r.output + u.cacheWrite * r.cacheWrite + u.cacheRead * r.cacheRead) / 1e6;
  const files = (s: Seen) => ({ text: s.text, frames: s.frames.map((f) => f.file) });
  // The transcript is the same for every model: what every request carries, then the conversation, frames by file.
  // The system prompt is kept as text for reading, whatever the backend made of it.
  const transcript: unknown[] = [{ kind: 'setup', backend: model.backend, model: id, system: backend.system, request: backend.request }];
  // A resumed conversation is in the transcript of the run it came from, which is named instead.
  if (resume) transcript.push({ kind: 'resumed', from: resume.from, turns: resume.log.turns.length + 1 });

  return {
    async next({ seen, said, wantsWords = false }) {
      if (!log) {
        log = { opening: seen[0], turns: [] };
        transcript.push({ kind: 'opening', ...files(seen[0]) });
      } else {
        log.turns.push({ reply: last!, results: seen, said });
        transcript.push({ kind: 'results', seen: seen.map(files), said });
      }

      const count = (u: Usage) => {
        const long = rates.threshold !== undefined && u.input + u.cacheRead + u.cacheWrite > rates.threshold;
        for (const k of KINDS) {
          usage[k] += u[k];
          if (long) above[k] += u[k];
        }
        usage.requests++;
      };
      // A reply with nothing in it, no thinking, no words and no action, where a reply that stops on purpose says why,
      // is asked for again: the same request, up to twice, then once more with NUDGE after what it answered. Opus 5
      // sends such replies at times, two output tokens and the turn ended, deep in a long conversation; the same
      // request sent again most often draws a reply that acts, and the nudge is for the rest. The nudge
      // stays in the conversation, the empty replies are left out of it (an empty turn cannot be sent back), and all
      // are kept in the transcript and counted in the usage. A reply still empty after the nudge ends the run gave-up.
      // After a memo ask, the nudge says the ask again, since the room is no longer waiting for an action.
      const empty = (r: Reply) => !r.stop && !r.actions.length && !r.text.length && !r.reasoning.length;
      const held = await holdFor();
      usage.heldSeconds += held;
      let asked = Date.now();
      let reply = await backend.reply(log);
      let waited = reply.waited ?? 0;
      const empties: { usage: Usage; seconds: number; raw: unknown }[] = [];
      let nudged: string | undefined;
      while (empty(reply) && !nudged) {
        count(reply.usage);
        usage.emptyReplies++;
        empties.push({ usage: reply.usage, seconds: (Date.now() - asked) / 1000 - (reply.waited ?? 0), raw: reply.raw });
        if (empties.length > 2) {
          nudged = said ? `Your reply was empty. ${said}` : NUDGE;
          const newest = log.turns.at(-1);
          if (newest) newest.nudge = nudged;
          else log.openingNudge = nudged;
          usage.nudges++;
        }
        asked = Date.now();
        reply = await backend.reply(log);
        waited += reply.waited ?? 0;
      }
      const seconds = (Date.now() - asked) / 1000 - (reply.waited ?? 0);
      last = reply;
      count(reply.usage);
      usage.waitedSeconds += waited;
      usage.blockedPrompts += reply.blocked ?? 0;

      // A reply with no action gives up, unless the harness asked for words (a memo) and it gave them.
      const answered = wantsWords && reply.text.length > 0;
      const stop = reply.stop ?? (reply.actions.length || answered ? undefined : 'gave-up');
      transcript.push({
        kind: 'reply', reasoning: reply.reasoning, text: reply.text, actions: reply.actions, stop, usage: reply.usage, seconds,
        waited: waited || undefined, held: held || undefined, blocked: reply.blocked, cleared: reply.cleared, state: reply.state, empties: empties.length ? empties : undefined, nudge: nudged, raw: reply.raw,
      });
      const note = [...reply.reasoning, ...reply.text].join('\n\n').trim();
      const text = reply.text.join('\n\n').trim();
      return stop ? { tokens: [], stop, note, text, waited: waited + held } : { tokens: reply.actions, note, text, waited: waited + held };
    },
    spend: () => {
      const below = { ...usage };
      for (const k of KINDS) below[k] -= above[k];
      return { costUsd: charge(below, rates) + (rates.above ? charge(above, rates.above) : 0), usage };
    },
    transcript: () => transcript,
    // Its copy of the conversation is its own; the turns in it are not changed again once added.
    fork: backend.fork && (() => {
      if (!log || !last) throw new Error('a conversation is forked once it has had a reply');
      return modelPlayer(id, model, rates, backend.fork!(), { resume: { log: { ...log, turns: [...log.turns] }, last, from: 'the conversation it was forked from' } });
    }),
  };
}

/** Several conversations as one record, a quiz asked a question at a time in each (quiz.ts, alone): their spend added
 * up and their transcripts one after another, each headed by its place. It plays nothing itself. */
export function together({ players }: { players: Player[] }): Player {
  return {
    async next() { throw new Error('a record of several conversations plays nothing'); },
    spend: () => {
      const usage: Record<string, number> = {};
      for (const { usage: each } of players.map((player) => player.spend())) for (const [key, value] of Object.entries(each)) usage[key] = (usage[key] ?? 0) + value;
      return { costUsd: players.reduce((sum, player) => sum + player.spend().costUsd, 0), usage };
    },
    transcript: () => players.flatMap((player, index) => [{ kind: 'conversation', index }, ...player.transcript()]),
  };
}

/** Plays a fixed list of actions, one per move, then stops: for checking the harness without a model. Asked for
 * words (a memo), it has none. */
export function scriptedPlayer(tokens: string[]): Player {
  let i = 0;
  return {
    async next({ wantsWords }) {
      return !wantsWords && i < tokens.length ? { tokens: [tokens[i++]] } : { tokens: [], stop: 'end-of-script' };
    },
    spend: () => ({ costUsd: 0, usage: {} }),
    transcript: () => [],
  };
}
