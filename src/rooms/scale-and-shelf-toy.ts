//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scale and shelf, with a toy: Scale and shelf (src/rooms/scale-and-shelf.ts) imported and built unchanged,
// its machine, goal, notes, solution and two variants, and on the sill of a window to the left of the scale a child's
// wooden toy that shows the room's insight on other parts. Its title, family and palette are the original's; its
// abilities the original's (out-of-the-box) and analogy.
//
// The toy. A seesaw on a board on the sill: a plank 1 m long on a pin 34 cm up, free to swing 35 degrees either way
// onto two posts that stop it dead, as the scale's beam does. A cup at its right end holds the pea (a green wooden ball
// 5 cm across) on a low ring; a deep tray at its left end takes the block (a yellow wooden cube, 7.5 cm, 0.4 kg), which
// starts in its own box on the sill in front. A little catch on the block's arm, two lips round the plank from the
// front, holds it level, and slides out towards the room on a T-handle. On a post behind the plank, over the pin, a toy
// shelf: a low lip on the pea's side, a tall back on the block's. Bare, the cup's end is the heavier, so the catch
// holds against it. Put the block in the tray and slip the catch: the block's end drops, the plank stops dead on its
// post, and the pea flies out of its cup towards the pin, up from 1.18 m to 1.50 m, and lands on the shelf (its floor
// 1.44 m) and rolls to its back. Played the other way round, the catch first (the cup's end sinks: the pea goes down,
// nothing is thrown) and the block then set in the raised tray, the plank swings its whole 70 degrees, the room's
// cocked throw, and the pea rises to 1.58 m and lands on the shelf against its back. So whichever order it is played in
// the toy throws: it shows the throw, not the room's trap. And it plays again: the block back in its box (the plank
// tips back, cup down), the pea from the shelf into its cup, the block into the raised tray: five throws in a row all
// landed. Played by the game's own Player from the spawn and from 1.2 to 1.5 m before the window, the block goes into
// the tray, level or raised, aimed at points from its middle (2 cm over it, from the spawn) to 8 cm over it, and the
// pea into its cup from 4 cm under its middle to 6 cm over.
//
// Why. Analogical transfer: does a working analogue in sight,
// never pointed out, help a player find an insight. The insight here is the original's: a balance can throw, an
// overloaded beam held level and let go flings what sits on its other end. The toy does exactly that on parts that look
// nothing like a scale, and maps onto it by what they do: block to the 5 kg weight, tray to the far pan, cup to the
// ball's pan, catch to the arrest, toy shelf to the basket. It never gives the answer by role: it is the same in both
// variants, its pea goes onto its own shelf, and it says nothing of how heavy the weight must be or which way the
// basket leans. By side it does match one variant: its block and catch are on the left and its pea on the right, as
// v1's weight pan, catch and ball are, and mirror v0's, so a player who copies it by side rather than by role solves v1
// and puts the weight in v0's ball pan (see How the two are to be compared). Nothing points it out:
// the goal, the notes and the hints are the original's and say nothing of it; it is drawn and coloured as any part (its
// catch red with a T-handle, as every worked part); it is one of the things in the room.
//
// It is joined to nothing of the machine and cannot serve it, but what it throws can leave the sill. The pea and the
// block go only into the toy's seats (seatsOnly 'strict': the cup takes the pea, the plank's tray and the block's box
// the block or the pea), never onto the scale, its pans, the table, the basket or the floor. The window's reveals and
// head and the board's front rim keep on the sill what the toy throws in its own play and with the room's weights on it
// (the 5 kg weight on the block, on the cup, on the raised cup's end, a weight on each of its parts; the 5 kg weight on
// the raised cup's end throws the block onto the toy shelf). The pea does not always stay in
// the window, though: with the pea in the toy's tray and the 0.5 kg weight on its cup, the catch slipped throws the
// pea 1.51 m towards the scale, off the sill, to rest against the plinth at (-1.68, 0.02, -2.39), never nearer the
// ball than 0.77 m; it then goes back only into the toy's seats. The room's weights set on the toy leave it too (with
// the 0.25 kg weight in the tray and the 5 kg weight on the cup, the 5 kg weight rolls to (-0.44, 0.10, -2.28)). With
// the room's weights on the toy, either way round, neither the ball nor the beam moves. The toy is the same in both
// variants, so it is told apart from nothing and opens nothing.
//
// The same machine. The original's build runs first, untouched, so every body, joint and name of it is as there, and
// the toy comes after; the toy is at rest by the room's third step (the machine by its second), so nothing waits on it.
// The engine does not solve the machine to the last digit as it does alone: the beam's pose differs in its last
// digits from the first step, presumably as the toy changes the order Rapier's solver takes contacts and joints in (a
// ball, a hinged plank, a slide or two welded boxes far off, each alone, change nothing; just which of the toy's parts
// do is not known). What hangs on chance ends differently (the 5 kg weight dropped beside the ball, a ball knocked to
// the floor), and what the room is does not. Of the original's 54 ways (each weight left on the table or set in either
// pan, the catch pulled after or before), v0 is solved by the same nine here as in the original, those with the 5 kg
// weight in the right pan and the catch pulled after; v1 by all nine with it in the left pan and the catch after, where
// the original misses one (both small weights in the ball's pan beside it, which knock it, by chance).
// The solution's throw clears the basket's near wall by 14 to 19 cm in v0 (the original 10 to 19) and 11 to 20 cm in v1
// (the original 11 to 20), the weight set at its pan's middle and 3 cm off it each way. Each variant's solution solves
// it, and played on the other variant leaves it shut, as in the original, though in v1 v0's answer here knocks the ball
// to the floor where the original's leaves it in its pan.
//
// How the two are to be compared. As versions of one room: released to players who are given one or the other,
// never both (scripts/release.ts takes either id), and played by agents on both; solve rates compared, and actions,
// time and resets before the solve, and whether a player touched the toy before solving (a record keeps
// every take and click, the toy's among them). Solve rates are to be compared per variant, not pooled: the toy matches
// v1 by side and mirrors v0 (see Why), so copying it by side helps in v1 and misleads in v0, and only a gain in both
// shows transfer by role. The toy room has the original's title and family, so the room list shows the two side by
// side.
//
// Choices. The window is set in the back wall left of the scale, where the toy is in the first view from the spawn,
// rather than beside the spawn, where it would be behind the player: a toy no player sees measures nothing. It is 5 m
// from the spawn, the scale 3.6 m; the whole toy shows in the first view, the pea a green spot. The plank's cup end is
// the heavier bare, unlike the scale, whose far side is, so the toy works whichever way it is played and is never left
// spent. The block is heavy for its size (dense wood), and its tray deep (5.5 cm walls), or the 70-degree throw would
// tip it out. Two variants, the original's, and a line of its own in tests/room-tests.ts's WITHOUT_VARIANTS saying so.
//
// Physics. The plank has continuous collision detection: without it, swung up through 70 degrees (4 cm a step at its
// end) it would leave the pea behind in the plank and drop it to the floor. The pea sits on a ring in the cup, or it
// would roll in the cup for the room's first second. The plank is 0.4 kg: at 0.1 kg it would shake in the catch with
// the block in its tray and the room would never come to rest. The catch is 4 kg and fits the plank to half a
// millimetre, so the plank rests on it from the start. The tray and the block's box take a block carried up to 40
// degrees off square, since a block taken from the tilted tray is carried tilted 34 degrees. The stops meet the plank
// 40 cm along it from the pin.

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';
import scaleAndShelf from './scale-and-shelf.ts';

// The window, set back in the back wall left of the scale: its sill, from the left wall, and its reveals and head.
const SILL_LEFT = -3.5, SILL_RIGHT = -2.1, SILL_BACK = -3, SILL_FRONT = -2.6, SILL_TOP = 0.8, SILL_THICKNESS = 0.06;
const REVEAL = 0.06, REVEAL_DEPTH = 0.25, WINDOW_TOP = 2.15;
// The toy seesaw: its pin, the plank's half-length to the middle of the cup and of the tray, and its swing either way.
const PIVOT_X = -2.8, PIVOT_Y = SILL_TOP + 0.34, PIVOT_Z = -2.84;
const ARM = 0.45;
const SWING = (35 * Math.PI) / 180;
const PLANK_LENGTH = 2 * ARM + 0.1, PLANK_THICKNESS = 0.024, PLANK_DEPTH = 0.06;
const PLANK_TOP = PLANK_THICKNESS / 2; // over the pin's line
const PLANK_KG = 0.4, CUP_KG = 0.06, TRAY_KG = 0.02; // the cup's end the heavier, bare
const BASE_THICKNESS = 0.02, BASE_TOP = SILL_TOP + BASE_THICKNESS, BOARD_RIM = 0.025, RIM_THICKNESS = 0.012;
// The pea, its cup on the plank's right end, and the block, its tray on the left end and the box it starts in.
const PEA_RADIUS = 0.025, PEA_KG = 0.03;
const CUP_INNER = 0.03, CUP_WALL = 0.006, CUP_HEIGHT = 0.018, COLLAR_INNER = 0.016, COLLAR_HEIGHT = 0.008; // the pea sits on a low ring in the cup
const BLOCK_SIZE = 0.075, BLOCK_KG = 0.4;
const TRAY_INNER = 0.081, TRAY_WALL = 0.006, TRAY_HEIGHT = 0.055, TRAY_FLOOR = 0.006;
const BOX_X = PIVOT_X + 0.18, BOX_Z = -2.68;
// The catch, on the block's arm, its two lips closing round the plank from the front; it slides out towards the room.
const CATCH_ALONG = -0.22, CATCH_TRAVEL = 0.09, CATCH_LIP_WIDTH = 0.04;
// The toy shelf, on a post behind the plank, over the pea's arm towards the pin: its floor over the pin, the low lip on
// the pea's side, the tall back on the block's, along the plank from the pin.
const SHELF_FLOOR = 0.3, SHELF_NEAR = 0.22, SHELF_BACK = -0.14, SHELF_BACK_HEIGHT = 0.12, SHELF_LIP = 0.008;
const SHELF_Z_BACK = PIVOT_Z - 0.08, SHELF_Z_FRONT = PIVOT_Z + 0.06;

const TOY_WOOD = '#d9bf91', TOY_STAND = '#9b7a52', TOY_BLUE = '#4f7fb5', BLOCK_YELLOW = '#e2b23c', PEA_GREEN = '#6ea84c';
const WINDOW_FRAME = '#8a6a48', WINDOW_GLASS = '#bcd6e4';

/** A ring of `count` boxes, outer radius `radius`, `height` tall and `thickness` thick, its foot at `foot`, round the y axis. */
const ring = ({ radius, foot, height, thickness, count, centre }: { radius: number; foot: number; height: number; thickness: number; count: number; centre: [number, number] }): PartDef[] => {
  const segment = 2 * (radius - thickness / 2) * trig.tan(Math.PI / count) + 0.002;
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * 2 * Math.PI;
    return part.box([thickness, height, segment], {
      at: [centre[0] + (radius - thickness / 2) * trig.cos(angle), foot + height / 2, centre[1] + (radius - thickness / 2) * trig.sin(angle)],
      rot: [0, (-angle * 180) / Math.PI, 0],
    });
  });
};

/** A square tray, `inner` across inside, with a floor: four walls on it, around the y axis, its floor's underside at `foot`. */
const tray = ({ inner, wall, height, floor, foot }: { inner: number; wall: number; height: number; floor: number; foot: number }): PartDef[] => {
  const outer = inner + 2 * wall;
  return [
    part.box([outer, floor, outer], { at: [0, foot + floor / 2, 0] }),
    ...[-1, 1].flatMap((side) => [
      part.box([wall, height, outer], { at: [side * (inner + wall) / 2, foot + floor + height / 2, 0] }),
      part.box([inner, height, wall], { at: [0, foot + floor + height / 2, side * (inner + wall) / 2] }),
    ]),
  ];
};

/** The window over the sill and the toy on it: none of it touches the scale, its weights or its ball. */
function buildToy({ r }: { r: Builder }): void {
  // The window, set back in the wall: a sill, a reveal either side and a head over it, all solid, and the frame and
  // its four panes drawn on the back wall between them. The reveals keep whatever the toy throws on the sill.
  const insideLeft = SILL_LEFT + REVEAL, insideRight = SILL_RIGHT - REVEAL, sillDepth = SILL_FRONT - SILL_BACK;
  const sillMiddleZ = (SILL_BACK + SILL_FRONT) / 2;
  r.body({
    name: 'windowsill', at: [0, 0, 0], fixed: true, color: WINDOW_FRAME, restitution: 0,
    parts: [
      part.box([SILL_RIGHT - SILL_LEFT, SILL_THICKNESS, sillDepth], { at: [(SILL_LEFT + SILL_RIGHT) / 2, SILL_TOP - SILL_THICKNESS / 2, sillMiddleZ] }),
      ...[SILL_LEFT + REVEAL / 2, SILL_RIGHT - REVEAL / 2].map((x) => part.box([REVEAL, WINDOW_TOP + REVEAL - SILL_TOP, REVEAL_DEPTH], { at: [x, (WINDOW_TOP + REVEAL + SILL_TOP) / 2, SILL_BACK + REVEAL_DEPTH / 2] })),
      part.box([insideRight - insideLeft, REVEAL, REVEAL_DEPTH], { at: [(insideLeft + insideRight) / 2, WINDOW_TOP + REVEAL / 2, SILL_BACK + REVEAL_DEPTH / 2] }),
      part.box([SILL_RIGHT - SILL_LEFT, 0.1, 0.03], { at: [(SILL_LEFT + SILL_RIGHT) / 2, SILL_TOP - SILL_THICKNESS - 0.05, SILL_BACK + 0.015], visualOnly: true }),
    ],
  });
  const frameMiddleX = (insideLeft + insideRight) / 2, frameMiddleY = (SILL_TOP + WINDOW_TOP) / 2;
  const frameWidth = insideRight - insideLeft, frameHeight = WINDOW_TOP - SILL_TOP;
  const onWall = SILL_BACK + 0.006;
  r.body({
    name: 'window', at: [0, 0, 0], fixed: true, color: WINDOW_FRAME,
    parts: [
      part.box([frameWidth - 0.1, frameHeight - 0.1, 0.004], { at: [frameMiddleX, frameMiddleY, onWall], color: WINDOW_GLASS, visualOnly: true, unlined: true }),
      ...[-1, 1].map((side) => part.box([0.05, frameHeight, 0.025], { at: [frameMiddleX + side * (frameWidth / 2 - 0.025), frameMiddleY, onWall + 0.012], visualOnly: true })),
      ...[-1, 1].map((side) => part.box([frameWidth, 0.05, 0.025], { at: [frameMiddleX, frameMiddleY + side * (frameHeight / 2 - 0.025), onWall + 0.012], visualOnly: true })),
      part.box([0.03, frameHeight - 0.1, 0.02], { at: [frameMiddleX, frameMiddleY, onWall + 0.01], visualOnly: true }),
      part.box([frameWidth - 0.1, 0.03, 0.02], { at: [frameMiddleX, frameMiddleY + 0.12, onWall + 0.01], visualOnly: true }),
    ],
  });

  // The toy's board, over the sill between the reveals, with a low rim along its front: whatever falls off the toy
  // stays on it.
  const boardBack = SILL_BACK + 0.005, boardFront = SILL_FRONT - 0.005;
  const boardWidth = insideRight - insideLeft - 0.01, boardDepth = boardFront - boardBack;
  const boardMiddleZ = (boardBack + boardFront) / 2;
  r.body({
    name: 'toy board', at: [0, 0, 0], fixed: true, color: TOY_STAND, restitution: 0, friction: 0.8,
    parts: [
      part.box([boardWidth, BASE_THICKNESS, boardDepth], { at: [frameMiddleX, SILL_TOP + BASE_THICKNESS / 2, boardMiddleZ] }),
      part.box([boardWidth, BOARD_RIM, RIM_THICKNESS], { at: [frameMiddleX, BASE_TOP + BOARD_RIM / 2, boardFront - RIM_THICKNESS / 2] }),
    ],
  });

  // The stand: a post stopping short of the plank under the pin, and a bracket behind the plank with the pin (drawn).
  const postTop = PIVOT_Y - 0.06;
  const stand = r.body({
    name: 'toy stand', at: [PIVOT_X, 0, PIVOT_Z], fixed: true, color: TOY_STAND,
    parts: [
      part.box([0.03, postTop - BASE_TOP, 0.03], { at: [0, (postTop + BASE_TOP) / 2, 0] }),
      part.box([0.04, PIVOT_Y + 0.025 - (postTop - 0.02), 0.012], { at: [0, (PIVOT_Y + 0.025 + postTop - 0.02) / 2, -PLANK_DEPTH / 2 - 0.012] }),
      part.cylinder(0.006, 0.03, { at: [0, PIVOT_Y, -PLANK_DEPTH / 2 + 0.004], rot: [90, 0, 0], visualOnly: true }),
    ],
  });

  // The plank, and welded on it the cup at the pea's end (right) and the tray at the block's end (left).
  const plank = r.body({
    name: 'toy seesaw', at: [PIVOT_X, PIVOT_Y, PIVOT_Z], mass: PLANK_KG, color: TOY_WOOD, friction: 0.7, ccd: true,
    parts: [part.box([PLANK_LENGTH, PLANK_THICKNESS, PLANK_DEPTH])],
  });
  r.hinge(stand, plank, { at: [PIVOT_X, PIVOT_Y, PIVOT_Z], axis: [0, 0, 1], limits: [-SWING - 0.03, SWING + 0.03], friction: 0.015 });
  const cup = r.body({
    name: 'toy cup', at: [PIVOT_X + ARM, PIVOT_Y, PIVOT_Z], mass: CUP_KG, color: TOY_BLUE, friction: 0.7,
    parts: [
      ...ring({ radius: CUP_INNER + CUP_WALL, foot: PLANK_TOP, height: CUP_HEIGHT, thickness: CUP_WALL, count: 12, centre: [0, 0] }),
      ...ring({ radius: COLLAR_INNER + 0.006, foot: PLANK_TOP, height: COLLAR_HEIGHT, thickness: 0.006, count: 10, centre: [0, 0] }),
    ],
  });
  r.weld(plank, cup);
  const blockTray = r.body({
    name: 'toy tray', at: [PIVOT_X - ARM, PIVOT_Y, PIVOT_Z], mass: TRAY_KG, color: TOY_BLUE, friction: 0.7,
    parts: tray({ inner: TRAY_INNER, wall: TRAY_WALL, height: TRAY_HEIGHT, floor: TRAY_FLOOR, foot: PLANK_TOP }),
  });
  r.weld(plank, blockTray);

  // The stops: a post under each arm that meets the plank at the end of its swing and stops it dead.
  const stopAlong = ARM - 0.05;
  const stopTop = PIVOT_Y - stopAlong * trig.sin(SWING) - PLANK_TOP / trig.cos(SWING);
  r.body({
    name: 'toy stops', at: [PIVOT_X, 0, PIVOT_Z], fixed: true, color: TOY_STAND, restitution: 0,
    parts: [-1, 1].map((side) => part.box([0.03, stopTop - BASE_TOP, 0.03], { at: [side * stopAlong * trig.cos(SWING), (stopTop + BASE_TOP) / 2, 0] })),
  });

  // The pea, in its cup; the block, in its box on the sill in front of the stand.
  const peaAt: Vec3 = [PIVOT_X + ARM, PIVOT_Y + PLANK_TOP + COLLAR_HEIGHT + Math.sqrt(PEA_RADIUS ** 2 - COLLAR_INNER ** 2) + 0.001, PIVOT_Z];
  const pea = r.ball({
    name: 'pea', at: peaAt, radius: PEA_RADIUS, mass: PEA_KG, restitution: 0, angularDamping: 2, color: PEA_GREEN,
    carry: true, seatsOnly: 'strict',
  });
  const boxFoot = BASE_TOP;
  r.body({
    name: 'block box', at: [BOX_X, 0, BOX_Z], fixed: true, color: TOY_BLUE,
    parts: tray({ inner: TRAY_INNER, wall: TRAY_WALL, height: TRAY_HEIGHT, floor: TRAY_FLOOR, foot: boxFoot }),
  });
  const blockAt: Vec3 = [BOX_X, boxFoot + TRAY_FLOOR + BLOCK_SIZE / 2 + 0.001, BOX_Z];
  const block = r.box({
    name: 'block', at: blockAt, size: [BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE], mass: BLOCK_KG, color: BLOCK_YELLOW, friction: 0.8,
    carry: true, seatsOnly: 'strict',
  });
  r.seat({ name: 'cup', body: plank, at: peaAt, accepts: [pea], radius: 0.06 });
  r.seat({ name: 'tray', body: plank, at: [PIVOT_X - ARM, PIVOT_Y + PLANK_TOP + TRAY_FLOOR + BLOCK_SIZE / 2 + 0.001, PIVOT_Z], accepts: [block, pea], radius: 0.08, orient: { tolerance: 40 } });
  r.seat({ name: 'box', at: blockAt, accepts: [block, pea], radius: 0.08, holding: block, orient: { tolerance: 40 } });

  // The catch: on a post in front of the plank, its two lips closing round it, so it holds the plank level either way.
  // It slides out towards the room, and the lips leave the plank.
  const catchX = PIVOT_X + CATCH_ALONG, catchZ = PIVOT_Z + PLANK_DEPTH / 2 + 0.03;
  const lowerLipTop = PIVOT_Y - PLANK_TOP, upperLipUnder = PIVOT_Y + PLANK_TOP + 0.0005;
  r.body({
    name: 'toy catch post', at: [catchX, 0, catchZ + 0.015], fixed: true, color: TOY_STAND,
    parts: [part.box([0.03, lowerLipTop - 0.018 - BASE_TOP, 0.025], { at: [0, (lowerLipTop - 0.018 + BASE_TOP) / 2, 0] })],
  });
  const toyCatch = r.body({
    name: 'toy catch', at: [catchX, PIVOT_Y, catchZ], mass: 4, role: 'worked', friction: 0,
    parts: [
      part.box([CATCH_LIP_WIDTH, 0.015, 0.13], { at: [0, lowerLipTop - 0.0075 - PIVOT_Y, -0.005] }),
      part.box([CATCH_LIP_WIDTH, 0.012, 0.07], { at: [0, upperLipUnder + 0.006 - PIVOT_Y, -0.035] }),
      part.box([CATCH_LIP_WIDTH, upperLipUnder + 0.012 - (lowerLipTop - 0.015), 0.015], { at: [0, (upperLipUnder + 0.012 + lowerLipTop - 0.015) / 2 - PIVOT_Y, 0.0075] }),
    ],
  });
  r.slide(r.room, toyCatch, {
    at: [catchX, PIVOT_Y, catchZ], axis: [0, 0, 1], stops: [0, CATCH_TRAVEL],
    handle: { name: 'toy catch', at: [0, 0, 0.016], normal: [0, 0, 1] },
  });

  // The toy shelf, on a post behind the plank: a floor over the pin, a low lip on the pea's side, a tall back on the
  // block's and low sides.
  const shelfX0 = PIVOT_X + SHELF_BACK, shelfX1 = PIVOT_X + SHELF_NEAR, shelfY = PIVOT_Y + SHELF_FLOOR;
  const shelfWidth = shelfX1 - shelfX0, shelfDepth = SHELF_Z_FRONT - SHELF_Z_BACK;
  const shelfMiddleX = (shelfX0 + shelfX1) / 2, shelfMiddleZ = (SHELF_Z_BACK + SHELF_Z_FRONT) / 2;
  r.body({
    name: 'toy shelf', at: [0, 0, 0], fixed: true, color: TOY_BLUE, restitution: 0, friction: 0.8,
    parts: [
      part.box([shelfWidth, 0.012, shelfDepth], { at: [shelfMiddleX, shelfY - 0.006, shelfMiddleZ] }),
      part.box([0.01, SHELF_LIP, shelfDepth], { at: [shelfX1 - 0.005, shelfY + SHELF_LIP / 2, shelfMiddleZ] }),
      part.box([0.01, SHELF_BACK_HEIGHT, shelfDepth], { at: [shelfX0 + 0.005, shelfY + SHELF_BACK_HEIGHT / 2, shelfMiddleZ] }),
      ...[SHELF_Z_BACK + 0.005, SHELF_Z_FRONT - 0.005].map((z) => part.box([shelfWidth, 0.02, 0.01], { at: [shelfMiddleX, shelfY + 0.01, z] })),
      part.box([0.025, shelfY - 0.012 - BASE_TOP, 0.02], { at: [PIVOT_X - 0.1, (shelfY - 0.012 + BASE_TOP) / 2, SHELF_Z_BACK - 0.01], color: TOY_STAND }),
    ],
  });
}

const abilities = [...(scaleAndShelf.abilities ?? []), 'analogy' as const];

export default defineRoom({
  ...scaleAndShelf,
  id: 'scale-and-shelf-toy',
  number: 287,
  abilities,
  build(r, v) {
    scaleAndShelf.build(r, v);
    buildToy({ r });
  },
});
