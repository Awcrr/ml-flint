//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pole and ball: a ball on a shelf, a basket on legs behind it, and a pole on a bench by the player. A tutorial room,
// won in seconds, for learning the controls rather than a puzzle.
//
// It exercises a tool's thrust, and the undo and the reset. The ball is not a piece: a click on it takes nothing, so
// only the pole, thrust at it, moves it. Carrying the pole, a click (an agent's push) thrusts it toward the crosshair
// and back; its tip gets 2 m from the hand, so from where the player starts, 2.9 m from the ball, a thrust at it is
// refused as too far, and a step closer it reaches. The shelf stands at the height of the hand, so the pole goes out
// level and its flat head meets the ball square even 8 cm to one side of it. The shelf is deep and narrow: thrust from
// in front of it, within about 18 degrees of square on the right (the side the hand is on) and 23 on the left, the ball
// rolls off its far end into the basket; thrust from where the player starts, or from the line toward the ball from
// there, 36 degrees off to the right, it rolls off the shelf's side to the floor, and on across the room. There nothing
// moves it (a thrust along the floor pushes it about the floor, never up into a basket whose rim is 0.9 m up), so only
// the undo or the reset brings it back: U takes the thrust back, the ball on the shelf again and the pole still in
// hand, and R held puts the room back as it started; the ball is given an astray, so that a hint says so too.
//
// An agent's left_click with the pole carried works only a part's handle, and there is none, so only its push is the
// pole's thrust. So the goal names the stroke first and the person's click after it.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room but the last does:
// its goal teaches in words a pole's thrust, where to stand for it, and the undo and the reset, and nothing in a room
// can show a control. Its lesson gives a person the keys: the click, U and R held.

import { defineRoom, part } from '../core/builder.ts';

/** The shelf's top, its middle, and its size across (x) and from front to back (z). */
const SHELF_TOP = 1.2;
const SHELF_AT: [number, number] = [0, -1];
const SHELF_WIDTH = 0.36, SHELF_DEPTH = 0.5, SHELF_THICKNESS = 0.04;
const BALL_RADIUS = 0.06;
/** The ball rests 10 cm in from the shelf's front edge, in the middle of its width. */
const BALL_AT: [number, number, number] = [SHELF_AT[0], SHELF_TOP + BALL_RADIUS, SHELF_AT[1] + SHELF_DEPTH / 2 - 0.1];
/** The basket: its rim's height, its floor's, its middle and its inside size across and from front to back. */
const BASKET_RIM = 0.9, BASKET_FLOOR = 0.6;
const BASKET_AT: [number, number] = [0, SHELF_AT[1] - SHELF_DEPTH / 2 - 0.34];
const BASKET_WIDTH = 0.9, BASKET_LENGTH = 0.7, BASKET_WALL = 0.02;
/** The bench the pole lies on, by the player, and its top. */
const BENCH_AT: [number, number] = [1.9, 0.1], BENCH_TOP = 0.6;

export default defineRoom({
  id: 'diagnostic-pole',
  number: 7,
  title: 'Pole and ball',
  group: 'Tutorial',
  abilities: [],
  goal: 'Use the pole to push the ball off the shelf and into the basket. While you carry the pole, a push (a click) thrusts it toward the crosshair. Stand in front of the shelf, close enough for the pole to reach the ball. If the ball falls to the floor, undo the push or reset the room.',
  keepsGoal: 'A tutorial room: its goal teaches in words a pole\'s thrust, where to stand for it, and the undo and the reset; nothing in a room can show a control.',
  lesson: 'Use the pole to push the ball off the shelf and into the basket. Pick up the pole, and stand in front of the shelf close enough for the pole to reach the ball. Click to thrust the pole toward the crosshair. If the ball falls to the floor, press U to undo the push, or hold R to restart the room.',
  notes: 'The ball cannot be taken; the pole pushes it. Its tip reaches about 2 m from your hand. Pushed straight back, the ball rolls off the shelf\'s far end into the basket; pushed at an angle, off its side to the floor.',
  palette: 'orchard',
  size: [6, 3, 6],
  spawn: { at: [1.7, 1.45], look: [1.0, 1.05, -0.45] },
  solution: [
    { take: 'pole' },
    { jab: 'pole', stand: [SHELF_AT[0], 0.5], at: [BALL_AT[0], BALL_AT[1], BALL_AT[2]] },
  ],
  build(r) {
    // The shelf on a post: deep from front to back, narrow across, with nothing round its edges.
    r.body({
      name: 'shelf', at: [SHELF_AT[0], SHELF_TOP - SHELF_THICKNESS / 2, SHELF_AT[1]], fixed: true, friction: 0.6,
      parts: [
        part.box([SHELF_WIDTH, SHELF_THICKNESS, SHELF_DEPTH]),
        part.box([0.08, SHELF_TOP - SHELF_THICKNESS, 0.08], { at: [0, -(SHELF_TOP - SHELF_THICKNESS) / 2 - SHELF_THICKNESS / 2, -SHELF_DEPTH / 2 + 0.06] }),
        part.box([0.3, 0.03, 0.3], { at: [0, -SHELF_TOP + SHELF_THICKNESS / 2 + 0.015, -SHELF_DEPTH / 2 + 0.06] }),
      ],
    });
    // Off the shelf anywhere but into the basket, only the reset brings it back, and a hint says so.
    const ball = r.ball({ name: 'ball', at: BALL_AT, radius: BALL_RADIUS, mass: 0.3, color: 2, friction: 0.5, astray: 0.3 });
    // The basket behind the shelf, on four legs, its rim 0.9 m up: an open box, lined dark inside. Seen from where the
    // player starts, about 11 degrees down, its near wall hides its floor and the inside of its far wall shows over the
    // rim, which drawn in the basket's own colour read as a closed lid.
    const LINING = '#3a3f36';
    const lining = ({ size, at }: { size: [number, number, number]; at: [number, number, number] }) =>
      part.box(size, { at, color: LINING, visualOnly: true, unlined: true });
    const halfWidth = BASKET_WIDTH / 2, halfLength = BASKET_LENGTH / 2, wallHeight = BASKET_RIM - BASKET_FLOOR;
    const legs = [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) =>
      part.box([0.05, BASKET_FLOOR, 0.05], { at: [sideX * (halfWidth - 0.03), -BASKET_FLOOR / 2, sideZ * (halfLength - 0.03)] })));
    r.body({
      name: 'basket', at: [BASKET_AT[0], BASKET_FLOOR, BASKET_AT[1]], fixed: true, color: 1, friction: 0.8,
      parts: [
        part.box([BASKET_WIDTH, BASKET_WALL, BASKET_LENGTH], { at: [0, BASKET_WALL / 2, 0], color: LINING }),
        part.box([BASKET_WIDTH, wallHeight, BASKET_WALL], { at: [0, wallHeight / 2, halfLength - BASKET_WALL / 2] }),
        part.box([BASKET_WIDTH, wallHeight, BASKET_WALL], { at: [0, wallHeight / 2, -halfLength + BASKET_WALL / 2] }),
        part.box([BASKET_WALL, wallHeight, BASKET_LENGTH], { at: [halfWidth - BASKET_WALL / 2, wallHeight / 2, 0] }),
        part.box([BASKET_WALL, wallHeight, BASKET_LENGTH], { at: [-halfWidth + BASKET_WALL / 2, wallHeight / 2, 0] }),
        ...legs,
        // The lining: a sheet 2 mm inside each wall, from the floor to a centimetre under the rim.
        ...[-1, 1].map((sideZ) => lining({
          size: [BASKET_WIDTH - 2 * BASKET_WALL - 0.004, wallHeight - 0.01, 0.002],
          at: [0, wallHeight / 2 - 0.005, sideZ * (halfLength - BASKET_WALL - 0.002)],
        })),
        ...[-1, 1].map((sideX) => lining({
          size: [0.002, wallHeight - 0.01, BASKET_LENGTH - 2 * BASKET_WALL - 0.004],
          at: [sideX * (halfWidth - BASKET_WALL - 0.002), wallHeight / 2 - 0.005, 0],
        })),
      ],
    });
    // The bench by the player, and the pole lying along it, held a third of the way from its back end.
    r.body({
      name: 'bench', at: [BENCH_AT[0], BENCH_TOP, BENCH_AT[1]], fixed: true, friction: 0.9,
      parts: [
        part.box([0.35, 0.04, 1.2], { at: [0, -0.02, 0] }),
        ...[-0.5, 0.5].map((alongZ) => part.box([0.3, BENCH_TOP - 0.04, 0.05], { at: [0, -0.04 - (BENCH_TOP - 0.04) / 2, alongZ] })),
      ],
    });
    r.body({
      name: 'pole', at: [BENCH_AT[0], BENCH_TOP + 0.02, BENCH_AT[1] + 0.3], rot: [0, 90, 0], mass: 0.7, tool: true, color: 3,
      // A flat head across its tip, so that a thrust a little to one side of the ball still pushes it straight on.
      parts: [part.box([1.8, 0.04, 0.04], { at: [0.6, 0, 0] }), part.box([0.03, 0.04, 0.16], { at: [1.515, 0, 0] })],
    });
    // The ball counts as in the basket anywhere inside it.
    r.goal(r.zone({ name: 'in basket', at: [BASKET_AT[0], BASKET_FLOOR + BASKET_WALL + 0.1, BASKET_AT[1]], size: [BASKET_WIDTH - 0.04, 0.2, BASKET_LENGTH - 0.04] }).holds(ball));
  },
});
