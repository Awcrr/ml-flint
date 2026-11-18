//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crate and latch: a hatch high in the back wall, a flap hinged along its foot and held shut by an iron latch bar across
// it, and a crate on the floor across the room. A tutorial room, won in seconds, for learning the controls rather than a
// puzzle.
//
// It exercises the robot as a body with a reach of its own (see core/body.ts): here it reaches only an arm's length
// round itself, and from just below its feet to 42 cm over its 1.78 m head (`reach: { out: 0.9, up: 2.2 }`). The latch
// bar's underside is 2.36 m up, 15 cm past the hand from the floor wherever the robot stands, so a click on it from
// there is refused, and a person and an agent are told "Too far to reach". The crate, 28 cm high, is under the 30 cm the
// robot steps up: carried to the back wall and set down near the latch, it is a step, and from its top the hand gets
// 2.49 m up, 13 cm over the bar's underside. A click then slides the bar along the wall, off the flap, which falls open
// forward onto its stop. Without the crate nothing in the room is a step: the latch is never reached from the floor.
//
// The crate need not go down in one spot. Stood on in its middle, it reaches the bar set against the back wall anywhere
// from 90 cm left of the hatch to 1.2 m right of it, with its middle 60 cm out from the wall from 60 cm left to 1.2 m
// right, and 90 cm out from 30 cm left to 90 cm right; 1.1 m out, nowhere. Where it starts, 2.5 m from the bar, it
// reaches nothing. Under the flap is safe: the flap falls open above a robot standing on the crate, its underside 10 cm
// over the robot's head.
//
// The goal says the arm's length is this room's, unlike most rooms', and that it holds for the crate as for the latch:
// a player carrying notes from room to room could otherwise take the crate refused as too far from 2 to 3 m for a rule
// of every room, that pieces are taken only from about a metre, undoing Lever row's 8 m.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal), as every tutorial room but the last does:
// its goal teaches in words that the robot's reach here is an arm's length and that it steps up onto the crate to reach
// the latch, and nothing in a room can show a reach.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const degrees = (angle: number) => (angle * Math.PI) / 180;

/** The robot's reach: an arm's length round the upright through its feet, and a hand 42 cm over its 1.78 m head. */
const ROBOT_REACH = { out: 0.9, up: 2.2 };
/** The back wall's face. */
const WALL_Z = -3;

/** The flap: across, high and thick, its foot's hinge, and how far it leans forward onto the latch bar as built. */
const FLAP = { width: 0.6, height: 0.5, thickness: 0.03, lean: 4 };
const HINGE: Vec3 = [0, 2.2, WALL_Z + 0.005];

/**
 * The latch bar, across the flap's face; its underside is 2.36 m up, and it stands 12 cm tall so that it is not hard to
 * aim at from below. It slides right along the wall to let the flap go.
 */
const BAR = { left: -0.4, right: 0.9, height: 0.12, depth: 0.05, middleY: 2.42, travel: 0.8 };
/** The flap's front face where the bar crosses it, leaning forward, and the bar's middle 5 mm clear of it. */
const FLAP_FRONT_AT_BAR = HINGE[2] + FLAP.thickness + (BAR.middleY - HINGE[1]) * trig.tan(degrees(FLAP.lean));
const BAR_MIDDLE: Vec3 = [(BAR.left + BAR.right) / 2, BAR.middleY, FLAP_FRONT_AT_BAR + 0.005 + BAR.depth / 2];

/** The crate: 28 cm high, under the robot's 30 cm step, and where it starts, across the room from the hatch. */
const CRATE: Vec3 = [0.6, 0.28, 0.6];
const CRATE_START: [number, number] = [-1.3, -0.6];
/** Where the solution sets it, against the back wall to the right of the hatch, and stands on it. */
const CRATE_PLACE: Vec3 = [0.9, 0, WALL_Z + CRATE[2] / 2 + 0.02];

const IRON = '#4f545c', WOOD = '#a86f43', TRIM = '#7a5232', DARK = '#2c2724';

export default defineRoom({
  id: 'diagnostic-climb',
  number: 11,
  title: 'Crate and latch',
  group: 'Tutorial',
  abilities: [],
  goal: 'Open the hatch. In this room, unlike most rooms, your robot reaches only an arm\'s length, both for the crate and for the latch. It cannot reach the latch from the floor. Put the crate under the latch, step up onto the crate, and click the latch.',
  keepsGoal: 'A tutorial room: its goal teaches in words that the robot\'s reach here is an arm\'s length and that it steps up onto the crate to reach the latch; nothing in a room can show a reach.',
  lesson: 'Open the hatch. In this room your robot can reach only an arm\'s length, so it cannot reach the latch from the floor. Put the crate under the latch, walk onto the crate, and click the latch. Your robot can step onto anything up to 30 cm high.',
  notes: 'Your robot is solid here. It steps up onto a top no more than 30 cm above where it stands, and reaches only an arm\'s length round itself, from a little below its feet to a little above its head. The latch bar slides along the wall, and the hatch drops open once it is off.',
  palette: 'workshop',
  size: [6, 3.2, 6],
  spawn: { at: [1.2, 2.2], look: [-0.3, 1.25, -1.2] },
  body: true,
  reach: ROBOT_REACH,
  solution: [
    { walk: [CRATE_START[0] + 0.75, CRATE_START[1]] }, { take: 'crate' },
    { walk: [CRATE_PLACE[0], -1.6] }, { put: 'crate', at: CRATE_PLACE },
    { walk: [CRATE_PLACE[0], CRATE_PLACE[2] + 0.1] }, { click: 'latch', times: 1 },
  ],
  build(r) {
    // The hatch's opening, painted dark on the wall behind the flap, and the wooden frame round it: only drawn.
    r.body({
      at: [0, HINGE[1] + FLAP.height / 2, WALL_Z], fixed: true,
      parts: [
        part.box([FLAP.width - 0.04, FLAP.height - 0.04, 0.004], { at: [0, 0, 0.002], color: DARK, visualOnly: true, unlined: true }),
        part.box([FLAP.width + 0.12, 0.05, 0.03], { at: [0, FLAP.height / 2 + 0.035, 0.015], color: TRIM, visualOnly: true }),
        part.box([FLAP.width + 0.12, 0.05, 0.03], { at: [0, -FLAP.height / 2 - 0.035, 0.015], color: TRIM, visualOnly: true }),
        ...[-1, 1].map((side) => part.box([0.05, FLAP.height + 0.02, 0.03], {
          at: [side * (FLAP.width / 2 + 0.035), 0, 0.015], color: TRIM, visualOnly: true,
        })),
      ],
    });
    // The flap, hinged along its foot, leaning forward onto the bar as built; let go, it falls open to level.
    const flap = r.body({
      name: 'hatch', at: HINGE, rot: [FLAP.lean, 0, 0], mass: 3,
      parts: [
        part.box([FLAP.width, FLAP.height, FLAP.thickness], { at: [0, FLAP.height / 2, FLAP.thickness / 2], color: WOOD }),
        part.box([0.12, 0.03, 0.02], { at: [0, FLAP.height - 0.08, FLAP.thickness + 0.01], color: IRON, visualOnly: true }),
      ],
    });
    r.hinge(r.room, flap, { at: HINGE, axis: [1, 0, 0], friction: 3, limits: [degrees(-FLAP.lean), degrees(90 - FLAP.lean)] });
    // The latch bar, a body of its own (the reach is held to the body a handle is on), on a clicked slide along the
    // wall: two stops, shut across the flap and slid off it to the right.
    const bar = r.body({
      name: 'bar', at: BAR_MIDDLE, mass: 2, role: 'worked',
      parts: [part.box([BAR.right - BAR.left, BAR.height, BAR.depth], { color: IRON })],
    });
    r.slide(r.room, bar, {
      at: BAR_MIDDLE, axis: [1, 0, 0], stops: [0, BAR.travel], start: 0, stiffness: 1200, damping: 150, maxForce: 60,
      handle: { name: 'latch', at: [(BAR.right - BAR.left) / 2 - 0.08, 0, BAR.depth / 2], normal: [0, 0, 1] },
    });
    // The staples the bar rides in, and the keeper its left end sits in when shut: only drawn.
    r.body({
      at: [0, BAR.middleY, BAR_MIDDLE[2]], fixed: true,
      parts: [BAR.left - 0.03, 0.45, 0.62].map((x) => part.box([0.04, BAR.height + 0.04, BAR.depth + 0.03], {
        at: [x, 0, -0.005], color: IRON, visualOnly: true,
      })),
    });
    r.box({ name: 'crate', at: [CRATE_START[0], CRATE[1] / 2, CRATE_START[1]], size: CRATE, mass: 15, carry: true, color: 3, friction: 0.9 });
    r.goal(r.outline(flap, { at: HINGE, rot: [90, 0, 0], angle: 15 }));
  },
});
