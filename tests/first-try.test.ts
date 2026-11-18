//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scoring a first try: every run records how many resets came before its solve, and whether it was
// solved with none, a first try, which tells a player who worked the answer out from one who tried until it worked.
// harness/tally.ts gives both as columns (read from the steps of a run whose run.json does not keep them), and
// scripts/report.ts gives them for a person's tries, from the record. Both are scripts, so each is run here as it is
// run by hand, on runs and records that double as worked examples.
//
// tests/fixtures/first-try-results.json is a results file of nine people's tries at Sliding block (diagnostic-slide),
// each try an attempt the page recorded in a run of harness/play.ts from a script, with its id, tester and opening
// renamed: ada solved it with no reset (`turn_left 22, left_click, turn_right 7, left_click, turn_right 7,
// left_click`); bo the same with a reset after the first click; cy left a try with two resets in it and solved the next
// with none; di left a try of one click and solved the next with none. The help is added to ada's solve, as the page
// records it: eve asked for a hint before each click, fay watched the solution after starting, hal watched it in an
// attempt he never clicked into and then came back and solved, and ivy watched it after her solve; and gus started a
// try, only looked, left, and came back and solved. Ada's solve is played again by jo, with an undo after the first
// click (see Sim.undo): no reset, but no first try.

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const runScript = ({ script, args }: { script: string; args: string[] }) =>
  execFileSync(process.execPath, [join(root, script), ...args], { cwd: root, encoding: 'utf8' });

describe('a run\'s resets and first try, in tally.ts', () => {
  let evalFolder = '';
  afterAll(() => rmSync(evalFolder, { recursive: true, force: true }));

  /**
   * A solved run of a scripted player in the eval folder, a room each, kept as harness/play.ts keeps it (`resets`: its
   * run.json with its resets and whether it was a first try, and its steps, a line a token played), as a run that does
   * not count them (`steps`: its steps, but no resets in its run.json), or as a copy of only such a run.json
   * (`run.json only`).
   */
  const solvedRun = ({ room, tokens, kept }: { room: string; tokens: string[]; kept: 'resets' | 'steps' | 'run.json only' }) => {
    const runFolder = join(evalFolder, room);
    mkdirSync(runFolder);
    const resets = tokens.filter((token) => token === 'reset').length;
    const undos = tokens.filter((token) => token === 'undo').length;
    if (kept !== 'run.json only') {
      writeFileSync(join(runFolder, 'steps.jsonl'), tokens.map((token, index) => JSON.stringify({ step: index + 1, move: index + 1, token, ok: true })).join('\n') + '\n');
    }
    writeFileSync(join(runFolder, 'run.json'), JSON.stringify({
      room, variant: 0, player: 'script', limits: { budget: 30 }, solutionActions: 3, status: 'solved', moves: tokens.length,
      steps: tokens.length, actions: tokens.filter((token) => !token.startsWith('forward')).length, modelSeconds: 0, costUsd: 0, usage: {},
      ...(kept === 'resets' ? { resets, undos, firstTry: resets === 0 && undos === 0 } : {}),
    }));
  };
  let printed = '';
  beforeAll(() => {
    evalFolder = mkdtempSync(join(tmpdir(), 'first-try-'));
    solvedRun({ room: 'diagnostic-slide', tokens: ['left_click', 'left_click', 'left_click'], kept: 'resets' });
    solvedRun({ room: 'diagnostic-carry', tokens: ['left_click', 'reset', 'left_click', 'right_click'], kept: 'resets' });
    // An undo before the solve: no reset, and no first try either.
    solvedRun({ room: 'beam-scale', tokens: ['left_click', 'undo', 'left_click', 'left_click'], kept: 'resets' });
    // Runs whose run.json counts no resets: their resets are those their steps played.
    solvedRun({ room: 'diagnostic-marks', tokens: ['left_click', 'reset', 'left_click', 'reset', 'left_click'], kept: 'steps' });
    solvedRun({ room: 'diagnostic-stand', tokens: ['forward 3', 'left_click'], kept: 'steps' });
    // Such a run kept without its steps: its resets are unknown, not none.
    solvedRun({ room: 'balance', tokens: ['left_click', 'reset', 'left_click'], kept: 'run.json only' });
    printed = runScript({ script: 'harness/tally.ts', args: [evalFolder, '--write'] });
  });

  it('gives them as columns, read from the steps where run.json lacks them, and unknown without steps', () => {
    const [header, ...lines] = readFileSync(join(evalFolder, 'tally.csv'), 'utf8').trim().split('\n').map((line) => line.split(','));
    const column = ({ line, name }: { line: string[]; name: string }) => line[header.indexOf(name)];
    const byRoom = Object.fromEntries(lines.map((line) => [column({ line, name: 'room' }), [column({ line, name: 'resets' }), column({ line, name: 'firstTry' })]]));
    expect(byRoom).toEqual({
      'diagnostic-carry': ['1', 'false'], 'diagnostic-marks': ['2', 'false'], 'diagnostic-slide': ['0', 'true'], 'diagnostic-stand': ['0', 'true'],
      'beam-scale': ['0', 'false'], balance: ['-', '-'],
    });
  });

  it('counts the first tries, of all the rooms and of the solves, and the resets before a solve, leaving out those unknown', () => {
    expect(printed).toMatch(/first try \(solved, no reset\) +of its solves +resets \(mean\): before a solve, in a run\n/);
    expect(printed).toMatch(/\nscript\/high +2 \(40%\) +2 of 5 +0\.6, 0\.6 +\(1 run left out: no steps kept, so resets unknown\)\n/);
  });
});

describe('a person\'s resets and first try, in report.ts', () => {
  let printed = '';
  beforeAll(() => { printed = runScript({ script: 'scripts/report.ts', args: [join(root, 'tests/fixtures/first-try-results.json')] }); });

  it('counts the resets over their tries until the solve, and no first try after one', () => {
    expect(printed).toContain('diagnostic-slide: solved by 9 of 9 (3 with hints or the solution), 3 at a first try,');
    expect(printed).toContain('ada, variant 0: solved in 1 try, a first try (no reset, undo or help),');
    expect(printed).toContain('bo, variant 0: solved in 1 try, 1 reset before the solve,');
    expect(printed).toContain('cy, variant 0: solved in 2 tries, 2 resets before the solve,');
  });

  it('takes a try that acted on the room, left and opened again, for a reset, and one that only looked for nothing', () => {
    expect(printed).toContain('di, variant 0: solved in 2 tries, no resets before the solve,');
    expect(printed).toContain('gus, variant 0: solved in 2 tries, a first try (no reset, undo or help),');
  });

  it('gives no first try after an undo, and counts the undos', () => {
    // Ada's solve, played by jo with an undo after the first click: no reset, but no first try.
    const results = JSON.parse(readFileSync(join(root, 'tests/fixtures/first-try-results.json'), 'utf8'));
    type Kept = { step: number; ms: number; kind: string };
    const ada = results.attempts.find((attempt: { tester: string; solved: unknown }) => attempt.tester === 'ada' && attempt.solved);
    const clicks = ada.events.filter((event: Kept) => event.kind === 'act');
    const undo = { step: clicks[0].step + 30, ms: clicks[0].ms + 500, kind: 'act', call: { act: 'undo' } };
    const events = [
      ...ada.events.filter((event: Kept) => event.step <= undo.step), undo, ...ada.events.filter((event: Kept) => event.step > undo.step),
    ];
    const folder = mkdtempSync(join(tmpdir(), 'first-try-undo-'));
    const file = join(folder, 'jo.json');
    const attempts = [{ ...ada, id: 'jo-1', tester: 'jo', events }];
    writeFileSync(file, JSON.stringify({ ...results, tester: { id: 'jo', name: 'jo' }, attempts, feedback: [] }));
    const jo = runScript({ script: 'scripts/report.ts', args: [file] });
    rmSync(folder, { recursive: true, force: true });
    expect(jo).toContain('jo, variant 0: solved in 1 try, no resets, 1 undo before the solve,');
    expect(jo).toContain('diagnostic-slide: solved by 1 of 1, 0 at a first try,');
  });

  it('gives no first try with help before the solve, in any attempt opened, started or not', () => {
    expect(printed).toMatch(/eve, variant 0: solved in 1 try, no resets before the solve, .*, 3 hints\n/);
    expect(printed).toMatch(/fay, variant 0: solved in 1 try, no resets before the solve, .*, watched the solution\n/);
    expect(printed).toMatch(/hal, variant 0: solved in 1 try, no resets before the solve, .*, watched the solution\n/);
    // The solution watched after the solve helped nothing.
    expect(printed).toMatch(/ivy, variant 0: solved in 1 try, a first try \(no reset, undo or help\), [^\n]* m\n/);
  });

  it('counts the tries on a revised release under the same label with those before it, as one run', () => {
    // Cy's try with two resets on a release's first page, and the solve on a revised page cut later under its label.
    const results = JSON.parse(readFileSync(join(root, 'tests/fixtures/first-try-results.json'), 'utf8'));
    const [left, solve] = results.attempts.filter((attempt: { tester: string }) => attempt.tester === 'cy');
    const reportOn = ({ labels }: { labels: [string | null, string | null] }) => {
      const builds = [{ commit: 'a'.repeat(40), label: labels[0] }, { commit: 'b'.repeat(40), label: labels[1] }]
        .map(({ commit, label }) => ({ commit, dirty: false, release: label ? `flint-2026-10-19-${commit.slice(0, 7)}-${label}` : null, label }));
      const folder = mkdtempSync(join(tmpdir(), 'first-try-revised-'));
      const file = join(folder, 'cy.json');
      const attempts = [{ ...left, build: builds[0] }, { ...solve, build: builds[1] }];
      writeFileSync(file, JSON.stringify({ ...results, tester: { id: 'cy', name: 'cy' }, attempts, feedback: [] }));
      const printedHere = runScript({ script: 'scripts/report.ts', args: [file] });
      rmSync(folder, { recursive: true, force: true });
      return printedHere;
    };
    const revised = reportOn({ labels: ['playtester-1', 'playtester-1'] });
    expect(revised).toContain('aaaaaaa, bbbbbbb: flint-2026-10-19-aaaaaaa-playtester-1, flint-2026-10-19-bbbbbbb-playtester-1; played by cy');
    expect(revised).toContain('cy, variant 0: solved in 2 tries, 2 resets before the solve, 0:06,');
    // Two builds of no label are two: the solve on the second is a first try there.
    const apart = reportOn({ labels: [null, null] });
    expect(apart).toContain('cy, variant 0: not solved in 1 try, 2 resets,');
    expect(apart).toContain('cy, variant 0: solved in 1 try, a first try (no reset, undo or help),');
  });
});
