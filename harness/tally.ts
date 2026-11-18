//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What evals came to: `node harness/tally.ts runs/claude-opus-5-5/high/<date>-<commit> runs/gemini-3.8-flash/high/...`,
// or `--latest` for the newest folder of each model at each effort under runs/ (of variant 0, or --variant's). For each
// model, how many rooms it solved, how its runs ended and what they cost, compared on the rooms every one has finished;
// how many it solved at a first try (with no reset or undo before the solve) and how many resets came before its
// solves; then each family of rooms, and which rooms only some solved; and in the rooms with a route (RoomFile.route),
// how far each walked and its SPL. Reads the runs as they stand, so it can be run while a suite plays; with --order, the
// order the suites were given the rooms in, it compares them on the rooms from the start of it that every model has
// finished, which a tally of suites still playing should be. With --write and
// one folder, it writes this as tally.txt in the folder, and tally.csv beside it, a line a run, its resets, whether it
// was a first try, how far it walked and its SPL among the columns.

import { parseArgs } from 'node:util';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { orderIn } from './order.ts';

const root = resolve(import.meta.dirname, '..');
const { values: options, positionals } = parseArgs({ allowPositionals: true, options: { latest: { type: 'boolean' }, write: { type: 'boolean' }, variant: { type: 'string' }, order: { type: 'string' }, 'without-refused': { type: 'boolean' } } });
function fail(why: string): never { console.error(why); process.exit(2); }

// The newest folder of each model at each effort, runs/<model>/<effort>/, of the variant played (suite.ts --variant):
// variant 0's folders are named <date>-<commit>, another's <date>-<commit>-v<variant>, each with -2 and on after it for
// a suite played again; by date first, so the last by name. Memento runs (runs/memento/) have a tally of their own,
// memento-tally.ts; the tutorial (runs/tutorial/) and puzzle rooms played after it (runs/primed/) are tallied when
// named, and the tutorial by tutorial-tally.ts too.
const runsRoot = join(root, 'runs');
const within = (dir: string) => readdirSync(dir).filter((name) => statSync(join(dir, name)).isDirectory()).map((name) => join(dir, name));
const variant = Number(options.variant ?? 0);
if (!(Number.isInteger(variant) && variant >= 0)) fail('--variant is a variant number: 0, the room as first built, or more');
if (options.variant !== undefined && !options.latest) fail('--variant is for --latest: a folder named is tallied as it is');
const variantOf = (dir: string) => Number(/-v(\d+)(-\d+)?$/.exec(dir)?.[1] ?? 0);
const latest = () => within(runsRoot).filter((dir) => !['scratch', 'memento', 'tutorial', 'primed'].includes(basename(dir))).flatMap(within)
  .map((level) => within(level).filter((dir) => /\/\d{4}-\d{2}-\d{2}-[^/]+$/.test(dir) && variantOf(dir) === variant).sort().at(-1))
  .filter((dir): dir is string => dir !== undefined);
const folders = (options.latest ? latest() : positionals.map((dir) => resolve(dir)));
if (!folders.length) fail('usage: node harness/tally.ts <eval folder>... | --latest [--variant <n>]  [--order <rooms file or batches folder>] [--without-refused] [--write]');
// The rooms in the order the suites were given them (--order, order.ts).
const order = options.order ? orderIn({ path: resolve(options.order) }) ?? fail(`no rooms file or folder of batches at ${resolve(options.order)}`) : undefined;
if (order && !order.length) fail(`no rooms in ${options.order}`);
if (options.write && folders.length !== 1) fail('--write takes one folder');

interface Run {
  room: string; player: string; effort?: string; status: string; actions: number; solutionActions: number;
  limits: { budget: number | null; walkBudget?: number }; moves: number; modelSeconds: number; costUsd: number; usage: { emptyReplies?: number; nudges?: number; waitedSeconds?: number };
  /** Metres walked over the floor, and in a room with a route its length and the run's SPL (none in a run.json without
   * them). */
  walked?: number; route?: number; spl?: number;
  /**
   * How many resets came before the solve (all it played, in a run not solved), and whether it was solved with none: in
   * a run whose run.json does not keep them, read from its steps (resetsPlayed); unknown in one that keeps no steps
   * either.
   */
  resets?: number; firstTry?: boolean;
  /** How many undos took something back (see harness/play.ts); none in a run.json without the count. */
  undos?: number;
  /** A puzzle room played after the tutorial (suite.ts --primed): the note it left, given with its goal. */
  primer?: { note: string };
  label: string;
}
// The resets a run's steps played, for a run whose run.json does not count them: a run ends at its solve, so they all
// came before it. Unknown for a run that keeps no steps (a copy of only its run.json), not none.
const resetsPlayed = ({ runFolder }: { runFolder: string }): number | undefined => {
  const stepsFile = join(runFolder, 'steps.jsonl');
  if (!existsSync(stepsFile)) return undefined;
  return readFileSync(stepsFile, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line) as { token: string; rejected?: boolean })
    .filter((step) => !step.rejected && step.token.trim() === 'reset').length;
};
// Only each room's finished run counts; runs set aside (in set-aside/, or beside the others, named .failed-<n> or
// .superseded-<n>), and runs still playing, do not. A model is named with its effort, as its folder is, and with the
// folder's name where two folders hold it at the same effort.
const setAside = (name: string) => name === 'set-aside' || /\.(failed|superseded)-\d+$/.test(name);
const found = folders.flatMap((folder) => readdirSync(folder)
  .filter((name) => !setAside(name) && existsSync(join(folder, name, 'run.json')))
  .map((name) => {
    const run = JSON.parse(readFileSync(join(folder, name, 'run.json'), 'utf8')) as Run;
    run.resets ??= resetsPlayed({ runFolder: join(folder, name) });
    if (run.resets !== undefined) run.firstTry ??= run.status === 'solved' && run.resets === 0 && !run.undos;
    return { folder, run };
  }));
// A run given the tutorial's note is the model's primed, to be compared with its runs without.
const named = (run: Run) => `${run.player}/${run.effort ?? 'high'}${run.primer ? ' primed' : ''}`;
const foldersOf = (label: string) => new Set(found.filter(({ run }) => named(run) === label).map(({ folder }) => folder));
for (const { folder, run } of found) run.label = named(run) + (foldersOf(named(run)).size > 1 ? ` (${basename(folder)})` : '');
const runs = found.map(({ run }) => run).filter((run) => run.status !== 'running' && run.status !== 'error');
const stillPlaying = found.length - runs.length;

/** A run's room's file, in src/rooms. */
const roomFileOf = (room: string) => join(root, 'src/rooms', `${room}.ts`);
const groupOf = (room: string) => readFileSync(roomFileOf(room), 'utf8').match(/group: '([^']+)'/)?.[1] ?? '?';
const models = [...new Set(runs.map((run) => run.label))].sort().reverse();
const rooms = [...new Set(runs.map((run) => run.room))].sort();
const solved = (run: Run | undefined) => run?.status === 'solved';
const find = (room: string, model: string) => runs.find((run) => run.room === room && run.label === model);
const median = (values: number[]) => {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
};
const percent = (part: number, whole: number) => (whole ? `${Math.round((100 * part) / whole)}%` : '-');
const pad = (text: string | number, width: number) => String(text).padEnd(width);
const width = Math.max(...models.map((model) => model.length), 18) + 2;

const out: string[] = [];
const say = (line = '') => out.push(line);
say(folders.join('\n'));
say(`${runs.length} runs finished over ${rooms.length} rooms${stillPlaying ? `, ${stillPlaying} still playing or errored` : ''}`);
say();
// Rooms every model has a finished run in, so the models are compared on the same rooms. With --order, only those from
// the start of the order up to the first that some model has not finished: while the suites play, the rooms every model
// has finished are the ones whose runs ended soonest, the quick solves among them, where the first rooms of an order
// dealt fairly are a fair sample of the rooms, whatever their runs came to. With --without-refused, a room where some
// model's run ended refused (its provider would not take the request, or stopped the reply: a run ended by the API, not
// by play) is left out for every model, and in order passed over, not waited on.
const finishedByAll = (room: string) => models.every((model) => find(room, model));
const refusedIn = (room: string) => Boolean(options['without-refused']) && models.some((model) => find(room, model)?.status === 'refused');
const firstUnfinished = order?.findIndex((room) => !finishedByAll(room) && !refusedIn(room)) ?? -1;
const reached = !order ? rooms.filter((room) => finishedByAll(room) || refusedIn(room)) : order.slice(0, firstUnfinished < 0 ? order.length : firstUnfinished);
const leftOut = reached.filter(refusedIn);
const common = reached.filter((room) => finishedByAll(room) && !refusedIn(room));
if (order) {
  const next = order[firstUnfinished];
  say(`in order: the first ${reached.length} of ${order.length} rooms, which every model has finished`
    + (next ? `; next ${next}, waiting on ${models.filter((model) => !find(next, model)).join(', ')}` : ''));
}
if (leftOut.length) say(`left out: ${leftOut.length} rooms where a run ended refused (${leftOut.map((room) => `${room}: ${models.filter((model) => find(room, model)?.status === 'refused').join(', ')}`).join('; ')})`);
if (order || leftOut.length) say();
say(`${pad('model', width)}solved (of ${common.length} rooms all played)  how runs ended                                     cost      median when solved`);
for (const model of models) {
  const mine = common.map((room) => find(room, model)!);
  const wins = mine.filter(solved);
  const endings = Object.entries(mine.reduce<Record<string, number>>((counts, run) => ({ ...counts, [run.status]: (counts[run.status] ?? 0) + 1 }), {}))
    .sort(([, a], [, b]) => b - a).map(([status, count]) => `${status} ${count}`).join(', ');
  const cost = mine.reduce((sum, run) => sum + run.costUsd, 0);
  say(`${pad(model, width)}${pad(`${wins.length} (${percent(wins.length, mine.length)})`, 33)}${pad(endings, 51)}${pad(`$${cost.toFixed(0)}`, 10)}`
    + (wins.length ? `${(median(wins.map((run) => run.modelSeconds)) / 60).toFixed(1)} min, ${median(wins.map((run) => run.actions / Math.max(1, run.solutionActions))).toFixed(1)}x the solution's actions` : '-'));
}
// Empty replies the harness asked for again (players.ts): the same request, which the model cannot tell from its first
// asking, and then with a nudge, which it can, so the strict count takes a nudged run as lost. And time spent waiting
// on refused requests, which is not counted as the model's.
for (const model of models) {
  const mine = common.map((room) => find(room, model)!);
  const resent = mine.filter((run) => run.usage.emptyReplies);
  const nudged = mine.filter((run) => run.usage.nudges);
  if (resent.length) say(`${pad(model, width)}${resent.reduce((sum, run) => sum + run.usage.emptyReplies!, 0)} empty replies asked for again, in ${resent.length} runs`);
  const waited = mine.reduce((sum, run) => sum + (run.usage.waitedSeconds ?? 0), 0);
  if (nudged.length) say(`${pad(model, width)}nudged after an empty reply in ${nudged.length} runs, ${nudged.filter(solved).length} of them then solved: ${mine.filter(solved).length - nudged.filter(solved).length} solved without a nudge`);
  if (waited >= 60) say(`${pad(model, width)}${(waited / 60).toFixed(0)} min waiting on refused requests (busy or over quota), not counted as the model's`);
}

// First tries, on the rooms every model has finished: the rooms solved with no reset or undo before the solve, of all
// and of those solved, which tells a player who worked the answer out from one who tried until it worked; and the
// resets before a solve and in a run (a run not solved counting every reset it played), each the mean. A run whose
// resets are unknown (it kept no steps) is left out of all of them, and the line says how many were.
say();
say(`${pad('model', width)}first try (solved, no reset)   of its solves   resets (mean): before a solve, in a run`);
const meanResets = ({ runsCounted }: { runsCounted: Run[] }) =>
  (runsCounted.length ? (runsCounted.reduce((sum, run) => sum + run.resets!, 0) / runsCounted.length).toFixed(1) : '-');
for (const model of models) {
  const mine = common.map((room) => find(room, model)!);
  const known = mine.filter((run) => run.resets !== undefined);
  const wins = known.filter(solved);
  const firstTries = wins.filter((run) => run.firstTry).length;
  const unknown = mine.length - known.length;
  say(`${pad(model, width)}${pad(`${firstTries} (${percent(firstTries, known.length)})`, 31)}${pad(`${firstTries} of ${wins.length}`, 16)}`
    + `${meanResets({ runsCounted: wins })}, ${meanResets({ runsCounted: known })}`
    + (unknown ? `  (${unknown} ${unknown === 1 ? 'run' : 'runs'} left out: no steps kept, so resets unknown)` : ''));
}

// Walking, in the rooms with a route that every model has finished: SPL (solved, times the route over the longer of it
// and the walk), its mean over the runs, and the median walk against the route, of the runs solved and of all.
const routed = common.filter((room) => models.every((model) => find(room, model)!.spl !== undefined));
if (routed.length) {
  say();
  say(`${pad('model', width)}SPL (mean, ${routed.length} rooms with a route)   walked over the route, median: solved, all`);
  for (const model of models) {
    const mine = routed.map((room) => find(room, model)!);
    const over = (runs: Run[]) => (runs.length ? `${median(runs.map((run) => (run.walked ?? 0) / run.route!)).toFixed(2)}x` : '-');
    const spl = mine.reduce((sum, run) => sum + run.spl!, 0) / mine.length;
    say(`${pad(model, width)}${pad(spl.toFixed(2), 41)}${over(mine.filter(solved))}, ${over(mine)}`);
  }
}

say();
say(`${pad('family', 30)}${models.map((model) => pad(model, width)).join('')}`);
for (const group of [...new Set(common.map(groupOf))].sort()) {
  const here = common.filter((room) => groupOf(room) === group);
  say(`${pad(`${group} (${here.length})`, 30)}${models.map((model) => pad(here.filter((room) => solved(find(room, model))).length, width)).join('')}`);
}

if (models.length > 1) {
  say();
  say('solved by some of the models, not all:');
  const split = common.filter((room) => { const count = models.filter((model) => solved(find(room, model))).length; return count > 0 && count < models.length; });
  for (const room of split) say(`  ${pad(room, 28)}${models.map((model) => pad(solved(find(room, model)) ? model : '', width)).join('')}`);
  const byAll = common.filter((room) => models.every((model) => solved(find(room, model))));
  const byNone = common.filter((room) => !models.some((model) => solved(find(room, model))));
  say();
  say(`solved by all ${models.length}: ${byAll.length}${byAll.length ? ` (${byAll.join(', ')})` : ''}`);
  say(`solved by none: ${byNone.length}`);
}
console.log(out.join('\n'));

if (options.write) {
  const columns = ['room', 'group', 'model', 'effort', 'status', 'actions', 'solutionActions', 'budget', 'resets', 'firstTry', 'walked', 'route', 'walkBudget', 'spl', 'moves', 'emptyReplies', 'nudges', 'waitedSeconds', 'modelSeconds', 'costUsd'];
  const lines = runs.sort((a, b) => a.room.localeCompare(b.room) || a.player.localeCompare(b.player)).map((run) =>
    [run.room, groupOf(run.room), run.player, run.effort ?? '', run.status, run.actions, run.solutionActions, run.limits.budget, run.resets ?? '-', run.firstTry ?? '-', run.walked ?? '', run.route ?? '', run.limits.walkBudget ?? '', run.spl ?? '', run.moves, run.usage.emptyReplies ?? 0, run.usage.nudges ?? 0, Math.round(run.usage.waitedSeconds ?? 0), run.modelSeconds, run.costUsd.toFixed(4)]
      .map((value) => (/[",]/.test(String(value)) ? `"${String(value).replace(/"/g, '""')}"` : value)).join(','));
  writeFileSync(join(folders[0], 'tally.txt'), out.join('\n') + '\n');
  writeFileSync(join(folders[0], 'tally.csv'), [columns.join(','), ...lines].join('\n') + '\n');
  console.log(`\n${join(folders[0], 'tally.txt')}, tally.csv`);
}
