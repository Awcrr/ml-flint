//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gear and axle: a gear lying flat on a bench, and an axle standing out level from a post toward the player. A
// tutorial room, won in seconds, for learning the controls rather than a puzzle.
//
// It exercises tilting a carried piece. The gear lies on its face, its axis upright, and the axle points along the line
// of sight from where the player starts, so the gear goes on only stood up on its edge, facing the player: tilted a
// quarter turn forward or back (held E and the mouse moved up or down: six tilts of 15 degrees, or one with Shift).
// Turning it about the vertical does nothing for a gear lying flat, and aimed at the axle as it is, its pale copy is
// red there, flat, and the put is refused (wrong way round): a seat takes a piece only the way round it fits. A roll
// stands it up too, but square to the axle from where the player starts; facing the axle from the side, a roll stands
// it up onto it and a tilt does not. Taken up, the gear keeps its turn in the room as the player turns, so either works
// from where it fits. It goes on either face first, at any angle about the axle, and turns freely there.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room but the last does:
// its goal teaches in words tilting a carried piece up onto its edge, and nothing in a room can show a key. Its lesson
// says how a person tilts one: E held and the mouse moved up or down.

import { defineRoom, part } from '../core/builder.ts';

/** The axle's middle line: where it stands out of the post, how high, and where the gear's middle plane sits on it. */
const AXLE_X = 0.5;
const AXLE_HEIGHT = 1.0;
const POST_FRONT_Z = -1.36;
const GEAR_PLANE_Z = -1.2;
/** The gear: its pitch radius, thickness and teeth. */
const GEAR_RADIUS = 0.16;
const GEAR_THICKNESS = 0.04;
const GEAR_TEETH = 14;
/** The bench the gear lies on: its top's middle, and how high. */
const BENCH: [number, number] = [-0.9, -0.7];
const BENCH_TOP = 0.75;
const IRON = '#4a4d55';

export default defineRoom({
  id: 'diagnostic-tilt',
  number: 6,
  title: 'Gear and axle',
  group: 'Tutorial',
  abilities: [],
  goal: 'Put the gear on its axle. The gear lies flat, so tilt it up onto its edge while you carry it. With Shift, each tilt is a quarter turn.',
  keepsGoal: 'A tutorial room: its goal teaches in words tilting a carried piece up onto its edge, a quarter turn at once with Shift; nothing in a room can show a key.',
  lesson: 'Put the gear on its axle. The gear lies flat, so you must stand it on its edge. While you carry it, hold E and move the mouse up or down. Hold Shift as well to tilt the gear a quarter turn at a time.',
  notes: 'A click takes the gear and a click puts it down. A gear goes on its axle only stood up, facing along it.',
  palette: 'orchard',
  size: [6, 3, 5],
  spawn: { at: [0, 1.5], look: [0, 0.85, -1] },
  solution: [{ take: 'gear' }, { put: 'gear', at: [AXLE_X, AXLE_HEIGHT, GEAR_PLANE_Z], rot: [90, 0, 0] }],
  build(r) {
    r.body({
      name: 'bench', at: [BENCH[0], 0, BENCH[1]], fixed: true, friction: 0.9,
      parts: [
        part.box([0.8, 0.04, 0.5], { at: [0, BENCH_TOP - 0.02, 0] }),
        ...[-0.35, 0.35].flatMap((legX) => [-0.2, 0.2].map((legZ) => part.box([0.05, BENCH_TOP - 0.04, 0.05], { at: [legX, (BENCH_TOP - 0.04) / 2, legZ] }))),
      ],
    });
    // The post, its foot on the floor, and the axle out of its face: it ends just short of the gear's plane, so the gear's
    // disc never meets it, and the gear's hub, which is only drawn, reaches back over its end.
    const axleLength = GEAR_PLANE_Z - GEAR_THICKNESS / 2 - 0.004 - POST_FRONT_Z;
    const post = r.body({
      name: 'post', at: [AXLE_X, 0, POST_FRONT_Z - 0.06], fixed: true,
      parts: [
        part.box([0.12, AXLE_HEIGHT + 0.25, 0.12], { at: [0, (AXLE_HEIGHT + 0.25) / 2, 0] }),
        part.box([0.4, 0.04, 0.4], { at: [0, 0.02, 0] }),
        part.cylinder(0.022, axleLength, { at: [0, AXLE_HEIGHT, 0.06 + axleLength / 2], rot: [90, 0, 0], color: IRON }),
      ],
    });
    // Lying on its face on the bench, its axis upright.
    const gear = r.body({
      name: 'gear', at: [BENCH[0], BENCH_TOP + GEAR_THICKNESS / 2 + 0.001, BENCH[1]], mass: 0.8, carry: true, role: 'loose', color: 3,
      parts: [
        part.gear(GEAR_RADIUS, GEAR_THICKNESS, GEAR_TEETH),
        part.cylinder(0.04, GEAR_THICKNESS + 0.03, { color: IRON, visualOnly: true }),
      ],
    });
    const onTheAxle: [number, number, number] = [AXLE_X, AXLE_HEIGHT, GEAR_PLANE_Z];
    r.seat({ name: 'axle', body: post, at: onTheAxle, rot: [90, 0, 0], attach: 'hinge', axis: [0, 0, 1], accepts: [gear] });
    r.goal(r.outline(gear, { at: onTheAxle, rot: [90, 0, 0] }));
  },
});
