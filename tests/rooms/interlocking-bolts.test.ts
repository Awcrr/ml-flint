//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, describe, expect, it } from 'vitest';
import room from '../../src/rooms/interlocking-bolts.ts';
import { describe as build, solutionOf } from '../../src/core/builder.ts';
import { Sim, initPhysics } from '../../src/core/sim.ts';
import { replay } from '../../src/core/replay.ts';
import { roomTests } from '../room-tests.ts';

roomTests(room);

// The flap leans on the bolt's end until the bolt has drawn 13 cm, into its outline. A variant's answer played on
// another draws the bolt 9 cm and locks it there, and the flap must stay shut, not fall open seconds after the last
// click with the room unsolved.
const SHUT = 0.05; // radians: shut, the flap leans 0.011 on the bolt; open, it lies at its 1.5 limit

/** The flap's angle and whether the room is solved, a few seconds after `answer`'s solution is played on `variant`. */
function flapAfter({ variant, answer }: { variant: number; answer: number }): { flap: number; solved: boolean } {
  const desc = build(room, variant);
  const sim = new Sim(desc);
  replay(sim, solutionOf(room, answer), undefined, { tolerant: true });
  sim.run(4);
  const flapJoint = desc.joints.find((joint) => joint.b === 'flap')!.id;
  return { flap: sim.jointPosition(flapJoint), solved: sim.solved };
}

const variants = [0, 1, 2];
const answers = variants.flatMap((answer) => variants.filter((variant) => variant !== answer)
  .map((variant) => [`v${answer}'s answer on v${variant}`, variant, answer] as const));

describe('interlocking bolts: the flap opens only with the bolt in its outline', () => {
  beforeAll(async () => { await initPhysics(); });

  it.each(variants)('v%i\'s answer opens the flap', (variant) => {
    const { flap, solved } = flapAfter({ variant, answer: variant });
    expect(solved).toBe(true);
    expect(flap).toBeGreaterThan(1.4);
  });

  it.each(answers)('%s leaves the flap shut', (_name, variant, answer) => {
    const { flap, solved } = flapAfter({ variant, answer });
    expect(solved).toBe(false);
    expect(flap).toBeLessThan(SHUT);
  });
});
