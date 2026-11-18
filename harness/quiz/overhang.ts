//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Spring scales' quiz: a plank pinned to the left scale's pan, resting on the right one's and running on beyond it, four
// sockets along it, and three iron weights on a table. The crux is that where a weight sits decides how it divides
// between the scales: between them it sinks both pans, over the right one that pan alone, and in the rightmost socket it
// sinks the right pan and pulls the left one up. The versions change only how high the left outline stands (one unit,
// two thirds, a third), so where a weight in the rightmost socket leaves the left pan against it follows the version.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/overhang.ts';
import { atStart, defineQuiz, goalHolds, visiblyMoved } from '../quiz.ts';

/** The weights, smallest first, as the room names them: one size a unit, the largest three. */
const SMALLEST = 'weight 1', MIDDLE = 'weight 2', LARGEST = 'weight 3';
const WEIGHTS = [SMALLEST, MIDDLE, LARGEST];

/** A socket along the plank, by its number from the left pan (1) to the plank's right end (4). */
const socketSeat = ({ sim, socket }: { sim: Sim; socket: number }) => {
  const seat = sim.desc.seats.find((candidate) => candidate.name === `socket ${socket}`);
  if (!seat) throw new Error(`no socket ${socket}`);
  return seat;
};

/** A weight taken from the table and set in a socket: two actions, put on the plank over the socket, as the room's
 * solution sets them. */
const setIn = ({ sim, weight, socket }: { sim: Sim; weight: string; socket: number }): SolutionStep[] => [
  { take: weight },
  { put: weight, on: 'plank', offset: [socketSeat({ sim, socket }).at[0] - sim.position('plank')[0], 0] },
];

/** Which socket a weight stands in now, by its number, or null where it is in none: as the room seats it, the socket
 * moving with the plank however far it tips. */
const socketHolding = ({ sim, weight }: { sim: Sim; weight: string }): number | null =>
  [1, 2, 3, 4].find((socket) => sim.seated(socketSeat({ sim, socket }).id) === weight) ?? null;

/** A pan's height as first found, on a fresh room come to rest. */
const startHeight = ({ desc, pan }: { desc: RoomDesc; pan: string }): number => atStart({ sim: new Sim(desc) }).position(pan)[1];

// Where a pan comes to rest against its green outline: in it as the goal judges it (within the outline's vertical
// tolerance, 1.2 cm, which the ghost is drawn proud by), or 2 cm or more above or below it. The nearest a single weight
// leaves a pan short of or past its outline is 2.6 cm, so no outcome falls between.
const AGAINST_OUTLINE = ['Lower than its outline', 'In its outline', 'Higher than its outline'];
const againstOutline = ({ sim, pan }: { sim: Sim; pan: string }): number => {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === pan);
  if (!outline) throw new Error(`no outline for ${pan}`);
  const above = sim.position(pan)[1] - outline.at[1];
  if (Math.abs(above) <= outline.vertical) return 1;
  if (above >= 0.02) return 2;
  return above <= -0.02 ? 0 : -1;
};

// What the two pans do when a weight is set in a socket: which of them sinks, and where both do, which further.
const PANS = ['Both sink, the left one further', 'Both sink, the right one further', 'Only the left one sinks', 'Only the right one sinks'];
const pansOption = ({ sim }: { sim: Sim }): number => {
  const leftDrop = startHeight({ desc: sim.desc, pan: 'left pan' }) - sim.position('left pan')[1];
  const rightDrop = startHeight({ desc: sim.desc, pan: 'right pan' }) - sim.position('right pan')[1];
  const leftSinks = leftDrop >= 0.03, rightSinks = rightDrop >= 0.03;
  const leftStill = Math.abs(leftDrop) < 0.01, rightStill = Math.abs(rightDrop) < 0.01;
  if (leftSinks && rightSinks) {
    if (leftDrop >= 1.4 * rightDrop) return 0;
    return rightDrop >= 1.4 * leftDrop ? 1 : -1;
  }
  if (leftSinks && rightStill) return 2;
  return rightSinks && leftStill ? 3 : -1;
};

export default defineQuiz({
  room: 'overhang',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All three bring both pans into their outlines at once, and none says which way, so that neither the usual goal
      // (both at once) nor working out that a weight past the right scale lifts the left pan picks one out (the two
      // together give "left pan up ..., both at once"); they differ in how many weights it takes, each a
      // puzzle's habit: every piece used, one a decoy, or a single weight doing both.
      options: [
        'Get both pans into their outlines at once, one weight left over',
        'Get both pans into their outlines at once, no weight left over',
        'Get both pans into their outlines at once, two weights left over',
      ],
      answer: 0,
      witness: 'The solve (the room\'s own solution, four actions): with a weight in the rightmost socket and another over the right scale or between, the left pan comes up into its outline and the right one down into its own, one weight left on the table, and the room is solved. No loading with all three weights solves it in any version, and no single weight brings the right pan to its outline (the largest in the rightmost socket sinks it 32 cm, of 40 to 45). The goal is "Raise the left scale pan to its outline and sink the right pan to its outline, both at once."',
      check: {
        witness: ({ sim }) => solutionOf(room, sim.desc.variant),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          // The goal holds, so each pan is in its outline; the option is how many weights stand in the sockets.
          const used = WEIGHTS.filter((weight) => socketHolding({ sim, weight }) !== null).length;
          return used === 2 ? 0 : used === 3 ? 1 : used === 1 ? 2 : -1;
        },
      },
    },
    {
      id: 'weights-where',
      kind: 'perception',
      text: 'Where do the iron weights stand when you first see the room?',
      options: [
        'On a table to the right of the scales',
        'On a table to the left of the scales',
        'On the floor between the two scales',
        'On a shelf on the wall behind the scales',
      ],
      answer: 0,
      witness: 'The first view, in every version: three dark iron weights of three heights on a pale table at the right, beyond the right scale.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const left = sim.position('left pan')[0], right = sim.position('right pan')[0];
          const places = WEIGHTS.map((weight) => sim.position(weight));
          if (places.every((at) => at[1] < 0.15 && at[0] > left && at[0] < right)) return 2;
          if (places.every((at) => at[1] > 0.4 && at[0] > right + 0.3)) return 0;
          if (places.every((at) => at[1] > 0.4 && at[0] < left - 0.3)) return 1;
          return -1;
        },
      },
    },
    {
      id: 'largest-at-end-left',
      kind: 'intervention',
      text: 'If you set the largest weight in the rightmost socket on the plank, where does the left pan come to rest?',
      options: AGAINST_OUTLINE,
      answer: [1, 2, 2],
      witness: 'Take the largest weight and set it in the rightmost socket, at the end of the plank\'s overhang past the right scale (two actions; v0\'s and v2\'s first, v1\'s trap): the left pan is pulled up 8 cm, the plank pinned to it, into its outline in v0 (one unit up) and past it in v1 (2.9 cm) and v2 (5.5 cm), whose outlines stand two thirds and a third of a unit up.',
      check: { witness: ({ sim }) => setIn({ sim, weight: LARGEST, socket: 4 }), read: ({ sim }) => againstOutline({ sim, pan: 'left pan' }) },
    },
    {
      id: 'middle-at-end-left',
      kind: 'intervention',
      text: 'If you set the middle-sized weight in the rightmost socket on the plank, where does the left pan come to rest?',
      options: AGAINST_OUTLINE,
      answer: [0, 1, 2],
      witness: 'Take the middle weight and set it in the rightmost socket (two actions, v1\'s first): the left pan rises 5.3 cm, short of its outline by 2.7 cm in v0, into it in v1, past it by 2.6 cm in v2.',
      check: { witness: ({ sim }) => setIn({ sim, weight: MIDDLE, socket: 4 }), read: ({ sim }) => againstOutline({ sim, pan: 'left pan' }) },
    },
    {
      id: 'largest-at-end-right',
      kind: 'intervention',
      text: 'If you set the largest weight in the rightmost socket on the plank, where does the right pan come to rest?',
      options: AGAINST_OUTLINE,
      answer: 2,
      witness: 'The largest weight in the rightmost socket, as for the left pan (two actions): the right pan sinks 32 cm, four units, but its outline stands five or more units down (40 to 45 cm), so it stops 8 to 13 cm above it in every version; a second weight is needed.',
      check: { witness: ({ sim }) => setIn({ sim, weight: LARGEST, socket: 4 }), read: ({ sim }) => againstOutline({ sim, pan: 'right pan' }) },
    },
    {
      id: 'largest-second-from-right',
      kind: 'hidden',
      // Asked of the one socket, not as which socket moves one pan alone, a premise that points to a socket over a
      // support. Its options are those of largest-second-from-left, so that a load between the scales,
      // sinking both and the nearer further, is as plausible here as one over the right scale alone.
      text: 'If you set the largest weight in the second socket from the right on the plank, what do the two pans do?',
      options: PANS,
      answer: 3,
      witness: 'Take the largest weight and set it in the second socket from the right, straight over the right scale\'s anvil (two actions): the right pan sinks 24 cm and the left one does not move, the weight loading the right scale alone, where in the second socket from the left it sinks both (largest-second-from-left).',
      check: {
        witness: ({ sim }) => setIn({ sim, weight: LARGEST, socket: 3 }),
        read: ({ sim, motion }) => {
          const moved = ['left pan', 'right pan'].filter((pan) => visiblyMoved({ motion, body: pan }));
          return socketHolding({ sim, weight: LARGEST }) === 3 && moved.length === 1 ? pansOption({ sim }) : -1;
        },
      },
    },
    {
      id: 'largest-second-from-left',
      kind: 'intervention',
      text: 'If you set the largest weight in the second socket from the left on the plank, what do the two pans do?',
      options: PANS,
      answer: 1,
      witness: 'Take the largest weight and set it in the second socket from the left, two thirds of the way to the right scale (two actions): both pans sink, the left 8 cm and the right 16 cm, the plank tipping down to the right.',
      check: { witness: ({ sim }) => setIn({ sim, weight: LARGEST, socket: 2 }), read: pansOption },
    },
  ],
});
