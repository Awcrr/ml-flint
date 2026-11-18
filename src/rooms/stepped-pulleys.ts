//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stepped pulleys: a sluice gate wound up by a crank through a flat belt on two cone pulleys, and the belt can only
// pull so hard.
//
// A sluice gate (25 kg, 0.9 m wide, 0.7 m tall) stands closed in its channel frame against the back wall, on a
// vertical slide, hung by a cable from a winch drum (8 cm) on a shaft 2.3 m up; a pawl on the frame's post rides a
// rack up the gate, so the gate keeps whatever height it reaches. On the drum's shaft is a cone pulley of three steps,
// 6, 10 and 14 cm from the player's left (as built, v0). At waist height in front, a hand crank (an eighth of a turn a
// click, either way) turns a matching cone the other way round, 14, 10 and 6 cm from the left, so one belt length
// serves all three pairs of steps. A flat leather belt with a laced seam runs up from the crank's cone to the drum's,
// and a fork on a rail over its front run shifts it from pair to pair (three stops). It starts on the middle pair, the
// two 10 cm steps, so it can go either way: one stop to the fast pair, the crank's big step driving the drum's small
// one, the one that looks like the drive, or one stop the other way to the slow pair.
//
// The belt grips until the pull across it reaches 162 N, then slips. Holding the gate takes 19.6 N m at the drum, so
// on the drum's 6 cm step the belt would have to pull 327 N and on its 10 cm step 196 N: on both it slips, its seam
// running round with the crank while the drum's cone stands still and the gate does not stir. On the slow pair (the
// crank's 6 cm step driving the drum's 14 cm one) it needs only 140 N and the gate rises, 2.7 cm a click, until it
// meets the frame's lintel in its outline, 0.6 m up: 22 or 23 clicks.
//
// Crux: a belt can only pull so hard before it slips, and the smaller the pulley it drives, the harder it must pull to
// turn it against the same load. Cranking where the belt starts, on the middle pair, the crank turns, the belt runs and
// the gate never moves, which looks like a jammed gate or a weak crank; shifted onto the fast pair, the one that looks
// like the drive, it slips too; cranking five stops at a time changes nothing. Shifted to the slow pair, the same belt
// grips and the gate rises, more slowly. The fast pair lifts a gate of at most 13.5 kg, the middle pair 21.5 kg and
// the slow pair up to 29 kg, so the 25 kg gate is 16% over the middle pair's limit and 16% under the slow pair's.
//
// Variants: which end of the cones the slow pair is at, and which way the drum turns with the crank, so which way the
// fork goes and which way the crank winds the gate up. The gate, the steps, the grip, the fork's start on the middle
// pair and all the rest are the same.
//   v0  the drum's cone 6, 10, 14 cm from the left, the belt open. The fork one stop right (a click), then 23 clicks of
//       the crank, the drum turning with it and winding the cable in.
//   v1  both cones turned end for end on their shafts: the drum's 14, 10, 6 cm from the left and the crank's 6, 10, 14,
//       so the slow pair is on the left and the fast one on the right. The fork one stop left (a right click), then
//       the crank's 23 clicks as in v0.
//   v2  as v0, but the belt crossed between the cones, so the drum turns against the crank (its steps still add up to
//       20 cm a pair, which a crossed belt needs to be one length on all three). The fork one stop right, then 23
//       right clicks of the crank.
// So knowing that the belt wants the slow pair is not the answer: which side of the fork it is on, and which way the
// crank then winds, are found in the room. A player tells them apart by looking, at which end of the drum's cone the
// big step is and whether the belt runs open or crossed; or by trying, cheaply and undoably: on the slow pair, a click
// the winding way lifts the gate (1.2 cm the first, taking up the cable's slack, then 2.7 cm each), and a click the
// other way turns the drum back onto the line on its barrel, where it stops and the belt slips over it; on the fast
// pair the belt slips either way. One variant's solution played in another either shifts the fork onto the fast pair,
// which slips, or cranks the slow pair the way that pays out, onto the line: the gate does not stir. The answers are at
// opposite ends of the fork's rail, or the same stop cranked opposite ways, never neighbours; the middle pair, next to
// both and where the fork starts, slips in all three.
// The crank turns an eighth of a turn a click, not a quarter, so the answer takes 23 clicks. And the
// fork starts on the middle pair: started at one end, it could go only one way, the slow pair would always be at the
// other end, and "the fork as far as it goes" would be the answer however the cones stood, without a look at them.
//
// Physics. One belt cannot move between pulleys in the core, so there are three, one on each pair of steps, and each
// is there (drawn and driving) only while the fork stands at its stop (`fork` on r.belt): to the eye, one belt the fork
// shifts. A belt slips on the pulley it drives once that needs more than its grip at the rim, so the drum's hinge
// passes on at most 162 N times its step's radius (9.7, 16.2 or 22.7 N m) against the gate's 19.6. While a belt drives
// the drum, a ratchet on the drum's own hinge would be overridden, so the ratchet is on the gate's slide, stiff, so it
// holds the gate within 2.5 mm: shifting the belt back to a smaller step lets the drum slip back, but not the gate.
// And damped past critical, so catching the gate never throws it up past where it was caught: underdamped, the pawl
// would keep each overshoot, and the crank worked back and forth on the middle pair in time (Shift back, a second,
// Shift on) would pump the gate up nearly a millimetre a cycle.
// Cranked back, the drum pays out slack over a gate the pawl holds up, but a line on its barrel stops it turning back
// past where it started, so there is never more slack to take up than the gate has risen. The drum is light: a heavy
// one, spun up by the belt while the cable hung slack, would yank the gate up when the cable came taut, and cranking
// back and forth on the middle pair would pump the gate up into its outline by the pawl; a 1 kg drum gains under a
// millimetre so. The cable hangs a centimetre slack, so the closed gate rests on its sill and the drum feels nothing
// until it is cranked. The gate's slide stops at the outline, so cranking on past it only slips the belt.
// The three belts ride the same two hinges and so share one slip offset (Belts.join keys it by the hinges), which a
// fork shift carries from one pair to the next: shifted onto the slow pair with the crank standing back from its start,
// the drum gains about a millimetre. Fork on, three clicks back, fork off, a click on, over and over, creeps the gate
// up about 1.1 mm a cycle until it stalls near 41 mm, after some 360 actions. It needs the variant's own slow pair
// and the crank's winding sign, so it is never easier than the answer, and it never reaches the outline.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const XC = -0.45; // the middle step of both cones
const STEP = 0.12; // each step's width along the shafts, and the fork's travel from stop to stop
const CRANK_R = [0.14, 0.1, 0.06]; // the crank's cone, from the left, as built (v0)
const DRUM_R = [0.06, 0.1, 0.14]; // the drum's cone, from the left, as built (v0)
/** Clicks of the crank on the slow pair that bring the gate up into its outline. */
const CLICKS = 23;
const YK = 1.0, ZK = -1.15; // the crank's shaft
const YD = 2.3, ZD = -2.62; // the drum's shaft
const RB = 0.08; // the drum the cable winds on
const GRIP = 162; // newtons the belt passes on before it slips
const BELT_W = 0.075;
// The gate: in front of the back wall, under the drum, its cable dropping from the drum's back.
const XG = 0.4, ZG = ZD - RB, GW = 0.9, GH = 0.7, GT = 0.06, MASS = 25;
const Y0 = 0.12; // the sill's top, the gate's foot when closed
const PAWL_Y = 0.86; // the pawl's pivot on the post, over the gate's rack wherever the gate stands
const RISE = 0.6;
const SLACK = 0.01;
const IRON = '#5b5753', WOOD = '#b98a55', PAINT = '#efe2bf', DARK = '#2c2724';
/** Euler angles (degrees) that turn a cylinder's axis (local y) along x. */
const ALONG_X: Vec3 = [0, 0, 90];
/** An eighth of a turn a click, four hundred either way. */
const EIGHTHS = Array.from({ length: 801 }, (_, i) => ((i - 400) * Math.PI) / 4);

/**
 * A version of the room: whether both cones stand turned end for end on their shafts (the slow pair then on the left),
 * and whether the belt runs crossed between them (the drum then turning against the crank).
 */
interface Variant { turned: boolean; crossed: boolean }

// The belt's front run, between the cones: the centre line from the crank's shaft to the drum's, in (z, y), and the
// direction square to it, up and toward the player, where the front run lies.
const LEN = trig.hypot(ZD - ZK, YD - YK);
const U: [number, number] = [(ZD - ZK) / LEN, (YD - YK) / LEN];
const N: [number, number] = [U[1], -U[0]];
const TILT = (trig.atan2(N[0], N[1]) * 180) / Math.PI; // turns a part's local y onto N, about x
/** A point `along` the centre line from the crank's shaft and `out` from it toward the front run, as (y, z). */
const onRun = (along: number, out: number): [number, number] => [YK + U[1] * along + N[1] * out, ZK + U[0] * along + N[0] * out];
const [YF, ZF] = onRun(0.4, 0.27); // the fork's rail
const STRUT = trig.hypot(YF - YK, ZF - ZK);
const PED = [-1.5 * STEP - 0.06, 1.5 * STEP + 0.07]; // the crank's pedestals, either side of its cone (from XC)
const HANDLE = PED[1] + 0.08; // the crank's handle, on the right end of its shaft (from XC)

/** Three marks a third of a turn apart, so one is always on the side a player sees. */
const MARKS = [0, 120, 240];
/**
 * A cone of three steps along the body's x, centred on the middle step. Each step has three painted stripes across its
 * rim, and a painted bar up each face it shows past its neighbour in line with each, so a still frame shows how far it
 * has turned.
 */
function cone(radii: number[], color: number | string): PartDef[] {
  return radii.flatMap((r, k) => {
    const x = (k - 1) * STEP;
    const out = [part.cylinder(r, STEP, { at: [x, 0, 0], rot: ALONG_X, color })];
    for (const a of MARKS) {
      const c = trig.cos((a * Math.PI) / 180), s = trig.sin((a * Math.PI) / 180);
      out.push(part.box([STEP - 0.004, 0.008, 0.034], { at: [x, (r + 0.002) * c, (r + 0.002) * s], rot: [a, 0, 0], color: PAINT, visualOnly: true }));
      for (const side of [-1, 1]) {
        const inner = radii[k + side] ?? 0.025, mid = (r + inner) / 2;
        if (r - inner > 0.015) out.push(part.box([0.004, r - inner - 0.008, 0.034], { at: [x + side * (STEP / 2 + 0.002), mid * c, mid * s], rot: [a, 0, 0], color: PAINT, visualOnly: true }));
      }
    }
    return out;
  });
}

export default defineRoom<Variant>({
  id: 'stepped-pulleys',
  number: 154,
  title: 'Stepped pulleys',
  group: 'Belts and chains',
  abilities: [],
  goal: 'Raise the sluice gate into its outline.',
  notes: 'The crank turns the cone of pulleys on its shaft, and the belt turns the cone on the drum\'s shaft, which winds the gate\'s cable. The fork over the belt shifts it from one pair of steps to the next. The belt grips its pulleys only so hard: past that it slips, running round while the pulley it drives stands still. The pawl on the frame\'s post holds the gate by its rack at whatever height it reaches.',
  palette: 'workshop',
  size: [7, 3.2, 6],
  spawn: { at: [0.5, -0.1], look: [XC + 0.1, 1.45, -1.9] },
  variants: [
    { turned: false, crossed: false },
    { turned: true, crossed: false },
    { turned: false, crossed: true },
  ],
  solution: (v) => [
    { click: 'fork', times: v.turned ? -1 : 1 },
    { click: 'crank', times: v.crossed ? -CLICKS : CLICKS },
  ],
  build(r, v) {
    // Turned end for end, each cone has its steps the other way along its shaft, and the pairs swap ends.
    const crankR = v.turned ? [...CRANK_R].reverse() : CRANK_R;
    const drumR = v.turned ? [...DRUM_R].reverse() : DRUM_R;
    // The crank: the cone on a shaft, the handle on its right end, turning in two bearing pedestals.
    const crank = r.body({
      name: 'crank cone', at: [XC, YK, ZK], mass: 5, role: 'worked',
      parts: [
        ...cone(crankR, 2),
        part.cylinder(0.02, HANDLE - PED[0] + 0.03, { at: [(HANDLE + PED[0] - 0.03) / 2, 0, 0], rot: ALONG_X, color: IRON }),
      ],
    });
    const turn = r.hinge(r.room, crank, {
      at: [XC, YK, ZK], axis: [1, 0, 0], stops: EIGHTHS, start: 400, maxForce: 200,
      handle: { name: 'crank', at: [HANDLE, 0, 0], normal: [1, 0, 0] },
    });
    r.body({
      at: [XC, 0, ZK], fixed: true, color: IRON,
      parts: PED.flatMap((x) => [
        part.box([0.06, YK - 0.035, 0.12], { at: [x, (YK - 0.035) / 2, 0] }),
        part.box([0.2, 0.03, 0.26], { at: [x, 0.015, 0] }),
        part.cylinder(0.04, 0.05, { at: [x, YK, 0], rot: ALONG_X, visualOnly: true }),
      ]),
    });

    // The drum's shaft: the cone over the crank's, and the drum the cable winds on over the gate, in brackets from
    // the back wall.
    const drum = r.body({
      name: 'drum', at: [XC, YD, ZD], mass: 1, role: 'worked',
      parts: [
        ...cone(drumR, 2),
        part.cylinder(0.022, XG - XC + 0.15 - PED[0], { at: [(XG - XC + 0.15 + PED[0]) / 2, 0, 0], rot: ALONG_X, color: IRON }),
        part.cylinder(RB, 0.15, { at: [XG - XC, 0, 0], rot: ALONG_X }),
        ...[-1, 1].map((s) => part.cylinder(0.13, 0.016, { at: [XG - XC + s * 0.083, 0, 0], rot: ALONG_X, color: IRON })),
        part.box([0.004, 0.095, 0.034], { at: [XG - XC + 0.093, 0.0775, 0], color: PAINT, visualOnly: true }),
        part.box([0.15, 0.008, 0.034], { at: [XG - XC, RB + 0.002, 0], color: PAINT, visualOnly: true }),
      ],
    });
    const wind = r.hinge(r.room, drum, { at: [XC, YD, ZD], axis: [1, 0, 0], friction: 0.5, maxForce: 2000 });
    r.body({
      at: [0, YD, 0], fixed: true, color: IRON,
      parts: [XC + PED[0] + 0.01, XG + 0.12].flatMap((x) => [
        part.box([0.05, 0.07, 3 + ZD - 0.03], { at: [x, 0, (-3 + ZD) / 2 - 0.015], visualOnly: true }),
        part.cylinder(0.045, 0.05, { at: [x, 0, ZD], rot: ALONG_X, visualOnly: true }),
        part.box([0.16, 0.24, 0.02], { at: [x, 0, -2.99], visualOnly: true }),
      ]),
    });

    // The fork: a slider on a rail over the belt's front run, two prongs either side of the belt. The rail stands on
    // struts from the crank's pedestals. It starts over the middle pair, a stop from the fast pair and the slow.
    const fork = r.body({
      name: 'fork', at: [XC, YF, ZF], mass: 1.5, role: 'worked',
      parts: [
        part.box([0.08, 0.05, 0.06], { rot: [TILT, 0, 0] }),
        part.box([0.13, 0.024, 0.03], { at: [0, -0.05 * N[1], -0.05 * N[0]], rot: [TILT, 0, 0] }),
        ...[-1, 1].map((s) => part.box([0.012, 0.21, 0.022], { at: [s * (BELT_W / 2 + 0.015), -0.155 * N[1], -0.155 * N[0]], rot: [TILT, 0, 0] })),
      ],
    });
    const shift = r.slide(r.room, fork, {
      at: [XC, YF, ZF], axis: [1, 0, 0], stops: [-STEP, 0, STEP], start: 1, maxForce: 200,
      handle: { name: 'fork', at: [0, 0.028 * N[1], 0.028 * N[0]], normal: [0, N[1], N[0]] },
    });
    r.body({
      at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        part.cylinder(0.012, PED[1] - PED[0] + 0.03, { at: [XC + (PED[0] + PED[1]) / 2, YF, ZF], rot: ALONG_X, visualOnly: true }),
        ...PED.map((x) => part.box([0.025, STRUT, 0.025], { at: [XC + x, (YF + YK) / 2, (ZF + ZK) / 2], rot: [(trig.atan2(ZF - ZK, YF - YK) * 180) / Math.PI, 0, 0], visualOnly: true })),
      ],
    });

    // The belt: one on each pair of steps, there only while the fork stands at its stop. Crossed, it wraps the drum's
    // cone the other way round, which turns it against the crank. The steps of each pair add up to 20 cm, so a crossed
    // belt is exactly as long on every pair.
    for (let k = 0; k < 3; k++) {
      const x = XC + (k - 1) * STEP;
      r.belt({
        name: `belt ${k}`, grip: GRIP, width: BELT_W, fork: { joint: shift, stop: k },
        pulleys: [{ joint: turn, radius: crankR[k], at: [x, YK, ZK] }, { joint: wind, radius: drumR[k], at: [x, YD, ZD], wrap: v.crossed ? -1 : 1 }],
      });
    }

    // The gate: planks and battens, a lug for the cable, and a rack up its right edge that the pawl on the post rides.
    const rack: PartDef[] = [part.box([0.02, GH - 0.06, 0.016], { at: [GW / 2 - 0.075, 0, GT / 2 + 0.008], color: IRON, visualOnly: true })];
    for (let y = -GH / 2 + 0.05; y < GH / 2 - 0.04; y += 0.03) {
      rack.push(part.box([0.016, 0.016, 0.016], { at: [GW / 2 - 0.062, y, GT / 2 + 0.008], rot: [0, 0, 45], color: IRON, visualOnly: true }));
    }
    const gate = r.body({
      name: 'gate', at: [XG, Y0 + GH / 2, ZG], mass: MASS, color: WOOD,
      parts: [
        part.box([GW, GH, GT]),
        ...[-0.3, 0.3].map((x) => part.box([0.08, GH - 0.04, 0.012], { at: [x, 0, GT / 2 + 0.006], color: '#9c7041', visualOnly: true })),
        ...[-0.2, 0.2].map((y) => part.box([GW - 0.12, 0.06, 0.012], { at: [0, y, GT / 2 + 0.006], color: '#9c7041', visualOnly: true })),
        part.box([0.05, 0.035, 0.03], { at: [0, GH / 2 + 0.017, 0], color: IRON, visualOnly: true }),
        ...rack,
      ],
    });
    r.slide(r.room, gate, {
      at: [XG, Y0 + GH / 2, ZG], axis: [0, 1, 0], limits: [0, RISE + 0.004], friction: 20,
      ratchet: { dir: 1 }, stiffness: 100000, damping: 4000, maxForce: 3000,
    });
    const top = Y0 + GH + RISE;
    r.body({
      at: [XG, 0, ZG], fixed: true, color: '#8f8a82',
      parts: [
        // The posts either side, the grooves the gate's edges run in, the lintel over its top with a gap for the
        // cable, and the sill under it.
        ...[-1, 1].map((s) => part.box([0.07, top + 0.12, 0.3], { at: [s * (GW / 2 + 0.047), (top + 0.12) / 2, -0.07] })),
        ...[-1, 1].flatMap((s) => [-1, 1].map((f) => part.box([0.04, top + 0.12, 0.02], { at: [s * (GW / 2 - 0.008), (top + 0.12) / 2, f * (GT / 2 + 0.012)], visualOnly: true }))),
        ...[-1, 1].map((s) => part.box([GW / 2 - 0.04, 0.1, 0.12], { at: [s * (GW / 4 + 0.02), top + 0.05, 0], visualOnly: true })),
        part.box([GW + 0.18, Y0 - 0.004, 0.3], { at: [0, (Y0 - 0.004) / 2, -0.07] }),
        // The pawl on the right post, its tip down in the gate's rack.
        part.box([0.104, 0.018, 0.014], { at: [GW / 2 - 0.0025, PAWL_Y - 0.03, GT / 2 + 0.03], rot: [0, 0, 35.2], color: IRON, visualOnly: true }),
        part.cylinder(0.014, 0.03, { at: [GW / 2 + 0.04, PAWL_Y, GT / 2 + 0.03], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.box([0.05, 0.05, 0.012], { at: [GW / 2 + 0.047, PAWL_Y, GT / 2 + 0.018], visualOnly: true }),
        // The culvert behind the gate, dark, and the channel running out in front of it.
        part.box([GW - 0.04, GH - 0.02, 0.01], { at: [0, Y0 + GH / 2, -2.945 - ZG], color: DARK, visualOnly: true }),
        part.box([GW + 0.1, 0.004, 1.3], { at: [0, 0.002, 0.75], color: '#7f8c90', visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.08, 0.1, 1.3], { at: [s * (GW / 2 + 0.09), 0.05, 0.75], visualOnly: true })),
      ],
    });
    const lug: Vec3 = [XG, Y0 + GH + 0.03, ZG];
    const hang: Vec3 = [XG, YD, ZG];
    r.cable({ points: [[r.room, hang], [gate, lug]], length: hang[1] - lug[1] + SLACK, drum: { joint: wind, radius: RB } });
    // A line on the drum's barrel that goes taut if the drum is turned back past where it started, so cranking back
    // never pays out more cable than the closed gate hangs on.
    const ends: [null, Vec3][] = [[r.room, [XG, YD, ZD]], [r.room, [XG, YD + 0.001, ZD]]];
    r.cable({ points: ends, length: 0.001 + SLACK / 2, drum: { joint: wind, radius: -RB } });

    r.goal(r.outline(gate, { at: [XG, Y0 + GH / 2 + RISE, ZG] }));
  },
});
