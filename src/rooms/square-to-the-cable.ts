//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Puck and winch: a puck on a slick pad is wound in toward a winch, and a guide rail decides where it stops.
//
// A heavy puck with a short mast sits near the front right of a slick square pad. A cable runs level from the top
// of its mast to a winch drum at the pad's far left, and every rock of the winch's lever lets the drum take in
// 30 cm, drawing the puck straight toward the drum. The straight line from the puck to the drum passes about
// 0.4 m from the puck's outline. A low rail, which the cable passes over, turns on a pin at the centre of the
// outline, 15 degrees a click of either end the same way, and stands behind the pin by the puck's radius, so a puck
// resting against it can sit centred on the pin. A mark beyond each of its ends at each of its nine stops, all alike,
// shows where the stops are. A puck pressed against the rail slides along it, because the cable keeps pulling,
// until it is as close to the drum as the rail allows: where the cable stands square to the rail. So the rail
// has to be turned square to the line from the outline to the drum. Set square across the puck's path, the rail
// stops the puck where it first touches, 0.4 m off; angled one stop further, as a ramp toward the outline, it
// lets the puck slide on past by as much. The drum turns on a pawl and never pays out, and the rail is too weak
// to shove a wound-in puck back against it, so once the puck has come to rest against the rail only the reset
// brings it back; the rail can still be set while the puck is on its way.
//
// Variants: where the outline stands from the drum, and so which of the rail's nine stops is square to the line
// between them. The pad, the rail with its stops and its start, the winch and the puck are the same in all three,
// and each layout is v0's mirrored or turned about the drum, so the puck starts 3 m from the drum, its path misses
// the outline by 0.41 m, and the trap and the ramp lie one stop either side of the answer, as in v0; only which
// stops those are changes. Bearings are from the drum, from +x toward +z (toward the player):
//   v0  the drum at the pad's far-left corner, the outline at 30 degrees, the puck at 45:
//       the rail at 120, three clicks of its right end. 135 is the trap, 105 the ramp.
//   v1  the same drum and puck, the outline at 60, on the other side of the puck's path (v0 mirrored about it): the
//       rail at 150, one click. 135 is the trap, and the rail's start, 165, the ramp.
//   v2  the drum on the floor beside the pad's left edge, the outline straight out from it along x, the puck at 15
//       (v0 turned 30 degrees about the drum): the rail at 90, along the pad's sides, five clicks. 105 is the trap,
//       75 the ramp.
// Then five rocks of the lever in each. The answers are two stops apart, with a wrong stop between each, and the
// rail starts beside them, not between. Wound in five rocks, every wrong stop leaves the puck 0.31 to 0.45 m from
// the outline, and another variant's answer 0.41 to 0.45; at any count of rocks, a wrong stop never leaves it nearer
// than 0.12 m (the stop farthest round toward the outline, after four rocks, in v0 and v1). A puck wound in against a
// wrong stop ends nearer the drum than the outline is, and the pawl never lets it back out, so no sweep through the
// stops finds the answer without the reset. Nor does timing: the rocks count the same in every variant (see below),
// so the rail swung into the puck in one variant and not another only holds that puck back until it is let go,
// when its drum runs on to where the others' stand. A player tells the variants apart by looking: v2's winch stands
// off the pad, and in v0 and v1 the outline lies behind the straight line from the puck to the drum or in front of
// it; what matters is which way the line from the outline to the drum runs. Or by trying: wound in against any stop,
// the puck comes to rest where the cable stands square to the rail, and that shows the way to the drum.
//
// The drum is turned by a weight on a small spool, not by a crank, and a pawl stops it paying out. What lets it go is
// an escape wheel over it with a weight of its own: a finger hanging from each end of the rocking lever catches a lug
// on the escape wheel, so each rock lets it run exactly half a turn, on to the other finger, whatever the player does
// meanwhile. A short cord ties the drum to the escape wheel's arbor, which lets it out as it turns while the drum takes
// it in, so the drum follows the escape wheel round and never gets ahead of it, and if the puck has been held back,
// runs on to it once the puck is free. A crank could be stopped mid-turn, and so could stop a puck sliding along a ramp
// just as it crossed the outline. The escape wheel goes its half turn in about two seconds, the drum close behind it on
// the tie, and nothing but the lever touches the escape wheel; the drum's pull on the tie never reaches it. So the same
// rocks at the same moments let every variant's drum go exactly as far, wherever the rail has held its puck. With the
// lug on the drum itself, a rail swung into the puck in v0 would slow that drum alone, and a quick pair of rocks could
// lift and drop the finger in front of v0's lug before it got there but let v2's, already there, go on: one timed plan
// would keep v0's puck back at 1.8 m while v2's came in against v2's answer, then set v0's answer and open v0 too.
// Every half turn leaves the cable at least 10 cm longer or shorter than the outline's 1.6 m from the drum, so a puck
// along a slanted rail never comes to rest on the outline; on the fifth the puck meets the square rail before the drum
// reaches the end of its tie, and the weight keeps pulling it the last centimetres onto the pin. The outline holds the
// puck to 2.5 cm, and it settles within 1 cm; at 6 cm a puck dragged slowly along the ramp past the outline, or sitting
// on the pin while the rail was swung past square, could stay inside for the goal's second with the rail on a wrong
// stop.

import { defineRoom, part, type JointRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D2R = Math.PI / 180;
const TOP = 0.03; // the pad's top face
const R = 0.12; // puck radius
const PUCK_H = 0.06;
const CABLE_Y = TOP + 0.2; // the cable runs level, from the mast top to the drum
const PAD_AT = [-1.1 + 1.15, -1.45 + 1.15]; // the pad's centre, the same in every variant
const OP = 1.6; // outline centre to the drum
const WIND = 0.3; // cable taken in per rock of the lever
const DR = WIND / Math.PI; // drum radius: half a turn a rock
const L0 = OP - 0.1 + 5 * WIND; // the puck starts so that the fifth half turn would leave the cable 10 cm short of the outline
const RAIL_LEN = 1.4, RAIL_H = 0.1, RAIL_T = 0.04;
// The rail's bearing (from +x toward +z) at each stop, the same in every variant.
const RAIL_START = 165;
const RAIL_BEARINGS = [195, 180, 165, 150, 135, 120, 105, 90, 75];

interface Variant {
  /** The drum's axis, where the cable pulls toward. */
  drum: [number, number];
  /** The bearing of the outline from the drum (from +x toward +z): the rail must stand at this plus 90. */
  outline: number;
  /** The bearing of the puck's start from the drum: one rail stop off the outline's, so its path misses by 0.41 m. */
  start: number;
  /** Whether the winch stands on the pad, or on the floor beside it. */
  onPad: boolean;
}
const VARIANTS: Variant[] = [
  { drum: [-1.1, -1.45], outline: 30, start: 45, onPad: true }, // v0: the rail at 120, 3 clicks
  { drum: [-1.1, -1.45], outline: 60, start: 45, onPad: true }, // v0 mirrored about the puck's path: 150, 1 click
  { drum: [-1.9, -0.4], outline: 0, start: 15, onPad: false }, // v0 turned 30 degrees about the drum: 90, 5 clicks
];
/** Clicks of the rail's right end from its start to square across the line from the outline to the drum. */
const railClicks = (variant: Variant) => (RAIL_START - (variant.outline + 90)) / 15;

export default defineRoom<Variant>({
  id: 'square-to-the-cable',
  number: 57,
  title: 'Puck and winch',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms'],
  goal: 'Draw the puck onto its outline.',
  notes: 'A weight turns the winch drum; each rock of the lever lets it go half a turn, and a pawl stops it paying out. The rail turns on a pin at the centre of the outline. The pad is slick.',
  palette: 'workshop',
  size: [7, 3, 7],
  spawn: { at: [0.9, 2.2], look: [-0.3, 0.2, -0.55] },
  variants: VARIANTS,
  solution: (variant) => [
    { click: 'rail right end', times: railClicks(variant) },
    { click: 'lever', times: 1 },
    { click: 'lever', times: -1 },
    { click: 'lever', times: 1 },
    { click: 'lever', times: -1 },
    { click: 'lever', times: 1 },
  ],
  build(r, variant) {
    const P = variant.drum;
    const at = (deg: number, d: number): [number, number] => [P[0] + d * trig.cos(deg * D2R), P[1] + d * trig.sin(deg * D2R)];
    const O = at(variant.outline, OP);
    const S = at(variant.start, L0);
    // A mark on the pad (or the floor, past the pad's edge) just beyond each end of the rail at each of its stops, all
    // alike, so the stops can be counted and the rail's line read against them. Drawn with the pad, which never moves.
    const MARK_X = RAIL_LEN / 2 + 0.06, MARK_Z = R + RAIL_T / 2;
    const onPad = (x: number, z: number) => Math.abs(x - PAD_AT[0]) < 1.3 && Math.abs(z - PAD_AT[1]) < 1.3;
    const marks = RAIL_BEARINGS.flatMap((b) => [-1, 1].map((end) => {
      // The rail's own frame at bearing b (see its rot): along it by x, out from the pin by z.
      const c = trig.cos(b * D2R), s = trig.sin(b * D2R);
      const x = O[0] + end * MARK_X * c - MARK_Z * s, z = O[1] + end * MARK_X * s + MARK_Z * c;
      const y = onPad(x, z) ? TOP : 0;
      return part.box([0.05, 0.003, 0.012], { at: [x - PAD_AT[0], y + 0.0015 - TOP / 2, z - PAD_AT[1]], rot: [0, -b, 0], visualOnly: true, color: '#4f7d9c' });
    }));
    const pad = r.body({
      name: 'pad', at: [PAD_AT[0], TOP / 2, PAD_AT[1]], fixed: true, friction: 0, color: '#c9cdcc',
      parts: [part.box([2.6, TOP, 2.6]), ...marks],
    });

    // The puck: heavy, frictionless on the pad, damped so that it stops when the cable stops.
    const mast = CABLE_Y + 0.015 - TOP - PUCK_H;
    const puck = r.body({
      name: 'puck', at: [S[0], TOP + PUCK_H / 2 + 0.001, S[1]], mass: 12, friction: 0, restitution: 0,
      linearDamping: 1, angularDamping: 6, color: '#5d6573',
      parts: [
        part.cylinder(R, PUCK_H),
        part.cylinder(0.02, mast, { at: [0, PUCK_H / 2 + mast / 2, 0] }),
        part.ball(0.03, { at: [0, CABLE_Y - TOP - PUCK_H / 2, 0], visualOnly: true }),
      ],
    });

    // The rail on its pin at the outline's centre. It reaches down into the pad (it is pinned to it, so they never
    // touch), leaving no gap for the puck's edge to slip under.
    const rail = r.body({
      name: 'rail', at: [O[0], TOP, O[1]], rot: [0, -RAIL_START, 0], mass: 3, friction: 0, role: 'worked',
      parts: [
        part.box([RAIL_LEN, RAIL_H + 0.01, RAIL_T], { at: [0, (RAIL_H - 0.01) / 2, R + RAIL_T / 2] }),
        part.cylinder(R + RAIL_T, 0.004, { at: [0, 0, 0], visualOnly: true, color: '#4f7d9c' }),
      ],
    });
    const stops = RAIL_BEARINGS.map((b) => (RAIL_START - b) * D2R).sort((a, b) => a - b);
    // Strong enough to hold its stop against a puck sliding along it. Turned into a puck the pawl holds, it stalls and
    // drops back to its stop; kept modest, so the squeeze never tips the puck.
    const turn = r.hinge(pad, rail, {
      at: [O[0], TOP, O[1]], axis: [0, 1, 0], stops, start: stops.indexOf(0),
      stiffness: 1000, damping: 250, maxForce: 6,
      handle: { name: 'rail right end', at: [-0.59, RAIL_H, R + RAIL_T / 2], normal: [0, 1, 0], look: 'grip', sign: 1 },
    });
    // The left end turns it the same way as the right end.
    r.handle(rail, turn, { name: 'rail left end', sign: 1, at: [0.59, RAIL_H, R + RAIL_T / 2], look: 'grip' });

    // The winch: the drum on its weight and pawl, the escape wheel over it on its own weight, the rocker over both,
    // and the tie between the drum and the escape wheel's arbor (see the header).
    const SPOOL = 0.03; // the weight's spool: about 3 cm of weight drop for every 10 cm the puck is drawn in
    const WEIGHT = (12.5 * DR) / (9.81 * SPOOL); // pulls the puck cable with 12.5 N
    const yS = 0.1, yE = 0.175, yR = yE + 0.125; // spool, escape lug and rocker pivot, above the cable
    const LUG_R = 0.095, LUG_W = 0.03; // the lug's centre radius and width
    const FINGER_R = 0.115, FINGER_W = 0.025, FINGER_L = 0.112, TILT = 11.5; // the rocker's fingers
    const LEVER = 330; // bearing of the lever (and the finger that starts down): out to the back, clear of the cable
    // The tie: a little spool on the drum's top and one under the escape wheel's hub, a centimetre apart, with the
    // cord between them where it leaves both, at bearing TIE.
    const TIE = 240, TIE_R = 0.015, yTD = 0.14, yTE = 0.15;
    const ESC_SPOOL = 0.02, yES = 0.225; // the escape wheel's weight spool, over its hub and under the rocker
    const ESC_WEIGHT = 0.3 / (9.81 * ESC_SPOOL); // turns the escape wheel with 0.3 N m
    const postTop = 1.3, pulleyY = postTop + 0.02, weightTop = 1.02;
    // A post beside the drum with a pulley on its top, and a weight hanging beyond it, off the pad.
    interface Hanger { bearing: number; postR: number; weightR: number }
    const drumHanger: Hanger = { bearing: 150, postR: 0.18, weightR: 0.34 };
    const escapeHanger: Hanger = { bearing: 240, postR: 0.25, weightR: 0.4 };
    const pulleyRadius = (hanger: Hanger) => (hanger.weightR - hanger.postR + 0.04) / 2;
    // A point at a bearing and distance from the drum's axis, at a height above the cable.
    const polar = (deg: number, d: number, y: number): Vec3 => [P[0] + d * trig.cos(deg * D2R), CABLE_Y + y, P[1] + d * trig.sin(deg * D2R)];
    const local = (deg: number, d: number, y: number): Vec3 => [d * trig.cos(deg * D2R), y, d * trig.sin(deg * D2R)];
    // The post standing from `foot` (the pad's top or the floor), and its pulley.
    const postParts = ({ hanger, foot }: { hanger: Hanger; foot: number }) => [
      part.box([0.07, postTop - foot, 0.07], { at: local(hanger.bearing, hanger.postR, (postTop + foot) / 2 - CABLE_Y), rot: [0, -hanger.bearing, 0] }),
      part.cylinder(pulleyRadius(hanger), 0.025, { at: local(hanger.bearing, hanger.postR - 0.04 + pulleyRadius(hanger), pulleyY - CABLE_Y), rot: [90, 0, hanger.bearing], visualOnly: true }),
      part.box([0.05, 0.03, 0.03], { at: local(hanger.bearing, hanger.postR + 0.01, postTop - CABLE_Y + 0.005), rot: [0, -hanger.bearing, 0], visualOnly: true }),
    ];
    const frameFoot = variant.onPad ? TOP : 0; // the frame's base and post stand on the pad, or on the floor beside it
    const frame = r.body({
      name: 'winch frame', at: [P[0], CABLE_Y, P[1]], fixed: true,
      parts: [
        part.box([0.34, TOP + 0.025 - frameFoot, 0.34], { at: [0, (frameFoot + TOP + 0.025) / 2 - CABLE_Y, 0] }),
        part.cylinder(0.035, CABLE_Y - 0.075 - TOP - 0.025, { at: [0, (TOP + 0.025 - CABLE_Y - 0.075) / 2, 0] }),
        ...postParts({ hanger: drumHanger, foot: frameFoot }),
        ...postParts({ hanger: escapeHanger, foot: 0 }), // off the pad's edge in every variant
        // The arm and hanger carrying the rocker's pin over the drum.
        part.box([drumHanger.postR + 0.02, 0.035, 0.035], { at: local(drumHanger.bearing, drumHanger.postR / 2, yR + 0.075), rot: [0, -drumHanger.bearing, 0] }),
        part.box([0.035, 0.07, 0.035], { at: [0, yR + 0.045, 0] }),
        // The pawl on its pin, resting in the ratchet's teeth.
        part.cylinder(0.014, CABLE_Y + 0.075 - TOP, { at: local(95, 0.17, (TOP - CABLE_Y + 0.075) / 2), visualOnly: true }),
        part.box([0.09, 0.016, 0.02], { at: local(78, 0.15, 0.058), rot: [0, -(78 + 75), 0], visualOnly: true }),
      ],
    });
    // The lug lies square across its path at the lever's finger, resting just behind it: its push runs along the
    // rocker's pin, so it never levers a finger up. A half turn brings it square to the other finger.
    const lugOff = (LUG_W + FINGER_W) / 2 + 0.004;
    const lugAt: Vec3 = [LUG_R * trig.cos(LEVER * D2R) - lugOff * trig.sin(LEVER * D2R), yE, LUG_R * trig.sin(LEVER * D2R) + lugOff * trig.cos(LEVER * D2R)];
    const escape = r.body({
      name: 'escape wheel', at: [P[0], CABLE_Y, P[1]], mass: 0.3, role: 'worked', restitution: 0, friction: 0,
      parts: [
        part.cylinder(0.045, 0.03, { at: [0, yE, 0] }),
        part.box([0.07, 0.03, LUG_W], { at: lugAt, rot: [0, -LEVER, 0] }),
        part.cylinder(ESC_SPOOL, 0.04, { at: [0, yES, 0] }),
        part.cylinder(0.035, 0.006, { at: [0, yES + 0.024, 0] }),
      ],
    });
    // Its friction keeps it to a steady half turn in about two seconds, a little quicker than the drum.
    const escapePin = r.hinge(frame, escape, { at: [P[0], CABLE_Y, P[1]], axis: [0, 1, 0], friction: 0.2 });
    // The tie's spool under the escape wheel's hub, turned with it on its arbor. It is driven from the escape wheel and
    // never drives it back, so however the drum pulls on the tie, the escape wheel runs as it would alone.
    const tieSpool = r.body({
      name: 'tie spool', at: [P[0], CABLE_Y, P[1]], mass: 0.05, role: 'worked', restitution: 0, friction: 0,
      parts: [
        part.cylinder(0.006, 0.004, { at: [0, yTE, 0] }),
        part.cylinder(TIE_R, 0.008, { at: [0, yTE, 0], visualOnly: true }),
      ],
    });
    const tiePin = r.hinge(frame, tieSpool, { at: [P[0], CABLE_Y, P[1]], axis: [0, 1, 0], stiffness: 300, damping: 30, maxForce: 20 });
    r.couple(escapePin, tiePin, 1);
    const drum = r.body({
      name: 'drum', at: [P[0], CABLE_Y, P[1]], mass: 3, role: 'worked', restitution: 0, friction: 0,
      parts: [
        part.cylinder(DR, 0.1),
        part.cylinder(DR + 0.03, 0.015, { at: [0, -0.0575, 0] }),
        part.cylinder(DR + 0.02, 0.016, { at: [0, 0.058, 0] }),
        part.gear(DR + 0.034, 0.016, 18, { at: [0, 0.058, 0], visualOnly: true }),
        part.cylinder(SPOOL, 0.05, { at: [0, yS, 0] }),
        part.cylinder(0.055, 0.01, { at: [0, yS + 0.03, 0] }),
        part.cylinder(TIE_R, 0.006, { at: [0, yTD, 0], visualOnly: true }),
      ],
    });
    // Free the winding way, held stiffly the other; its friction keeps it to a steady half turn in under three seconds,
    // so the tie draws taut gently and the puck coasts only a little when the drum stops.
    const drumPin = r.hinge(frame, drum, {
      at: [P[0], CABLE_Y, P[1]], axis: [0, 1, 0], friction: 0.8, ratchet: { dir: 1 },
      stiffness: 300, damping: 60, maxForce: 300,
    });
    // The rocker: a bar across the escape wheel's top with a finger hanging from each end, and a lever reaching out
    // to the back. Built with the lever's finger down, holding the lug.
    const rocker = r.body({
      name: 'lever', at: polar(0, 0, yR), rot: [0, -LEVER, -TILT], mass: 0.4, role: 'worked', restitution: 0, friction: 0,
      parts: [
        part.box([2 * FINGER_R + FINGER_W, 0.02, 0.02]),
        part.cylinder(0.018, 0.06, { rot: [90, 0, 0] }),
        part.box([FINGER_W, FINGER_L, FINGER_W], { at: [FINGER_R, -FINGER_L / 2, 0] }),
        part.box([FINGER_W, FINGER_L, FINGER_W], { at: [-FINGER_R, -FINGER_L / 2, 0] }),
        part.box([0.26, 0.018, 0.018], { at: [FINGER_R + 0.13, 0, 0], visualOnly: true }),
      ],
    });
    r.hinge(frame, rocker, {
      at: polar(0, 0, yR), axis: [-trig.sin(LEVER * D2R), 0, trig.cos(LEVER * D2R)], stops: [0, 2 * TILT * D2R], start: 0,
      stiffness: 40, damping: 4, maxForce: 4,
      handle: { name: 'lever', at: [FINGER_R + 0.175, 0.009, 0], normal: [0, 1, 0], look: 'lift' },
    });
    r.cable({ points: [[r.room, [P[0], CABLE_Y, P[1]] as Vec3], [puck, [S[0], CABLE_Y, S[1]]]], drum: { joint: drumPin, radius: DR } });
    // The tie: the drum takes it in as fast as the escape wheel lets it out, and no faster.
    r.cable({ points: [[r.room, polar(TIE, TIE_R, yTD)], [r.room, polar(TIE, TIE_R, yTE)]], drums: [{ joint: drumPin, radius: TIE_R }, { joint: tiePin, radius: -TIE_R }] });
    // Each weight's cord: off its spool to its post, up it, over the pulley and down to the weight.
    const hang = ({ hanger, name, mass, size, spool, spoolY, joint }: { hanger: Hanger; name: string; mass: number; size: Vec3; spool: number; spoolY: number; joint: JointRef }) => {
      const weight = r.box({
        name, at: polar(hanger.bearing, hanger.weightR, weightTop - size[1] / 2 - CABLE_Y), size, rot: [0, -hanger.bearing, 0],
        mass, color: '#5d6573', linearDamping: 2, angularDamping: 3,
      });
      const up = pulleyY - CABLE_Y, pulleyR = pulleyRadius(hanger);
      r.cable({
        points: [
          [r.room, polar(hanger.bearing, spool, spoolY)], [r.room, polar(hanger.bearing, hanger.postR - 0.04, spoolY)], [r.room, polar(hanger.bearing, hanger.postR - 0.04, up)],
          [r.room, polar(hanger.bearing, hanger.postR - 0.04 + pulleyR, up + pulleyR)], [r.room, polar(hanger.bearing, hanger.weightR, up)], [weight, polar(hanger.bearing, hanger.weightR, weightTop - CABLE_Y)],
        ],
        drum: { joint, radius: -spool },
      });
    };
    hang({ hanger: drumHanger, name: 'weight', mass: WEIGHT, size: [0.13, 0.16, 0.13], spool: SPOOL, spoolY: yS, joint: drumPin });
    hang({ hanger: escapeHanger, name: 'escape weight', mass: ESC_WEIGHT, size: [0.09, 0.12, 0.09], spool: ESC_SPOOL, spoolY: yES, joint: escapePin });

    // A round puck: judged by where it stands and that it stands flat, not by which way it has turned.
    r.goal(r.outline(puck, { at: [O[0], TOP + PUCK_H / 2, O[1]], horizontal: 0.025, vertical: 0.012, angle: 90 }));
  },
});
