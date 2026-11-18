//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A seat-only piece a player may set down loose on the floor (`seatsOnly: true`, not on a cable) comes to rest there. One
// that never stopped would roll about the floor for the rest of the play, as Shutter wheels' pin would, in the player's
// way and the eye's: a round piece that would is made strict (`seatsOnly: 'strict'`), not set down on the floor at all.
// Each room's first version, each such piece taken as the room starts and set flat on the floor at the first of a few
// places that takes it, under where it started or else about the room's middle; run on, it must be still a while after.

import { beforeAll, describe, expect, it } from 'vitest';
import { describe as build } from '../src/core/builder.ts';
import { DT, Sim, initPhysics } from '../src/core/sim.ts';
import type { Vec3 } from '../src/core/math.ts';
import { ROOMS } from '../src/rooms/index.ts';

beforeAll(async () => {
  await initPhysics();
});

/** How long a piece set down is run on before it is watched, and how long it is watched for, in seconds. */
const SETTLE = 12;
const WATCHED = 2;
/** The most it may move while watched, in metres: still, not creeping. */
const STILL = 0.02;

/** Where on the floor a piece may go down, in the order tried: under where it started, then about the room's middle. */
const floorSpots = ({ start }: { start: Vec3 }): Vec3[] => [
  [start[0], 0, start[2]], [0, 0, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [2, 0, 0], [-2, 0, 0], [0, 0, 2], [0, 0, -2],
];

describe('a seat-only piece set down on the floor', () => {
  const rooms = ROOMS.filter((room) => build(room, 0).bodies.some((body) => body.carry && body.seatsOnly === true));

  it.each(rooms.map((room) => [room.id, room] as const))('comes to rest in %s', (_, room) => {
    const desc = build(room, 0);
    for (const piece of desc.bodies.filter((body) => body.carry && body.seatsOnly === true)) {
      const sim = new Sim(desc);
      sim.settle(12);
      // A piece on a cable never goes down loose (Sim.strictness): nothing to watch.
      if (!sim.take(piece.id).ok || sim.heldGoesOnlyInSeats()) continue;
      const spot = floorSpots({ start: piece.at }).find((at) => sim.place(at).ok);
      if (!spot) continue;
      for (let step = 0; step < SETTLE / DT; step++) sim.step();
      const before = sim.position(piece.id);
      for (let step = 0; step < WATCHED / DT; step++) sim.step();
      const after = sim.position(piece.id);
      const moved = Math.hypot(after[0] - before[0], after[1] - before[1], after[2] - before[2]);
      expect(moved, `${piece.id}, set down at (${spot[0].toFixed(2)}, ${spot[2].toFixed(2)}), still moving ${SETTLE} s on`).toBeLessThan(STILL);
    }
  });
});
