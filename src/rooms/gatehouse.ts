//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gatehouse: a portcullis winch with a gear missing from its train, and the gatehouse clock beside it.
//
// A 12 kg portcullis hangs by a cord from a drum on a gear board on the back wall. The board's gears turn in two planes
// 8 cm apart. In v0 (the variants are below), the crank's pinion (radius 0.10, 12 teeth) turns in the back plane, close
// to the board, and the drum's wheel (radius 0.20, 24 teeth) in the front plane, standing out from it. Between them is
// a stud, a fixed pin that takes a gear in either plane, 0.29 m from both shafts: a wheel behind meshes the crank's
// pinion, a pinion in front meshes the drum's wheel. A loose pinion sits on the front of the stud, meshing the drum's
// wheel, and a loose wheel lies on the bench below. To the left hangs the gatehouse clock: a chapter ring, one hand,
// and a train of the same gears, a setting crank's pinion in the back plane, then a double gear on a stud, then a
// pinion on the hand's arbor in the front plane. The double gear is a wheel with a pinion on its face, one piece: the
// clock's crank turns it and it turns the hand, a quarter turn a click. It lifts off its stud like any gear on a stud.
//
// Gears whose teeth meet in one plane turn each other, opposite ways at the inverse ratio of their sizes. A gear on a
// stud turns freely on it, on its own. A gear on a shaft turns with the shaft and does not come off. The crank turns
// a whole turn a click, without end; through a wheel and pinion on the stud it turns the drum a quarter turn, which
// winds 11.8 cm of cord, so 8 turns lift the portcullis 0.94 m into its outline. There the drum stops (it is held at
// the outline, so cranking on leaves the gate where it is). With no gear between, the drum runs free, with heavy
// friction, and the gate sinks back onto its sill.
//
// Crux: the drive must pass from the back plane to the front plane on the stud, so the gear there must be a wheel
// and a pinion fixed together. The only such gear in the room is working in the clock. Take the double gear off the
// clock's stud, take the loose pinion off the winch's, put the double gear on and crank 8 turns.
//
// The box: the loose pinion is the train's half-made repair, and the spare wheel on the bench is plainly what it
// lacks: the pinion does not reach the crank's (its teeth stop 8 cm short, in the other plane). Put the wheel on the
// stud and it goes behind the pinion (in front it would run into the drum's wheel) and meshes the crank's pinion, and
// from the front the pair looks just like the clock's double gear. Crank, and the wheel turns while the pinion, the
// drum and the gate stand still: two gears on a stud each turn on their own. No arrangement of the loose gears does
// better. Of the 125 ways to put the three gears on the four stud places or leave them off, 23 can be built; the 5
// that raise the gate all have the double gear on the winch's stud, and the other 18 never move it a millimetre.
//
// Variants: the trick and the trap stay, and the moves change. Turned round (v1 and v2), the board's gears trade
// planes: the crank's pinion turns in front and the drum's wheel behind, the drum itself still in front of both, so
// the stud wants a wheel in front and a pinion behind. The clock is turned round likewise: its setting pinion in
// front, its double gear on the front of its stud with the wheel in front and the pinion behind, and the hand's pinion
// behind, the hand still in front of all. The stud's front place then takes a gear the far way round, as the clock's
// does, so the double gear goes on as it came off, and from the front the half-made repair, a wheel in front with the
// pinion behind it, looks just like it. And the cord is wound under the drum, leaving its underside on the side toward
// the gate, so the drum takes it in turning the other way, and the crank is cranked back. Which loose gear starts on
// the stud changes too, in the plane where it meshes its neighbour, the other lying on the bench:
//   v0  as built      the pinion on the stud's front   take the pinion off, the double gear on, crank 8 turns on
//   v1  turned round  the wheel on the stud's front    take the wheel off, the double gear on, crank 8 turns back
//   v2  turned round  the pinion on the stud's back    take the pinion off, the double gear on, crank 8 turns back
// In each the spare goes on the stud's other place and the pair fails as v0's does: the wheel turns with the crank
// while the pinion, the drum and the gate stand still. In each, as in v0, 23 of the 125 ways to place the gears can be
// built, and only the 5 with the double gear on the winch's stud raise the gate, there cranked the right way. No
// variant's answer opens another. v1's leaves the pinion on the stud in v0 and v2, where it takes the wheel off the
// bench, and theirs leave v1's wheel on its stud: the stud's own gear stays in the double gear's way. v0's and v2's
// both take the pinion off and put the double gear on, the one the other way round from the other (the stud takes it
// whichever way fits), and differ in the crank: cranked on in v2, or back in v0, the drum pays the cord out and it
// hangs slack while the gate stays on its sill, so 16 turns the right way are then needed. A player tells them apart by
// looking: which gear is on the stud and in which plane (a pinion in front, a wheel in front, a pinion behind), the
// crank's pinion behind the handle or under it, the drum's wheel in front or behind, the clock's double gear showing
// its pinion or its wheel, and the cord leaving the top of the drum or its underside. And by trying: with the double
// gear in, one turn of the crank lifts the gate 12 cm or pays out cord, drawn sagging, to be wound in again.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// The back wall, and the two planes the gears turn in in front of the boards.
const WALL = -3;
const ZB = WALL + 0.06; // the boards' front faces
const GH = 0.03; // gear thickness
const ZK = ZB + 0.035; // the back plane
const DEPTH = 0.08; // from the back plane to the front plane
const ZF = ZK + DEPTH; // the front plane
const STUD_END = ZF + GH / 2 + 0.012;

// Two sizes of gear with teeth of one size: a pinion and a wheel twice as big.
const RP = 0.1, NP = 12;
const RW = 0.2, NW = 24;
const MESH = 0.965; // centre distance, as a share of the two radii, at which the drawn teeth interleave
const PW = MESH * (RP + RW); // a pinion and a wheel
const PP = MESH * 2 * RP; // two pinions

// The winch: the crank's pinion, the stud and the drum's wheel in a row.
const Y0 = 1.32;
const XA = -1.32;
const XS = XA + PW;
const XB = XS + PW;
const DRUM_R = 0.075;
const DRUM_L = 0.08;
const DZ = ZF + GH / 2 + 0.014 + DRUM_L / 2; // the plane the cord runs in
const SLACK = 0.004; // the cord starts a little slack, so the gate rests on its sill
const RAISE = 8; // crank turns that lift the portcullis from its sill to its outline
const LIFT = RAISE * (Math.PI / 2) * DRUM_R; // each turn of the crank turns the drum a quarter turn
const STRETCH = 0.003; // how far the cord gives under the gate
const BENCH_Y = 0.72, BENCH_Z = WALL + 0.3; // the bench's top

// The portcullis.
const GATE_X = 0.85;
const GATE_W = 1.1;
const GATE_H = 1.2;
const GATE_Y = 0.03 + GATE_H / 2;
const GATE_MASS = 12;
const PULLEY_R = 0.085;
const PULLEY_Y = 2.7;

// The clock: the hand's arbor, the stud below it, and the setting crank's pinion down to the right.
const XH = -2.45, YH = 1.95;
const XC = XH, YC = YH - PP;
const SET_ANGLE = -37.5; // a tooth of the double gear's wheel points this way
const XK = XC + PW * trig.cos(deg(SET_ANGLE)), YK = YC + PW * trig.sin(deg(SET_ANGLE));

const BRASS = '#d6a640';
const IRON = '#5d5a62';
const WOOD = '#7a5a3c';
const flat = { rot: [90, 0, 0] as Vec3 };

/**
 * A gear turning about its body's z axis at depth z: drawn teeth (a tooth pointing `phase` degrees round from +x),
 * and inside them a solid with a flat under each tooth, so a gear stood on its rim rocks to rest as a toothed one
 * does instead of rolling away. Phases are chosen so that every pair that meshes has a tooth facing a gap.
 */
const gear = (r: number, teeth: number, z: number, phase: number): PartDef[] => {
  const pts: Vec3[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = deg(phase + (360 * i) / teeth);
    for (const dz of [-0.3 * GH, 0.3 * GH]) pts.push([0.8 * r * trig.cos(a), 0.8 * r * trig.sin(a), dz]);
  }
  return [
    part.gear(r, GH, teeth, { at: [0, 0, z], rot: [90, phase, 0], visualOnly: true, color: BRASS }),
    part.hull(pts, { at: [0, 0, z], color: BRASS }),
  ];
};
const hub = (): PartDef => part.cylinder(0.035, GH + 0.01, { ...flat, color: BRASS, visualOnly: true });

// The variants: which way round the gear planes are, which loose gear starts on the winch's stud, and which way the
// cord is wound on the drum.
type Variant = {
  /** The planes turned round: the crank's pinion in front, the drum's wheel behind, and the clock's train likewise. */
  swap: boolean;
  /** The loose gear on the winch's stud, in the plane where it meshes its neighbour; the other lies on the bench. */
  onStud: 'pinion' | 'wheel';
  /** The cord wound under the drum, so the drum takes it in turning the other way, and the crank is cranked back. */
  under: boolean;
};
const VARIANTS: readonly Variant[] = [
  { swap: false, onStud: 'pinion', under: false },
  { swap: true, onStud: 'wheel', under: true },
  { swap: true, onStud: 'pinion', under: true },
];
// A gear on the front of a stud the far way round: turned half round about the vertical, so a double gear's wheel is in
// front and its pinion behind, and turning about -z, as a gear seen from behind does.
const TURNED = { rot: [0, 180, 0] as Vec3, axis: [0, 0, -1] as Vec3 };

export default defineRoom<Variant>({
  id: 'gatehouse',
  number: 171,
  title: 'Gatehouse',
  group: 'Gears and cranks',
  abilities: ['out-of-the-box'],
  goal: 'Raise the portcullis to its outline.',
  notes: 'The crank turns the pinion on its shaft. Gears whose teeth meet in one plane turn each other. A gear on a stud lifts off, and on a stud it turns freely, on its own. The drum winds the cord to the portcullis.',
  palette: 'meadow',
  size: [7, 3, 6],
  spawn: { at: [-0.3, 0.6], look: [-0.75, 1.35, WALL] },
  variants: VARIANTS,
  solution: (v) => {
    const off = v.onStud === 'pinion' ? 'loose pinion' : 'spare wheel';
    return [
      { take: off },
      { put: off, at: [XB, BENCH_Y, BENCH_Z] },
      { take: 'double gear' },
      { put: 'double gear', at: [XS, Y0, v.swap ? ZF : ZK] },
      { click: 'crank', times: v.under ? -RAISE : RAISE },
    ];
  },
  build(r, v) {
    // The planes the crank's pinion and the clock's setting pinion turn in, and the drum's wheel and the hand's pinion.
    const zCrank = v.swap ? ZF : ZK, zDrum = v.swap ? ZK : ZF;
    // A gear on the winch's stud in either plane, as its seat there puts it.
    const onStudAt = (z: number) => (v.swap && z === ZF ? { at: [XS, Y0, z] as Vec3, rot: TURNED.rot } : { at: [XS, Y0, z] as Vec3 });

    // The winch board: a plate on the wall, a boss at each shaft, and the stud.
    const board = r.body({
      name: 'winch board', at: [0, 0, 0], fixed: true,
      parts: [
        part.box([XB - XA + 0.62, 0.66, ZB - WALL], { at: [(XA + XB) / 2, Y0, (WALL + ZB) / 2], color: WOOD }),
        ...[XA, XS, XB].map((x) => part.cylinder(0.05, 0.01, { at: [x, Y0, ZB + 0.005], ...flat, color: IRON, visualOnly: true })),
        part.cylinder(0.02, STUD_END - ZB, { at: [XS, Y0, (ZB + STUD_END) / 2], ...flat, color: IRON }),
      ],
    });

    // The crank's pinion, in the back plane (turned round, the front), its shaft running out to the crank in front.
    const crank = r.body({
      name: 'crank pinion', at: [XA, Y0, zCrank], mass: 1, role: 'worked',
      parts: [
        ...gear(RP, NP, 0, 0),
        part.cylinder(0.02, ZF + GH / 2 - ZB, { at: [0, 0, (ZB + ZF + GH / 2) / 2 - zCrank], ...flat, color: IRON, visualOnly: true }),
      ],
    });
    r.hinge(board, crank, {
      at: [XA, Y0, zCrank], axis: [0, 0, 1], stops: [0], wrap: true,
      stiffness: 60, damping: 10, maxForce: 30,
      handle: { name: 'crank', at: [0, 0, (v.swap ? 0 : DEPTH) + GH / 2 + 0.006], normal: [0, 0, 1], sign: 1 },
    });

    // The drum and its wheel, in the front plane (turned round, the back), the drum itself in front of both planes.
    // Free when nothing drives it, with heavy friction; held at the top.
    const drum = r.body({
      name: 'drum', at: [XB, Y0, zDrum], mass: 4, role: 'worked',
      parts: [
        ...gear(RW, NW, 0, 7.5),
        part.cylinder(0.025, DZ + DRUM_L / 2 - ZB, { at: [0, 0, (ZB + DZ + DRUM_L / 2) / 2 - zDrum], ...flat, color: IRON, visualOnly: true }),
        part.cylinder(DRUM_R, DRUM_L, { at: [0, 0, DZ - zDrum], ...flat, color: '#c8a070' }),
        part.cylinder(DRUM_R + 0.025, 0.012, { at: [0, 0, DZ - zDrum - DRUM_L / 2 - 0.006], ...flat, color: '#c8a070' }),
        part.cylinder(DRUM_R + 0.025, 0.012, { at: [0, 0, DZ - zDrum + DRUM_L / 2 + 0.006], ...flat, color: '#c8a070' }),
      ],
    });
    const wound = (LIFT + SLACK) / DRUM_R;
    const drumJoint = r.hinge(board, drum, {
      at: [XB, Y0, zDrum], axis: [0, 0, 1], stiffness: 1000, damping: 40, maxForce: 40, friction: 5,
      limits: v.under ? [-wound, 60] : [-60, wound],
    });

    // The two loose gears: one on the stud, meshing its neighbour (a pinion the drum's wheel, a wheel the crank's
    // pinion), the other lying on the bench.
    const benchAt = { at: [XA + 0.05, BENCH_Y + 0.3 * GH + 0.002, BENCH_Z] as Vec3, rot: [-90, 0, 0] as Vec3 };
    const pinion = r.body({
      name: 'loose pinion', ...(v.onStud === 'pinion' ? onStudAt(zDrum) : benchAt), mass: 0.25, carry: true, role: 'loose', angularDamping: 2,
      parts: [...gear(RP, NP, 0, 0), hub()],
    });

    // The bench under the board.
    r.body({
      name: 'bench', at: [0, 0, 0], fixed: true,
      parts: [
        part.box([1.4, 0.05, 0.5], { at: [(XA + XB) / 2, BENCH_Y - 0.025, BENCH_Z], color: WOOD }),
        ...[-1, 1].map((s) => part.box([0.06, BENCH_Y - 0.05, 0.42], { at: [(XA + XB) / 2 + s * 0.62, (BENCH_Y - 0.05) / 2, BENCH_Z] })),
      ],
    });
    const wheel = r.body({
      name: 'spare wheel', ...(v.onStud === 'wheel' ? onStudAt(zCrank) : benchAt), mass: 0.6, carry: true, role: 'loose', angularDamping: 2,
      parts: [...gear(RW, NW, 0, 7.5), hub()],
    });

    // The stud takes a gear in either plane, turning freely. Turned round, a gear goes on its front the far way round.
    const onStud = v.onStud === 'pinion' ? pinion : wheel, zStud = v.onStud === 'pinion' ? zDrum : zCrank;
    r.seat({ name: 'stud back', body: board, at: [XS, Y0, ZK], attach: 'hinge', axis: [0, 0, 1], holding: zStud === ZK ? onStud : undefined });
    r.seat({ name: 'stud front', body: board, at: [XS, Y0, ZF], attach: 'hinge', ...(v.swap ? TURNED : { axis: [0, 0, 1] as Vec3 }), holding: zStud === ZF ? onStud : undefined });

    // The portcullis: a heavy gate sliding up a frame in front of a dark doorway, its cord down from a pulley. The cord
    // comes down past the left post's head, so a slot is cut through the head for it, and the head beam stands back
    // behind both runs of it.
    const gateZ = DZ;
    const postW = 0.09, postX = GATE_W / 2 + postW / 2 - 0.02, frameH = 2.36;
    const slotFoot = 2.22, slotHalf = 0.013;
    const frame = r.body({
      name: 'gate frame', at: [GATE_X, 0, gateZ], fixed: true,
      parts: [
        part.box([GATE_W - 0.04, 1.75, 0.01], { at: [0, 0.875, WALL + 0.005 - gateZ], color: '#3d3129', visualOnly: true }),
        part.box([postW, frameH, 0.12], { at: [postX, frameH / 2, 0] }),
        part.box([postW, slotFoot, 0.12], { at: [-postX, slotFoot / 2, 0] }),
        ...[-1, 1].map((s) => part.box([postW, frameH - slotFoot, 0.06 - slotHalf], { at: [-postX, (frameH + slotFoot) / 2, s * (0.06 + slotHalf) / 2] })),
        part.box([postW, 0.1, gateZ - WALL], { at: [postX, frameH - 0.05, (WALL - gateZ) / 2] }),
        part.box([postW, 0.1, gateZ - WALL - slotHalf], { at: [-postX, frameH - 0.05, (WALL - gateZ - slotHalf) / 2] }),
        part.box([2 * postX + postW + 0.06, 0.1, 0.1], { at: [0, frameH + 0.05, -0.065] }),
        part.box([GATE_W + 0.2, 0.03, 0.2], { at: [0, 0.015, 0] }),
        part.box([0.16, 0.22, 0.02], { at: [-PULLEY_R, PULLEY_Y, WALL + 0.01 - gateZ] }),
        part.cylinder(0.022, DZ - WALL, { at: [-PULLEY_R, PULLEY_Y, (DZ + WALL) / 2 - gateZ], ...flat }),
        part.cylinder(PULLEY_R, 0.035, { at: [-PULLEY_R, PULLEY_Y, 0], ...flat, color: IRON }),
      ],
    });
    const bars: PartDef[] = [];
    for (let i = 0; i < 7; i++) bars.push(part.box([0.035, GATE_H, 0.035], { at: [-GATE_W / 2 + 0.06 + (i * (GATE_W - 0.12)) / 6, 0, 0] }));
    for (const y of [GATE_H / 2 - 0.04, 0.2, -0.2, -GATE_H / 2 + 0.12]) bars.push(part.box([GATE_W - 0.02, 0.05, 0.05], { at: [0, y, 0] }));
    const gate = r.body({ name: 'portcullis', at: [GATE_X, GATE_Y, gateZ], mass: GATE_MASS, role: 'cargo', color: '#6f6a64', linearDamping: 0.5, parts: bars });
    r.slide(frame, gate, { at: [GATE_X, GATE_Y, gateZ], axis: [0, 1, 0], limits: [0, LIFT + 0.15], friction: 40 });

    // The cord leaves the top of the drum, runs up to the near side of the pulley, over it and down to the gate. Wound
    // under the drum, it leaves the drum's underside on the side toward the gate and crosses to the pulley's near side,
    // along the tangent that passes between them (w is the way from the drum's axle to where it leaves).
    const px = GATE_X - PULLEY_R;
    const ux = px - XB, uy = PULLEY_Y - Y0, ul = trig.hypot(ux, uy);
    const nx = -uy / ul, ny = ux / ul;
    const along = (DRUM_R + PULLEY_R) / ul, aside = Math.sqrt(1 - along * along);
    const wx = (along * ux) / ul - aside * nx, wy = (along * uy) / ul - aside * ny;
    const points: [BodyRef, Vec3][] = [
      [board, v.under ? [XB + wx * DRUM_R, Y0 + wy * DRUM_R, DZ] : [XB + nx * DRUM_R, Y0 + ny * DRUM_R, DZ]],
      [frame, v.under ? [px - wx * PULLEY_R, PULLEY_Y - wy * PULLEY_R, DZ] : [px + nx * PULLEY_R, PULLEY_Y + ny * PULLEY_R, DZ]],
      [frame, [px, PULLEY_Y + PULLEY_R, DZ]],
      [frame, [GATE_X, PULLEY_Y, DZ]],
      [gate, [GATE_X, GATE_Y + GATE_H / 2 + 0.02, DZ]],
    ];
    const run = points.slice(1).reduce((n, [, q], i) => n + trig.hypot(q[0] - points[i][1][0], q[1] - points[i][1][1], q[2] - points[i][1][2]), 0);
    r.cable({ name: 'cord', points, length: run + SLACK, drum: { joint: drumJoint, radius: v.under ? -DRUM_R : DRUM_R } });

    // The clock: a plaque with a chapter ring, the hand on its arbor with a pinion behind it, the double gear on its
    // stud, and the setting crank's pinion.
    const clock = r.body({
      name: 'clock', at: [0, 0, 0], fixed: true,
      parts: [
        part.box([0.9, 1.2, ZB - WALL], { at: [XH + 0.05, YH - 0.25, (WALL + ZB) / 2], color: WOOD }),
        part.cylinder(0.36, 0.008, { at: [XH, YH, ZB + 0.004], ...flat, color: '#f3ead2', visualOnly: true }),
        part.cylinder(0.29, 0.01, { at: [XH, YH, ZB + 0.006], ...flat, color: WOOD, visualOnly: true }),
        ...Array.from({ length: 12 }, (_, i) => part.box([0.016, i % 3 === 0 ? 0.06 : 0.04, 0.006], {
          at: [XH + 0.325 * trig.sin(deg(30 * i)), YH + 0.325 * trig.cos(deg(30 * i)), ZB + 0.011], rot: [0, 0, -30 * i], color: '#3a302a', visualOnly: true,
        })),
        ...[[XH, YH], [XC, YC], [XK, YK]].map(([x, y]) => part.cylinder(0.045, 0.01, { at: [x, y, ZB + 0.012], ...flat, color: IRON, visualOnly: true })),
        part.cylinder(0.02, STUD_END - ZB, { at: [XC, YC, (ZB + STUD_END) / 2], ...flat, color: IRON }),
      ],
    });
    // The hand, at ten o'clock, balanced on its arbor, with its pinion in the front plane (turned round, the back), and
    // the hand itself in front of both.
    const HAND = 60;
    const hand = r.body({
      name: 'clock hand', at: [XH, YH, zDrum], mass: 0.6, role: 'worked',
      parts: [
        ...gear(RP, NP, 0, 15),
        part.cylinder(0.015, ZF + 0.05 - ZB, { at: [0, 0, (ZB + ZF + 0.05) / 2 - zDrum], ...flat, color: IRON, visualOnly: true }),
        part.box([0.025, 0.27, 0.008], { at: [-0.085 * trig.sin(deg(HAND)), 0.085 * trig.cos(deg(HAND)), v.swap ? 0.05 + DEPTH : 0.05], rot: [0, 0, HAND], color: '#2c2622', visualOnly: true }),
        part.cylinder(0.022, 0.012, { at: [0, 0, v.swap ? 0.056 + DEPTH : 0.056], ...flat, color: '#2c2622', visualOnly: true }),
      ],
    });
    r.hinge(clock, hand, { at: [XH, YH, zDrum], axis: [0, 0, 1], friction: 0.5, stiffness: 300, damping: 30, maxForce: 20 });
    const setter = r.body({
      name: 'setting pinion', at: [XK, YK, zCrank], mass: 0.6, role: 'worked',
      parts: [
        ...gear(RP, NP, 0, 7.5),
        part.cylinder(0.02, ZF + GH / 2 - ZB, { at: [0, 0, (ZB + ZF + GH / 2) / 2 - zCrank], ...flat, color: IRON, visualOnly: true }),
      ],
    });
    r.hinge(clock, setter, {
      at: [XK, YK, zCrank], axis: [0, 0, 1], stops: [0, Math.PI], wrap: true, stiffness: 60, damping: 10, maxForce: 20,
      handle: { name: 'clock crank', at: [0, 0, (v.swap ? 0 : DEPTH) + GH / 2 + 0.006], normal: [0, 0, 1], sign: -1 },
    });
    // The double gear: a wheel in the back plane and a pinion on its face in the front plane, one piece. Turned round,
    // it sits on the front of its stud the far way round, its wheel in front and its pinion behind.
    const double = r.body({
      name: 'double gear', ...(v.swap ? { at: [XC, YC, ZF] as Vec3, rot: TURNED.rot } : { at: [XC, YC, ZK] as Vec3 }), mass: 0.8, carry: true, role: 'loose', angularDamping: 2,
      parts: [
        ...gear(RW, NW, 0, 7.5),
        ...gear(RP, NP, DEPTH, 0),
        part.cylinder(0.035, DEPTH, { at: [0, 0, DEPTH / 2], ...flat, color: BRASS }),
      ],
    });
    r.seat({ name: 'clock stud back', body: clock, at: [XC, YC, ZK], attach: 'hinge', axis: [0, 0, 1], holding: v.swap ? undefined : double });
    r.seat({ name: 'clock stud front', body: clock, at: [XC, YC, ZF], attach: 'hinge', ...(v.swap ? TURNED : { axis: [0, 0, 1] as Vec3 }), holding: v.swap ? double : undefined });

    r.goal(r.outline(gate, { at: [GATE_X, GATE_Y + LIFT - STRETCH, gateZ], vertical: 0.03 }));
  },
});
