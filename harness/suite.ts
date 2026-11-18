//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Play every room with one model or several, many runs at once, each run harness/play.ts as it is run by hand: `node
// harness/suite.ts --models claude-opus-5-5,gemini-3.8-flash`. Each model's runs go in a folder of their own,
// runs/<model>/<effort>/<date>-<commit>/, a folder a room, which a suite stopped part way picks up again when it is
// started again on code that plays the same: on the same commit, or a later one that changed only files no play loads
// (tree.ts). When it ends it writes each folder's tally and the page to send, and copies them where the site keeps runs
// (store.ts). With --memento it plays a memento run of each room instead (memento.ts), in runs/memento/. With
// --tutorial it plays the tutorial, each room afresh, for a score of the controls alone (TUTORIAL_ORDER in
// src/core/builder.ts), in runs/tutorial/. With --primed each model first plays the tutorial as a warm-up
// (tutorial.ts), in its folder's warm-up/, and then every puzzle room given the note they left, in runs/primed/, to be
// compared with its runs unprimed. Each run plays the same version of its room for every model: variant 0, the room as
// first built, or the one --variant asks for, in every room that has it, in a folder of its own (<date>-<commit>-v1/);
// --order gives the rooms as the batches deal them, leaving out those without the variant, so one order serves every
// variant. With --daily-limit it holds every run it plays while the billed runs on this machine have spent that much in
// the last 24 hours. See harness/README.md.

import { parseArgs } from 'node:util';
import { execFileSync, spawn } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { TUTORIAL_ORDER, variantCount, type RoomFile } from '../src/core/builder.ts';
import { MODELS } from './models.ts';
import { claimFolder, releaseFolder, spentInLastDay } from './machine.ts';
import { orderIn } from './order.ts';
import { site } from './site.ts';
import { store } from './store.ts';
import { playedChanged, playsAsAt } from './tree.ts';

const root = resolve(import.meta.dirname, '..');
const { values: options } = parseArgs({
  options: {
    models: { type: 'string' },
    rooms: { type: 'string' },
    order: { type: 'string' },
    effort: { type: 'string', default: 'high' },
    runs: { type: 'string' },
    again: { type: 'boolean' },
    concurrency: { type: 'string', default: '60' },
    'per-model': { type: 'string' },
    folder: { type: 'string' },
    'replay-refused': { type: 'boolean' },
    'spend-limit': { type: 'string' },
    'daily-limit': { type: 'string' },
    budget: { type: 'string' },
    'walk-budget': { type: 'string' },
    'cost-limit': { type: 'string' },
    timeout: { type: 'string' },
    retries: { type: 'string', default: '2' },
    memento: { type: 'boolean' },
    episodes: { type: 'string' },
    'memo-limit': { type: 'string' },
    seed: { type: 'string' },
    tutorial: { type: 'boolean' },
    primed: { type: 'boolean' },
    variant: { type: 'string' },
  },
});
function fail(why: string): never { console.error(why); process.exit(2); }

const models = options.models?.split(',').map((name) => name.trim()).filter(Boolean)
  ?? fail('usage: node harness/suite.ts --models <id>,<id> [--rooms <id>,<id> | --order <rooms file or batches folder>] [--effort high] [--again] [--concurrency 60] [--per-model <id>=<runs>[/copy]] [--spend-limit <usd>] [--daily-limit <usd>] [--folder <dir>] [--replay-refused] [--budget <actions>|none] [--walk-budget <metres>|none] [--variant <n>] [--memento [--episodes 3] [--memo-limit 1000] [--seed <text>]]');
if ([options.memento, options.tutorial, options.primed].filter(Boolean).length > 1) fail('give one of --memento, --tutorial and --primed');
if (!options.memento && (options.episodes || options.seed)) fail('--episodes and --seed are for --memento');
if (!options.memento && !options.primed && options['memo-limit']) fail('--memo-limit is for --memento, or --primed (the warm-up\'s notes)');
// Which version of each room every run plays: 0, the room as first built, unless --variant asks for another. A memento
// run plays the room's versions in an order of its own (memento.ts).
const variant = Number(options.variant ?? 0);
if (!(Number.isInteger(variant) && variant >= 0)) fail('--variant is a variant number: 0, the room as first built, or more');
if (options.memento && options.variant !== undefined) fail('--variant is not for --memento, whose plays take the room\'s variants in an order of their own');
const unknownModels = models.filter((name) => !Object.hasOwn(MODELS, name));
if (unknownModels.length) fail(`no model ${unknownModels.join(', ')} in harness/models.ts`);
// Every puzzle room by default, leaving out the tutorial rooms, which teach the controls; for memento runs,
// every room with a variant for each play; for the tutorial, its rooms, in their order. With --variant, only the rooms
// that have that variant: a room given with --rooms that does not is refused, and one in --order's rooms is left out.
const allRooms = readdirSync(join(root, 'src/rooms')).filter((file) => file.endsWith('.ts') && file !== 'index.ts').map((file) => file.slice(0, -3)).sort();
const episodes = Number(options.episodes ?? 3);
if (options.memento && !(Number.isInteger(episodes) && episodes >= 2)) fail('--episodes is 2 or more');
const variantsOf = async (id: string) => variantCount((await import(`../src/rooms/${id}.ts`)).default as RoomFile);
const playable = async (id: string) => (await variantsOf(id)) > (options.memento ? episodes - 1 : variant);
if (options.rooms && options.order) fail('give --rooms or --order, not both');
const named = options.rooms?.split(',').map((id) => id.trim()).filter(Boolean);
const ordered = options.order ? orderIn({ path: resolve(options.order) }) ?? fail(`no rooms file or folder of batches at ${resolve(options.order)}`) : undefined;
const unknownRooms = [...(named ?? []), ...(ordered ?? [])].filter((id) => !allRooms.includes(id));
if (unknownRooms.length) fail(`no room ${unknownRooms.join(', ')}`);
const unplayable = ordered ? (await Promise.all(ordered.map(async (id) => ((await playable(id)) ? [] : [id])))).flat() : [];
if (unplayable.length) {
  console.log(`leaving out ${unplayable.length} of the order's ${ordered!.length} rooms, with ${options.memento ? `too few variants to play ${episodes} times` : `no variant ${variant}`}${unplayable.length <= 20 ? `: ${unplayable.join(', ')}` : ''}`);
}
const given = named ?? ordered?.filter((id) => !unplayable.includes(id));
const tooFew = given ? (await Promise.all(given.map(async (id) => ((await playable(id)) ? [] : [id])))).flat() : [];
if (tooFew.length) fail(options.memento ? `too few variants to play ${episodes} times: ${tooFew.join(', ')}` : `no variant ${variant} in ${tooFew.join(', ')}`);
const rooms = given ?? (await Promise.all((options.tutorial ? [...TUTORIAL_ORDER] : allRooms.filter((id) => !TUTORIAL_ORDER.includes(id)))
  .map(async (id) => ((await playable(id)) ? [id] : [])))).flat();
if (!rooms.length) fail(`no ${options.tutorial ? 'tutorial ' : ''}room has a variant ${variant}`);
if (options.tutorial && given) {
  const untaught = given.filter((id) => !TUTORIAL_ORDER.includes(id));
  if (untaught.length) fail(`not tutorial rooms: ${untaught.join(', ')}`);
}
const concurrency = Number(options.concurrency), retries = Number(options.retries);
const spendLimit = options['spend-limit'] ? Number(options['spend-limit']) : Infinity;
const dailyLimit = options['daily-limit'] ? Number(options['daily-limit']) : undefined;
if (!(concurrency > 0) || !(retries >= 0) || !(spendLimit > 0) || !(dailyLimit === undefined || dailyLimit > 0)) {
  fail('--concurrency, --spend-limit and --daily-limit must be positive, --retries at least 0');
}
// At most so many runs of a model at once: the site's cap for it (site.ts), where its quota calls for one, or, for an
// open model we serve, as many as a copy plays before its replies slow (served.runsAtOnce in models.ts) times the
// copies of it up (its router says how many: serve.ts, route.ts), unless --per-model says otherwise, in runs
// (<model>=<runs>) or in runs a copy (<model>=<runs>/copy). The copies up are asked again once a minute, so a model's
// runs at once follow its servers as they come and go: with none up, none start, and the suite waits for one.
const unserved = new Set<string>();
const copiesUp = async ({ model }: { model: string }): Promise<number> => {
  const address = site.gateway.openai({ model }).url.replace(/\/v1$/, '');
  try {
    const answer = await fetch(`${address}/copies`);
    unserved.delete(model);
    return answer.ok ? ((await answer.json()) as { copies: number }).copies : 1;
  } catch {
    if (!unserved.has(model)) console.warn(`warning: no server for ${model} at ${address} (node harness/serve.ts ${model}); its runs will fail until one is there`);
    unserved.add(model);
    return 1;
  }
};
const caps = new Map<string, number>(), perCopy = new Map<string, number>(), copiesOf = new Map<string, number>();
for (const model of models) {
  const served = MODELS[model].served, siteCap = site.atOnce?.[model];
  if (siteCap !== undefined) caps.set(model, siteCap);
  else if (served) perCopy.set(model, served.runsAtOnce);
  else caps.set(model, Infinity);
}
for (const pair of (options['per-model'] ?? '').split(',').filter(Boolean)) {
  const [model, cap = ''] = pair.split('=');
  const [, runs, aCopy] = /^(\d+)(\/copy)?$/.exec(cap) ?? [];
  if (!models.includes(model) || !(Number(runs) > 0)) fail(`--per-model takes <model>=<runs> or <model>=<runs>/copy, for models in --models: not ${pair}`);
  if (aCopy) perCopy.set(model, Number(runs));
  else { perCopy.delete(model); caps.set(model, Number(runs)); }
}
const recount = async () => {
  for (const [model, runs] of perCopy) {
    const copies = await copiesUp({ model });
    if (copiesOf.has(model) && copies !== copiesOf.get(model)) {
      console.log(`${new Date().toISOString().slice(11, 19)}  ${model}: ${copies} ${copies === 1 ? 'copy' : 'copies'} up, so ${runs * copies} at once`);
    }
    copiesOf.set(model, copies);
    caps.set(model, runs * copies);
  }
};
await recount();

// Which code plays: the commit, and whether the tree has changes on top to what plays, not to a README or a tally, say
// (tree.ts; play.ts records the same for each run).
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const shown = (path: string) => (relative(root, path).startsWith('..') ? path : relative(root, path));
const commit = git('rev-parse', '--short=7', 'HEAD'), dirty = playedChanged({ root });
const stamp = `${commit}${dirty ? '-dirty' : ''}`;

// A room's record is its run's run.json, or its memento run's chain.json, which says the same of the whole run.
type Run = { status: string; costUsd: number; build?: string; limits?: object; plays?: { status: string }[] };
const record = options.memento ? 'chain.json' : 'run.json';
const runIn = (dir: string): Run | undefined => {
  const file = join(dir, record);
  try { return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined; } catch { return undefined; }
};
// A run is finished when the harness wrote how it ended; one that errored, or was cut short with the suite, is played
// again, its folder set aside. With --replay-refused, so is one its provider refused (a run ended by the API, not by
// play: a prompt the provider's filter still blocks after gemini.ts sends it again, say), the rest of the folder kept.
const finished = (run: Run | undefined) => run !== undefined && run.status !== 'running' && run.status !== 'error'
  && !(options['replay-refused'] && run.status === 'refused');
const unfinishedIn = (dir: string) => rooms.filter((room) => !finished(runIn(join(dir, room))));

// Each model's folder for this code, at this effort (its thinking level): runs/<model>/<effort>/<date>-<commit>/, or
// with a variant other than 0, <date>-<commit>-v<variant>/, a folder a variant played. One that a suite left unfinished
// on this commit, or on an earlier one whose changes since are all to files no play loads (tree.ts), is played on; one
// finished is not played again without --again, then in <date>-<commit>-2/ (or -v<variant>-2/) and on. A tree with
// changes to what plays may hold other code under the same commit, so its folder, <date>-<commit>-dirty/, is played on
// only on that commit and is never taken as finished.
const day = new Date().toISOString().slice(0, 10);
const pass = variant ? `-v${variant}` : '';
const folders = new Map<string, string>();
// A folder's name and the commit it was started on: <date>-<commit>, then -dirty on a tree with changes to what plays,
// the variant and the -2 and on of a suite played again.
const folderName = new RegExp(`^\\d{4}-\\d{2}-\\d{2}-([0-9a-f]{7})${dirty ? '-dirty' : ''}${pass}(-\\d+)?$`);
const runsRoot = options.runs ?? join(root, 'runs', ...(options.memento ? ['memento'] : options.tutorial ? ['tutorial'] : options.primed ? ['primed'] : []));
// With --folder, one model's runs go on in the folder given, whatever commit its runs were played on (each run records
// its own): to finish a suite in its folder with code changed only where its runs did not reach.
if (options.folder) {
  if (models.length !== 1) fail('--folder takes one model\'s folder: give one model');
  if (!existsSync(join(options.folder, 'suite.json'))) fail(`${options.folder} is not a suite's folder (no suite.json)`);
  folders.set(models[0], resolve(options.folder));
}
for (const model of options.folder ? [] : models) {
  const modelDir = resolve(runsRoot, model, options.effort!);
  const mine = existsSync(modelDir) ? readdirSync(modelDir).filter((name) => {
    const playedOn = folderName.exec(name)?.[1];
    return playedOn !== undefined && (dirty ? playedOn === commit : playsAsAt({ root, commit: playedOn }));
  }).sort() : [];
  const open = mine.filter((name) => unfinishedIn(join(modelDir, name)).length).at(-1);
  if (open) { folders.set(model, join(modelDir, open)); continue; }
  if (mine.length && !dirty && !options.again) {
    console.log(`${model}: already played on code that plays as ${commit}'s does, in ${shown(join(modelDir, mine.at(-1)!))}; --again plays it again`);
    continue;
  }
  let name = `${day}-${stamp}${pass}`;
  for (let n = 2; existsSync(join(modelDir, name)); n++) name = `${day}-${stamp}${pass}-${n}`;
  folders.set(model, join(modelDir, name));
}
if (!folders.size) process.exit(0);
for (const dir of folders.values()) mkdirSync(join(dir, 'logs'), { recursive: true });
// Each folder is this suite's while it plays (machine.ts): one another suite or an eval is playing is not played.
for (const [model, dir] of folders) {
  const other = claimFolder({ root, dir, by: `a suite of ${model}` });
  if (other) fail(`${shown(dir)} is being played by ${other}: not playing it`);
}
process.on('exit', () => { for (const dir of folders.values()) releaseFolder({ dir }); });

// With --primed, a model's warm-up: the tutorial it plays first, in its folder's warm-up/, and its record,
// tutorial.json, which holds the note its puzzle rooms are given.
type WarmUp = { status: string; costUsd: number; note?: string; plays: { status: string }[] };
const warmUpOf = ({ dir }: { dir: string }) => join(dir, 'warm-up');
const warmUpIn = ({ dir }: { dir: string }): WarmUp | undefined => {
  const file = join(warmUpOf({ dir }), 'tutorial.json');
  try { return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined; } catch { return undefined; }
};

// What each folder holds, for whoever finds it: kept up as runs finish, and when the suite ends.
const startedAt = new Date().toISOString();
const describe = (model: string, status: string) => {
  const dir = folders.get(model)!;
  const before = existsSync(join(dir, 'suite.json')) ? JSON.parse(readFileSync(join(dir, 'suite.json'), 'utf8')) : {};
  const done = rooms.map((room) => runIn(join(dir, room))).filter(finished) as Run[];
  writeFileSync(join(dir, 'suite.json'), JSON.stringify({
    model, effort: options.effort, commit, dirty, rooms: rooms.length,
    variant: options.memento ? undefined : variant,
    memento: options.memento ? { episodes, memoLimit: Number(options['memo-limit'] ?? 1000), seed: options.seed ?? '' } : undefined,
    tutorial: options.tutorial || undefined,
    primed: options.primed ? { warmUp: warmUpOf({ dir }), solved: warmUpIn({ dir })?.plays.filter((play) => play.status === 'solved').length, note: warmUpIn({ dir })?.note } : undefined,
    limits: done[0]?.limits, builds: [...new Set(done.map((run) => run.build))],
    status, finished: done.length, costUsd: spentIn(dir),
    // A memento run is not solved but finished; its plays are, and are counted by which play they were.
    ...(options.memento
      ? { solvedAtPlay: [...Array(episodes).keys()].map((index) => done.filter((run) => run.plays?.[index]?.status === 'solved').length) }
      : { solved: done.filter((run) => run.status === 'solved').length }),
    startedAt: before.startedAt ?? startedAt, endedAt: status === 'playing' ? undefined : new Date().toISOString(),
  }, null, 2));
};
// What the folder's runs cost, those set aside included, and its warm-up's.
const spentIn = (dir: string) => [...readdirSync(dir).map((name) => join(dir, name)), ...(existsSync(join(dir, 'set-aside')) ? readdirSync(join(dir, 'set-aside')).map((name) => join(dir, 'set-aside', name)) : [])]
  .reduce((total, path) => total + (runIn(path)?.costUsd ?? 0), 0) + (warmUpIn({ dir })?.costUsd ?? 0);
const spent = () => [...folders.values()].reduce((total, dir) => total + spentIn(dir), 0);

// With --daily-limit, while the billed runs on this machine have spent that much in the last 24 hours, no run starts,
// and every run this suite plays is held before its next request: the runs under runs/ (and --runs), every model's and
// every suite's, those played by hand there among them, but not an open model's (machine.ts). It is checked once a
// minute, and a run held looks again every half minute, so the day goes past the limit by about a minute of spend. A
// run playing is held rather than stopped, since one stopped is played again from its start; its room waits as it was,
// and the time held is not the model's (players.ts).
const holdFile = dailyLimit === undefined ? undefined : join(tmpdir(), `flint-daily-hold-${process.pid}`);
const childEnv = holdFile ? { ...process.env, DAILY_HOLD: holdFile } : process.env;
let held = false, relaunch = () => {};
const checkDay = () => {
  if (dailyLimit === undefined) return;
  const spentToday = spentInLastDay({ roots: [join(root, 'runs'), runsRoot] }), clock = new Date().toISOString().slice(11, 19);
  const said = `$${spentToday.toFixed(0)} spent in the last 24 hours, of the $${dailyLimit} daily limit`;
  if (!held && spentToday >= dailyLimit) {
    held = true;
    writeFileSync(holdFile!, said);
    console.log(`${clock}  holding every run: ${said}`);
  } else if (held && spentToday < dailyLimit) {
    held = false;
    rmSync(holdFile!, { force: true });
    console.log(`${clock}  going on: ${said}`);
    relaunch();
  }
};

// Each room is played by every model before the next room starts, so a suite stopped part way has compared the models
// on the same rooms.
interface Job { room: string; model: string; dir: string; tries: number }
const pending: Job[] = rooms.flatMap((room) => [...folders].map(([model, dir]) => ({ room, model, dir, tries: 0 })))
  .filter((job) => !finished(runIn(join(job.dir, job.room))));
const total = rooms.length * folders.size;
for (const model of folders.keys()) describe(model, 'playing');
console.log(`${total} ${options.memento ? `memento runs of ${episodes} plays` : 'runs'} (${rooms.length} rooms, effort ${options.effort}${options.memento ? '' : `, variant ${variant}`}), ${total - pending.length} already finished, ${concurrency} at once:`);
const capOf = (model: string) => (perCopy.has(model) ? ` (${perCopy.get(model)} a copy: ${caps.get(model)} at once, with ${copiesOf.get(model)} up)`
  : caps.get(model)! < Infinity ? ` (${caps.get(model)} at once)` : '');
for (const [model, dir] of folders) console.log(`  ${model}${capOf(model)} -> ${shown(dir)}`);

// The day's spend, looked at now and then once a minute, warm-ups and all (--daily-limit, above).
checkDay();
const dayCheck = dailyLimit === undefined ? undefined : setInterval(checkDay, 60_000);
// The copies up, once a minute (above), and more runs started where there are more.
const copyCheck = perCopy.size ? setInterval(() => void recount().then(() => relaunch()), 60_000) : undefined;
process.on('exit', () => { if (holdFile) rmSync(holdFile, { force: true }); });
// Stopped by Ctrl-C or a kill, it exits as it would, giving up its hold file and its folders.
for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143]] as const) process.once(signal, () => process.exit(code));

// With --primed, each model's warm-up, all at once, before any of its puzzle rooms; one that ends in an error is played
// on in its folder, which sets aside only the room that failed, as many times as a run is. A model whose warm-up does
// not finish plays no puzzle rooms.
if (options.primed) {
  const warmUp = async ({ model, dir }: { model: string; dir: string }): Promise<boolean> => {
    for (let tries = 0; tries <= retries; tries++) {
      if (warmUpIn({ dir })?.status === 'finished') return true;
      await new Promise<void>((settle) => {
        const passed = [['--cost-limit', options['cost-limit']], ['--timeout', options.timeout], ['--memo-limit', options['memo-limit']]]
          .flatMap(([flag, value]) => (value !== undefined ? [flag!, value] : []));
        const child = spawn(process.execPath, [join(root, 'harness', 'tutorial.ts'), '--model', model, '--effort', options.effort!, '--out', warmUpOf({ dir }), ...passed],
          { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], env: childEnv });
        const log = createWriteStream(join(dir, 'logs', 'warm-up.log'), { flags: 'a' });
        child.stdout.pipe(log, { end: false });
        child.stderr.pipe(log, { end: false });
        child.on('close', () => { log.end(); settle(); });
      });
    }
    return warmUpIn({ dir })?.status === 'finished';
  };
  console.log(`warming up: the tutorial, ${TUTORIAL_ORDER.length} rooms, for each model first`);
  await Promise.all([...folders].map(async ([model, dir]) => {
    const warmedUp = await warmUp({ model, dir });
    const warmUpRecord = warmUpIn({ dir });
    const clock = new Date().toISOString().slice(11, 19);
    if (warmedUp) {
      console.log(`${clock}  ${model}: warmed up, ${warmUpRecord!.plays.filter((play) => play.status === 'solved').length} of ${warmUpRecord!.plays.length} tutorial rooms solved, a note of ${[...(warmUpRecord!.note ?? '')].length} characters, $${warmUpRecord!.costUsd.toFixed(2)}`);
      return;
    }
    console.log(`${clock}  ${model}: its warm-up did not finish (${warmUpRecord?.status ?? 'no record'}), so it plays no puzzle rooms; see ${shown(join(dir, 'logs', 'warm-up.log'))}`);
    for (let index = pending.length - 1; index >= 0; index--) if (pending[index].model === model) pending.splice(index, 1);
  }));
}

const setAside = (job: Job) => {
  const from = join(job.dir, job.room);
  if (!existsSync(from)) return;
  mkdirSync(join(job.dir, 'set-aside'), { recursive: true });
  let n = 1;
  while (existsSync(join(job.dir, 'set-aside', `${job.room}.failed-${n}`))) n++;
  renameSync(from, join(job.dir, 'set-aside', `${job.room}.failed-${n}`));
};

let running = 0, done = total - pending.length, errorsInARow = 0, pausedUntil = 0, finishedSincePause = true, stopping: string | undefined;
let wake: NodeJS.Timeout | undefined;
const runningOf = new Map<string, number>();
const playOne = (job: Job) => new Promise<void>((settle) => {
  // A memento run left unfinished is played on in its own folder, which sets aside only the play that failed.
  if (!options.memento) setAside(job);
  job.tries++;
  const passed = [['--budget', options.budget], ['--walk-budget', options['walk-budget']], ['--cost-limit', options['cost-limit']], ['--timeout', options.timeout],
    ...(options.memento ? [['--episodes', String(episodes)], ['--memo-limit', options['memo-limit']], ['--seed', options.seed]] : [['--variant', String(variant)]]),
    ...(options.primed ? [['--primer', warmUpOf({ dir: job.dir })]] : [])]
    .flatMap(([flag, value]) => (value !== undefined ? [flag!, value] : []));
  const script = join(root, 'harness', options.memento ? 'memento.ts' : 'play.ts');
  const child = spawn(process.execPath, [script, job.room, '--model', job.model, '--effort', options.effort!, '--out', join(job.dir, job.room), ...passed], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], env: childEnv });
  const log = createWriteStream(join(job.dir, 'logs', `${job.room}.log`), { flags: 'a' });
  child.stdout.pipe(log, { end: false });
  child.stderr.pipe(log, { end: false });
  child.on('close', () => {
    log.end();
    const run = runIn(join(job.dir, job.room));
    const clock = new Date().toISOString().slice(11, 19);
    if (finished(run)) {
      errorsInARow = 0;
      finishedSincePause = true;
      done++;
      describe(job.model, 'playing');
      const ended = options.memento ? run!.plays!.map((play) => play.status).join(', ') : run!.status;
      console.log(`${clock}  ${String(done).padStart(3)}/${total}  ${job.room} ${job.model}: ${ended}, $${run!.costUsd.toFixed(2)}  (spent $${spent().toFixed(0)})`);
    } else {
      errorsInARow++;
      const again = job.tries <= retries;
      console.log(`${clock}  ${job.room} ${job.model}: ${run?.status ?? 'no record'} (try ${job.tries})${again ? ', playing it again' : ', giving up on it'}; see ${shown(join(job.dir, 'logs', `${job.room}.log`))}`);
      // Played again in its room's place in the order, not after every other room, so that the rooms given first (a
      // batch) are all finished before the rooms after them.
      if (again) {
        const place = pending.findIndex((waiting) => rooms.indexOf(waiting.room) > rooms.indexOf(job.room));
        pending.splice(place < 0 ? pending.length : place, 0, job);
      }
      // Errors one after another are the backend or the machine, not the rooms (another program killing every
      // browser on the machine, say): wait two minutes and go on, and stop only if they go on with nothing finished.
      if (errorsInARow >= 6) {
        errorsInARow = 0;
        if (!finishedSincePause) stopping ??= 'runs kept ending in errors, with none finished since a pause for them';
        else {
          finishedSincePause = false;
          pausedUntil = Date.now() + 120_000;
          console.log(`${clock}  six runs in a row ended in errors: waiting two minutes before starting more`);
        }
      }
    }
    settle();
  });
});

await new Promise<void>((allDone) => {
  const launch = () => {
    if (!stopping && spent() >= spendLimit) stopping = `spent $${spent().toFixed(0)} of the $${spendLimit} limit`;
    const paused = Date.now() < pausedUntil;
    while (!stopping && !paused && !held && running < concurrency) {
      // The first run waiting whose model is under its cap.
      const next = pending.findIndex((job) => (runningOf.get(job.model) ?? 0) < caps.get(job.model)!);
      if (next < 0) break;
      const [job] = pending.splice(next, 1);
      running++;
      runningOf.set(job.model, (runningOf.get(job.model) ?? 0) + 1);
      playOne(job).then(() => { running--; runningOf.set(job.model, runningOf.get(job.model)! - 1); launch(); });
    }
    // Held with runs still to start, it waits for the day's spend to fall below the limit (checkDay), and with none
    // of a model's copies up, for one (recount).
    const waiting = held || pending.some((job) => perCopy.has(job.model) && !caps.get(job.model));
    if (paused && !stopping) wake ??= setTimeout(() => { wake = undefined; launch(); }, pausedUntil - Date.now());
    else if (!running && !(waiting && pending.length && !stopping)) allDone();
  };
  relaunch = launch;
  launch();
});
clearInterval(dayCheck);
clearInterval(copyCheck);
console.log(stopping ? `stopped: ${stopping}; start the suite again on this commit to go on` : `done: ${done} of ${total} runs finished, $${spent().toFixed(2)} spent`);

// Each folder's tally and page to send, then the folder where the site keeps runs (store.ts): each run stored itself
// as it ended (play.ts), and the logs, runs set aside, tallies and page go now.
const node = (script: string, ...args: string[]) => {
  try { execFileSync(process.execPath, [join(root, 'harness', script), ...args], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] }); }
  catch { console.warn(`harness/${script} ${args.join(' ')} failed`); }
};
const tally = options.memento ? 'memento-tally.ts' : 'tally.ts';
for (const [model, dir] of folders) {
  describe(model, stopping ? `stopped: ${stopping}` : unfinishedIn(dir).length ? 'unfinished: runs gave up after errors' : 'finished');
  node(tally, dir, '--write');
  if (options.tutorial) node('tutorial-tally.ts', dir, '--write');
  node('share.ts', dir);
  store(dir);
}
execFileSync(process.execPath, [join(root, 'harness', tally), ...folders.values()], { cwd: root, stdio: 'inherit' });
if (options.tutorial) execFileSync(process.execPath, [join(root, 'harness', 'tutorial-tally.ts'), ...folders.values()], { cwd: root, stdio: 'inherit' });
