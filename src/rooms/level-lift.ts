//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two-arm lift: swing a box over a wall on a tray carried by two arms, and keep the tray level all the way.
//
// A lift's upright stands on top of the wall. Two arms of one length pivot on it, one above the other, and
// their far ends are pinned to the tray's post. The lower arm is cranked round on the upright, 15 degrees a
// click, and swings the tray up over the wall and down onto the far side. The upper arm's pivot rides a
// carriage up and down the upright in eleven 5 cm notches, from 0.2 to 0.7 m above the lower pivot. With the
// lower arm level the tray looks level wherever the carriage stands, but only with the upper pivot as far above
// the lower one as the pins on the post are apart are the arms parallel; then the post keeps upright and the
// tray rides level the whole way. Swung on to the end, the tray's tines sink between the tines of the comb shelf
// on the far side and leave the box on it. With the pivot lower than that the arms converge, and as they rise
// the post leans further and further towards the wall and the slick tray sheds the box onto the floor; with it
// higher they diverge, tip the tray the other way and bind before the top, and the box slides off the near end.
//
// Variants: how far apart the post's pins are, and so which notch sets the arms parallel. The carriage starts at
// 0.3 m in every variant, below each answer, so where it starts tells nothing and in each the trap stands: the
// arms converge, the tray looks level or nearly (it leans 1, 4 and 2 degrees towards the wall at rest), and the
// post leans further towards the wall once the arms rise.
//   v0: pins 0.4 m apart: two notches up. The post leans 4 degrees after one click, 8 after two and 13 after
//       three, when the box goes.
//   v1: pins 0.6 m apart: six notches up. The arms converge three times as steeply as in v0: the post leans 10
//       degrees after one click and 20 after two, when the box goes.
//   v2: pins 0.5 m apart: four notches up. The arms converge twice as steeply as in v0: the post leans 7 degrees
//       after one click and 14 after two, when the box goes.
// The answers, 0.4, 0.5 and 0.6 m, have a notch between each, and at every notch but its own a variant sheds the
// box by the fifth click, before the arms stand upright at the sixth (the nearest wrong notches, 5 cm off, at the
// fifth). So no variant's solution opens another, and no notch works in two. No answer is within two notches of
// either end of the carriage's travel: at the bottom, with the arms upright, the carriage could neither drop nor
// rise (see below). Both ends, and a Shift-click either way from the start, are wrong in all three.
// A player tells them apart by looking: the post is shortest in v0 and tallest in v1, and with the lower arm level
// the upper arm runs up to the post a little in v0, twice as steeply in v2 and three times in v1; at the notch that
// is the answer it runs level, parallel to the lower one. Or by trying, cheaply and undoably: from the start one
// click of the crank leans the post 4 degrees towards the wall in v0, 7 in v2 and 10 in v1, too little to shed the
// box, and a click back sets it as it was. At any notch one click leans it towards the wall if the upper pivot is
// too low, away from it if too high, and not at all at the answer.
//
// The lower arm carries a counterweight that balances the arms and the empty tray, so its motor can be gentle
// enough not to shake the box loose; a loaded tray rests on the arm's stops at both ends of its swing. Parallel
// arms passing upright cannot hold the post, so its weight hangs straight under its lower pin and well below it,
// and the post is damped: it stays upright through that point. There the carriage cannot rise, since the arms
// would have to stretch, only drop; it must stand at the answer while the arms rise to upright.

import { defineRoom, part, volume } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const ARM = 1.1; // both arms, pivot to pin
const H0 = 0.3; // the upper pivot this far above the lower one as the carriage starts; the notches count from here
// The carriage's eleven notches: 0.2 to 0.7 m above the lower pivot, every answer two notches or more from each end.
const NOTCHES = [-0.1, -0.05, 0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
const START = NOTCHES.indexOf(0); // the notch the carriage starts in, the same in every variant
const WALL_H = 1.2;
const Y_L = 1.65; // the lower pivot
const X_UP = -0.55; // the upright, then layers outwards: carriage, upper arm, lower arm, post and tray
const X_UA = -0.42;
const X_LA = -0.36;
const X_P = -0.3;
const HANG = 0.3; // the tray's top below the lower pin
const TRAY_T = 0.03;
const TINE_L = 0.5;
const PITCH = 0.11;
const TINES = 6;
const DELTA = 0.05; // the comb's top above the tray at the end of the swing
const COMB_TOP = Y_L - HANG + DELTA;
const BOX: Vec3 = [0.32, 0.2, 0.3];
const X_BOX = X_P + 3 * PITCH;
const R_CW = 0.27;
const M_POST = 5;
const M_UPPER = 1;
const M_BOX = 0.6;
const STEP = Math.PI / 12; // 15 degrees a click
// The notch where the arms stand parallel sits a millimetre high: the carriage sags about half that under the
// upper arm, and arms a hair apart at the upright are forced through the upright position, never tipped.
const LIFT = 0.001;

/** A version of the room: how far apart the pins on the tray's post are. */
interface Variant { pins: number }
/** The carriage's notch that stands the upper pivot as far above the lower one as the post's pins are apart. */
const parallelNotch = (v: Variant) => NOTCHES.findIndex((n) => Math.abs(H0 + n - v.pins) < 1e-6);

/** The upper pin, (z, y) from the lower pivot, with the lower arm level, the upper pivot `h` above it and the post's
 * pins `pins` apart. */
function upperPin(h: number, pins: number): [number, number] {
  const ax = ARM, ay = 0, ox = 0, oy = h;
  const d = trig.hypot(ox - ax, oy - ay);
  const a = (pins * pins - ARM * ARM + d * d) / (2 * d);
  const k = Math.sqrt(pins * pins - a * a);
  const ex = (ox - ax) / d, ey = (oy - ay) / d;
  const mx = ax + a * ex, my = ay + a * ey;
  const b1: [number, number] = [mx - k * ey, my + k * ex], b2: [number, number] = [mx + k * ey, my - k * ex];
  return b1[1] > b2[1] ? b1 : b2;
}

export default defineRoom<Variant>({
  id: 'level-lift',
  number: 73,
  title: 'Two-arm lift',
  group: 'Cams and linkages',
  abilities: [],
  goal: 'Carry the box over the wall onto its outline on the far shelf.',
  notes: 'The lower arm turns on the upright; the upper arm\'s pivot rides up and down it. Both arms are pinned to the tray\'s post. The tray is slick.',
  palette: 'orchard',
  size: [7.5, 3.6, 7],
  spawn: { at: [2.6, 0.9], look: [-0.4, 1.8, -0.1] },
  // The post's pins 0.4 m apart, so the carriage goes two notches up; 0.6 m apart, six notches up; 0.5 m apart, four
  // notches up.
  variants: [{ pins: 0.4 }, { pins: 0.6 }, { pins: 0.5 }],
  solution: (v) => [
    // The upper pivot to the notch as high above the lower pivot as the post's pins are apart, then the swing.
    { click: 'upper pivot', times: parallelNotch(v) - START },
    { click: 'lower arm', times: 12 },
  ],
  build(r, v) {
    // The wall across the room, and the upright on top of it with the lower arm's axle, tall enough for the
    // carriage at its top notch.
    r.box({ at: [0, WALL_H / 2, 0], size: [7.5, WALL_H, 0.2], fixed: true });
    const upright = r.body({
      at: [X_UP, 0, 0], fixed: true,
      parts: [
        part.box([0.12, 1.25, 0.12], { at: [0, WALL_H + 0.625, 0] }),
        part.box([0.3, 0.04, 0.2], { at: [0, WALL_H + 0.02, 0] }),
        part.box([0.16, 0.03, 0.16], { at: [0, WALL_H + 1.265, 0] }),
        part.cylinder(0.02, 0.105, { at: [0.1125, Y_L, 0], rot: [0, 0, 90] }),
      ],
    });

    // The lower arm, cranked round on the upright, with its counterweight behind the pivot. One body, so the
    // weight takes the motor's pull directly; its density is whatever balances the arms and the empty tray.
    const lowerParts = [
      part.box([0.04, 0.06, ARM + 0.325], { at: [0, 0, (ARM + 0.035 - 0.29) / 2], visualOnly: true }),
      part.box([0.02, 0.03, ARM + 0.325], { at: [0, 0, (ARM + 0.035 - 0.29) / 2] }),
      part.cylinder(0.05, 0.05, { rot: [0, 0, 90] }),
      part.cylinder(0.035, 0.05, { at: [0, 0, ARM], rot: [0, 0, 90], visualOnly: true }),
      part.cylinder(0.09, 0.18, { at: [0.05, 0, -R_CW], rot: [0, 0, 90], color: '#55545c' }),
    ];
    const solid = lowerParts.filter((p) => !p.visualOnly);
    const vLower = solid.reduce((n, p) => n + volume(p.shape), 0);
    const momLower = solid.reduce((n, p) => n + volume(p.shape) * p.at[2], 0);
    const density = (M_POST * ARM + M_UPPER * ARM / 2) / -momLower;
    const lower = r.body({ name: 'lower arm', at: [X_LA, Y_L, 0], mass: density * vLower, role: 'worked', parts: lowerParts });
    r.hinge(upright, lower, {
      at: [X_LA, Y_L, 0], axis: [-1, 0, 0], stops: Array.from({ length: 13 }, (_, i) => i * STEP), start: 0,
      stiffness: 150, damping: 110, maxForce: 8.5,
      handle: { name: 'lower arm', at: [0.025, 0, 0], normal: [1, 0, 0] },
    });

    // The carriage that carries the upper pivot up and down the upright, in 5 cm notches, built at its starting
    // notch, H0 above the lower pivot. The notch that sets the arms parallel sits a millimetre high (LIFT).
    const h0 = H0;
    const stops = NOTCHES.map((n, i) => (i === parallelNotch(v) ? v.pins - H0 + LIFT : n));
    const yU = Y_L + h0;
    const carriage = r.body({
      name: 'carriage', at: [X_UP, yU, 0], mass: 1, role: 'worked',
      parts: [
        part.box([0.04, 0.12, 0.18], { at: [0.08, 0, 0] }),
        part.box([0.04, 0.12, 0.18], { at: [-0.08, 0, 0] }),
        part.box([0.2, 0.12, 0.02], { at: [0, 0, 0.075] }),
        part.box([0.2, 0.12, 0.02], { at: [0, 0, -0.075] }),
        part.cylinder(0.018, 0.05, { at: [X_UA - X_UP - 0.005, 0, 0], rot: [0, 0, 90] }),
      ],
    });
    r.slide(upright, carriage, {
      at: [X_UP, yU, 0], axis: [0, 1, 0], stops, start: START,
      stiffness: 30000, damping: 6000, maxForce: 150,
      handle: { name: 'upper pivot', at: [-0.02, 0, 0.085], normal: [0, 0, 1] },
    });

    // The upper arm, from its pivot on the carriage to the post's upper pin.
    const [bz, by] = upperPin(h0, v.pins);
    const psi = trig.atan2(by - h0, bz);
    const upper = r.body({
      name: 'upper arm', at: [X_UA, Y_L + (h0 + by) / 2, bz / 2], rot: [(-psi * 180) / Math.PI, 0, 0], mass: M_UPPER,
      parts: [
        part.box([0.04, 0.05, ARM + 0.05]),
        part.cylinder(0.035, 0.04, { at: [0, 0, -ARM / 2], rot: [0, 0, 90] }),
        part.cylinder(0.035, 0.04, { at: [0, 0, ARM / 2], rot: [0, 0, 90] }),
      ],
    });
    r.hinge(carriage, upper, { at: [X_UA, yU, 0], axis: [1, 0, 0], friction: 0.1 });

    // The post and its tray: forked tines along the swing, joined at the end towards the wall at the far side.
    // The tines sit back a little so the post's weight hangs straight under its lower pin, and the tray hangs
    // well below it, so the post keeps upright as the parallel arms pass upright, where they cannot hold it.
    const tilt = (trig.atan2(bz - ARM, by) * 180) / Math.PI;
    const vTines = TINES * 0.04 * TRAY_T * TINE_L, span = (TINES - 1) * PITCH + 0.04, vSpine = span * TRAY_T * 0.04;
    const zT = (-vSpine * (TINE_L / 2 + 0.02)) / (vTines + vSpine);
    const yT = -HANG - TRAY_T / 2;
    const postLen = v.pins + 0.04 + HANG;
    const postParts = [
      part.box([0.04, postLen, 0.04], { at: [0, postLen / 2 - HANG, 0] }),
      part.cylinder(0.02, X_P - X_UA, { at: [(X_UA - X_P) / 2, v.pins, 0], rot: [0, 0, 90] }),
      part.cylinder(0.02, X_P - X_LA, { at: [(X_LA - X_P) / 2, 0, 0], rot: [0, 0, 90] }),
      ...Array.from({ length: TINES }, (_, i) => part.box([0.04, TRAY_T, TINE_L], { at: [i * PITCH, yT, zT] })),
      part.box([span, TRAY_T, 0.04], { at: [span / 2 - 0.02, yT, zT + TINE_L / 2 + 0.02] }),
    ];
    const post = r.body({
      name: 'tray', at: [X_P, Y_L, ARM], rot: [tilt, 0, 0], mass: M_POST, friction: 0.2, angularDamping: 10, parts: postParts,
    });
    r.hinge(lower, post, { at: [X_LA, Y_L, ARM], axis: [1, 0, 0], friction: 0.1 });
    r.hinge(upper, post, { at: [X_UA, Y_L + by, bz], axis: [1, 0, 0], friction: 0.1 });

    // The box, on the tray straight under the lower pin.
    const t = (tilt * Math.PI) / 180;
    const up = -HANG + BOX[1] / 2 + 0.002;
    const box = r.box({
      name: 'box', at: [X_BOX, Y_L + up * trig.cos(t), ARM + up * trig.sin(t)], rot: [tilt, 0, 0],
      size: BOX, mass: M_BOX, color: 2, friction: 0.2,
    });

    // The comb shelf on the far side: tines between the tray's, joined at the end away from the wall.
    const zEnd = -ARM;
    const combBack = zEnd + zT - TINE_L / 2 - 0.06; // its spine's face towards the wall
    const combTip = zEnd + zT + TINE_L / 2 - 0.05; // short of the tray's spine
    const combL = combTip - combBack;
    const combX = Array.from({ length: TINES }, (_, i) => X_P + (i + 0.5) * PITCH);
    const x0 = combX[0] - 0.015, x1 = combX[TINES - 1] + 0.015;
    r.body({
      at: [0, 0, 0], fixed: true, friction: 0.9,
      parts: [
        ...combX.map((x) => part.box([0.03, 0.025, combL], { at: [x, COMB_TOP - 0.0125, combBack + combL / 2] })),
        part.box([x1 - x0, 0.05, 0.06], { at: [(x0 + x1) / 2, COMB_TOP - 0.025, combBack - 0.03] }),
        part.box([x1 - x0, 0.08, 0.03], { at: [(x0 + x1) / 2, COMB_TOP + 0.04, combBack - 0.045] }),
        ...[x0 + 0.03, x1 - 0.03].map((x) => part.box([0.05, COMB_TOP - 0.05, 0.05], { at: [x, (COMB_TOP - 0.05) / 2, combBack - 0.03] })),
        part.box([x1 - x0, 0.04, 0.04], { at: [(x0 + x1) / 2, 0.3, combBack - 0.03] }),
      ],
    });

    r.goal(r.outline(box, { at: [X_BOX, COMB_TOP + BOX[1] / 2, zEnd] }));
  },
});
