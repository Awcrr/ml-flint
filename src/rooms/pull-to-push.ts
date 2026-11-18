//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Beam and draw bar: a wire that can only pull has to shoot a bolt up, through a beam that turns the wrong way.
//
// A bolt hangs on a link from one end of a beam pivoted on the wall board beside a cupboard, so it rests down on its
// stop, its tip below a keeper in the cupboard's lintel. The beam has six holes, three either side of its pivot, 7, 17
// and 42 cm out, and is balanced by an iron counterweight bolted under its far arm. In front of it hangs a heavy draw
// bar with a long slot, lifted by a wire that runs over two guide pulleys to the sector of a hand lever; a pin through
// one of the beam's holes rides in the slot, so the bar lifts the beam wherever the pin is. The pin starts on the far
// side of the pivot from the bolt, and lifting the beam there only drives the bolt's end down: the lever strains and
// drops back, and pushing it the other way just slackens the wire. Moved to the bolt's side, the same lift turns the
// beam the other way and raises the bolt, and how far out decides the rest. The lever pulls hard but short: close to
// the pivot the beam swings far but the lever has little purchase on it, and far out it lifts more but swings the bolt
// less. One click raises the bolt 27 cm from the 7 cm hole, 12 cm from the 17 cm hole and 5 cm from the 42 cm hole, and
// from them lifts a bolt and link of up to about 0.35, 0.9 and 2.1 kg. So the hole is a trade between the bolt's weight
// and its lift, and in each variant only one hole gives both.
//
// Variants, holes counted from the left. Each bolt shows its weight by its thickness (all are of one stuff, so mass
// goes with size) and its lift by the gap between its tip and the keeper's cap, which its ghost shows too:
// - v0, cupboard on the right: a thin bolt (0.1 kg) that must rise 18 cm. The pin starts in hole 1. Hole 4, 7 cm out,
//   shoots it home; holes 5 and 6 lift it only 12 and 5 cm.
// - v1, the wall mirrored, cupboard on the left and lever on the right: a middling bolt (0.5 kg) that must rise 8.5 cm.
//   The pin starts in hole 6. Hole 2, 17 cm out, works; from hole 3, 7 cm out, the lever cannot lift it and drops back,
//   and hole 1 lifts it only 5 cm.
// - v2, cupboard on the right: a thick bolt (1.35 kg) that must rise 4 cm. The pin starts in hole 2. Hole 6, 42 cm out,
//   works; from holes 4 and 5 the lever cannot lift it.
// Each variant's hole is, in the others, on the far side of the pivot, or too close for that bolt's weight, or too far
// out for its lift. The answers, holes 4, 2 and 6, are not neighbours. The hole nearest the pivot on the bolt's side
// opens only v0, the middle one only v1 and the farthest only v2, and moving the pin straight across the pivot from
// where it starts opens none. Weights and lifts sit about one and a half times inside each hole's limits, so no answer
// is near an edge. The goal is the bolt within 8 mm of its stop, as v2's rests only 4 cm below it; a lever that strains
// and drops back kicks the bolt up at most 26 mm there, and never holds it.
//
// The beam's holes are real holes: the pin starts in one held only by its square shank, its collar and its head, and
// the beam is deep so it cannot cock there; set down in any hole it is fixed to the beam. A piece goes into whichever
// seat is nearest across the floor plan, so the holes run along a level beam, never up a post, and a shelf under the
// beam gives the crosshair somewhere to rest below each hole. The bolt's upper limit is the keeper's cap, and the
// lever's pull is more than the working hole needs, so the lever stays pressing with the bolt home. The wire holds its
// length against the weight of the bodies tied to it but gives a little to loads that reach it through other parts, so
// the draw bar is heavy: the wire carries mostly the draw bar's weight, and gives only millimetres under the rest. With
// the lever at its middle stop the wire hangs a few millimetres slack and the draw bar sits on its stop, clear below the
// pin, so pushing the lever up never presses the pin.
//
// The far arm ends just past its last hole and lies wholly behind the draw bar, where the beam's top, between the wall
// board and the draw bar, is too narrow for the pin to lie on, so the pin cannot be laid on it loose as a weight. (On a
// full-length arm reaching past the draw bar the pin laid loose 0.5 m out would outweigh the bolt and open the door
// with no lever at all.) The pin is light, 0.2 kg, so even 42 cm out on the far side it gives only 0.8 N·m against the
// lightest bolt and link's 1.2 N·m. The counterweight sits under the far arm, its top hidden by the beam, and is just
// heavy enough to balance the beam alone; it hangs low enough to show below the draw bar and clears the shelf with the
// bolt home.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

/**
 * A version of the room, described with the cupboard on the right. `mirror` mirrors the whole wall about the pivot,
 * the cupboard to the left and the lever to the right. The bolt weighs `bolt` kg and must rise `rise` m to its stop;
 * the pin starts at `start` m from the pivot (negative: on the far side from the bolt), and `hole` is the one that
 * works.
 */
interface Variant { mirror: boolean; bolt: number; rise: number; start: number; hole: number }

const F = -2.44; // the wall board's front face
const XC = -0.5, YP = 1.2; // the beam's pivot
const BT = 0.06, DT = 0.014; // the beam's and the draw bar's thickness: the beam is deep, so its holes are long
const ZB = F + 0.012 + BT / 2; // the beam's plane (and the bolt's)
const ZD = ZB + BT / 2 + 0.0025 + DT / 2; // the draw bar's plane (and the wire's, the link's and the lever's sector)
const OUT = [0.07, 0.17, 0.42]; // the holes' distances from the pivot, the same either side
const HOLES = [...OUT.map((d) => -d).reverse(), ...OUT];
const HALF = 0.66, END = 0.05; // the beam reaches this far toward the cupboard, and this far past its last hole the other way
const CW = { x: -0.24, w: 0.14, h: 0.07, d: 0.05 }; // the counterweight under the far arm: centre out, size
const HW = 0.024, SHANK = 0.022; // the holes are this square, the pin's shank a little less
const ARM = 0.6; // pivot to the link pin
const LINK = 0.15, LINK_MASS = 0.1;
const FOOT = YP + LINK - 0.02; // the bolt's foot at rest
const STOP = YP + 0.82; // the top of the bolt's travel, in the keeper
const THROAT = 0.025; // how far the keeper reaches below its stop: the lintel's underside
const LINTEL = STOP - THROAT;
const DENSITY = 420; // of the bolt, so its size shows its weight
const ROLLER = 0.03, SLOT = 2 * ROLLER + 0.008, RAIL = 0.03, BH = 0.056; // BH: the beam's height
const SHELF = YP - 0.25; // the shelf's top
const SLACK = 0.0035;
const XL = -1.85, YL = 1.05, DRUM = 0.08, THROW = 0.5; // the hand lever: pivot, its wire sector, swing per stop
const WIRE_Y = 1.56, RHO = 0.045; // the wire's run along the top, and the pulleys' radius

const box = (size: Vec3, at: Vec3, o: Partial<PartDef> = {}): PartDef => ({ ...part.box(size, { at }), ...o });
const disc = (r: number, h: number, at: Vec3, o: Partial<PartDef> = {}): PartDef => ({ ...part.cylinder(r, h, { at, rot: [90, 0, 0] }), ...o });
const between = (z0: number, z1: number) => ({ mid: (z0 + z1) / 2, len: z1 - z0 });

/** A world x in this variant, for an x described with the cupboard on the right. */
const wx = (v: Variant, x: number) => (v.mirror ? 2 * XC - x : x);

export default defineRoom({
  id: 'pull-to-push',
  number: 31,
  title: 'Beam and draw bar',
  group: 'Locks and linkages',
  abilities: ['experimentation', 'quantitative-reasoning'],
  goal: 'Raise the bolt into its outline, in the bracket at the top of the cupboard.',
  notes: 'The wire can only pull: it lifts the draw bar, and the pin through the beam rides in its slot. The pin lifts out of its hole. The beam turns on its pivot, and its end by the cupboard carries the bolt.',
  palette: 'harbour',
  size: [6, 3, 5],
  spawn: { at: [-0.75, -0.35], look: [-0.75, 1.5, F] },
  variants: [
    { mirror: false, bolt: 0.1, rise: 0.18, start: -0.42, hole: 0.07 },
    { mirror: true, bolt: 0.5, rise: 0.085, start: -0.42, hole: 0.17 },
    { mirror: false, bolt: 1.35, rise: 0.04, start: -0.17, hole: 0.42 },
  ] as Variant[],
  solution: (v) => [
    { take: 'pin' },
    { put: 'pin', at: [wx(v, XC + v.hole), SHELF, F + 0.07] },
    { click: 'hand lever', times: 1 },
  ],
  build(r, v) {
    const steel = '#8c979e', dark = '#4a5258';
    // Everything is described with the cupboard on the right; these mirror it for a variant that has it on the left.
    const X = (x: number) => wx(v, x);
    const world = (p: PartDef): PartDef => ({ ...p, at: [X(p.at[0]), p.at[1], p.at[2]] }); // a part of a body built at the origin
    const own = (p: PartDef): PartDef => (v.mirror ? { ...p, at: [-p.at[0], p.at[1], p.at[2]] } : p); // a part in its body's frame
    const XB = XC + ARM; // the bolt's line
    const BOLT = STOP - v.rise - FOOT; // the bolt's length: its tip rests `rise` below its stop
    const RB = Math.sqrt(v.bolt / (DENSITY * Math.PI * BOLT)); // and its radius
    const Y_BOLT = FOOT + BOLT / 2; // its centre at rest

    // The wall board: the lever's bracket, the two guide pulleys, the guide for the draw bar's stem, the
    // beam's pivot boss and a shelf under the beam.
    const pulley = (x: number, y: number): PartDef[] => [
      disc(RHO, 0.016, [x, y, ZD], { color: steel }),
      box([0.03, 0.03, ZD - F], [x, y, (F + ZD) / 2], { color: dark }),
    ];
    const board = r.body({
      name: 'board', at: [0, 0, 0], fixed: true,
      parts: [
        box([XB - 0.16 - (XL - 0.28), 0.82, 0.06], [(XB - 0.16 + XL - 0.28) / 2, 1.3, F - 0.03]),
        box([1.0, 0.025, 0.14], [XC, SHELF - 0.0125, F + 0.07]),
        box([0.07, 0.07, 0.04], [XL, YL, F + 0.02], { color: dark }),
        ...pulley(XL + DRUM + RHO, WIRE_Y - RHO),
        ...pulley(XC - RHO, WIRE_Y - RHO),
        box([0.06, 0.04, ZD - F + DT / 2 + 0.004], [XC, YP + 0.17, F + (ZD - F + DT / 2 + 0.004) / 2], { color: dark, visualOnly: true }),
        disc(0.022, 0.006, [XC, YP, F + 0.003], { color: dark }),
      ].map(world),
    });

    // A wall cupboard: stiles, a bottom rail and the lintel round a wooden door, the bolt running up its edge
    // nearest the beam through two staples into the keeper on the lintel, whose cap is the bolt's stop.
    const front = ZB + RB + 0.006; // just in front of the bolt
    const C0 = 0.95, CL = XB - 0.15, CR = XB + 0.6, CT = LINTEL + 0.14;
    const cheek = RB + 0.012; // the staples' and the keeper's cheeks stand this far either side of the bolt's line
    const frame = r.body({
      name: 'cupboard', at: [0, 0, 0], fixed: true,
      parts: [
        box([0.1, CT - C0, 0.07], [CL + 0.05, (C0 + CT) / 2, F - 0.025]),
        box([0.1, CT - C0, 0.07], [CR - 0.05, (C0 + CT) / 2, F - 0.025]),
        box([CR - CL, 0.14, 0.07], [(CL + CR) / 2, LINTEL + 0.07, F - 0.025]),
        box([CR - CL, 0.1, 0.07], [(CL + CR) / 2, C0 + 0.05, F - 0.025]),
        box([CR - CL - 0.2, LINTEL - C0 - 0.1, 0.03], [(CL + CR) / 2, (LINTEL + C0 + 0.1) / 2, F - 0.04], { color: '#b5814f' }),
        disc(0.022, 0.03, [CR - 0.17, (LINTEL + C0) / 2, F - 0.01], { color: steel, visualOnly: true }),
        // Two staples on the door, and the keeper on the lintel: cheeks either side, a strap across its mouth and a
        // cap across its top.
        ...[YP + 0.36, YP + 0.56].flatMap((y) => [
          box([2 * cheek + 0.012, 0.035, 0.008], [XB, y, front + 0.004], { color: steel, visualOnly: true }),
          box([0.012, 0.035, front - F + 0.025], [XB - cheek, y, (front + F - 0.025) / 2], { color: steel, visualOnly: true }),
          box([0.012, 0.035, front - F + 0.025], [XB + cheek, y, (front + F - 0.025) / 2], { color: steel, visualOnly: true }),
        ]),
        box([0.014, 0.1, front - F + 0.01], [XB - cheek - 0.001, LINTEL + 0.05, (front + F + 0.01) / 2], { color: steel, visualOnly: true }),
        box([0.014, 0.1, front - F + 0.01], [XB + cheek + 0.001, LINTEL + 0.05, (front + F + 0.01) / 2], { color: steel, visualOnly: true }),
        box([2 * cheek + 0.016, 0.016, 0.008], [XB, LINTEL + 0.008, front + 0.004], { color: steel, visualOnly: true }),
        box([2 * cheek + 0.016, 0.03, front - F + 0.01], [XB, STOP + 0.015, (front + F + 0.01) / 2], { color: steel, visualOnly: true }),
      ].map(world),
    });

    // The beam, with six real holes through it: a strip above and below, and blocks between the holes. Its far
    // arm ends just past its last hole.
    const end = HOLES[0] - END;
    const cuts = [end, ...HOLES.flatMap((h) => [h - HW / 2, h + HW / 2]), HALF];
    const blocks: PartDef[] = [];
    for (let i = 0; i < cuts.length; i += 2) blocks.push(box([cuts[i + 1] - cuts[i], HW, BT], [(cuts[i] + cuts[i + 1]) / 2, 0, 0]));
    const strip = BH / 2 - HW / 2;
    const strips = [-1, 1].map((side) => box([HALF - end, strip, BT], [(HALF + end) / 2, side * (HW / 2 + strip / 2), 0]));
    const BEAM_MASS = 1.2;
    const beam = r.body({
      name: 'beam', at: [X(XC), YP, ZB], mass: BEAM_MASS, color: 4, friction: 0.4,
      parts: [
        ...strips,
        ...blocks,
        // A dark frame drawn round each hole, the pivot's boss, and the boss where the link hangs.
        ...HOLES.flatMap((h) => [-1, 1].flatMap((side) => [
          box([HW + 0.012, 0.006, 0.002], [h, side * (HW / 2 + 0.003), BT / 2 + 0.001], { color: dark, visualOnly: true }),
          box([0.006, HW, 0.002], [h + side * (HW / 2 + 0.003), 0, BT / 2 + 0.001], { color: dark, visualOnly: true }),
        ])),
        disc(0.034, 0.002, [0, 0, BT / 2 + 0.001], { visualOnly: true }),
        disc(0.012, 0.004, [0, 0, BT / 2 + 0.002], { color: dark, visualOnly: true }),
        disc(0.026, 0.002, [ARM, 0, BT / 2 + 0.001], { visualOnly: true }),
      ].map(own),
    });
    r.hinge(board, beam, { at: [X(XC), YP, ZB], axis: [0, 0, 1], friction: 0.3 });

    // The counterweight bolted under the far arm, as heavy as it takes to balance the beam on its pivot.
    const solid = [...strips, ...blocks].map((p) => ({ v: p.shape.kind === 'box' ? p.shape.size[0] * p.shape.size[1] * p.shape.size[2] : 0, x: p.at[0] }));
    const reach = solid.reduce((s, p) => s + p.v * p.x, 0) / solid.reduce((s, p) => s + p.v, 0); // the beam's centre of mass
    const counterweight = r.body({
      name: 'counterweight', at: [X(XC + CW.x), YP - BH / 2 - CW.h / 2, ZB], mass: (BEAM_MASS * reach) / -CW.x, color: dark, friction: 0.4,
      parts: [
        box([CW.w, CW.h, CW.d], [0, 0, 0]),
        ...[-1, 1].map((side): PartDef => disc(0.009, 0.004, [side * CW.w / 3, -CW.h / 2 + 0.018, CW.d / 2 + 0.002], { color: steel, visualOnly: true })),
      ],
    });
    r.weld(beam, counterweight);

    // The bolt, on a link from the beam's end. Its stops are its rest and the keeper's cap.
    const bolt = r.body({
      name: 'bolt', at: [X(XB), Y_BOLT, ZB], mass: v.bolt, color: '#5f6f7c', friction: 0.3,
      parts: [
        part.cylinder(RB, BOLT),
        box([2 * RB + 0.008, 0.05, Math.min(2 * RB, 0.05)], [0, -BOLT / 2 + 0.025, 0]),
      ],
    });
    r.slide(frame, bolt, { at: [X(XB), Y_BOLT, ZB], axis: [0, 1, 0], limits: [0, v.rise], friction: 0.5 });
    const link = r.body({
      name: 'link', at: [X(XB), YP + LINK / 2, ZD], mass: LINK_MASS, color: steel,
      parts: [
        box([0.026, LINK + 0.035, 0.012], [0, 0, 0]),
        disc(0.008, ZD - ZB + 0.01, [0, LINK / 2, -(ZD - ZB) / 2], { color: dark, visualOnly: true }),
        disc(0.008, ZD - ZB + 0.01, [0, -LINK / 2, -(ZD - ZB) / 2], { color: dark, visualOnly: true }),
      ],
    });
    r.hinge(beam, link, { at: [X(XB), YP, ZD], axis: [0, 0, 1], friction: 0.02 });
    r.hinge(link, bolt, { at: [X(XB), YP + LINK, ZD], axis: [0, 0, 1], friction: 0.02 });

    // The draw bar: two rails round a long slot, end blocks, and a stem up through its guide to the wire.
    const H = SLOT / 2 + RAIL / 2, W = 2 * (OUT[2] + ROLLER + 0.02);
    const draw = r.body({
      name: 'draw bar', at: [X(XC), YP, ZD], mass: 6, color: 2, friction: 0.3,
      parts: [
        box([W, RAIL, DT], [0, H, 0]),
        box([W, RAIL, DT], [0, -H, 0]),
        box([0.03, SLOT + 2 * RAIL, DT], [-W / 2 - 0.015, 0, 0]),
        box([0.03, SLOT + 2 * RAIL, DT], [W / 2 + 0.015, 0, 0]),
        box([0.02, 0.15, DT], [0, H + RAIL / 2 + 0.075, 0]),
      ],
    });
    r.slide(board, draw, { at: [X(XC), YP, ZD], axis: [0, 1, 0], limits: [0, 0.07], friction: 1 });
    const stemTop: Vec3 = [XC, YP + H + RAIL / 2 + 0.15, ZD];

    // The pin: a roller in the slot, a square shank through the beam, a collar behind it and a square head in
    // front. The beam is deep, so the pin cannot cock far in its hole.
    const shank = between(F + 0.003 - ZD, -DT / 2), collar = between(F + 0.003 - ZD, F + 0.009 - ZD), head = between(DT / 2 + 0.003, DT / 2 + 0.013);
    const pin = r.body({
      name: 'pin', at: [X(XC + v.start), YP - (HW - SHANK) / 2, ZD], mass: 0.2, carry: true, color: 5, friction: 0.9, linearDamping: 1, angularDamping: 2,
      parts: [
        disc(ROLLER, DT, [0, 0, 0]),
        box([SHANK, SHANK, shank.len], [0, 0, shank.mid]),
        disc(0.016, collar.len, [0, 0, collar.mid]),
        box([0.09, 0.09, head.len], [0, 0, head.mid]),
      ],
    });
    // Numbered from the left as the wall stands.
    const row = HOLES.map((h) => X(XC + h)).sort((a, b) => a - b);
    for (const [i, x] of row.entries()) {
      r.seat({ name: `hole ${i + 1}`, body: beam, at: [x, YP, ZD], attach: 'weld', radius: 0.05, accepts: [pin] });
    }

    // The hand lever: an arm with a counterweight that balances it on its pivot, and a sector at the hub that
    // winds the wire in as the grip goes down. Mirrored, it turns about the opposite axis through the same stops.
    const lever = r.body({
      name: 'hand lever', at: [X(XL), YL, ZD], mass: 1.5, role: 'worked',
      parts: [
        box([0.77, 0.04, 0.03], [0.165, 0, 0.026]),
        part.ball(0.055, { at: [-0.22, 0, 0.026] }),
        disc(DRUM, 0.012, [0, 0, 0], { color: dark, visualOnly: true }),
        disc(0.02, 0.05, [0, 0, 0.02], { color: steel, visualOnly: true }),
      ].map(own),
    });
    const pull = r.hinge(board, lever, {
      at: [X(XL), YL, ZD], axis: [0, 0, v.mirror ? -1 : 1], stops: [THROW, 0, -THROW], start: 1,
      stiffness: 1500, damping: 150, maxForce: 7.5,
      handle: { name: 'hand lever', at: [v.mirror ? -0.47 : 0.47, 0.02, 0.026], normal: [0, 1, 0], look: 'lift' },
    });

    // The wire, from the lever's sector up over a pulley, along, and down over the other to the draw bar's
    // stem. It hangs slack by SLACK with the lever at its middle stop.
    const rim = (cx: number, from: number, to: number): Vec3[] => [0, 1, 2, 3].map((i) => {
      const a = ((from + (to - from) * i / 3) * Math.PI) / 180;
      return [cx + RHO * trig.cos(a), WIRE_Y - RHO + RHO * trig.sin(a), ZD];
    });
    const wire: Vec3[] = [[XL + DRUM, YL, ZD], ...rim(XL + DRUM + RHO, 180, 90), ...rim(XC - RHO, 90, 0), stemTop];
    let span = 0;
    for (let i = 0; i + 1 < wire.length; i++) span += trig.hypot(...wire[i + 1].map((c, k) => c - wire[i][k]) as Vec3);
    r.cable({
      points: wire.map((p, i) => [i === wire.length - 1 ? draw : r.room, [X(p[0]), p[1], p[2]]]),
      length: span + SLACK,
      drum: { joint: pull, radius: -DRUM },
    });

    r.goal(r.outline(bolt, { at: [X(XB), Y_BOLT + v.rise, ZB], vertical: 0.008 }));
  },
});
