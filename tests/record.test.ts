//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, describe, expect, it } from 'vitest';
import { ROOMS } from '../src/rooms/index.ts';
import { describe as build, solutionOf } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, playBack, replay, type Recorded } from '../src/core/replay.ts';

beforeAll(async () => {
  await initPhysics();
});

// A recording keeps only the actions and the steps they came at. Played back on a fresh room, they must put every
// body where it was after each one and be solved at the same step, or a person's run could not be watched again.
// A few rooms, each played after a carried piece has been turned, put down and nudged, and a reset.
const sample = ROOMS.filter((_, i) => i % 11 === 0);

describe.each(sample.map((r) => [r.id, r] as const))('%s', (_id, room) => {
  it('plays back from its recorded actions', () => {
    const sim = new Sim(build(room));
    const recorded: (Recorded & { print: string })[] = [];
    sim.onAct = (call) => recorded.push({ step: sim.steps, call, print: fingerprint(sim) });
    const piece = solutionOf(room).find((s) => 'take' in s);
    if (piece && 'take' in piece) {
      const at = sim.position(piece.take);
      sim.take(piece.take);
      sim.turnCarried(0.4);
      sim.run(0.3);
      sim.place(sim.surfaceBelow(at[0] + 0.1, at[2], at[1] + 0.3) ?? at);
      sim.settle(3);
      sim.nudge(piece.take, [0.04, 0, -0.02]);
    }
    sim.run(0.7);
    sim.reset();
    replay(sim, solutionOf(room));
    expect(sim.solved).toBe(true);

    const again = new Sim(build(room));
    playBack(again, recorded, (r) => expect(fingerprint(again)).toBe((r as (typeof recorded)[number]).print));
    while (again.steps < sim.steps) again.step();
    expect(fingerprint(again)).toBe(fingerprint(sim));
    expect(again.solvedAt).toBe(sim.solvedAt);
  });
});

// A room reset at any moment plays the same from there: time keeps counting across a reset, so a timer that compared
// differences of the clock (a sum of steps, which rounds either side of a threshold depending on where it starts) would
// run a step early or late after a reset at another moment. A few rooms, each solved after resets at several moments:
// every action comes the same number of steps after the reset, and every body is where it was after a reset at the
// start, after each action and each solution step. Canal lock (water running through the settles, and a tool), a room
// of ratchets, two whose clicked parts stall, one whose goal begins to hold within a settle, and one whose parts break.
const resetRooms = ROOMS.filter((r) => ['canal-lock', 'square-to-the-cable', 'balance-the-crankshaft', 'floor-jack', 'pinnacles', 'cam-sequencer'].includes(r.id));

describe.each(resetRooms.map((r) => [r.id, r] as const))('%s', (_id, room) => {
  it('plays its solution the same after a reset at any moment', () => {
    const play = (offset: number) => {
      const sim = new Sim(build(room));
      sim.run(offset);
      sim.reset();
      const from = sim.steps;
      const prints: string[] = [];
      sim.onAct = (call) => prints.push(`${sim.steps - from} ${call.act} ${fingerprint(sim)}`);
      replay(sim, solutionOf(room), (line) => prints.push(`${sim.steps - from} ${line.replace(/ t=.*/, '')} ${fingerprint(sim)}`));
      return { prints, solved: sim.solved };
    };
    const first = play(0);
    expect(first.solved).toBe(true);
    for (const offset of [0.1, 0.7, 1.3, 2.9]) expect(play(offset)).toEqual(first);
  });
});
