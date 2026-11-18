//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sliding block: a block on a rail, three stops short of its outline. A tutorial room, won in seconds, for learning
// the controls rather than a puzzle.
//
// It exercises dragging a part, after Lever row's click: a person presses on the block and moves the mouse along the
// rail, and it steps a stop for as far as the hand goes, three to the outline (see Player.grab); a click let go without a
// drag leaves it where it is, with a note to drag it, since it has more than two stops. Its lesson says so. An agent,
// which has no drag, clicks it a stop at a time, Shift five (past the outline, one stop short of the end of the rail,
// past which a click is refused), and right-clicks it back, as its notes say. The highlight, the T-handle and the
// outline are the same as in any room.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room but the last does:
// its goal says in words what a drawn outline asks, which every room after it leans on.

import { defineRoom, part } from '../core/builder.ts';

const Z = -1;
const STEP = 0.3;
const START = -0.9;
const Y = 0.17; // the block's middle: it rides just clear of the floor

export default defineRoom({
  id: 'diagnostic-slide',
  number: 2,
  title: 'Sliding block',
  group: 'Tutorial',
  abilities: [],
  goal: 'Move the block onto its outline.',
  keepsGoal: 'A tutorial room: its goal says in words what a drawn outline asks, which every room after it leans on.',
  lesson: 'Drag the block onto its outline. Press the mouse button on the block, hold the button down, and move the mouse in the direction the block should go. Release the button when the block reaches the outline.',
  notes: 'A click moves the block one stop along the rail, away from where you click it; a right click moves it the other way.',
  palette: 'meadow',
  size: [6, 3, 5],
  spawn: { at: [0, 1.2], look: [0, 0.3, Z] },
  solution: [{ click: 'block', times: 3 }],
  build(r) {
    // The rail: two low bars either side of the block's path, which it never touches.
    for (const dz of [-0.26, 0.26]) r.box({ at: [0, 0.02, Z + dz], size: [2.4, 0.04, 0.05], fixed: true });
    const block = r.body({ name: 'block', at: [START, Y, Z], mass: 4, role: 'worked', parts: [part.box([0.4, 0.3, 0.4])] });
    r.slide(r.room, block, {
      at: [START, Y, Z], axis: [1, 0, 0], stops: Array.from({ length: 7 }, (_, i) => i * STEP), start: 0,
      stiffness: 1200, damping: 200, maxForce: 150, handle: { name: 'block', at: [0, 0, 0.2], normal: [0, 0, 1] },
    });
    r.goal(r.outline(block, { at: [START + 3 * STEP, Y, Z] }));
  },
});
