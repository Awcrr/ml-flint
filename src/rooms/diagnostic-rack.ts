//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hook and rack: a hook on a bench by the player, and a rack on the back wall with the hook's outline on its shelf. A
// tutorial room, won in seconds, for learning the controls rather than a puzzle.
//
// It exercises putting a tool down. A click takes the hook, as it takes any piece (Crate and table); carrying it, a
// person's click and right click make its strokes (Pole and ball, Hook and bucket), so a person puts it down by holding
// the click, the crosshair where it should go, until the bar fills, and an agent by a right click, as with any piece,
// its push and pull being the strokes. The hook goes into a seat on the shelf, aimed anywhere along it, and lies along
// the shelf with its barb hanging past the shelf's right end. It is a room of its own, after Hook and bucket.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room but the last does:
// its goal teaches in words how a tool goes down, and nothing in a room can show a control.

import { defineRoom, part } from '../core/builder.ts';

/** The bench the hook starts on, ahead of the player to the right, its top, and its top's size across and along. */
const BENCH_AT: [number, number] = [0.9, -1.0], BENCH_TOP = 0.6;
const BENCH_TOP_SIZE: [number, number] = [0.35, 1.2];
/** The room's back wall, which the rack hangs on, and the rack's shelf: its top, its depth out from the wall. */
const BACK = -2.5;
const SHELF_TOP = 1.0, SHELF_DEPTH = 0.22;
/**
 * Where the hook lies on the shelf, its middle (the seat and its outline): the shelf runs from 0.35 m left of it to
 * 0.5 m right, so that the barb, 0.58 m right of the middle, hangs past the shelf's end.
 */
const REST_X = -0.7;
const SHELF_LEFT = 0.35, SHELF_RIGHT = 0.5;
/** The hook's shaft, square, and how far its barb hangs down. */
const SHAFT = 0.035, BARB = 0.12;
/** The rack's wood, plain, so that the hook's outline stands out on its shelf. */
const WOOD = '#8b6a4a';

export default defineRoom({
  id: 'diagnostic-rack',
  number: 9,
  title: 'Hook and rack',
  group: 'Tutorial',
  abilities: [],
  goal: 'Put the hook on its outline on the rack. While you carry the hook, a push or a pull makes a stroke with it, and a right click puts it down (for a person, holding the click until the bar fills).',
  keepsGoal: 'A tutorial room: its goal teaches in words how a tool goes down, by a right click and for a person by a click held, which nothing in a room can show.',
  lesson: 'Put the hook on its outline on the rack. Click the hook to pick it up. A quick click with a tool makes a stroke, so to put the hook down, hold the click with the crosshair on the rack until the bar fills.',
  notes: 'A click takes the hook. Carrying it, a push or a pull makes a stroke with it, and a right click puts it down where the crosshair is.',
  palette: 'workshop',
  size: [6, 3, 5],
  spawn: { at: [0.2, 1.0], look: [-0.1, 0.9, -1.5] },
  solution: [{ take: 'hook' }, { put: 'hook', on: 'rack' }],
  build(r) {
    // The bench by the player, and the hook lying along it, its barb hanging down past the bench's far end, as in Hook
    // and bucket.
    r.body({
      name: 'bench', at: [BENCH_AT[0], BENCH_TOP, BENCH_AT[1]], fixed: true, friction: 0.9,
      parts: [
        part.box([BENCH_TOP_SIZE[0], 0.04, BENCH_TOP_SIZE[1]], { at: [0, -0.02, 0] }),
        ...[-0.5, 0.5].map((alongZ) => part.box([0.3, BENCH_TOP - 0.04, 0.05], { at: [0, -0.04 - (BENCH_TOP - 0.04) / 2, alongZ] })),
      ],
    });
    const hookParts = [
      part.box([0.9, SHAFT, SHAFT], { at: [0.15, 0, 0] }),
      part.box([SHAFT, BARB, SHAFT], { at: [0.5825, -(BARB - SHAFT) / 2, 0] }),
    ];
    const hook = r.body({
      name: 'hook', at: [BENCH_AT[0], BENCH_TOP + SHAFT / 2 + 0.001, BENCH_AT[1] - 0.08], rot: [0, 90, 0], mass: 0.6, tool: { drop: 0.15 }, color: 4,
      parts: hookParts,
    });
    // The rack on the back wall: a board against the wall, rising from a narrow shelf on two small brackets. Its origin
    // is where the hook lies, on the shelf's top, so that a put on the rack aims there.
    const shelfMiddle = (SHELF_RIGHT - SHELF_LEFT) / 2, shelfLength = SHELF_LEFT + SHELF_RIGHT;
    const restZ = BACK + SHELF_DEPTH / 2;
    r.body({
      name: 'rack', at: [REST_X, SHELF_TOP, restZ], fixed: true, friction: 0.9, color: WOOD,
      parts: [
        part.box([shelfLength, 0.04, SHELF_DEPTH], { at: [shelfMiddle, -0.02, 0] }),
        part.box([shelfLength, 0.64, 0.02], { at: [shelfMiddle, 0.28, -SHELF_DEPTH / 2 + 0.01] }),
        ...[-SHELF_LEFT + 0.1, SHELF_RIGHT - 0.1].map((alongX) => part.box([0.03, 0.12, SHELF_DEPTH - 0.06], { at: [alongX, -0.1, -0.02] })),
      ],
    });
    const rest: [number, number, number] = [REST_X, SHELF_TOP + SHAFT / 2 + 0.002, restZ];
    // Taken any way round, as the hook is carried pointing where the player looks, and laid along the shelf: which way
    // the hook lies is not what the room teaches.
    r.seat({ name: 'hook rest', at: rest, accepts: [hook], radius: 0.3, orient: 'any' });
    r.goal(r.outline(hook, { at: rest }));
  },
});
