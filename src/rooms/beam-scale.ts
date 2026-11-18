//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Beam scale: a crate strapped to one pan of a tall beam scale, and a wooden case of brass weights on a side table.
// Bring the beam level.
//
// The beam swings on a pin 2.44 m up its post, a 15 kg iron bob hanging 0.55 m under the pin, so it leans about 5
// degrees for each kilogram one pan outweighs the other, and rests on its stops at 15 degrees from 3 kg. Each pan hangs
// 1.4 m under its end of the beam on four cords and a free hinge, so what is on a pan counts, not where. An 8 kg crate
// is strapped to the left pan. On a side table, a top on four legs with a shelf low between them, stands an open wooden
// case lined with green felt, and standing in it three brass weights of 1, 2 and 4 kg, all one metal, so size shows
// mass. The case weighs 2 kg, what its walls weigh at the core's light-wood density (600 kg/m3), in the first of three
// versions (see Variants, below, for the other two). The weights, the case and the table are all carried. The table
// weighs 11.5 kg, its boards at about 440 kg/m3, a spruce; taking it drops the case and the weights on it to the floor,
// as taking the case drops the weights in it onto the table.
//
// The weights are the weights and the case is where they are kept, so the right pan gets weights, and all three come to
// 7 kg. The beam stays on its stop with the 4, lifts to 10 degrees with the 4 and the 2, and to 5 with all three:
// visibly close, visibly short, and no set of weights does better. But the case is a mass like any other. On the right
// pan it makes up the missing kilogram and one more: with all three weights in it the beam leans 5 degrees the other
// way, and with the 4 and the 2 it comes level, 8 kg a side. Taking the case lifts it out from under the weights in it,
// which drop onto the table, so the case can go on the pan first and the weights into it, or the weights first and the
// case beside them: six actions either way. The table lifts too, as ordinary things in a room do, so finding that the
// case lifts no longer says it matters: it is not the one thing besides the weights that comes up.
//
// The table can never hold the beam level. It cannot be set down on the scale at all. The cords are solid and run up
// from each pan's corners to meet 15 cm under its hook, in a shackle drawn round their ends: set down on a pan, its
// rim, the crate or anything in a pan, turned any way, the table's top or its shelf crosses a cord. The beam's lowest
// point, leaning 15 degrees, is 2.27 m up and the column ends 10 cm over the pin, so the table, 0.78 m tall, does not
// fit on either under the 3 m ceiling, and nothing drawn between a pan and the beam faces up to give it a footing.
// (Were it ever to rest on a pan, 11.5 kg balances no whole number of kilograms: half a kilogram off is 2.4 degrees.)
// So it stands only on the floor, its top 0.78 m up (0.82 m on the post's base), under pans whose floors hang 1.04 m up
// when level. The crate's pan, on its stop, comes down to 0.86 m, 5 cm over the table's top, so the table goes under it
// with room for nothing on top. That pan rises past level only with 9 kg on the right pan, every piece but the table,
// so the only prop that can be built under it is the table with the 1 kg (taken back off, leaving the beam level on
// 8 kg) on it: at most 0.88 m, with the table on its side and the weight on its side, 12 cm under the level pan's
// underside, and the pan comes down onto it 8.8 degrees from level. The right pan comes down only with all 9 kg on it,
// to 0.95 m, over the table's 0.80 m on its side, and the bob hangs 1.81 m up, beyond any stack. (That is the first
// version; the other two leave more over for a prop, and are no closer: see Variants.)
//
// Of the ways of leaving each piece where it is, or setting it on the right pan, on the left pan beside the crate, on
// the crate, on the floor, in the case wherever the case is, or on the table's top or shelf wherever the table is, with
// the table left where it stands, in front of the scale, beside either pan, under either pan or (by hand, as the
// controls cannot) on its side under either, set down as the player sets down, and with the table under a pan the
// right pan loaded first too, so that the crate's pan comes down onto what stands under it, those that level the beam
// all have the case, the 4 and the 2 on the right pan (the 1 kg on the floor or the table), every other rests 4.9
// degrees or more from level, and those propped 10.3 or more.
//
// Variants. What the case weighs changes, and so which weight it stands in for. In v0 it is 2 kg, as above. In v1 it is
// 3 kg, a denser wood drawn darker (about 880 kg/m3, a rosewood). In v2 it is 5 kg, more than any wood of its size
// could weigh, so it is the same dark wood on a brass plate, which shows as a band round its foot, with a brass angle
// up each corner. It is the same shape in all three, to hold and to set down, and the crate, the weights, the table,
// the scale, the goal and the notes are the same. So each answer is the case and a different pair of weights, leaving
// out the one the case's own mass replaces: v0 the case, the 4 and the 2 (2 + 6 = 8), leaving out the 1; v1 the case,
// the 4 and the 1 (3 + 5), leaving out the 2; v2 the case, the 2 and the 1 (5 + 3), leaving out the 4. The trap is the
// same in all three: the weights alone come to 7 kg, 5 degrees short at best, and the case carried over with all three
// in it overshoots, 5 degrees in v0, 10 in v1 and onto the far stop in v2, by the very weight to leave out. Every
// answer has the case on the right pan, since without it the right pan holds at most 7 kg against the crate's 8. The
// crate's pan has room beside the crate, so v1 also levels with the case, the 4 and the 2 on the right pan and the 1
// beside the crate (9 kg a side), and v2 with the case and the 4 on the right and the 1 beside the crate, or the case,
// the 4 and the 1 on the right and the 2 beside the crate. No solution has another's inside it, so none opens another,
// and each ends a kilogram or more off on the others: v0's leaves v1 5 degrees over and v2 on its far stop, v1's leaves
// v0 5 degrees short and v2 10 over, v2's leaves v0 on its stop and v1 10 short. (Those second ways, loading the right
// pan first, pass through v0's answer on the way to v1's and through v1's on the way to v2's: whoever knows v0's answer
// and sees that v1's case weighs a kilogram more is a weight or two from levelling it.) A player tells the versions
// apart by the case, brown, dark, or dark and bound in brass, and by trying what it weighs, a put undone by a take: on
// the right pan with the 4, it leaves the beam 10 degrees short in v0, 5 short in v1 and 5 over in v2.
//
// The table is no more use in v1 and v2, though more is left over for a prop. The crate's pan rises past level only
// with the case on the right pan and more than 8 kg in all: in v1 the case, the 4 and the 2 (or everything), leaving
// the 1 kg; in v2 the case and the 4 at least, leaving the 1 and the 2 at most. Under the raised pan, the table with
// the 1 on it reaches 0.84 m, and the pan let down onto it rests 13.9 degrees from level; with the 2 and the 1 stacked,
// 0.92 m and 7.5 degrees. The right pan comes down past level only with as much on it, to 0.94 m with 9 kg, over the
// table and what is left (0.92 m at most); with 11 kg in v2 it comes down onto the table and the 1, 13.8 degrees over.
// Set by hand on its side, the table with both weights balanced on its edge reaches 0.94 m: the crate's pan let down
// onto them knocks them off, and the right pan with 9 kg stops just over them, 5 degrees down. Weights set by hand on
// their sides roll off. Of the ways of leaving each piece where it is or setting it on the right pan, beside the
// crate, on the crate, on the floor or in the case wherever the case is, the table where it stands, v0 levels only
// with the case, the 4 and the 2 on the right pan, v1 only in its two ways and v2 in its three, and every other rests
// 4.98 degrees or more from level in each. A weight moved into or out of the case on the right pan and another 0 to
// 2.5 s later, so that the beam is caught mid-swing, holds a wrong load within 1 degree at most 0.80 s in v1 and 0.82 s
// in v2, as in v0 (0.82 s).
//
// Physics. Only the pans count. The beam is a brass plate whose top rises in a gable to 40 cm over the pin, both top
// edges roofed to a slick ridge, so a piece let go on it slides off (and one could not make up the kilogram anyway: the
// beam reaches 3 cm past the hooks). The post's column stands 20 cm behind the beam, so a weight on its top touches
// nothing of the beam. The pans are 6 kg and damped, with 6 cm rims, so a 4 kg weight at a pan's end tilts it about 3
// degrees, and pieces set in a pan stay there; a piece set against a cord rests on the pan, as if on its rim. A beam
// swing is damped by the beam's angular damping rather than friction at its pin, which would hold it off level.
// The goal allows 1 degree and wants the hand empty, as Two balances does: a wrong load swings through the
// band in 0.15 s, and a piece taken off and put back as the beam swings past level cannot hold it there. The weights'
// knobs are drawn only, so a weight set on another sits on its flat top (one set on a knob fell off the pan), and the
// weights are damped against rolling away if they fall.

import { defineRoom, level, part, type BodyRef } from '../core/builder.ts';
import type { Check, PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.0; // the plane the beam swings in
const PIVOT_Y = 2.44;
const ARM = 0.7; // pin to each pan's hook
const HANG = 1.4; // a pan's floor hangs this far below its hook
const SHACKLE = 0.15; // its cords meet this far below the hook, in a shackle up to it
const PAN_Y = PIVOT_Y - HANG;
const PAN_W = 0.6, PAN_D = 0.46, RIM = 0.06, WALL = 0.015, FLOOR = 0.03, PAN_KG = 6;
const BEAM_KG = 3, BEAM_T = 0.03, BEAM_BOTTOM = -0.035, GABLE = 0.4, ROOF = 0.03;
const BOB_DROP = 0.55, BOB_KG = 15;
const BOB_R = trig.cbrt((BOB_KG / 7800) * (3 / (4 * Math.PI))); // iron
const LIMIT = (15 * Math.PI) / 180;
const COLUMN_Z = -0.2, COLUMN_TOP = PIVOT_Y + 0.1;

const CRATE_KG = 8;
const CRATE: Vec3 = [0.3, 0.22, 0.24];
const WEIGHTS = [1, 2, 4];
const METAL = 3000; // the weights' density, kg per cubic metre
// A weight: a squat cylinder of radius R, 1.5 R tall, with a small knob drawn on its flat top (a weight set on it
// sits on the flat).
const radius = (kg: number) => trig.cbrt(kg / (METAL * Math.PI * 1.5));

const TABLE: Vec3 = [1.8, 0.78, -0.2]; // its top's centre
const TABLE_SIZE: Vec3 = [0.8, 0.03, 0.5], LEG = 0.05, SHELF = 0.28, SHELF_T = 0.02, TABLE_KG = 11.5;

const IRON = '#4b4a5c', BRASS = '#d4a83c', SHADOW = '#5a4a3a', STEEL = '#aab5ba', CRATE_WOOD = '#c39a62', BATTEN = '#a87b45', CASE_WOOD = '#7a4b2e', FELT = '#3f7a4f', TABLE_WOOD = '#d8c29a';
const DARK_WOOD = '#4a2a1c';

// Each version: what the case weighs and how it is made (its wood, and brass corners and a brass plate under its base
// where wood alone cannot weigh so much), and the weights that go in it on the right pan, heaviest first. The crate,
// the weights and the table are the same in all three.
const VARIANTS = [
  { caseKg: 2, wood: CASE_WOOD, brass: false, answer: [4, 2] },
  { caseKg: 3, wood: DARK_WOOD, brass: false, answer: [4, 1] },
  { caseKg: 5, wood: DARK_WOOD, brass: true, answer: [2, 1] },
] as const;
// Where each weight goes in the case, from the case's middle along its length: where it stands at the start.
const CELL: Record<number, number> = { 1: -0.138, 2: -0.024, 4: 0.113 };

/** A thin rod from a to b (body coordinates), drawn only unless `solid`. */
const rod = (a: Vec3, b: Vec3, r: number, color?: string, solid = false): PartDef => {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = trig.hypot(...d);
  const az = -trig.asin(d[0] / L) * (180 / Math.PI), ax = trig.atan2(d[2], d[1]) * (180 / Math.PI);
  return part.cylinder(r, L, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [ax, 0, az], color, visualOnly: !solid });
};

export default defineRoom({
  id: 'beam-scale',
  number: 169,
  title: 'Beam scale',
  group: 'Levers and weights',
  abilities: ['out-of-the-box', 'experimentation', 'quantitative-reasoning'],
  goal: 'Bring the balance beam level, with the crate still on its pan.',
  notes: 'The beam swings on its post, and the iron bob under its pin pulls it back toward level: it leans further the more one pan outweighs the other, up to its stops. Each pan hangs free from its end of the beam, so what is on it counts, not where. The weights are all one metal, so size shows mass.',
  palette: 'orchard',
  size: [7, 3, 6],
  spawn: { at: [0.7, 2.2], look: [0.5, 1.5, -0.8] },
  variants: VARIANTS,
  solution: ({ answer }) => [
    { take: 'case' },
    { put: 'case', on: 'right pan' },
    ...answer.flatMap((kg) => [
      { take: `${kg} kg weight` },
      { put: `${kg} kg weight`, on: 'case', offset: [CELL[kg], 0] as [number, number] },
    ]),
  ],
  build(r, { caseKg, wood, brass }) {
    // The post: a base, a column behind the beam rising to a finial just over the pin, and the pin forward to the beam.
    // The stop lugs under the beam, which it reaches at 15 degrees, are drawn only: the hinge's limits stop it.
    const lugX = 0.2, lugTop = BEAM_BOTTOM * trig.cos(LIMIT) - lugX * trig.sin(LIMIT);
    const post = r.body({
      name: 'post', at: [0, 0, Z], fixed: true,
      parts: [
        part.box([0.5, 0.04, 0.4], { at: [0, 0.02, -0.1] }),
        part.box([0.09, COLUMN_TOP, 0.09], { at: [0, COLUMN_TOP / 2, COLUMN_Z] }),
        part.ball(0.05, { at: [0, COLUMN_TOP + 0.03, COLUMN_Z], visualOnly: true }),
        part.cylinder(0.014, 0.17, { at: [0, PIVOT_Y, -0.085], rot: [90, 0, 0], visualOnly: true, color: BRASS }),
        part.box([2 * lugX + 0.03, 0.025, 0.02], { at: [0, PIVOT_Y + lugTop - 0.0125, COLUMN_Z + 0.055], visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.03, 0.025, 0.14], { at: [s * lugX, PIVOT_Y + lugTop - 0.0125, -0.08], visualOnly: true })),
      ],
    });
    // The beam: a brass plate whose top rises in a gable over the pin, both top edges roofed to a slick ridge, so a
    // piece let go on it slides off; the bob's rod under it.
    const L = ARM + 0.03, t = BEAM_T / 2, top = GABLE - ROOF;
    const beam = r.body({
      name: 'beam', at: [0, PIVOT_Y, Z], mass: BEAM_KG, color: BRASS, friction: 0, angularDamping: 10,
      parts: [
        part.hull([
          ...[-L, L].flatMap((x) => [[x, BEAM_BOTTOM, -t], [x, BEAM_BOTTOM, t], [x, 0, -t], [x, 0, t], [x, ROOF, 0]] as Vec3[]),
          [0, top, -t], [0, top, t], [0, GABLE, 0],
        ]),
        part.cylinder(0.012, BOB_DROP + BEAM_BOTTOM, { at: [0, (BEAM_BOTTOM - BOB_DROP) / 2, 0], color: IRON }),
        part.cylinder(0.03, BEAM_T + 0.012, { rot: [90, 0, 0], visualOnly: true, color: IRON }),
        // Three lightening holes, drawn dark.
        ...([[-0.32, 0.07, 0.05], [0.32, 0.07, 0.05], [0, 0.19, 0.075]] as Vec3[]).map(([x, y, rr]) =>
          part.cylinder(rr, BEAM_T + 0.002, { at: [x, y, 0], rot: [90, 0, 0], visualOnly: true, color: SHADOW })),
        ...[-1, 1].map((s) => part.cylinder(0.016, BEAM_T + 0.008, { at: [s * ARM, 0, 0], rot: [90, 0, 0], visualOnly: true, color: IRON })),
      ],
    });
    r.hinge(post, beam, { at: [0, PIVOT_Y, Z], axis: [0, 0, 1], limits: [-LIMIT, LIMIT], friction: 1 });
    const bob = r.ball({ name: 'bob', at: [0, PIVOT_Y - BOB_DROP, Z], radius: BOB_R, mass: BOB_KG, color: IRON });
    r.weld(beam, bob);

    // A pan: a heavy tray with rims, on four cords and a shackle, hooked to the end of the beam.
    const pan = (sx: -1 | 1, name: string): BodyRef => {
      const x = sx * ARM;
      const cx = PAN_W / 2 - 0.02, cz = PAN_D / 2 - 0.02, meet = HANG - SHACKLE;
      const p = r.body({
        name, at: [x, PAN_Y, Z], mass: PAN_KG, color: STEEL, friction: 0.9, angularDamping: 6,
        parts: [
          part.box([PAN_W, FLOOR, PAN_D], { at: [0, -FLOOR / 2, 0] }),
          ...[-1, 1].map((s) => part.box([PAN_W, RIM, WALL], { at: [0, RIM / 2, (s * (PAN_D - WALL)) / 2] })),
          ...[-1, 1].map((s) => part.box([WALL, RIM, PAN_D - 2 * WALL], { at: [(s * (PAN_W - WALL)) / 2, RIM / 2, 0] })),
          // The cords are solid, so the table cannot be set over a pan (see the header), and meet just clear of the
          // pan's middle in a shackle, drawn only, round their ends up to the hook.
          ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => rod([a * cx, RIM, b * cz], [a * 0.008, meet, b * 0.006], 0.004, IRON, true)),
          part.cylinder(0.016, HANG - meet + 0.01, { at: [0, (HANG + meet - 0.01) / 2, 0], visualOnly: true, color: IRON }),
        ],
      });
      r.hinge(beam, p, { at: [x, PIVOT_Y, Z], axis: [0, 0, 1], friction: 4 });
      return p;
    };
    const left = pan(-1, 'left pan');
    pan(1, 'right pan');

    // The crate, strapped down in the middle of the left pan.
    const [cw, ch, cd] = CRATE;
    const crate = r.body({
      name: 'crate', at: [-ARM, PAN_Y, Z], mass: CRATE_KG, color: CRATE_WOOD,
      parts: [
        part.box([cw, ch, cd], { at: [0, ch / 2, 0] }),
        // Corner battens, drawn, and two iron bands round it, bolted to the pan's floor at front and back.
        ...[-1, 1].map((s) => part.box([0.03, ch + 0.004, cd + 0.004], { at: [s * (cw / 2 - 0.015), ch / 2, 0], visualOnly: true, color: BATTEN })),
        ...[-1, 1].flatMap((s) => [
          part.box([0.016, 0.005, cd + 0.01], { at: [s * 0.075, ch + 0.0025, 0], visualOnly: true, color: IRON }),
          ...[-1, 1].map((k) => part.box([0.016, ch, 0.005], { at: [s * 0.075, ch / 2, k * (cd / 2 + 0.0025)], visualOnly: true, color: IRON })),
          ...[-1, 1].map((k) => part.box([0.03, 0.008, 0.03], { at: [s * 0.075, 0.004, k * (cd / 2 + 0.015)], visualOnly: true, color: IRON })),
        ]),
      ],
    });
    r.weld(left, crate);

    // The side table, carried like the case: a top on four legs with a shelf low between them, and on it the case of
    // weights.
    r.body({
      name: 'table', at: [TABLE[0], 0, TABLE[2]], mass: TABLE_KG, carry: true, color: TABLE_WOOD,
      parts: [
        part.box(TABLE_SIZE, { at: [0, TABLE[1] - TABLE_SIZE[1] / 2, 0] }),
        part.box([TABLE_SIZE[0] - LEG, SHELF_T, TABLE_SIZE[2] - LEG], { at: [0, SHELF - SHELF_T / 2, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => part.box([LEG, TABLE[1] - TABLE_SIZE[1], LEG], {
          at: [a * (TABLE_SIZE[0] / 2 - LEG), (TABLE[1] - TABLE_SIZE[1]) / 2, b * (TABLE_SIZE[2] / 2 - LEG)],
        })),
      ],
    });
    // The case: an open box, its walls 2 cm thick, lined with green felt, with room for the three weights side by side
    // and some to spare, so a weight goes in anywhere it fits.
    const T = 0.02, BASE = 0.025, CASE_H = 0.07, GAP = 0.02;
    const innerL = WEIGHTS.reduce((s, kg) => s + 2 * radius(kg), 0) + GAP * (WEIGHTS.length + 1);
    const innerD = 2 * radius(Math.max(...WEIGHTS)) + 2 * GAP;
    const caseL = innerL + 2 * T, caseD = innerD + 2 * T, wallH = CASE_H - BASE;
    const caseAt: Vec3 = [TABLE[0], TABLE[1], TABLE[2]];
    const cellX: number[] = [];
    let x0 = -innerL / 2 + GAP;
    for (const kg of WEIGHTS) { cellX.push(x0 + radius(kg)); x0 += 2 * radius(kg) + GAP; }
    r.body({
      name: 'case', at: caseAt, mass: caseKg, carry: true, color: wood, friction: 0.8,
      parts: [
        part.box([caseL, BASE, caseD], { at: [0, BASE / 2, 0] }),
        ...[-1, 1].map((s) => part.box([caseL, wallH, T], { at: [0, BASE + wallH / 2, s * (caseD - T) / 2] })),
        ...[-1, 1].map((s) => part.box([T, wallH, innerD], { at: [s * (caseL - T) / 2, BASE + wallH / 2, 0] })),
        part.box([innerL - 0.002, 0.003, innerD - 0.002], { at: [0, BASE + 0.0015, 0], visualOnly: true, color: FELT }),
        part.box([0.07, 0.03, 0.003], { at: [0, BASE + wallH / 2 - 0.005, caseD / 2 + 0.0015], visualOnly: true, color: BRASS }),
        // The heaviest case is bound in brass: a plate under its base, showing as a band round its foot, and a brass
        // angle up each corner. Drawn only, a millimetre proud, so the case is the same shape to hold and set down.
        ...(brass ? [
          part.box([caseL + 0.002, 0.006, caseD + 0.002], { at: [0, 0.003, 0], visualOnly: true, color: BRASS }),
          ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].flatMap(([a, b]) => [
            part.box([0.03, CASE_H, 0.002], { at: [a * (caseL / 2 - 0.014), CASE_H / 2, b * (caseD / 2 + 0.001)], visualOnly: true, color: BRASS }),
            part.box([0.002, CASE_H, 0.03], { at: [a * (caseL / 2 + 0.001), CASE_H / 2, b * (caseD / 2 - 0.014)], visualOnly: true, color: BRASS }),
          ]),
        ] : []),
      ],
    });
    WEIGHTS.forEach((kg, i) => {
      const R = radius(kg), H = 1.5 * R;
      r.body({
        name: `${kg} kg weight`, at: [caseAt[0] + cellX[i], caseAt[1] + BASE + 0.001, caseAt[2]], mass: kg, carry: true, color: BRASS,
        friction: 0.8, angularDamping: 2,
        parts: [
          part.cylinder(R, H, { at: [0, H / 2, 0] }),
          part.cylinder(0.28 * R, 0.16 * R, { at: [0, H + 0.08 * R, 0], visualOnly: true }),
          part.cylinder(0.45 * R, 0.2 * R, { at: [0, H + 0.26 * R, 0], visualOnly: true }),
        ],
      });
    });

    // Level means within 1 degree, and nothing in the hand: a piece taken off a pan and put back each time the beam
    // swings past level could otherwise keep a wrong beam hovering there.
    const handEmpty: Check = (s) => s.held() === null;
    r.goal(level(beam, 1), handEmpty);
  },
});
