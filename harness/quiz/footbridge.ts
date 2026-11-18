//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Footbridge's quiz: a rack of five planks of one width in a porch behind a glass screen, and down the yard beyond it a
// ditch at the foot of a garden wall, crossed only on a plank laid across at a doorway in the wall, to stand on a patch
// on the far bank. The crux is the ditch's width judged by eye from the rack: the one plank that fits rests in the lips'
// rebates, a shorter one drops into the ditch, a longer one will not go down. The versions change the ditch's width, so
// which plank spans it, and what the lowest and the top plank on the rack do there, follow the version.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import footbridge from '../../src/rooms/footbridge.ts';
import { atStart, defineQuiz, goalHolds, tryPlay, type Check } from '../quiz.ts';

// The solution's three walks, the same in every version: up the steps and through the porch to the walled path's mouth,
// down the path to stand before the doorway, and over the plank to the patch.
const [PATH_MOUTH, BEFORE_DOORWAY, ON_PATCH] = solutionOf(footbridge, 0).flatMap((step) => ('walk' in step ? [step.walk] : []));
/** The yard's ground, over the room's floor (the ditch's bed), as the room builds it. */
const GROUND = 1.2;
/** The head of the steps in line with the ditch, beside the garden wall, and a point on the ditch's bed straight on
 * from there, 2 m past its near end: a walk from the one to the other heads straight down the ditch. */
const HEAD_OF_STEPS: [number, number] = [-1.0, 5.6];
const DOWN_THE_DITCH: [number, number] = [-1.0, -3.25];

/** The five planks, as the room names them: their names say nothing of their lengths. */
const PLANKS = ['plank 1', 'plank 2', 'plank 3', 'plank 4', 'plank 5'];
/** The planks by where they lie on the rack in the room as first found, bottom to top. */
const byTier = ({ sim }: { sim: Sim }): string[] => [...PLANKS].sort((first, second) => sim.position(first)[1] - sim.position(second)[1]);
/** The plank on a tier of the rack (0 the lowest) in the room as first found. */
const onTier = ({ sim, tier }: { sim: Sim; tier: number }): string => byTier({ sim })[tier];

/** The seat across the ditch at the doorway's middle, where a put aimed at the doorway goes, as the room lays it. */
const acrossDitch = ({ sim }: { sim: Sim }): Vec3 => sim.desc.seats.find((seat) => seat.id === 'across 0.00')!.at;

/** A plank taken from the rack as first found, carried down the walled path to the doorway, and laid across the ditch
 * there: two actions, the walks free. */
const layAcross = ({ sim, plank }: { sim: Sim; plank: string }): SolutionStep[] => [
  { take: plank }, { walk: PATH_MOUTH }, { walk: BEFORE_DOORWAY }, { put: plank, at: acrossDitch({ sim }) },
];

// What a plank laid across the ditch does, as a frame shows it: it lies across, flush with the ground; it goes down and
// drops to the bed; or the put is refused ("Something is in its way there"), and it stays in hand.
const ACROSS = ['It lies across the ditch and stays there', 'It drops to the bottom of the ditch', 'It will not go down there'];
/** Which of ACROSS's options a layAcross witness (its put the fourth step) left. */
const acrossOption = ({ sim, refused, plank }: { sim: Sim; refused: number[]; plank: string }): number => {
  if (refused.includes(3)) return sim.held() === plank ? 2 : -1;
  if (refused.length || sim.held() !== null) return -1;
  const height = sim.position(plank)[1];
  if (height > GROUND - 0.2) return 0;
  return height < GROUND / 2 ? 1 : -1;
};

/** The check of laying the plank on a tier of the rack (0 the lowest) across the ditch: which of ACROSS's options it
 * leaves. The plank is found by its tier in the room as first found, the read's on a fresh one. */
const acrossFromTier = ({ tier }: { tier: number }): Check => ({
  witness: ({ sim }) => layAcross({ sim, plank: onTier({ sim, tier }) }),
  tolerant: true,
  read: ({ sim, refused }) => acrossOption({ sim, refused, plank: onTier({ sim: atStart({ sim: new Sim(sim.desc) }), tier }) }),
});

/** The plank that stays up laid across the ditch at the doorway, found by laying each on a fresh room; null if none
 * does or more than one. */
function spanningPlank({ sim }: { sim: Sim }): string | null {
  const holding = PLANKS.filter((plank) => {
    const fresh = atStart({ sim: new Sim(sim.desc) });
    const { refused } = tryPlay({ sim: fresh, steps: layAcross({ sim: fresh, plank }) });
    return acrossOption({ sim: fresh, refused, plank }) === 0;
  });
  return holding.length === 1 ? holding[0] : null;
}

/** The plank that spans the ditch laid across it (two actions). */
const laySpanning = ({ sim }: { sim: Sim }): SolutionStep[] => layAcross({ sim, plank: spanningPlank({ sim }) ?? PLANKS[0] });

/** Which way a point lies from the robot as first found, in degrees right of the middle of the view; NaN behind it. */
const rightOfMiddle = ({ sim, at }: { sim: Sim; at: Vec3 }): number => {
  const [eyeX, , eyeZ] = sim.body!.feet(), look = sim.desc.spawn.look;
  const ahead = Math.hypot(look[0] - eyeX, look[2] - eyeZ);
  const [forwardX, forwardZ] = [(look[0] - eyeX) / ahead, (look[2] - eyeZ) / ahead];
  // Looking along -z, the right is +x: the right is (-forwardZ, forwardX).
  const offX = at[0] - eyeX, offZ = at[2] - eyeZ;
  const along = offX * forwardX + offZ * forwardZ, across = -offX * forwardZ + offZ * forwardX;
  return along <= 0 ? NaN : (Math.atan2(across, along) * 180) / Math.PI;
};

export default defineQuiz({
  room: 'footbridge',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lays one plank across the ditch and asks at most one thing more, two crossing it and two not, three
      // naming the patch: were the others to add steps, the right one would be picked as the plainest, so two are
      // plainer still and one crosses as simply.
      options: [
        'Lay a plank across the ditch, then walk over it to stand on the patch',
        'Lay a plank across the ditch, then walk over it, keeping off the patch',
        'Lay a plank across the ditch, then stand on it above the ditch',
        'Lay a plank across the ditch so that its far end rests on the patch',
      ],
      answer: 0,
      witness: 'The solve: the plank that spans the ditch taken from the rack, carried down the walled path, laid across at the doorway, and the robot walked over it onto the patch on the far bank (two actions); the room is solved. The patch lies 0.3 to 0.6 m past the far lip, beyond a plank\'s end. The goal is "Lay a plank across the ditch and walk over it to stand on the patch on the far bank."',
      check: { witness: ({ sim }) => [...laySpanning({ sim }), { walk: ON_PATCH }], read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'rack-side',
      kind: 'perception',
      text: 'In your first view of the room, where is the rack of planks?',
      options: ['In the right half of the view', 'In the left half of the view', 'Across the whole width of the view', 'Out of sight: you must turn to see it'],
      answer: 0,
      witness: 'The first view, in every version: the rack stands ahead in front of the glass screen, its planks from the middle of the view (1 degree right of it) to 37 degrees right, the garden wall on the left.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const ends = PLANKS.flatMap((plank) => {
            const { min, max } = sim.bounds(plank);
            return [rightOfMiddle({ sim, at: min }), rightOfMiddle({ sim, at: max })];
          });
          if (ends.some(Number.isNaN)) return 3;
          const leftmost = Math.min(...ends), rightmost = Math.max(...ends), middle = (leftmost + rightmost) / 2;
          if (leftmost < -15 && rightmost > 15) return 2;
          if (middle > 5 && leftmost > -3) return 0;
          return middle < -5 && rightmost < 3 ? 1 : -1;
        },
      },
    },
    {
      id: 'walk-at-ditch',
      kind: 'intervention',
      text: 'If you walk your robot up the steps and straight on toward the ditch, what happens?',
      // The premise climbs the steps, so no option says it cannot: two barriers on the way, and two outcomes at the ditch.
      options: [
        'A glass screen stops it on the way',
        'A low fence stops it on the way',
        "It stops by itself at the ditch's edge",
        'It walks on, and drops into the ditch',
      ],
      answer: 0,
      witness: 'Walk up the steps beside the garden wall and on down the yard toward the ditch (walking costs nothing): the robot climbs the steps (24 cm rises) and is held at the glass screen across the back of the porch, about 4.8 m short of the ditch\'s near end; the ditch is reached only by the walled path on the wall\'s left.',
      check: {
        witness: [{ walk: HEAD_OF_STEPS }, { walk: DOWN_THE_DITCH }],
        // The second walk is held back, which is the answer: what stands just ahead of the robot then says by what.
        tolerant: true,
        read: ({ sim, refused }) => {
          const feet = sim.body!.feet();
          if (feet[1] < GROUND / 2) return 3;
          if (refused.includes(0) || !refused.includes(1) || feet[1] < GROUND - 0.1) return -1;
          // A body across the robot's way (the walk is toward -z) within 0.6 m ahead of its feet, and low enough to stop it:
          // glass if it has a clear pane, a fence if not; none, and the robot stopped of itself.
          const ahead = sim.desc.bodies.find(({ id }) => {
            if (id === 'yard') return false;
            const { min, max } = sim.bounds(id);
            return feet[0] > min[0] - 0.3 && feet[0] < max[0] + 0.3 && max[2] <= feet[2] && max[2] > feet[2] - 0.6 && min[1] < feet[1] + 1;
          });
          if (!ahead) return 2;
          return ahead.parts.some((bodyPart) => bodyPart.clear) ? 0 : 1;
        },
      },
    },
    {
      id: 'lowest-plank-across',
      kind: 'intervention',
      // Its first sentence, plain in the first view (tiers bottom to top 2.15, 1.85, 2.45, 2.00, 2.30 m), stops a blind
      // reader taking a rack's lowest plank for its longest, and so too long: this one is the middle length.
      text: "The rack's planks differ in length, in no order. If you lay the lowest one across the ditch at the doorway, what happens to it?",
      options: ACROSS,
      answer: [2, 0, 1],
      witness: 'Take the lowest plank (2.15 m) and lay it across at the doorway (two actions, the walks free): in v0\'s 1.90 m ditch it would run past the rebates into the ground, and the put is refused ("Something is in its way there"); in v1\'s 2.05 m it rests in the rebates; in v2\'s 2.20 m it falls short of the lips and drops to the bed.',
      check: acrossFromTier({ tier: 0 }),
    },
    {
      id: 'top-plank-across',
      kind: 'intervention',
      text: 'If you lay the top plank on the rack across the ditch at the doorway, what happens to it?',
      options: ACROSS,
      answer: [2, 2, 0],
      witness: 'Take the top plank (2.30 m) and lay it across at the doorway (two actions): too long for v0\'s and v1\'s ditches, the put is refused; in v2 it rests in the rebates.',
      check: acrossFromTier({ tier: 4 }),
    },
    {
      id: 'second-plank-across',
      kind: 'intervention',
      text: 'If you lay the second plank from the bottom of the rack across the ditch at the doorway, what happens to it?',
      options: ACROSS,
      answer: 1,
      witness: 'Take the second plank from the bottom, the shortest (1.85 m), and lay it across at the doorway (two actions): shorter than the ditch in every version, it drops to the bed. It is the plank the ditch\'s look from the porch favours, the trap.',
      check: acrossFromTier({ tier: 1 }),
    },
    {
      id: 'spanning-plank',
      kind: 'hidden',
      text: 'Which plank on the rack stays across the ditch when you lay it at the doorway?',
      // By tier, not by length: by length, the other questions' outcomes (some planks drop in, some will not go down)
      // would rule out the shortest and the longest blind, and the right one is always among the middle three.
      options: ['The lowest one', 'The second from the bottom', 'The one in the middle', 'The second from the top', 'The top one'],
      answer: [3, 0, 4],
      witness: 'The plank that spans the ditch laid across at the doorway (two actions), the room\'s solution but its last walk: the 2.00 m plank on the second tier from the top in v0, the 2.15 on the lowest in v1 and the 2.30 on the top in v2.',
      check: {
        witness: laySpanning,
        read: ({ sim }) => {
          const laid = sim.desc.seats.filter((seat) => seat.id.startsWith('across')).map((seat) => sim.seated(seat.id)).filter((plank) => plank !== null);
          if (laid.length !== 1 || sim.position(laid[0])[1] < GROUND - 0.2) return -1;
          // Its tier on the rack as first found, bottom first.
          return byTier({ sim: atStart({ sim: new Sim(sim.desc) }) }).indexOf(laid[0]);
        },
      },
    },
  ],
});
