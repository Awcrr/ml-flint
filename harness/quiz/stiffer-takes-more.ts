//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plank on sprung pads' quiz: a plank with nine trays lies across two purple pads, each on a row of coil springs all
// alike, its pale blue outline level 20 cm below, and three iron weights of one, five and six rings wait on a table. The
// crux is that a pad on more springs is stiffer, so a load sinks the plank level only nearer the stiffer pad, and six
// rings so set take it to the outline. The versions share the six springs four and two, one and five, two and four, so
// which pad sinks further under the same weight, and how far the middle-sized weight sinks either end, follow them.

import { Sim } from '../../src/core/sim.ts';
import { solutionOf } from '../../src/core/builder.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/stiffer-takes-more.ts';
import { SEEN, atStart, bin, defineQuiz, goalHolds, play } from '../quiz.ts';

const WEIGHTS = ['weight 1', 'weight 5', 'weight 6'];

/** The trays along the plank, left to right as the player faces it: where each stands across the room (x, metres), as
 * the room builds them, the plank's middle at x = 0. */
const traysOf = ({ desc }: { desc: RoomDesc }): number[] =>
  desc.seats.filter((seat) => /^tray \d+$/.test(seat.name)).map((seat) => seat.at[0]).sort((left, right) => left - right);

/** How many of the iron weights stand seated in the plank's trays. */
const weightsInTrays = ({ sim }: { sim: Sim }): number => {
  const seatedIds = sim.desc.seats.filter((seat) => /^tray \d+$/.test(seat.name)).map((seat) => sim.seated(seat.id));
  return WEIGHTS.filter((weight) => seatedIds.includes(weight)).length;
};

/** A weight taken from the table and set in a tray (two actions): `which` is 'first', 'middle' or 'last' of the trays. */
const setIn = ({ desc, weight, which }: { desc: RoomDesc; weight: string; which: 'first' | 'middle' | 'last' }): SolutionStep[] => {
  const trays = traysOf({ desc });
  const x = which === 'first' ? trays[0] : which === 'last' ? trays[trays.length - 1] : trays[(trays.length - 1) / 2];
  return [{ take: weight }, { put: weight, on: 'plank', offset: [x, 0] }];
};

/** How far a body has gone down (metres) since the room was first found, a fresh room's come to rest as the player's. */
const sunk = ({ sim, body }: { sim: Sim; body: string }): number =>
  atStart({ sim: new Sim(sim.desc) }).position(body)[1] - sim.position(body)[1];

// How far down a part of the plank goes against the outline, 20 cm below it: not visibly (under SEEN), part way (under
// 14 cm), about as far (14 to 30 cm: the outline's 20 and a few centimetres past it, as a frame shows the plank lying
// across the outline), or well past it (a pad down on its stop, 34 cm, 14 past the outline).
const DEPTH = ['It does not visibly sink', 'It sinks part of the way to the outline', 'It sinks about as far as the outline', 'It sinks well past the outline'];
const depthOption = ({ metres }: { metres: number }): number => bin({ value: metres, edges: [SEEN.metres, 0.14, 0.3] });

export default defineQuiz({
  room: 'stiffer-takes-more',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two outcomes by two conditions, as Beam scale's are, so that no option is the plain one among options with
      // something added: every one says how the plank lies in its outline and how many weights are on it.
      options: [
        'Settle the plank level in its outline, one weight left off',
        'Settle the plank level in its outline, every weight on it',
        'Settle the plank tipped, one end in its outline, one weight left off',
        'Settle the plank tipped, one end in its outline, every weight on it',
      ],
      answer: 0,
      witness: 'The first view and the solve: the outline lies level under the plank in every version, and the solve (four actions) sets the middle-sized and the smallest weights in their version\'s trays, the tallest left on the table, bringing the plank down level into it; balloons fall. Every weight on (twelve rings) drives it far past. The goal is "Settle the plank level in its outline."',
      check: {
        witness: ({ sim }) => solutionOf(room, sim.desc.variant),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const onPlank = weightsInTrays({ sim });
          return onPlank === 2 ? 0 : onPlank === 3 ? 1 : -1;
        },
      },
    },
    {
      id: 'tray-count',
      kind: 'perception',
      text: 'How many trays stand in a row along the top of the plank?',
      options: ['Five', 'Seven', 'Nine', 'Eleven'],
      answer: 2,
      witness: 'The first view, in every version: nine small cream trays along the orange plank, one over each pad and seven between.',
      check: { witness: [], read: ({ sim }) => [5, 7, 9, 11].indexOf(traysOf({ desc: sim.desc }).length) },
    },
    {
      id: 'centred-middle-sized-depth',
      kind: 'intervention',
      text: 'If you set the middle-sized iron weight in the middle tray, how far does the middle of the plank sink?',
      options: DEPTH,
      answer: 2,
      witness: 'Take the middle-sized weight and set it in the middle tray (two actions, a first try with the weight the solve starts with): its five rings take the plank\'s middle 19 cm down in v0 and v2 and 22 in v1 (its one-spring pad on its stop), about to the outline\'s middle, the plank tipped across it.',
      check: {
        witness: ({ sim }) => setIn({ desc: sim.desc, weight: 'weight 5', which: 'middle' }),
        read: ({ sim }) => depthOption({ metres: sunk({ sim, body: 'plank' }) }),
      },
    },
    {
      id: 'middle-sized-right-tray',
      kind: 'intervention',
      text: 'If you set the middle-sized iron weight in the rightmost tray, how far does the plank sink under it?',
      options: DEPTH,
      answer: [3, 2, 2],
      witness: 'Take the middle-sized weight and set it in the rightmost tray, the one nearest the table, over the right pad (two actions; v1\'s solve starts so): one ring sinks one spring 20 cm, so five rings take the right pad down onto its stop at 34 cm on its two springs in v0, well past the outline, and 20 cm on five in v1 and 25.5 on four in v2, about to it.',
      check: {
        witness: ({ sim }) => setIn({ desc: sim.desc, weight: 'weight 5', which: 'last' }),
        // The rightmost tray stands over the right pad, so the pad's drop is the tray's.
        read: ({ sim }) => depthOption({ metres: sunk({ sim, body: 'right pad' }) }),
      },
    },
    {
      id: 'middle-sized-left-tray',
      kind: 'intervention',
      text: 'If you set the middle-sized iron weight in the leftmost tray, how far does the plank sink under it?',
      options: DEPTH,
      answer: [2, 3, 3],
      witness: 'Take the middle-sized weight and set it in the leftmost tray, the one furthest from the table, over the left pad (two actions): one ring sinks one spring 20 cm, so five rings take the left pad down 25.4 cm on its four springs in v0, about to the outline, and onto its stop at 34 cm on one spring in v1 and two in v2, well past it.',
      check: {
        witness: ({ sim }) => setIn({ desc: sim.desc, weight: 'weight 5', which: 'first' }),
        // The leftmost tray stands over the left pad, so the pad's drop is the tray's.
        read: ({ sim }) => depthOption({ metres: sunk({ sim, body: 'left pad' }) }),
      },
    },
    {
      id: 'softer-pad',
      kind: 'hidden',
      text: 'Which of the two purple pads sinks further when the same weight is set over it?',
      // The pads named by the table the weights stand on, at the right in every first view, not by left and right,
      // which the questions on the end trays name.
      options: ['The pad further from the table', 'The pad nearer the table', 'Both sink the same', 'Neither visibly sinks'],
      answer: [1, 0, 0],
      witness: 'The smallest weight set in the leftmost tray, over the left pad, then taken and set in the rightmost, over the right pad (four actions): the pad on fewer springs sinks further, the right, nearer the table, in v0 (10 cm against the left\'s 5), the left, further from it, in v1 (20 against 4) and v2 (10 against 5). The tallest in the middle tray shows it too, the plank tipping toward that pad.',
      check: {
        witness: ({ sim }) => setIn({ desc: sim.desc, weight: 'weight 1', which: 'first' }),
        read: ({ sim }) => {
          const left = sunk({ sim, body: 'left pad' });
          play({ sim, steps: setIn({ desc: sim.desc, weight: 'weight 1', which: 'last' }) });
          const right = sunk({ sim, body: 'right pad' });
          if (Math.max(left, right) < SEEN.metres) return 3;
          if (left > 1.4 * right) return 0;
          if (right > 1.4 * left) return 1;
          return Math.max(left, right) < 1.2 * Math.min(left, right) ? 2 : -1;
        },
      },
    },
  ],
});
