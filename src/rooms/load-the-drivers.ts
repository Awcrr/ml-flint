//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cart and crate: a little locomotive must shove a heavy crate down its track, and a driven wheel grips only
// as hard as the weight on it.
//
// The cart stands on three feet, one under each of its three trays: one at the back, under a narrow tail, and one at
// each front corner, under two trays side by side. One foot is a rubber-tyred drive wheel, turned by the crank on its
// axle; the other two are steel skids that slide on the steel bed, each with an iron casting low on its runner. Its
// buffers stand at a crate on wooden runners that takes about 90 N to shove. The cart's weight sits in the castings,
// over the skids, so the bare drive wheel bears only 15 N and grips about 16 N (the tyre's friction on the bed is
// 1.1), less than the skids drag (a tenth of the 200 N on them): the tyre spins in place, crank and all, and the cart
// does not even move itself. The iron weight, 18 kg, starts on a stool beside the track. Set in the tray over the
// drive wheel, it presses the tyre down to about 190 N, so it grips about 210 N, more than the crank can give
// (21 N·m, 140 N at the tyre), which is more than the crate and the skids take (about 110 N): the cart walks the
// crate to the buffer stop, 5.9 cm a click. In a tray over a skid it does nothing: the cart stands on three points,
// so the weight rests wholly on that skid, the drive wheel still bears 15 N, and the skids only drag the more.
//
// The weight goes down only into a tray, square over its foot, or back on its stool, never loose: the trays and the
// stool's top are seats, rimmed so a nudge cannot push it out of one. Loose, it could be set down balanced for a moment
// on the cab's roof ridge, the ridge between the front trays or the top of the bulkhead across the front, where it
// would bear on more than one foot, half of it or more on the rear foot (the roof) or on each front foot (the ridge and
// the bulkhead); cranked before it slid off, it would move the crate a few centimetres a go, the goes adding up.
// So it bears on one foot or on none. The cab between the rear
// and front trays has walls all round and a steep roof, a steep ridge parts the two front trays, and in front of them
// the deck rises steeply to a bulkhead higher than the crate, closer behind the buffers than the weight is wide;
// nothing is set down on any of them.
//
// Variants: which foot is the drive wheel, and so which tray takes the weight. The trays, the weight and its
// stool, the crate and the bed are the same in all three; the crank is always on the drive wheel's axle, across the
// cart, its handle on the near side, and the castings are on the other two feet.
//   v0  drive wheel at the back         the weight goes in the rear tray
//   v1  drive wheel at the front left   it goes in the front left tray
//   v2  drive wheel at the front right  it goes in the front right tray
// Each answer is a tray over a skid in the other two variants, where the drive wheel bears its bare 15 N and the
// crate does not move at all, so no answer opens another and no tray opens two; with one weight, which goes nowhere
// but a tray or its stool, no more than one tray is loaded at a time. The weight starts on the same stool, off the
// cart, in all three, so where it starts tells nothing. A player tells the variants apart by finding the rubber
// tyre: the crank stands at the back in v0 and at the front in v1 and v2, and under the front the tyre is on the left
// or the right, with a skid and its casting on the other side. Or by trying: a click spins the tyre in place, and
// the weight in any tray but the right one leaves it spinning. The crank's clicks are small (22.5 degrees, 5.9 cm of
// track), so the crate wants 24 clicks, or five with Shift.
//
// Engine habits shape the build. A light wheel pressed down by a heavy load chatters on its contact, so the crank's
// motor turns an axle that touches nothing, and the tyre is a body of its own on the axle, held at one stop by a stiff
// hinge motor. At the engine's default settings that hinge slips round on its axle under a loaded tyre and the cart
// runs away, so the room has the engine work harder (pgsIterations 8), and the tyre holds within 2 mrad. The crank's
// motor is damped (600, where 200 would do for a drive wheel at the back): a drive wheel at the front is lightened by
// the crank's own torque and by the cart's pitch as it starts, and slips under a quicker crank. Each skid's runner
// bears on the bed at one point in the middle of its underside, so the statics are a three-legged stool's: a runner
// bearing along its length would take a share of a weight set over the drive wheel. The skids drag a little, so the
// bare cart cannot rock itself into the crate and ram it along: on polished skids, forty Shift-clicks back and forth
// would move the crate 27 cm in v0; on these nothing moves. The castings are welded on, so the cart is one rigid body,
// and each pair sits a few millimetres off the line between its skids, so the bare drive wheel bears 15 N in every
// variant. On three feet the cart rocks easily, so its guide legs reach to 3 mm above the floor and catch it within a
// degree, before it could tip and stay tipped. And bodies left resting pressed together on gripping floors creep, so
// the crate starts 1.5 cm clear of the buffers.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -0.5; // the track's centre line
const R = 0.15; // the drive wheel's radius
const BED = 0.02; // the steel bed the cart runs on: its top
const BED_W = 0.43; // its width between the kerbs
const KERB_H = 0.045;
const BED_FRICTION = 0.2; // so the skids (0) slide at 0.1 and the tyre grips at 1.1
const LEG_Z = 0.246; // the guide legs' middles: 1 mm outside the kerbs
const LEG_FOOT = 0.003; // the guide legs' feet, above the floor
const AXLE_Y = BED + R;
const DECK_Y = 0.36; // the deck's centre; its underside clears the wheel by 2 cm
const DECK_TOP = DECK_Y + 0.02;
const CX = -1.4; // the cart's centre at the start
const STEP = Math.PI / 8; // one click of the crank: 22.5 degrees, 5.9 cm of track if the wheel grips
const BUF_Y = 0.14; // the buffers' height: low, so a push lifts little weight off the front
const BUFFER = 0.45 + 0.05 + 0.06; // the buffers' faces, ahead of the cart's centre
const CRATE: Vec3 = [0.5, 0.42, 0.62];
const RUNNER = 0.08;
const GAP = 0.015; // between the buffers and the crate at the start, so the two never rest pressed together
const CRATE_X = CX + BUFFER + GAP + CRATE[0] / 2;
const TRAVEL = 1.4;
const STOOL: Vec3 = [0.35, 0.45, -1.2]; // the stool the weight starts on, beside the track on the far side: its top

// The cart's three feet, from its centre, one under each tray: one foot is the drive wheel, the other two skids.
type Corner = 'rear' | 'left' | 'right';
const CORNERS: Record<Corner, [number, number]> = { rear: [-0.25, 0], left: [0.3, -0.14], right: [0.3, 0.14] };
const TRAY = 0.17; // inside of a tray, square
const WALL = 0.02, WALL_H = 0.03;
const BULKHEAD = 0.3; // the top of the bulkhead across the cart's front, above the deck: 16 cm higher than the crate
// A skid's runner, 20 cm long, its underside drawn up from the ends and sides to a point in its middle, so it bears
// on the bed at one point: the cart stands on three points, and the load on each is a three-legged stool's.
const SHOE: Vec3[] = [[0, -0.015, 0]];
for (const x of [-0.1, 0.1]) for (const z of [-0.025, 0.025]) SHOE.push([x, 0.015, z], [x, -0.009, z]);

interface Variant {
  /** The foot that is the drive wheel. */
  drive: Corner;
  /**
   * How far the castings sit out past the line between their skids, away from the drive wheel (set so that the
   * bare cart bears on the drive wheel with 15 N: its frame and axle lean on it a little more or less by variant).
   */
  trim: number;
}
const VARIANTS: Variant[] = [
  { drive: 'rear', trim: -0.004 },
  { drive: 'left', trim: 0.007 },
  { drive: 'right', trim: 0.007 },
];

const FRAME_MASS = 3; // deck, trays, cab, bulkhead, buffer beam and skids: thin plates
const CASTING_MASS = 9; // each of the two castings on the skids
const AXLE_MASS = 0.5; // the axle and the tyre each
const GRIP = 2.0; // the tyre's: on the bed it grips at 1.1, the two's average
const IRON_DENSITY = 7870;
const WEIGHT_MASS = 18;
const WEIGHT_R = 0.075; // the iron weight, a squat round block
const WEIGHT_H = WEIGHT_MASS / (IRON_DENSITY * Math.PI * WEIGHT_R * WEIGHT_R);
const ROOF = '#6d6f8e';
const ROOF_T = 0.01;
const WOOD = '#b07a3e';
const IRON = '#5d5a66';
const STEEL = '#c9cdd4';
const RUBBER = '#433b3b';

/**
 * A tray wall along x or z, its top drawn to an edge, so nothing could stand balanced on it (the weight goes
 * only into a tray's seat anyway).
 */
function wall(cx: number, cz: number, len: number, alongZ: boolean): PartDef {
  const t = WALL / 2, l = len / 2, y0 = 0.02, y1 = 0.02 + WALL_H;
  const pts: Vec3[] = alongZ
    ? [[cx - t, y0, cz - l], [cx + t, y0, cz - l], [cx - t, y0, cz + l], [cx + t, y0, cz + l], [cx, y1, cz - l], [cx, y1, cz + l]]
    : [[cx - l, y0, cz - t], [cx - l, y0, cz + t], [cx + l, y0, cz - t], [cx + l, y0, cz + t], [cx - l, y1, cz], [cx + l, y1, cz]];
  return part.hull(pts);
}

/** Dark battens along a crate's edges. */
function crateFrame(): PartDef[] {
  const [hx, hy, hz] = CRATE.map((v) => v / 2 + 0.003);
  const b = 0.04, out: PartDef[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push(part.box([b, 2 * hy, b], { at: [sx * (hx - b / 2), 0, sz * (hz - b / 2)], color: WOOD, visualOnly: true }));
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) out.push(part.box([2 * hx, b, b], { at: [0, sy * (hy - b / 2), sz * (hz - b / 2)], color: WOOD, visualOnly: true }));
    for (const sx of [-1, 1]) out.push(part.box([b, b, 2 * hz], { at: [sx * (hx - b / 2), sy * (hy - b / 2), 0], color: WOOD, visualOnly: true }));
  }
  return out;
}

export default defineRoom<Variant>({
  id: 'load-the-drivers',
  number: 68,
  title: 'Cart and crate',
  group: 'Gears and cranks',
  abilities: [],
  goal: 'Push the crate onto its outline with the cart.',
  notes: 'The crank turns the cart\'s one rubber-tyred wheel; its other two feet are steel skids, which slide on the steel bed. The iron weight is heavy.',
  palette: 'sherbet',
  physics: { pgsIterations: 8 },
  size: [7, 3, 5.5],
  spawn: { at: [-1.5, 1.45], look: [-0.2, 0.4, -0.6] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'weight' },
    { put: 'weight', on: 'cart', offset: CORNERS[v.drive] },
    { click: 'crank', times: 26 },
  ],
  build(r, v) {
    const stopX = CRATE_X + TRAVEL + CRATE[0] / 2; // the buffer stop's pads
    const x0 = CX - 0.49, x1 = stopX;
    const len = x1 - x0, mid = (x0 + x1) / 2;

    // The track: one unbroken bed of steel, with a kerb along each edge that the cart's guide legs ride outside of, so
    // nothing snags on a seam.
    r.body({
      name: 'bed', at: [mid, 0, Z], fixed: true, friction: BED_FRICTION, color: STEEL,
      parts: [
        part.box([len, BED, BED_W], { at: [0, BED / 2, 0] }),
        ...[-1, 1].map((s) => part.box([len, KERB_H, 0.02], { at: [0, KERB_H / 2, s * (BED_W / 2 + 0.01)] })),
      ],
    });
    // A stop block behind the cart, and the buffer stop at the far end.
    r.box({ at: [x0 - 0.04, 0.11, Z], size: [0.08, 0.22, 0.6], fixed: true });
    r.body({
      at: [stopX + 0.07, 0, Z], fixed: true,
      parts: [
        part.box([0.1, 0.16, 0.9], { at: [0, 0.3, 0] }),
        ...[-1, 1].map((s) => part.box([0.12, 0.38, 0.1], { at: [0.01, 0.19, s * 0.45] })),
        ...[-1, 1].map((s) => part.cylinder(0.05, 0.02, { at: [-0.06, 0.3, s * 0.2], rot: [0, 0, 90], color: '#3f3a3a' })),
      ],
    });

    // The cart, in its own frame (origin at its centre, deck height). It is slick all over; the bed gives the skids
    // their little drag.
    const dy = (y: number) => y - DECK_Y;
    const [wx, wz] = CORNERS[v.drive];
    const skids = (Object.keys(CORNERS) as Corner[]).filter((c) => c !== v.drive);
    // Where the castings sit, and the skids' legs with them: out past the skids' line, away from the drive wheel.
    const [[ax, az], [bx, bz]] = skids.map((c) => CORNERS[c]);
    const nl = trig.hypot(bz - az, ax - bx), away = (wx - ax) * (bz - az) + (wz - az) * (ax - bx) > 0 ? -1 : 1;
    const [tx, tz] = [away * v.trim * (bz - az) / nl, away * v.trim * (ax - bx) / nl];
    const cab0 = CORNERS.rear[0] + TRAY / 2 + WALL + 0.01, cab1 = CORNERS.left[0] - TRAY / 2 - WALL - 0.01;
    const cabX = (cab0 + cab1) / 2, cabL = cab1 - cab0;
    const eave = 0.02 + 0.24, ridge = eave + 0.19;
    const eaveZ = 0.27, slope = trig.hypot(eaveZ, ridge - eave), pitch = trig.atan2(ridge - eave, eaveZ);
    const [rx] = CORNERS.rear, [fx] = CORNERS.left, fz = CORNERS.right[1];
    const tail = TRAY / 2 + WALL; // half the width of the narrow tail that carries the rear tray
    const frontLen = 0.45 - cab0;
    const parts: PartDef[] = [
      // The deck: a wide front under the cab and the two front trays, and a narrow tail no wider than the rear tray,
      // so nothing can be set down beside it. Solid top plates, drawn 4 cm thick.
      part.box([frontLen, 0.012, 0.5], { at: [cab0 + frontLen / 2, 0.014, 0] }),
      part.box([frontLen, 0.028, 0.5], { at: [cab0 + frontLen / 2, -0.006, 0], visualOnly: true }),
      part.box([cab0 - (rx - tail), 0.012, 2 * tail], { at: [(cab0 + rx - tail) / 2, 0.014, 0] }),
      part.box([cab0 - (rx - tail), 0.028, 2 * tail], { at: [(cab0 + rx - tail) / 2, -0.006, 0], visualOnly: true }),
      // The rear tray.
      ...[-1, 1].map((s) => wall(rx + s * (TRAY + WALL) / 2, 0, TRAY + 2 * WALL, true)),
      ...[-1, 1].map((s) => wall(rx, s * (TRAY + WALL) / 2, TRAY, false)),
      // The two front trays, side by side, with a steep ridge between them that sheds into one or the other.
      wall(fx - (TRAY + WALL) / 2, 0, 2 * (fz + TRAY / 2 + WALL), true),
      ...[-1, 1].map((s) => wall(fx, s * (fz + (TRAY + WALL) / 2), TRAY, false)),
      // In front of the front trays the deck rises steeply to the bulkhead, so a weight set down there slides back.
      part.hull([
        [fx + TRAY / 2, 0.02, -0.25], [fx + TRAY / 2, 0.02, 0.25], [0.45, 0.02, -0.25], [0.45, 0.02, 0.25],
        [0.45, 0.16, -0.25], [0.45, 0.16, 0.25],
      ]),
      part.hull([
        [fx - TRAY / 2, 0.02, -(fz - TRAY / 2)], [fx + TRAY / 2, 0.02, -(fz - TRAY / 2)],
        [fx - TRAY / 2, 0.02, fz - TRAY / 2], [fx + TRAY / 2, 0.02, fz - TRAY / 2],
        [fx - TRAY / 2, 0.12, 0], [fx + TRAY / 2, 0.12, 0],
      ]),
      // The cab: thin walls all round under a steep roof that sheds anything set on it, so nothing goes in.
      ...[-1, 1].map((s) => part.box([cabL, 0.24, 0.01], { at: [cabX, 0.02 + 0.12, s * 0.245] })),
      ...[-1, 1].map((s) => part.box([0.01, 0.24, 0.48], { at: [cabX + s * (cabL / 2 - 0.005), 0.02 + 0.12, 0] })),
      ...[-1, 1].map((s) => part.box([cabL + 0.04, ROOF_T, slope], {
        at: [cabX, (eave + ridge) / 2 - (ROOF_T / 2 + 0.001) * trig.cos(pitch), s * (eaveZ / 2 - (ROOF_T / 2 + 0.001) * trig.sin(pitch))],
        rot: [s * pitch * 180 / Math.PI, 0, 0], color: ROOF,
      })),
      part.hull([
        [cabX - cabL / 2 - 0.02, eave, -eaveZ], [cabX + cabL / 2 + 0.02, eave, -eaveZ],
        [cabX - cabL / 2 - 0.02, eave, eaveZ], [cabX + cabL / 2 + 0.02, eave, eaveZ],
        [cabX - cabL / 2 - 0.02, ridge, 0], [cabX + cabL / 2 + 0.02, ridge, 0],
      ], { color: ROOF, visualOnly: true }),
      part.box([cabL + 0.06, 0.025, 0.035], { at: [cabX, ridge, 0], color: '#4f5170', visualOnly: true }),
      ...[-1, 1].map((s) => part.box([cabL - 0.1, 0.1, 0.012], { at: [cabX, 0.02 + 0.15, s * 0.251], color: '#fff6e8', visualOnly: true })),
      ...[-1, 1].map((s) => part.box([0.012, 0.1, 0.3], { at: [cabX + s * (cabL / 2 + 0.001), 0.02 + 0.15, 0], color: '#fff6e8', visualOnly: true })),
      // Guide legs at the front and behind the cab, outside the kerbs, to keep the cart straight. They reach to within
      // a few millimetres of the floor, so a cart rocked on its three feet comes down on one before it could tip.
      ...[-1, 1].map((s) => part.box([0.04, 0.1 - LEG_FOOT, 0.02], { at: [0.475, dy((0.1 + LEG_FOOT) / 2), s * LEG_Z] })),
      ...[-1, 1].map((s) => part.box([0.04, DECK_Y - 0.02 - LEG_FOOT, 0.02], { at: [cab0 + 0.02, dy((DECK_Y - 0.02 + LEG_FOOT) / 2), s * LEG_Z] })),
      // A bulkhead across the front, higher than the crate and close behind the buffers' faces, so nothing can be set
      // down between the cart and the crate: the gap is narrower than the weight.
      part.box([0.02, BULKHEAD - 0.06, 0.5], { at: [0.46, (BULKHEAD - 0.04 + 0.02) / 2, 0] }),
      part.hull([[0.45, BULKHEAD - 0.04, -0.25], [0.47, BULKHEAD - 0.04, -0.25], [0.45, BULKHEAD - 0.04, 0.25], [0.47, BULKHEAD - 0.04, 0.25], [0.46, BULKHEAD, -0.25], [0.46, BULKHEAD, 0.25]]),
      // The buffer beam and its buffers.
      part.box([0.02, 0.24, 0.5], { at: [0.485, dy(0.1 + 0.12), 0] }),
      part.box([0.03, 0.24, 0.5], { at: [0.46, dy(0.1 + 0.12), 0], visualOnly: true }),
      ...[-1, 1].map((s) => part.cylinder(0.035, 0.06, { at: [0.53, dy(BUF_Y), s * 0.15], rot: [0, 0, 90], color: '#3f3a3a' })),
      // The drive wheel's hangers (drawn only: the hinge holds the axle).
      ...[-1, 1].map((s) => part.box([0.06, DECK_Y - 0.02 - AXLE_Y, 0.02], { at: [wx, dy((DECK_Y - 0.02 + AXLE_Y) / 2), wz + s * 0.1], visualOnly: true })),
      // The skids: a steel runner on the bed, bearing at one point, on two legs fore and aft of where an axle would pass.
      ...skids.flatMap((c) => {
        const [sx, sz] = CORNERS[c];
        return [
          part.hull(SHOE.map(([x, y, z]) => [sx + x, dy(BED + 0.015) + y, sz + z] as Vec3), { color: STEEL }),
          ...[-1, 1].map((s) => part.box([0.025, DECK_Y - 0.02 - (BED + 0.03), 0.035], { at: [sx + tx + s * 0.07, dy((DECK_Y - 0.02 + BED + 0.03) / 2), sz + tz], color: STEEL })),
        ];
      }),
    ];
    const cart = r.body({ name: 'cart', at: [CX, DECK_Y, Z], mass: FRAME_MASS, friction: 0, role: 'cargo', color: 3, parts });

    // An iron casting on each skid's runner, low between its legs (under where an axle would pass), as big as it is
    // heavy. Welded on, so the cart is one body.
    for (const c of skids) {
      const [sx, sz] = CORNERS[c];
      const w = 0.11, h = 0.085, d = CASTING_MASS / (IRON_DENSITY * w * h);
      const casting = r.body({
        name: `casting ${c}`, at: [CX + sx + tx, BED + 0.03 + h / 2, Z + sz + tz], mass: CASTING_MASS, friction: 0, color: IRON,
        parts: [part.box([w, h, d])],
      });
      r.weld(cart, casting);
    }

    // The drive axle runs across the cart through the hangers, with a crank disc outside each side, so its weight
    // sits square. The tyre is a body of its own, held on the axle at one stop: the crank's motor turns a shaft that
    // touches nothing, and the tyre alone meets the bed.
    const axle = r.body({
      name: 'axle', at: [CX + wx, AXLE_Y, Z], mass: AXLE_MASS, role: 'worked',
      parts: [
        part.cylinder(0.025, 0.6, { rot: [90, 0, 0] }),
        ...[-1, 1].map((s) => part.cylinder(0.1, 0.03, { at: [0, 0, s * 0.285], rot: [90, 0, 0] })),
      ],
    });
    // The crank's strength, 21 N·m, is 140 N at the tyre: well past the 110 N the crate and the skids take. Stiff, and
    // damped so a click takes the cart along smoothly (see the header): held at a stop under the loaded cart, it lets
    // the cart creep under a millimetre in 30 s.
    r.hinge(cart, axle, {
      at: [CX + wx, AXLE_Y, Z], axis: [0, 0, -1],
      stops: Array.from({ length: 481 }, (_, i) => (i - 80) * STEP), start: 80,
      stiffness: 3000, damping: 600, maxForce: 21,
      handle: { name: 'crank', at: [0, 0, 0.3], normal: [0, 0, 1] },
    });
    const wheel = r.body({
      name: 'wheel', at: [CX + wx, AXLE_Y, Z + wz], mass: AXLE_MASS, friction: GRIP, color: RUBBER,
      parts: [
        part.cylinder(R, 0.12, { rot: [90, 0, 0] }),
        part.cylinder(0.075, 0.124, { rot: [90, 0, 0], color: STEEL, visualOnly: true }),
        // Spokes and a chalk mark, so the tyre is plainly seen to turn.
        ...[0, 60, 120].map((a) => part.box([0.15, 0.022, 0.128], { rot: [0, 0, a], color: '#8f939b', visualOnly: true })),
        ...[-1, 1].map((s) => part.box([0.035, 0.03, 0.004], { at: [0, -0.118, s * 0.061], color: '#fff3c4', visualOnly: true })),
      ],
    });
    // Held, not welded: a weld would make the axle and tyre one light body, which chatters under the cart.
    r.hinge(axle, wheel, { at: [CX + wx, AXLE_Y, Z + wz], axis: [0, 0, -1], stops: [0], start: 0, stiffness: 3000, damping: 200, maxForce: 200, handle: false });

    // The crate on its runners, straddling the track. With the floor's 0.7, it takes about 90 N to shove.
    const crate = r.body({
      name: 'crate', at: [CRATE_X, RUNNER + CRATE[1] / 2, Z], mass: 14, friction: 0.6, color: 2,
      parts: [
        part.box(CRATE),
        ...[-1, 1].map((s) => part.box([CRATE[0], RUNNER, 0.07], { at: [0, -CRATE[1] / 2 - RUNNER / 2, s * 0.28], color: WOOD })),
        ...crateFrame(),
      ],
    });

    // The iron weight, a squat round block, on a stool beside the track, the same in every variant. It goes down only
    // into one of the trays or back on the stool, never loose (see the header). The stool's top and the trays have
    // rims, so a nudge cannot push it out of any of them.
    const top = 0.19; // the stool top's inside, square
    r.body({
      name: 'stool', at: [STOOL[0], 0, STOOL[2]], fixed: true, color: WOOD,
      parts: [
        part.box([top + 0.04, 0.04, top + 0.04], { at: [0, STOOL[1] - 0.02, 0] }),
        ...[-1, 1].map((s) => part.box([top + 0.04, 0.025, 0.02], { at: [0, STOOL[1] + 0.0125, s * (top + 0.02) / 2] })),
        ...[-1, 1].map((s) => part.box([0.02, 0.025, top], { at: [s * (top + 0.02) / 2, STOOL[1] + 0.0125, 0] })),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.04, STOOL[1] - 0.04, 0.04], { at: [sx * 0.09, (STOOL[1] - 0.04) / 2, sz * 0.09] })),
      ],
    });
    const weightAt: Vec3 = [STOOL[0], STOOL[1] + WEIGHT_H / 2 + 0.002, STOOL[2]];
    const weight = r.body({
      name: 'weight', at: weightAt, mass: WEIGHT_MASS, carry: true, seatsOnly: true, friction: 1.0, color: IRON,
      parts: [part.cylinder(WEIGHT_R, WEIGHT_H)],
    });
    r.seat({ name: 'stool top', at: weightAt, accepts: [weight], holding: weight });
    // A seat in each tray, square over its foot.
    for (const c of Object.keys(CORNERS) as Corner[]) {
      const [x, z] = CORNERS[c];
      r.seat({ name: `${c} tray`, body: cart, at: [CX + x, DECK_TOP + WEIGHT_H / 2 + 0.002, Z + z], accepts: [weight] });
    }

    r.goal(r.outline(crate, { at: [CRATE_X + TRAVEL, RUNNER + CRATE[1] / 2, Z] }));
  },
});
