//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gear string: four gears in a row, each turning the next, each lifting a gate. One gate is bolted fast.
//
// Four equal gears sit on shafts in a line across a board, each meshing its neighbours, and the crank turns
// the first. Behind each gear a pinion lifts a small gate in a frame below by a rack up the gate's side. The
// rack meets the pinion on the side that rises, so where it is shows which way the gear must turn to lift the
// gate. The second gate is bolted to its frame: its gear cannot turn, so neither can the first, and the crank
// stalls on its first click. The second gear lifts off its square peg. Without it the crank turns the first gear
// alone and the third and fourth gates stand idle, so the gap has to be bridged from the first gear to the third.
// Above the gap are three empty axles: a high one, where a large gear meshes both, and two lower ones, where
// two small gears make a chain. The spare gears lie flat on a table and go on the axles only stood up to face the
// board. Each mesh turns the next gear the other way. One large gear turns the third gear the way the first turns,
// as the second gear did; two small ones turn it the other way. The third gate's rack shows which is wanted: on the
// same side of its pinion as the first gate's, the third gear has to turn as the first does, and only the large gear
// will do; on the other side, against it, and only the two small ones. The fourth gear turns against the third and
// its rack is always on the other side, so the far gates rise together. The wrong bridge runs them down as the first
// gate rises.
//
// Every train gear carries a weight on its face, hanging at the bottom with its gate a hand's breadth up its
// frame. A gear that nothing drives swings back to hang its weight and its gate goes back down to that, so a
// gate cannot be left raised while its gear is out of the chain. Once the bridge is in, the far gates move with
// the first, stop for stop. The three outlines are level, at the top of the first gate's frame, where the crank's
// travel ends. A far gate's frame runs from a hand's breadth under where it hangs to the crank's whole travel over
// it, so far gates that hang as high as the first gate have frames running on two stops past their outlines, and
// can overshoot. The far gates reach their outlines as the first gate reaches its only if it stood level with them
// when the bridge went in: set in a stop lower, they end a stop (3.5 cm) over; a stop higher, a stop under; the
// outlines allow 1.5 cm. So look before setting the bridge in, or if they miss, lift it out (they swing back
// down), crank the first gate level with them, and set it in again.
//
// Variants: which way the far racks run, and how high the far gates hang. The first gate always starts a hand's
// breadth up its frame and the far gates always hang a hand's breadth above their sills, but the far frames
// stand at different heights. The answer is a bridge and the stop of the crank it goes in at:
//   v0: the third gate's rack on the right of its pinion, as the first gate's is; the far gates hang level with
//       the first gate. The large gear, set in at once, then four clicks up.
//   v1: the third gate's rack on the left, against the first gate's; the far gates hang two stops lower, as low
//       as the first gate goes. Two clicks down, then the two small gears, then six clicks up.
//   v2: the racks as in v0; the far gates hang two stops lower, as in v1. Two clicks down, then the large gear,
//       then six clicks up.
// No variant's answer opens another. The wrong bridge for the racks leaves the far gates 4 to 8 stops under
// their outlines whenever the first gate is in its own, so v1's answer opens neither of the others, nor theirs
// v1. The right bridge set in at another variant's stop ends the far gates two stops (7 cm) over or under: v0's
// answer leaves v2's under, v2's leaves v0's over. Of the fourteen ways (either bridge, set in at any of the
// seven stops, then cranked to the top) each variant opens to its own alone, the gates ending within 5 mm of
// their outlines; the nearest misses, a stop off, end 3.0 to 4.0 cm out. The goal, the notes and the parts are
// the same in all three.
// A player tells them apart by looking: which side of its pinion the third gate's rack is on, against the first
// gate's, and how high the far gates hang against the first gate. Or by trying, cheaply and undoably: with a
// bridge in, one click shows whether the far gates go with the first gate or against it, and cranking on shows
// whether they arrive over or under their outlines; lifting the bridge out lets them back down.
//
// The first and second gears carry solid teeth, so the bolted gate stalls the crank through them; every other
// gear is drawn meshing and turned by its neighbour. A gate follows its pinion and stops at the ends of its
// frame, and a far gear stops with its gate, as a rack and pinion would. The third and fourth shafts are left
// unbalanced on purpose: that weight is what returns them, in about a second. A gear set in meshes with its
// neighbours where they stand, so a bridge set in while they swing back catches them part way. Timed, that can
// set the right bridge in level; it cannot make the wrong one serve. The wrong bridge keeps the far gears' turn
// plus the crank's stop (in stops) fixed, and for the gates to meet their outlines that sum has to be 12 less the
// stop the far gates hang at: 10 in v0, 12 in v1 and v2. Winding the far gears up with it as the first gate goes
// down, lifting it out, bursting the crank up and setting it in again as they swing back raises the sum: once,
// to 8.0 at most; pumped so five times over, to 9.7. That is why no variant hangs the far gates higher than the
// first gate (there 8 would do, and one catch a fifth of a second after a burst reaches it), and why a far gear
// stops with its gate (left free, two pumps wind one near the top of its swing, where it dwells long enough to
// be caught).

import { defineRoom, part, type BodyRef, type JointRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const ZB = -2.44; // the board's front face
const ZT = -2.39; // the gates' plane
const ZR = -2.345; // the racks' and pinions' plane
const ZG = -2.29; // the gears' plane
const AXLE_END = ZG - 0.016; // the empty axles end just behind it
const Y0 = 1.36; // the shaft line
const R = 0.15, N = 18; // the four train gears
const RL = 0.25, NL = 30; // the large gear (same tooth size)
const RS = 0.1, NS = 12; // the small gears
const MESH = 0.965; // centre distance, as a fraction of the two radii, at which the drawn teeth interleave
const P = MESH * 2 * R; // shaft spacing
const X = [0, 1, 2, 3].map((k) => -0.72 + k * P);
const HL = Math.sqrt((MESH * (RL + R)) ** 2 - P ** 2); // the high axle stands this far over the second shaft
const DS = MESH * RS; // the low axles stand this far either side of it...
const HS = Math.sqrt((MESH * (RS + R)) ** 2 - (P - DS) ** 2); // ...and this far up
const CLICK = 20; // degrees per crank stop: one tooth, so the teeth always come to rest in step
const PINION = 0.1; // pinion radius: the rack rises this far per radian
const LIFT = (CLICK * Math.PI / 180) * PINION; // per stop, 3.5 cm
const DOWN = 2, UP = 4; // stops from the first gate's start down to the bottom of its frame, and up to the top
const GATE: Vec3 = [0.2, 0.15, 0.025];
const GATE_TOP = Y0 - R - 0.03; // a gate's top edge at its highest, just under its gear
// The outlines' top edges, and the first gate's raised: two stops lower, so a far gate hung two stops over the first
// gate's sill can still rise the crank's whole travel.
const OUT_TOP = GATE_TOP - 2 * LIFT;
const GY = OUT_TOP - GATE[1] / 2 - UP * LIFT; // the first gate's centre at the start
const BOTTOM = GY - GATE[1] / 2 - DOWN * LIFT; // its frame's sill
const IRON = '#4b4858', BOLT = '#8d8a99', GATE_COLOUR = 3;

/** A version of the room: which way the far racks run, and where the far gates hang. */
interface Variant {
  /** Which way the third shaft turns as its gate rises, +1 as the first does; the fourth turns the other way. */
  far: 1 | -1;
  /** Where the far gates hang while their gears hang their weights: stops over the first gate's sill. */
  rest: number;
}
const VARIANTS: Variant[] = [
  { far: 1, rest: 2 }, // level with the first gate: the large gear, set in at once
  { far: -1, rest: 0 }, // two stops lower, the far racks reversed: the small gears, set in with the first gate down
  { far: 1, rest: 0 }, // two stops lower: the large gear, set in with the first gate down
];
/**
 * Which way each shaft turns as its gate rises: +1 anticlockwise from the front. The rack meets the pinion on the
 * side that rises.
 */
const sides = ({ far }: Variant) => [1, -1, far, -far];
/** A far gate's centre where it hangs. */
const farY = ({ rest }: Variant) => GY + (rest - DOWN) * LIFT;

const rad = (d: number) => (d * Math.PI) / 180;
const flat = { rot: [90, 0, 0] as Vec3 };

/** A gear drawn in the board's plane (axis along z), teeth turned by `phase` degrees. */
const drawnGear = (radius: number, teeth: number, phase: number, o: { at?: Vec3; height?: number; color?: number | string } = {}): PartDef =>
  part.gear(radius, o.height ?? 0.03, teeth, { at: o.at, rot: [90, phase, 0], visualOnly: true, color: o.color });

/** Solid teeth matching a train gear's drawn ones, narrower, so two of them mesh with play and jam when one is held. */
const solidTeeth = (phase: number): PartDef[] =>
  Array.from({ length: N }, (_, i) => {
    const a = phase - (360 / N) * i;
    return part.box([0.026, 0.018, 0.024], { at: [0.137 * trig.cos(rad(a)), 0.137 * trig.sin(rad(a)), 0], rot: [0, 0, a] });
  });

/** The weight on a train gear's face: a segment of the disc below a chord, hanging at the bottom. */
const weight = (visualOnly = false): PartDef => {
  const pts: Vec3[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = rad(225 + (90 * i) / 8);
    for (const z of [0.015, 0.027]) pts.push([0.13 * trig.cos(a), 0.13 * trig.sin(a), z]);
  }
  return part.hull(pts, { color: IRON, visualOnly });
};

/**
 * A rack for a gate: a bar on the pinion's side, from the gate's top up past the pinion, with a bracket out to it
 * from the gate's face, inside the frame's post.
 */
const rack = (s: number, gateY: number): PartDef[] => {
  const x = s * (PINION + 0.011), y0 = GATE[1] / 2, y1 = Y0 + 0.11 - gateY, dz = ZR - ZT;
  const parts = [
    part.box([0.016, y1 - y0, 0.014], { at: [x, (y0 + y1) / 2, dz], color: IRON, visualOnly: true }),
    part.box([0.018, 0.03, dz], { at: [s * (GATE[0] / 2 - 0.003), y0 + 0.012, dz / 2], color: IRON, visualOnly: true }),
  ];
  for (let y = y0 + 0.03; y < y1 - 0.01; y += 0.0262) {
    parts.push(part.box([0.012, 0.012, 0.012], { at: [x - s * 0.013, y, dz], color: IRON, visualOnly: true }));
  }
  return parts;
};

export default defineRoom<Variant>({
  id: 'gear-string',
  number: 42,
  title: 'Gear string',
  group: 'Gears and cranks',
  abilities: ['quantitative-reasoning'],
  goal: 'Raise the first, third and fourth gates into their outlines.',
  notes: 'The crank turns the first gear. Each gear lifts the gate below it by a rack, and a weight on its face swings it back when nothing drives it. The second gear and the three spare gears lift off; a gear set on an axle meshes with the gears it touches.',
  palette: 'twilight',
  size: [6.4, 3, 5],
  spawn: { at: [0.3, -0.75], look: [0.2, 1.15, -2.4] },
  variants: VARIANTS,
  solution: (v) => [
    // The second gear off its peg; the first gate brought level with the far gates; the bridge set in; the crank on
    // to the top.
    { take: 'second gear' },
    { put: 'second gear', at: [-0.2, 0, -1.6] },
    ...(v.rest !== DOWN ? [{ click: 'crank', times: v.rest - DOWN }] : []),
    // The spare gears stood up off the table to face the board.
    ...(v.far === 1
      ? [{ take: 'large gear' }, { put: 'large gear', at: [X[1], Y0 + HL, ZG] as Vec3, rot: [0, 0, 0] as Vec3 }]
      : [
        { take: 'small gear' }, { put: 'small gear', at: [X[1] - DS, Y0 + HS, ZG] as Vec3, rot: [0, 0, 0] as Vec3 },
        { take: 'other small gear' }, { put: 'other small gear', at: [X[1] + DS, Y0 + HS, ZG] as Vec3, rot: [0, 0, 0] as Vec3 },
      ]),
    { click: 'crank', times: DOWN + UP - v.rest },
  ],
  build(r, v) {
    const SIDE = sides(v);
    // The board, with the second shaft's square peg and pinion, the three empty axles and the gates' frames.
    const bx0 = -1.0, bx1 = 0.42, by0 = 0.6, by1 = 1.97;
    const boardParts: PartDef[] = [
      part.box([bx1 - bx0, by1 - by0, 0.06], { at: [(bx0 + bx1) / 2, (by0 + by1) / 2, ZB - 0.03] }),
      // The second shaft: a square peg the second gear's bore fits, a collar behind the gear, a cap in front.
      part.box([0.04, 0.04, ZG + 0.022 - ZB], { at: [X[1], Y0, (ZB + ZG + 0.022) / 2], color: IRON }),
      part.box([0.056, 0.056, 0.008], { at: [X[1], Y0, ZG + 0.026], color: IRON }),
      part.cylinder(0.032, 0.02, { at: [X[1], Y0, ZG - 0.025], ...flat, color: IRON }),
      drawnGear(PINION, 12, 0, { at: [X[1], Y0, ZR], height: 0.02 }),
      // The axles: a stout one high over the second shaft, two slender ones lower down. They stop just short
      // of the gears' plane, so a gear on one passes in front of the others; a gear's hub reaches back to its axle.
      ...([[0, HL, 0.03], [-DS, HS, 0.02], [DS, HS, 0.02]] as const).flatMap(([dx, dy, rr]) => [
        part.cylinder(rr, AXLE_END - ZB, { at: [X[1] + dx, Y0 + dy, (ZB + AXLE_END) / 2], ...flat, color: IRON }),
        part.cylinder(rr + 0.012, 0.01, { at: [X[1] + dx, Y0 + dy, AXLE_END - 0.005], ...flat, color: IRON, visualOnly: true }),
      ]),
    ];
    X.forEach((x, k) => {
      // A boss where each shaft leaves the board, and the gate's frame: two posts and a sill. The first two frames
      // run from a hand's breadth under the first gate to the outlines' height. A far one runs from a hand's breadth
      // under where its gate hangs to the crank's whole travel over it, so far gates hung as high as the first gate
      // have frames running on past their outlines, and can overshoot.
      boardParts.push(part.cylinder(0.04, 0.012, { at: [x, Y0, ZB + 0.006], ...flat, visualOnly: true }));
      const sill = k < 2 ? BOTTOM : BOTTOM + (v.rest - DOWN) * LIFT, frameTop = k < 2 ? OUT_TOP : OUT_TOP + v.rest * LIFT;
      const postTop = frameTop + 0.02, postH = postTop - (sill - 0.02);
      for (const s of [-1, 1]) boardParts.push(part.box([0.025, postH, 0.04], { at: [x + s * (GATE[0] / 2 + 0.0205), postTop - postH / 2, ZT] }));
      boardParts.push(part.box([GATE[0] + 0.066, 0.02, 0.04], { at: [x, sill - 0.01, ZT] }));
    });
    const board = r.body({ name: 'board', at: [0, 0, 0], fixed: true, parts: boardParts });

    // The second gate, bolted through both posts of its frame, the head and nut thin enough to stand against those
    // posts clear of the next frames'.
    const boltEnd = GATE[0] / 2 + 0.041;
    r.body({
      name: 'second gate', at: [X[1], GY, ZT], fixed: true, color: GATE_COLOUR,
      parts: [
        part.box(GATE),
        part.box([GATE[0], 0.018, GATE[2] + 0.004], { at: [0, 0.035, 0], color: '#ffffff', visualOnly: true }),
        part.cylinder(0.022, 2 * boltEnd + 0.008, { at: [0, 0, 0.02], rot: [0, 0, 90], color: BOLT }),
        part.cylinder(0.04, 0.016, { at: [-boltEnd, 0, 0.02], rot: [0, 0, 90], color: BOLT }),
        part.box([0.016, 0.06, 0.06], { at: [boltEnd, 0, 0.02], color: BOLT }),
        ...[-1, 1].map((s) => part.box([0.03, 0.09, 0.012], { at: [s * (GATE[0] / 2 + 0.02), 0, 0.03], color: IRON })),
        ...rack(SIDE[1], GY),
      ],
    });

    // A table for the spare gears, by the board.
    r.body({
      name: 'table', at: [0.99, 0, -2.15], fixed: true,
      parts: [
        part.box([0.82, 0.04, 0.6], { at: [0, 0.9, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, 0.88, 0.05], { at: [sx * 0.36, 0.44, sz * 0.25] }))),
      ],
    });

    // The turning shafts: the gear with its weight in front, the pinion behind.
    // The third and fourth shafts' only solid part is the weight, so it sets their balance; the first shaft,
    // which the crank always holds, is balanced, its weight only drawn.
    const shaftParts = (k: number, phase: number): PartDef[] => [
      drawnGear(R, N, phase),
      part.cylinder(0.02, 0.04, { ...flat, visualOnly: k !== 0 }),
      weight(k === 0),
      part.cylinder(0.035, 0.02, { at: [0, 0, 0.02], ...flat, visualOnly: true }),
      part.cylinder(0.02, ZG - ZB - 0.01, { at: [0, 0, (ZB + 0.01 - ZG) / 2], ...flat, visualOnly: true }),
      drawnGear(PINION, 12, 0, { at: [0, 0, ZR - ZG], height: 0.02 }),
      ...(k === 0 ? solidTeeth(phase) : []),
    ];
    const hinges: JointRef[] = [];
    const first = r.body({ name: 'first gear', at: [X[0], Y0, ZG], mass: 1.0, role: 'worked', parts: shaftParts(0, 0) });
    hinges[0] = r.hinge(board, first, {
      at: [X[0], Y0, ZG], axis: [0, 0, 1],
      stops: Array.from({ length: DOWN + UP + 1 }, (_, i) => rad((i - DOWN) * CLICK)), start: DOWN,
      stiffness: 40, damping: 8, maxForce: 5,
      handle: { name: 'crank', at: [0, 0, 0.03], normal: [0, 0, 1], look: 'crank' },
    });
    // A far gear stops where its gate meets the top or the bottom of its frame, as a rack and pinion would.
    for (const k of [2, 3]) {
      const shaft = r.body({ name: k === 2 ? 'third gear' : 'fourth gear', at: [X[k], Y0, ZG], mass: 0.3, role: 'worked', parts: shaftParts(k, k === 3 ? 10 : 0) });
      const gearEnds = [-DOWN, DOWN + UP].map((stops) => SIDE[k] * rad(stops * CLICK)).sort((a, b) => a - b) as [number, number];
      hinges[k] = r.hinge(board, shaft, { at: [X[k], Y0, ZG], axis: [0, 0, 1], friction: 0.08, limits: gearEnds, stiffness: 2000, damping: 40, maxForce: 8 });
    }

    // The gates, each lifted by its rack: the gate follows its pinion, and stops at the top and bottom of its frame.
    const gates: Record<number, BodyRef> = {};
    for (const k of [0, 2, 3]) {
      const gateY = k === 0 ? GY : farY(v);
      const gate = r.body({
        name: `${['first', '', 'third', 'fourth'][k]} gate`, at: [X[k], gateY, ZT], mass: 0.6, color: GATE_COLOUR,
        parts: [
          part.box(GATE),
          part.box([GATE[0], 0.018, GATE[2] + 0.004], { at: [0, 0.035, 0], color: '#ffffff', visualOnly: true }),
          ...rack(SIDE[k], gateY),
        ],
      });
      const slide = r.slide(board, gate, {
        at: [X[k], gateY, ZT], axis: [0, 1, 0], limits: [-DOWN * LIFT, (k === 0 ? UP : DOWN + UP) * LIFT],
        stiffness: 3000, damping: 300, maxForce: 40,
      });
      r.couple(hinges[k], slide, SIDE[k] * PINION);
      gates[k] = gate;
    }

    // The second gear: loose, its square bore resting on the square peg. Put back, it is fixed there again.
    const hole = 0.0206, hub = 0.04, wall = hub - hole;
    const second = r.body({
      name: 'second gear', at: [X[1], Y0 - 0.0006, ZG], mass: 0.4, carry: true, role: 'loose',
      parts: [
        drawnGear(R, N, 10),
        weight(true),
        part.box([2 * hub, wall, 0.024], { at: [0, hole + wall / 2, 0] }),
        part.box([2 * hub, wall, 0.024], { at: [0, -hole - wall / 2, 0] }),
        part.box([wall, 2 * hole, 0.024], { at: [hole + wall / 2, 0, 0] }),
        part.box([wall, 2 * hole, 0.024], { at: [-hole - wall / 2, 0, 0] }),
        ...[45, 135, 225, 315].map((a) => part.box([0.084, 0.016, 0.02], { at: [0.082 * trig.cos(rad(a)), 0.082 * trig.sin(rad(a)), 0], rot: [0, 0, a] })),
        ...solidTeeth(10),
      ],
    });
    r.seat({ name: 'second peg', body: board, at: [X[1], Y0, ZG], attach: 'weld', accepts: [second] });

    // The spare gears, lying on the table. Phases put a tooth of each against a gap of its neighbours. Each is drawn a
    // little thicker than its solid disc, so the disc's faces stay inside the drawn gear's, and the disc is drawn
    // without an outline, which would ring the gear's face.
    const spare = (name: string, radius: number, teeth: number, phase: number, disc: number, mass: number, at: Vec3) => r.body({
      name, at, rot: [-90, 0, 0], mass, carry: true, role: 'loose',
      parts: [drawnGear(radius, teeth, phase, { height: 0.033 }), part.cylinder(disc, 0.028, { ...flat, unlined: true }), part.cylinder(Math.min(0.05, disc * 0.6), 0.036, { ...flat, visualOnly: true })],
    });
    const top = 0.92 + 0.0145;
    const large = spare('large gear', RL, NL, 0, 0.21, 0.7, [1.12, top, -2.13]);
    const small = spare('small gear', RS, NS, 12.2, 0.07, 0.25, [0.71, top, -2.29]);
    const small2 = spare('other small gear', RS, NS, 7.8, 0.07, 0.25, [0.71, top, -2.0]);
    r.seat({ name: 'high axle', body: board, at: [X[1], Y0 + HL, ZG], attach: 'hinge', axis: [0, 0, 1], accepts: [large] });
    r.seat({ name: 'left axle', body: board, at: [X[1] - DS, Y0 + HS, ZG], attach: 'hinge', axis: [0, 0, 1], accepts: [small, small2], radius: 0.1 });
    r.seat({ name: 'right axle', body: board, at: [X[1] + DS, Y0 + HS, ZG], attach: 'hinge', axis: [0, 0, 1], accepts: [small, small2], radius: 0.1 });

    // The outlines, all at the top of the first gate's frame, held to 1.5 cm in height: under half a stop.
    r.goal(...[0, 2, 3].map((k) => r.outline(gates[k], { at: [X[k], GY + UP * LIFT, ZT], vertical: 0.015 })));
  },
});
