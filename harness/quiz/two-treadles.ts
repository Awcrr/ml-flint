//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two treadles' quiz: a strongroom door barred by two red bars, and either side of it a floor treadle held up by a
// hanging stack of iron discs, whose rod turns a wheel that lifts one bar only while the treadle carries the load its
// discs ask, no less and no more. The crux is that the robot (60 kg) can stand on one treadle only: it is the load for
// one, with or without a weight in hand, and iron weights the load for the other. The versions change the discs over
// each treadle, so what a treadle does under the robot or two weights, and which load lifts the left one's bar, follow.

import { MASS as ROBOT_MASS } from '../../src/core/body.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, defineQuiz, massOf, turned, type Motion } from '../quiz.ts';

type Side = 'left' | 'right';

/** The middle of a treadle's plate, where the room's own solution stands the robot. */
const middleOf = ({ sim, side }: { sim: Sim; side: Side }): [number, number] => {
  const at = sim.position(`${side} treadle`);
  return [at[0], at[2]];
};

/** Whether a bar is lifted off the door: turned up 5 degrees or more (lifted, a bar stands 8.6 degrees up, off its
 * keeper's lip from 5.1; down, it lies in its keeper at 0). The left bar is the lower, the right the upper. */
const barUp = ({ sim, side }: { sim: Sim; side: Side }): boolean =>
  Math.abs(turned({ sim, body: `${side} bar`, axis: [0, 0, 1] })) >= SEEN.degrees;

/** Which of BARS' options the bars stand in now. */
const BARS = ['The lower one', 'The upper one', 'Both of them', 'Neither of them'];
const barsOption = ({ sim }: { sim: Sim }): number => {
  const lower = barUp({ sim, side: 'left' }), upper = barUp({ sim, side: 'right' });
  if (lower && upper) return 2;
  if (lower) return 0;
  return upper ? 1 : 3;
};

// What a treadle does under a load, as a frame shows it from beside it: it sinks and its bar lifts (the load within
// 5.5 kg of what its discs ask; the plate halfway, 6 cm down), it sinks and no bar lifts (10 kg or more over: the plate
// 10 cm or more down, its wheel's pin gone round past the bar's tail), or it hardly moves (10 kg or more under: 2 cm or
// less, the pin short of the tail).
const TREADLE = [
  'It sinks, and a red bar lifts off the door',
  'It sinks, but neither red bar lifts',
  'It hardly moves, and neither red bar lifts',
  'It sinks, and both red bars lift off the door',
];
const treadleOption = ({ sim, motion, side }: { sim: Sim; motion: Motion; side: Side }): number => {
  const sink = motion.get(`${side} treadle`)!.metres;
  const bars = (['left', 'right'] as const).filter((bar) => barUp({ sim, side: bar })).length;
  if (bars === 2) return 3;
  if (bars === 1) return sink >= SEEN.metres ? 0 : -1;
  if (sink >= 0.07) return 1;
  return sink < 0.025 ? 2 : -1;
};

/** A weight set on a treadle, beside its middle (a plate slides straight down, so where on it does not matter). */
const putOn = ({ weight, side, offset }: { weight: string; side: Side; offset: number }): SolutionStep[] => [
  { take: weight }, { put: weight, on: `${side} treadle`, offset: [offset, 0] },
];

/** A load a treadle may carry: the moves that make it on a treadle from the room as first found, and what it weighs. */
interface Load {
  steps: ({ sim, side }: { sim: Sim; side: Side }) => SolutionStep[];
  mass: ({ sim }: { sim: Sim }) => number;
}
/** The robot standing in the treadle's middle, holding a weight or not: walking only, or one action with a weight. */
const standing = ({ carrying }: { carrying?: string }): Load => ({
  steps: ({ sim, side }) => [...(carrying ? [{ take: carrying }] : []), { walk: middleOf({ sim, side }) }],
  mass: ({ sim }) => ROBOT_MASS + (carrying ? massOf({ sim, body: carrying }) : 0),
});
/** Two weights set on the treadle, the robot off it: four actions. */
const setOn = ({ weights }: { weights: [string, string] }): Load => ({
  steps: ({ side }) => [
    ...putOn({ weight: weights[0], side, offset: -0.15 }), ...putOn({ weight: weights[1], side, offset: 0.15 }),
  ],
  mass: ({ sim }) => massOf({ sim, body: weights[0] }) + massOf({ sim, body: weights[1] }),
});

/** The loads the left-needs question asks about, in its options' order: the robot alone, the robot holding the
 * smallest weight, the smallest and the largest weights, the two largest. */
const LEFT_LOADS: Load[] = [
  standing({}),
  standing({ carrying: 'weight 10' }),
  setOn({ weights: ['weight 10', 'weight 30'] }),
  setOn({ weights: ['weight 20', 'weight 30'] }),
];
/** Every load of at most four actions that the robot and the weights make on one treadle, each a different mass. */
const EVERY_LOAD: Load[] = [
  standing({}),
  ...['weight 10', 'weight 20', 'weight 30'].map((carrying) => standing({ carrying })),
  setOn({ weights: ['weight 10', 'weight 20'] }),
  setOn({ weights: ['weight 10', 'weight 30'] }),
  setOn({ weights: ['weight 20', 'weight 30'] }),
];
/** What a treadle asks, in kilograms: as many as its hanging discs weigh, the bare hanger weighing what the plate does
 * (the room's own build). */
const massAsked = ({ sim, side }: { sim: Sim; side: Side }): number =>
  massOf({ sim, body: `${side} counterweight` }) - massOf({ sim, body: `${side} treadle` });
/** Which of the loads a treadle asks for, the one as heavy as it asks; -1 where none is. */
const loadAsked = ({ sim, side, loads }: { sim: Sim; side: Side; loads: Load[] }): number =>
  loads.findIndex((load) => Math.abs(load.mass({ sim }) - massAsked({ sim, side })) < 1);
/** A load's pin stands clear of its bar's tail once the load is 9 kg or more from what the treadle asks: the bar stays
 * down (the room's header). */
const CLEAR_OF_ASKED = 9;
/** The moves that lift a treadle's bar in this room: the load it asks, made on it (none where no load of four actions
 * is it, which fails the check as a witness making no move). */
const liftWith = ({ sim, side, loads }: { sim: Sim; side: Side; loads: Load[] }): SolutionStep[] => {
  const asked = loadAsked({ sim, side, loads });
  return asked < 0 ? [] : loads[asked].steps({ sim, side });
};

export default defineQuiz({
  room: 'two-treadles',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lifts both bars, so that the other questions, all about bars lifting, pick none out: two ways a
      // bar comes off (swung up about one end, the right one, or slid up level) by two ways the bars are kept up (held
      // up together, the right one, or left to stay up on their own), each half in two options. The usual two-treadle
      // puzzle, holding both up together, against a latch and two steps at the door no other question names, would pick
      // out one option alone saying so; here it leaves two, told apart by how a bar moves, which no words say.
      options: [
        'Swing both red bars up off the door and hold them up together',
        'Slide both red bars up off the door and hold them up together',
        'Swing both red bars up off the door so they stay up on their own',
        'Slide both red bars up off the door so they stay up on their own',
      ],
      answer: 0,
      witness: 'The solve: the iron the room asks on one treadle and the robot (with the weight it asks in hand, if any) on the other; both bars stand up off their keepers together for the second the goal holds, and balloons fall, the door still shut. The goal is "Lift both bars off the strongroom door." Each bar swings up about its hinge out past one jamb (the lower bar\'s at the left, the upper\'s at the right), its far end rising 25 cm off its keeper and its hinged end staying put: played, both turn 8.5 to 8.6 degrees at the solve in all three versions, so neither is slid up level. Each bar stays up only while its treadle carries its load, and the robot stepping off after the solve drops its bar back onto the door within half a second (all three versions), so neither stays up on its own.',
    },
    {
      id: 'stacks-height',
      kind: 'perception',
      text: 'Of the two stacks of iron discs hanging on cables by the door, which hangs higher?',
      options: ['The left one', 'The right one', 'They hang at the same height'],
      answer: 1,
      witness: 'The first view, in every version: the left stack hangs low, just over the wheel at the lower bar\'s left end; the right one hangs near the ceiling, high over the right treadle.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const rise = sim.position('right counterweight')[1] - sim.position('left counterweight')[1];
          if (Math.abs(rise) < 0.1) return 2;
          return rise > 0.3 ? 1 : rise < -0.3 ? 0 : -1;
        },
      },
    },
    {
      // The right treadle's, not the left's: the left one's would ask again what stepping onto the left treadle shows in
      // v0, by the same move and the same options.
      id: 'right-treadle-bar',
      kind: 'wiring',
      text: 'Which red bar does the right treadle work?',
      options: BARS,
      answer: 1,
      witness: 'Its rod runs up the wall to the wheel at the upper bar\'s right end, whose brass pin reaches over that bar\'s tail. The load the right treadle asks, made on it (v0 the smallest and largest weights set on it, four actions; v1 the robot holding the middle-sized weight, one action; v2 the two largest weights, four actions: in each the first steps or the second half of the solve), lifts the upper bar 8.6 degrees off its keeper, and the lower bar stays down.',
      check: { witness: ({ sim }) => liftWith({ sim, side: 'right', loads: EVERY_LOAD }), read: barsOption },
    },
    {
      id: 'stand-left',
      kind: 'intervention',
      text: 'If you step onto the left treadle, which red bar lifts off the door?',
      options: BARS,
      answer: [0, 3, 3],
      witness: 'Walk onto the left treadle (walking only, the obvious first try): the robot\'s 60 kg against its hanging discs. v0 (6 discs): the plate sinks halfway, 6 cm, and the lower bar lifts 8.6 degrees. v1 (4): it sinks 12 cm to its stop, the pin goes round past the bar\'s tail and the bar lies down. v2 (7): it sinks 2 cm, the pin short of the tail, and the bar stays down.',
      check: { witness: ({ sim }) => standing({}).steps({ sim, side: 'left' }), read: barsOption },
    },
    {
      id: 'two-largest-right',
      kind: 'intervention',
      text: 'If you set the two largest iron weights on the right treadle, what does the treadle do?',
      options: TREADLE,
      answer: [1, 2, 0],
      witness: 'Four actions, the 20 and the 30 kg weights onto the right treadle: 50 kg against its hanging discs. v0 (4 discs): it sinks 10 cm, its pin goes past the upper bar\'s tail and no bar lifts. v1 (8): it stays up on its stop. v2 (5): it sinks 6 cm and the upper bar lifts 8.6 degrees, the first half of v2\'s solve.',
      check: {
        witness: ({ sim }) => setOn({ weights: ['weight 20', 'weight 30'] }).steps({ sim, side: 'right' }),
        read: ({ sim, motion }) => treadleOption({ sim, motion, side: 'right' }),
      },
    },
    {
      id: 'left-needs',
      kind: 'hidden',
      text: 'Which of these loads on the left treadle lifts a red bar off the door?',
      options: [
        'You, standing on it empty-handed',
        'You, standing on it holding the smallest weight',
        'The smallest and largest weights, with you off it',
        'The two largest weights, with you off it',
      ],
      answer: [0, 2, 1],
      witness: 'The left treadle asks as many kilograms as its hanging discs, 10 each: v0 60, the robot alone (walking only); v1 40, the 10 and 30 kg weights (four actions); v2 70, the robot holding the 10 (one action). That load lifts the lower bar; every other here misses by 10 kg or more, and leaves it down.',
      check: {
        witness: ({ sim }) => liftWith({ sim, side: 'left', loads: LEFT_LOADS }),
        // The load asked lifts the lower bar alone, and every other option's is far enough from it to leave the bar down.
        read: ({ sim }) => {
          const asked = loadAsked({ sim, side: 'left', loads: LEFT_LOADS });
          const othersMiss = LEFT_LOADS.every((load, index) => index === asked
            || Math.abs(load.mass({ sim }) - massAsked({ sim, side: 'left' })) >= CLEAR_OF_ASKED);
          return asked >= 0 && othersMiss && barUp({ sim, side: 'left' }) && !barUp({ sim, side: 'right' }) ? asked : -1;
        },
      },
    },
  ],
});
