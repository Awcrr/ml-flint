//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hook and bucket: a bucket in a bay at the back of a table, a painted patch on the table in front of it, and a hook on
// a bench by the player. A tutorial room, won in seconds, for learning the controls rather than a puzzle.
//
// It exercises a tool's pull. The bucket is not a piece: a click on it takes nothing, so only the hook moves it. Its far
// side stands against a batten, the bay's side boards stand close round it, and the back wall is behind, so no stroke
// gets behind it but over the top, and nothing pushes it out: a thrust (a click, an agent's push) aimed at it strikes it
// and stalls, and one aimed over it goes over and comes back the same way, catching nothing. Carrying the hook, a right
// click (an agent's pull) reaches it out toward the crosshair, dips its barb 15 cm and draws it back level toward the
// player, back to where it was held; aimed just past the bucket, over its handle (lying back on its far rim), the barb
// drops behind the far side and drags the bucket out by it, 25 to 55 cm, onto the patch. The table stands at the height
// of the hand, so the hook goes out nearly level. Its tip gets 1.1 m from the hand: from where the player starts, about
// 2.7 m from the bucket, a stroke aimed at the bucket is refused as too far (one aimed past it, at the wall, goes out and
// catches nothing), and from the table's edge, or up to about 30 cm back from it, a pull reaches.
//
// An agent's right_click with the hook carried puts it down, as a right click with any piece does; only its pull is the
// hook's pull. So the goal names the stroke first and the person's click after it.
//
// It is won once the bucket is on the patch, the hook still carried.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room but the last does:
// its goal teaches in words a hook's pull and where to aim it, and nothing in a room can show a control.

import { defineRoom, part } from '../core/builder.ts';

/** The room's back wall, which the table stands against, and the table: its top, its width and its front edge. */
const BACK = -3;
const TABLE_TOP = 0.8, TABLE_WIDTH = 1.2, TABLE_FRONT = -1.4;
/** The bay at the table's back: the room between its two side boards, how far they stand out from the back wall, how
 * high they stand over the table, and how thick they are. */
const BAY_WIDTH = 0.46, BAY_DEPTH = 0.55, BAY_HEIGHT = 0.45, BAY_BOARD = 0.04;
/** The bucket: its size across, its height, and where its middle starts, in the bay. */
const BUCKET_SIZE = 0.36, BUCKET_HEIGHT = 0.18;
const BUCKET_START: [number, number] = [0, BACK + 0.55];
/**
 * A batten across the bay behind the bucket, which a thrust drives it back against, leaving room behind its handle for
 * the barb.
 */
const BATTEN_AT = BACK + 0.35;
/** The patch it is to be dragged onto, on the table in front of the bay. */
const PATCH_AT: [number, number] = [0, -2.05], PATCH_SIZE = 0.5;
/** The bench the hook lies on, by the player, and its top. */
const BENCH_AT: [number, number] = [1.1, -0.5], BENCH_TOP = 0.6;

export default defineRoom({
  id: 'diagnostic-hook',
  number: 8,
  title: 'Hook and bucket',
  group: 'Tutorial',
  abilities: [],
  goal: 'Use the hook to pull the bucket out of its bay and onto the painted patch. While you carry the hook, a pull (a right click) reaches it out, dips it, and draws it back toward you. Stand at the table and aim just past the bucket.',
  keepsGoal: 'A tutorial room: its goal teaches in words a hook\'s pull and where to aim it; nothing in a room can show a control.',
  lesson: 'Use the hook to pull the bucket out of its bay and onto the painted patch. Pick up the hook, stand at the table, and aim just past the bucket. Right-click to make the hook reach out, dip, and pull back toward you.',
  notes: 'The bucket cannot be taken. The hook\'s barb, gone out over the bucket and dipped behind it, drags it back toward you as far as the hook was held. Its tip reaches about 1.1 m from your hand. A thrust does not move the bucket.',
  palette: 'workshop',
  size: [6, 3, 6],
  spawn: { at: [0.7, 0.2], look: [0.5, 0.65, -2.4] },
  solution: [
    { take: 'hook' },
    { hook: 'hook', stand: [0, -1.0], at: [0, TABLE_TOP + 0.3, BUCKET_START[1] - BUCKET_SIZE / 2 - 0.06] },
  ],
  build(r) {
    // The table against the back wall, on four legs.
    const tableDepth = TABLE_FRONT - BACK, tableMiddle = (TABLE_FRONT + BACK) / 2;
    r.body({
      name: 'table', at: [0, TABLE_TOP, tableMiddle], fixed: true, friction: 0.6,
      parts: [
        part.box([TABLE_WIDTH, 0.05, tableDepth], { at: [0, -0.025, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.06, TABLE_TOP - 0.05, 0.06], {
          at: [sideX * (TABLE_WIDTH / 2 - 0.05), -0.05 - (TABLE_TOP - 0.05) / 2, sideZ * (tableDepth / 2 - 0.05)],
        }))),
      ],
    });
    // The bay: two side boards standing up from the table at its back, either side of the bucket, so that no stroke
    // reaches in behind it from the side.
    const boardX = BAY_WIDTH / 2 + BAY_BOARD / 2;
    r.body({
      name: 'bay', at: [0, TABLE_TOP, BACK + BAY_DEPTH / 2], fixed: true, color: 1,
      parts: [-1, 1].map((side) => part.box([BAY_BOARD, BAY_HEIGHT, BAY_DEPTH], { at: [side * boardX, BAY_HEIGHT / 2, 0] })),
    });
    r.box({ name: 'batten', at: [0, TABLE_TOP + 0.02, BATTEN_AT], size: [BAY_WIDTH, 0.04, 0.04], fixed: true, color: 1 });
    // The bucket, its far side against the batten, and its handle (a bail) hinged at the rim and lying back on the far rim.
    const halfSize = BUCKET_SIZE / 2;
    const bucket = r.body({
      name: 'bucket', at: [BUCKET_START[0], TABLE_TOP + BUCKET_HEIGHT / 2, BUCKET_START[1]], mass: 2, friction: 0.3, color: 2,
      parts: [
        part.box([BUCKET_SIZE, 0.02, BUCKET_SIZE], { at: [0, 0.01 - BUCKET_HEIGHT / 2, 0] }),
        part.box([BUCKET_SIZE, BUCKET_HEIGHT, 0.02], { at: [0, 0, halfSize - 0.01] }),
        part.box([BUCKET_SIZE, BUCKET_HEIGHT, 0.02], { at: [0, 0, -halfSize + 0.01] }),
        part.box([0.02, BUCKET_HEIGHT, BUCKET_SIZE - 0.04], { at: [halfSize - 0.01, 0, 0] }),
        part.box([0.02, BUCKET_HEIGHT, BUCKET_SIZE - 0.04], { at: [-halfSize + 0.01, 0, 0] }),
      ],
    });
    const handleAt: [number, number, number] = [BUCKET_START[0], TABLE_TOP + BUCKET_HEIGHT - 0.01, BUCKET_START[1]];
    const bail = r.body({
      name: 'bail', at: handleAt, rot: [-20, 0, 0], mass: 0.15, color: 3,
      parts: [
        part.box([0.015, 0.16, 0.015], { at: [halfSize + 0.01, 0.08, 0] }),
        part.box([0.015, 0.16, 0.015], { at: [-halfSize - 0.01, 0.08, 0] }),
        part.box([BUCKET_SIZE + 0.035, 0.015, 0.015], { at: [0, 0.16, 0] }),
      ],
    });
    r.hinge(bucket, bail, { at: handleAt, axis: [1, 0, 0], limits: [-1.1, 1.8], friction: 0.05 });
    // The bench by the player, and the hook lying along it: a pole with a barb hanging down from its tip, over the
    // bench's far end.
    r.body({
      name: 'bench', at: [BENCH_AT[0], BENCH_TOP, BENCH_AT[1]], fixed: true, friction: 0.9,
      parts: [
        part.box([0.35, 0.04, 1.2], { at: [0, -0.02, 0] }),
        ...[-0.5, 0.5].map((alongZ) => part.box([0.3, BENCH_TOP - 0.04, 0.05], { at: [0, -0.04 - (BENCH_TOP - 0.04) / 2, alongZ] })),
      ],
    });
    r.body({
      name: 'hook', at: [BENCH_AT[0], BENCH_TOP + 0.018, BENCH_AT[1] - 0.08], rot: [0, 90, 0], mass: 0.6, tool: { drop: 0.15 }, color: 4,
      parts: [
        part.box([0.9, 0.035, 0.035], { at: [0.15, 0, 0] }),
        part.box([0.035, 0.12, 0.035], { at: [0.5825, -0.0425, 0] }),
      ],
    });
    // The bucket counts as on the patch with its middle anywhere over it.
    r.goal(r.zone({ name: 'patch', at: [PATCH_AT[0], TABLE_TOP + 0.1, PATCH_AT[1]], size: [PATCH_SIZE, 0.2, PATCH_SIZE] }).holds(bucket));
  },
});
