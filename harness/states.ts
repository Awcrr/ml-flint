//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// How many game states each run brought its room to, against its room's solution:
// `node harness/states.ts runs/<model>/<effort>/<date>-<commit> ... [--people <results.json>,...] --out <file.csv>
// [--jobs 32] [--fresh]`.
//
// A game state is how the room stands: where every body is and how it is turned (to a millimetre, and to a thousandth
// of its quaternion), which piece is in the hand and how it is turned, every tank's water and what has caught fire. Not
// where the robot stands: walking about is finding the way, and what the robot's weight does to the room shows in the
// bodies it moves. Not the room's fingerprint (src/core/replay.ts), which a run's record keeps on each action but which
// counts a body's place and not its turn, so a crank, a reel or a gear turned on its axis changes nothing there.
//
// So each run is played again from its record (results.json: each call on the room at the step it came, as watch.ts
// plays a person's attempt), on the room's file as it is now, and the room's state is taken before each action, as the
// player saw it, and once at the end: at the solve, or come to rest after a run's last action. A run's states are the
// distinct ones among these: so it counts the room as it was first seen, each state an action brought it to and the solve,
// and a reset, an undo or a crank turned back that brings it back to a state counts nothing new. The solution's are
// counted the same way, from the solution played as watching it plays it (playSolution), up to its solve. Each action
// played again is checked against the fingerprint the record kept for it: a run that does not play as it went (the room
// changed since, say) is left out and said, as is one without a record.
//
// Each folder's finished runs count, as tally.ts counts them: not those set aside, still playing or ended in an error.
// Only a solved run is played again: one not solved is not solved within any number of states, and the runs not solved
// are the longest (a timed-out run of Threshing floor is 1.9M steps, half an hour to play again). It writes a line a
// run, its states blank if it was not solved, the solution's states and actions for its room's variant among the
// columns.
//
// People are counted as runs are, from the results files they sent (--people, one a person, the person named by the
// file's name): a person's attempts at a room in one version are one run, solved if one of them was, its states those
// of every attempt up to the one that solved it, each played again from its record, since an attempt opened again
// starts the room again as a reset does.
//
// It counts again only what it has not counted: a run already in --out, ended at the same moment (a room played again
// ends at another), keeps its line, and a room's solutions already in it keep theirs, so a model added, or a suite gone
// on, plays only its new runs. With --fresh it counts every run and solution again, as it must once what plays the room
// (src/) or what it counts as a state (here) has changed.

import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import type { Sim } from '../src/core/sim.ts';
import type { Recorded } from '../src/core/replay.ts';

const root = resolve(import.meta.dirname, '..');
const USAGE = 'usage: node harness/states.ts <eval folder>... [--people <results.json>,...] --out <file.csv> [--jobs <n>] [--fresh]';
const { values: options, positionals: folderArgs } = parseArgs({ allowPositionals: true, options: {
  out: { type: 'string' }, jobs: { type: 'string' }, fresh: { type: 'boolean' }, people: { type: 'string' },
  one: { type: 'string' }, run: { type: 'string' }, person: { type: 'string' }, variant: { type: 'string' } } });

// How finely a state is told from another: a body's place to a millimetre, its turn (and a carried piece's) to a
// thousandth of each part of its quaternion (about a tenth of a degree), its water to a millilitre.
const PER_METRE = 1e3, PER_QUATERNION = 1e3, PER_LITRE = 1e3;

interface Run { room: string; variant?: number; player: string; effort?: string; status: string; actions: number; solutionActions: number; endedAt?: string }
/** A recorded call on the room, as a run's results.json keeps it: the fingerprint after it on all but a walk. */
interface ActEvent { kind: string; step: number; call?: Recorded['call']; print?: string }
/** An attempt at a room, as a results file keeps it: a run's one, or each of a person's. */
interface Attempt { room: string; variant: number; opened: string; outcome: string; actions: number; events: ActEvent[]; solved: { step: number } | null }
interface Results { attempts: Attempt[] }
/** What one play of a room came to: the states it brought the room to, and the first action that did not play as recorded. */
interface Played { states: number; actions: number; drift?: number }
/** A child's line: a solution of one variant, or a run of the room (by its key: a run's folder, or a person's file, room and version). */
type Found = ({ kind: 'solution'; variant: number } | { kind: 'run'; runKey: string }) & Played & { room: string; problem?: string };

/** A person's attempts at a room in one version, in the order they were opened, up to and with the first that solved it. */
function attemptsUpToSolve({ attempts, room, variant }: { attempts: Attempt[]; room: string; variant: number }): Attempt[] {
  const sorted = attempts.filter((attempt) => attempt.room === room && attempt.variant === variant).sort((a, b) => a.opened.localeCompare(b.opened));
  const solvedAt = sorted.findIndex((attempt) => attempt.solved);
  return solvedAt < 0 ? sorted : sorted.slice(0, solvedAt + 1);
}
const personKeyOf = ({ file, room, variant }: { file: string; room: string; variant: number }) => `${file}#${room}#${variant}`;

function fail(why: string): never { console.error(`${why}\n${USAGE}`); process.exit(2); }

/** A run's room's file: in src/rooms, or in src/rooms/retired for a room retired since the run was played. */
function roomFileOf({ room }: { room: string }): string {
  return [join(root, 'src/rooms', `${room}.ts`), join(root, 'src/rooms/retired', `${room}.ts`)].find((path) => existsSync(path))
    ?? join(root, 'src/rooms', `${room}.ts`);
}

// In a child: one room, every variant's solution, or with --run one run of it, a line of JSON each.
if (options.one) {
  const { describe, solutionOf, variantCount } = await import('../src/core/builder.ts');
  const { Sim: RoomSim, initPhysics } = await import('../src/core/sim.ts');
  const { apply, fingerprint } = await import('../src/core/replay.ts');
  const { playSolution } = await import('../src/play/solution.ts');
  await initPhysics();
  const room = options.one;
  const roomFile = (await import(roomFileOf({ room }))).default;

  /** How the room stands now, as a key: two states with the same key are the same state. */
  const stateOf = ({ sim }: { sim: Sim }): string => {
    const values: number[] = [];
    const turn = (rotation: number[]) => {
      // A quaternion and its negative are the same turn.
      const sign = rotation[3] < 0 ? -1 : 1;
      for (const value of rotation) values.push(Math.round(sign * value * PER_QUATERNION));
    };
    for (const body of sim.desc.bodies) {
      for (const value of sim.position(body.id)) values.push(Math.round(value * PER_METRE));
      turn(sim.rotation(body.id));
    }
    const carried = sim.held();
    if (carried) turn(sim.carriedRotation());
    for (const volume of sim.water?.volumes() ?? []) values.push(Math.round(volume * PER_LITRE));
    values.push(...(sim.fire?.digest() ?? []));
    return `${carried ?? '-'} ${values.join(' ')}`;
  };

  /**
   * Play recorded calls on a room as it was built, taking its state before each and once at the end (at `end`, its solve,
   * or come to rest after the last call), and checking each against the fingerprint recorded after it, where there is one.
   * The states go into `states`, a new set unless one is given, so that several attempts count together.
   */
  const playAgain = ({ variant, recorded, end, states = new Set<string>() }: { variant: number; recorded: ActEvent[]; end: number | null; states?: Set<string> }): Played => {
    const sim = new RoomSim(describe(roomFile, variant));
    let drift: number | undefined;
    recorded.forEach((event, index) => {
      while (sim.ran < event.step) sim.step();
      states.add(stateOf({ sim }));
      apply(sim, event.call!);
      if (drift === undefined && event.print !== undefined && fingerprint(sim) !== event.print) drift = index;
    });
    if (end === null) sim.settle(12);
    else while (sim.ran < end) sim.step();
    states.add(stateOf({ sim }));
    return { states: states.size, actions: recorded.filter((event) => event.call!.act !== 'walk' && event.call!.act !== 'walkTo').length, ...(drift === undefined ? {} : { drift }) };
  };

  for (let variant = 0; variant < (options.run || options.person ? 0 : variantCount(roomFile)); variant++) {
    const solution = playSolution(describe(roomFile, variant), solutionOf(roomFile, variant));
    // Up to its solve: a solution may go on acting past its goal, which no run's record does (Recorder in record.ts).
    const recorded = solution.played.filter((played) => solution.solved === null || played.step < solution.solved)
      .map((played) => ({ kind: 'act', step: played.step, call: played.call, print: played.print }));
    const found: Found = { kind: 'solution', room, variant, ...playAgain({ variant, recorded, end: solution.solved }), ...(solution.problem ? { problem: solution.problem } : {}) };
    console.log(JSON.stringify(found));
  }
  if (options.run) {
    const runFolder = options.run;
    const run = JSON.parse(readFileSync(join(runFolder, 'run.json'), 'utf8')) as Run;
    const resultsFile = join(runFolder, 'results.json');
    const results = existsSync(resultsFile) ? JSON.parse(readFileSync(resultsFile, 'utf8')) as Results : undefined;
    const problem = !results ? 'no results.json' : results.attempts.length !== 1 ? `${results.attempts.length} attempts in results.json` : undefined;
    const attempt = results?.attempts[0];
    const found: Found = problem || !attempt ? { kind: 'run', room, runKey: runFolder, states: 0, actions: 0, problem }
      : { kind: 'run', room, runKey: runFolder, ...playAgain({ variant: run.variant ?? 0, recorded: attempt.events.filter((event) => event.kind === 'act' && event.call), end: attempt.solved?.step ?? null }) };
    console.log(JSON.stringify(found));
  }
  if (options.person) {
    const file = options.person, variant = Number(options.variant);
    const results = JSON.parse(readFileSync(file, 'utf8')) as Results;
    const states = new Set<string>();
    let actions = 0, drift: number | undefined;
    for (const attempt of attemptsUpToSolve({ attempts: results.attempts, room, variant })) {
      const played = playAgain({ variant, recorded: attempt.events.filter((event) => event.kind === 'act' && event.call), end: attempt.solved?.step ?? null, states });
      if (drift === undefined && played.drift !== undefined) drift = actions + played.drift;
      actions += played.actions;
    }
    const found: Found = { kind: 'run', room, runKey: personKeyOf({ file, room, variant }), states: states.size, actions, ...(drift === undefined ? {} : { drift }) };
    console.log(JSON.stringify(found));
  }
  process.exit(0);
}

const peopleFiles = (options.people ?? '').split(',').filter(Boolean).map((file) => resolve(file));
if (!folderArgs.length && !peopleFiles.length) fail('no eval folder or results file given');
if (!options.out) fail('--out is needed');
const jobs = Number(options.jobs ?? 32);
if (!(Number.isInteger(jobs) && jobs > 0)) fail('--jobs takes a whole number');
const folders = folderArgs.map((folder) => resolve(folder));
const out = resolve(options.out);

/**
 * A run to count: its folder's name (an eval's, or the folder a person's results file is in), the key it is played
 * again by, its record, and how a child plays it again.
 */
interface Entry { folder: string; key: string; run: Run; play: string[] }
// Only each room's finished run counts, as in tally.ts: not one set aside, still playing or ended in an error.
const setAside = (name: string) => name === 'set-aside' || /\.(failed|superseded)-\d+$/.test(name);
const runEntries: Entry[] = folders.flatMap((folder) => readdirSync(folder)
  .filter((name) => !setAside(name) && existsSync(join(folder, name, 'run.json')))
  .map((name) => ({ runFolder: join(folder, name), run: JSON.parse(readFileSync(join(folder, name, 'run.json'), 'utf8')) as Run }))
  .filter(({ run }) => !run.room.startsWith('diagnostic-') && run.status !== 'running' && run.status !== 'error')
  .map(({ runFolder, run }) => ({ folder: basename(folder), key: runFolder, run, play: ['--run', runFolder] })));
// A person's attempts at each room in each version they played it in, as one run: solved if one of them was, and
// ended when the last of them up to the solve was opened, so that a room tried again since is counted again.
const personEntries: Entry[] = peopleFiles.flatMap((file) => {
  const results = JSON.parse(readFileSync(file, 'utf8')) as Results;
  const person = basename(file).replace(/\.json$/, '');
  const played = [...new Set(results.attempts.filter((attempt) => !attempt.room.startsWith('diagnostic-')).map((attempt) => `${attempt.room}#${attempt.variant}`))].sort();
  return played.map((roomAndVariant) => {
    const [room, variantText] = roomAndVariant.split('#');
    const variant = Number(variantText);
    const attempts = attemptsUpToSolve({ attempts: results.attempts, room, variant });
    const last = attempts[attempts.length - 1];
    const run: Run = { room, variant, player: person, effort: '', status: last.solved ? 'solved' : last.outcome, actions: attempts.reduce((sum, attempt) => sum + attempt.actions, 0),
      solutionActions: 0, endedAt: `${last.opened}#${attempts.length}` };
    return { folder: basename(resolve(file, '..')), key: personKeyOf({ file, room, variant }), run, play: ['--person', file, '--variant', String(variant)] };
  });
});
const finished = [...runEntries, ...personEntries];

const columns = ['model', 'effort', 'folder', 'room', 'variant', 'status', 'endedAt', 'states', 'actions', 'solutionStates', 'solutionActions'] as const;
/** A line of the table: a run, the states it reached (blank if not solved), and its room's solution's in its variant. */
type Line = Record<(typeof columns)[number], string>;
const lineKeyOf = ({ model, effort, folder, room, variant }: { model: string; effort: string; folder: string; room: string; variant: number | string }) => `${model}/${effort}/${folder}/${room}/${variant}`;
const solutionKeyOf = ({ room, variant }: { room: string; variant: number | string }) => `${room} ${variant}`;
// What an earlier --out counted, kept: each run's line, and each solution's states, by room and variant.
const kept = new Map<string, Line>();
const keptSolutions = new Map<string, { states: string; actions: string }>();
if (existsSync(out) && !options.fresh) {
  const [header, ...rows] = readFileSync(out, 'utf8').trim().split('\n').map((line) => line.split(','));
  if (header.join(',') !== columns.join(',')) console.log(`${options.out} has other columns: counting every run again`);
  else for (const row of rows) {
    const line = Object.fromEntries(header.map((name, index) => [name, row[index]])) as Line;
    kept.set(lineKeyOf(line), line);
    keptSolutions.set(solutionKeyOf(line), { states: line.solutionStates, actions: line.solutionActions });
  }
}
const keyOfEntry = ({ folder, run }: Entry) => lineKeyOf({ model: run.player, effort: run.effort ?? 'high', folder, room: run.room, variant: run.variant ?? 0 });
// A run's line kept, if it is the same run: ended at the same moment, and counted if it was solved.
const keptLineOf = (entry: Entry): Line | undefined => {
  const line = kept.get(keyOfEntry(entry));
  return line && line.endedAt === (entry.run.endedAt ?? '') && line.status === entry.run.status && (entry.run.status !== 'solved' || line.states !== '') ? line : undefined;
};

// Each room's solutions to a child, and each run to one, --jobs at once.
const playIn = ({ room, play }: { room: string; play: string[] }): Promise<string> => new Promise((done) => {
  const child = spawn(process.execPath, [...process.execArgv, join(root, 'harness/states.ts'), '--one', room, ...play], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
  let text = '';
  child.stdout.on('data', (chunk) => { text += chunk; });
  child.on('close', () => done(text));
});
const rooms = [...new Set(finished.map(({ run }) => run.room))].sort();
const solutions = new Map<string, Found>();
const runsPlayed = new Map<string, Found>();
// The solved runs not yet counted, and the rooms with a version whose solution is not.
const toPlay = finished.filter((entry) => entry.run.status === 'solved' && !keptLineOf(entry));
const roomsToPlay = rooms.filter((room) => finished.some(({ run }) => run.room === room && !keptSolutions.has(solutionKeyOf({ room, variant: run.variant ?? 0 }))));
// The longest runs first, so that none is left playing alone at the end.
const plays = [...roomsToPlay.map((room) => ({ room, play: [] as string[], length: Infinity })),
  ...toPlay.map(({ run, play }) => ({ room: run.room, play, length: run.actions }))].sort((a, b) => b.length - a.length);
let nextPlay = 0;
await Promise.all(Array.from({ length: Math.min(jobs, plays.length) }, async () => {
  while (nextPlay < plays.length) {
    const { room, play } = plays[nextPlay++];
    for (const line of (await playIn({ room, play })).split('\n').filter((text) => text.startsWith('{'))) {
      const found = JSON.parse(line) as Found;
      if (found.kind === 'solution') solutions.set(solutionKeyOf({ room, variant: found.variant }), found);
      else runsPlayed.set(found.runKey, found);
    }
  }
}));

const lines = [columns.join(',')];
const leftOut: string[] = [];
for (const entry of finished) {
  const { folder, key, run } = entry;
  const variant = run.variant ?? 0;
  const where = `${run.player}/${folder}/${run.room}${run.effort === '' ? ` (version ${variant})` : ''}`;
  // A solution played now, else as kept.
  const playedSolution = solutions.get(solutionKeyOf({ room: run.room, variant }));
  const solution = playedSolution ? { states: String(playedSolution.states), actions: String(playedSolution.actions) } : keptSolutions.get(solutionKeyOf({ room: run.room, variant }));
  const solutionWhy = !solution ? `its solution of variant ${variant} crashed`
    : playedSolution?.problem ? `its solution does not solve variant ${variant} (${playedSolution.problem})`
      : playedSolution?.drift !== undefined ? `its solution of variant ${variant} does not play again as played` : undefined;
  const keptLine = keptLineOf(entry);
  const played = runsPlayed.get(key);
  const runWhy = run.status !== 'solved' || keptLine ? undefined : !played ? 'crashed when played again'
    : played.problem ?? (played.drift !== undefined ? `does not play as recorded from its action ${played.drift + 1}` : undefined);
  const why = runWhy ?? solutionWhy;
  if (why) {
    leftOut.push(`${where}: ${why}`);
    continue;
  }
  const states = run.status !== 'solved' ? '' : keptLine ? keptLine.states : String(played!.states);
  lines.push([run.player, run.effort ?? 'high', folder, run.room, variant, run.status, run.endedAt ?? '', states, run.actions, solution!.states, solution!.actions].join(','));
}
writeFileSync(out, `${lines.join('\n')}\n`);
console.log(`wrote ${options.out}: ${lines.length - 1} runs over ${rooms.length} rooms; played again ${runsPlayed.size} runs `
  + `and the solutions of ${roomsToPlay.length} rooms, the rest kept from before`);
if (leftOut.length) console.log(`left out ${leftOut.length}:\n  ${leftOut.join('\n  ')}`);
