//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lever row: three levers on pedestals in a line going away from the player, about 2, 5 and 7.3 m off. A tutorial
// room, won in seconds, for learning the controls rather than a puzzle, and the tutorial's first: a click, the first thing
// a person tries, works here, and its lesson says so, with the mouse and W A S D, and that an outline shows where a part
// goes, which every room after it leans on.
//
// It exercises reach: a click works whatever the crosshair is on up to 8 m away (REACH in core/body.ts), so all three
// levers are worked from where the player starts, the far one too. A player may take a click to reach only 1 to 3 m
// and walk up to parts after clicks that miss; here the far lever is plainly far, and a click
// on it from the start swings it down. Each lever has two stops, up and down, so it teaches as well that a part with
// two stops goes back on a second click (Player.work's bounce), and that a right click works it back too.
//
// The levers swing sideways, across the line of sight, so each swing shows plainly from the start, and they stand
// staggered left and right so that none hides another. Each has a crossbar 36 cm wide at its top, so the far one is
// a target some 30 pixels across in an agent's frame: a click on any part of a lever works it, but past 4.5 m the
// crosshair must be on it (the help near the crosshair reaches no further, ASSIST_REACH in play/limits.ts).
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room does: its goal
// teaches in words that a click reaches 8 m, which nothing in the room can show.

import { defineRoom, part } from '../core/builder.ts';

const degrees = (angle: number) => (angle * Math.PI) / 180;

/** Where the player's eye starts, along the room's middle line. */
const SPAWN_Z = 4.5;
/** The pivot's height, at the top of each lever's pedestal, and the lever's length from its pivot to its crossbar. */
const PIVOT_HEIGHT = 0.42;
const ARM_LENGTH = 1.0;
/** How far a lever swings from up to down, its top going to the right (degrees). */
const SWING = 75;

/** The levers' accents: none of them the outlines' orange. */
const LEVER_COLORS = [0, 2, 3];

/** Each lever: its name (its handle's), and where its pivot stands on the floor (x, z). */
const LEVERS: readonly { name: string; at: [number, number] }[] = [
  { name: 'near lever', at: [-0.9, 2.6] },
  { name: 'middle lever', at: [0.7, -0.3] },
  { name: 'far lever', at: [-0.25, -2.8] },
];

export default defineRoom({
  id: 'diagnostic-reach',
  number: 1,
  title: 'Lever row',
  group: 'Tutorial',
  abilities: [],
  goal: 'Pull all three levers down, including the far one. A click reaches 8 m, so you can pull every lever from where you stand.',
  keepsGoal: 'A tutorial room: its goal teaches in words that a click reaches 8 m, which nothing in the room can show.',
  lesson: 'Move the mouse to look around, and use the W, A, S, and D keys to walk. Click each lever to pull it down onto its outline. You can click parts up to 8 m away, so you can pull all three levers from where you stand. Click a lever again to push it back up.',
  notes: 'A click swings a lever down onto its outline. A second click, or a right click, puts it back up.',
  palette: 'workshop',
  size: [6, 3, 11],
  spawn: { at: [0, SPAWN_Z], look: [0, 0.9, -1] },
  solution: LEVERS.map(({ name }) => ({ click: name, times: 1 })),
  build(r) {
    const checks = LEVERS.map(({ name, at: [pivotX, pivotZ] }, index) => {
      const pivot: [number, number, number] = [pivotX, PIVOT_HEIGHT, pivotZ];
      // The pedestal, its top just under the pivot, and a boss on its front that the lever turns on.
      const pedestal = r.body({
        name: `${name} pedestal`, at: [pivotX, 0, pivotZ], fixed: true,
        parts: [
          part.box([0.26, PIVOT_HEIGHT - 0.06, 0.26], { at: [0, (PIVOT_HEIGHT - 0.06) / 2, 0] }),
          part.cylinder(0.05, 0.1, { at: [0, PIVOT_HEIGHT, 0], rot: [90, 0, 0], visualOnly: true }),
        ],
      });
      // The lever, its origin at the pivot: an arm with a crossbar across its top, standing up as built.
      const lever = r.body({
        name, at: pivot, mass: 1.5, role: 'worked', color: LEVER_COLORS[index],
        parts: [
          part.box([0.08, ARM_LENGTH, 0.06], { at: [0, ARM_LENGTH / 2, 0] }),
          part.box([0.36, 0.08, 0.08], { at: [0, ARM_LENGTH, 0] }),
        ],
      });
      r.hinge(pedestal, lever, {
        at: pivot, axis: [0, 0, 1], stops: [0, degrees(-SWING)], start: 0,
        stiffness: 400, damping: 40, maxForce: 40,
        handle: { name, at: [0, ARM_LENGTH, 0.04], normal: [0, 0, 1], along: [1, 0, 0], look: 'grip' },
      });
      return r.outline(lever, { at: pivot, rot: [0, 0, -SWING] });
    });
    r.goal(...checks);
  },
});
