//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The tutorial as a warm-up: its rooms played by one model one after another, in the order they
// teach the controls (TUTORIAL_ORDER in src/core/builder.ts), each a fresh conversation that remembers nothing of the
// one before but the note the model wrote itself at its end, of at most so many characters (play.ts --tutorial,
// --memo). `node harness/tutorial.ts --model claude-opus-5-5`. The note it writes after the last room is the primer:
// `play.ts <room> --primer <folder>` gives it with a puzzle room, and `suite.ts --primed` plays every puzzle room so,
// to be compared with the same model's runs unprimed. Each room is a run of its own, as play.ts records one, in
// 01-diagnostic-reach/, 02-diagnostic-slide/ and on, and tutorial.json says how each went, what note it left, and the
// note kept. A room not solved is played past: what the model made of it is still in its note. Started again on the
// same folder, it plays on from the first room not finished, setting aside one that ended in an error. With --script
// every room is played by the same actions and no notes are asked for, to try the harness without a model. See
// harness/README.md.

import { parseArgs } from 'node:util';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { TUTORIAL_ORDER } from '../src/core/builder.ts';
import { MODELS } from './models.ts';
import { store } from './store.ts';

const root = resolve(import.meta.dirname, '..');
const { values: options } = parseArgs({
  options: {
    model: { type: 'string' },
    script: { type: 'string' },
    effort: { type: 'string', default: 'high' },
    rooms: { type: 'string' },
    'memo-limit': { type: 'string' },
    out: { type: 'string' },
    // Given to every room as play.ts takes them.
    'cost-limit': { type: 'string' },
    timeout: { type: 'string' },
    build: { type: 'string' },
    'old-frames': { type: 'string' },
  },
});
function fail(why: string): never { console.error(why); process.exit(2); }
const usage = 'usage: node harness/tutorial.ts (--model <id> [--effort high] | --script "<tokens>") [--memo-limit 1000] [--rooms <id>,<id>] [--out <dir>]';
if (Number(options.model !== undefined) + Number(options.script !== undefined) !== 1) fail(usage);
if (options.model !== undefined && !Object.hasOwn(MODELS, options.model)) fail(`no model ${options.model} in harness/models.ts`);

/** The record of the tutorial played as a warm-up, tutorial.json: what it plays, how each room went, and once
 * finished the note the last room left, kept up as each ends. */
interface TutorialRecord {
  player: string; effort?: string; rooms: string[]; memoLimit: number;
  status: string; error?: string; costUsd: number; build?: string;
  plays: Played[];
  /** The note the last room left, which a puzzle room played after the tutorial is given; set once finished. */
  note?: string;
  startedAt: string; endedAt?: string;
}
/** One room as tutorial.json keeps it: how it ended, how soon, and the note it left. */
interface Played {
  play: number; room: string; status: string; actions: number; solutionActions: number; budget: number; resets: number; walked: number;
  moves: number; modelSeconds: number; costUsd: number; memo?: string; memoCharacters?: number; memoTruncated?: boolean;
}
type Run = {
  status: string; actions: number; solutionActions: number; limits: { budget: number }; resets: number; walked: number; moves: number;
  modelSeconds: number; costUsd: number; build: string; tutorial?: { written?: string; characters?: number; truncated?: boolean };
};
const runIn = ({ runFolder }: { runFolder: string }): Run | undefined => {
  try { return JSON.parse(readFileSync(join(runFolder, 'run.json'), 'utf8')); } catch { return undefined; }
};

const player = options.model ?? 'script';
const who = options.model ? `${options.model}-${options.effort}` : 'script';
const out = resolve(options.out ?? join(root, 'runs', 'scratch', `${new Date().toISOString().replace(/[:.]/g, '-')}-tutorial-${who}`));
const recordFile = join(out, 'tutorial.json');
// A folder holding the tutorial is played on, as it was set going: its settings stand, and others given are
// refused.
const before: TutorialRecord | undefined = existsSync(recordFile) ? JSON.parse(readFileSync(recordFile, 'utf8')) : undefined;
if (!before && existsSync(out) && readdirSync(out).length) fail(`${out} is not empty, and holds no tutorial to play on`);
if (before && (before.player !== player || (options.model && before.effort !== options.effort))) {
  fail(`${out} holds the tutorial played by ${before.player}${before.effort ? ` at ${before.effort}` : ''}, not ${player}${options.model ? ` at ${options.effort}` : ''}`);
}
const rooms = options.rooms?.split(',').map((id) => id.trim()).filter(Boolean) ?? before?.rooms ?? [...TUTORIAL_ORDER];
const unknownRooms = rooms.filter((id) => !existsSync(join(root, 'src/rooms', `${id}.ts`)));
if (unknownRooms.length) fail(`no room ${unknownRooms.join(', ')}`);
if (!rooms.length) fail('--rooms names no rooms');
const memoLimit = Number(options['memo-limit'] ?? before?.memoLimit ?? 1000);
if (!(Number.isInteger(memoLimit) && memoLimit > 0)) fail('--memo-limit is a number of characters, more than 0: the tutorial is for the note it leaves');
if (before) {
  const differ = [['--rooms', rooms.join(), before.rooms.join()], ['--memo-limit', memoLimit, before.memoLimit]]
    .filter(([, given, kept]) => given !== kept).map(([flag]) => flag);
  if (differ.length) fail(`${out} was set going with other ${differ.join(', ')}: give the same, or none`);
}
mkdirSync(out, { recursive: true });

// A room is finished when play.ts wrote how it ended and, played by a model, the note it left (play.ts asks for it
// first); one that errored, or was cut short, is played again.
const finished = ({ run }: { run: Run | undefined }) => run !== undefined && run.status !== 'running' && run.status !== 'error'
  && (!options.model || run.tutorial?.written !== undefined);

const tutorialRecord: TutorialRecord = before ?? {
  player, effort: options.model ? options.effort : undefined, rooms, memoLimit,
  status: 'running', costUsd: 0, plays: [], startedAt: new Date().toISOString(),
};
const folderOf = ({ play }: { play: number }) => join(out, `${String(play).padStart(2, '0')}-${rooms[play - 1]}`);
// What the warm-up cost, rooms set aside included.
const spent = () => [...readdirSync(out).filter((name) => /^\d+-/.test(name)).map((name) => join(out, name)),
  ...(existsSync(join(out, 'set-aside')) ? readdirSync(join(out, 'set-aside')).map((name) => join(out, 'set-aside', name)) : [])]
  .reduce((total, runFolder) => total + (runIn({ runFolder })?.costUsd ?? 0), 0);
const save = () => {
  tutorialRecord.costUsd = spent();
  writeFileSync(recordFile, JSON.stringify(tutorialRecord, null, 2));
};
const setAside = ({ runFolder }: { runFolder: string }) => {
  mkdirSync(join(out, 'set-aside'), { recursive: true });
  let attempt = 1;
  while (existsSync(join(out, 'set-aside', `${relative(out, runFolder)}.failed-${attempt}`))) attempt++;
  renameSync(runFolder, join(out, 'set-aside', `${relative(out, runFolder)}.failed-${attempt}`));
};
const playOne = ({ args }: { args: string[] }) => new Promise<void>((settle) => {
  spawn(process.execPath, [join(root, 'harness/play.ts'), ...args], { cwd: root, stdio: 'inherit' }).on('close', () => settle());
});

// Each room's builds are kept once beside the warm-up's folder, as play.ts keeps a run's beside it.
const builds = join(dirname(out), 'builds');
const passed = (['cost-limit', 'timeout', 'build', 'old-frames'] as const)
  .flatMap((flag) => (options[flag] !== undefined ? [`--${flag}`, options[flag]!] : []));
const playerArgs = options.model ? ['--model', options.model, '--effort', options.effort!] : ['--script', options.script!];
tutorialRecord.status = 'running';
tutorialRecord.endedAt = undefined;
save();
for (let play = 1; play <= rooms.length; play++) {
  const runFolder = folderOf({ play });
  const room = rooms[play - 1];
  let run = runIn({ runFolder });
  if (!finished({ run })) {
    if (existsSync(runFolder)) setAside({ runFolder });
    // The note the room before left; given inline (--memo=), so a note starting with a dash is not taken for a flag.
    const memo = tutorialRecord.plays[play - 2]?.memo;
    const named = relative(process.cwd(), runFolder).startsWith('..') ? runFolder : relative(process.cwd(), runFolder);
    console.log(`\ntutorial room ${play} of ${rooms.length}, ${room}${memo !== undefined ? `, with a note of ${[...memo].length} characters` : ''} -> ${named}`);
    await playOne({
      args: [room, ...playerArgs, '--tutorial', `${play}/${rooms.length}`, '--memo-limit', String(memoLimit),
        ...(memo !== undefined && play > 1 ? [`--memo=${memo}`] : []), '--out', runFolder, '--builds', builds, ...passed],
    });
    run = runIn({ runFolder });
    const ended = `tutorial room ${play} (${room}) ended ${run?.status ?? 'with no record'}`;
    if (!finished({ run })) {
      Object.assign(tutorialRecord, { status: 'error', error: ended, endedAt: new Date().toISOString() });
      save();
      console.error(`${ended}; start it again on ${out} to play on`);
      process.exit(1);
    }
  }
  const played = run!;
  tutorialRecord.plays[play - 1] = {
    play, room, status: played.status, actions: played.actions, solutionActions: played.solutionActions, budget: played.limits.budget,
    resets: played.resets, walked: played.walked, moves: played.moves, modelSeconds: played.modelSeconds, costUsd: played.costUsd,
    memo: played.tutorial?.written, memoCharacters: played.tutorial?.characters, memoTruncated: played.tutorial?.truncated,
  };
  tutorialRecord.build ??= played.build;
  save();
}
// A scripted warm-up leaves no note, and its primer is the empty one.
Object.assign(tutorialRecord, { status: 'finished', error: undefined, note: tutorialRecord.plays.at(-1)!.memo ?? '', endedAt: new Date().toISOString() });
save();
const unsolved = tutorialRecord.plays.filter((played) => played.status !== 'solved').map((played) => played.room);
console.log(`\ntutorial, ${who}: ${rooms.length - unsolved.length} of ${rooms.length} rooms solved${unsolved.length ? ` (not ${unsolved.join(', ')})` : ''}; `
  + `$${tutorialRecord.costUsd.toFixed(2)}; note kept (${[...tutorialRecord.note!].length} characters)${tutorialRecord.note ? `:\n${tutorialRecord.note}` : ''}\n-> ${out}`);
// Each room stored itself as it ended (play.ts); tutorial.json goes now.
store(out);
