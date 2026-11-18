//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Quiz every quizzed room in every version, with a model, in the conditions asked for: `node harness/quiz-suite.ts
// --models claude-opus-5-5 --when blind,pre,look,post`. Each run is harness/play.ts --quiz, as by hand, and goes in
// runs/quiz/<model>/<effort>/<when>/<room>-v<variant>/, so a suite stopped part way plays on from the runs not finished
// when it is started again, and a run asked a quiz that has changed since is set aside and played again. Unlike
// suite.ts, which plays a room once in one version, it plays every version, since whether a player's
// answers follow the version is part of what the quiz measures. The goal is hidden, as in every run
// since it could be, and the quiz asks for it. Each question is asked alone (play.ts), unless `--together`; with
// `--versions-of <folder>` only the room versions that folder has runs of are played (another condition's, say, to
// pair with it). When it ends it prints quiz-tally.ts's tally of what it holds.

import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { variantCount, type RoomFile } from '../src/core/builder.ts';
import { MODELS } from './models.ts';
import { QUIZ_DIR, WHENS, loadQuiz, quizDigest, type When } from './quiz.ts';

const root = resolve(import.meta.dirname, '..');
const { values: options } = parseArgs({
  options: {
    models: { type: 'string' },
    when: { type: 'string', default: 'blind,pre,look,post' },
    rooms: { type: 'string' },
    variants: { type: 'string' },
    effort: { type: 'string', default: 'high' },
    runs: { type: 'string' },
    concurrency: { type: 'string', default: '8' },
    'cost-limit': { type: 'string' },
    'spend-limit': { type: 'string' },
    'look-limit': { type: 'string' },
    shuffle: { type: 'boolean' },
    together: { type: 'boolean' },
    // One at a time, the default now: said by commands from before it was.
    each: { type: 'boolean' },
    'versions-of': { type: 'string' },
  },
});
function fail(why: string): never { console.error(why); process.exit(2); }

const USAGE = 'usage: node harness/quiz-suite.ts --models <id>,<id> [--when blind,pre,look,post] [--rooms <id>,<id>] [--variants 0,1,2] '
  + '[--effort high] [--concurrency 8] [--cost-limit <usd a run>] [--spend-limit <usd in all>] [--look-limit <actions>] [--shuffle] [--runs runs/quiz] '
  + '[--together] [--versions-of <folder>]';
const models = options.models?.split(',').map((name) => name.trim()).filter(Boolean) ?? fail(USAGE);
const unknownModels = models.filter((name) => !Object.hasOwn(MODELS, name));
if (unknownModels.length) fail(`no model ${unknownModels.join(', ')} in harness/models.ts`);
const whens = options.when!.split(',').map((when) => when.trim()) as When[];
if (whens.some((when) => !WHENS.includes(when))) fail(`--when is some of ${WHENS.join(', ')}`);
// Every room with a quiz, by default.
const quizzed = readdirSync(QUIZ_DIR).filter((name) => name.endsWith('.ts')).map((name) => name.slice(0, -3)).sort();
const rooms = options.rooms?.split(',').map((id) => id.trim()).filter(Boolean) ?? quizzed;
const unquizzed = rooms.filter((id) => !quizzed.includes(id));
if (unquizzed.length) fail(`no quiz for ${unquizzed.join(', ')} (harness/quiz/<id>.ts)`);
const onlyVariants = options.variants?.split(',').map(Number);
const concurrency = Number(options.concurrency);
const spendLimit = options['spend-limit'] ? Number(options['spend-limit']) : Infinity;
if (!(concurrency > 0) || !(spendLimit > 0)) fail('--concurrency and --spend-limit must be positive');
const base = resolve(options.runs ?? join(root, 'runs', 'quiz'));
if (options.each && options.together) fail('give --together or --each (the default), not both');
// The room versions another folder has runs of (<room>-v<variant>/), if only those are to be played.
const versionsOf = options['versions-of'] ? new Set(readdirSync(resolve(options['versions-of']), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.includes('.set-aside-')).map((entry) => entry.name)) : undefined;

interface Job { model: string; when: When; room: string; variant: number; out: string; digest: string }
const jobs: Job[] = [];
for (const model of models) {
  for (const when of whens) {
    for (const room of rooms) {
      const file = (await import(`../src/rooms/${room}.ts`)).default as RoomFile;
      // Looking round is not offered in a room with a body, where walking pushes things (play.ts refuses it).
      if (when === 'look' && file.body) continue;
      const digest = quizDigest({ quiz: (await loadQuiz({ room }))! });
      for (let variant = 0; variant < variantCount(file); variant++) {
        if (onlyVariants && !onlyVariants.includes(variant)) continue;
        if (versionsOf && !versionsOf.has(`${room}-v${variant}`)) continue;
        jobs.push({ model, when, room, variant, digest, out: join(base, model, options.effort!, when, `${room}-v${variant}`) });
      }
    }
  }
}

/** How a run in a folder ended, if it did, the digest of the quiz it was asked, and what it cost. */
const recordOf = ({ out }: { out: string }): { status?: string; digest?: string; each?: boolean; costUsd: number } => {
  try {
    const run = JSON.parse(readFileSync(join(out, 'run.json'), 'utf8'));
    return { status: run.status, digest: run.quiz?.digest, each: Boolean(run.quiz?.each), costUsd: run.costUsd ?? 0 };
  } catch { return { costUsd: 0 }; }
};
// A run finished on the quiz as it now stands is not played again; one that ended in an error, was stopped while
// running, or was asked a quiz that has changed since, or asked otherwise (a question at a time or all at once), is set
// aside beside its folder and played again.
const finished = (job: Job) => {
  const { status, digest, each } = recordOf({ out: job.out });
  return status !== undefined && status !== 'running' && status !== 'error' && digest === job.digest && each === !options.together;
};
const todo = jobs.filter((job) => !finished(job));
let spent = jobs.filter(finished).reduce((sum, job) => sum + recordOf({ out: job.out }).costUsd, 0);
console.log(`${jobs.length} quiz runs, ${jobs.length - todo.length} already finished, ${todo.length} to play ($${spent.toFixed(2)} spent so far)`);

const passed = [
  ...(options['cost-limit'] ? ['--cost-limit', options['cost-limit']] : []),
  ...(options['look-limit'] ? ['--look-limit', options['look-limit']] : []),
  ...(options.together ? ['--together'] : []),
];
let setAside = 0;
function playOne(job: Job): Promise<void> {
  if (existsSync(job.out)) renameSync(job.out, `${job.out}.set-aside-${process.pid}-${setAside++}`);
  mkdirSync(join(base, job.model, options.effort!, 'logs'), { recursive: true });
  const log = createWriteStream(join(base, job.model, options.effort!, 'logs', `${job.when}-${job.room}-v${job.variant}.log`));
  const child = spawn(process.execPath, [
    join(root, 'harness', 'play.ts'), job.room, '--model', job.model, '--effort', options.effort!, '--variant', String(job.variant),
    '--quiz', job.when, '--out', job.out, '--builds', join(base, 'builds'), ...passed,
  ], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.pipe(log);
  child.stderr.pipe(log);
  return new Promise((done) => child.on('close', () => {
    const { status, costUsd } = recordOf({ out: job.out });
    spent += costUsd;
    console.log(`${job.model} ${job.when.padEnd(5)} ${`${job.room} v${job.variant}`.padEnd(32)} ${status ?? 'error'}  $${costUsd.toFixed(2)}  (spent $${spent.toFixed(2)})`);
    done();
  }));
}

// Runs at once, up to the concurrency, until all are played or the spend is past its limit (runs playing finish).
// In order, by room; or, with --shuffle, in an order of their own, the same every time (by a hash of each run), so
// that a suite stopped by its spend leaves runs unplayed across the rooms rather than the last rooms of the list.
const rank = (job: Job) => createHash('sha256').update(`${job.when}:${job.room}:${job.variant}`).digest().readUInt32LE(0);
const queue = options.shuffle ? [...todo].sort((first, second) => rank(first) - rank(second)) : [...todo];
const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
  while (queue.length && spent < spendLimit) await playOne(queue.shift()!);
});
await Promise.all(workers);
if (queue.length) console.log(`stopped with ${queue.length} runs unplayed: $${spent.toFixed(2)} spent, past the limit of $${spendLimit}`);

execFileSync(process.execPath, [join(root, 'harness', 'quiz-tally.ts'), ...models.map((model) => join(base, model, options.effort!))], { cwd: root, stdio: 'inherit' });
