//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Service lift: a hand-cranked lift that should work and does not, with two faults in plain view.
//
// A lift car, an open box on two guides, stands at the foot of its shaft, and its outline waits at the top landing,
// 1.8 m up. Its cable runs up over a big sheave at the head of the shaft and down to a drum at waist height beside it,
// held by a ratchet. A roller chain runs level along the back wall from a sprocket on the drum's shaft to a big sprocket
// on a cross shaft; the cross shaft comes forward to a pair of mitre gears, which turn a short upright shaft; and that
// shaft stands bare above them, beside the long pinion of a hand crank, an eighth of a turn a click. Nothing is broken,
// but drive never reaches the drum, for two reasons a person can see from where they stand.
//
// The upright shaft's gear is missing. Three lie on a shelf beside the crank, 40, 30 and 20 teeth, all of one tooth
// size. Only one reaches from the bare axle to the pinion's teeth, the one as wide as the gap between them (see
// Variants): a bigger one would overlap the pinion and will not go on (its pale copy is red there), and a smaller one
// goes on with a plain gap to the pinion and turns nothing. And the chain hangs slack: its jockey sprocket hangs under
// the end of an arm that rests on a peg in the upper of two slots, holding the jockey clear above the chain's sagging
// upper run. With the peg out of the upper slot (in the lower one, or anywhere) the arm comes down until the chain,
// pressed out of line by the jockey, is as long as it is and holds it. Cranked as found, the pinion turns alone; with
// only the gear right, the bevels and the cross shaft's sprocket turn inside the slack chain and the drum stays still;
// with only the chain right, nothing past the pinion turns. Put both right, and the crank winds the car up 4.7 cm a
// click, 38 to 40 clicks to the landing, where the drum stops (its hinge's limit, a stop in the drum's ratchet) and
// holds it, however far the crank is turned on.
//
// Variants: the crank's pinion and how far from the bare axle it stands, and so which gear on the shelf reaches it.
//   v0  an 18-tooth pinion (9 cm) 24 cm from the axle: the 30
//   v1  a 12-tooth pinion (6 cm) 16 cm from it: the 20
//   v2  a 24-tooth pinion (12 cm) 32 cm from it: the 40
// Each solution: that gear onto the axle, the peg out of the upper slot into the lower, and forty clicks. Each pinion
// is three fifths of the gear that fits, so the train is the same in all three (crank to drum 1.2) and the car rises
// 4.7 cm a click in each. The crank and its pedestal are all that differ: the shelf, the gears on it, the axle, the
// train, the chain, the jockey, its peg and slots stand where they were built, to the millimetre. Only the gear in the
// axle's seat decides, and only the one that fits meshes. One size up overlaps the pinion's solid disc by 2.6 cm, two
// sizes up by 7.6, and the pinion stands 11 cm tall so neither can be set over it; one size down goes on with a 5 cm
// gap to the pinion's teeth, two down with 10 cm, three to eight times what gears may be off and still mesh (6% of the
// two pitch radii, 1.1 to 1.6 cm). So each solution played on another variant has its gear refused (the 40 in v0 and
// v1, the 30 in v1) or seated with a gap (the 20 in v0 and v2, the 30 in v2), and the crank turns the pinion alone: no
// answer opens another, or lies on the way to one, and the car stays at the foot of its shaft until the right gear is
// in. In v1 only the 20 goes on at all; in v2 all three do, and two turn nothing. A player tells the variants apart by
// looking, at the pinion's size and the gap between its teeth and the bare axle's middle, 15, 10 or 20 cm, as wide as
// the gear that fits (the three on the shelf are 10, 15 and 20 cm); or by trying, as the pale copy of a gear too big
// is red at the axle and a gear too small sits there with daylight to the pinion.
//
// The crank clicks an eighth of a turn, forty clicks to the landing.
//
// Numbers. Teeth are 5 mm of pitch radius each: in v0, the pinion (18) 9 cm and the 30 15 cm, on an axle 24 cm
// from the pinion's. Mitre gears, 1:1; the chain's sprockets 15 and 7.5 cm, so the drum turns twice to the cross
// shaft's once; the drum 5 cm: crank to drum 1.2. The chain is 3 cm longer than its path round its two sprockets, ten
// times what a chain may be short by and still drive (3 mm), and is drawn sagging by about 9 cm; let down, the arm
// turns 23 degrees before the jockey has pressed the chain 15 cm out of line and taken that up, and the lower slot
// stands 1.2 cm under it.
//
// The chain's length and the arm's travel are worked out with the core's own path round the sprockets, so the chain is
// taut exactly when the arm is down. The gear seat welds the gear to the upright shaft, which turns on its own hinge.
// It takes a gear however it is carried, laid flat on the axle as the gears lie on the shelf: which way round a gear
// goes is no part of the room.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { settle } from '../core/belts.ts';
import type { JointDef, PartDef, PulleyDef, SeatDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const WALL = -2.5; // the back wall
const ZC = -2.2; // the chain's plane

// The car, an open box on two guides, and the top landing to the left of the shaft.
const CAR_X = -1.95, CAR_Z = -1.95;
const CAR_W = 0.5, CAR_H = 0.34, CAR_D = 0.42, CAR_M = 8;
const BAIL = CAR_H + 0.12; // the cable's eye, over the car's floor
const LAND = 1.8; // the landing's top, where the car's floor must come to
const GUIDE = CAR_W / 2 + 0.04; // the guides' middles, either side of the car's

// The head sheave over the shaft: the cable comes down its left side to the car and its right side to the drum.
const R_SH = 0.25, Y_SH = 2.72, X_SH = CAR_X + R_SH;
const X_CABLE = CAR_X + 2 * R_SH;

// The drum at waist height beside the shaft, its barrel under the sheave and its sprocket at the back.
const R_DRUM = 0.05;
const DIR = -1; // which way the drum turns to wind in: the way the crank turned on (+) turns it
const Y_CH = 0.85; // the drum's and the cross shaft's height
const XD = X_CABLE + DIR * R_DRUM;
const R_D = 0.075; // the drum's sprocket
const TOP = (LAND - 0.002) / R_DRUM; // the drum's turn when the car's floor is level with the landing

// The cross shaft: its sprocket at the back, a mitre gear at the front where the short upright shaft meets it.
const XS = XD + 1.6;
const R_S = 0.15; // its sprocket: the drum turns twice for each turn of the cross shaft
const ZO = -1.3; // where the cross shaft and the upright shaft meet
const RB = 0.07, HB = 0.03, NB = 16; // the mitre gears

// The spur pair: the crank's pinion and the bare axle on the upright shaft, all teeth one size (5 mm of pitch
// radius a tooth).
const M = 0.005;
const Y_GEAR = 1.08; // the gears' middle plane
const GH = 0.03; // a gear's face width
const RIM = 0.012; // a gear's solid disc stops this far inside its pitch circle
const SHELF_X = XS + 18 * M + 30 * M + 0.95; // the shelf's middle, set by v0's pair and the same in every variant

// The variants: the crank's pinion, and the gear on the shelf that reaches it from the bare axle. The crank's axis
// stands as far from the axle as the two reach together, and each pinion is three fifths of the gear that fits, so the
// train turns the drum the same in all three.
interface Variant {
  /** The pinion's teeth. */
  pinion: number;
  /** The teeth of the gear that fits, and its name on the shelf. */
  fits: 20 | 30 | 40;
}
const VARIANTS: Variant[] = [
  { pinion: 18, fits: 30 }, // the crank 24 cm from the axle
  { pinion: 12, fits: 20 }, // a small pinion 16 cm from it
  { pinion: 24, fits: 40 }, // a big pinion 32 cm from it
];
const GEAR_NAME = { 20: 'twenty', 30: 'thirty', 40: 'forty' } as const;

// The chain's jockey: a sprocket hung under the end of an arm behind the chain, the arm on a pivot to its right, resting
// on a peg. As built the arm lies level and the jockey stands CLEAR above the chain's upper run, halfway along it; let
// down, the arm turns THETA_D before the chain, pressed down by the jockey, is as long as it is and holds it there.
const R_J = 0.05;
const ZA = ZC - 0.1; // the arm's plane
const LA = 0.5; // pivot to jockey, along the arm
const DROP = 0.14; // the jockey hangs this far under the arm, so the peg's holes stand clear above the chain
const ARM_T = 0.04, ARM_W = 0.03;
const PEG = 0.013; // half the square peg's side
const F = 0.5, CLEAR = 0.035;
const SLACK = 0.03; // how much longer the chain is than its path round the two sprockets
const A_PEG = 0.25; // how far along the arm from the pivot the peg holds it
const GAP = 0.012; // under the arm let down onto the chain, the lower peg stands this far clear

// The upper run, where the chain's middle runs from the pitch circle of the drum's sprocket to the cross shaft's, and
// the pivot that puts the jockey CLEAR above it, F of the way along.
const [PX, PY] = (() => {
  const dx = XS - XD, dy = 0, d = trig.hypot(dx, dy);
  const u = [dx / d, dy / d], n = [-u[1], u[0]]; // n: square to the run, upwards
  const sin = (R_D - R_S) / d, cos = Math.sqrt(1 - sin * sin);
  const nn = [sin * u[0] + cos * n[0], sin * u[1] + cos * n[1]];
  const a = [XD + R_D * nn[0], Y_CH + R_D * nn[1]], b = [XS + R_S * nn[0], Y_CH + R_S * nn[1]];
  const on = [a[0] + F * (b[0] - a[0]), a[1] + F * (b[1] - a[1])];
  return [on[0] + LA, on[1] + (R_J + CLEAR) / nn[1] + DROP];
})();
/** The jockey's axle with the arm turned down `theta`. */
const jockeyAt = (theta: number): [number, number] =>
  [PX - LA * trig.cos(theta) + DROP * trig.sin(theta), PY - LA * trig.sin(theta) - DROP * trig.cos(theta)];

// The chain's path with the arm turned down `theta`, as the core works it out. Listed from the cross shaft, so that the
// loop runs anticlockwise from the front, the way the core first tries: over the top from the cross shaft's sprocket,
// under the jockey, to the drum's.
const chainPulleys = (theta: number): { joints: JointDef[]; pulleys: PulleyDef[] } => {
  const [jx, jy] = jockeyAt(theta);
  const j = (id: string, at: Vec3): JointDef => ({ id, kind: 'hinge', a: null, b: id, at, axis: [0, 0, 1], start: 0, clicked: false, stiffness: 0, damping: 0, maxForce: 0, friction: 0 });
  return {
    joints: [j('s', [XS, Y_CH, ZC]), j('j', [jx, jy, ZC]), j('d', [XD, Y_CH, ZC])],
    pulleys: [
      { joint: 's', radius: R_S, wrap: 1, offset: 0 },
      { joint: 'j', radius: R_J, wrap: -1, offset: 0 },
      { joint: 'd', radius: R_D, wrap: 1, offset: 0 },
    ],
  };
};
const pathAt = (theta: number) => { const c = chainPulleys(theta); return settle({ joints: c.joints, seats: [] as SeatDef[] }, 'chain', c.pulleys).length; };
const CHAIN = pathAt(0) + SLACK;
const THETA_D = (() => {
  let lo = 0, hi = 0.6;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (pathAt(m) < CHAIN) lo = m; else hi = m; }
  return lo;
})();

// The pegs: the upper hole under the arm as built, the lower straight below it, GAP under the arm let down. The peg
// is square, and each hole a slot it sits in the foot of with room above, so it rests on a flat face, never against
// the slot's top.
const X_PEG = PX - A_PEG;
const Y_UP = PY - ARM_T / 2 - PEG;
const Y_LOW = PY - A_PEG * trig.tan(THETA_D) - ARM_T / 2 / trig.cos(THETA_D) - GAP / trig.cos(THETA_D) - PEG;

const flatZ = { rot: [90, 0, 0] as Vec3 };

export default defineRoom<Variant>({
  id: 'service-lift',
  number: 157,
  title: 'Service lift',
  group: 'Belts and chains',
  abilities: ['combined-mechanisms'],
  goal: 'Bring the lift car up to the top landing in its outline.',
  notes: 'The crank turns its long pinion. A gear set on the bare axle turns the short upright shaft under it, and through the bevel gears the cross shaft and its sprocket; a gear turns another only where their teeth meet. The chain carries the drive to the drum only while it is taut: slack, the sprocket turns inside it. The jockey sprocket\'s arm rests on the peg; let down, the jockey takes up the slack. The drum winds the car\'s cable in over the sheave, and a ratchet holds it.',
  palette: 'sunroom',
  size: [6, 3.2, 5],
  spawn: { at: [0.1, 1.4], look: [-0.6, 1.05, -2.1] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    { take: GEAR_NAME[variant.fits] },
    { put: GEAR_NAME[variant.fits], at: [XS, Y_GEAR, ZO] },
    { take: 'peg' },
    { put: 'peg', at: [X_PEG, Y_LOW, ZA] },
    { click: 'crank', times: 40 },
  ],
  build(r, variant) {
    const RP = variant.pinion * M; // the pinion's pitch radius
    const XK = XS + RP + variant.fits * M; // the crank's axis, as far from the axle as the pinion and the gear that fits reach
    const iron = '#5d5a66', steel = '#8f97a0', wood = '#b98a5a';

    // --- the fixed frame ---
    const frame: PartDef[] = [];
    // the guides, tied across behind the cable under the sheave, and the beam from the wall carrying the sheave's axle
    const guideTop = Y_SH - R_SH - 0.06;
    for (const s of [-1, 1]) frame.push(part.box([0.04, guideTop, 0.06], { at: [CAR_X + s * GUIDE, guideTop / 2, CAR_Z], color: iron }));
    frame.push(part.box([2 * GUIDE + 0.04, 0.05, 0.04], { at: [CAR_X, guideTop - 0.025, CAR_Z - 0.06], color: iron }));
    frame.push(part.box([0.05, 0.05, CAR_Z - 0.04 - WALL], { at: [X_SH, Y_SH, (WALL + CAR_Z - 0.04) / 2], color: iron }));
    // the landing, its top at LAND, to the left of the shaft
    const landX0 = -2.95, landX1 = CAR_X - GUIDE - 0.03;
    frame.push(part.box([landX1 - landX0, 0.06, 0.95], { at: [(landX0 + landX1) / 2, LAND - 0.03, WALL + 0.475], color: wood }));
    for (const x of [landX0 + 0.1, landX1 - 0.05]) frame.push(part.box([0.06, LAND - 0.06, 0.06], { at: [x, (LAND - 0.06) / 2, WALL + 0.9], color: wood }));
    // the drum's bearing post behind its sprocket, and a slim post in front carrying the ratchet's pawl
    frame.push(part.box([0.08, Y_CH - 0.02, 0.05], { at: [XD, (Y_CH - 0.02) / 2, ZC - 0.06], color: iron }));
    const pawlX = XD - DIR * 0.12, pawlZ = CAR_Z + 0.13;
    frame.push(part.box([0.03, Y_CH + 0.06, 0.03], { at: [pawlX, (Y_CH + 0.06) / 2, pawlZ + 0.03], color: iron }));
    frame.push(part.box([0.1, 0.022, 0.016], { at: [pawlX + DIR * 0.045, Y_CH + 0.075, pawlZ], rot: [0, 0, DIR * 22], color: iron, visualOnly: true }));
    // the cross shaft's bearings, and the crank's pedestal
    frame.push(part.box([0.06, Y_CH - 0.03, 0.06], { at: [XS, (Y_CH - 0.03) / 2, ZC - 0.07], color: iron }));
    frame.push(part.box([0.06, Y_CH - 0.03, 0.06], { at: [XS, (Y_CH - 0.03) / 2, ZO - RB - 0.1], color: iron }));
    frame.push(part.box([0.08, Y_GEAR - 0.05, 0.08], { at: [XK, (Y_GEAR - 0.05) / 2, ZO], color: iron }));
    // the arm's pivot block on the wall
    frame.push(part.box([0.06, 0.06, ZA - ARM_W / 2 - 0.006 - WALL], { at: [PX, PY, (WALL + ZA - ARM_W / 2 - 0.006) / 2], color: iron }));
    // the peg's bracket: a plate on the wall behind the arm and a cheek in front of it, each with the two slots
    const SW = PEG + 0.003, SH = 2 * PEG + 0.025, PT = 0.02; // a slot's half width and its height; the plates' thickness
    const zBack = ZA - ARM_W / 2 - 0.01 - PT / 2, zFront = ZA + ARM_W / 2 + 0.01 + PT / 2;
    const footUp = Y_UP - PEG - 0.002, footLow = Y_LOW - PEG - 0.002; // the slots' feet
    const plateTop = footUp + SH + 0.03, plateBot = footLow - 0.03;
    for (const z of [zBack, zFront]) {
      const w = 0.1, color = z === zFront ? steel : iron;
      const fill = (y0: number, y1: number) => frame.push(part.box([2 * SW, y1 - y0, PT], { at: [X_PEG, (y0 + y1) / 2, z], color }));
      for (const s of [-1, 1]) frame.push(part.box([w / 2 - SW, plateTop - plateBot, PT], { at: [X_PEG + s * (w / 4 + SW / 2), (plateTop + plateBot) / 2, z], color }));
      fill(plateBot, footLow);
      fill(footLow + SH, footUp);
      fill(footUp + SH, plateTop);
    }
    frame.push(part.box([0.1, 0.03, zFront - WALL + PT / 2], { at: [X_PEG, plateTop + 0.015, (WALL + zFront + PT / 2) / 2], color: iron }));
    // the shelf the spare gears lie on
    const shelfY = 0.86, shelfX = SHELF_X, shelfZ = ZO;
    frame.push(part.box([1.1, 0.04, 0.5], { at: [shelfX, shelfY - 0.02, shelfZ], color: wood }));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) frame.push(part.box([0.05, shelfY - 0.04, 0.05], { at: [shelfX + sx * 0.5, (shelfY - 0.04) / 2, shelfZ + sz * 0.2], color: wood }));
    r.body({ name: 'frame', at: [0, 0, 0], fixed: true, parts: frame });

    // --- the car ---
    const car = r.body({
      name: 'car', at: [CAR_X, 0.002, CAR_Z], mass: CAR_M, color: 3,
      parts: [
        part.box([CAR_W, 0.02, CAR_D], { at: [0, 0.01, 0] }),
        ...[-1, 1].map((s) => part.box([0.02, CAR_H - 0.02, CAR_D], { at: [s * (CAR_W / 2 - 0.01), CAR_H / 2 + 0.01, 0] })),
        ...[-1, 1].map((s) => part.box([CAR_W - 0.04, CAR_H - 0.02, 0.02], { at: [0, CAR_H / 2 + 0.01, s * (CAR_D / 2 - 0.01)] })),
        ...[-1, 1].map((s) => part.box([0.02, BAIL - CAR_H, 0.02], { at: [s * (CAR_W / 2 - 0.01), (CAR_H + BAIL) / 2, 0], color: iron })),
        part.box([CAR_W, 0.02, 0.02], { at: [0, BAIL, 0], color: iron }),
      ],
    });
    r.slide(r.room, car, { at: [CAR_X, 0.2, CAR_Z], axis: [0, 1, 0], limits: [-0.002, LAND + 0.04], friction: 2 });

    // --- the drum, its ratchet wheel, and the sheave ---
    const drumAt: Vec3 = [XD, Y_CH, CAR_Z];
    const drumBody = r.body({
      name: 'drum', at: drumAt, mass: 6, role: 'cargo',
      parts: [
        part.cylinder(R_DRUM, 0.16, { ...flatZ, color: wood }),
        ...[-1, 1].map((s) => part.cylinder(R_DRUM + 0.03, 0.012, { at: [0, 0, s * 0.086], ...flatZ, color: iron })),
        part.cylinder(0.015, 0.3, { at: [0, 0, -0.03], ...flatZ, visualOnly: true, color: steel }),
        part.cylinder(0.015, CAR_Z - ZC + 0.1, { at: [0, 0, (ZC - CAR_Z - 0.04) / 2], ...flatZ, visualOnly: true, color: steel }),
        part.sprocket(R_D, 0.012, { at: [0, 0, ZC - CAR_Z], ...flatZ, visualOnly: true }),
        part.gear(0.07, 0.02, 12, { at: [0, 0, 0.13], ...flatZ, visualOnly: true, color: iron }),
      ],
    });
    const drum = r.hinge(r.room, drumBody, { at: [XD, Y_CH, ZC], axis: [0, 0, 1], friction: 0.5, ratchet: { dir: DIR }, limits: DIR > 0 ? [-60, TOP] : [-TOP, 60], stiffness: 3000, damping: 300, maxForce: 80 });
    const sheave = r.body({
      name: 'sheave', at: [X_SH, Y_SH, CAR_Z], mass: 4, role: 'cargo',
      parts: [part.pulley(R_SH, 0.04, { ...flatZ, visualOnly: true }), part.cylinder(R_SH - 0.03, 0.02, { ...flatZ })],
    });
    const sheaveHinge = r.hinge(r.room, sheave, { at: [X_SH, Y_SH, CAR_Z], axis: [0, 0, 1], friction: 0.1, stiffness: 300, damping: 20 });
    r.couple(drum, sheaveHinge, R_DRUM / R_SH);
    r.cable({
      points: [[r.room, [X_CABLE, Y_CH, CAR_Z]], [r.room, [X_CABLE, Y_SH, CAR_Z]], [r.room, [CAR_X, Y_SH, CAR_Z]], [car, [CAR_X, 0.002 + BAIL, CAR_Z]]],
      drum: { joint: drum, radius: DIR * R_DRUM },
    });

    // --- the cross shaft ---
    const cross = r.body({
      name: 'cross shaft', at: [XS, Y_CH, ZO], mass: 3, role: 'cargo',
      parts: [
        part.cylinder(0.015, ZO - RB - ZC, { at: [0, 0, (ZC - ZO - RB) / 2], ...flatZ, color: steel }),
        part.bevel(RB, HB, NB, { at: [0, 0, -(RB - HB / 2)], rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(0.03, HB, { at: [0, 0, -(RB - HB / 2)], ...flatZ }),
        part.sprocket(R_S, 0.012, { at: [0, 0, ZC - ZO], ...flatZ, visualOnly: true }),
        part.cylinder(0.04, 0.03, { at: [0, 0, ZC - ZO], ...flatZ }),
      ],
    });
    const crossHinge = r.hinge(r.room, cross, { at: [XS, Y_CH, ZO], axis: [0, 0, 1], friction: 0.1 });

    // --- the upright shaft, with the bare axle on top ---
    const upright = r.body({
      name: 'upright shaft', at: [XS, Y_CH, ZO], mass: 2, role: 'cargo',
      parts: [
        part.bevel(RB, HB, NB, { at: [0, RB - HB / 2, 0], rot: [180, 180 / NB, 0], visualOnly: true }),
        part.cylinder(0.03, HB, { at: [0, RB - HB / 2, 0] }),
        part.cylinder(0.014, Y_GEAR + GH / 2 - (Y_CH + RB), { at: [0, (Y_GEAR + GH / 2 - Y_CH + RB) / 2, 0], color: steel }),
        part.cylinder(0.026, 0.008, { at: [0, Y_GEAR - GH / 2 - 0.004 - Y_CH, 0], color: steel }),
      ],
    });
    r.hinge(r.room, upright, { at: [XS, Y_CH, ZO], axis: [0, 1, 0], friction: 0.1 });

    // --- the crank and its long pinion ---
    const PIN_H = 0.11; // the pinion's face, from the gears' lower face up
    const crankTop = Y_GEAR + 0.16;
    const crank = r.body({
      name: 'crank', at: [XK, Y_GEAR, ZO], mass: 1.5, role: 'worked',
      parts: [
        // Drawn as one long pinion; the lower face, in the gears' plane, is the one that meshes.
        part.gear(RP, GH, variant.pinion, { visualOnly: true }),
        part.gear(RP, PIN_H - GH, variant.pinion, { at: [0, PIN_H / 2, 0], visualOnly: true }),
        part.cylinder(RP - RIM, PIN_H - 0.005, { at: [0, PIN_H / 2 - GH / 2, 0] }),
        part.cylinder(0.03, crankTop - Y_GEAR - (PIN_H - GH / 2), { at: [0, (crankTop - Y_GEAR + PIN_H - GH / 2) / 2, 0] }),
        part.cylinder(0.02, 0.04, { at: [0, -GH / 2 - 0.02, 0], visualOnly: true, color: steel }),
      ],
    });
    // An eighth of a turn a click, from 40 clicks back to 200 on.
    r.hinge(r.room, crank, {
      at: [XK, Y_GEAR, ZO], axis: [0, 1, 0],
      stops: Array.from({ length: 241 }, (_, i) => ((i - 40) * Math.PI) / 4), start: 40,
      handle: { name: 'crank', at: [0, crankTop - Y_GEAR, 0], normal: [0, 1, 0] },
    });

    // --- the spare gears on the shelf, and the axle that takes them ---
    const gear = (name: string, teeth: number, at: Vec3, mass: number): BodyRef => r.body({
      name, at, mass, carry: true,
      parts: [
        part.gear(teeth * M, GH, teeth, { visualOnly: true }),
        part.cylinder(teeth * M - RIM, GH - 0.005),
        part.cylinder(0.03, GH + 0.01, { visualOnly: true, color: steel }),
      ],
    });
    const gears = [
      gear('forty', 40, [shelfX + 0.3, shelfY + GH / 2, shelfZ], 1.6),
      gear('thirty', 30, [shelfX - 0.15, shelfY + GH / 2, shelfZ], 1.0),
      gear('twenty', 20, [shelfX - 0.42, shelfY + GH / 2, shelfZ], 0.5),
    ];
    r.seat({ name: 'axle', body: upright, at: [XS, Y_GEAR, ZO], attach: 'weld', radius: 0.12, accepts: gears, orient: 'any' });

    // --- the jockey arm, the sprocket hung under its end, and its peg ---
    const [JX, JY] = jockeyAt(0);
    const arm = r.body({
      name: 'arm', at: [PX, PY, ZA], mass: 1.5, role: 'cargo',
      parts: [
        part.box([LA + 0.05, ARM_T, ARM_W], { at: [-LA / 2, 0, 0] }),
        part.box([0.035, DROP + 0.02, ARM_W], { at: [-LA, -DROP / 2, 0] }),
        part.cylinder(0.035, ARM_W + 0.01, { ...flatZ, color: steel }),
      ],
    });
    r.hinge(r.room, arm, { at: [PX, PY, ZA], axis: [0, 0, 1], friction: 0.5, limits: [-0.05, THETA_D + 0.12] });
    const jock = r.body({
      name: 'jockey', at: [JX, JY, ZA], mass: 0.5, role: 'cargo',
      parts: [
        part.sprocket(R_J, 0.012, { at: [0, 0, ZC - ZA], ...flatZ, visualOnly: true }),
        part.cylinder(R_J - 0.012, 0.01, { at: [0, 0, ZC - ZA], ...flatZ }),
        part.cylinder(0.012, ZC - ZA, { at: [0, 0, (ZC - ZA) / 2], ...flatZ, color: steel, visualOnly: true }),
      ],
    });
    const jockHinge = r.hinge(arm, jock, { at: [JX, JY, ZA], axis: [0, 0, 1], friction: 0.05 });
    const pegLen = zFront - zBack + PT + 0.024;
    const peg = r.body({
      name: 'peg', at: [X_PEG, Y_UP, ZA], mass: 0.8, carry: true, color: 2,
      parts: [
        part.box([2 * PEG, 2 * PEG, pegLen], { at: [0, 0, (zBack + zFront) / 2 - ZA] }),
        part.cylinder(0.03, 0.03, { at: [0, 0, zFront + PT / 2 + 0.027 - ZA], ...flatZ }),
      ],
    });
    for (const [name, y] of [['upper hole', Y_UP], ['lower hole', Y_LOW]] as const) r.seat({ name, at: [X_PEG, y, ZA], radius: 0.06, accepts: [peg] });

    // --- the chain ---
    r.belt({
      name: 'chain', kind: 'chain', length: CHAIN,
      pulleys: [
        { joint: crossHinge, radius: R_S, at: [XS, Y_CH, ZC] },
        { joint: jockHinge, radius: R_J, wrap: -1, at: [JX, JY, ZC] },
        { joint: drum, radius: R_D, at: [XD, Y_CH, ZC] },
      ],
    });

    r.goal(r.outline(car, { at: [CAR_X, LAND, CAR_Z] }));
  },
});
