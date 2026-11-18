//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What the tutorial came to: `node harness/tutorial-tally.ts runs/tutorial/claude-opus-5-5/high/<date>-<commit>
// runs/tutorial/gemini-3.8-flash/high/...`, or a warm-up's folder (runs/primed/<model>/<effort>/<date>-<commit>/warm-up).
// The tutorial rooms (TUTORIAL_ORDER in src/core/builder.ts) each teach one control and say in their goal what to do, so
// a room not solved there is a control the model cannot work, whatever it makes of the puzzles: its failures in a puzzle
// room that needs it are not failures of reasoning. For each model, how many of the rooms it solved and at a first try,
// then each room in the order they teach, solved or how it ended, and its actions and the solution's; and how it
// used the controls over them all: clicks, pushes and pulls that reached nothing, actions the room refused and why
// (too far, blocked, a put that would not go), how often it used Shift on a click or a piece's turn, how far it walked,
// and its resets. Reads the runs as they stand. With --write and one folder, it writes this as tutorial-tally.txt in the
// folder, and tutorial-tally.csv beside it, a line a run.

import { parseArgs } from 'node:util';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { TUTORIAL_ORDER } from '../src/core/builder.ts';
import { parseToken } from '../src/play/agent.ts';

const root = resolve(import.meta.dirname, '..');
const { values: options, positionals } = parseArgs({ allowPositionals: true, options: { write: { type: 'boolean' } } });
function fail(why: string): never { console.error(why); process.exit(2); }
const folders = positionals.map((folder) => resolve(folder));
if (!folders.length) fail('usage: node harness/tutorial-tally.ts <tutorial folder>... [--write]');
if (options.write && folders.length !== 1) fail('--write takes one folder');

interface Run {
  room: string; player: string; effort?: string; status: string; actions: number; solutionActions: number;
  resets?: number; firstTry?: boolean; walked?: number; costUsd: number;
}
interface Step { token: string; ok?: boolean; reason?: string; rejected?: boolean }
/** How a run used the controls, from its steps: clicks, pushes and pulls tried, those on nothing, what the room
 * refused and why, and Shift on clicks and piece turns. */
interface Use {
  tried: number; missed: number; refused: Record<string, number>; clicks: number; shiftedClicks: number; pieceTurns: number; shiftedPieceTurns: number;
}

const setAside = (name: string) => name === 'set-aside' || /\.(failed|superseded)-\d+$/.test(name);
const runFolders = folders.flatMap((folder) => {
  if (!existsSync(folder)) fail(`no folder ${folder}`);
  return readdirSync(folder).filter((name) => !setAside(name) && statSync(join(folder, name)).isDirectory() && existsSync(join(folder, name, 'run.json')))
    .map((name) => join(folder, name));
});
const PIECE_TURNS = ['turn_piece_left', 'turn_piece_right', 'tilt_piece_forward', 'tilt_piece_back', 'roll_piece_left', 'roll_piece_right'];
// A drag (drag_right and the rest) is a click made the way a person drags a part, and is counted as one.
const CLICKS = ['left_click', 'right_click', 'drag_up', 'drag_down', 'drag_left', 'drag_right'];
const useOf = ({ runFolder }: { runFolder: string }): Use => {
  const stepsFile = join(runFolder, 'steps.jsonl');
  const steps: Step[] = existsSync(stepsFile) ? readFileSync(stepsFile, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : [];
  const use: Use = { tried: 0, missed: 0, refused: {}, clicks: 0, shiftedClicks: 0, pieceTurns: 0, shiftedPieceTurns: 0 };
  for (const step of steps) {
    const command = step.rejected ? null : parseToken(step.token);
    if (!command) continue;
    if (CLICKS.includes(command.base)) { use.clicks++; if (command.shifted) use.shiftedClicks++; }
    if (PIECE_TURNS.includes(command.base)) { use.pieceTurns++; if (command.shifted) use.shiftedPieceTurns++; }
    // A click, push or pull on nothing is missed; anything else the room would not do is refused, by why (a walk held
    // back is neither).
    if (![...CLICKS, 'push', 'pull'].includes(command.base)) continue;
    use.tried++;
    if (step.ok !== false) continue;
    if (step.reason === 'nothing there') use.missed++;
    else use.refused[step.reason ?? 'refused'] = (use.refused[step.reason ?? 'refused'] ?? 0) + 1;
  }
  return use;
};
const found = runFolders.map((runFolder) => {
  const run = JSON.parse(readFileSync(join(runFolder, 'run.json'), 'utf8')) as Run;
  return { run, use: useOf({ runFolder }) };
}).filter(({ run }) => run.status !== 'running' && run.status !== 'error');
const strays = [...new Set(found.map(({ run }) => run.room).filter((room) => !TUTORIAL_ORDER.includes(room)))];
if (strays.length) console.warn(`warning: not tutorial rooms, left out: ${strays.join(', ')}`);
const runs = found.filter(({ run }) => TUTORIAL_ORDER.includes(run.room));
if (!runs.length) fail(`no finished runs of tutorial rooms in ${folders.join(', ')}`);

const labelOf = ({ run }: { run: Run }) => `${run.player}/${run.effort ?? 'high'}`;
const models = [...new Set(runs.map(({ run }) => labelOf({ run })))].sort().reverse();
const rooms = TUTORIAL_ORDER.filter((room) => runs.some(({ run }) => run.room === room));
const find = ({ room, model }: { room: string; model: string }) => runs.find(({ run }) => run.room === room && labelOf({ run }) === model);
const titleOf = ({ room }: { room: string }) => readFileSync(join(root, 'src/rooms', `${room}.ts`), 'utf8').match(/title: '([^']+)'/)?.[1] ?? room;
const pad = ({ text, width }: { text: string | number; width: number }) => String(text).padEnd(width);
const width = Math.max(...models.map((model) => model.length), 16) + 2;
const sum = ({ values }: { values: number[] }) => values.reduce((total, value) => total + value, 0);
const percent = ({ part, whole }: { part: number; whole: number }) => (whole ? `${Math.round((100 * part) / whole)}%` : '-');

const out: string[] = [];
const say = (line = '') => out.push(line);
say(folders.join('\n'));
say(`${runs.length} runs finished over ${rooms.length} of the ${TUTORIAL_ORDER.length} tutorial rooms`);
say();
say(`${pad({ text: 'model', width })}solved           first try        cost`);
for (const model of models) {
  const mine = rooms.map((room) => find({ room, model })).filter((found) => found !== undefined);
  const solvedCount = mine.filter(({ run }) => run.status === 'solved').length;
  const firstTries = mine.filter(({ run }) => run.firstTry).length;
  const cost = sum({ values: mine.map(({ run }) => run.costUsd) });
  say(`${pad({ text: model, width })}${pad({ text: `${solvedCount} of ${mine.length}`, width: 17 })}${pad({ text: `${firstTries} of ${mine.length}`, width: 17 })}$${cost.toFixed(2)}`);
}

// Each room in the order it teaches: solved, with its actions and the solution's (5/25: five where the solution takes
// 25; Plank and flag's solution is all walking, 0/0), or how it ended.
say();
say(`${pad({ text: 'room', width: 30 })}${models.map((model) => pad({ text: model, width })).join('')}`);
for (const room of rooms) {
  const cells = models.map((model) => {
    const run = find({ room, model })?.run;
    if (!run) return pad({ text: '-', width });
    const shown = run.status === 'solved' ? `solved ${run.actions}/${run.solutionActions}${run.resets ? `, ${run.resets} reset${run.resets > 1 ? 's' : ''}` : ''}` : run.status;
    return pad({ text: shown, width });
  });
  say(`${pad({ text: `${titleOf({ room })} (${room.replace(/^diagnostic-/, '')})`, width: 30 })}${cells.join('')}`);
}

// How each used the controls over every room it played.
say();
say('over all its tutorial rooms:');
for (const model of models) {
  const mine = rooms.map((room) => find({ room, model })).filter((found) => found !== undefined);
  const missed = sum({ values: mine.map(({ use }) => use.missed) }), tried = sum({ values: mine.map(({ use }) => use.tried) });
  const refused = mine.reduce<Record<string, number>>((counts, { use }) => {
    for (const [reason, count] of Object.entries(use.refused)) counts[reason] = (counts[reason] ?? 0) + count;
    return counts;
  }, {});
  const clicks = sum({ values: mine.map(({ use }) => use.clicks) }), shiftedClicks = sum({ values: mine.map(({ use }) => use.shiftedClicks) });
  const pieceTurns = sum({ values: mine.map(({ use }) => use.pieceTurns) }), shiftedPieceTurns = sum({ values: mine.map(({ use }) => use.shiftedPieceTurns) });
  const refusals = Object.entries(refused).sort(([, a], [, b]) => b - a).map(([reason, count]) => `${reason} ${count}`).join(', ') || 'none';
  say(`  ${model}`);
  say(`    clicks, pushes and pulls on nothing: ${missed} of ${tried} (${percent({ part: missed, whole: tried })})`);
  say(`    refused: ${refusals}`);
  say(`    Shift: on ${shiftedClicks} of ${clicks} clicks (${percent({ part: shiftedClicks, whole: clicks })}), ${shiftedPieceTurns} of ${pieceTurns} piece turns, tilts and rolls (${percent({ part: shiftedPieceTurns, whole: pieceTurns })})`);
  const walked = sum({ values: mine.map(({ run }) => run.walked ?? 0) }), resets = sum({ values: mine.map(({ run }) => run.resets ?? 0) });
  say(`    walked ${walked.toFixed(1)} m; ${resets} resets`);
}
console.log(out.join('\n'));

if (options.write) {
  const columns = ['room', 'title', 'lesson', 'model', 'effort', 'status', 'actions', 'solutionActions', 'tried', 'missed', 'refused', 'clicks', 'shiftedClicks', 'pieceTurns', 'shiftedPieceTurns', 'walked', 'resets', 'firstTry', 'costUsd'];
  const lines = runs.sort((a, b) => TUTORIAL_ORDER.indexOf(a.run.room) - TUTORIAL_ORDER.indexOf(b.run.room) || a.run.player.localeCompare(b.run.player))
    .map(({ run, use }) => [run.room, titleOf({ room: run.room }), TUTORIAL_ORDER.indexOf(run.room) + 1, run.player, run.effort ?? '', run.status, run.actions,
      run.solutionActions, use.tried, use.missed, Object.entries(use.refused).map(([reason, count]) => `${reason} ${count}`).join('; '),
      use.clicks, use.shiftedClicks, use.pieceTurns, use.shiftedPieceTurns, run.walked ?? '', run.resets ?? '', run.firstTry ?? '', run.costUsd.toFixed(4)]
      .map((value) => (/[",]/.test(String(value)) ? `"${String(value).replace(/"/g, '""')}"` : value)).join(','));
  writeFileSync(join(folders[0], 'tutorial-tally.txt'), out.join('\n') + '\n');
  writeFileSync(join(folders[0], 'tutorial-tally.csv'), [columns.join(','), ...lines].join('\n') + '\n');
  console.log(`\n${join(folders[0], 'tutorial-tally.txt')}, tutorial-tally.csv`);
}
