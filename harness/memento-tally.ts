//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What memento runs came to (memento.ts, suite.ts --memento): `node harness/memento-tally.ts
// runs/memento/claude-opus-5-5/high/<date>-<commit>`, or `--latest` for the newest folder of each model at each effort
// and note limit under runs/memento/. A model is named with its effort and its note limit, so runs at several limits
// are compared side by side. For each, on the rooms every one has finished: how many rooms each play solved (the
// first play is the room played without a note, the later ones with one), how soon, and the minutes and actions to
// solve, a play that did not solve counted at the time limit and its budget of actions, which weigh solving more often
// and solving sooner together; how
// often a play solved after the one before it did or did not, how much sooner a room solved twice was solved the
// second time, and each later play against the first, room by room; the notes; then each variant's solves at any play,
// which says whether the variants are as hard as each other. Reads the runs as they stand, so it can be run while a
// suite plays. With --write and one folder, it writes this as tally.txt in the folder, and tally.csv beside it, a line
// a play.

import { parseArgs } from 'node:util';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const { values: options, positionals } = parseArgs({ allowPositionals: true, options: { latest: { type: 'boolean' }, write: { type: 'boolean' } } });
function fail(why: string): never { console.error(why); process.exit(2); }

// The newest folder of each model at each effort and note limit under runs/memento/, wherever a suite kept it (--runs
// may put each limit in a folder of its own, runs/memento/memo-100/<model>/<effort>/): an eval folder is named by date
// and commit and holds suite.json, which says when it started; two on one day are told apart by that, not their names.
const runsRoot = join(root, 'runs', 'memento');
const within = (dir: string) => readdirSync(dir).filter((name) => statSync(join(dir, name)).isDirectory()).map((name) => join(dir, name));
const evalFolders = (dir: string, depth: number): string[] => (!existsSync(dir) || depth < 0 ? [] : within(dir).flatMap((sub) =>
  (/\/\d{4}-\d{2}-\d{2}-[^/]+$/.test(sub) && existsSync(join(sub, 'suite.json')) ? [sub] : evalFolders(sub, depth - 1))));
const latest = () => {
  const newest = new Map<string, string>();
  const suites = evalFolders(runsRoot, 4).map((dir) => ({ dir, suite: JSON.parse(readFileSync(join(dir, 'suite.json'), 'utf8')) }));
  for (const { dir, suite } of suites.sort((a, b) => String(a.suite.startedAt).localeCompare(String(b.suite.startedAt)))) {
    newest.set(`${suite.model}/${suite.effort}/${suite.memento?.memoLimit}`, dir);
  }
  return [...newest.values()];
};
const folders = options.latest ? latest() : positionals.map((dir) => resolve(dir));
if (!folders.length) fail('usage: node harness/memento-tally.ts <memento eval folder>... | --latest  [--write]');
if (options.write && folders.length !== 1) fail('--write takes one folder');

interface Play {
  episode: number; variant: number; status: string; actions: number; solutionActions: number; budget: number; moves: number;
  modelSeconds: number; costUsd: number; memo?: string; memoCharacters?: number; memoTruncated?: boolean;
}
interface Chain {
  room: string; player: string; effort: string; episodes: number; memoLimit: number; status: string; costUsd: number; plays: Play[];
  limits?: { timeoutSeconds: number }; label: string;
}
// Only each room's finished memento run counts. A model is named with its effort and note limit, and with the
// folder's name where two folders hold it at the same effort and limit.
const found = folders.flatMap((folder) => readdirSync(folder)
  .filter((name) => existsSync(join(folder, name, 'chain.json')))
  .map((name) => ({ folder, chain: JSON.parse(readFileSync(join(folder, name, 'chain.json'), 'utf8')) as Chain })));
const named = (chain: Chain) => `${chain.player}/${chain.effort}, ${chain.memoLimit ? `notes ${chain.memoLimit}` : 'no notes'}`;
const foldersOf = (label: string) => new Set(found.filter(({ chain }) => named(chain) === label).map(({ folder }) => folder));
for (const { folder, chain } of found) chain.label = named(chain) + (foldersOf(named(chain)).size > 1 ? ` (${basename(folder)})` : '');
const chains = found.map(({ chain }) => chain).filter((chain) => chain.status === 'finished');
const stillPlaying = found.length - chains.length;
const settings = [...new Set(chains.map((chain) => `${chain.episodes} plays each, ${chain.memoLimit ? `notes of at most ${chain.memoLimit} characters` : 'no notes'}`))];

/** A run's room's file, in src/rooms. */
const roomFileOf = (room: string) => join(root, 'src/rooms', `${room}.ts`);
const groupOf = (room: string) => readFileSync(roomFileOf(room), 'utf8').match(/group: '([^']+)'/)?.[1] ?? '?';
// By model and effort, then by note limit, shortest first.
const limitOf = new Map(chains.map((chain) => [chain.label, chain.memoLimit]));
const modelOf = (label: string) => label.replace(/, (no notes|notes \d+).*$/, '');
const models = [...new Set(chains.map((chain) => chain.label))]
  .sort((a, b) => modelOf(b).localeCompare(modelOf(a)) || limitOf.get(a)! - limitOf.get(b)! || a.localeCompare(b));
const rooms = [...new Set(chains.map((chain) => chain.room))].sort();
const find = (room: string, model: string) => chains.find((chain) => chain.room === room && chain.label === model);
const solved = (play: Play | undefined) => play?.status === 'solved';
const median = (values: number[]) => {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
};
const percent = (part: number, whole: number) => (whole ? `${Math.round((100 * part) / whole)}%` : '-');
const pad = (text: string | number, width: number) => String(text).padEnd(width);
// A room whose solution takes no actions (all walking) counts as one taking one, as its budget does (play.ts).
const overSolution = (play: Play) => play.actions / Math.max(1, play.solutionActions);
// Minutes to solve, a play that did not solve counted at the time limit (it may have stopped sooner, out of actions):
// lower is better, for solving more often and for solving sooner alike.
const minutes = (chain: Chain, play: Play) => (solved(play) ? play.modelSeconds : chain.limits?.timeoutSeconds ?? 900) / 60;
// Actions to solve, as the room counts them, a play that did not solve counted at its budget (ten times the solution's).
const actionsTo = (play: Play) => (solved(play) ? play.actions : play.budget);
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
/** The mean and its standard error. */
const meanAndError = (values: number[]) => {
  const m = mean(values);
  return { mean: m, error: values.length > 1 ? Math.sqrt(values.reduce((sum, value) => sum + (value - m) ** 2, 0) / (values.length - 1) / values.length) : NaN };
};
const signed = (value: number) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}`;
// How likely a split at least this uneven is by chance, if neither play is likelier to solve a room than the other:
// the exact two-sided sign test on the rooms one solved and the other did not (McNemar's).
const signTest = (gained: number, lost: number) => {
  const n = gained + lost;
  let tail = 0, choose = 1;
  for (let i = 0; i <= Math.min(gained, lost); i++) { tail += choose; choose = (choose * (n - i)) / (i + 1); }
  return Math.min(1, (2 * tail) / 2 ** n);
};

const out: string[] = [];
const say = (line = '') => out.push(line);
say(folders.join('\n'));
say(`${chains.length} memento runs finished over ${rooms.length} rooms${settings.length ? ` (${settings.join('; ')})` : ''}${stillPlaying ? `, ${stillPlaying} still playing or errored` : ''}`);
// Rooms every model has finished, so the models are compared on the same rooms, played in the same order.
const common = rooms.filter((room) => models.every((model) => find(room, model)));
const plays = Math.max(0, ...chains.map((chain) => chain.episodes));
const cap = Math.round((chains[0]?.limits?.timeoutSeconds ?? 900) / 60);
// Several models, or one at several note limits, side by side: rooms solved at each play, minutes and actions to solve
// at each, the last play against the first room by room, the rooms solved at one play and lost at the next, the notes,
// the cost.
if (models.length > 1) {
  say();
  say(`side by side, on the ${common.length} rooms all played; minutes and actions to solve are means, a play not solved counted at ${cap} minutes and its budget of actions:`);
  const columns = [Math.max(...models.map((model) => model.length)) + 2, 18, 24, 22, 22, 8, 22];
  say(['', 'solved by play', 'minutes by play', 'actions by play', `play ${plays} − play 1`, 'lost', 'notes: median, cut'].map((text, index) => pad(text, columns[index])).join('') + 'cost');
  for (const model of models) {
    const mine = common.map((room) => find(room, model)!);
    const byPlay = [...Array(plays).keys()];
    const change = meanAndError(mine.map((chain) => minutes(chain, chain.plays[plays - 1]) - minutes(chain, chain.plays[0])));
    const lost = mine.reduce((count, chain) => count + chain.plays.slice(0, -1).filter((play, index) => solved(play) && !solved(chain.plays[index + 1])).length, 0);
    const notes = mine.flatMap((chain) => chain.plays.filter((play) => play.memo !== undefined));
    say([model, byPlay.map((index) => mine.filter((chain) => solved(chain.plays[index])).length).join(' / '),
      byPlay.map((index) => mean(mine.map((chain) => minutes(chain, chain.plays[index]))).toFixed(1)).join(' / '),
      byPlay.map((index) => mean(mine.map((chain) => actionsTo(chain.plays[index]))).toFixed(1)).join(' / '),
      `${signed(change.mean)} ± ${change.error.toFixed(1)} min`, String(lost),
      notes.length ? `${median(notes.map((play) => play.memoCharacters ?? 0))}, ${notes.filter((play) => play.memoTruncated).length} of ${notes.length}` : 'none']
      .map((text, index) => pad(text, columns[index])).join('') + `$${mine.reduce((sum, chain) => sum + chain.costUsd, 0).toFixed(0)}`);
  }
  say(`(lost: a play solved and the next not, in any room; ± is the standard error of the room-by-room change)`);
}
for (const model of models) {
  const mine = common.map((room) => find(room, model)!);
  const at = (episode: number) => mine.flatMap((chain) => chain.plays.filter((play) => play.episode === episode));
  say();
  say(`${model}, on the ${common.length} rooms all played: $${mine.reduce((sum, chain) => sum + chain.costUsd, 0).toFixed(0)}`);
  // How each play's runs ended, in a column as wide as the longest.
  const endingsOf = (episode: number) => Object.entries(at(episode).reduce<Record<string, number>>((counts, play) => ({ ...counts, [play.status]: (counts[play.status] ?? 0) + 1 }), {}))
    .sort(([, a], [, b]) => b - a).map(([status, count]) => `${status} ${count}`).join(', ');
  const endingsWidth = Math.max(46, ...[...Array(plays).keys()].map((index) => endingsOf(index + 1).length + 2));
  say(`  play  solved        minutes  ${pad('how plays ended', endingsWidth)}median when solved   (minutes: to solve, a mean, a play not solved counted at ${cap})`);
  for (let episode = 1; episode <= plays; episode++) {
    const these = at(episode), wins = these.filter(solved);
    const toSolve = mean(mine.map((chain) => minutes(chain, chain.plays[episode - 1])));
    say(`  ${pad(episode, 6)}${pad(`${wins.length} (${percent(wins.length, these.length)})`, 14)}${pad(toSolve.toFixed(1), 9)}${pad(endingsOf(episode), endingsWidth)}`
      + (wins.length ? `${(median(wins.map((play) => play.modelSeconds)) / 60).toFixed(1)} min, ${median(wins.map(overSolution)).toFixed(1)}x the solution's actions, ${median(wins.map((play) => play.moves))} replies` : '-'));
  }
  // What one play's note did for the next: how often the next solved after it solved and after it did not, and, of
  // rooms solved both times, how much sooner the next was, in actions over its own solution's and the model's time.
  say();
  for (let episode = 1; episode < plays; episode++) {
    const pairs = mine.map((chain) => [chain.plays[episode - 1], chain.plays[episode]] as const).filter(([first, next]) => first && next);
    const afterWin = pairs.filter(([first]) => solved(first)), afterLoss = pairs.filter(([first]) => !solved(first));
    const both = afterWin.filter(([, next]) => solved(next)), onlyNext = afterLoss.filter(([, next]) => solved(next));
    say(`  play ${episode + 1} after play ${episode}: solved ${both.length} of ${afterWin.length} after it solved (${percent(both.length, afterWin.length)}), `
      + `${onlyNext.length} of ${afterLoss.length} after it did not (${percent(onlyNext.length, afterLoss.length)})`);
    if (both.length) {
      say(`    solved both times (${both.length}): play ${episode + 1} took a median ${median(both.map(([first, next]) => overSolution(next) / overSolution(first))).toFixed(2)}x play ${episode}'s actions over the solution's, `
        + `${median(both.map(([first, next]) => next.modelSeconds / Math.max(1, first.modelSeconds))).toFixed(2)}x its time`);
    }
  }
  // Each later play against the first, room by room: the rooms it solved that the first did not, and the other way.
  for (let episode = 2; episode <= plays; episode++) {
    const pairs = mine.map((chain) => [chain.plays[0], chain.plays[episode - 1]] as const).filter(([first, later]) => first && later);
    const gained = pairs.filter(([first, later]) => !solved(first) && solved(later)).length;
    const lost = pairs.filter(([first, later]) => solved(first) && !solved(later)).length;
    const change = meanAndError(mine.map((chain) => minutes(chain, chain.plays[episode - 1]) - minutes(chain, chain.plays[0])));
    say(`  play ${episode} against play 1: ${gained} rooms solved only at play ${episode}, ${lost} only at play 1 (sign test p = ${signTest(gained, lost).toPrecision(2)}); `
      + `${signed(change.mean)} ± ${change.error.toFixed(1)} minutes to solve`);
  }
  const notes = mine.flatMap((chain) => chain.plays.filter((play) => play.memo !== undefined));
  if (notes.length) {
    say(`  notes: ${notes.length}, a median ${median(notes.map((play) => play.memoCharacters ?? 0))} characters; ${notes.filter((play) => play.memoTruncated).length} cut to the limit, ${notes.filter((play) => !play.memo).length} empty`);
  }
  // Each variant's solves, at whichever play it came: the plays shuffle the variants, so a variant much harder than
  // the others makes the plays noisier, not one of them harder.
  const variants = [...new Set(mine.flatMap((chain) => chain.plays.map((play) => play.variant)))].sort((a, b) => a - b);
  say(`  by variant, at any play: ${variants.map((variant) => {
    const these = mine.flatMap((chain) => chain.plays.filter((play) => play.variant === variant));
    return `v${variant} ${these.filter(solved).length} of ${these.length}`;
  }).join(', ')}`);
}

say();
const width = Math.max(...models.map((model) => model.length), 18) + 2;
say(`${pad('family, rooms solved at play 1 / play 2 / ...', 48)}${models.map((model) => pad(model, width)).join('')}`);
for (const group of [...new Set(common.map(groupOf))].sort()) {
  const here = common.filter((room) => groupOf(room) === group);
  say(`${pad(`${group} (${here.length})`, 48)}${models.map((model) => pad([...Array(plays).keys()].map((index) => here.filter((room) => solved(find(room, model)!.plays[index])).length).join(' / '), width)).join('')}`);
}
console.log(out.join('\n'));

if (options.write) {
  const columns = ['room', 'group', 'model', 'effort', 'memoLimit', 'episode', 'variant', 'status', 'actions', 'solutionActions', 'budget', 'moves', 'modelSeconds', 'costUsd', 'memoCharacters', 'memoTruncated'];
  const lines = chains.sort((a, b) => a.room.localeCompare(b.room) || a.player.localeCompare(b.player)).flatMap((chain) => chain.plays.map((play) =>
    [chain.room, groupOf(chain.room), chain.player, chain.effort, chain.memoLimit, play.episode, play.variant, play.status, play.actions, play.solutionActions, play.budget, play.moves, play.modelSeconds, play.costUsd.toFixed(4), play.memoCharacters ?? '', play.memoTruncated ?? '']
      .map((value) => (/[",]/.test(String(value)) ? `"${String(value).replace(/"/g, '""')}"` : value)).join(',')));
  writeFileSync(join(folders[0], 'tally.txt'), out.join('\n') + '\n');
  writeFileSync(join(folders[0], 'tally.csv'), [columns.join(','), ...lines].join('\n') + '\n');
  console.log(`\n${join(folders[0], 'tally.txt')}, tally.csv`);
}
