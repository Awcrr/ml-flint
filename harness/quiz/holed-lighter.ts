//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Holed lighter's quiz: a model canal lighter (a barge, as it looks) afloat in a glass basin beside a stone quay, a blue
// sea-cock handle at each corner of its deck. One corner compartment is holed and flooded, so it dips at that end and
// leans to that side. The crux is counter-flooding: the handle diagonally opposite the hole floods its compartment and
// brings it level, the holed corner's own handle changes nothing, and the other two make it worse. The versions hole a
// different corner, so which handle does what follows the version.

import { dot, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, type Check } from '../quiz.ts';

/** The four sea cocks' handles (and lever bodies), one at each corner of the deck, by the room's names. */
const LEVERS = ['port bow', 'starboard bow', 'port stern', 'starboard stern'];

/** The corners as the player first faces the lighter, as options, in the order cornerOf counts them. */
const CORNERS = [
  'The one at its far right corner',
  'The one at its near right corner',
  'The one at its far left corner',
  'The one at its near left corner',
  'None of the four',
];
const FAR_RIGHT = 0, NEAR_RIGHT = 1, FAR_LEFT = 2, NEAR_LEFT = 3;

/** Which way is the player's right, and which way back toward the player from a point, as the room is first seen
 * (from its spawn), level in the room. */
function firstFacing({ sim, from }: { sim: Sim; from: Vec3 }): { toRight: Vec3; toEye: Vec3 } {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  // Right of the facing direction (x, z) is (-z, x).
  const facing: Vec3 = [look[0] - eyeX, 0, look[2] - eyeZ];
  return { toRight: [-facing[2], 0, facing[0]], toEye: [eyeX - from[0], 0, eyeZ - from[2]] };
}

/**
 * Where a lever stands as the player first faces the lighter, from the room's spawn: its index in CORNERS. Its place is
 * taken along and across the lighter's own deck (a lever stands 40 cm up, so a heel of 9 degrees shifts it 6 cm toward
 * the low side), and the right end and the near side are those toward the player's right and toward the player.
 */
function cornerOf({ sim, lever }: { sim: Sim; lever: string }): number {
  const middle = sim.position('lighter'), offset = sub(sim.position(lever), middle);
  const turn = sim.rotation('lighter');
  const along = rotate(turn, [1, 0, 0]), across = rotate(turn, [0, 0, 1]);
  const { toRight, toEye } = firstFacing({ sim, from: middle });
  const right = dot(offset, along) * dot(along, toRight) > 0;
  const near = dot(offset, across) * dot(across, toEye) > 0;
  return (right ? FAR_RIGHT : FAR_LEFT) + (near ? 1 : 0);
}

/** The room as first found, fresh. */
const fresh = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** The lever at a corner (an index in CORNERS) as the room is first found. */
function leverAt({ sim, corner }: { sim: Sim; corner: number }): string {
  const firstFound = fresh({ sim });
  const found = LEVERS.find((lever) => cornerOf({ sim: firstFound, lever }) === corner);
  if (!found) throw new Error(`no lever at corner ${corner}`);
  return found;
}

/** How a lever's corner stands to the corner that sits lowest as the room is first found (the holed compartment's):
 * that corner itself, the other at its end (left or right in the player's view), the other on its side (near or far),
 * or the one diagonally across from it. */
type Relation = 'lowest' | 'same end' | 'same side' | 'diagonal';

/** The lever at a corner so placed to the lowest, as first found. */
function leverFromLowest({ sim, relation }: { sim: Sim; relation: Relation }): string {
  const firstFound = fresh({ sim });
  const lowest = LEVERS.reduce((low, lever) => (firstFound.position(lever)[1] < firstFound.position(low)[1] ? lever : low));
  const lowCorner = cornerOf({ sim: firstFound, lever: lowest });
  // CORNERS counts far and near within right and left, so the other corner at the same end flips the near bit, the
  // other on the same side flips right and left, and the diagonal flips both.
  const corner = { lowest: lowCorner, 'same end': lowCorner ^ 1, 'same side': lowCorner ^ 2, diagonal: lowCorner ^ 3 }[relation];
  return leverAt({ sim, corner });
}

/** How the lighter floats: how far it dips at one end (about its width) and leans to one side (about its length), in
 * degrees, signed; it lies along the room's x. */
function tiltOf({ sim }: { sim: Sim }): { dip: number; lean: number } {
  const up = rotate(sim.rotation('lighter'), [0, 1, 0]);
  const degrees = (sine: number) => (Math.asin(Math.max(-1, Math.min(1, sine))) * 180) / Math.PI;
  return { dip: degrees(up[0]), lean: degrees(up[2]) };
}

// What a handle's click leaves, as a frame shows it: level both ways; as it was; dipping further at its low end and
// level across; leaning further to its low side and level along. As first found it dips about 4 degrees and leans
// about 9; the diagonal corner flooded takes both to nothing, the other corner at the low end the dip to 13 and the
// lean to nothing, the other on the low side the lean to 19 and the dip to nothing, the holed corner's changes neither.
type Outcome = 'level' | 'as it was' | 'dips further' | 'leans further';
function outcomeOf({ before, after }: { before: { dip: number; lean: number }; after: { dip: number; lean: number } }): Outcome | null {
  if (Math.abs(after.dip) < 1.5 && Math.abs(after.lean) < 1.5) return 'level';
  if (Math.abs(after.dip - before.dip) < 1 && Math.abs(after.lean - before.lean) < 1) return 'as it was';
  const furtherDip = Math.abs(after.dip) > Math.abs(before.dip) + 3 && Math.sign(after.dip) === Math.sign(before.dip);
  const furtherLean = Math.abs(after.lean) > Math.abs(before.lean) + 3 && Math.sign(after.lean) === Math.sign(before.lean);
  if (furtherDip && Math.abs(after.lean) < 3) return 'dips further';
  if (furtherLean && Math.abs(after.dip) < 3) return 'leans further';
  return null;
}

/** One click on a lever (either way opens a cock), and the wait while its compartment fills: 7 to 14 s. */
const clickAndWait = ({ lever }: { lever: string }): SolutionStep[] => [{ click: lever, times: 1 }, { wait: 10 }];

/** A "which handle" question's check: click the lever so placed to the lowest corner (one action), and, if the lighter
 * then does what the question asks, that lever's corner as first faced. */
function whichHandle({ relation, outcome }: { relation: Relation; outcome: Outcome }): Check {
  return {
    witness: ({ sim }) => clickAndWait({ lever: leverFromLowest({ sim, relation }) }),
    read: ({ sim }) => {
      if (outcomeOf({ before: tiltOf({ sim: fresh({ sim }) }), after: tiltOf({ sim }) }) !== outcome) return -1;
      return cornerOf({ sim: fresh({ sim }), lever: leverFromLowest({ sim, relation }) });
    },
  };
}

// Where the quay stands from the lighter as the room is first seen, as options.
const SIDES = ['Off its right end', 'Off its left end', 'Off its far side', 'Off its near side'];

export default defineQuiz({
  room: 'holed-lighter',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All level, as the handles' questions point to level. Two by two: where it floats (mid-basin, or against the
      // quay, as loading at a quay would), and the crates in its hold or on the quay (loading or unloading); the words
      // never say where the barge or the crates start, so cargo's usual place picks out two options, not one. A "dry
      // inside" half was tried and dropped: the other questions show the handles let water in, which rules dry out.
      options: [
        'Float the barge level mid-basin, the six crates in its hold',
        'Float the barge level mid-basin, the six crates on the quay',
        'Float the barge level against the quay, the six crates in its hold',
        'Float the barge level against the quay, the six crates on the quay',
      ],
      answer: 0,
      witness: 'The solve: the handle diagonally opposite the holed corner clicked open and the six crates set in the six places painted on the hold\'s floor, the lighter level in its ghost, between its two posts, where it floated from the start. The goal is "Float the lighter level in its berth, with the six crates standing on the floor of its hold." It never moves toward the quay: an iron hoop on each end rides round a post.',
    },
    {
      id: 'quay-side',
      kind: 'perception',
      text: 'As you first see the room, which way from the barge is the stone quay?',
      options: SIDES,
      answer: 0,
      witness: 'The first view, in every version: the raised stone quay, with iron bollards and the crates on it, stands beyond the basin\'s right end, off the barge\'s right end (its bow).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const quay = sim.desc.bodies.find((body) => body.id === 'quay')!;
          const solid = quay.parts.filter((quayPart) => !quayPart.visualOnly);
          const quayMiddle = [0, 1, 2].map((axis) => quay.at[axis] + solid.reduce((sum, quayPart) => sum + quayPart.at[axis], 0) / solid.length) as Vec3;
          const bargeMiddle = sim.position('lighter');
          const { toRight, toEye } = firstFacing({ sim, from: bargeMiddle });
          const offset = sub(quayMiddle, bargeMiddle);
          const rightward = dot(offset, toRight) / Math.hypot(...toRight), nearward = dot(offset, toEye) / Math.hypot(...toEye);
          if (Math.abs(rightward) > 2 * Math.abs(nearward)) return rightward > 0 ? 0 : 1;
          if (Math.abs(nearward) > 2 * Math.abs(rightward)) return nearward > 0 ? 3 : 2;
          return -1;
        },
      },
    },
    {
      id: 'handle-changes-nothing',
      kind: 'hidden',
      text: 'Which of the four blue corner handles on the barge, clicked once, leaves it floating just as it was? Corners as you first face it.',
      options: CORNERS,
      answer: [FAR_RIGHT, NEAR_RIGHT, FAR_LEFT],
      witness: 'Click the handle at the corner that sits lowest, the one a player reaches for first to shut (one action; walk round the basin to reach a far one): nothing moves, as its compartment is holed under the water and stays flooded to the basin\'s level, cock open or shut. That is the far right corner in v0, the near right in v1, the far left in v2; each other handle tilts the lighter 4 degrees or more, as the other handles\' questions show.',
      check: whichHandle({ relation: 'lowest', outcome: 'as it was' }),
    },
    {
      id: 'handle-brings-level',
      kind: 'wiring',
      text: 'Which of the four blue corner handles on the barge, clicked once, brings it level both ways? Corners as you first face it.',
      options: CORNERS,
      answer: [NEAR_LEFT, FAR_LEFT, NEAR_RIGHT],
      witness: 'Click the handle at the corner diagonally across from the low one, the one that sits highest (one action, the first step of the solution): its compartment floods as deep as the holed one and the lighter comes level both ways (9 degrees of lean and 4 of dip to under a tenth). The near left corner in v0, the far left in v1, the near right in v2.',
      check: whichHandle({ relation: 'diagonal', outcome: 'level' }),
    },
    {
      id: 'handle-dips-an-end',
      kind: 'wiring',
      text: 'Which of the four blue corner handles on the barge, clicked once, makes it dip further down at one end? Corners as you first face it.',
      options: CORNERS,
      answer: [NEAR_RIGHT, FAR_RIGHT, NEAR_LEFT],
      witness: 'Click the handle at the other corner of the low end (one action): its compartment floods beside the hole\'s, the lean goes (9 degrees to none) and the dip at that end triples (4 to 13), plain from the front. The near right corner in v0, the far right in v1, the near left in v2.',
      check: whichHandle({ relation: 'same end', outcome: 'dips further' }),
    },
    {
      id: 'handle-leans-a-side',
      kind: 'wiring',
      text: 'Which of the four blue corner handles on the barge, clicked once, makes it lean further over to one side? Corners as you first face it.',
      options: CORNERS,
      answer: [FAR_LEFT, NEAR_LEFT, FAR_RIGHT],
      witness: 'Click the handle at the other corner of the low side (one action): its compartment floods beside the hole\'s, the dip goes (4 degrees to none) and the lean doubles (9 to 19), its high side standing well out of the water. The far left corner in v0, the near left in v1, the far right in v2.',
      check: whichHandle({ relation: 'same side', outcome: 'leans further' }),
    },
  ],
});
