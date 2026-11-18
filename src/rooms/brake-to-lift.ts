//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Well and planet gear: a well windlass with two drums, driven through an open epicyclic gear, and a crank too weak
// to lift the bucket one to one.
//
// A 40 kg iron bucket rests at the bottom of a well, hung by its rope from one of the two drums of the windlass over
// it. The crank, at the front end of the windlass, turns a shaft that runs back through both drums to the sun gear at
// the centre of a gear mounted on the wall behind. A pawl on a ratchet wheel lets it turn only one way, and a square nut
// on a thread on the shaft, kept from turning by a slotted bar over it, comes back against a collar after twenty
// quarter turns: the crank has twenty and no more. Three planets ride round the sun on the carrier, whose hollow shaft
// carries the big yellow drum. A ring with teeth on its inside, three times the sun's size, runs round them; a
// three-armed spider from its face turns its sleeve, which carries the small blue drum, a little over a quarter of the
// yellow one's size, between the gear and the yellow drum. Three levers: the low one under the gear presses a brake band
// onto the ring's rim and clamps it to the frame; the one over the yellow drum presses a band onto its flange and clamps
// the carrier; the tall one hanging over the shaft slides a yellow lock-up collar back onto the blue drum, whose dogs
// then pin ring and carrier together. A pawl on the tall lever rides a toothed quadrant on its pin, so it goes in and
// stays in.
//
// The gear drives nothing until one of its parts is held: with no lever in, the crank spins the planets, the one of
// ring and carrier that does not carry the bucket runs free, and the bucket stays down. Which part is held decides how
// the other turns: with the ring held, the carrier turns on at a quarter of the crank's rate with four times its
// force; with the carrier held, the ring turns back at a third of it; with the lock-up in, the gear turns as one. Two
// levers in lock the gear solid. So which lever lifts the bucket turns on which drum its rope is wound on and which
// side of the drum it comes down, since the crank turns only one way. The three variants:
//     v0  down the right of the yellow drum    the ring brake, and sixteen quarter turns. The lock-up turns the drum
//                                              one to one, which needs 62.8 N·m of a crank good for 38: it stalls.
//                                              The drum brake holds the drum the bucket hangs from.
//     v1  down the left of the blue drum       the drum brake: the ring turns back, seventeen quarter turns, to an
//                                              outline that hangs lower than the others, the bucket wound up 34 cm
//                                              where in v0 it comes up 98 and in v2 108. The lock-up turns the blue
//                                              drum on and pays the rope out; the ring brake holds the drum.
//     v2  down the right of the blue drum      the lock-up: one to one, seventeen quarter turns, the small drum needing
//                                              16.3 N·m. The drum brake turns the ring back and pays the rope out;
//                                              the ring brake holds the drum.
// The answers are three levers, and each played on another variant holds the bucket's drum, stalls the crank or pays
// the rope out, so no variant's answer opens another. Nor can the levers be tried one after another until one lifts,
// for a wrong lever's turns cost what cannot be won back. Each answer needs sixteen or seventeen quarter turns (v1's
// outline takes in its sixteenth as well as its seventeenth), the crank has twenty, and the pawl keeps it from being
// turned back: turns made under a lever that does not lift the bucket are gone, and rope a lever pays out has to be
// wound back as well. So opening two variants takes 32 quarter turns or more (v0's answer and v1's), 33 (v0's and v2's)
// or 38 (v1's, whose sixteen pay out more than five of v2's, and v2's). The lock-up costs no turns where it stalls, in
// v0, so it stays in once in: with it in, either brake jams the gear, and a variant whose answer is a brake is shut
// until the reset. Of any two variants, then, whichever opens first has used up the other. v0's trap is the
// lock-up, which
// looks like the lever that puts the drive in. Its answer, the ring brake, is the trap in the other two, where it holds
// the very drum the bucket hangs from. A player tells the variants apart by looking: the rope is coiled on the drum it
// comes down from, and on the blue drum it leaves one side or the other (and in v1 its outline hangs lower); or by
// trying, cheaply: a brake and one quarter turn show whether the bucket rises, stays down, or its rope goes slack, and
// a try of each brake leaves turns enough for the answer. Trying the lock-up is dearer: where it does not lift, the
// next try needs the reset.
//
// How it is built. The engine's couplings carry no load back, so the load reaches the crank through the rope. The rope
// is wound by two hidden drums: the crank's own joint, and the main joint of the one of ring and carrier that does not
// carry the bucket's drum (the free part). Their radii are the gear's law for the drum the rope is on: on the yellow
// drum the crank winds a quarter of its radius and the ring three quarters (the carrier turns a quarter of the sun's
// angle and three quarters of the ring's); on the blue drum the carrier winds four thirds of its radius and the crank a
// third the other way (the ring turns four thirds of the carrier's angle less a third of the sun's). That is also the
// gear's split of the load. Left free, the free part is light and simply pays the rope out. The brake on the free part
// holds it to the frame through a strong hidden joint; the lock-up holds it to the crank's body through another, so its
// share comes back onto the crank and the crank meets the whole load; the brake on the drum's part has the free part
// follow the crank through a third (the ring back a third as fast, or the carrier on a quarter as fast), so the drum
// stands. The free part's main joint, the rope's drum, follows the crank with almost no force whenever a lever holds
// the free part, so that the rope's solver sees it as held then and as free otherwise. The drum's part, the planets and
// the collar only follow. With both brakes in, a hidden disc in the yellow drum, held to the frame by the ring brake and
// to the crank by the drum brake, holds the crank; the lock-up with either brake jams it by itself. The pawl is a
// ratchet on a second joint of the crank, kept soft: with a stiff one, the crank straining at a load it could not lift
// jerked the bucket across the floor of the well. With the drum's part braked, the crank still feels its own share of a
// hanging bucket, which a real gear would spare it; nothing turns on that. Couplings follow a step late, so with the
// drum's part braked the crank's own hidden drum winds a few millimetres ahead of the free part while it turns; the
// rope has 2.5 cm of slack with the bucket on the bottom, so that never tugs it. A bucket tugged about on the floor
// turns about its axis, and it would hang turned in its outline, so the iron eye the rope is tied to is a body of its
// own, welded on: the bucket's one solid part is then its round body, and the outline does not ask how it is turned
// about its axis. The crank carries a heavy core hidden inside the yellow drum: a light crank jerks against the rope's
// pull. The crank's stops end at twenty; the stop nut only shows it, on a slide that follows the crank, its lug its one
// solid part and touching nothing. The lock-up's catch is a ratchet on a second joint of its lever, as the crank's pawl
// is: a right click on the lever leaves it straining against the catch, and its clutches stay in.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// The gear, its axis along z, on a board on the back wall.
const GX = 0, GY = 1.7, ZG = -2.5;
const RS = 0.12; // sun and planet pitch radius
const RP = RS;
const RR = RS + 2 * RP; // ring pitch radius, three times the sun's
const ORBIT = RS + RP; // the planets' centres
const RO = 0.46; // the ring's outer rim
const GT = 0.06; // gear thickness
const PLANETS = [90, 210, 330];
const BOARD_Z = -2.93;
const SPIDER_R = 0.445; // the ring's spider reaches forward from its face at this radius
const SPIDER_Z = 0.2; // and turns in to its sleeve this far in front of the gear

// The windlass: the yellow drum on the carrier's shaft, the blue drum on the ring's sleeve nearer the gear, the crank
// at the front. Both drums hang over the well.
const DZ = -1.45; // the yellow drum's middle
const RD = 0.16; // its radius
const DL = 0.34; // its length
const ZB = -2.12; // the blue drum's middle
const LB = 0.16; // its length
// Its radius, a little over a quarter of the yellow drum's: seventeen quarter turns of it one to one wind 1.11 m of
// rope, sixteen of the yellow drum through the held ring 1.01 m, and through the held carrier a quarter turn of it winds
// a third as much as one to one. So the answers are sixteen or seventeen quarter turns, and the outlines hang at three
// heights, v1's lowest.
const RB = 0.0415;
const FRONT = -1.0; // the front bearing
const FLANGE = 0.035; // how far the yellow drum's flanges stand out
const ZF = DZ + DL / 2 + 0.015; // the yellow drum's front flange, which the drum brake's band clamps

// The crank: quarter turns, weak, only one way (a pawl), and twenty of them at most (a stop nut on its shaft). One to
// one on the yellow drum the bucket needs 62.8 N·m, through the held ring 15.7; one to one on the blue drum 16.3,
// through the held carrier 5.4.
const PITCH = Math.PI / 2;
const TURNS = 20;
const STALL = 38;
// The stop nut: it rides a thread on the shaft between the ratchet wheel and the yellow drum, kept from turning by a
// lug in a slotted bar over it, and travels back from NUT_Z0 by NUT_TRAVEL over the crank's twenty quarter turns, to
// a collar on the shaft whose face is at NUT_STOP.
const NUT_Z0 = FRONT - 0.123;
const NUT_TRAVEL = 0.096;
const NUT_L = 0.03;
const NUT_STOP = NUT_Z0 - NUT_TRAVEL - NUT_L / 2;

// The bucket.
const MASS = 40;
const BR = 0.17, BH = 0.3;
const Y0 = BH / 2 + 0.001;
const BAIL = 0.14; // the bail's height over the rim
const EYE = 0.024; // the iron eye on top of the bail, where the rope is tied
const EYE_MASS = 0.2;
const TIE = BH / 2 + BAIL + EYE; // the eye's top over the bucket's centre
// The rope's slack with the bucket on the bottom: enough that the brake on the drum's part, whose hold on the free part
// follows the crank a step late, never tugs the bucket about while the crank turns.
const SLACK = 0.025;

// The ring brake: a lever under the ring, pivoted on the board; pushing its handle down presses the band up.
const BRAKE_P: Vec3 = [GX + 0.2, GY - RO - 0.07, ZG];
const BRAKE_ON = -0.25;
// The drum brake: a lever over the yellow drum's front flange, hung from the front bearing's beam; lifting its handle
// presses the band down.
const DRUM_P: Vec3 = [GX + 0.2, GY + RD + FLANGE + 0.07, ZF];
const DRUM_ON = 0.25;
// The lock-up: a tall lever hung across from an arm off the board, whose fork straddles the top of the collar; pulling
// its handle slides the collar back, its dogs into the blue drum's flange.
const COLLAR_Z = -1.9; // the collar's middle, out
const COLLAR_R = 0.065;
const COLLAR_L = 0.045;
const LOCK_TRAVEL = 0.08;
const LOCK_P: Vec3 = [GX, 2.3, COLLAR_Z];
const FORK_Y = GY + COLLAR_R - 0.015 - LOCK_P[1]; // the fork's prongs reach down past the collar's rim, to here
const LOCK_ON = trig.asin(LOCK_TRAVEL / -FORK_Y);
// The lock-up's catch: a toothed quadrant on the end of the lever's pin, beside the lever, and a pawl on the lever that
// rides its teeth, so the lever goes in and stays in.
const Q_X = LOCK_P[0] + 0.03; // the quadrant's plane
const Q_R = 0.2; // its rim's middle, from the pin
const Q_FROM = -0.12, Q_TO = 0.3; // its span, radians from straight up toward the front
const GUIDE_POST = GX - 0.75; // the post the blue drum's guide hangs from

const BLUE = 3, YELLOW = 2, TEAL = 1;
const IRON = '#5a5663';
const WOOD = '#c99e7a';
const STONE = '#dcc9be';
const ROPE = '#8a6a4c';

type Lever = 'ring brake' | 'drum brake' | 'lock-up';
interface Variant {
  /** The drum the bucket's rope is wound on. */
  drum: 'carrier' | 'ring';
  /** The side of the drum the rope comes down: +1 the right, wound in as the drum turns with the crank; -1 the left. */
  side: 1 | -1;
  /** The answer: the lever that winds the rope in, and how many quarter turns bring the bucket to the guide. */
  lever: Lever;
  clicks: number;
}
const VARIANTS: Variant[] = [
  { drum: 'carrier', side: 1, lever: 'ring brake', clicks: 16 },
  { drum: 'ring', side: -1, lever: 'drum brake', clicks: 17 },
  { drum: 'ring', side: 1, lever: 'lock-up', clicks: 17 },
];

/** Boxes round a circle about the z axis: middle radius r, band width w, thickness t, at z; from..to degrees. */
function hoop(r: number, w: number, t: number, z: number, n: number, o: { color?: number | string; from?: number; to?: number } = {}): PartDef[] {
  const from = o.from ?? 0, span = (o.to ?? 360) - from;
  return Array.from({ length: n }, (_, i) => {
    const a = from + ((i + 0.5) * span) / n;
    const len = 2 * r * trig.tan(deg(span / n / 2)) + 0.004;
    return part.box([w, len, t], { at: [r * trig.cos(deg(a)), r * trig.sin(deg(a)), z], rot: [0, 0, a], color: o.color, visualOnly: true });
  });
}

/** A box from a to b in the xy plane (thickness h across, t in z), at z. */
function strut(a: [number, number], b: [number, number], h: number, t: number, z: number, o: { color?: number | string; visualOnly?: boolean } = {}): PartDef {
  const len = trig.hypot(b[0] - a[0], b[1] - a[1]);
  return part.box([len, h, t], { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], rot: [0, 0, (trig.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI], color: o.color, visualOnly: o.visualOnly ?? true });
}

const turn = (v: [number, number], a: number): [number, number] => [v[0] * trig.cos(a) - v[1] * trig.sin(a), v[0] * trig.sin(a) + v[1] * trig.cos(a)];

/** A cylinder along z from z0 to z1 (body coordinates). */
const along = (r: number, z0: number, z1: number, o: { color?: number | string; visualOnly?: boolean; at?: [number, number] } = {}): PartDef =>
  part.cylinder(r, Math.abs(z1 - z0), { at: [o.at?.[0] ?? 0, o.at?.[1] ?? 0, (z0 + z1) / 2], rot: [90, 0, 0], color: o.color, visualOnly: o.visualOnly ?? true });

/**
 * A lever's band brake, drawn where it sits with the lever in and turned back to where the lever is built: two layers
 * of boxes round a rim of radius `rim` about (cx, cy), centred on `mid` degrees, from a lever pivoted at `p`.
 */
function band(p: Vec3, cx: number, cy: number, rim: number, mid: number, on: number, width: number): PartDef[] {
  const out: PartDef[] = [];
  const SPAN = 64, SEGS = 8;
  for (const [rr, w, color] of [[rim + 0.008, 0.016, IRON], [rim + 0.031, 0.03, undefined]] as const) {
    for (let i = 0; i < SEGS; i++) {
      const a = mid - SPAN / 2 + ((i + 0.5) * SPAN) / SEGS;
      const q = turn([cx + rr * trig.cos(deg(a)) - p[0], cy + rr * trig.sin(deg(a)) - p[1]], -on);
      out.push(part.box([w, 2 * rr * trig.tan(deg(SPAN / SEGS / 2)) + 0.004, width], { at: [q[0], q[1], 0], rot: [0, 0, a - (on * 180) / Math.PI], visualOnly: true, color }));
    }
  }
  const shoe = turn([cx + (rim + 0.046) * trig.cos(deg(mid)) - p[0], cy + (rim + 0.046) * trig.sin(deg(mid)) - p[1]], -on);
  out.push(strut([shoe[0], 0], shoe, 0.04, 0.03, 0));
  return out;
}

/** The lock-up's toothed quadrant, part of the frame: a stub of pin, two spokes, a rim about the pin, and its teeth. */
function quadrant(): PartDef[] {
  const onRim = ({ radius, angle }: { radius: number; angle: number }): Vec3 => [Q_X, LOCK_P[1] + radius * trig.cos(angle), LOCK_P[2] + radius * trig.sin(angle)];
  const tilt = ({ angle, lean = 0 }: { angle: number; lean?: number }): Vec3 => [(angle * 180) / Math.PI + lean, 0, 0];
  const quadrantParts: PartDef[] = [part.cylinder(0.012, 0.03, { at: [Q_X - 0.005, LOCK_P[1], LOCK_P[2]], rot: [0, 0, 90], visualOnly: true, color: IRON })];
  for (const angle of [Q_FROM, Q_TO]) {
    quadrantParts.push(part.box([0.008, Q_R - 0.02, 0.012], { at: onRim({ radius: Q_R / 2, angle }), rot: tilt({ angle }), visualOnly: true, color: IRON }));
  }
  const segments = 6, span = Q_TO - Q_FROM;
  for (let segment = 0; segment < segments; segment++) {
    const angle = Q_FROM + ((segment + 0.5) * span) / segments;
    quadrantParts.push(part.box([0.008, 0.02, 2 * Q_R * trig.tan(span / segments / 2) + 0.003], { at: onRim({ radius: Q_R, angle }), rot: tilt({ angle }), visualOnly: true, color: IRON }));
  }
  // The teeth lean back, so the pawl rides up their backs as the lever goes in and drops behind each one's face.
  const teeth = 7;
  for (let tooth = 0; tooth < teeth; tooth++) {
    const angle = Q_FROM + ((tooth + 0.5) * span) / teeth;
    quadrantParts.push(part.box([0.008, 0.014, 0.01], { at: onRim({ radius: Q_R + 0.014, angle }), rot: tilt({ angle, lean: -35 }), visualOnly: true, color: IRON }));
  }
  return quadrantParts;
}

export default defineRoom<Variant>({
  id: 'brake-to-lift',
  number: 133,
  title: 'Well and planet gear',
  group: 'Gears and cranks',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Wind the iron bucket up to its outline at the well head.',
  notes: 'The crank turns the sun gear at the centre; a pawl lets it turn only one way, and the nut on its shaft stops it after twenty quarter turns. The planets ride round the sun on the carrier, whose shaft turns the yellow drum; the toothed ring runs round them, and its sleeve turns the blue drum. The lever under the ring presses a brake band onto it and clamps it to the frame; the lever over the yellow drum presses a band onto its flange and clamps the carrier; the tall lever slides the lock-up collar onto the blue drum and pins ring and carrier together, and a pawl on its quadrant keeps it in. The crank is weak.',
  palette: 'sherbet',
  size: [7, 3.2, 6],
  spawn: { at: [1.8, 0.0], look: [0, 1.3, -2.0] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { click: v.lever, times: 1 },
    { click: 'crank', times: v.clicks },
  ],
  build(r, v) {
    const onRing = v.drum === 'ring';
    const drumR = onRing ? RB : RD, drumZ = onRing ? ZB : DZ;
    const WX = GX + v.side * drumR; // the rope comes down here
    // How far one quarter turn winds the rope with the answer's lever in: the held ring turns the yellow drum a
    // quarter as fast, the held carrier turns the ring back a third as fast, and the lock-up turns all as one.
    const step = onRing ? (v.side > 0 ? RB * PITCH : (RB * PITCH) / 3) : (RD * PITCH) / 4;
    const SAG = 0.002; // the crank stands a little short of its stop under the load
    const WOUND = Y0 + v.clicks * step - SLACK - SAG; // the bucket's centre after the answer's quarter turns
    // The rope runs up through a guide under its drum, which the bail's eye meets 2.5 cm above that. Wound on into
    // it, the crank stalls and its pawl keeps the bucket pressed up there, so however far it is wound, and whatever
    // slack a dropped bucket has left in the rope, it comes to rest inside the outline. The outline takes in the last
    // stop and the guide, and in v0 and v2 no other stop; v1's quarter turns are a third as long, and it also takes in
    // the one before.
    const GUIDE = WOUND + 0.025 + TIE; // the guide's underside
    const GOAL_Y = WOUND + 0.004;

    // --- The frame: the board, a bearing boss for the ring, the ring brake's bracket, a post and arm holding the
    // windlass's front bearing beside the well, the drum brake's hanger, the lock-up lever's arm, and the guide.
    const boardFront = BOARD_Z + 0.05;
    const frameParts: PartDef[] = [
      part.box([2.1, 1.6, 0.1], { at: [GX + 0.15, GY + 0.05, BOARD_Z] }),
      part.cylinder(0.1, ZG - 0.11 - boardFront, { at: [GX, GY, (ZG - 0.11 + boardFront) / 2], rot: [90, 0, 0], color: IRON }),
      // The ring brake lever's bracket and pin.
      part.box([0.09, 0.09, ZG - 0.03 - boardFront], { at: [BRAKE_P[0], BRAKE_P[1], (ZG - 0.03 + boardFront) / 2] }),
      part.cylinder(0.022, 0.1, { at: [BRAKE_P[0], BRAKE_P[1], ZG], rot: [90, 0, 0], color: IRON }),
      // The front post, its arm and the bearing.
      part.box([0.12, GY + 0.08, 0.12], { at: [GX - 0.46, (GY + 0.08) / 2, FRONT] }),
      part.box([0.72, 0.1, 0.1], { at: [GX - 0.1, GY, FRONT] }),
      part.box([0.15, 0.15, 0.1], { at: [GX, GY, FRONT] }),
      // The drum brake's hanger, up from the arm, and its pin back to the lever.
      part.box([0.05, DRUM_P[1] + 0.03 - GY - 0.05, 0.05], { at: [DRUM_P[0], (DRUM_P[1] + 0.03 + GY + 0.05) / 2, FRONT], visualOnly: true }),
      along(0.022, FRONT, ZF - 0.03, { at: [DRUM_P[0], DRUM_P[1]], color: IRON }),
      // The pawl: a bar pinned to the back of the arm beside the bearing, its tip on the ratchet wheel's teeth.
      strut([GX + 0.13, GY + 0.03], [GX + 0.04, GY + 0.066], 0.022, 0.03, FRONT - 0.09, { color: IRON }),
      along(0.01, FRONT - 0.105, FRONT - 0.05, { at: [GX + 0.13, GY + 0.03], color: IRON }),
      // The lock-up lever's arm, out from the board over the gear, and its pin, which carries the toothed quadrant
      // beside the lever.
      part.box([0.06, 0.06, COLLAR_Z - boardFront + 0.03], { at: [LOCK_P[0] - 0.06, LOCK_P[1] + 0.05, (COLLAR_Z + 0.03 + boardFront) / 2] }),
      part.cylinder(0.022, 0.1, { at: [LOCK_P[0] - 0.035, LOCK_P[1], LOCK_P[2]], rot: [0, 0, 90], color: IRON }),
      ...quadrant(),
      // The stop nut's slotted bar: two rails over the shaft from the top of the front bearing back to the collar,
      // the nut's lug riding between them.
      part.box([0.04, 0.035, 0.04], { at: [GX, GY + 0.0925, FRONT], visualOnly: true }),
      ...[-1, 1].map((railSide) => part.box([0.008, 0.02, FRONT - NUT_STOP], { at: [GX + railSide * 0.012, GY + 0.09, (FRONT + NUT_STOP) / 2], visualOnly: true, color: IRON })),
      part.box([0.032, 0.01, FRONT - NUT_STOP], { at: [GX, GY + 0.105, (FRONT + NUT_STOP) / 2], visualOnly: true, color: IRON }),
      // The rope guide under the drum the rope is on.
      part.box([0.09, 0.045, 0.09], { at: [WX, GUIDE + 0.0225, drumZ], color: IRON }),
    ];
    if (onRing) {
      // On an arm from a post beyond the well.
      frameParts.push(part.box([0.08, GUIDE + 0.045, 0.08], { at: [GUIDE_POST, (GUIDE + 0.045) / 2, drumZ] }));
      frameParts.push(part.box([WX - 0.045 - GUIDE_POST, 0.04, 0.04], { at: [(WX - 0.045 + GUIDE_POST) / 2, GUIDE + 0.025, drumZ] }));
    } else {
      // On an arm from the front bearing's beam.
      frameParts.push(part.box([0.04, 0.04, FRONT - drumZ - 0.045], { at: [WX, GUIDE + 0.025, (drumZ + 0.045 + FRONT) / 2] }));
      frameParts.push(part.box([0.04, GY - 0.05 - GUIDE - 0.005, 0.04], { at: [WX, (GY - 0.05 + GUIDE + 0.005) / 2, FRONT] }));
    }
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, color: WOOD, parts: frameParts });

    // The well: a low stone curb round a dark pit, under both drums.
    const WELL_Z = (ZB + DZ) / 2, WELL_R = 0.66;
    const curb: PartDef[] = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * 360;
      curb.push(part.box([0.14, 0.3, 0.215], { at: [WELL_R * trig.cos(deg(a)), 0.15, WELL_R * trig.sin(deg(a))], rot: [0, -a, 0] }));
    }
    curb.push(part.cylinder(WELL_R - 0.07, 0.004, { at: [0, 0.002, 0], color: '#4b3f3c', visualOnly: true }));
    r.body({ name: 'well', at: [GX, 0, WELL_Z], fixed: true, color: STONE, parts: curb });

    // --- The crank and the sun: one body, from the sun at the gear's centre to the crank in front of the front
    // bearing, with the ratchet wheel the pawl rides on just behind the bearing.
    const shaftLen = FRONT + 0.075 - ZG;
    const ratchet: PartDef[] = [along(0.06, FRONT - 0.105 - ZG, FRONT - 0.075 - ZG, { color: IRON })];
    for (let i = 0; i < 12; i++) {
      const a = i * 30;
      ratchet.push(part.wedge([0.03, 0.022, 0.03], { at: [0.068 * trig.cos(deg(a)), 0.068 * trig.sin(deg(a)), FRONT - 0.09 - ZG], rot: [0, 0, a - 90], color: IRON, visualOnly: true }));
    }
    // The stop nut's thread, a ring for each turn of the crank, and the collar it stops against.
    const thread: PartDef[] = [along(0.019, NUT_STOP - ZG, NUT_Z0 + NUT_L / 2 + 0.004 - ZG, { color: IRON })];
    for (let ringZ = NUT_STOP + 0.006; ringZ < NUT_Z0 + NUT_L / 2; ringZ += (4 * NUT_TRAVEL) / TURNS) {
      thread.push(along(0.022, ringZ - 0.0015 - ZG, ringZ + 0.0015 - ZG, { color: IRON }));
    }
    thread.push(along(0.032, NUT_STOP - 0.014 - ZG, NUT_STOP - ZG, { color: IRON }));
    const crankBody = r.body({
      name: 'crank', at: [GX, GY, ZG], mass: 40, role: 'worked',
      parts: [
        part.cylinder(0.1, GT - 0.01, { rot: [90, 0, 0] }),
        part.gear(RS, GT, 12, { rot: [90, 0, 0], visualOnly: true }),
        along(0.016, 0, shaftLen, { color: IRON }),
        ...ratchet,
        ...thread,
        // Hidden in the yellow drum: the heavy core (see the top). It is also what a bucket wound up too far meets.
        along(RD - 0.02, DZ - ZG - DL / 2 + 0.02, DZ - ZG + DL / 2 - 0.02, { visualOnly: false }),
      ],
    });
    const crank = r.hinge(frame, crankBody, {
      at: [GX, GY, ZG], axis: [0, 0, 1],
      stops: Array.from({ length: TURNS + 1 }, (_, i) => i * PITCH), start: 0,
      stiffness: 300, damping: 150, maxForce: STALL,
      handle: { name: 'crank', at: [0, 0, shaftLen + 0.005], normal: [0, 0, 1] },
    });
    // The pawl: the crank turns on, never back.
    r.hinge(frame, crankBody, { at: [GX, GY, ZG], axis: [0, 0, 1], ratchet: { dir: 1 }, stiffness: 1000, damping: 100, maxForce: 600, friction: 0.001 });
    // The stop nut, a square nut with a lug up into the slotted bar, which keeps it from turning, so the thread draws
    // it back as the crank turns: against the collar at the last of the crank's stops.
    const nut = r.body({
      name: 'stop nut', at: [GX, GY, NUT_Z0], mass: 0.3, color: IRON,
      parts: [
        part.box([0.05, 0.05, NUT_L], { visualOnly: true }),
        part.box([0.014, 0.07, 0.02], { at: [0, 0.06, 0] }),
      ],
    });
    const nutSlide = r.slide(frame, nut, { at: [GX, GY, NUT_Z0], axis: [0, 0, -1], stiffness: 3000, damping: 200, maxForce: 50, friction: 0.01 });
    r.couple(crank, nutSlide, NUT_TRAVEL / (TURNS * PITCH));

    // --- The ring: a shallow blue pan with 36 teeth inside, turning on the boss, with a three-armed spider from its
    // face to its sleeve, which carries the blue drum. Only its hub is solid.
    const zb = ZB - ZG; // the blue drum's middle, from the gear
    const ringParts: PartDef[] = [
      part.cylinder(0.09, 0.04, { at: [0, 0, -0.09], rot: [90, 0, 0] }),
      part.cylinder(RO, 0.02, { at: [0, 0, -0.06], rot: [90, 0, 0], visualOnly: true }),
      ...hoop((RR + 0.012 + RO) / 2, RO - RR - 0.012, 0.09, -0.005, 36),
      along(0.06, SPIDER_Z - 0.02, SPIDER_Z + 0.02),
      along(0.04, SPIDER_Z, zb - LB / 2),
      along(RB, zb - LB / 2, zb + LB / 2),
      along(RB + 0.035, zb - LB / 2 - 0.03, zb - LB / 2),
      along(RB + 0.035, zb + LB / 2, zb + LB / 2 + 0.03),
    ];
    for (let i = 0; i < 36; i++) {
      const a = i * 10;
      ringParts.push(part.box([0.0264, (Math.PI * RR) / 36, GT], { at: [(RR + 0.0096) * trig.cos(deg(a)), (RR + 0.0096) * trig.sin(deg(a)), 0], rot: [0, 0, a], visualOnly: true }));
    }
    for (const a of [30, 150, 270]) {
      const c = trig.cos(deg(a)), s = trig.sin(deg(a));
      ringParts.push(part.box([0.016, 0.03, SPIDER_Z - 0.03], { at: [SPIDER_R * c, SPIDER_R * s, (SPIDER_Z + 0.03) / 2 + 0.005], rot: [0, 0, a], visualOnly: true }));
      ringParts.push(strut([0.05 * c, 0.05 * s], [(SPIDER_R + 0.008) * c, (SPIDER_R + 0.008) * s], 0.03, 0.02, SPIDER_Z));
    }
    if (onRing) ringParts.push(along(RB + 0.012, zb - 0.05, zb + 0.05, { color: ROPE }));
    const ring = r.body({ name: 'ring', at: [GX, GY, ZG], mass: 10, color: BLUE, parts: ringParts });
    const axis = { at: [GX, GY, ZG] as Vec3, axis: [0, 0, 1] as Vec3 };

    // --- The carrier: three arms holding the planets' pins, and the hollow shaft through the ring's sleeve out to
    // the yellow drum.
    const carrierParts: PartDef[] = [
      part.cylinder(0.07, 0.055, { at: [0, 0, 0.0725], rot: [90, 0, 0] }),
      along(0.028, 0.1, DZ - DL / 2 - ZG),
      // The drum, its flanges, and the rope coiled on it.
      along(RD, DZ - ZG - DL / 2, DZ - ZG + DL / 2),
      along(RD + FLANGE, DZ - ZG - DL / 2 - 0.03, DZ - ZG - DL / 2),
      along(RD + FLANGE, DZ - ZG + DL / 2, DZ - ZG + DL / 2 + 0.03),
    ];
    if (!onRing) carrierParts.push(along(RD + 0.012, DZ - ZG - 0.05, DZ - ZG + 0.05, { color: ROPE }));
    for (const a of PLANETS) {
      const c = trig.cos(deg(a)), s = trig.sin(deg(a));
      carrierParts.push(strut([0.05 * c, 0.05 * s], [(ORBIT + 0.05) * c, (ORBIT + 0.05) * s], 0.05, 0.015, 0.0525));
      carrierParts.push(part.cylinder(0.02, 0.07, { at: [ORBIT * c, ORBIT * s, 0.03], rot: [90, 0, 0], visualOnly: true, color: IRON }));
    }
    const carrier = r.body({ name: 'carrier', at: [GX, GY, ZG], mass: 6, color: YELLOW, parts: carrierParts });

    // --- How the gear is made to work (see the top). The rope's two hidden drums are the crank's joint and the main
    // joint of the free part, the one of ring and carrier that does not carry the bucket's drum; the drum's part follows
    // them: the carrier a quarter of the sun's angle and three quarters of the ring's, or the ring four thirds of the
    // carrier's less a third of the sun's.
    const ringMain = r.hinge(frame, ring, onRing
      ? { ...axis, stiffness: 20000, damping: 300, maxForce: 400, friction: 0.5 }
      : { ...axis, stiffness: 2000, damping: 40, maxForce: 0.5, friction: 0.001 });
    const carrierMain = r.hinge(frame, carrier, onRing
      ? { ...axis, stiffness: 2000, damping: 40, maxForce: 0.5, friction: 0.001 }
      : { ...axis, stiffness: 20000, damping: 300, maxForce: 400, friction: 0.5 });
    const freePart = onRing ? carrier : ring, freeMain = onRing ? carrierMain : ringMain;
    if (onRing) r.mix(ringMain, [[crank, -1 / 3], [carrierMain, 4 / 3]]);
    else r.mix(carrierMain, [[crank, 0.25], [ringMain, 0.75]]);
    // The free part held to the frame; let go, a little drag, so it does not spin on after a dropped bucket lands.
    const freeHold = r.hinge(frame, freePart, { ...axis, stiffness: 20000, damping: 400, maxForce: 600, friction: 4 });
    // The free part pinned to the crank's body, so the gear turns as one and its share of the load comes back onto the
    // crank.
    const freeLock = r.hinge(crankBody, freePart, { ...axis, stiffness: 20000, damping: 400, maxForce: 600, friction: 0.001 });
    // The drum's part held to the frame: the free part then follows the crank (the ring back a third as fast; the
    // carrier on, a quarter as fast).
    const drumPartHold = r.hinge(frame, freePart, { ...axis, stiffness: 20000, damping: 400, maxForce: 600, friction: 0.001 });
    const freeFollows = onRing ? 0.25 : -1 / 3;

    // --- The planets, on the carrier's pins. Relative to the carrier a planet turns as the sun does, backwards.
    PLANETS.forEach((a, i) => {
      const at: Vec3 = [GX + ORBIT * trig.cos(deg(a)), GY + ORBIT * trig.sin(deg(a)), ZG];
      const p = r.body({
        name: `planet ${i + 1}`, at, rot: [0, 0, 15], mass: 0.6, color: TEAL,
        parts: [part.cylinder(0.035, 0.05, { rot: [90, 0, 0] }), part.gear(RP, GT, 12, { rot: [90, 0, 0], visualOnly: true })],
      });
      const j = r.hinge(carrier, p, { at, axis: [0, 0, 1], stiffness: 4000, damping: 10, maxForce: 50, friction: 0.05 });
      if (onRing) r.mix(j, [[crank, -1], [carrierMain, 1]]);
      else r.mix(j, [[crank, -0.75], [ringMain, 0.75]]);
    });

    // --- The lock-up collar, riding the carrier's shaft between the drums, with three dogs facing the blue drum.
    const collarParts: PartDef[] = [along(COLLAR_R, -COLLAR_L / 2, COLLAR_L / 2, { visualOnly: false })];
    for (const a of [30, 150, 270]) collarParts.push(along(0.01, -COLLAR_L / 2 - 0.025, -COLLAR_L / 2, { at: [0.048 * trig.cos(deg(a)), 0.048 * trig.sin(deg(a))], color: IRON }));
    const collar = r.body({ name: 'lock-up collar', at: [GX, GY, COLLAR_Z], mass: 0.8, color: YELLOW, parts: collarParts });
    const collarSlide = r.slide(carrier, collar, { at: [GX, GY, COLLAR_Z], axis: [0, 0, -1], stiffness: 3000, damping: 200, maxForce: 100 });

    // --- The ring brake lever, level when off, with a band on a bracket that lies on the ring's rim when it is in. The
    // band is centred a little left of the bottom: its right end, over the pivot, swings in toward the rim as the lever
    // is let off, and centred lower it would go into the rim.
    const brakeLever = r.body({
      name: 'ring brake lever', at: BRAKE_P, mass: 2, role: 'worked',
      parts: [part.box([0.94, 0.05, 0.04], { at: [0.15, 0, 0] }), ...band(BRAKE_P, GX, GY, RO, 260, BRAKE_ON, 0.12)],
    });
    const ringBrake = r.hinge(frame, brakeLever, {
      at: BRAKE_P, axis: [0, 0, 1], stops: [0, BRAKE_ON], stiffness: 300, damping: 60, maxForce: 60,
      handle: { name: 'ring brake', at: [0.5, 0.025, 0], normal: [0, 1, 0], look: 'grip' },
    });

    // --- The drum brake lever, level when off, with a band that lies on the yellow drum's front flange when it is in.
    const drumLever = r.body({
      name: 'drum brake lever', at: DRUM_P, mass: 2, role: 'worked',
      parts: [part.box([0.94, 0.05, 0.04], { at: [0.15, 0, 0] }), ...band(DRUM_P, GX, GY, RD + FLANGE, 90, DRUM_ON, 0.05)],
    });
    const drumBrake = r.hinge(frame, drumLever, {
      at: DRUM_P, axis: [0, 0, 1], stops: [0, DRUM_ON], stiffness: 300, damping: 60, maxForce: 60,
      handle: { name: 'drum brake', at: [0.5, -0.025, 0], normal: [0, -1, 0], look: 'grip' },
    });

    // --- The lock-up lever, hanging from its pin, its fork's two prongs either side of the collar's rim.
    const yoke = FORK_Y + 0.065, HANDLE_Y = 0.45;
    const lockLever = r.body({
      name: 'lock-up lever', at: LOCK_P, mass: 2, role: 'worked',
      parts: [
        part.box([0.04, HANDLE_Y - yoke, 0.03], { at: [0, (HANDLE_Y + yoke) / 2, 0] }),
        part.box([0.03, 0.02, COLLAR_L + 0.05], { at: [0, yoke, 0], visualOnly: true }),
        part.box([0.03, 0.065, 0.01], { at: [0, FORK_Y + 0.0325, COLLAR_L / 2 + 0.012], visualOnly: true }),
        part.box([0.03, 0.065, 0.01], { at: [0, FORK_Y + 0.0325, -COLLAR_L / 2 - 0.012], visualOnly: true }),
        // The pawl over the quadrant's teeth, its nose down between them.
        part.box([0.02, 0.022, 0.016], { at: [Q_X - LOCK_P[0], Q_R + 0.036, 0], visualOnly: true, color: IRON }),
        part.box([0.008, 0.014, 0.006], { at: [Q_X - LOCK_P[0], Q_R + 0.022, -0.004], visualOnly: true, color: IRON }),
      ],
    });
    const lock = r.hinge(frame, lockLever, {
      at: LOCK_P, axis: [1, 0, 0], stops: [0, LOCK_ON], stiffness: 300, damping: 60, maxForce: 60,
      handle: { name: 'lock-up', at: [0, HANDLE_Y - 0.12, 0.015], normal: [0, 0, 1], along: [0, 1, 0], look: 'grip' },
    });
    // The catch: its pawl lets the lever go in and holds it there, a ratchet on a second joint, as the crank's is.
    r.hinge(frame, lockLever, { at: LOCK_P, axis: [1, 0, 0], ratchet: { dir: 1 }, stiffness: 5000, damping: 200, maxForce: 300, friction: 0.001 });
    r.couple(lock, collarSlide, LOCK_TRAVEL / LOCK_ON);

    // --- The clutches. Each lever's grip on the free part: the brake on it holds it to the frame, the lock-up pins it
    // to the crank, and the brake on the drum's part has it follow the crank. And a flag on its main joint, followed with
    // almost no force while any of them holds, so that the rope's solver sees it as held then and as free otherwise.
    const [freeLever, drumPartLever] = onRing ? [drumBrake, ringBrake] : [ringBrake, drumBrake];
    r.couple(crank, freeHold, 0, 0, { clutch: { joint: freeLever, engaged: 1 } });
    r.couple(crank, freeLock, 0, 0, { clutch: { joint: lock, engaged: 1 } });
    r.couple(crank, drumPartHold, freeFollows, 0, { clutch: { joint: drumPartLever, engaged: 1 } });
    r.couple(crank, freeMain, 0, 0, { clutch: { joint: freeLever, engaged: 1 } });
    r.couple(crank, freeMain, 1, 0, { clutch: { joint: lock, engaged: 1 } });
    r.couple(crank, freeMain, freeFollows, 0, { clutch: { joint: drumPartLever, engaged: 1 } });
    // Both brakes in hold every part, and so the crank: a hidden disc in the yellow drum, held to the frame by the
    // ring brake and to the crank by the drum brake. (The lock-up with either brake jams the gear by itself.)
    const jamDisc = r.body({ name: 'jam', at: [GX, GY, DZ], mass: 10, parts: [along(0.12, -0.025, 0.025, { visualOnly: false })] });
    const jamToFrame = r.hinge(frame, jamDisc, { ...axis, stiffness: 20000, damping: 400, maxForce: 600, friction: 0.001 });
    const jamToCrank = r.hinge(jamDisc, crankBody, { ...axis, stiffness: 20000, damping: 400, maxForce: 600, friction: 0.001 });
    r.couple(crank, jamToFrame, 0, 0, { clutch: { joint: ringBrake, engaged: 1 } });
    r.couple(crank, jamToCrank, 0, 0, { clutch: { joint: drumBrake, engaged: 1 } });

    // --- The bucket, hung from its drum by its bail.
    const bail: PartDef[] = [];
    const bx = BR + 0.012, n = 12;
    const bp = (i: number): [number, number] => [-bx * trig.cos((Math.PI * i) / n), BH / 2 + BAIL * trig.sin((Math.PI * i) / n)];
    for (let i = 0; i < n; i++) bail.push(strut(bp(i), bp(i + 1), 0.014, 0.014, 0));
    // A bucket tugged about on the floor turns about its axis. It is round, so its iron eye is a body of its own, welded
    // on, and the outline does not ask how the bucket is turned about its axis.
    const bucket = r.body({
      name: 'bucket', at: [WX, Y0, drumZ], mass: MASS - EYE_MASS, color: IRON, linearDamping: 0.6, angularDamping: 3, friction: 0.6,
      parts: [
        part.cylinder(BR, BH),
        part.cylinder(BR + 0.012, 0.03, { at: [0, BH / 2 - 0.02, 0], visualOnly: true, color: '#77727f' }),
        part.cylinder(BR + 0.012, 0.03, { at: [0, -BH / 2 + 0.03, 0], visualOnly: true, color: '#77727f' }),
        part.cylinder(BR - 0.015, 0.005, { at: [0, BH / 2 + 0.001, 0], color: '#38343e', visualOnly: true }),
        part.box([0.02, 0.05, 0.04], { at: [-bx, BH / 2 - 0.01, 0], visualOnly: true }),
        part.box([0.02, 0.05, 0.04], { at: [bx, BH / 2 - 0.01, 0], visualOnly: true }),
        ...bail,
      ],
    });
    const eye = r.body({ name: 'bucket eye', at: [WX, Y0 + TIE - EYE / 2, drumZ], mass: EYE_MASS, color: IRON, parts: [part.box([0.04, EYE, 0.04])] });
    r.weld(bucket, eye);
    const top: Vec3 = [WX, GY, drumZ];
    const tie: Vec3 = [WX, Y0 + TIE, drumZ];
    r.cable({
      name: 'rope', points: [[r.room, top], [bucket, tie]], length: top[1] - tie[1] + SLACK,
      drums: onRing
        ? [{ joint: crank, radius: (-v.side * RB) / 3 }, { joint: carrierMain, radius: (v.side * 4 * RB) / 3 }]
        : [{ joint: crank, radius: (v.side * RD) / 4 }, { joint: ringMain, radius: (v.side * 3 * RD) / 4 }],
    });

    r.goal(r.outline(bucket, { at: [WX, GOAL_Y, drumZ], vertical: 0.035 }));
  },
});
