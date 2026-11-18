//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, describe, expect, it } from 'vitest';
import { roomById } from '../src/rooms/index.ts';
import { describe as build, solutionOf, type RoomFile } from '../src/core/builder.ts';
import { Sim, initPhysics, moveOnly, type SimCall } from '../src/core/sim.ts';
import { apply, fingerprint, playBack, replay, type Recorded } from '../src/core/replay.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A room's solution played, and every action it told: the step it came at (`steps`, with no undo `ran` too), and whether an undo takes it back. */
function solvedRun({ room }: { room: RoomFile }): { sim: Sim; told: { step: number; call: SimCall; counts: boolean }[] } {
  const sim = new Sim(build(room));
  const told: { step: number; call: SimCall; counts: boolean }[] = [];
  sim.onAct = (call, result) => told.push({ step: sim.steps, call, counts: !moveOnly(call) && result?.ok === true });
  replay(sim, solutionOf(room));
  return { sim, told };
}

/** A room that has played `told` up to (not including) entry `until`, and run on to the step that one came at. */
function playedUpTo({ room, told, until }: { room: RoomFile; told: { step: number; call: SimCall }[]; until: number }): Sim {
  const sim = new Sim(build(room));
  for (const { step, call } of told.slice(0, until)) {
    while (sim.steps < step) sim.step();
    apply(sim, call);
  }
  while (sim.steps < told[until].step) sim.step();
  return sim;
}

// An undo takes back the last action the room took: the room stands again as it did just before it, to the step, so
// that doing it again by hand plays the room on exactly as it went; and a recording with undos plays back the same. A
// room with a body (whose walks go back too: Crate and latch, where the robot walks the crate over and climbs it), one
// with cables on drums, and one whose fire draws its sparks by the step.
const undoRooms = ['diagnostic-climb', 'counterweight-first', 'fuse-board'].map((roomId) => roomById(roomId)!);

describe.each(undoRooms.map((r) => [r.id, r] as const))('%s', (_id, room) => {
  it('stands as it did before the action an undo takes back, and plays on the same', () => {
    const reference = solvedRun({ room });
    expect(reference.sim.solved).toBe(true);
    const counted = reference.told.flatMap((entry, index) => (entry.counts ? [index] : []));
    expect(counted.length).toBeGreaterThan(1);
    const middle = counted[Math.floor(counted.length / 2)];

    const sim = new Sim(build(room));
    const recorded: (Recorded & { print: string })[] = [];
    sim.onAct = (call) => recorded.push({ step: sim.ran, call, print: fingerprint(sim) });
    for (const { step, call } of reference.told.slice(0, middle + 1)) {
      while (sim.steps < step) sim.step();
      apply(sim, call);
    }
    sim.run(1.5);
    const actions = sim.actions;
    expect(sim.undo()).toEqual({ ok: true });
    expect(sim.actions).toBe(actions + 1);
    expect(sim.steps).toBe(reference.told[middle].step);
    expect(fingerprint(sim)).toBe(fingerprint(playedUpTo({ room, told: reference.told, until: middle })));

    // Done again by hand, at once, the room plays on as the reference did, to the step.
    for (const { step, call } of reference.told.slice(middle)) {
      while (sim.steps < step) sim.step();
      apply(sim, call);
    }
    while (sim.steps < reference.sim.steps) sim.step();
    expect(fingerprint(sim)).toBe(fingerprint(reference.sim));
    expect(sim.solved).toBe(true);

    // The recording, its undo and all, plays back on a fresh room to every digest it kept, and to the same end.
    const again = new Sim(build(room));
    playBack(again, recorded, (r) => expect(fingerprint(again)).toBe((r as (typeof recorded)[number]).print));
    while (again.ran < sim.ran) again.step();
    expect(fingerprint(again)).toBe(fingerprint(sim));
    expect(again.solved).toBe(true);
  });
});

describe('undo', () => {
  const room = undoRooms.find((r) => r.id === 'counterweight-first')!;

  it('goes back one action at a time, to the last reset and no further', () => {
    const reference = solvedRun({ room });
    const counted = reference.told.flatMap((entry, index) => (entry.counts ? [index] : []));
    const sim = new Sim(build(room));
    expect(sim.undo()).toEqual({ ok: false, reason: 'nothing to undo' });
    for (const { step, call } of reference.told.slice(0, counted[2] + 1)) {
      while (sim.steps < step) sim.step();
      apply(sim, call);
    }
    sim.run(0.5);
    expect(sim.undo().ok).toBe(true);
    expect(sim.undo().ok).toBe(true);
    expect(sim.steps).toBe(reference.told[counted[1]].step);
    expect(fingerprint(sim)).toBe(fingerprint(playedUpTo({ room, told: reference.told, until: counted[1] })));
    sim.run(0.5);
    sim.reset();
    expect(sim.undo()).toEqual({ ok: false, reason: 'nothing to undo' });
  });

  it('is refused once the room is solved', () => {
    const { sim } = solvedRun({ room });
    expect(sim.undo()).toEqual({ ok: false, reason: 'nothing to undo' });
  });
});
