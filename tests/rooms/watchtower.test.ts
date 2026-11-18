//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, describe, expect, it } from 'vitest';
import room from '../../src/rooms/watchtower.ts';
import { describe as build } from '../../src/core/builder.ts';
import { Sim, initPhysics } from '../../src/core/sim.ts';
import { quatFromEuler, type Vec3 } from '../../src/core/math.ts';
import { turnBetween } from '../../src/core/orient.ts';
import { roomTests } from '../room-tests.ts';

roomTests(room);

// Nothing stands on anything (the hurdles go down only on the bare ground), and nothing goes down in the pond round the
// lantern's foot: one hurdle stacked on the other beside the lantern would stand 2.3 m tall and shade every sheep in
// every variant.
const LANTERN_FOOT: Vec3 = [-5.6, 0, 0];

/** The room's variant at rest, with `piece` taken up and turned to `rot` (degrees). */
function holding({ variant, piece, rot }: { variant: number; piece: string; rot: Vec3 }): Sim {
  const sim = new Sim(build(room, variant));
  sim.run(1);
  sim.take(piece);
  const { axis, radians } = turnBetween(sim.carriedRotation(), quatFromEuler(rot));
  if (radians > 1e-9) sim.turnCarried(radians, axis);
  return sim;
}

describe('watchtower: nothing on anything, nothing by the lantern', () => {
  beforeAll(async () => { await initPhysics(); });

  it.each([0, 1, 2])('v%i: a hurdle does not go on the other, standing, on its end or lying', (variant) => {
    for (const firstTurn of [[0, 90, 0], [0, 90, 90], [90, 90, 0]] as Vec3[]) {
      const sim = holding({ variant, piece: 'hurdle 1', rot: firstTurn });
      expect(sim.place([-3.6, 0, -1.6]).ok).toBe(true);
      sim.settle(4);
      sim.take('hurdle 2');
      const bounds = sim.bounds('hurdle 1');
      let surfacesOnTheHurdle = 0;
      for (let x = bounds.min[0]; x <= bounds.max[0]; x += 0.05) for (let z = bounds.min[2]; z <= bounds.max[2]; z += 0.05) {
        const surface = sim.surfaceBelow(x, z, 2);
        if (!surface || surface[1] <= 0.02) continue;
        surfacesOnTheHurdle++;
        expect(sim.placement(surface)).toBeNull();
      }
      expect(surfacesOnTheHurdle).toBeGreaterThan(0);
    }
  });

  it('nothing goes down in the pond round the lantern\'s foot, however it is turned', () => {
    for (const rot of [[0, 90, 0], [0, 0, 0], [0, 90, 90], [90, 90, 0], [0, 90, 180]] as Vec3[]) {
      const sim = holding({ variant: 0, piece: 'hurdle 1', rot });
      for (const [x, z] of [[0, 0], [0.6, 0], [0.4, 0.6], [-0.5, -0.5], [0.7, -0.65], [0, 0.95]]) {
        expect(sim.place([LANTERN_FOOT[0] + x, 0.03, LANTERN_FOOT[2] + z]).ok).toBe(false);
      }
    }
  });
});
