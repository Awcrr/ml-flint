//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Flap board's quiz: a tilted board of six pegged lanes, a teal bar across its head holding a ball, four teal flaps and a
// slanted wooden blade (the deflector) that send the ball from lane to lane, and a gold cup in a ring on the floor beside
// the board's foot, beyond the outer rail. The crux is that no route reaches the cup, but the cup lifts out and catches
// the ball set where it drops. The versions move the machine, the cup's side, the ball's lane and where the flaps and the
// blade stand, so the lane a run ends under, and which way the lowest flap swings and what it does to the run, follow them.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, tryPlay } from '../quiz.ts';
import { add, rotate, type Vec3 } from '../../src/core/math.ts';

/** The lanes stand 14 cm apart across the board, six of them, as the room builds them. */
const LANE_PITCH = 0.14;
const LANE_COUNT = 6;

// Where a run leaves the ball, by the lane it lies in line with, left and right as the player first faces the board
// (the room's -z, so its left is less x). Named from the board's sides, not from the ball's start, so that "it runs
// straight on" picks no option without the first view.
const REST = [
  'Below the foot of the leftmost lane',
  'Below the foot of the second lane from the left',
  'Below the foot of a middle lane',
  'Below the foot of the second lane from the right',
  'Below the foot of the rightmost lane',
];

/** Which of REST's options a run left: the ball on the floor past the board's foot, in line with a lane, counted from
 * the board's left; -1 where it is still on the board, or rests off any lane's line. */
const restOption = ({ sim }: { sim: Sim }): number => {
  const ball = sim.position('ball');
  if (ball[1] > 0.1) return -1;
  // The board body stands at the middle of its foot edge, so the lanes lie at -2.5 to 2.5 pitches from it.
  const lane = (ball[0] - sim.position('board')[0]) / LANE_PITCH + (LANE_COUNT - 1) / 2;
  const nearest = Math.round(lane);
  // Every drop lies within 2.4 cm of its lane's line (the room's header), against lanes 14 cm apart.
  if (Math.abs(lane - nearest) > 0.3 || nearest < 0 || nearest >= LANE_COUNT) return -1;
  return [0, 1, 2, 2, 3, 4][nearest];
};

/** How far across the board a flap's arm (its first part, reaching up the board from the pin) stands from its pin, in
 * metres, positive to the player's right. */
const armAcross = ({ sim, flap }: { sim: Sim; flap: string }): number => {
  const arm = sim.desc.bodies.find((body) => body.id === flap)!.parts[0];
  return add(sim.position(flap), rotate(sim.rotation(flap), arm.at))[0] - sim.position(flap)[0];
};

/** Which way one click (`times` 1 or -1) swings a flap's upper end on a fresh room, as the player sees it: 'left',
 * 'right', or null where the room refuses the click or the arm moves too little to see. */
const swingOf = ({ sim, flap, times }: { sim: Sim; flap: string; times: 1 | -1 }): 'left' | 'right' | null => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const before = armAcross({ sim: fresh, flap });
  const { refused } = tryPlay({ sim: fresh, steps: [{ click: flap, times }] });
  if (refused.length) return null;
  const across = armAcross({ sim: fresh, flap }) - before;
  if (Math.abs(across) < SEEN.metres) return null;
  return across < 0 ? 'left' : 'right';
};

/** Where the ball comes to rest after a straight run, the gate clicked on a fresh room: on the floor. */
const straightDrop = ({ sim }: { sim: Sim }): Vec3 => {
  const run = atStart({ sim: new Sim(sim.desc) });
  play({ sim: run, steps: [{ click: 'gate', times: 1 }] });
  const ball = run.position('ball');
  return [ball[0], 0, ball[2]];
};

/** Whether a body can be taken on a fresh room. */
const takes = ({ sim, body }: { sim: Sim; body: string }): boolean => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  return tryPlay({ sim: fresh, steps: [{ take: body }] }).refused.length === 0 && fresh.held() === body;
};

export default defineQuiz({
  room: 'flap-board',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Goals a flap board could plausibly set: a cup to fill, a lane to route the ball into (the trap: the lane by
      // the cup), a backstop to reach, flaps to run through. The cup and the lanes both lie where a run ends, so "the
      // ball ends on the floor by the cup" picks none of them; and no option says the cup can move.
      options: [
        'Get the ball into the gold cup',
        'Get the ball into the lane nearest the gold cup',
        'Get the ball to stop against the green panel',
        'Get the ball to touch every teal flap',
      ],
      answer: 0,
      witness: 'The solve: the cup taken from its ring and set on the floor where a straight run leaves the ball, then the bar at the head clicked; the ball runs down, drops into the cup and the room opens. Every run with the cup in its ring stops the ball against the green panel and opens nothing, whatever lane it comes down and whichever flaps it meets, the lane nearest the cup and all four flaps among them in v0. The goal is "Get the ball into the gold cup."',
      check: {
        witness: ({ sim }): SolutionStep[] => [{ take: 'cup' }, { put: 'cup', at: straightDrop({ sim }) }, { click: 'gate', times: 1 }],
        read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1),
      },
    },
    {
      id: 'cup-side',
      kind: 'perception',
      text: 'As you first face the board, where does the gold cup stand?',
      options: [
        'On the floor, to the left of the board',
        'On the floor, to the right of the board',
        'On the floor, in front of the board\'s middle',
        'On the floor, past the board\'s head',
      ],
      answer: [1, 0, 1],
      witness: 'The first view: the gold cup in its ring on the floor just beyond the outer rail, under the edge of the green panel, on the right in v0 and v2 and on the left in v1.',
      // The board body stands at the middle of its foot; it is 0.9 m across, so a cup 0.51 m out from its middle is
      // beside it, past its rail, and one within 0.3 m of the middle is in line with the lanes: in front of the foot
      // (more z, toward the player), or past the head, which lies 1.76 m up the board (less z).
      check: {
        witness: [],
        read: ({ sim }) => {
          const cup = sim.position('cup'), foot = sim.position('board');
          if (cup[1] > 0.05) return -1;
          if (cup[0] > foot[0] + 0.47) return 1;
          if (cup[0] < foot[0] - 0.47) return 0;
          if (Math.abs(cup[0] - foot[0]) > 0.3) return -1;
          if (cup[2] > foot[2]) return 2;
          return cup[2] < foot[2] - 1.5 ? 3 : -1;
        },
      },
    },
    {
      id: 'lowest-flap-swings',
      kind: 'wiring',
      text: 'From where it starts, which way can the upper end of the teal flap nearest the board\'s foot swing?',
      options: ['Either way', 'Only to the left', 'Only to the right', 'Neither way'],
      answer: [0, 1, 0],
      witness: 'Click the lowest flap one way, then reset and click it the other (three actions): it swings 32 degrees on its pin each way in v0 and v2, where it starts in its wall\'s line; in v1 it starts swung to the right, so it swings only to the left and the room refuses the other click ("It goes no further that way").',
      check: {
        witness: [{ click: 'flap 4', times: 1 }],
        read: ({ sim }) => {
          const ways = new Set([swingOf({ sim, flap: 'flap 4', times: 1 }), swingOf({ sim, flap: 'flap 4', times: -1 })]);
          ways.delete(null);
          if (ways.size === 2) return 0;
          if (ways.has('left')) return 1;
          return ways.has('right') ? 2 : 3;
        },
      },
    },
    {
      id: 'straight-run',
      kind: 'intervention',
      text: 'If you click the teal bar across the head of the board, where does the ball end up?',
      options: REST,
      answer: [0, 2, 1],
      witness: 'Click the gate as first found (one action): the ball runs down, strikes the green panel past the foot and drops dead at its foot, in line with the lane it left. In v0 it waits in the leftmost lane, nothing stands in its way and it drops there; in v1 it waits in the second lane from the right, the blade sends it right, the swung flap on the rightmost wall back and the swung lowest flap left, so it drops under the third lane from the right, a middle one; in v2 it waits in the third lane from the left and the blade sends it into the second.',
      check: { witness: [{ click: 'gate', times: 1 }], read: restOption },
    },
    {
      id: 'lowest-flap-run',
      kind: 'intervention',
      text: 'If you click the teal flap nearest the board\'s foot, then the teal bar, where does the ball end up?',
      options: REST,
      answer: [0, 3, 1],
      witness: 'Click the lowest flap, then the gate (two actions): in v0 and v2 the ball never reaches that flap, whichever way it swings, and drops where a straight run leaves it (the leftmost lane, the second from the left); in v1 the click can only swing it back into its wall\'s line, so it no longer sends the ball left and the ball drops under the lane it waited in, the second from the right.',
      check: { witness: [{ click: 'flap 4', times: 1 }, { click: 'gate', times: 1 }], read: restOption },
    },
    {
      id: 'what-lifts',
      kind: 'hidden',
      text: 'Which of the gold cup and the slanted wooden blade on the board can you pick up and carry?',
      options: ['Only the cup', 'Only the blade', 'Both of them', 'Neither of them'],
      answer: 2,
      witness: 'Take the slanted blade, then reset and take the cup (three actions): the blade lifts out of its slot into the hand, and the cup lifts out of its ring, in every version. The hand holds one piece at a time, so the cup is tried on a fresh room.',
      check: {
        witness: [{ take: 'deflector' }],
        tolerant: true,
        read: ({ sim, refused }) => {
          const bladeTaken = !refused.includes(0) && sim.held() === 'deflector';
          const cupTaken = takes({ sim, body: 'cup' });
          if (cupTaken) return bladeTaken ? 2 : 0;
          return bladeTaken ? 1 : 3;
        },
      },
    },
  ],
});
