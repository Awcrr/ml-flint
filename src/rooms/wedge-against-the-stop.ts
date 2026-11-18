//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Machine bed and ram: lift a heavy machine bed level with two of four wedges, on a plate too slick to hold it.
//
// A cast-iron machine bed sits on a greased steel plate between glass side guides, so it can slide along the
// machine, rise and tip, but not slew. Its lower front and back edges are chamfered at the wedges' angle, the back
// one 3 cm longer. Behind it stands a low stop, split down the machine's centre line into two blocks with a gap
// between them, and a gap along the plate that one of the wedges exactly fills, its thin end tucked under the back
// chamfer; in front is the ram's slot, one 40 cm wedge long, and the ram, three centimetres a click, nine clicks,
// which only pushes and whose bare head stops short of the bed. Four steel wedges at the same 20 degrees lie on a
// bench, 30, 40, 40 and 50 cm long and the longer the narrower, 40, 30, 30 and 20 cm wide, each as heavy as it is
// big. A wedge goes down only in a seat: the ram's slot, the gap against the stop, or on another wedge, always thin
// end under the bed's edge; or back in a place on the bench. The wedges lie thick end to the right, as the slot takes
// one, so a wedge goes into the gap against the stop only turned end for end.
//
// A wedge lifts only what cannot slide away from it. Driven under the bed's front edge, one wedge just shoves
// the bed along the plate, a quarter of a metre or until it meets the stop, and the bed never rises level: it looks
// as if the ram is too weak. Two wedges stacked in the slot make a steeper ramp that shoves it just the same. With
// one wedge in the slot and another in the gap against the stop, the bed slides back onto the far wedge and climbs
// it while the front wedge lifts its front edge, so one push raises both edges together and the bed comes up
// level, as folding wedges do: back half the ram's travel, and up that times the slope. And only if nothing can
// slide first. A far wedge shorter than the gap lies clear of the stop, and the bed pushes it back there before it
// starts to climb, so it climbs only half of what is left of the push: with 10 cm of slack it ends 18.3 cm back and
// 2.3 cm up, where the outline wants 13.5 and 3.9 and holds within 3 and 0.8; with 20 cm, 23 back and 0.4 up. A
// far wedge longer than the gap is narrower than the stop's split and runs on between the halves, so nothing holds
// it: the bed shoves it back and ends 19 to 23 cm back and at most 1.3 cm up. A 30 cm wedge in the slot leaves the
// ram's head 10 cm short of it, and the bed ends 8 cm back and 2.3 up. The 50 will not go into the slot.
//
// Variants: where the stop stands and how far apart its halves are, and so which wedge fills the gap against it. The
// slot takes a 40 in all three.
//   v0: the gap is 40 cm and the halves 25 cm apart: a 40 in the gap, the other 40 in the slot.
//   v1: the gap is 50 cm and the halves 15 cm apart: the long wedge in the gap, a 40 in the slot.
//   v2: the gap is 30 cm and the halves 35 cm apart: the short wedge in the gap, a 40 in the slot.
// The halves stand 5 cm closer together than the wedge that fills the gap is wide, so each catches 2.5 cm of its
// thick end, and every longer wedge, at least 10 cm narrower, runs on between them with 2.5 cm to spare. So every
// wedge goes into the gap in every variant, and none is refused for being too long: whether it is the one is seen,
// not told by a refusal. Nothing set in a seat comes near the stop, so every put, take and nudge gets the same answer
// in every variant until the ram has pushed the bed onto a far wedge, and by then the bed stands over the gap, which
// takes no other wedge, and a wrong one leaves it shoved back for good. A fixed sequence of moves therefore opens at
// most one variant: the one whose wedge it leaves in the gap when the ram pushes. No variant's answer opens another:
// played on another, its far wedge either leaves 10 or 20 cm of slack or runs on between the halves. Every other way
// of seating the wedges misses the outline by at least 2.1 times its tolerance in place or tilt; the answer also
// opens with a spare wedge stacked on the slot's 40, which lifts the front faster with the bed still within a degree
// of level. A player tells the variants apart by looking: the stop stands 10 cm nearer the bed or further from it
// than in v0, as low as 8 cm or as tall as 15 with it (always 3 cm under the thick end of the wedge that fills its
// gap), its halves further apart or closer together, and the gap and the split can be measured by eye against the
// wedges on the bench. Or by trying, cheaply and undoably: a wedge in the gap that runs on between the halves is too
// long, one that leaves daylight before the stop is too short, and the one that fills the gap butts against both
// halves.
//
// Friction is set with care. The plate is greased, so the bed slides on it at a fifth of the grip the 20 degree
// wedge would need to drive under it. The wedges grip each other enough that one stacked on another stays put; the
// bed meets them at half that, which its long chamfers ride without tipping. (Short chamfers would let it rock up
// onto one wedge: a block resting on two slopes facing each other is balanced on a knife edge unless its
// contacts are broad faces.) Shoved once, the bed stays where it went; the room's reset puts it back. A wedge goes
// down only in a seat, so it always lies square: set down askew in the gap, a shorter wedge reaches further along it
// and can lift the bed into the outline on a corner. It goes on another only where it stays (any longer wedge tips
// back off the short one), and only in the slot or on the bench: the far wedge lies 3 cm further under the bed than
// the slot's, so one set on it runs into the longer back chamfer. Stacked on the far wedge, a wedge would overhang
// the stop, and when the far wedge was taken from under it, it would fall onto the stop or past it, coming to rest
// differently in each variant.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { rotate, quatFromEuler, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.0; // the machine's centre line; it runs along x, ram on the right, stop on the left
const Y0 = 0.8; // the plate's top, on a heavy table
const L = 0.4; // the two middle wedges' length, which the slot takes exactly
const ANG = 20; // every wedge's angle
const T = trig.tan((ANG * Math.PI) / 180);
const H = L * T; // a middle wedge's thick end
const WW = 0.4; // the widest wedge's width across the machine, which the slot's cheeks and the ram's head are made for
const CATCH = 0.025; // how far each half of the stop overlaps the wedge it holds, and clears the narrower ones
const BED: Vec3 = [0.5, 0.25, 0.8]; // front to back, tall, wide
const C = 0.1; // the chamfer on the bed's lower front edge: this long, at the wedges' angle
// The back chamfer is longer, so the far wedge lies further under the bed than the slot's does, and a wedge set on it
// as one is set on the slot's would run into the chamfer: wedges stack only in the slot.
const C_BACK = 0.13;
const GAP = 0.005; // between a seated wedge's slope and the chamfer over it
const DX = GAP / trig.sin((ANG * Math.PI) / 180); // the same, along the plate
const BX = -0.15; // the bed's centre
const BACK = BX - BED[0] / 2, FRONT = BX + BED[0] / 2;
const TIP = FRONT - C + DX; // the slot wedge's thin end, under the front chamfer
const BACK_TIP = BACK + C_BACK - DX; // the far wedge's thin end, under the back chamfer
const HEAD = TIP + L + 0.004; // the ram head's face
const STEP = 0.03, CLICKS = 9;
const BENCH: Vec3 = [0.8, 0.86, Z - 1.0]; // the bench top's centre, behind the machine
const MU = { wedge: 0.45, bed: 0, plate: 0.15 }; // contacts take the average of the two bodies' values
// The bed ends half the ram's travel back, and as high as that takes it up the far wedge once the gap is closed.
const BACKWARD = (STEP * CLICKS) / 2;
const LIFT = (BACKWARD - DX) * T - 0.004; // the contacts give a few millimetres under the 40 kg bed

// The four wedges, 30, 40, 40 and 50 cm long, and the longer the narrower: 40, 30, 30 and 20 cm wide. Each one's
// origin is half a middle wedge from its thin end and half a middle wedge's height above its base, so any seat puts any
// of them with its thin end in the same place.
const WEDGES = [
  { name: 'short wedge', length: 0.3, width: 0.4, benchX: 0.1 },
  { name: 'wedge 1', length: L, width: 0.3, benchX: 0.5 },
  { name: 'wedge 2', length: L, width: 0.3, benchX: 1.0 },
  { name: 'long wedge', length: 0.5, width: 0.2, benchX: 1.5 },
] as const;
type WedgeName = (typeof WEDGES)[number]['name'];

/**
 * A version of the room: how long the gap against the stop is, and so the wedge that fills it. The stop is split down
 * the machine's centre line, its halves a little closer together than that wedge is wide, so they hold it and every
 * longer wedge, being narrower, runs on between them.
 */
interface Variant { gapLength: number; farWedge: WedgeName }
const VARIANTS: Variant[] = [
  { gapLength: L, farWedge: 'wedge 1' },
  { gapLength: 0.5, farWedge: 'long wedge' },
  { gapLength: 0.3, farWedge: 'short wedge' },
];
const widthOf = ({ name }: { name: WedgeName }) => WEDGES.find((wedge) => wedge.name === name)!.width;
// The machine table reaches the same distance behind the bed in every version: past the furthest stop by as far as a
// wedge run on between the halves can be shoved.
const TABLE_BACK = BACK_TIP - 0.5 - 0.002 - 0.4;

export default defineRoom<Variant>({
  id: 'wedge-against-the-stop',
  number: 108,
  title: 'Machine bed and ram',
  group: 'Screws and wedges',
  abilities: [],
  goal: 'Raise the machine bed level into its outline, 4 cm up.',
  notes: 'The bed sits on a greased steel plate between glass guides. The ram pushes whatever is in its slot. A wedge goes down only into the ram\'s slot, onto another wedge or into the gap against the stop, thin end toward the bed, or back on the bench.',
  palette: 'orchard',
  size: [7, 3, 7],
  spawn: { at: [0.35, Z + 1.95], look: [0.0, 0.9, Z - 0.15] },
  variants: VARIANTS,
  solution: ({ farWedge }) => [
    // The far wedge turned end for end from the bench, its thin end under the back chamfer.
    { take: farWedge },
    { put: farWedge, at: [BACK_TIP - L / 2 - 0.002, Y0, Z], rot: [0, 0, 0] },
    { take: 'wedge 2' },
    { put: 'wedge 2', at: [TIP + L / 2, Y0, Z] },
    { click: 'ram', times: CLICKS },
  ],
  build(r, { gapLength, farWedge }) {
    const STOP = BACK_TIP - gapLength - 0.002; // the stop's face
    const STOP_H = gapLength * T - 0.03; // 3 cm lower than the wedge that fills the gap
    const SPLIT = widthOf({ name: farWedge }) - 2 * CATCH; // between the stop's two halves
    const STOP_W = BED[2] + 0.1; // the stop's width across the machine, both halves and the split between them
    // The machine table, the greased plate and the stop; glass guides along the bed and cheeks along the ram's slot,
    // so the wedges and the chamfers show through them.
    const x0 = TABLE_BACK, x1 = HEAD + 0.68;
    const gx0 = STOP, gx1 = FRONT; // the guides run from the stop to the bed's front
    const cx0 = FRONT + 0.006, cx1 = HEAD + 0.09; // the cheeks along the slot
    const gh = 0.11, ch = 0.09;
    const gz = BED[2] / 2 + 0.008 + 0.015, cz = WW / 2 + 0.012 + 0.015;
    const slab = 0.14, ty = Y0 - 0.012 - slab / 2, legH = Y0 - 0.012 - slab;
    r.body({
      name: 'machine table', at: [(x0 + x1) / 2, 0, Z], fixed: true, color: '#a98e6c',
      parts: [
        part.box([x1 - x0, slab, 1.0], { at: [0, ty, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.12, legH, 0.12], { at: [sx * ((x1 - x0) / 2 - 0.1), legH / 2, sz * 0.4] }))),
        ...[-1, 1].map((sz) => part.box([x1 - x0 - 0.2, 0.08, 0.05], { at: [0, 0.18, sz * 0.4] })),
      ],
    });
    r.body({
      name: 'plate', at: [0, 0, Z], fixed: true, friction: MU.plate, color: '#c9ccd2',
      parts: [
        part.box([x1 - x0 - 0.04, 0.012, 0.96], { at: [(x0 + x1) / 2, Y0 - 0.006, 0] }),
        // The stop, in two halves either side of the centre line.
        ...[-1, 1].map((side) => part.box([0.14, STOP_H, (STOP_W - SPLIT) / 2], { at: [STOP - 0.07, Y0 + STOP_H / 2, side * (STOP_W + SPLIT) / 4], color: '#8d6a4a' })),
      ],
    });
    r.body({
      name: 'guides', at: [0, 0, Z], fixed: true, friction: MU.plate, role: 'glass',
      parts: [
        ...[-1, 1].map((s) => part.box([gx1 - gx0, gh, 0.03], { at: [(gx0 + gx1) / 2, Y0 + gh / 2, s * gz] })),
        ...[-1, 1].map((s) => part.box([cx1 - cx0, ch, 0.03], { at: [(cx0 + cx1) / 2, Y0 + ch / 2, s * cz] })),
      ],
    });

    // The ram: a head in the slot on a rod through a housing, a tail with the handle. It is not tied to
    // anything it pushes, so drawn back it leaves the wedge where it is. The head is no taller than a 40 cm wedge.
    const headH = H - 0.008, hy = Y0 + 0.004 + headH / 2;
    const top = hy + 0.07;
    const housing = r.body({
      name: 'housing', at: [HEAD + 0.17, (Y0 + top) / 2, Z], fixed: true, color: '#7d8590',
      parts: [part.box([0.14, top - Y0, 0.22]), part.cylinder(0.045, 0.02, { at: [-0.075, hy - (Y0 + top) / 2, 0], rot: [0, 0, 90], visualOnly: true })],
    });
    const ram = r.body({
      name: 'ram', at: [HEAD + 0.03, hy, Z], mass: 6, role: 'worked', friction: 0.3,
      parts: [
        part.box([0.06, headH, WW - 0.02]),
        part.cylinder(0.03, 0.47, { at: [0.265, 0, 0], rot: [0, 0, 90] }),
        part.box([0.08, 0.1, 0.16], { at: [0.54, 0, 0] }),
      ],
    });
    r.slide(housing, ram, {
      at: [HEAD + 0.03, hy, Z], axis: [-1, 0, 0], stops: Array.from({ length: CLICKS + 1 }, (_, i) => i * STEP),
      stiffness: 150000, damping: 40000, maxForce: 700,
      handle: { name: 'ram', at: [0.54, 0.05, 0], normal: [0, 1, 0] },
    });

    // The machine bed: cast iron, its lower front and back edges chamfered, a machined top.
    const [bl, bh, bw] = BED;
    const pts: Vec3[] = [];
    for (const z of [-bw / 2, bw / 2]) {
      for (const [x, y] of [[-bl / 2 + C_BACK, 0], [bl / 2 - C, 0], [bl / 2, C * T], [bl / 2, bh], [-bl / 2, bh], [-bl / 2, C_BACK * T]]) pts.push([x, y - bh / 2, z]);
    }
    const bed = r.body({
      name: 'machine bed', at: [BX, Y0 + bh / 2 + 0.001, Z], mass: 40, friction: MU.bed, linearDamping: 0.5, angularDamping: 1,
      color: '#5d6470',
      parts: [
        part.hull(pts),
        part.box([bl - 0.04, 0.006, bw - 0.04], { at: [0, bh / 2 + 0.003, 0], color: '#a9b0ba', visualOnly: true }),
        ...[-0.25, 0, 0.25].map((z) => part.box([bl - 0.06, 0.004, 0.03], { at: [0, bh / 2 + 0.007, z], color: '#3d434c', visualOnly: true })),
      ],
    });

    // The bench and the four wedges, thick end to the right as the slot takes one, each as heavy as it is big.
    r.body({
      at: BENCH, fixed: true,
      parts: [
        part.box([2.1, 0.05, 0.55], { at: [0, -0.025, 0] }),
        ...[-1, 1].flatMap((x) => [-0.22, 0.22].map((z) => part.box([0.05, BENCH[1] - 0.05, 0.05], { at: [x, -(BENCH[1] + 0.05) / 2, z] }))),
      ],
    });
    const wedges: BodyRef[] = [];
    const yaw = 180;
    for (const { name, length, width, benchX } of WEDGES) {
      const h = length * T;
      wedges.push(r.body({
        name, at: [benchX, BENCH[1] + H / 2 + 0.001, BENCH[2]], rot: [0, yaw, 0], mass: 16 * (length / L) ** 2 * (width / WW), friction: MU.wedge, carry: true,
        seatsOnly: true, color: 2, parts: [part.wedge([length, h, width], { at: [L / 2 - length / 2, h / 2 - H / 2, 0] })],
      }));
    }
    // A wedge goes down only into a seat, so it lies square: one turned askew in the gap would reach further along it.
    // The bench has a place for each, where it starts, and a wedge lies there either way round.
    wedges.forEach((wedge, i) => r.seat({
      name: `bench place ${i + 1}`, at: r.find(wedge).at, rot: [0, yaw, 0], radius: 0.15, accepts: wedges, holding: wedge, orient: { spin: [0, 1, 0] },
    }));

    // Seats: the ram's slot and the gap against the stop, each thin end toward the bed, and on top of each wedge.
    // The upper lies on the lower's slope, a steeper ramp, set up the slope just clear of the front chamfer when the
    // lower is in the slot; on the far wedge, further under the longer back chamfer, it would run into the bed. Each
    // wedge's thin end is the same distance from its origin, so these places suit any of them.
    const y = Y0 + H / 2 + 0.001;
    r.seat({ name: 'slot', at: [TIP + L / 2, y, Z], rot: [0, 180, 0], radius: 0.2, accepts: wedges });
    r.seat({ name: 'gap', at: [BACK_TIP - L / 2, y, Z], rot: [0, 0, 0], radius: 0.2, accepts: wedges });
    const a = trig.atan(T);
    const up = (C - DX + 0.005) / trig.cos(a); // along the slope, from the lower wedge's thin end
    const [hx, hh] = [L / 2, H / 2];
    // In the lower wedge's frame (thick end at -x): the upper one turned down the slope, its thin end `up` from the lower's.
    const local: Vec3 = [
      hx - hx * trig.cos(a) + hh * trig.sin(a) - up * trig.cos(a),
      -hh + hx * trig.sin(a) + hh * trig.cos(a) + up * trig.sin(a) + 0.001,
      0,
    ];
    // A wedge takes another on top only if that one stays: its centre of mass, along the plate, at least a centimetre
    // short of the lower one's thick end. Any longer wedge set on the short one would tip back off it.
    const centreFromThinEnd = ({ upperLength }: { upperLength: number }) =>
      up * trig.cos(a) + upperLength * ((2 / 3) * trig.cos(a) - (T / 3) * trig.sin(a));
    wedges.forEach((w, i) => {
      const at = r.find(w).at;
      const off = rotate(quatFromEuler([0, yaw, 0]), local);
      const stays = wedges.filter((upper, upperIndex) =>
        upper !== w && centreFromThinEnd({ upperLength: WEDGES[upperIndex].length }) <= WEDGES[i].length - 0.01);
      if (!stays.length) return;
      r.seat({
        name: `on ${WEDGES[i].name}`, body: w, at: [at[0] + off[0], at[1] + off[1], at[2] + off[2]], rot: [0, yaw, -(a * 180) / Math.PI],
        radius: 0.14, accepts: stays,
      });
    });

    r.goal(r.outline(bed, { at: [BX - BACKWARD, Y0 + bh / 2 + LIFT, Z], horizontal: 0.03, vertical: 0.008, angle: 2 }));
  },
});
