//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plank and trestles: a plank on the floor pointing at two trestles, which it spans only turned across them. A tutorial
// room, won in seconds, for learning the controls rather than a puzzle.
//
// It exercises turning a carried piece about the vertical. The plank lies along the line from the player to the
// trestles, square to how it must lie across them, and a carried piece keeps its turn in the room as the player turns
// or walks (Sim.turnCarried is the only thing that turns it), so facing another way never turns it: it has to be turned
// in the hand, a quarter turn: held E and the mouse moved sideways, six steps of 15 degrees or one with Shift. Aimed
// across the trestles unturned, its pale copy is red there and the put is refused (wrong way round); aimed elsewhere it
// goes down there, along a trestle's top or on the floor between them, and the room stays shut. The seat over the
// trestles takes it at any half turn (either face up, either end first), so a quarter turn either way does. What else
// works: tilts and rolls that leave it lying flat across, which take three quarter turns where one turn does.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room but the last does:
// its goal teaches in words turning a carried piece, a quarter turn at once with Shift, and nothing in a room can show a
// key. Its lesson says how a person turns one: E held and the mouse moved sideways (the gimbal shows it as it goes).

import { defineRoom, part } from '../core/builder.ts';

/** How high the trestles' tops stand, and where their middle is. */
const TRESTLE_TOP = 0.62;
const TRESTLES_Z = -1.2;
/** How far each trestle stands from the middle, along the plank's span. */
const TRESTLE_X = 0.55;
/** The plank: long along its own x, thin along its y. */
const PLANK: [number, number, number] = [1.6, 0.04, 0.24];

/** A trestle's parts, about its top's middle: a top beam square to the plank, and two splayed legs at each end. */
const trestleParts = () => {
  const beam = part.box([0.08, 0.06, 0.6], { at: [0, -0.03, 0] });
  const legs = [-0.25, 0.25].flatMap((legZ) => [-1, 1].map((side) =>
    part.box([0.05, TRESTLE_TOP - 0.03, 0.05], { at: [side * 0.07, -(TRESTLE_TOP + 0.03) / 2, legZ], rot: [0, 0, side * 8] })));
  return [beam, ...legs];
};

export default defineRoom({
  id: 'diagnostic-turn',
  number: 5,
  title: 'Plank and trestles',
  group: 'Tutorial',
  abilities: [],
  goal: 'Lay the plank across both trestles. Turn the plank a quarter turn while you carry it. With Shift, each turn is a quarter turn.',
  keepsGoal: 'A tutorial room: its goal teaches in words turning a carried piece, a quarter turn at once with Shift; nothing in a room can show a key.',
  lesson: 'Lay the plank across both trestles. First you must turn the plank a quarter turn. While you carry it, hold E and move the mouse left or right. Hold Shift as well to turn the plank a quarter turn at a time.',
  notes: 'A click takes the plank and a click puts it down. A carried piece keeps its turn as you look about; it turns only when you turn it.',
  palette: 'workshop',
  size: [6, 3, 5],
  spawn: { at: [0, 1.9], look: [0, 0.3, -0.8] },
  solution: [{ take: 'plank' }, { put: 'plank', at: [0, TRESTLE_TOP, TRESTLES_Z], rot: [0, 0, 0] }],
  build(r) {
    for (const [name, side] of [['left trestle', -1], ['right trestle', 1]] as const) {
      r.body({ name, at: [side * TRESTLE_X, TRESTLE_TOP, TRESTLES_Z], fixed: true, friction: 0.9, parts: trestleParts() });
    }
    // On the floor between the player and the trestles, pointing at them.
    const plank = r.box({
      name: 'plank', at: [0, PLANK[1] / 2, -0.05], rot: [0, 90, 0], size: PLANK, mass: 3, carry: true, color: 2, friction: 0.9,
    });
    const across: [number, number, number] = [0, TRESTLE_TOP + PLANK[1] / 2 + 0.002, TRESTLES_Z];
    r.seat({ name: 'across the trestles', at: across, accepts: [plank], radius: 0.12 });
    r.goal(r.outline(plank, { at: across }));
  },
});
