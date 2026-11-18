//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scale and shelf's quiz: an equal-armed beam scale held level by a red catch round one arm, a ball on a ring in the
// other pan, a basket on a shelf high over the scale's middle, and three iron weights on a table. The crux is that the
// beam can throw: pulled empty, the catch lets the empty side (a little the heavier) sink, and the ball rides up to the
// top of its pan's swing, short of the basket; a heavy weight held on the empty pan and then let go flings it in. The
// versions mirror the scale, so which pan a click on the catch lets down follows the version; the rest is the same.

import { length, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, goalHolds, turned } from '../quiz.ts';

/** The pan the ball sits in as the room is first found, and the other, empty one: whichever is nearer the ball. */
function pansAsFound({ sim }: { sim: Sim }): { ballPan: string; emptyPan: string } {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const ballAt = fresh.position('ball');
  const distanceTo = ({ pan }: { pan: string }): number => length(sub(fresh.position(pan), ballAt));
  return distanceTo({ pan: 'left pan' }) < distanceTo({ pan: 'right pan' })
    ? { ballPan: 'left pan', emptyPan: 'right pan' }
    : { ballPan: 'right pan', emptyPan: 'left pan' };
}

/** The catch clicked once, slid out off the bar, and time for the beam to come down (it creeps there, in about 3 s). */
const CLICK_CATCH: SolutionStep[] = [{ click: 'arrest', times: 1 }, { wait: 3 }];

/** A weight taken from the table and set on the empty pan, then the catch clicked: three actions. */
const loadThenClick = ({ sim, weight }: { sim: Sim; weight: string }): SolutionStep[] => [
  { take: weight }, { put: weight, on: pansAsFound({ sim }).emptyPan }, ...CLICK_CATCH,
];

// Where the ball ends after the catch is clicked, as a frame shows it: still in its pan, raised (by 0.7 m, to the top of
// the pan's swing) or lowered, or where it was with the beam level; or out of its pan, on the floor or in the other pan.
// No option says the basket or that the ball is thrown: either would tell a blind reader the goal and the room's insight,
// and the basket is only the solve's (the largest weight), which no question here asks. A small weight's toss lands the
// ball on the bar, which it rolls down, off onto the base and off that to the floor, never into the other pan.
const BALL = [
  'It rides up with its pan and stays in it',
  'It rides down with its pan and stays in it',
  'It leaves its pan and ends up on the floor',
  'It leaves its pan and ends up in the other pan',
  'It stays put, and the beam stays level',
];
const ballOption = ({ sim }: { sim: Sim }): number => {
  const { ballPan, emptyPan } = pansAsFound({ sim });
  const ballAt = sim.position('ball');
  const rise = ballAt[1] - atStart({ sim: new Sim(sim.desc) }).position('ball')[1];
  // In a pan: within 30 cm of the pan's origin on the bar (the ball rests against the rim of a tilted pan, 16 cm off).
  const inPan = ({ pan }: { pan: string }): boolean => length(sub(ballAt, sim.position(pan))) < 0.3;
  if (inPan({ pan: ballPan })) {
    if (rise > 0.3) return 0;
    if (rise < -0.3) return 1;
    return Math.abs(rise) < 0.05 ? 4 : -1;
  }
  if (inPan({ pan: emptyPan })) return 3;
  // On the floor its centre is its radius (4.5 cm) up; on the scale's base it would be 12.5 cm up.
  return ballAt[1] < 0.09 ? 2 : -1;
};

export default defineQuiz({
  room: 'scale-and-shelf',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option puts the ball in the basket, so that a scale under a shelf as a catapult for the ball picks none
      // out; they differ in a closing clause, each a thing the room could want with the throw, which the solve rules
      // out.
      options: [
        'Get the ball into the basket on the shelf, and leave it there',
        'Get the ball into the basket on the shelf, the largest weight unused',
        'Get the ball into the basket on the shelf, a small weight in with it',
        'Get the ball into the basket on the shelf, the weights all put back',
      ],
      answer: 0,
      witness: 'The solve: the largest weight set on the empty pan, then the catch clicked (three actions); the beam slams down and the ball is flung over the basket\'s near wall into it, where it stays, and the room opens there: the largest weight used and still in its pan, the two small ones on the table, nothing in the basket but the ball. The goal is "Get the ball into the basket on the high shelf."',
      check: {
        witness: ({ sim }) => loadThenClick({ sim, weight: 'weight 5' }),
        read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1),
      },
    },
    {
      id: 'table-where',
      kind: 'perception',
      text: 'As you first face the scale, where is the table with the weights?',
      options: [
        'On the right, nearer you than the scale',
        'On the left, nearer you than the scale',
        'On the right, behind the scale',
        'On the left, behind the scale',
      ],
      answer: 0,
      witness: 'The first view, in every version: the table with its three dark weights in the bottom right corner, in front of the scale\'s right end.',
      // The player faces the room's -z, so right is more x and nearer is more z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const table = sim.position('table'), scale = sim.position('beam');
          const right = table[0] > scale[0] + 0.3, left = table[0] < scale[0] - 0.3;
          const nearer = table[2] > scale[2] + 0.3, behind = table[2] < scale[2] - 0.3;
          if (nearer) return right ? 0 : left ? 1 : -1;
          if (behind) return right ? 2 : left ? 3 : -1;
          return -1;
        },
      },
    },
    {
      id: 'catch-lets-down',
      kind: 'wiring',
      text: 'If you click the red block on the beam once, which pan goes down?',
      options: ['The left pan goes down', 'The right pan goes down', 'Neither: the beam stays level'],
      answer: [1, 0],
      witness: 'Click the catch (the red block round the bar) once (one action): it slides out off the bar and the empty pan\'s side, 0.05 kg the heavier, creeps down onto its stop over 3 s: the right pan in v0, the left in v1, the pan away from the ball.',
      check: {
        witness: CLICK_CATCH,
        read: ({ sim }) => {
          const leftHeight = sim.position('left pan')[1], rightHeight = sim.position('right pan')[1];
          if (leftHeight < rightHeight - 0.3) return 0;
          if (rightHeight < leftHeight - 0.3) return 1;
          return Math.abs(leftHeight - rightHeight) < 0.05 ? 2 : -1;
        },
      },
    },
    {
      id: 'catch-ball',
      kind: 'intervention',
      text: 'If you click the red block on the beam once, what does the ball do?',
      options: BALL,
      answer: 0,
      witness: 'Click the catch once (one action), the trap: the beam creeps down on the empty side and the ball rides up in its pan to the top of its swing, 1.94 m up, where it rolls against the pan\'s rim and stays, 0.6 m short of the basket and below its near wall.',
      check: { witness: CLICK_CATCH, read: ballOption },
    },
    {
      id: 'smallest-then-catch',
      kind: 'intervention',
      text: 'If you set the smallest weight on the empty pan, then click the red block, what does the ball do?',
      options: BALL,
      answer: 2,
      witness: 'Take the smallest weight, set it on the empty pan (the catch holds the beam level), then click the catch (three actions): the beam swings down faster and tosses the ball out of its pan, up to 2.1 m at most, short of the basket\'s wall; it lands on the bar, rolls down it short of the other pan, drops onto the base and rolls off to the floor, wherever on the pan the weight stands. The middle weight does the same; the largest, the solve, flings it into the basket.',
      check: { witness: ({ sim }) => loadThenClick({ sim, weight: 'weight 0.25' }), read: ballOption },
    },
    {
      id: 'beam-stops-on',
      kind: 'hidden',
      text: 'If you click the red block on the beam once, what holds the beam still afterwards?',
      // Two posts, the short one under each end of the bar and the tall one the catch sits on, so that a post's being
      // named picks neither out (a post in one option alone, the one specific, would read as a part the room has).
      options: [
        'A short post under one end of it',
        'One of its pans, down on the scale\'s base',
        'The red block, still closed round it',
        'Only its pin: it hangs balanced, level',
        'The tall post the red block sits on',
      ],
      answer: 0,
      witness: 'Click the catch once (one action): the beam tips 34 degrees, its bar passing behind the tall post the catch sits on, and its lower end comes down on the short post at that end of the base, which stops it dead, the lower pan still 19 cm over the base. That stop is the top of the ball\'s lift.',
      check: {
        witness: CLICK_CATCH,
        read: ({ sim, motion }) => {
          const signedTilt = turned({ sim, body: 'beam', axis: [0, 0, 1] }), tilt = Math.abs(signedTilt);
          if (tilt < 1) return motion.get('arrest')!.metres > 0.05 ? 3 : 2;
          // The bar's underside (it is 2.2 cm in radius) where it passes the catch's post, whose top is 3.3 cm under it
          // as found: resting there, the beam would tip about 2.4 degrees. Turning about z raises the bar's right end.
          const post = sim.bounds('catch post'), pin = sim.position('beam'), angle = (signedTilt * Math.PI) / 180;
          const underside = pin[1] + ((post.min[0] + post.max[0]) / 2 - pin[0]) * Math.tan(angle) - 0.022 / Math.cos(angle);
          if (Math.abs(underside - post.max[1]) < 0.015) return 4;
          if (tilt < 25) return -1;
          const lowerPan = sim.position('left pan')[1] < sim.position('right pan')[1] ? 'left pan' : 'right pan';
          // The base's top is 8 cm up; the posts' tops 27 cm.
          if (sim.bounds(lowerPan).min[1] < 0.12) return 1;
          return Math.abs(sim.bounds('beam').min[1] - sim.bounds('stops').max[1]) < 0.03 ? 0 : -1;
        },
      },
    },
  ],
});
