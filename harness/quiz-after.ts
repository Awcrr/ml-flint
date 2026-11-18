//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The quiz after play, and part way through it, from plays already made: `node harness/quiz-after.ts <run or suite
// folder>... [--at 100] [--out <folder>] [--concurrency 8] [--spend-limit <usd>] [--void <room>/<question>]...
// [--inexact <room>]... [--together]`. A run's conversation is rebuilt exactly as its model saw it, from its
// transcript (every reply as the API returned it, thinking signatures included, every result's words, and where its
// backend had got to after each reply, Reply.state) and its frames, drawn again by replaying its actions on the build
// it was played on and each checked against the hash the run recorded; then the results of its last move, which the
// play ended before sending, go with the quiz, as a play with --quiz post would have sent them. So the answers are
// those a post run would have given, from one request of prefill, where a fresh play would cost the whole play again.
//
// `--at` says where in each play the quiz is asked, as percentages of its moves: 100 at its end (post, the default),
// and below it part way (mid), from the conversation as it stood after the move that share of the way through
// (rounded, the first at the earliest and the one before the last at the latest), that move's results going with the
// quiz as the next request sent them; `--at 10,20,30,40,50,60,70,80,90,100` asks every tenth of the way and at the
// end. The play itself never saw the quiz, so no cut is told anything by another. Each goes in
// <out>/<condition>/<room>-v<variant>/ (by default <out> is runs/quiz/<model>/<effort>, and the condition post or
// mid-<percent>), with the play's own record of its actions (results.json) for quiz-tally.ts's split by witness, and is
// asked again only if it did not finish or its quiz has changed since.
//
// For a play of any model whose replies say where its backend had got to (Reply.state), and a Claude play from before
// they did, whose backend's clearing is worked out from its replies (claude.ts, clearingAfter). A question whose answer
// the room the run was played on gives otherwise than the quiz does (its checks run on that commit's rooms) is asked
// but not scored: `--void <room>/<question>` leaves it out of the answers, saying so. A room whose frames are not drawn
// alike twice (the shadow rooms: two draws of one view differ by a few levels of a few pixels, PSNR about 60 dB) can
// never match its hashes; `--inexact <room>` takes its frames as drawn again where they differ, as many as there were,
// and the record says how many differed. Each question is asked alone (quiz.ts, alone), from the play's conversation as
// it stood, one after another so that every one after the first reads that conversation from the cache, and no
// question is read beside another; `--together` asks them all in one message.

import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { TUTORIAL_ORDER, variantCount, type RoomFile } from '../src/core/builder.ts';
import { status } from './brief.ts';
import { claudeBackend, clearingAfter, type ClaudeState } from './claude.ts';
import { geminiBackend, type GeminiState } from './gemini.ts';
import { MODELS, ratesOf, type Effort } from './models.ts';
import { openaiBackend, type OpenaiState } from './openai.ts';
import { modelPlayer, together, type Backend, type Frame, type Log, type Player, type Reply, type Seen } from './players.ts';
import { alone, askForAnswers, loadQuiz, marked, orderOf, quizAsk, quizDigest, type Given, type When } from './quiz.ts';
import { openRoom } from './room.ts';
import { store } from './store.ts';

const root = resolve(import.meta.dirname, '..');
const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { at: { type: 'string', default: '100' }, out: { type: 'string' }, concurrency: { type: 'string', default: '8' }, 'spend-limit': { type: 'string' }, void: { type: 'string', multiple: true }, inexact: { type: 'string', multiple: true }, together: { type: 'boolean' }, each: { type: 'boolean' } },
});
function fail(why: string): never { console.error(why); process.exit(2); }
if (!positionals.length) fail('usage: node harness/quiz-after.ts <run or suite folder>... [--at 100] [--out <folder>] [--concurrency 8] [--spend-limit <usd>] [--void <room>/<question>]... [--inexact <room>]... [--together]');
const concurrency = Number(options.concurrency);
const spendLimit = options['spend-limit'] ? Number(options['spend-limit']) : Infinity;
/** Where in each play the quiz is asked, as percentages of its moves (`--at`), 100 at its end. */
const percents = [...new Set(options.at!.split(',').map((percent) => Number(percent.trim())))].sort((first, second) => first - second);
if (percents.some((percent) => !(Number.isInteger(percent) && percent > 0 && percent <= 100))) fail(`--at is whole percentages above 0 and up to 100, such as 10,20,100, not ${options.at}`);
/** The rooms whose frames are taken as drawn again where they differ from the hashes recorded (`--inexact`). */
const inexact = new Set(options.inexact ?? []);
/** The questions not scored, by room: each `--void <room>/<question>`. */
const voided = new Map<string, string[]>();
for (const named of options.void ?? []) {
  const [room, question] = named.split('/');
  if (!room || !question) fail(`--void is <room>/<question>, not ${named}`);
  voided.set(room, [...(voided.get(room) ?? []), question]);
}
if (!(concurrency > 0) || !(spendLimit > 0)) fail('--concurrency and --spend-limit must be positive');

/** Every played run under the folders, found by its run.json beside a transcript, leaving out what a suite keeps
 * beside its runs: the runs it set aside (set-aside/ in a suite's or an eval's folder, .set-aside- in quiz-suite.ts's),
 * which would each take the place of the room's run played again, and its builds, frames, logs and pages. */
const runsUnder = ({ folder }: { folder: string }): string[] => {
  if (existsSync(join(folder, 'run.json')) && existsSync(join(folder, 'transcript.json'))) return [folder];
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !['builds', 'frames', 'logs', 'html', 'set-aside'].includes(entry.name) && !entry.name.includes('.set-aside-'))
    .flatMap((entry) => runsUnder({ folder: join(folder, entry.name) }));
};
const runs = positionals.flatMap((folder) => runsUnder({ folder: resolve(folder) }));

type Line = { step: number; move: number; token: string; rejected?: boolean; actions?: number; told?: string[]; frames?: string[]; hashes?: string[] };
type Entry =
  | { kind: 'setup'; model: string; system: string }
  | { kind: 'opening'; text: string; frames: string[] }
  | ({ kind: 'reply'; nudge?: string } & Omit<Reply, 'raw'> & { raw: unknown })
  | { kind: 'results'; seen: { text: string; frames: string[] }[]; said?: string };

const hash = (image: Buffer) => createHash('sha256').update(image).digest('hex').slice(0, 16);
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();

/** Why a run cannot be continued, or null if it can. */
function unfit({ run }: { run: Record<string, any> }): string | null {
  if (TUTORIAL_ORDER.includes(run.room) || run.room.startsWith('diagnostic-')) return 'a tutorial room, which has no quiz';
  if (!Object.hasOwn(MODELS, run.player)) return `played by ${run.player}, not a model in harness/models.ts`;
  if (!ratesOf({ model: run.player })) return `played by ${run.player}, which has no price in harness/prices.json`;
  if (run.memento || run.tutorial || run.primer || run.quiz) return 'not a plain play';
  // A play cut off (a reply that ran out of output tokens, or a conversation that filled an open model's context) is
  // asked too: it only did not solve the room. Its mid cuts were asked from shorter conversations; its post may find no
  // room left for the answers, and its questions are then recorded as not answered.
  if (!['solved', 'timeout', 'gave-up', 'cut-off', 'budget-exhausted', 'walk-exhausted', 'out-of-money'].includes(run.status)) return `ended ${run.status}`;
  return null;
}

/** Where in a play the quiz is asked: how far through it, as a percentage of its moves, and the folder it goes in. */
interface Cut { percent: number; out: string }

/** The condition a cut asks in: post at the play's end, mid-<percent> part way. */
const conditionOf = ({ percent }: { percent: number }): string => (percent === 100 ? 'post' : `mid-${percent}`);

/** The move a play of so many moves is cut after, `percent` of the way through: at 100 its last, the play's end; below,
 * rounded, the first at the earliest and the one before the last at the latest, so that only 100 is the end. A play
 * of one move has none part way. */
const cutAt = ({ percent, moves }: { percent: number; moves: number }): number | null => {
  if (percent === 100) return moves;
  if (moves < 2) return null;
  return Math.min(moves - 1, Math.max(1, Math.round((percent / 100) * moves)));
};

/** The play's backend, as play.ts makes it, with the system prompt the play was given, going on from where it had got
 * to (Reply.state). */
function backendFrom({ run, system, state }: { run: Record<string, any>; system: string; state: unknown }): Backend {
  const settings = { model: run.player as string, effort: run.effort as Effort, system };
  switch (MODELS[run.player].backend) {
    case 'claude': return claudeBackend({ ...settings, state: state as ClaudeState });
    case 'gemini': return geminiBackend({ ...settings, oldFrames: run.oldFrames ?? 'clear', state: state as GeminiState });
    case 'openai': return openaiBackend({ ...settings, oldFrames: run.oldFrames ?? 'clear', state: state as OpenaiState });
  }
}

let spent = 0, setAside = 0;
const failed: string[] = [];

/** Continue one play with the quiz at each of its cuts, each into its folder, one after another, until the spend is
 * past its limit; each says how it went as it ends. */
async function continueRun({ from, label, cuts }: { from: string; label: string; cuts: Cut[] }): Promise<void> {
  const run = JSON.parse(readFileSync(join(from, 'run.json'), 'utf8'));
  const quiz = (await loadQuiz({ room: run.room }))!;
  const asked = orderOf({ quiz });
  const file = (await import(`../src/rooms/${run.room}.ts`)).default as RoomFile;
  const transcript: Entry[] = JSON.parse(readFileSync(join(from, 'transcript.json'), 'utf8'));
  const lines: Line[] = readFileSync(join(from, 'steps.jsonl'), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));

  // The conversation: the opening, then each reply with its results; the last reply's results were never sent.
  // It goes on with the system prompt the play was given, as its transcript keeps it: the room's own (brief.ts).
  const { system } = transcript.find((entry) => entry.kind === 'setup') as Extract<Entry, { kind: 'setup' }>;
  const opening = transcript.find((entry) => entry.kind === 'opening') as Extract<Entry, { kind: 'opening' }>;
  const replies = transcript.filter((entry) => entry.kind === 'reply') as Extract<Entry, { kind: 'reply' }>[];
  const results = transcript.filter((entry) => entry.kind === 'results') as Extract<Entry, { kind: 'results' }>[];
  if (results.length !== replies.length - 1) throw new Error(`${replies.length} replies and ${results.length} results: the play did not end on a reply`);
  const moves = replies.length;
  // Each cut's move; the frames are drawn as far as the furthest.
  const placed = cuts.flatMap((cut) => {
    const move = cutAt({ percent: cut.percent, moves });
    return move === null ? [] : [{ ...cut, move }];
  });
  const furthest = Math.max(0, ...placed.map(({ move }) => move));

  // The frames, drawn again on the run's build by its actions, each checked against the hash it recorded.
  const build = [dirname(from), dirname(dirname(from)), dirname(dirname(dirname(from)))].map((dir) => join(dir, 'builds', run.build))
    .find((dir) => existsSync(join(dir, 'index.html')));
  if (!build) throw new Error(`no copy of build ${run.build} beside ${from}`);
  const images = new Map<string, Buffer>();
  // A frame that differs from its hash fails the run, unless the room is named --inexact: then it is counted.
  const differing = new Set<string>();
  const differs = ({ what, name }: { what: string; name: string }) => {
    if (!inexact.has(run.room)) throw new Error(`${what} differs from what the model saw`);
    differing.add(name);
  };
  const firstFrame = run.start?.frame ?? 'frames/00000.jpg';
  const room = await openRoom({ build, id: run.room, withNotes: run.notes, variant: run.variant ?? 0 });
  try {
    const first = await room.observe();
    if (run.start?.hash && hash(first) !== run.start.hash) differs({ what: 'the first view', name: firstFrame });
    images.set(firstFrame, first);
    for (const line of lines) {
      if (line.move > furthest) break;
      if (line.rejected) continue;
      const { moving } = await room.act(line.token);
      const drawn = [...moving, await room.observe()];
      if (drawn.length !== (line.frames ?? []).length) throw new Error(`step ${line.step} drew ${drawn.length} frames, not ${line.frames?.length}`);
      drawn.forEach((image, index) => {
        if (hash(image) !== line.hashes?.[index]) differs({ what: `step ${line.step}'s frame ${index}`, name: line.frames![index] });
        images.set(line.frames![index], image);
      });
    }
  } finally {
    await room.close();
  }
  const framesOf = (files: string[]): Frame[] => files.map((name) => {
    const image = images.get(name);
    if (!image) throw new Error(`no frame ${name}`);
    return { image, file: name };
  });

  // What a move's actions showed, as play.ts shows it; held to the transcript on every move it sent, as far as the
  // furthest cut, so that the last move's, which it never sent, is shown as it would have been.
  const shownFor = ({ move }: { move: number }): Seen[] => lines.filter((line) => line.move === move).map((line) => line.rejected
    ? { frames: [], text: `There is no action ${JSON.stringify(line.token)}.` }
    : { frames: framesOf(line.frames ?? []), text: status({ moving: (line.frames ?? []).length - 1, actions: line.actions ?? 0, told: line.told ?? [] }) });
  results.slice(0, furthest).forEach((sent, turn) => {
    const rebuilt = shownFor({ move: turn + 1 });
    const same = rebuilt.length === sent.seen.length && rebuilt.every((seen, index) =>
      seen.text === sent.seen[index].text && seen.frames.map((frame) => frame.file).join() === sent.seen[index].frames.join());
    if (!same) throw new Error(`move ${turn + 1}'s results, shown again, differ from the transcript's`);
  });

  const asReply = ({ nudge: _nudge, kind: _kind, ...reply }: Extract<Entry, { kind: 'reply' }>): Reply => reply as Reply;
  /** The conversation as it stood once the model had made `move` moves: the opening, each reply before the last of
   * them with its results, and that last reply, whose results go with the quiz. A nudge recorded with a reply was sent
   * before it, after the opening or the turn before (players.ts). */
  const conversationAt = ({ move }: { move: number }): { log: Log; last: Reply } => {
    const log: Log = { opening: { text: opening.text, frames: framesOf(opening.frames) }, turns: [] };
    replies.slice(0, move - 1).forEach((reply, turn) => log.turns.push({
      reply: asReply(reply), results: results[turn].seen.map((seen) => ({ text: seen.text, frames: framesOf(seen.frames) })), said: results[turn].said,
    }));
    replies.slice(0, move).forEach((reply, turn) => {
      if (!reply.nudge) return;
      if (turn === 0) log.openingNudge = reply.nudge;
      else log.turns[turn - 1].nudge = reply.nudge;
    });
    return { log, last: asReply(replies[move - 1]) };
  };
  /** Where the backend had got to after the move'th reply: as that reply says, or for a Claude play from before replies
   * said, worked out from the replies to it. */
  const stateAt = ({ move }: { move: number }): unknown => {
    const said = replies[move - 1].state;
    if (said !== undefined) return said;
    if (MODELS[run.player].backend === 'claude') return clearingAfter({ replies: replies.slice(0, move) });
    throw new Error(`its replies do not say where ${run.player}'s backend had got to (Reply.state): it was played before they did`);
  };

  for (const { percent, out, move } of placed) {
    if (spent >= spendLimit) return;
    try {
      const { log, last } = conversationAt({ move });
      const state = stateAt({ move });
      const seen = shownFor({ move });
      // A player going on from the conversation, its backend where the play's had got to; unless --together, one a
      // question, each from its own copy of the conversation, which the player appends to.
      const goOn = () => modelPlayer(run.player, MODELS[run.player], ratesOf({ model: run.player })!, backendFrom({ run, system, state }),
        { resume: { log: { ...log, turns: [...log.turns] }, last, from } });
      const when: When = move === moves ? 'post' : 'mid';
      const solved = when === 'post' && run.status === 'solved';
      const startedAt = new Date().toISOString();
      let player: Player, answers = new Map<number, Given>(), asks = 0, stop: string | undefined;
      if (options.together) {
        player = goOn();
        ({ answers, asks, stop } = await askForAnswers({ player, seen, said: quizAsk({ asked, when, solved }), asked }));
      } else {
        const askers: Player[] = [];
        player = together({ players: askers });
        for (const entry of asked) {
          const asker = goOn();
          askers.push(asker);
          const question = alone({ entry });
          const reply = await askForAnswers({ player: asker, seen, said: quizAsk({ asked: question, when, solved }), asked: question });
          asks += reply.asks;
          stop ??= reply.stop;
          const answer = reply.answers.get(1);
          if (answer) answers.set(entry.number, answer);
        }
      }
      const unscored = voided.get(run.room) ?? [];
      const answered = marked({ asked, answers, variant: run.variant ?? 0, versions: variantCount(file) }).filter((answer) => !unscored.includes(answer.id));
      const spend = player.spend();
      // The frames of the conversation as it stood: the first view and every move's to the cut.
      const frames = [firstFrame, ...lines.filter((line) => line.move <= move && !line.rejected).flatMap((line) => line.frames ?? [])];

      if (existsSync(out)) renameSync(out, `${out}.set-aside-${process.pid}-${setAside++}`);
      mkdirSync(out, { recursive: true });
      writeFileSync(join(out, 'run.json'), JSON.stringify({
        room: run.room, variant: run.variant ?? 0, player: run.player, effort: run.effort, oldFrames: run.oldFrames, notes: run.notes,
        goalHidden: run.goalHidden,
        // How the play it continues ended: after the quiz after play, which came after it; part way, how the play went
        // on to end.
        status: run.status,
        // The play it continues: where it is, which code and build played it, and how long it went; the move it was cut
        // after (its last, after play), and its actions as the room counts them by then.
        // frames, framesDiffering: of the conversation as it stood, and how many were taken as drawn again, unlike their
        // hashes (--inexact).
        continued: {
          from, commit: run.commit, build: run.build, moves, steps: run.steps, cut: move, actions: lines.filter((line) => line.move <= move).at(-1)?.actions ?? 0,
          frames: frames.length, framesDiffering: frames.filter((name) => differing.has(name)).length,
        },
        quiz: {
          // Part way, how far through the play, as a percentage of its moves (--at), which the cut is rounded from.
          when, percent: when === 'mid' ? percent : undefined, digest: quizDigest({ quiz }), questions: answered.length, asks, answers: answered,
          // Asked a question at a time, each from the play's conversation, unless --together.
          each: !options.together,
          // Asked but not scored: the room as played answers them otherwise (--void).
          voided: unscored.length ? unscored : undefined,
          right: answered.filter((answer) => answer.correct).length, answered: answers.size, costUsd: spend.costUsd, stop,
        },
        commit, costUsd: spend.costUsd, usage: spend.usage, startedAt, endedAt: new Date().toISOString(),
      }, null, 2));
      writeFileSync(join(out, 'transcript.json'), JSON.stringify(player.transcript(), null, 2));
      if (existsSync(join(from, 'results.json'))) copyFileSync(join(from, 'results.json'), join(out, 'results.json'));
      store(out);
      spent += spend.costUsd;
      console.log(`${`${label} ${conditionOf({ percent })}`.padEnd(44)} ${`move ${move} of ${moves}`.padEnd(18)} ${run.status.padEnd(9)} ${answered.filter((answer) => answer.correct).length} of ${answered.length} right  $${spend.costUsd.toFixed(2)}  (spent $${spent.toFixed(2)})`);
    } catch (error) {
      failed.push(`${label} ${conditionOf({ percent })}: ${error instanceof Error ? error.message : String(error)}`);
      console.log(`${`${label} ${conditionOf({ percent })}`.padEnd(44)} failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

// Which to continue, at which cuts, and where each goes; a cut finished on the quiz as it now stands is not asked
// again, and one that is not is set aside beside its folder first. A play of one move has no cut part way.
interface Job { from: string; label: string; cuts: Cut[] }
const jobs: Job[] = [];
const digests = new Map<string, string>();
for (const from of runs) {
  const run = JSON.parse(readFileSync(join(from, 'run.json'), 'utf8'));
  const why = unfit({ run });
  if (why) { console.log(`skip ${relative(root, from)}: ${why}`); continue; }
  const quiz = await loadQuiz({ room: run.room });
  if (!quiz) { console.log(`skip ${relative(root, from)}: ${run.room} has no quiz`); continue; }
  const base = resolve(options.out ?? join(root, 'runs', 'quiz', run.player, run.effort));
  const cuts = percents.filter((percent) => percent === 100 || !(run.moves < 2))
    .map((percent) => ({ percent, out: join(base, conditionOf({ percent }), `${run.room}-v${run.variant ?? 0}`) }));
  cuts.forEach((cut) => digests.set(cut.out, quizDigest({ quiz })));
  jobs.push({ from, label: `${run.room} v${run.variant ?? 0}`, cuts });
}
const outs = new Set<string>();
for (const cut of jobs.flatMap((job) => job.cuts)) { if (outs.has(cut.out)) fail(`two runs would go in ${cut.out}: give one suite at a time`); outs.add(cut.out); }
const finished = (cut: Cut) => {
  try {
    const { quiz } = JSON.parse(readFileSync(join(cut.out, 'run.json'), 'utf8'));
    return quiz?.digest === digests.get(cut.out) && Boolean(quiz.each) === !options.together;
  } catch { return false; }
};
const todo = jobs.map((job) => ({ ...job, cuts: job.cuts.filter((cut) => !finished(cut)) })).filter((job) => job.cuts.length);
const cutsInAll = jobs.reduce((sum, job) => sum + job.cuts.length, 0), cutsToDo = todo.reduce((sum, job) => sum + job.cuts.length, 0);
console.log(`${jobs.length} plays to quiz at ${percents.map((percent) => `${percent}%`).join(', ')}: ${cutsInAll} quizzes, ${cutsInAll - cutsToDo} already done, ${cutsToDo} to do`);

const workers = Array.from({ length: Math.min(concurrency, todo.length) }, async () => {
  for (let job = todo.shift(); job && spent < spendLimit; job = todo.shift()) {
    try {
      await continueRun(job);
    } catch (error) {
      failed.push(`${job.label}: ${error instanceof Error ? error.message : String(error)}`);
      console.log(`${job.label.padEnd(44)} failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
});
await Promise.all(workers);
if (spent >= spendLimit) console.log(`stopped with ${todo.length} plays unasked: $${spent.toFixed(2)} spent, past the limit of $${spendLimit}`);
if (failed.length) console.log(`${failed.length} failed:\n  ${failed.join('\n  ')}`);
