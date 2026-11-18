//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Trench and ball lift's quiz: a steel ball behind a gate on the left platform, a cup on the right one, and between them
// a trench with a pier standing in it on each side. Two planks seat from notches in the platforms' edges out across the
// piers, tips meeting over the middle, and two iron bricks weigh down the pads at their back ends. The crux is that a
// plank stands on its own but tips once a load comes out past its pier, how readily turning on which of its three pins
// the pier stands under. The versions move the piers (both under the middle pins; the left under the back pin and the
// right under the front; the other way about), so which pin the right pier holds, and whether a brick by the left
// plank's tip tips it, follow the version.

import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, tryPlay, turned } from '../quiz.ts';

type Notch = 'near notch' | 'far notch';
/** The plank each question lays in each notch: either would do, both lying alike on the rack. */
const PLANK_FOR: Record<Notch, string> = { 'near notch': 'plank 1', 'far notch': 'plank 2' };

/** The three pins under a plank, by how far back from its tip each stands, tip first (the room's PIN_BACK), and how
 * far its tip stands out from its origin, the middle pin, along its own +x. */
const PIN_BACK = [0.12, 0.41, 0.62];
const TIP_OUT = PIN_BACK[1];

/** How far out from a plank's origin towards its tip a brick is set "by its tip": 9 cm short of the tip. Anywhere from
 * 28 cm out on, the planks answer alike. */
const BY_TIP = 0.32;

/** The degrees a plank's tip has dropped from level (negative: risen). */
const tipDrop = ({ sim, plank }: { sim: Sim; plank: string }): number =>
  (-Math.asin(rotate(sim.rotation(plank), [1, 0, 0])[1]) * 180) / Math.PI;

/** Where a notch takes a plank, and turned how. */
const notchSeat = ({ sim, notch }: { sim: Sim; notch: Notch }) => sim.desc.seats.find((seat) => seat.id === notch)!;

/** A plank laid in a notch as the room's solution lays it: taken, and put there turned as the notch takes it (the right
 * one end for end, two quarter turns a player makes and witnessCost does not count). */
const layIn = ({ sim, notch }: { sim: Sim; notch: Notch }): SolutionStep[] => {
  const plank = PLANK_FOR[notch], seat = notchSeat({ sim, notch });
  return [{ take: plank }, { put: plank, at: seat.at, rot: seat.rot }];
};

/** A plank laid in the left notch, its tip along +x, then a brick set in its trough by its tip: four actions. */
const brickByLeftTip = ({ sim }: { sim: Sim }): SolutionStep[] => [
  ...layIn({ sim, notch: 'near notch' }),
  { take: 'brick 1' }, { put: 'brick 1', on: PLANK_FOR['near notch'], offset: [BY_TIP, 0] },
];

/** Whether a point lies over a body's footprint (x and z within its bounds), with a margin. */
const over = ({ sim, body, at, margin = 0.02 }: { sim: Sim; body: string; at: Vec3; margin?: number }): boolean => {
  const { min, max } = sim.bounds(body);
  return at[0] >= min[0] - margin && at[0] <= max[0] + margin && at[2] >= min[2] - margin && at[2] <= max[2] + margin;
};

// What a bare plank does with a brick by its tip, as a frame at rest shows it: stays level, or tips onto its pier's
// hoods (15 or 20 degrees) and stays there, the brick riding it. Three ways of tipping, so that a load out past a pivot
// tipping it, the school physics of a seesaw, leaves a blind reader no better than chance among them.
const BRICK_BY_TIP = [
  'It stays level, and the brick rests by its tip',
  'It tips, and stays tipped with the brick on it',
  'It tips, and the brick slides off into the trench',
  'It tips, and falls from its pier into the trench',
];
const TIPPED = 8, LEVEL = 3;
const brickByTipOption = ({ sim, notch }: { sim: Sim; notch: Notch }): number => {
  const plank = PLANK_FOR[notch];
  // Fallen from its pier: its middle pin far under where the notch holds it (a tipped plank's drops 6 cm at most).
  if (sim.position(plank)[1] < notchSeat({ sim, notch }).at[1] - 0.15) return 3;
  if (sim.seated(notch) !== plank) return -1;
  // The brick on the plank still: over it, and clear above the rim of the tray it would drop into.
  const brick = sim.position('brick 1');
  const onPlank = over({ sim, body: plank, at: brick }) && brick[1] > sim.bounds('catch tray').max[1] + 0.03;
  const drop = tipDrop({ sim, plank });
  if (drop >= TIPPED) return onPlank ? 1 : 2;
  // Level, and the brick still where it was set: a level plank that lost its brick is none of them.
  return Math.abs(drop) <= LEVEL && onPlank ? 0 : -1;
};

/** How the red panel (the lift) moved, as the panel question's options say it: slid up (0) or down (1), tipped toward
 * the trench (2) or swung up like a flap (3); -1 where it did none of them. */
const panelMove = ({ sim }: { sim: Sim }): number => {
  const risen = sim.position('lift')[1] - sim.desc.bodies.find((body) => body.id === 'lift')!.at[1];
  // Tipped toward the trench (to the right) is a turn about the room's z axis; swung up like a flap, hung from its top
  // edge, which runs along the room's x, about x.
  if (Math.abs(turned({ sim, body: 'lift', axis: [0, 0, 1] })) >= SEEN.degrees) return 2;
  if (Math.abs(turned({ sim, body: 'lift', axis: [1, 0, 0] })) >= SEEN.degrees) return 3;
  if (risen >= SEEN.metres) return 0;
  return risen <= -SEEN.metres ? 1 : -1;
};

export default defineQuiz({
  room: 'cantilever-bridge',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option rolls the ball over the planks to an end of its own, and the right one is not the only one that ends
      // in the cup, so that a bridge over the trench into the cup, the story the words tell, picks out none of them. (Not
      // "one plank left on the rack" for the last: the other questions lay a plank in each notch, which rules it out.)
      options: [
        'Roll the ball across the trench into the cup on the right platform',
        'Roll the ball out along the planks and stop it where their tips meet',
        'Roll the ball off the planks\' tips into the tray between the piers',
        'Roll the ball into the cup on the right, no brick on either plank',
      ],
      answer: 0,
      witness: 'The solve: both planks laid, the bricks shared out as the piers need, the gate opened; the ball crosses both planks and drops into the cup on the right platform, and the room is solved, with a brick or two on a plank\'s pad (in every version at least one plank needs a brick, so bare planks never carry the ball across). The goal is "Roll the ball across the trench into the cup on the far platform."',
    },
    {
      // Where the bricks lie, not how many: two planks and two notches, which the other questions name, made "two" the
      // count to guess. Two of the places are pieces of furniture no other question names, so that the table is not the
      // only one.
      id: 'bricks-where',
      kind: 'perception',
      text: 'Where do the dark bricks lie?',
      options: [
        'On a small table at the front right',
        'On a shelf under the left platform',
        'On the long rack, beside the planks',
        'On the right platform, beside the cup',
      ],
      answer: 0,
      witness: 'The first view, in every version: two dark iron bricks, each with a small handle, side by side on the small low table in front of the right platform; the planks lie on the long rack at the front left.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The bricks' table is the room's 'shelf'; nothing is under the left platform but the trench floor.
          const places = ['shelf', 'near platform', 'rack', 'far platform'];
          const under = (brick: string) => places.findIndex((body) => over({ sim, body, at: sim.position(brick), margin: 0 }));
          const found = new Set(['brick 1', 'brick 2'].map(under));
          return found.size === 1 ? [...found][0] : -1;
        },
      },
    },
    {
      id: 'panel-click',
      kind: 'wiring',
      // Worked, not clicked by a button: a click pushes the panel at the spot clicked (src/play/push.ts), so which way
      // it goes turns on where it is clicked. From the start it goes only up, so every click that works it a stop
      // lifts it.
      text: 'What does working the red panel just behind the ball one stop do?',
      // Every option a way the panel moves: an option that it opens the gate was ruled out by the gate question's "the
      // red gate holding the ball", which names the gate as a part of its own. Two of them lift it, sliding and
      // swinging, so that a clicked part lifting out of the way, the habit of puzzle games, picks out neither.
      options: ['The panel slides up', 'The panel slides down', 'The panel tips over toward the trench', 'The panel swings up like a flap'],
      answer: 0,
      witness: 'Work the lift one stop as first found (one action): the red panel rises 66 cm up its shaft, its fork empty, and the ball stays behind the gate. Worked the other way it is refused, at its lowest stop, so whichever way a click works it, it rises; checked both ways on fresh rooms. (From the spawn a left click anywhere on its face pushes it down, refused, and a right click raises it.)',
      check: {
        witness: [{ click: 'lift', times: 1 }],
        read: ({ sim }) => {
          // The other way, on a fresh room: refused, so no click works it a stop but up; if it took, it must agree.
          const otherWay = atStart({ sim: new Sim(sim.desc) });
          const { refused } = tryPlay({ sim: otherWay, steps: [{ click: 'lift', times: -1 }] });
          const handleWay = panelMove({ sim });
          if (refused.length > 0) return handleWay;
          return panelMove({ sim: otherWay }) === handleWay ? handleWay : -1;
        },
      },
    },
    {
      id: 'gate-first',
      kind: 'intervention',
      text: 'If you open the red gate holding the ball, where does the ball come to rest?',
      // Two places on the left platform's side of the trench, so that the ball dropping off the left platform's edge
      // and the left pier stopping it there, the words' own reason for the far left end, points to the pier instead.
      // Not "on the left platform, past the gate": from the words alone a ball with no bridge before it rolls off, so
      // no one would pick it.
      options: [
        'In the tray between the two piers',
        'At the far right end of the trench',
        'At the far left end of the trench',
        'By the left pier, in the trench',
      ],
      answer: 2,
      witness: 'Open the gate as first found (one action, the handle\'s way, +1, checked by the flap\'s lowest edge rising half its height off the lane; from the spawn a left click on its face pushes it shut, refused, and a right click opens it): it swings up, the ball rolls down the ramp and off the left platform\'s edge, lands on the trench floor short of the tray, runs on to the right between the left pier\'s legs and under the tray to 10 cm past its right end, rolls back down the trench floor\'s slope past the left pier and on under the left platform, and comes to rest on the lift\'s fork at the trench\'s far left end, at the foot of the red panel behind its glass pane, about 13 s after the gate opens, alike in every version.',
      check: {
        witness: [{ click: 'gate', times: 1 }],
        read: ({ sim }) => {
          // Opened: the flap, hung 11 cm down from its axle, swung up, its lowest edge risen more than half that.
          const flapBottom = sim.desc.bodies.find((body) => body.id === 'gate')!.at[1] - 0.11;
          if (sim.bounds('gate').min[1] - flapBottom < 0.055) return -1;
          const ball = sim.position('ball');
          // Still up at the lane's height, on the platform: none of them.
          if (ball[1] > sim.bounds('near platform').max[1] - 0.05) return -1;
          if (over({ sim, body: 'catch tray', at: ball, margin: 0 }) && ball[1] > sim.bounds('catch tray').max[1] - 0.08) return 0;
          // Down in the trench: at its left end (the lift's shaft, past the left platform's back edge), within 15 cm of
          // the left pier (which stands 1.4 m or more from that end in every version), or at its right end.
          if (ball[0] < sim.bounds('near platform').min[0] + 0.15) return 2;
          const leftPier = sim.bounds('near pier');
          if (ball[0] > leftPier.min[0] - 0.15 && ball[0] < leftPier.max[0] + 0.15) return 3;
          return ball[0] > sim.bounds('far platform').min[0] - 0.3 ? 1 : -1;
        },
      },
    },
    {
      id: 'left-plank-brick',
      kind: 'intervention',
      text: 'If you lay a plank in the notch at the left platform\'s edge and set a brick by its tip, what does the plank do?',
      options: BRICK_BY_TIP,
      answer: [1, 1, 0],
      witness: 'Lay a plank in the near notch, then set a brick in its trough 9 cm from the tip (four actions): with the left pier under the middle pin (v0) or the back pin (v1), the brick out past the pier tips the plank onto the pier\'s hoods, 21 or 16 degrees, and it stays there with the brick on it; with the pier under the front pin (v2), just behind the brick, the plank stays level. (The ball tips it in v0 and v1 too, but in v0 for only 0.4 s, between a play\'s frames.)',
      check: { witness: brickByLeftTip, read: ({ sim }) => brickByTipOption({ sim, notch: 'near notch' }) },
    },
    {
      id: 'right-pier-pin',
      kind: 'intervention',
      // The pins counted back from the tip, none called the middle one, and said to lie under the plank's outer half (as
      // a first view of the rack shows them): "the middle pin, the plank balanced on it" would point to v0's answer.
      text: 'If you lay a plank in the notch at the right platform\'s edge, which of the three pins under its outer half rests on the pier?',
      options: ['The first pin back from its tip', 'The second pin back from its tip', 'The third pin back from its tip'],
      answer: [1, 0, 2],
      // The right plank gets no brick by its tip, as the left one does: laying it costs four actions as the room counts
      // them (a take, two quarter turns end for end, the put), leaving none for the brick.
      witness: 'Take a plank, turn it end for end (two quarter turns) and lay it in the far notch: four actions as the room counts them, though witnessCost counts the put\'s turn as nothing. The pins stand 12, 41 and 62 cm back from the tip, all in the 65 cm towards it. The right pier\'s saddle holds the second pin back in v0 (the pier half a metre out), the first in v1 (the pier 13 cm from the middle) and the third in v2 (32 cm from the platform).',
      check: {
        witness: ({ sim }) => layIn({ sim, notch: 'far notch' }),
        read: ({ sim }) => {
          const plank = PLANK_FOR['far notch'];
          if (sim.seated('far notch') !== plank) return -1;
          const { min, max } = sim.bounds('far pier');
          const pierX = (min[0] + max[0]) / 2;
          // Each pin's place along the room, from its distance back from the plank's tip.
          const offPier = PIN_BACK.map((back) => Math.abs(sim.position(plank)[0] + rotate(sim.rotation(plank), [TIP_OUT - back, 0, 0])[0] - pierX));
          const nearest = offPier.indexOf(Math.min(...offPier));
          return offPier[nearest] < 0.03 ? nearest : -1;
        },
      },
    },
    {
      id: 'unturned-notch',
      kind: 'hidden',
      text: 'Which notch takes a plank just as it lies on the rack, without turning it round?',
      options: ['Both notches', 'Only the left platform\'s notch', 'Only the right platform\'s notch', 'Neither notch'],
      answer: 1,
      witness: 'Take a plank and put it at the right platform\'s notch as it lay on the rack (refused: the wrong way round, its pad toward the trench), then at the left platform\'s (it goes in): three actions. The planks lie on the rack pointing the same way, pads to the left, so the right notch takes one only turned end for end.',
      check: {
        tolerant: true,
        witness: ({ sim }) => [
          { take: 'plank 1' },
          { put: 'plank 1', at: notchSeat({ sim, notch: 'far notch' }).at },
          { put: 'plank 1', at: notchSeat({ sim, notch: 'near notch' }).at },
        ],
        read: ({ sim, refused }) => {
          const rightTakes = !refused.includes(1), leftTakes = !refused.includes(2);
          if (!rightTakes) return leftTakes ? 1 : 3;
          // The right notch took it, so the second put had nothing to put: try the left on a fresh room.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          fresh.take('plank 1');
          return fresh.place(notchSeat({ sim: fresh, notch: 'near notch' }).at).ok ? 0 : 2;
        },
      },
    },
  ],
});
