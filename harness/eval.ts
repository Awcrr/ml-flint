//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// An eval: models playing the rooms of an order, each room in every variant asked for, from one file that says what it
// is: `node harness/eval.ts <eval>.json`, and with --status, from any shell, where it stands. Each model's runs of a
// variant go in a folder named by the eval, not by a commit, so the eval plays on in them whenever it is started again,
// on whatever commit: runs/<model>/<effort>/<name>/ for variant 0, and <name>-v<variant>/ for another, a folder a room
// as suite.ts keeps them, each run play.ts as by hand, with its limits. It plays the rooms in order, each in every
// variant by every model before the next, as many runs of each model at once as the file gives it. It reads the file
// again once a minute, so a model's runs at once can be changed while it plays (0 holds the model: its runs playing
// finish, and no more start), a model added, and the daily limit changed: while the billed runs on this machine have
// spent that much in the day, no billed run starts and every billed run playing is held, as with suite.ts
// --daily-limit, while an open model's, which bill nothing, play on. The day begins at the file's dayStartsUtc, where
// the provider's budget resets, or is the last 24 hours. When the provider's budget itself is spent, by others' spend
// too where it is shared, a run refused for it waits for its reset rather than ending, and no billed run starts
// meanwhile. Its runs play the code it was started on: a change to what plays (tree.ts) stops runs starting, those
// playing going on, until --accept takes the tree as it is, so that an eval is not played on two codes unawares. A
// folder another suite is playing is left to it until it ends (machine.ts). Each folder's tally and page are written as
// it finishes, and copied where the site keeps runs (store.ts). See harness/README.md.

import { parseArgs } from 'node:util';
import { execFileSync, spawn, type ChildProcess } from 'node:child_process';
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { hostname, tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { variantCount, type RoomFile } from '../src/core/builder.ts';
import { MODELS, type Effort } from './models.ts';
import { claimFolder, isRunning, releaseFolder, spentSince } from './machine.ts';
import { orderIn } from './order.ts';
import { store } from './store.ts';
import { playedChangesSince, uncommittedPlayed } from './tree.ts';

const root = resolve(import.meta.dirname, '..');
const { values: options, positionals } = parseArgs({ allowPositionals: true, options: { status: { type: 'boolean' }, accept: { type: 'boolean' } } });
function fail(why: string): never { console.error(why); process.exit(2); }
if (positionals.length !== 1 || (options.status && options.accept)) fail('usage: node harness/eval.ts <eval file> [--status | --accept]');
const evalPath = resolve(positionals[0]);
const shown = (path: string) => (relative(root, path).startsWith('..') ? path : relative(root, path));
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const clock = () => new Date().toISOString().slice(11, 19);
const listed = (items: string[]) => (items.length > 4 ? `${items.slice(0, 4).join(', ')} and ${items.length - 4} more` : items.join(', '));
const dollars = (usd: number) => `$${Math.round(usd).toLocaleString('en-US')}`;
// A run that ends in an error is played again, its folder set aside, so many times, as suite.ts does by default.
const RETRIES = 2;

// The eval file: its name, which names its folders; the order of its rooms, a rooms file or a folder of batches from
// the tree's root (order.ts); the variants each room is played in, as far as a room has them; the effort; the daily
// limit, in dollars, and, if it is to count the provider's day, the time that day begins, "HH:MM" in UTC; and each
// model's runs at once. The name, the order, the variants and the effort are the eval's as it was started; the rest
// may change while it plays.
interface Eval {
  name: string; order: string; variants: number[]; effort: Effort; dailyLimit: number; dayStartsUtc?: string; models: Record<string, number>;
}
const KEYS = ['name', 'order', 'variants', 'effort', 'dailyLimit', 'dayStartsUtc', 'models'];
/** The eval its file says, or why it says none. */
const readEval = (): Eval | string => {
  let read: Record<string, unknown>;
  try { read = JSON.parse(readFileSync(evalPath, 'utf8')); } catch (e) { return `${shown(evalPath)} is not an eval file: ${(e as Error).message}`; }
  const unknown = Object.keys(read).filter((key) => !KEYS.includes(key));
  if (unknown.length) return `${shown(evalPath)} says what no eval takes: ${unknown.join(', ')}`;
  const { name, order, variants, effort, dailyLimit, dayStartsUtc, models } = read as Partial<Eval>;
  if (typeof name !== 'string' || !/^[\w.-]+$/.test(name)) return 'name: a folder name, of letters, digits, ".", "-" and "_"';
  if (typeof order !== 'string' || !orderIn({ path: resolve(root, order) })?.length) return `order: a rooms file or a folder of batches, from the tree's root, not ${order}`;
  if (!Array.isArray(variants) || !variants.length || !variants.every((n) => Number.isInteger(n) && n >= 0) || new Set(variants).size < variants.length) {
    return 'variants: the variant numbers each room is played in, as [0, 1, 2]';
  }
  if (typeof dailyLimit !== 'number' || !(dailyLimit > 0)) return 'dailyLimit: dollars a day';
  if (dayStartsUtc !== undefined && !(typeof dayStartsUtc === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(dayStartsUtc))) return 'dayStartsUtc: the time the day begins, "HH:MM" in UTC, as "00:00"';
  if (!models || typeof models !== 'object' || !Object.keys(models).length) return 'models: each model\'s runs at once, as { "claude-opus-5-5": 40 }';
  for (const [model, atOnce] of Object.entries(models)) {
    if (!Object.hasOwn(MODELS, model)) return `models: no model ${model} in harness/models.ts`;
    if (!MODELS[model].efforts.includes(effort as Effort)) return `effort: ${model} takes ${MODELS[model].efforts.join(', ')}, not ${effort}`;
    if (!(Number.isInteger(atOnce) && atOnce >= 0)) return `models: ${model}'s runs at once are a whole number, 0 holding it`;
  }
  return { name, order, variants, effort: effort as Effort, dailyLimit, dayStartsUtc, models };
};
const first = readEval();
if (typeof first === 'string') fail(first);
let config: Eval = first;

// The rooms, in order, and those each variant is played in: the rooms that have it.
const allRooms = readdirSync(join(root, 'src/rooms')).filter((file) => file.endsWith('.ts') && file !== 'index.ts').map((file) => file.slice(0, -3));
const order = orderIn({ path: resolve(root, config.order) })!;
const unknownRooms = order.filter((room) => !allRooms.includes(room));
if (unknownRooms.length) fail(`no room ${unknownRooms.join(', ')}, in ${config.order}`);
const variantsOf = new Map(await Promise.all(order.map(async (room): Promise<[string, number]> => [room, variantCount((await import(`../src/rooms/${room}.ts`)).default as RoomFile)])));
const roomsIn = (variant: number) => order.filter((room) => variantsOf.get(room)! > variant);
const folderOf = ({ model, variant }: { model: string; variant: number }) => join(root, 'runs', model, config.effort, `${config.name}${variant ? `-v${variant}` : ''}`);

// The day the daily limit counts: since its last dayStartsUtc, where the file gives one, else the last 24 hours.
const DAY_MS = 24 * 60 * 60 * 1000;
const dayStart = () => {
  if (!config.dayStartsUtc) return Date.now() - DAY_MS;
  const [hours, minutes] = config.dayStartsUtc.split(':').map(Number);
  const today = new Date();
  today.setUTCHours(hours, minutes, 0, 0);
  return today.getTime() <= Date.now() ? today.getTime() : today.getTime() - DAY_MS;
};
const theDay = () => (config.dayStartsUtc ? `since ${config.dayStartsUtc} UTC` : 'in the last 24 hours');
const spentToday = () => spentSince({ roots: [join(root, 'runs')], since: dayStart() });

// A room's run is finished when the harness wrote how it ended; one that errored, or was cut short with the eval, is
// played again, its folder set aside.
type Run = { status: string; costUsd: number; build?: string; limits?: object };
const runIn = (dir: string): Run | undefined => {
  const file = join(dir, 'run.json');
  try { return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined; } catch { return undefined; }
};
const finished = (run: Run | undefined) => run !== undefined && run.status !== 'running' && run.status !== 'error';
/** What a folder's runs cost, those set aside included. */
const spentIn = (dir: string) => (!existsSync(dir) ? 0 : [...readdirSync(dir).map((name) => join(dir, name)),
  ...(existsSync(join(dir, 'set-aside')) ? readdirSync(join(dir, 'set-aside')).map((name) => join(dir, 'set-aside', name)) : [])]
  .reduce((total, path) => total + (runIn(path)?.costUsd ?? 0), 0));

// What the eval keeps beside the runs, in runs/evals/: the code it plays (<name>.code), where it stands (<name>.json,
// kept up as it plays, for --status) and what it has said (<name>.log).
const stateDir = join(root, 'runs', 'evals');
mkdirSync(stateDir, { recursive: true });
const codeFile = join(stateDir, `${config.name}.code`), standingFile = join(stateDir, `${config.name}.json`), logFile = join(stateDir, `${config.name}.log`);
interface Standing {
  pid: number; host: string; startedAt: string; updatedAt: string; code?: string; holding?: string; daySpent: number; dailyLimit: number;
  playing: Record<string, number>; waitingOn: { model: string; variant: number; by: string }[];
}
const standingNow = (): Standing | undefined => {
  try { return JSON.parse(readFileSync(standingFile, 'utf8')); } catch { return undefined; }
};
const playingNow = (standing: Standing) => isRunning(standing) && (standing.host === hostname() || Date.now() - Date.parse(standing.updatedAt) < 5 * 60_000);

// The code the eval plays: the commit it was first started on, or the last that --accept took. No run starts on other
// code: a change to what plays since, or one not committed, holds it until --accept takes the tree as it is, or the
// change is undone. Changes to what no play loads (a README, a tally: tree.ts) are no change.
const head = () => git('rev-parse', 'HEAD');
const acceptedCode = () => (existsSync(codeFile) ? readFileSync(codeFile, 'utf8').trim() : undefined);
/** Why no run may start on the tree as it is, or nothing if runs may. */
const codeChange = (): string | undefined => {
  const uncommitted = uncommittedPlayed({ root });
  if (uncommitted.length) return `the tree has uncommitted changes to what plays (${listed(uncommitted)}): commit them and --accept, or undo them`;
  const accepted = acceptedCode();
  if (!accepted) return undefined;
  const changed = playedChangesSince({ root, commit: accepted });
  if (!changed) return `the tree has no commit ${accepted.slice(0, 7)}, which the eval plays: --accept plays on with ${head().slice(0, 7)}`;
  if (changed.length) return `what plays has changed since ${accepted.slice(0, 7)} (${listed(changed)}): --accept plays on with ${head().slice(0, 7)}`;
  return undefined;
};

if (options.accept) {
  const uncommitted = uncommittedPlayed({ root });
  if (uncommitted.length) fail(`the tree has uncommitted changes to what plays (${listed(uncommitted)}): commit them first, so that the commit says what played`);
  const before = acceptedCode(), now = head();
  const changed = before ? playedChangesSince({ root, commit: before }) : undefined;
  writeFileSync(codeFile, `${now}\n`);
  const since = !before ? '' : !changed ? `, after ${before.slice(0, 7)}, a commit this tree does not have` : `; since ${before.slice(0, 7)}, what plays changed in ${changed.length ? listed(changed) : 'nothing'}`;
  console.log(`${config.name}: runs started from now on play ${now.slice(0, 7)}${since}`);
  process.exit(0);
}

// --status: what each model has finished and solved in each variant, from the runs as they stand, and, while the eval
// plays, how many of its runs are playing, whether it is holding and why, and what it said last.
if (options.status) {
  const standing = standingNow();
  const live = standing && playingNow(standing) ? standing : undefined;
  const since = (iso: string) => `${iso.slice(0, 16).replace('T', ' ')} UTC`;
  console.log(`eval ${config.name} (${shown(evalPath)}): ${live ? `playing, pid ${live.pid}${live.host === hostname() ? '' : ` on ${live.host}`}, since ${since(live.startedAt)}`
    : standing ? `not playing, last seen ${since(standing.updatedAt)}` : 'not started'}${acceptedCode() ? `, on code ${acceptedCode()!.slice(0, 7)}` : ''}`);
  const resets = config.dayStartsUtc ? ` (the day begins again in ${((dayStart() + DAY_MS - Date.now()) / 3_600_000).toFixed(1)} h)` : '';
  console.log(`today: ${dollars(spentToday())} spent ${theDay()}, of the ${dollars(config.dailyLimit)} daily limit${resets}`);
  if (live) console.log(`holding: ${live.holding ?? 'no'}`);
  const columns = config.variants.map((variant) => `v${variant} (${roomsIn(variant).length})`);
  const width = 13;
  console.log(`\n${'model'.padEnd(20)}${'at once'.padStart(8)}${'playing'.padStart(9)}  ${columns.map((column) => column.padEnd(width)).join('')}${'spent'.padStart(10)}`);
  for (const [model, atOnce] of Object.entries(config.models)) {
    let total = 0;
    const cells = config.variants.map((variant) => {
      const dir = folderOf({ model, variant }), rooms = roomsIn(variant);
      const done = rooms.map((room) => runIn(join(dir, room))).filter(finished) as Run[];
      total += spentIn(dir);
      const solved = done.filter((run) => run.status === 'solved').length;
      return `${done.length}${done.length ? ` ${Math.round((100 * solved) / done.length)}%` : ''}`.padEnd(width);
    });
    console.log(`${model.padEnd(20)}${String(atOnce).padStart(8)}${(live ? String(live.playing[model] ?? 0) : '-').padStart(9)}  ${cells.join('')}${dollars(total).padStart(10)}`);
  }
  console.log('\neach variant: rooms finished, and the share of them solved');
  for (const lane of live?.waitingOn ?? []) console.log(`${lane.model} v${lane.variant}: left to ${lane.by} until it ends`);
  if (existsSync(logFile)) console.log(`\nlast said (${shown(logFile)}):\n${readFileSync(logFile, 'utf8').trimEnd().split('\n').slice(-6).map((line) => `  ${line}`).join('\n')}`);
  process.exit(0);
}

// Playing. One eval of a name plays at a time; it starts only on code that may play.
const before = standingNow();
if (before && playingNow(before) && before.pid !== process.pid) fail(`eval ${config.name} is playing already (pid ${before.pid}${before.host === hostname() ? '' : ` on ${before.host}`}); --status says where it stands`);
const uncommitted = uncommittedPlayed({ root });
if (uncommitted.length) fail(`the tree has uncommitted changes to what plays (${listed(uncommitted)}): commit them, or undo them, before the eval plays`);
if (!acceptedCode()) writeFileSync(codeFile, `${head()}\n`);
const notThisCode = codeChange();
if (notThisCode) fail(notThisCode);
const say = (line: string) => { console.log(line); appendFileSync(logFile, `${line}\n`); };

// A lane: a model's runs of a variant, in their folder, which the eval plays once it has taken it (machine.ts), and
// whose tally it writes when its runs have all ended.
interface Lane { model: string; variant: number; dir: string; rooms: string[]; mine: boolean; playedBy?: string; done: boolean }
interface Job { lane: Lane; room: string; place: number; tries: number }
const lanes: Lane[] = [], modelsInOrder: string[] = [];
const pending: Job[] = [];
// The rooms in order, each in every variant before the next, and in each variant by every model, in the file's order.
const placeOf = ({ lane, room }: { lane: Lane; room: string }) => order.indexOf(room) * 1e6 + config.variants.indexOf(lane.variant) * 1e3 + modelsInOrder.indexOf(lane.model);
const queue = (jobs: Job[]) => { pending.push(...jobs); pending.sort((a, b) => a.place - b.place); };
let total = 0, done = 0;
const addModel = (model: string) => {
  modelsInOrder.push(model);
  for (const variant of config.variants) {
    const lane: Lane = { model, variant, dir: folderOf({ model, variant }), rooms: roomsIn(variant), mine: false, done: false };
    lanes.push(lane);
    const jobs = lane.rooms.filter((room) => !finished(runIn(join(lane.dir, room)))).map((room) => ({ lane, room, place: placeOf({ lane, room }), tries: 0 }));
    total += lane.rooms.length;
    done += lane.rooms.length - jobs.length;
    queue(jobs);
  }
};
for (const model of Object.keys(config.models)) addModel(model);

// What each folder holds, for whoever finds it, as suite.ts keeps it: kept up as runs end, and when the lane ends.
const startedAt = new Date().toISOString();
const describe = (lane: Lane, status: string) => {
  const file = join(lane.dir, 'suite.json');
  let earlier: { startedAt?: string } = {};
  try { earlier = JSON.parse(readFileSync(file, 'utf8')); } catch { /* none yet */ }
  const ended = lane.rooms.map((room) => runIn(join(lane.dir, room))).filter(finished) as Run[];
  writeFileSync(file, JSON.stringify({
    model: lane.model, effort: config.effort, eval: config.name, commit: acceptedCode()?.slice(0, 7), rooms: lane.rooms.length, variant: lane.variant,
    limits: ended[0]?.limits, builds: [...new Set(ended.map((run) => run.build))],
    status, finished: ended.length, costUsd: spentIn(lane.dir), solved: ended.filter((run) => run.status === 'solved').length,
    startedAt: earlier.startedAt ?? startedAt, endedAt: status === 'playing' ? undefined : new Date().toISOString(),
  }, null, 2));
};
/** Take each lane's folder that is not the eval's yet, unless another suite is playing it. */
const takeLanes = () => {
  for (const lane of lanes.filter((each) => !each.mine)) {
    mkdirSync(join(lane.dir, 'logs'), { recursive: true });
    const other = claimFolder({ root, dir: lane.dir, by: `eval ${config.name}` });
    if (other) {
      if (lane.playedBy !== other) say(`${clock()}  ${lane.model} v${lane.variant}: left to ${other}, which is playing ${shown(lane.dir)}, until it ends`);
      lane.playedBy = other;
      continue;
    }
    if (lane.playedBy) say(`${clock()}  ${lane.model} v${lane.variant}: ${shown(lane.dir)} is the eval's now`);
    lane.mine = true;
    lane.playedBy = undefined;
    describe(lane, 'playing');
  }
};

// The daily limit: while the billed runs on this machine have spent it in the day (machine.ts), no billed run starts,
// and every billed run playing is held before its next request, its room waiting as it was, as suite.ts --daily-limit
// holds them; an open model's runs (weights in models.ts), which bill nothing, play on. It is looked at once a
// minute, so the day goes past the limit by about a minute of spend; a day that begins at the provider's reset starts
// again then, with the whole limit to spend.
const holdFile = join(tmpdir(), `flint-daily-hold-${process.pid}`), spentFile = join(tmpdir(), `flint-budget-spent-${process.pid}`);
const billed = (model: string) => !MODELS[model].weights;
const envOf = (model: string) => (billed(model) ? { ...process.env, DAILY_HOLD: holdFile, BUDGET_SPENT: spentFile } : process.env);
let held = false, daySpent = 0;
const checkDay = () => {
  daySpent = spentToday();
  const said = `${dollars(daySpent)} spent ${theDay()}, of the ${dollars(config.dailyLimit)} daily limit`;
  if (!held && daySpent >= config.dailyLimit) {
    held = true;
    writeFileSync(holdFile, said);
    say(`${clock()}  holding every billed run: ${said}`);
  } else if (held && daySpent < config.dailyLimit) {
    held = false;
    rmSync(holdFile, { force: true });
    say(`${clock()}  going on: ${said}`);
  }
};

// The provider's own budget, which others' spend may use up too where it is shared: a run refused for it waits until it
// comes back, at its reset (players.ts, waitForBudget), and says so in spentFile, with when it will ask again. While a
// run has said so, no billed run starts, since it would only wait too; the file goes when a request goes through again,
// or, kept up by no run for a quarter of an hour past the time it gave, as left by runs that have ended.
let budgetSpent: string | undefined;
const checkBudget = () => {
  let spent: { said: string; until: number } | undefined;
  try { spent = JSON.parse(readFileSync(spentFile, 'utf8')); } catch { /* none */ }
  if (spent && Date.now() > spent.until + 15 * 60_000) { rmSync(spentFile, { force: true }); spent = undefined; }
  const said = spent && `the provider's budget is spent, until ${new Date(spent.until).toISOString().slice(11, 16)} UTC (${spent.said.slice(0, 200)})`;
  const was = budgetSpent;
  budgetSpent = said;
  if (said && !was) say(`${clock()}  starting no billed run: ${said}`);
  else if (!said && was) say(`${clock()}  starting billed runs again: the provider's budget is back`);
  if (Boolean(said) !== Boolean(was)) writeStanding();
};

// The file again, once a minute: a model's runs at once, a model added (all of its lanes then), and the daily limit
// and the time its day begins are taken; a file that cannot be read, or that changes what is the eval's as it was started, is said so, once, and
// the eval plays on as it was.
const atOnceOf = (model: string) => config.models[model] ?? 0;
let complaint: string | undefined;
const complain = (why: string) => { if (why !== complaint) say(`${clock()}  ${shown(evalPath)}: ${why}; playing on as before`); complaint = why; };
const reread = () => {
  const read = readEval();
  if (typeof read === 'string') return complain(read);
  const fixed: string[] = (['name', 'order', 'effort'] as const).filter((key) => read[key] !== config[key]);
  if (read.variants.join() !== config.variants.join()) fixed.push('variants');
  if (fixed.length) complain(`its ${listed(fixed)} change only when the eval is started again`);
  else complaint = undefined;
  for (const [model, atOnce] of Object.entries(read.models)) {
    if (!modelsInOrder.includes(model)) {
      config = { ...config, models: { ...config.models, [model]: atOnce } };
      addModel(model);
      say(`${clock()}  ${model}: added, ${atOnce} at once`);
    } else if (atOnceOf(model) !== atOnce) say(`${clock()}  ${model}: ${atOnceOf(model)} at once, now ${atOnce}`);
  }
  for (const model of Object.keys(config.models).filter((each) => !(each in read.models))) say(`${clock()}  ${model}: left out of the file, so held`);
  if (read.dailyLimit !== config.dailyLimit) say(`${clock()}  the daily limit: ${dollars(config.dailyLimit)}, now ${dollars(read.dailyLimit)}`);
  const dayBefore = theDay();
  config = { ...config, dailyLimit: read.dailyLimit, dayStartsUtc: read.dayStartsUtc, models: read.models };
  if (theDay() !== dayBefore) say(`${clock()}  the day the limit counts: ${dayBefore}, now ${theDay()}`);
};

// Where the eval stands, for --status: kept up once a minute and as runs end.
let codeHold: string | undefined, pausedUntil = 0, stopping: string | undefined;
const runningOf = new Map<string, number>(), runningIn = new Map<Lane, number>();
const writeStanding = () => writeFileSync(standingFile, JSON.stringify({
  pid: process.pid, host: hostname(), startedAt, updatedAt: new Date().toISOString(), code: acceptedCode(),
  holding: stopping ?? (held ? 'the daily limit' : budgetSpent ?? codeHold ?? (Date.now() < pausedUntil ? 'runs ending in errors, for two minutes' : undefined)),
  daySpent, dailyLimit: config.dailyLimit,
  playing: Object.fromEntries(modelsInOrder.map((model) => [model, runningOf.get(model) ?? 0])),
  waitingOn: lanes.filter((lane) => lane.playedBy).map((lane) => ({ model: lane.model, variant: lane.variant, by: lane.playedBy! })),
} satisfies Standing, null, 2));

// A lane whose runs have all ended: its tally and page are written (tally.ts, share.ts), and it is copied where the site
// keeps runs, while the rest play on.
const node = (script: string, ...args: string[]) => new Promise<void>((settle) => {
  spawn(process.execPath, [join(root, 'harness', script), ...args], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] })
    .on('close', (code) => { if (code) console.warn(`harness/${script} ${args.join(' ')} failed`); settle(); });
});
const finishLanes = async () => {
  for (const lane of lanes) {
    if (!lane.mine || lane.done || runningIn.get(lane) || pending.some((job) => job.lane === lane)) continue;
    lane.done = true;
    const unfinished = lane.rooms.filter((room) => !finished(runIn(join(lane.dir, room)))).length;
    describe(lane, unfinished ? `unfinished: ${unfinished} runs gave up after errors` : 'finished');
    say(`${clock()}  ${lane.model} v${lane.variant}: ${unfinished ? `${lane.rooms.length - unfinished} of ${lane.rooms.length} rooms finished, the rest gave up after errors` : `all ${lane.rooms.length} rooms finished`}, in ${shown(lane.dir)}`);
    await node('tally.ts', lane.dir, '--write');
    await node('share.ts', lane.dir);
    store(lane.dir);
  }
};

// A run: play.ts in its room's folder, its printed lines in the folder's logs/, the folder set aside first if a run
// there ended in an error or was cut short.
const setAside = (job: Job) => {
  const from = join(job.lane.dir, job.room);
  if (!existsSync(from)) return;
  mkdirSync(join(job.lane.dir, 'set-aside'), { recursive: true });
  let n = 1;
  while (existsSync(join(job.lane.dir, 'set-aside', `${job.room}.failed-${n}`))) n++;
  renameSync(from, join(job.lane.dir, 'set-aside', `${job.room}.failed-${n}`));
};
const children = new Set<ChildProcess>();
let running = 0, errorsInARow = 0, finishedSincePause = true;
const playOne = (job: Job) => new Promise<void>((settle) => {
  setAside(job);
  job.tries++;
  const { lane, room } = job;
  const child = spawn(process.execPath, [join(root, 'harness', 'play.ts'), room, '--model', lane.model, '--effort', config.effort, '--variant', String(lane.variant), '--out', join(lane.dir, room)],
    { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], env: envOf(lane.model) });
  children.add(child);
  const log = createWriteStream(join(lane.dir, 'logs', `${room}.log`), { flags: 'a' });
  child.stdout.pipe(log, { end: false });
  child.stderr.pipe(log, { end: false });
  child.on('close', () => {
    children.delete(child);
    log.end();
    const run = runIn(join(lane.dir, room));
    if (finished(run)) {
      errorsInARow = 0;
      finishedSincePause = true;
      done++;
      describe(lane, 'playing');
      say(`${clock()}  ${String(done).padStart(4)}/${total}  ${room} v${lane.variant} ${lane.model}: ${run!.status}, $${run!.costUsd.toFixed(2)}  (today ${dollars(daySpent)})`);
    } else {
      errorsInARow++;
      const again = job.tries <= RETRIES;
      say(`${clock()}  ${room} v${lane.variant} ${lane.model}: ${run?.status ?? 'no record'} (try ${job.tries})${again ? ', playing it again' : ', giving up on it'}; see ${shown(join(lane.dir, 'logs', `${room}.log`))}`);
      if (again) queue([job]);
      // Errors one after another are the backend or the machine, not the rooms: wait two minutes and go on, and stop
      // only if they go on with nothing finished since.
      if (errorsInARow >= 6) {
        errorsInARow = 0;
        if (!finishedSincePause) stopping ??= 'runs kept ending in errors, with none finished since a pause for them';
        else {
          finishedSincePause = false;
          pausedUntil = Date.now() + 120_000;
          say(`${clock()}  six runs in a row ended in errors: waiting two minutes before starting more`);
        }
      }
    }
    writeStanding();
    settle();
  });
});

// Runs start while the code is the eval's, a billed model's only while the day's spend is under the limit and the
// provider's budget is not spent: the first
// waiting, in order, whose model is under its runs at once and whose folder is the eval's, a room finished meanwhile
// (by the suite that had its folder) passed over. What plays is looked at again at most every quarter minute.
let codeLookedAt = 0, wake: NodeJS.Timeout | undefined, allDone = () => {};
const lookAtCode = ({ now }: { now: boolean }) => {
  if (!now && Date.now() - codeLookedAt < 15_000) return;
  codeLookedAt = Date.now();
  const why = codeChange();
  if (why !== codeHold) say(`${clock()}  ${why ? `starting no runs: ${why}` : `starting runs again, on ${acceptedCode()!.slice(0, 7)}`}`);
  codeHold = why;
};
const launch = () => {
  lookAtCode({ now: false });
  checkBudget();
  const paused = Date.now() < pausedUntil;
  while (!stopping && !codeHold && !paused) {
    const next = pending.findIndex((job) => job.lane.mine && !((held || budgetSpent) && billed(job.lane.model))
      && (runningOf.get(job.lane.model) ?? 0) < atOnceOf(job.lane.model));
    if (next < 0) break;
    const [job] = pending.splice(next, 1);
    if (finished(runIn(join(job.lane.dir, job.room)))) { done++; continue; }
    running++;
    runningOf.set(job.lane.model, (runningOf.get(job.lane.model) ?? 0) + 1);
    runningIn.set(job.lane, (runningIn.get(job.lane) ?? 0) + 1);
    playOne(job).then(async () => {
      running--;
      runningOf.set(job.lane.model, runningOf.get(job.lane.model)! - 1);
      runningIn.set(job.lane, runningIn.get(job.lane)! - 1);
      await finishLanes();
      launch();
    });
  }
  if (paused && !stopping) wake ??= setTimeout(() => { wake = undefined; launch(); }, pausedUntil - Date.now());
  if (!running && (stopping || lanes.every((lane) => lane.done))) allDone();
};

// Stopped by Ctrl-C or a kill, it stops its runs, which are played again from their start when it is started again,
// and gives up its folders and its hold. To stop without losing any, give every model 0 and wait for its runs to end.
process.on('exit', () => {
  rmSync(holdFile, { force: true });
  rmSync(spentFile, { force: true });
  for (const lane of lanes) releaseFolder({ dir: lane.dir });
});
for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143]] as const) {
  process.once(signal, () => {
    say(`${clock()}  stopped by ${signal}${children.size ? `, with ${children.size} runs playing: they are played again from their start when the eval is started again` : ''}`);
    for (const child of children) child.kill('SIGTERM');
    process.exit(code);
  });
}

say(`${clock()}  eval ${config.name}, playing ${acceptedCode()!.slice(0, 7)}: ${total} runs (${config.variants.map((variant) => `v${variant} in ${roomsIn(variant).length} rooms`).join(', ')}, effort ${config.effort}), ${done} already finished`);
for (const model of modelsInOrder) {
  const own = lanes.filter((lane) => lane.model === model);
  say(`  ${model}, ${atOnceOf(model)} at once: ${own.map((lane) => `v${lane.variant} ${lane.rooms.length - pending.filter((job) => job.lane === lane).length}/${lane.rooms.length}`).join(', ')} finished`);
}
checkDay();
takeLanes();
writeStanding();
await finishLanes();
await new Promise<void>((settle) => {
  // Once a minute: the file, the day's spend, the folders not yet the eval's, what plays, and where it stands.
  const minute = setInterval(() => {
    reread();
    checkDay();
    checkBudget();
    takeLanes();
    lookAtCode({ now: true });
    writeStanding();
    void finishLanes().then(launch);
  }, 60_000);
  allDone = () => { clearInterval(minute); settle(); };
  launch();
});
writeStanding();
if (stopping) {
  say(`${clock()}  stopped: ${stopping}; start the eval again to go on`);
  process.exit(1);
}
say(`${clock()}  done: every lane's runs have ended`);
for (const variant of config.variants) {
  const dirs = lanes.filter((lane) => lane.variant === variant).map((lane) => lane.dir);
  console.log(`\nvariant ${variant}:`);
  try { execFileSync(process.execPath, [join(root, 'harness', 'tally.ts'), '--order', resolve(root, config.order), ...dirs], { cwd: root, stdio: 'inherit' }); }
  catch { console.warn(`harness/tally.ts of variant ${variant} failed`); }
}
process.exit(0);
