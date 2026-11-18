//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Guyed mast's quiz: a timber mast on a gimbal, a lantern at its head, held by a forked wooden prop and by five ropes
// to five loose iron sleds, four on a cross and one on a diagonal; three red chocks on a bench. A chock in the socket
// by a sled pulls its rope tight, so one chocked rope pulls the mast over toward its sled, and only the diagonal sled's
// and the two arms' across from it hold the mast. The versions turn the diagonal sled to another quarter, so where the
// mast falls with it, or with the sled beside it nearer the player, chocked follows them.

import { rotate, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz } from '../quiz.ts';

/** A bearing round the mast's foot, in degrees from +x (the player's right) towards +z (towards the player), as the
 * room's file measures them. */
const bearingOf = ({ sim, at }: { sim: Sim; at: Vec3 }): number => {
  const foot = sim.position('gimbal ring');
  return ((Math.atan2(at[2] - foot[2], at[0] - foot[0]) * 180) / Math.PI + 360) % 360;
};

/** The sleds (the grey blocks the ropes are tied to), each with its socket and its bearing from the mast. */
const sledsOf = ({ sim }: { sim: Sim }): { sled: string; socket: string; bearing: number }[] =>
  sim.desc.bodies.filter((body) => /^sled \d+$/.test(body.id)).map((body) => ({
    sled: body.id,
    socket: `socket ${body.id.slice('sled '.length)}`,
    bearing: bearingOf({ sim, at: sim.position(body.id) }),
  }));

/** How far a bearing lies from the nearest arm of the cross (0, 90, 180, 270 degrees). */
const offCross = ({ bearing }: { bearing: number }): number => Math.min(bearing % 90, 90 - (bearing % 90));

/** The sled on the diagonal slab: the one that stands between two arms of the cross. */
const diagonalSled = ({ sim }: { sim: Sim }) => {
  const found = sledsOf({ sim }).filter(({ bearing }) => offCross({ bearing }) > 30);
  if (found.length !== 1) throw new Error(`${found.length} sleds off the cross`);
  return found[0];
};

/** Where the bench stands, as the chocks lying on it show it (the bench is no body of its own). */
const benchAt = ({ sim }: { sim: Sim }): Vec3 => {
  const chocks = ['chock 1', 'chock 2', 'chock 3'].map((chock) => sim.position(chock));
  return [0, 1, 2].map((axis) => chocks.reduce((sum, at) => sum + at[axis], 0) / chocks.length) as Vec3;
};

/** The sled nearest the bench, where the chocks lie. */
const sledNearestBench = ({ sim }: { sim: Sim }) => {
  const bench = benchAt({ sim });
  const distance = ({ sled }: { sled: string }) => Math.hypot(sim.position(sled)[0] - bench[0], sim.position(sled)[2] - bench[2]);
  return sledsOf({ sim }).reduce((best, next) => (distance(next) < distance(best) ? next : best));
};

/** Of the two sleds either side of the diagonal one (45 degrees round from it each way), the one nearer where the
 * player starts: the near arm in v0 and v1, the left-hand arm in v2. */
const sledBesideDiagonalNearYou = ({ sim }: { sim: Sim }) => {
  const diagonal = diagonalSled({ sim });
  const apart = ({ bearing }: { bearing: number }) => Math.abs(((bearing - diagonal.bearing + 540) % 360) - 180);
  const beside = sledsOf({ sim }).filter((sled) => Math.abs(apart(sled) - 45) < 15);
  if (beside.length !== 2) throw new Error(`${beside.length} sleds either side of the diagonal one`);
  const [startX, startZ] = sim.desc.spawn.at;
  const distance = ({ sled }: { sled: string }) => Math.hypot(sim.position(sled)[0] - startX, sim.position(sled)[2] - startZ);
  return beside.reduce((best, next) => (distance(next) < distance(best) ? next : best));
};

/** A chock from the bench set in a sled's socket, taken as it lies (the socket rights it), then the crutch taken away:
 * three actions. */
const chockThenCrutch = ({ sim, socket }: { sim: Sim; socket: string }): SolutionStep[] => [
  { take: 'chock 1' },
  { put: 'chock 1', at: sim.desc.seats.find((seat) => seat.name === socket)!.at },
  { take: 'crutch' },
];

// Which way the mast goes, as the player first faces the room (looking along -z, +x on the right): fallen 15 degrees
// or more into a quarter, at least 10 degrees clear of its edges, or still upright within 5 degrees.
const MAST = [
  'It falls to the right and away from you',
  'It falls to the left and away from you',
  'It falls to the left and toward you',
  'It falls to the right and toward you',
  'It stays standing upright',
];
const mastOption = ({ sim }: { sim: Sim }): number => {
  const up = rotate(sim.rotation('mast'), [0, 1, 0]);
  const tilt = (Math.acos(Math.min(1, up[1])) * 180) / Math.PI;
  if (tilt < 5) return 4;
  if (tilt < 15) return -1;
  const bearing = ((Math.atan2(up[2], up[0]) * 180) / Math.PI + 360) % 360;
  if (offCross({ bearing }) < 10) return -1;
  const right = up[0] > 0, toward = up[2] > 0;
  if (right) return toward ? 3 : 0;
  return toward ? 2 : 1;
};

export default defineQuiz({
  room: 'three-stays',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option stands the mast on three ropes, since "three" against "all five" would be picked for the textbook
      // three guys of a mast (and the room's id); they differ only in where the prop goes, which the first view shows.
      options: [
        'Leave the mast upright on three ropes, the prop by the right wall',
        'Leave the mast upright on three ropes, the prop by the left wall',
        'Leave the mast upright on three ropes, the prop by the far wall',
        'Leave the mast upright on three ropes, the prop by the wall behind you',
      ],
      answer: 0,
      witness: 'The first view and the solve: the prop\'s orange outline stands in the iron stand by the right wall, the mast\'s stands where the mast does, three red chocks lie on the bench, and balloons fall when the three chocks are in sockets, the mast upright and the prop in its stand. The goal is "Leave the mast standing upright in its outline, held by three of its stays. The crutch that props it goes in its rack."',
    },
    {
      id: 'bench-side',
      kind: 'perception',
      text: 'Where is the bench with the red wedges, as you first face the mast?',
      options: ['By the left wall', 'By the right wall', 'By the far wall', 'By the wall behind you'],
      answer: 0,
      witness: 'The first view, in every version: the wooden bench with three red chocks on it stands at the left, by the left wall.',
      // The bench is no body of its own: the chocks lying on it stand for it. The player faces -z, so right is +x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const [x, , z] = benchAt({ sim });
          if (Math.abs(x) > Math.abs(z)) return x < 0 ? 0 : 1;
          return z < 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'prop-away',
      kind: 'intervention',
      text: 'If you lift the wooden prop away from the mast, what does the mast do?',
      options: MAST,
      answer: 0,
      witness: 'Take the crutch (one action): with no chock in, every rope is slack and every sled loose, so the mast falls the way its lantern leans, 40 to 46 degrees over toward the right and away (bearings 293 to 328 degrees), dragging in the near and left sleds, and the diagonal one part or all of the way.',
      check: { witness: [{ take: 'crutch' }], read: mastOption },
    },
    {
      id: 'wedge-by-bench',
      kind: 'hidden',
      text: 'If you set a red wedge in the slot by the grey block nearest the bench, then lift the prop away, what does the mast do?',
      options: MAST,
      answer: 1,
      witness: 'A chock into the socket of the sled on the left, nearest the bench, then the crutch taken (three actions): the chock pulls that rope tight, and the rope pulls the mast over toward its sled, past upright against the lantern\'s lean, to the left and away (40 to 63 degrees over, bearings 202 to 225, in every version). A chocked rope only pulls.',
      check: { witness: ({ sim }) => chockThenCrutch({ sim, socket: sledNearestBench({ sim }).socket }), read: mastOption },
    },
    {
      id: 'wedge-diagonal',
      kind: 'intervention',
      text: 'If you set a red wedge in the slot by the grey block on the diagonal slab, then lift the prop away, what does the mast do?',
      options: MAST,
      answer: [3, 2, 1],
      witness: 'A chock into the diagonal sled\'s socket, the solution\'s first move, then the crutch taken (three actions): its rope pulls the mast over toward that sled, 63 degrees, which stands near and to the right in v0, near and to the left in v1, far and to the left in v2.',
      check: { witness: ({ sim }) => chockThenCrutch({ sim, socket: diagonalSled({ sim }).socket }), read: mastOption },
    },
    {
      // Not which sleds the diagonal sled's chock drags in (the two across from where the mast falls, so school physics
      // gives it from wedge-diagonal's answer), nor the arm across from the bench, whose chock throws the mast the
      // lantern's way in v0 and v2, so that prop-away's answer gives it ("one rope cannot stop the lean").
      // Every arm of the cross chocked alone falls the same in every version but that one, so the sled is named by the
      // diagonal one's place; chocked, it throws the mast out of the lantern's quarter in every version.
      id: 'wedge-beside-diagonal',
      kind: 'intervention',
      text: 'If you set a red wedge in the slot by whichever grey block next to the diagonal slab is nearer you, then lift the prop away, what does the mast do?',
      options: MAST,
      answer: [3, 3, 1],
      witness: 'A chock into the socket of the sled beside the diagonal one and nearer the player, then the crutch taken (three actions): its rope pulls the mast over toward that sled, against the lantern\'s lean. In v0 and v1 that is the near arm, in front of the player, and the mast goes over to the right and toward the player (63 degrees, bearing 45); in v2 it is the left-hand arm, by the bench, and the mast goes over to the left and away (63 degrees, bearing 225). Every reading is 45 degrees clear of a quarter\'s edge.',
      check: { witness: ({ sim }) => chockThenCrutch({ sim, socket: sledBesideDiagonalNearYou({ sim }).socket }), read: mastOption },
    },
  ],
});
