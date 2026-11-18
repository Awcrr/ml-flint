//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Flag winch: a flag on a pole, hoisted by a cord that runs up over a pulley at the pole's top and down to a winch
// at its foot. A tutorial room, won in seconds, for learning the controls rather than a puzzle.
//
// It exercises winding a part on and on: each stop of the winch's crank is a twelfth of a turn and winds the flag up
// 5 cm, and the flag's outline is 25 stops up. A person drags the crank round, as many stops as the hand takes it (see
// Player.grab), where Shift does nothing. For an agent it is Shift's room: a click turns the crank one stop and a
// Shift-click five, so five Shift-clicks put the flag there where single clicks take 25, as its notes say. The goal,
// which both are given, names neither control. The crank turns on five stops past the outline, so winding too far
// overshoots it, and winding back (dragged the other way, or an agent's right click) lets the flag down.
//
// The cord is a cable on a drum, the flag on a guide up the pole's face, so it rises
// straight and hangs still at each stop, held by the drum's motor; its outline takes it within 2 cm up or down, less
// than half a stop, so it holds only at the 25th.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room does: its goal
// says in words how far up the outline is and that the crank winds on past it.

import { defineRoom, part } from '../core/builder.ts';

/** The upright plane the drum, the cord and the flag's guide lie in, and the pole's middle across the room. */
const PLANE_Z = -1.3;
const POLE_X = 0.12;
/** The pulley at the pole's top: its middle's height and its radius. The cord goes up its left side, down its right. */
const PULLEY_HEIGHT = 2.55;
const PULLEY_RADIUS = 0.05;
/** The crank's stops: a twelfth of a turn each, the outline 25 of them up and five more past it. */
const STOP_ANGLE = Math.PI / 6;
const STOPS_TO_OUTLINE = 25;
const STOPS_PAST_OUTLINE = 5;
/** The drum's radius, so that a stop winds in 5 cm of cord, and where its axle stands. */
const RISE_PER_STOP = 0.05;
const DRUM_RADIUS = RISE_PER_STOP / STOP_ANGLE;
const DRUM_HEIGHT = 1.0;
const DRUM_X = POLE_X - PULLEY_RADIUS - DRUM_RADIUS;
/** The flag's carriage on its guide: where its middle starts, and the eye on its top that the cord is tied to. */
const FLAG_START_HEIGHT = 0.7;
const CARRIAGE_HALF_HEIGHT = 0.05;
const EYE_X = POLE_X + PULLEY_RADIUS;

export default defineRoom({
  id: 'diagnostic-shift',
  number: 3,
  title: 'Flag winch',
  group: 'Tutorial',
  abilities: [],
  goal: 'Use the crank to raise the flag to its outline. The outline is 25 stops up, and the crank can raise the flag five stops past it.',
  keepsGoal: 'A tutorial room: its goal says in words how far up the outline is and that the crank winds on past it, for a player learning to wind a part on and on before the puzzle rooms.',
  lesson: 'Raise the flag to its outline by dragging the crank. Press the mouse button on the crank, hold it down, and keep moving the mouse in one direction. You do not need to move the mouse in circles. The crank can raise the flag past the outline, so drag the other way if the flag goes too high.',
  notes: 'A click turns the crank one stop and winds the flag up 5 cm; Shift with a click turns it five stops. A right click winds it back down.',
  palette: 'harbour',
  size: [5, 3, 5],
  spawn: { at: [0.3, 1.4], look: [0.05, 1.3, PLANE_Z] },
  solution: [{ click: 'crank', times: STOPS_TO_OUTLINE }],
  build(r) {
    const iron = '#4a4d55';
    // The pole, standing behind the plane of the cord, with the pulley on a bracket at its top; and the winch's post
    // beside its foot, a bracket at its top carrying the drum's axle.
    const frame = r.body({
      name: 'frame', at: [0, 0, 0], fixed: true,
      parts: [
        part.cylinder(0.03, PULLEY_HEIGHT + 0.12, { at: [POLE_X, (PULLEY_HEIGHT + 0.12) / 2, PLANE_Z - 0.06] }),
        part.cylinder(0.12, 0.04, { at: [POLE_X, 0.02, PLANE_Z - 0.06] }),
        part.box([0.03, 0.05, 0.07], { at: [POLE_X, PULLEY_HEIGHT, PLANE_Z - 0.03], color: iron }),
        part.cylinder(PULLEY_RADIUS, 0.025, { at: [POLE_X, PULLEY_HEIGHT, PLANE_Z], rot: [90, 0, 0], color: iron, visualOnly: true }),
        part.box([0.12, DRUM_HEIGHT - 0.06, 0.08], { at: [DRUM_X, (DRUM_HEIGHT - 0.06) / 2, PLANE_Z - 0.16] }),
        part.box([0.05, 0.12, 0.12], { at: [DRUM_X, DRUM_HEIGHT, PLANE_Z - 0.12], color: iron }),
      ],
    });

    // The drum, on an axle square to the plane, the crank on its front face. Turning a left click's way it winds the
    // cord in off the pulley.
    const drum = r.body({
      name: 'crank', at: [DRUM_X, DRUM_HEIGHT, PLANE_Z], mass: 2, role: 'worked', angularDamping: 10,
      parts: [
        part.cylinder(DRUM_RADIUS, 0.1, { rot: [90, 0, 0] }),
        ...[-1, 1].map((side) => part.cylinder(DRUM_RADIUS + 0.03, 0.015, { at: [0, 0, side * 0.055], rot: [90, 0, 0] })),
      ],
    });
    const winch = r.hinge(frame, drum, {
      at: [DRUM_X, DRUM_HEIGHT, PLANE_Z], axis: [0, 0, -1],
      stops: Array.from({ length: STOPS_TO_OUTLINE + STOPS_PAST_OUTLINE + 1 }, (_, stop) => stop * STOP_ANGLE), start: 0,
      stiffness: 300, damping: 80, maxForce: 5,
      handle: { name: 'crank', at: [0, 0, 0.065], normal: [0, 0, 1] },
    });

    // The flag: a carriage on a guide up the pole's face, the cloth out to its right, the eye on its top.
    const flag = r.body({
      name: 'flag', at: [POLE_X, FLAG_START_HEIGHT, PLANE_Z], mass: 0.5, role: 'worked',
      parts: [
        part.box([0.08, 2 * CARRIAGE_HALF_HEIGHT, 0.06], { color: iron }),
        part.box([0.42, 0.28, 0.012], { at: [0.25, -0.06, 0], color: '#c23b2e' }),
        part.box([0.025, 0.02, 0.02], { at: [EYE_X - POLE_X, CARRIAGE_HALF_HEIGHT + 0.01, 0], color: iron, visualOnly: true }),
      ],
    });
    r.slide(frame, flag, {
      at: [POLE_X, FLAG_START_HEIGHT, PLANE_Z], axis: [0, 1, 0],
      limits: [-0.005, (STOPS_TO_OUTLINE + STOPS_PAST_OUTLINE) * RISE_PER_STOP + 0.05], friction: 2,
    });

    // The cord: off the drum's right side, up to the pulley, over it and down to the flag's eye.
    r.cable({
      points: [
        [frame, [DRUM_X + DRUM_RADIUS, DRUM_HEIGHT, PLANE_Z]],
        [frame, [POLE_X - PULLEY_RADIUS, PULLEY_HEIGHT, PLANE_Z]],
        [frame, [POLE_X + PULLEY_RADIUS, PULLEY_HEIGHT, PLANE_Z]],
        [flag, [EYE_X, FLAG_START_HEIGHT + CARRIAGE_HALF_HEIGHT + 0.02, PLANE_Z]],
      ],
      drum: { joint: winch, radius: DRUM_RADIUS },
    });

    r.goal(r.outline(flag, { at: [POLE_X, FLAG_START_HEIGHT + STOPS_TO_OUTLINE * RISE_PER_STOP, PLANE_Z], vertical: 0.02 }));
  },
});
