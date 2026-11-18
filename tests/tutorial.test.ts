//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The tutorial: its rooms, each teaching one control, in the order they teach (TUTORIAL_ORDER in
// src/core/builder.ts). A person meets them first in the room list, in that order; a model plays them for a score of
// the controls alone (harness/suite.ts --tutorial, tallied by harness/tutorial-tally.ts), or as a warm-up whose last
// note goes with it into the puzzle rooms (harness/tutorial.ts, play.ts --primer, suite.ts --primed). Here: that every
// room of the Tutorial family is a tutorial room and only they are, that the room list keeps their order, that each
// has a lesson for a person (and only they do), what a model is told in a tutorial room and in a puzzle room after them,
// and the tally, run as it is by hand on runs that double as worked examples.

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TUTORIAL_ORDER } from '../src/core/builder.ts';
import { ROOMS } from '../src/rooms/index.ts';
import { brief, primed, tutorialAsk, tutorialOpening } from '../harness/brief.ts';

const root = resolve(import.meta.dirname, '..');

describe('the tutorial rooms', () => {
  it('are every room of the Tutorial family, each once', () => {
    const diagnostic = ROOMS.filter((room) => room.group === 'Tutorial').map((room) => room.id).sort();
    expect([...TUTORIAL_ORDER].sort()).toEqual(diagnostic);
    expect(new Set(TUTORIAL_ORDER).size).toBe(TUTORIAL_ORDER.length);
  });

  it('come first in the room list, in the order they teach', () => {
    expect(ROOMS.slice(0, TUTORIAL_ORDER.length).map((room) => room.id)).toEqual([...TUTORIAL_ORDER]);
  });

  it('each tell a person what to do and how, with the mouse and keys (their lesson), and only they do', () => {
    for (const id of TUTORIAL_ORDER) {
      const room = ROOMS.find((candidate) => candidate.id === id)!;
      expect(typeof room.lesson, id).toBe('string');
      expect(room.lesson!.trim().split(/\s+/).length, id).toBeGreaterThan(5);
    }
    expect(ROOMS.filter((room) => room.lesson !== undefined && !TUTORIAL_ORDER.includes(room.id)).map((room) => room.id)).toEqual([]);
  });

  it('are the Tutorial family, which the puzzle suites leave out', () => {
    for (const id of TUTORIAL_ORDER) {
      const room = ROOMS.find((candidate) => candidate.id === id)!;
      expect(room.group, id).toBe('Tutorial');
      expect(room.id.startsWith('diagnostic-'), id).toBe(true);
    }
  });
});

describe('what a model is told', () => {
  it('in the first tutorial room: what the tutorial is, and that its last note goes into the puzzle rooms', () => {
    const opening = tutorialOpening({ play: 1, of: 11, limit: 1000 });
    expect(opening).toMatch(/^This is tutorial room 1 of 11\. /);
    expect(opening).toContain('a note of at most 1000 characters');
    expect(opening).toContain('the note you write after the last goes with you into every puzzle room');
    expect(opening).not.toContain('<note>');
  });

  it('in a later one: the note the room before left, or that it left none', () => {
    expect(tutorialOpening({ play: 3, of: 11, memo: 'Shift-click: five stops.', limit: 1000 }))
      .toMatch(/At the end of tutorial room 2 you wrote yourself this note:\n\n<note>\nShift-click: five stops\.\n<\/note>$/);
    expect(tutorialOpening({ play: 3, of: 11, memo: '', limit: 1000 })).toMatch(/At the end of tutorial room 2 you wrote yourself no note\.$/);
    expect(tutorialOpening({ play: 11, of: 11, limit: 1000 })).toMatch(/^This is tutorial room 11 of 11, the last\. /);
  });

  it('asked for a note after each, the last for the puzzle rooms', () => {
    expect(tutorialAsk({ solved: true, play: 4, of: 11, limit: 1000 })).toMatch(/^The room is solved, and this tutorial room is over\. Now write your note for the next tutorial room/);
    expect(tutorialAsk({ solved: false, play: 11, of: 11, limit: 1000 })).toMatch(/^This tutorial room is over, and it was not solved\. Now write your note for the puzzle rooms/);
    expect(tutorialAsk({ solved: true, play: 11, of: 11, limit: 1000 })).toContain('at most 1000 characters (about 150 words)');
  });

  it('in a puzzle room after them: the note, before the goal', () => {
    const opening = brief({ goal: 'Raise the flag.', primer: { rooms: 11, note: 'A click reaches 8 m.' } });
    expect(opening).toBe('Before this room you played 11 short tutorial rooms, each teaching one of this game\'s controls. At the end of the last '
      + 'you wrote yourself this note:\n\n<note>\nA click reaches 8 m.\n</note>\n\nGoal of this game: Raise the flag.');
    expect(primed({ rooms: 11, note: '' })).toMatch(/You wrote yourself no note\.$/);
  });
});

describe('the tutorial tally', () => {
  let tutorialFolder = '';
  let printed = '';
  afterAll(() => rmSync(tutorialFolder, { recursive: true, force: true }));

  /** A finished run of the tutorial room in the folder, as harness/play.ts keeps it: its run.json, and its steps, a line a
   * token played, with what the room said of it (ok, and why not). */
  const tutorialRun = ({ room, status, actions, solutionActions, steps }: {
    room: string; status: string; actions: number; solutionActions: number; steps: { token: string; ok: boolean; reason?: string }[];
  }) => {
    const runFolder = join(tutorialFolder, room);
    mkdirSync(runFolder);
    writeFileSync(join(runFolder, 'steps.jsonl'), steps.map((step, index) => JSON.stringify({ step: index + 1, move: index + 1, ...step })).join('\n') + '\n');
    const resets = steps.filter((step) => step.token === 'reset').length;
    writeFileSync(join(runFolder, 'run.json'), JSON.stringify({
      room, variant: 0, player: 'script', limits: { budget: 10 * solutionActions }, solutionActions, status, moves: steps.length, steps: steps.length,
      actions, commands: steps.length, resets, firstTry: status === 'solved' && resets === 0, walked: 0, modelSeconds: 0, costUsd: 0, usage: {},
    }));
  };
  beforeAll(() => {
    tutorialFolder = mkdtempSync(join(tmpdir(), 'tutorial-'));
    // Flag winch wound up in five Shift-clicks, after one click on nothing.
    tutorialRun({
      room: 'diagnostic-shift', status: 'solved', actions: 5, solutionActions: 25,
      steps: [{ token: 'left_click', ok: false, reason: 'nothing there' }, ...Array.from({ length: 5 }, () => ({ token: 'sleft_click', ok: true }))],
    });
    // Gear and axle: the gear taken, put at the axle unturned and refused, turned in single steps, and not put on.
    tutorialRun({
      room: 'diagnostic-tilt', status: 'budget-exhausted', actions: 10, solutionActions: 1,
      steps: [{ token: 'left_click', ok: true }, ...Array.from({ length: 9 }, () => ({ token: 'right_click', ok: false, reason: 'blocked' })),
        { token: 'tilt_piece_forward', ok: true }, { token: 'tilt_piece_forward', ok: true }],
    });
    printed = execFileSync(process.execPath, [join(root, 'harness/tutorial-tally.ts'), tutorialFolder, '--write'], { cwd: root, encoding: 'utf8' });
  });

  it('gives each room in the order it teaches, solved with its actions and the solution\'s, or how it ended', () => {
    expect(printed).toMatch(/\nscript\/high +1 of 2 +1 of 2 +\$0\.00\n/);
    expect(printed.indexOf('Flag winch (shift)')).toBeLessThan(printed.indexOf('Gear and axle (tilt)'));
    expect(printed).toMatch(/\nFlag winch \(shift\) +solved 5\/25 *\n/);
    expect(printed).toMatch(/\nGear and axle \(tilt\) +budget-exhausted/);
  });

  it('says how it used the controls: clicks on nothing, what was refused and why, and Shift', () => {
    expect(printed).toContain('clicks, pushes and pulls on nothing: 1 of 16 (6%)');
    expect(printed).toContain('refused: blocked 9');
    expect(printed).toContain('Shift: on 5 of 16 clicks (31%), 0 of 2 piece turns, tilts and rolls (0%)');
  });

  it('writes a line a run, in the order they teach', () => {
    const [header, ...lines] = readFileSync(join(tutorialFolder, 'tutorial-tally.csv'), 'utf8').trim().split('\n').map((line) => line.split(','));
    const column = ({ line, name }: { line: string[]; name: string }) => line[header.indexOf(name)];
    expect(lines.map((line) => [column({ line, name: 'room' }), column({ line, name: 'missed' }), column({ line, name: 'shiftedClicks' })]))
      .toEqual([['diagnostic-shift', '1', '5'], ['diagnostic-tilt', '0', '0']]);
  });
});
