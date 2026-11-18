//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A memento run: one room played several times by one model, each play in another of the room's variants and each a
// fresh conversation, which remembers nothing of the one before but the note the model wrote itself at its end, of at
// most so many characters (play.ts --episode, --memo). `node harness/memento.ts balance --model claude-opus-5-5`. The
// variants keep the room's trick and change its answer, so a model that found the trick and said it in its note
// should solve the later plays more often, and sooner; one that wrote down its moves, or found a cheap way in, should
// not. Each play is a run of its own, as play.ts records one, in episode-1/, episode-2/ and on, and chain.json says how
// each went and what note it left. Started again on the same folder, it plays on from the first play not finished,
// setting aside one that ended in an error. See harness/README.md.

import { parseArgs } from 'node:util';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { variantCount, type RoomFile } from '../src/core/builder.ts';
import { MODELS } from './models.ts';
import { store } from './store.ts';

const root = resolve(import.meta.dirname, '..');
const { values: opt, positionals: [id] } = parseArgs({
  allowPositionals: true,
  options: {
    model: { type: 'string' },
    effort: { type: 'string', default: 'high' },
    episodes: { type: 'string' },
    order: { type: 'string' },
    seed: { type: 'string' },
    'memo-limit': { type: 'string' },
    out: { type: 'string' },
    // Given to every play as play.ts takes them.
    notes: { type: 'boolean' },
    budget: { type: 'string' },
    'walk-budget': { type: 'string' },
    'cost-limit': { type: 'string' },
    timeout: { type: 'string' },
    build: { type: 'string' },
    'old-frames': { type: 'string' },
  },
});
function fail(why: string): never { console.error(why); process.exit(2); }
const usage = 'usage: node harness/memento.ts <room-id> --model <id> [--effort high] [--episodes 3] [--memo-limit 1000 (0: no notes)] [--order 2,0,1] [--seed <text>] [--out <dir>]';
if (!id || !existsSync(join(root, 'src/rooms', `${id}.ts`))) fail(`${usage}\nno room ${id ?? ''}`);
if (!opt.model) fail(usage);
if (!Object.hasOwn(MODELS, opt.model)) fail(`no model ${opt.model} in harness/models.ts`);
const file = (await import(`../src/rooms/${id}.ts`)).default as RoomFile;
const count = variantCount(file);

/** The record of a memento run, chain.json: what it plays, and how each play went, kept up as each ends. */
interface Chain {
  room: string; player: string; effort: string; episodes: number; order: number[]; memoLimit: number; seed: string; notes: boolean;
  status: string; error?: string; costUsd: number; build?: string; limits?: object;
  plays: Played[];
  startedAt: string; endedAt?: string;
}
/** One play as chain.json keeps it: its variant, how it ended, how soon, and the note it left (none from the last). */
interface Played {
  episode: number; variant: number; status: string; actions: number; solutionActions: number; budget: number; moves: number;
  modelSeconds: number; costUsd: number; memo?: string; memoCharacters?: number; memoTruncated?: boolean;
}
type Run = {
  status: string; variant: number; actions: number; solutionActions: number; limits: { budget: number }; moves: number;
  modelSeconds: number; costUsd: number; build: string; memento?: { written?: string; characters?: number; truncated?: boolean };
};
const runIn = (dir: string): Run | undefined => {
  try { return JSON.parse(readFileSync(join(dir, 'run.json'), 'utf8')); } catch { return undefined; }
};
// A play is finished when play.ts wrote how it ended, and, before the last, the note it left (play.ts asks for it
// first), unless the run keeps no notes; one that errored, or was cut short, is played again.
const finished = (run: Run | undefined, episode: number): run is Run => run !== undefined && run.status !== 'running' && run.status !== 'error'
  && (episode === episodes || memoLimit === 0 || run.memento?.written !== undefined);

// Which variants it plays, in order: those asked for, else the room's variants shuffled by a hash of its id (and the
// seed), so that every model plays a room's variants in the same order and comparisons between models are paired,
// while across rooms each play is as likely to be any variant, so that how hard a variant is does not pass for what
// one play taught the next.
function shuffled(room: string, seed: string): number[] {
  const variants = [...Array(count).keys()];
  for (let i = count - 1; i > 0; i--) {
    const j = createHash('sha256').update(`${seed}/${room}/${i}`).digest().readUInt32BE(0) % (i + 1);
    [variants[i], variants[j]] = [variants[j], variants[i]];
  }
  return variants;
}

const who = `${opt.model}-${opt.effort}`;
const out = resolve(opt.out ?? join(root, 'runs', 'scratch', `${new Date().toISOString().replace(/[:.]/g, '-')}-${id}-${who}-memento`));
const chainFile = join(out, 'chain.json');
// A folder holding a memento run is played on, as it was set going: its settings stand, and others given are refused.
const before: Chain | undefined = existsSync(chainFile) ? JSON.parse(readFileSync(chainFile, 'utf8')) : undefined;
if (!before && existsSync(out) && readdirSync(out).length) fail(`${out} is not empty, and holds no memento run to play on`);
if (before && (before.room !== id || before.player !== opt.model || before.effort !== opt.effort)) {
  fail(`${out} holds ${before.room} played by ${before.player} at ${before.effort}, not ${id} by ${opt.model} at ${opt.effort}`);
}
const episodes = Number(opt.episodes ?? before?.episodes ?? 3);
const memoLimit = Number(opt['memo-limit'] ?? before?.memoLimit ?? 1000);
const seed = opt.seed ?? before?.seed ?? '';
const order = opt.order?.split(',').map(Number) ?? before?.order ?? shuffled(id, seed).slice(0, episodes);
const notes = Boolean(opt.notes ?? before?.notes);
if (!(Number.isInteger(episodes) && episodes >= 2)) fail('--episodes is 2 or more');
if (count < episodes) fail(`${id} has ${count} variant${count > 1 ? 's' : ''}, too few to play ${episodes} times`);
if (!(Number.isInteger(memoLimit) && memoLimit >= 0)) fail('--memo-limit is a number of characters, or 0 for the control: no notes');
if (order.length !== episodes || new Set(order).size !== episodes || !order.every((v) => Number.isInteger(v) && v >= 0 && v < count)) {
  fail(`--order is ${episodes} different variants of ${id}'s ${count}, as ${[...Array(episodes).keys()].join(',')}`);
}
if (before) {
  const differ = [['--episodes', episodes, before.episodes], ['--memo-limit', memoLimit, before.memoLimit], ['--seed', seed, before.seed], ['--order', order.join(), before.order.join()], ['--notes', notes, before.notes]]
    .filter(([, given, kept]) => given !== kept).map(([flag]) => flag);
  if (differ.length) fail(`${out} was set going with other ${differ.join(', ')}: give the same, or none`);
}
mkdirSync(out, { recursive: true });

const chain: Chain = before ?? {
  room: id, player: opt.model, effort: opt.effort!, episodes, order, memoLimit, seed, notes,
  status: 'running', costUsd: 0, plays: [], startedAt: new Date().toISOString(),
};
// What the run cost, plays set aside included.
const spent = () => [...readdirSync(out).filter((name) => name.startsWith('episode-')).map((name) => join(out, name)),
  ...(existsSync(join(out, 'set-aside')) ? readdirSync(join(out, 'set-aside')).map((name) => join(out, 'set-aside', name)) : [])]
  .reduce((total, dir) => total + (runIn(dir)?.costUsd ?? 0), 0);
const save = () => {
  chain.costUsd = spent();
  writeFileSync(chainFile, JSON.stringify(chain, null, 2));
};
const setAside = (dir: string, episode: number) => {
  mkdirSync(join(out, 'set-aside'), { recursive: true });
  let n = 1;
  while (existsSync(join(out, 'set-aside', `episode-${episode}.failed-${n}`))) n++;
  renameSync(dir, join(out, 'set-aside', `episode-${episode}.failed-${n}`));
};
const playOne = (args: string[]) => new Promise<void>((settle) => {
  spawn(process.execPath, [join(root, 'harness/play.ts'), ...args], { cwd: root, stdio: 'inherit' }).on('close', () => settle());
});

// Each play's builds are kept once beside the run's folder, as play.ts keeps a run's beside it, so a suite's memento
// runs share one copy (frames.ts and share.ts look there).
const builds = join(dirname(out), 'builds');
const passed = (['budget', 'walk-budget', 'cost-limit', 'timeout', 'build', 'old-frames'] as const)
  .flatMap((flag) => (opt[flag] !== undefined ? [`--${flag}`, opt[flag]!] : [])).concat(notes ? ['--notes'] : []);
chain.status = 'running';
chain.endedAt = undefined;
save();
for (let episode = 1; episode <= episodes; episode++) {
  const dir = join(out, `episode-${episode}`);
  let run = runIn(dir);
  if (!finished(run, episode)) {
    if (existsSync(dir)) setAside(dir, episode);
    // The note the play before left; given inline (--memo=), so a note starting with a dash is not taken for a flag.
    const memo = chain.plays[episode - 2]?.memo;
    const named = relative(process.cwd(), dir).startsWith('..') ? dir : relative(process.cwd(), dir);
    console.log(`\n${id}: play ${episode} of ${episodes}, variant ${order[episode - 1]}${memo !== undefined ? `, with a note of ${[...memo].length} characters` : ''} -> ${named}`);
    await playOne([
      id, '--model', opt.model, '--effort', opt.effort!, '--variant', String(order[episode - 1]), '--episode', `${episode}/${episodes}`,
      '--memo-limit', String(memoLimit), ...(memo !== undefined ? [`--memo=${memo}`] : []), '--out', dir, '--builds', builds, ...passed,
    ]);
    run = runIn(dir);
    const ended = `play ${episode} ended ${run?.status ?? 'with no record'}`;
    if (!finished(run, episode)) {
      Object.assign(chain, { status: 'error', error: ended, endedAt: new Date().toISOString() });
      save();
      console.error(`${id}: ${ended}; start it again on ${out} to play on`);
      process.exit(1);
    }
  }
  chain.plays[episode - 1] = {
    episode, variant: run.variant, status: run.status, actions: run.actions, solutionActions: run.solutionActions, budget: run.limits.budget,
    moves: run.moves, modelSeconds: run.modelSeconds, costUsd: run.costUsd,
    memo: run.memento?.written, memoCharacters: run.memento?.characters, memoTruncated: run.memento?.truncated,
  };
  chain.build ??= run.build;
  chain.limits ??= run.limits;
  save();
}
Object.assign(chain, { status: 'finished', error: undefined, endedAt: new Date().toISOString() });
save();
console.log(`\n${id}, ${who}, memento: ${chain.plays.map((p) => `play ${p.episode} (v${p.variant}) ${p.status}${p.status === 'solved' ? ` in ${p.actions} actions, ${(p.modelSeconds / 60).toFixed(1)} min` : ''}`).join('; ')}; $${chain.costUsd.toFixed(2)} -> ${out}`);
// Each play stored itself as it ended (play.ts); chain.json goes now.
store(out);
