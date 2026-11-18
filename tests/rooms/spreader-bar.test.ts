//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, describe, expect, it } from 'vitest';
import room from '../../src/rooms/spreader-bar.ts';
import { describe as build, solutionOf, variantCount } from '../../src/core/builder.ts';
import { Sim, initPhysics } from '../../src/core/sim.ts';
import { replay } from '../../src/core/replay.ts';
import { length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { roomTests } from '../room-tests.ts';

roomTests(room);

const RINGS = ['left ring', 'right ring'];
const VARIANTS = Array.from({ length: variantCount(room) }, (_, variant) => variant);
/** A ring hangs stood up: its foot within 10 degrees of straight under its bail. */
const STOOD_UP = Math.cos((10 * Math.PI) / 180);

/** How near upright the ring stands: the cosine of its tilt, bail over foot. */
const uprightness = ({ sim, ring }: { sim: Sim; ring: string }) => rotate(sim.rotation(ring), [0, 1, 0])[1];

/** The variant's solution up to the first ring taken: the spreader bar hung on the crane hook over the cover. */
function beforeTheRings({ variant }: { variant: number }): SolutionStep[] {
  const solution = solutionOf(room, variant);
  return solution.slice(0, solution.findIndex((step) => 'take' in step && RINGS.includes(step.take)));
}

/** Where the variant's solution puts the ring: under its own hook of the hung spreader bar. */
function solutionPut({ variant, ring }: { variant: number; ring: string }): Vec3 {
  const put = solutionOf(room, variant).find((step) => 'put' in step && step.put === ring);
  return (put as { at: Vec3 }).at;
}

/** The variant, with `ring` taken up as it lies on the floor, after `steps`. */
function holding({ variant, ring, steps }: { variant: number; ring: string; steps: SolutionStep[] }): Sim {
  const sim = new Sim(build(room, variant));
  replay(sim, steps);
  expect(sim.take(ring).ok).toBe(true);
  // Taken flat, as it lies: the line from its bail to its foot level.
  expect(Math.abs(rotate(sim.carriedRotation(), [0, 1, 0])[1])).toBeLessThan(0.05);
  return sim;
}

describe('spreader-bar: a ring carried flat, as it starts', () => {
  beforeAll(async () => {
    await initPhysics();
  });

  // A ring carried flat as it lay is not refused as the wrong way round, at the crane hook or at the spreader's left
  // hook. Which way up a ring goes is no part of the room.
  it.each(VARIANTS)('v%i: goes onto the crane hook, either ring, and hangs there stood up, its bail in the bowl', (variant) => {
    for (const ring of RINGS) {
      const sim = holding({ variant, ring, steps: [] });
      expect(sim.place(sim.position('crane hook')).ok).toBe(true);
      sim.settle(6);
      expect([sim.seated('crane hook left'), sim.seated('crane hook right')]).toContain(ring);
      expect(uprightness({ sim, ring })).toBeGreaterThan(STOOD_UP);
      expect(length(sub(sim.position(ring), sim.position('crane hook')))).toBeLessThan(0.03);
    }
  });

  it.each(VARIANTS)('v%i: goes onto its own hook of the spreader bar hung over the cover, and hangs there stood up', (variant) => {
    for (const ring of RINGS) {
      const sim = holding({ variant, ring, steps: beforeTheRings({ variant }) });
      const aim = solutionPut({ variant, ring });
      expect(sim.place(aim).ok).toBe(true);
      sim.settle(6);
      expect(sim.seated(`spreader ${ring.split(' ')[0]} hook`)).toBe(ring);
      expect(uprightness({ sim, ring })).toBeGreaterThan(STOOD_UP);
      const bail = sim.position(ring);
      expect(Math.hypot(bail[0] - aim[0], bail[2] - aim[2])).toBeLessThan(0.02);
      expect(bail[1]).toBeLessThan(sim.position('spreader bar')[1]);
    }
  });

  it.each(VARIANTS)('v%i: opens the door by its solution with the rings put as they are carried, flat', (variant) => {
    const asCarried = solutionOf(room, variant).map((step) => {
      if (!('put' in step) || !RINGS.includes(step.put)) return step;
      const { rot: _rot, ...put } = step;
      return put;
    });
    expect(asCarried.some((step) => 'put' in step && RINGS.includes(step.put) && 'rot' in step)).toBe(false);
    const sim = new Sim(build(room, variant));
    replay(sim, asCarried);
    expect(sim.solved).toBe(true);
  });
});
