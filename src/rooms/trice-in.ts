//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Davit and chocks: bring a boat hanging outboard from a davit in over the ship's side and set it down in its chocks.
//
// A bulwark crosses the room as the ship's side. A davit stands on deck, two posts and a beam, with an arm
// from each post's head reaching out over the side to a sheave, and a 30 kg boat hangs outboard from the two
// sheaves on falls tied to rings over its ends. Both falls wind onto one winch beside the near post; at the
// start the boat hangs low, its keel below the bulwark's rail. A tricing line runs from an eye on the boat's
// inboard gunwale to a small winch on a post well inboard, at about the boat's height, which stalls above about
// 370 N of pull. The chocks, two V cradles, stand on deck inboard of a strip of deck a little wider than the
// boat, with clear deck beyond them before the davit's posts.
//
// Holding a hanging boat aside takes its weight times the tangent of the falls' slant (a little more, as the
// line pulls down as well as in), so the stalled line holds the falls at much the same slant whatever their
// length, and the longer the falls, the further in that slant carries the boat. Where it starts, the keel is
// below the rail and the line only pins the boat to the bulwark. Hoisted one click, the keel clears the rail
// but the line swings the boat in past the chocks, and it comes down on the inboard cradle's edge or the deck
// beyond. Hoisted 2 to 7 clicks (falls of 2.3 down to 1.8 m), the stall holds it over the chocks, or near
// enough that the V takes it, and paying the falls out sets it down. Hoisted 8 clicks it stalls a little
// short and comes down on the outboard cradle's edge, where a hard pull on the line can still slide it in;
// hoisted further it comes down in the strip or across the rail, where the line only drags it against the
// cradle's side or rolls it, and hoisted all the way the line stalls with it out over the rail, to come down
// outboard. Every one of these can be hoisted out again: hoisting back drags the line out, so the boat retraces
// its swing, and from the right length it can be lowered into the chocks.
//
// It has to be brought in at one length of falls and then lowered with the tricing winch left alone. The line
// takes in a little more a click than the falls pay out and has more travel than the boat can use, so working
// the two winches forward together from the top keeps the line at its stall as the falls pay out: the boat
// rides the slant on in, past the chocks, and comes down beyond them. From the start the same keeps it pinned
// to the bulwark; hoisting and tricing together from the start never lowers it at all; and the falls winch
// alone never gets it over the rail.
//
// The window: 12 to 17 stops from the top set the boat down in the V. The
// keel clears the rail at 18 but not at 19 (a few centimetres of the clearance come from the hull's slope
// rolling it over the rail's corner), and at 18 the stall already carries it past the V. The stall sits
// close to the stops either side because a stalled drum settles on its nearest stop. Both drums are heavy:
// the engine applies a cable's pull to a held drum after solving the cable, and a light drum lets its load
// push the motor back at well under its rated torque. The tricing line is cut to reach the eye with the boat
// hoisted all the way, so it hangs slack at the start. The cradles are slick and fit the hull up to the
// gunwale, so a boat set down a little off centre slides in level.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const XB = -2.2; // the bulwark's mid-plane; outboard is -x
const BT = 0.1; // its thickness
const BH = 0.73; // its height, rail included
const XS = XB - 0.4; // where the falls drop from the davit's sheaves
const YS = 3.5; // and how high
const ZF = 0.92; // the falls, either side of the boat's middle
const L_TOP = 0.6; // the falls hoisted all the way: the boat close under the arms
const L_START = 2.5; // the falls at the start: the boat low, its keel below the rail
// The boat: a V-bottomed hull, its rings on short stems over its ends, its tricing eye on the inboard gunwale.
const HW = 0.25, KW = 0.12, HD = 0.28, HL = 1.0, KL = 0.85, STEM = 0.12;
const RING_Y = HD / 2 + STEM;
const MASS = 30;
// The chocks: two V cradles inboard of a strip of deck wider than the boat, the keel resting 0.2 m up.
const GAP = 0.55;
const CW = HW + 0.07; // the cradles' half-width
const XC = XB + BT / 2 + GAP + CW, KEEL = 0.2, YC = KEEL - 0.01 + HD / 2;
const ZCH = 0.5;
const XP = XC + 1.0; // the davit's posts, well inboard of the chocks: clear deck for a boat swung past them
// The tricing winch, well inboard, at about the boat's height.
const XW = XB + 3.9, YW = 0.9;
const STALL = 370; // newtons: the most the tricing winch pulls
const TRICE = 0.12; // line wound in a click, a little more than the falls pay out
const FALL = 0.1; // falls paid out a click
const QUARTER = Math.PI / 4;
const T_STOPS = 26, F_STOPS = 28; // more tricing line than the boat can use, so it never runs out by itself
const F_START = Math.round((L_START - L_TOP) / FALL); // the falls' stops above the start
const IRON = '#56606a', DARK = '#33393f', TIMBER = '#b98c5a', HULL = '#e8c552';

const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export default defineRoom({
  id: 'trice-in',
  number: 113,
  title: 'Davit and chocks',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'experimentation'],
  goal: 'Bring the boat in over the bulwark and set it down in its chocks.',
  notes: 'The boat hangs from the davit on two falls, which wind onto one winch. The tricing line runs from an eye on the boat to a small winch that stalls under a heavy pull.',
  palette: 'harbour',
  size: [7, 4, 6],
  spawn: { at: [3.0, 2.65], look: [-1.9, 1.0, -0.6] },
  solution: [
    { click: 'falls winch', times: -4 },
    { click: 'tricing winch', times: 14 },
    { click: 'falls winch', times: 13 },
  ],
  build(r) {
    // The ship's side: a plank bulwark with a rail along its top, wall to wall.
    r.body({
      at: [XB, 0, 0], fixed: true, color: TIMBER, friction: 0.8,
      parts: [
        part.box([BT, BH - 0.05, 6], { at: [0, (BH - 0.05) / 2, 0] }),
        part.box([BT + 0.03, 0.05, 6], { at: [-0.015, BH - 0.025, 0], color: '#8a6440' }),
        part.box([3.5 + XB - BT / 2, 0.01, 6], { at: [-(3.5 + XB + BT / 2) / 2, 0.005, 0], color: '#5c8ea6', visualOnly: true, unlined: true }),
        ...[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((z) => part.box([0.07, BH - 0.05, 0.08], { at: [BT / 2 + 0.025, (BH - 0.05) / 2, z], color: '#8a6440', visualOnly: true })),
      ],
    });

    // The davit: two posts, a beam across their heads, and an arm from each head out over the side to a sheave.
    const top = YS - 0.025;
    r.body({
      at: [XP, 0, 0], fixed: true, color: IRON,
      parts: [
        ...[-ZF, ZF].flatMap((z) => [
          part.box([0.14, top, 0.14], { at: [0, top / 2, z] }),
          part.box([0.3, 0.04, 0.3], { at: [0, 0.02, z] }),
          part.box([XP - XS + 0.04, 0.1, 0.1], { at: [-(XP - XS) / 2 + 0.04, top - 0.05, z] }),
          part.cylinder(0.06, 0.04, { at: [XS - XP + 0.06, YS - 0.06, z], rot: [90, 0, 0], color: '#e2686f', visualOnly: true }),
        ]),
        part.cylinder(0.05, 0.12, { at: [0, YS - 0.05, ZF + 0.09], rot: [0, 0, 90], color: '#e2686f', visualOnly: true }),
        part.box([0.04, 0.1, 0.06], { at: [0, YS - 0.06, ZF + 0.07], visualOnly: true }),
        part.box([0.12, 0.1, 2 * ZF + 0.14], { at: [0, top - 0.05, 0] }),
      ],
    });

    // The boat, hoisted on short falls.
    const boatAt: Vec3 = [XS, YS - L_START - RING_Y, 0];
    const h = HD / 2;
    const boat = r.body({
      name: 'boat', at: boatAt, mass: MASS, color: HULL, friction: 0.4, linearDamping: 1.2, angularDamping: 2.5,
      parts: [
        part.hull([
          [-HW, h, -HL], [HW, h, -HL], [-HW, h, HL], [HW, h, HL],
          [-KW, -h, -KL], [KW, -h, -KL], [-KW, -h, KL], [KW, -h, KL],
        ]),
        part.box([2 * HW - 0.08, 0.004, 2 * HL - 0.1], { at: [0, h + 0.002, 0], color: '#6d5640', visualOnly: true }),
        part.box([0.04, 0.04, 2 * HL], { at: [HW - 0.02, h + 0.02, 0], color: '#3f8fc4', visualOnly: true }),
        part.box([0.04, 0.04, 2 * HL], { at: [-HW + 0.02, h + 0.02, 0], color: '#3f8fc4', visualOnly: true }),
        part.box([2 * HW, 0.04, 0.04], { at: [0, h + 0.02, HL - 0.02], color: '#3f8fc4', visualOnly: true }),
        part.box([2 * HW, 0.04, 0.04], { at: [0, h + 0.02, -HL + 0.02], color: '#3f8fc4', visualOnly: true }),
        ...[-0.45, 0.2].map((z) => part.box([2 * HW - 0.06, 0.03, 0.14], { at: [0, h + 0.015, z], color: TIMBER, visualOnly: true })),
        ...[-ZF, ZF].flatMap((z) => [
          part.box([0.035, STEM, 0.035], { at: [0, h + STEM / 2, z], color: IRON, visualOnly: true }),
          part.cylinder(0.035, 0.015, { at: [0, RING_Y, z], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        ]),
        part.cylinder(0.03, 0.03, { at: [HW + 0.01, h, 0], rot: [0, 0, 90], color: IRON, visualOnly: true }),
      ],
    });

    // The chocks: two V cradles on deck whose faces fit the hull's sides to the gunwale, flaring a little above.
    const c = 0.003, slope = (HW - KW) / HD, gun = KEEL + HD, flare = 0.04;
    const cradle = (z: number) => [-1, 1].map((s) => part.hull([
      [s * (KW + c - 0.01 * slope), KEEL - 0.01], [s * (HW + c), gun], [s * (HW + c + flare), gun + flare],
      [s * CW, gun + flare], [s * CW, KEEL - 0.01],
    ].flatMap(([x, y]) => [[x, y, z - 0.06], [x, y, z + 0.06]] as Vec3[])));
    r.body({
      at: [XC, 0, 0], fixed: true, color: TIMBER, friction: 0.2,
      parts: [-ZCH, ZCH].flatMap((z) => [
        ...cradle(z),
        part.box([2 * CW, KEEL - 0.01, 0.12], { at: [0, (KEEL - 0.01) / 2, z] }),
      ]),
    });

    // The falls winch beside the near post: a drum between two cheeks on an axle through both, the crank on its
    // inboard end.
    const fx = XP, fy = 0.8, fz = ZF + 0.42, fr = 0.1;
    const fFrame = r.body({
      at: [fx, 0, fz], fixed: true, color: IRON,
      parts: [
        part.box([0.5, 0.04, 0.36], { at: [0, 0.02, 0] }),
        part.box([0.04, fy + 0.1, 0.24], { at: [0.21, (fy + 0.1) / 2, 0] }),
        part.box([0.04, fy + 0.1, 0.24], { at: [-0.21, (fy + 0.1) / 2, 0] }),
      ],
    });
    const fDrum = r.body({
      name: 'falls drum', at: [fx, fy, fz], mass: 200, role: 'worked',
      parts: [
        part.cylinder(fr, 0.34, { rot: [0, 0, 90] }),
        part.cylinder(fr + 0.03, 0.02, { at: [0.16, 0, 0], rot: [0, 0, 90], visualOnly: true }),
        part.cylinder(fr + 0.03, 0.02, { at: [-0.16, 0, 0], rot: [0, 0, 90], visualOnly: true }),
        part.cylinder(0.025, 0.545, { at: [0.0375, 0, 0], rot: [0, 0, 90], color: DARK, visualOnly: true }),
      ],
    });
    const falls = r.hinge(fFrame, fDrum, {
      at: [fx, fy, fz], axis: [1, 0, 0], stops: Array.from({ length: F_STOPS + 1 }, (_, i) => (i - F_START) * QUARTER), start: F_START,
      stiffness: 800, damping: 200, maxForce: 120,
      handle: { name: 'falls winch', at: [0.3, 0, 0], normal: [1, 0, 0] },
    });
    // Each fall: off the drum, up to a sheave on the near post's head, out along the arm and down; the far one
    // along the beam first, to the far arm.
    const exit = (dx: number): Vec3 => [fx + dx, fy + fr, fz];
    const lead = (dx: number): Vec3 => [XP + dx, YS, ZF + 0.09];
    const ring = (z: number): Vec3 => [XS, boatAt[1] + RING_Y, z];
    const nearPts: Vec3[] = [exit(0.05), lead(0.05), [XS, YS, ZF], ring(ZF)];
    const farPts: Vec3[] = [exit(-0.05), lead(-0.05), [XP, YS, -ZF], [XS, YS, -ZF], ring(-ZF)];
    r.cable({ points: nearPts.map((p, i) => [i === nearPts.length - 1 ? boat : r.room, p]), drum: { joint: falls, radius: -FALL / QUARTER } });
    r.cable({ points: farPts.map((p, i) => [i === farPts.length - 1 ? boat : r.room, p]), drum: { joint: falls, radius: -FALL / QUARTER } });

    // The tricing winch on its post: a small drum, the crank on the near face.
    const tr = 0.07;
    const tFrame = r.body({
      at: [XW, 0, 0], fixed: true, color: IRON,
      parts: [
        part.box([0.12, YW + 0.25, 0.12], { at: [0.16, (YW + 0.25) / 2, 0] }),
        part.box([0.4, 0.04, 0.4], { at: [0.08, 0.02, 0] }),
        part.box([0.24, 0.16, 0.03], { at: [0.04, YW, 0.12] }),
        part.box([0.24, 0.16, 0.03], { at: [0.04, YW, -0.12] }),
      ],
    });
    const tDrum = r.body({
      name: 'tricing drum', at: [XW, YW, 0], mass: 200, role: 'worked',
      parts: [
        part.cylinder(tr, 0.18, { rot: [90, 0, 0] }),
        part.cylinder(tr + 0.025, 0.015, { at: [0, 0, 0.085], rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(tr + 0.025, 0.015, { at: [0, 0, -0.085], rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(0.02, 0.1, { at: [0, 0, 0.15], rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });
    const trice = r.hinge(tFrame, tDrum, {
      at: [XW, YW, 0], axis: [0, 0, 1], stops: Array.from({ length: T_STOPS + 1 }, (_, i) => i * QUARTER),
      stiffness: 400, damping: 120, maxForce: STALL * TRICE / QUARTER,
      handle: { name: 'tricing winch', at: [0, 0, 0.2], normal: [0, 0, 1] },
    });
    const eye: Vec3 = [XS + HW + 0.01, boatAt[1] + h, 0];
    const tExit: Vec3 = [XW - tr, YW, 0];
    // Long enough to reach the eye with the boat hoisted all the way, just slack there.
    const eyeTop: Vec3 = [eye[0], eye[1] + L_START - L_TOP, 0];
    r.cable({ points: [[r.room, tExit], [boat, eye]], length: dist(tExit, eyeTop) + 0.03, drum: { joint: trice, radius: TRICE / QUARTER } });

    r.goal(r.outline(boat, { at: [XC, YC, 0] }));
  },
});
