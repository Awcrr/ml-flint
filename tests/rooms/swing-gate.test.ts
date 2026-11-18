//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { describe, expect, it } from 'vitest';
import room from '../../src/rooms/swing-gate.ts';
import { describe as build, solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import { walkThere } from '../../src/core/replay.ts';
import { roomTests } from '../room-tests.ts';

roomTests(room);

// The gate never coasts: a step on, after the ball is let go, opens it only as far as the robot then stands. A walk
// somewhere, the lever, and at each delay one more step must leave the room shut: from the traps (a step through the
// gateway's free half, where the leaf rests on the robot across the trough), and from every variant's answer played on
// the other variants. (Held from the hinge's half instead, a step on can carry the robot to where it holds the gate.)
type Walk = [number, number];
const DELAYS = [0, 0.5, 1, 1.5, 2, 2.5, 2.75, 3, 3.5, 4];

/** Walk the points, click the lever, wait `delay`, take one step 0.3 m on, and whether the room opens within 14 s. */
function stepOnOpens({ v, walks, delay }: { v: number; walks: Walk[]; delay: number }): boolean {
  const desc = build(room, v);
  const sim = new Sim(desc);
  sim.run(1);
  for (const at of walks) { walkThere({ sim, at }); sim.settle(2); }
  sim.click(desc.handles[0].id, 1, 1);
  sim.run(delay);
  const [from, to] = [walks[walks.length - 2], walks[walks.length - 1]];
  const along = Math.hypot(to[0] - from[0], to[1] - from[1]);
  walkThere({ sim, at: [to[0] + ((to[0] - from[0]) * 0.3) / along, to[1] + ((to[1] - from[1]) * 0.3) / along] });
  for (let t = 0; t < 14 && !sim.solved; t += 1 / 60) sim.step();
  return sim.solved;
}

const traps = [0, 1, 2].flatMap((v) => {
  const variant = room.variants![v], push = variant.opens, free = -variant.hinge;
  // To the free half on the side the gate is pushed from: in front, or behind through that side's gap.
  const approach: Walk[] = push < 0 ? (free < 0 ? [[-0.8, 3.05]] : []) : (free > 0 ? [[3.1, 0.7], [3.1, -0.8]] : [[-0.8, 3.05], [-3.1, 0.7], [-3.1, -0.8]]);
  return [0.5, 1.2].map((past) => [`v${v}, ${past} m past the fence in the free half`, v, [...approach, [free * 0.5, -push * 0.9], [free * 0.5, push * past]]] as const);
});
const answers = [0, 1, 2].flatMap((a) => [0, 1, 2].filter((v) => v !== a).map((v) =>
  [`v${a}'s answer on v${v}`, v, solutionOf(room, a).flatMap((s) => ('walk' in s ? [s.walk as Walk] : []))] as const));

describe('a step on after the lever', () => {
  it.each([...traps, ...answers])('%s stays shut', (_name, v, walks) => {
    const opened = DELAYS.filter((delay) => stepOnOpens({ v, walks: [...walks] as Walk[], delay }));
    expect(opened).toEqual([]);
  }, 120_000);
});
