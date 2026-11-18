//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barge trim's quiz: a broad model barge afloat in a glass basin, a stone quay with two steps at its left end, and a dark
// iron plate bolted near one corner of her deck, so that she floats down at that corner. The crux is that the robot (60 kg)
// is her only cargo: stood opposite the plate, at the one point that balances it both ways, it floats her level with the
// water at the red band in all four of her wells. The versions move the plate (by her near right, far right or far left
// corner), so which corner the robot's weight leaves lowest, and where it must stand, follow the version.

import { MASS as ROBOT_MASS } from '../../src/core/body.ts';
import { solutionOf } from '../../src/core/builder.ts';
import { rotate, sub, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/barge-trim.ts';
import { defineQuiz, goalHolds, massOf } from '../quiz.ts';

// Her corners as the player first sees her: the near side (+z) faces the player, the quay is at her left end (-x).
const CORNERS = ['The near left corner', 'The far left corner', 'The near right corner', 'The far right corner'];
/** Each of CORNERS' corners, in her own frame (x along her, z across), her deck 2.0 by 1.4 m. */
const CORNER_AT: Vec3[] = [[-1, 0, 0.7], [-1, 0, -0.7], [1, 0, 0.7], [1, 0, -0.7]];
/** Which of CORNERS a point lies toward, from her middle along her (x) and across her (z), or -1 where it lies within
 * `clearOf` of either of her middle lines. */
const cornerToward = ({ along, across, clearOf }: { along: number; across: number; clearOf: { along: number; across: number } }): number => {
  if (Math.abs(along) < clearOf.along || Math.abs(across) < clearOf.across) return -1;
  return (along > 0 ? 2 : 0) + (across > 0 ? 0 : 1);
};

/** Which of CORNERS sits lowest as she floats now, by her turn alone, or -1 where the lowest is not 12 mm below the next. */
function lowestCorner({ sim }: { sim: Sim }): number {
  const turn = sim.rotation('barge');
  const heights = CORNER_AT.map((corner) => rotate(turn, corner)[1]);
  const [lowest, next] = [...heights].sort((first, second) => first - second);
  return next - lowest >= 0.012 ? heights.indexOf(lowest) : -1;
}

/** Where the robot's feet stand from her middle, along her (x) and across her (z), and how high (on her deck, 0.3 to 0.45 m;
 * on the quay, 0.85). */
function robotOnBarge({ sim }: { sim: Sim }): { along: number; across: number; height: number } {
  const barge = sim.position('barge'), feet = sim.body!.feet();
  return { along: feet[0] - barge[0], across: feet[2] - barge[2], height: feet[1] };
}

/** Where the dark plate lies from her middle, along her (x) and across her (z). */
function plateFromMiddle({ sim }: { sim: Sim }): { along: number; across: number } {
  const [along, , across] = sub(sim.position('iron'), sim.position('barge'));
  return { along, across };
}

// The room's own solution walks up the steps (its first walk) onto the quay (its second), then down onto her deck at the
// place that trims her (its third); the first two are the same in every version.
const [UP_THE_STEPS, ONTO_THE_QUAY] = solutionOf(room, 0) as [{ walk: [number, number] }, { walk: [number, number] }];
const QUAY_X = ONTO_THE_QUAY.walk[0];

/** Up the steps and onto the quay, then along it to the middle of her left end, all walking: as far as the quay. */
const toQuayMiddle = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const barge = sim.position('barge');
  return [UP_THE_STEPS, ONTO_THE_QUAY, { walk: [QUAY_X, barge[2]] }];
};
/** Down from the quay onto her deck at the middle of her left end, as near the quay as the robot stands there (the quay's
 * face 10 cm off her end, the robot 0.26 m in radius). */
const ontoLeftEnd = ({ sim }: { sim: Sim }): SolutionStep => {
  const barge = sim.position('barge');
  return { walk: [barge[0] - 0.8, barge[2]] };
};

/** Where the robot (ROBOT_MASS) must stand, in the room (x, z), to balance the plate about her middle both ways: opposite
 * it, as far out as the plate's mass is to the robot's. */
const balancingPoint = ({ sim }: { sim: Sim }): [number, number] => {
  const iron = sim.position('iron'), barge = sim.position('barge');
  const share = massOf({ sim, body: 'iron' }) / ROBOT_MASS;
  return [barge[0] - (iron[0] - barge[0]) * share, barge[2] - (iron[2] - barge[2]) * share];
};
/** Up the steps, onto the quay, and to the balancing point: where the room's own solution walks. */
const toBalancingPoint = ({ sim }: { sim: Sim }): SolutionStep[] => [UP_THE_STEPS, ONTO_THE_QUAY, { walk: balancingPoint({ sim }) }];

/** Into the corner of her deck diagonally opposite the plate, as far as the robot goes without coming against the glass
 * (0.75 m along her from her middle and 0.48 across; held back at about 0.8 and 0.53), the plate's own place found in the
 * room. */
const intoOppositeCorner = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const barge = sim.position('barge'), plate = plateFromMiddle({ sim });
  return [UP_THE_STEPS, ONTO_THE_QUAY, { walk: [barge[0] - Math.sign(plate.along) * 0.75, barge[2] - Math.sign(plate.across) * 0.48] }];
};

export default defineQuiz({
  room: 'barge-trim',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option has the water at the red band in every well, so neither a waterline's plain meaning nor "level" picks
      // one out; they differ in what becomes of the plate, which cannot be taken (it is bolted down), so that every solve
      // leaves it as it lies.
      options: [
        'The water at the red band in every well, the dark plate as it lies',
        'The water at the red band in every well, the dark plate at her middle',
        'The water at the red band in every well, the dark plate on the quay',
        'The water at the red band in every well, the dark plate in the basin',
      ],
      answer: 0,
      witness: 'The solve: the robot stood opposite the plate at the point that balances it both ways, she floats level and the water stands at the red band in every well; balloons fall. The plate is bolted to her deck (a take of it is refused, not carryable), so it lies where it was. The goal is "Trim the barge to her waterline marks: the water at the red band in all four of her wells."',
      check: {
        witness: toBalancingPoint,
        read: ({ sim }) => {
          const carryable = sim.desc.bodies.find((body) => body.id === 'iron')!.carry;
          return goalHolds({ sim }) && !carryable ? 0 : -1;
        },
      },
    },
    {
      id: 'plate-corner',
      kind: 'perception',
      text: 'By which corner of the barge\'s deck does the dark plate lie, as you first see her?',
      options: CORNERS,
      answer: [2, 3, 1],
      witness: 'The first view: the dark plate with its ring of bolts lies by her near right corner in v0, by the far right in v1, by the far left (at the quay end) in v2.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { along, across } = plateFromMiddle({ sim });
          return cornerToward({ along, across, clearOf: { along: 0.3, across: 0.15 } });
        },
      },
    },
    {
      id: 'step-aboard',
      kind: 'intervention',
      text: 'If you step down from the quay onto the barge\'s end, midway across it, which of her corners, as first seen, then sits lowest?',
      options: CORNERS,
      answer: [0, 1, 1],
      witness: 'Up the steps, along the quay and down onto her deck at the middle of her left end (walking only, no action): her left end goes down and her right end up (v0, v1: the end bands 13 to 14 mm under the water and 17 to 18 clear; v2, the plate at that end, 86 under and 107 clear), and she stays heeled to the plate\'s side (v0 the near, v1 and v2 the far: the side bands 14 to 21 mm under and 18 to 41 clear; the lowest corner 37 mm or more below the next). So the near left corner sits lowest in v0, the far left in v1 and v2.',
      check: {
        witness: ({ sim }) => [...toQuayMiddle({ sim }), ontoLeftEnd({ sim })],
        read: ({ sim }) => {
          const { along, across, height } = robotOnBarge({ sim });
          // Standing on her deck, at the middle of her left end.
          if (height > 0.6 || along > -0.7 || Math.abs(across) > 0.1) return -1;
          return lowestCorner({ sim });
        },
      },
    },
    {
      id: 'stand-middle',
      kind: 'intervention',
      text: 'If you stand at the middle of the barge\'s deck, which of her corners, as first seen, then sits lowest?',
      options: CORNERS,
      answer: [2, 3, 1],
      witness: 'Up the steps, onto the quay and down onto her deck, then to its middle (walking only): she sinks evenly under the robot\'s weight and stays down at the plate\'s corner (v0: 2.4 degrees by the head and 2.9 heeled; the two bands by the plate 22 to 31 mm under the water, the other two 30 to 39 clear; the lowest corner 63 mm or more below the next). The near right corner in v0, the far right in v1, the far left in v2.',
      check: {
        witness: ({ sim }) => {
          const barge = sim.position('barge');
          return [...toQuayMiddle({ sim }), { walk: [barge[0], barge[2]] }];
        },
        read: ({ sim }) => {
          const { along, across, height } = robotOnBarge({ sim });
          if (height > 0.6 || Math.hypot(along, across) > 0.1) return -1;
          return lowestCorner({ sim });
        },
      },
    },
    {
      id: 'stand-opposite',
      kind: 'intervention',
      text: 'If you stand in the corner of the barge\'s deck diagonally opposite the dark plate, which of her corners, as first seen, then sits lowest?',
      options: CORNERS,
      answer: [1, 0, 2],
      witness: 'Up the steps, onto the quay and down onto her deck, into the corner diagonally opposite the plate, as far as the glass lets the robot (walking only; 0.75 m along her from her middle and 0.48 across): the robot\'s 60 kg out there outweighs the plate, and she goes down at the corner it stands in, past level both ways (the lowest corner 24 mm or more below the next; the two bands by the robot under the water, the two by the plate dry). The far left corner in v0, the near left in v1, the near right in v2.',
      check: {
        witness: intoOppositeCorner,
        read: ({ sim }) => {
          const robot = robotOnBarge({ sim }), plate = plateFromMiddle({ sim });
          // Standing on her deck, out in the quarter opposite the plate's.
          if (robot.height > 0.6 || robot.along * plate.along > 0 || robot.across * plate.across > 0) return -1;
          if (Math.abs(robot.along) < 0.6 || Math.abs(robot.across) < 0.4) return -1;
          return lowestCorner({ sim });
        },
      },
    },
    {
      id: 'level-where',
      kind: 'hidden',
      // "If any", and a "none" option of the corners' shape, so that the question does not say that where you stand can
      // level her, which would say the plate need not move (the goal question).
      text: 'Toward which corner of the barge\'s deck, if any, can you stand so that she floats level? Corners are as you first see her.',
      options: [...CORNERS, 'None of them'],
      answer: [1, 0, 2],
      witness: 'The solve, all walking: up the steps, onto the quay, and down onto her deck to the one point opposite the plate that balances it both ways, 0.8 of its distance from her middle along her and across (v0: 56 cm toward her left end and 34 toward her far side). She floats level, the water at the band in all four wells: toward the far left corner in v0, the near left in v1, the near right in v2. Standing at her middle leaves her down at the plate\'s corner, and in the corner opposite it she goes down at that corner.',
      check: {
        // Up the steps, onto the quay, and to where the robot's weight balances the plate's about her middle, both ways:
        // where the room's own solution walks.
        witness: toBalancingPoint,
        read: ({ sim }) => {
          const { along, across, height } = robotOnBarge({ sim });
          // Standing on her deck, and she floats level (her marks all within the band): toward which corner is the robot?
          if (height > 0.6 || !goalHolds({ sim })) return -1;
          return cornerToward({ along, across, clearOf: { along: 0.15, across: 0.1 } });
        },
      },
    },
  ],
});
