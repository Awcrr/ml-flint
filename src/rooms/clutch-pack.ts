//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Clutch and plates: a 40 kg portcullis is wound up through a multiple-plate clutch, and the pack only holds the load
// when its plates alternate and no plain face lies between two of them.
//
// The clutch stands upright on a bench in front of the portcullis. The crank turns the yellow cage, slotted up its
// sides; inside it the blue hub turns the drum that winds the portcullis's cable. Between them sits the pack: up to
// four plates on a plain iron collar, pressed together by a heavy iron weight resting on top. Yellow plates have lugs
// that ride in the cage's slots and turn with the crank; blue plates have keys that ride on the hub and turn with the
// drum. The plates' faces are cut with shallow V-teeth, but two of the three yellow plates are end plates, toothed on
// one face and plain on the other, that half of them bare iron like the collar and the weight. Where a toothed yellow
// face sits on a toothed blue one the two must turn against each other, and the only way they can is for the teeth to
// ride up their slopes and lift everything above, weight and all; so each such pair holds a share of the drum's load.
// Two plates of one colour side by side turn together and add nothing, and a plain face slides round on whatever it
// meets, so a pair with a plain face between them adds nothing either. The portcullis needs three biting pairs, which
// four plates give only in alternation, with the yellow plate toothed on both faces in the middle of the pack and the
// other yellow an end plate, its plain face outwards: on the collar at the foot, or under the weight at the head. Any
// other pack has two pairs at most: sorted by colour it has one, and four alternated with an end plate the wrong way
// up, or in the middle, two. Then the cage turns, the weight hops as the teeth ride over, and the portcullis stays
// down. The weight starts in the empty clutch and must come off for the plates to go in, and the
// cage's top ring sits just over a full pack, so a fifth plate never fits.
//
// Variants. Which yellow plate is toothed on both faces, and which face of each end plate is plain, changes; the blue
// plates are toothed on both faces in all three. So which colour can stand at the foot of the pack changes too:
//     v0  yellow 1 toothed on both faces, 2 and 3 plain underneath      yellow 2 or 3, blue, yellow 1, blue
//     v1  yellow 2 toothed on both faces, 1 and 3 plain on top          blue, yellow 2, blue, yellow 1 or 3
//     v2  yellow 3 toothed on both faces, 1 plain underneath, 2 on top  yellow 1, blue, yellow 3, blue;
//                                                                       or blue, yellow 3, blue, yellow 2
// with any two blues in the blue places. v0 has no end plate to close the head of a pack that starts with blue, v1
// none to close the foot of one that starts with yellow, and v2 one of each. The double-toothed yellow is a different
// plate in each, and so is every end plate's plain face, so no pack opens two variants: of the 516 ways of stacking
// one to four of the six plates, each variant has its own 12, and each solution played on another leaves it one or two
// biting pairs. A player tells the variants apart by looking at the yellow plates on the table: a plain top shows bare
// iron from above, and a plain underside shows as an iron band round the foot of the plate, inside its hole too, and
// from above as the iron lip standing out past its yellow, the plate lying flat where the others stand on the tips of
// their teeth. Or by trying: a pack with a plain face inside slips, and the lip shows in its side, between the cage's
// bars.
//
// A plate clutch has friction faces. Friction in this engine creeps under any steady load (a pack of four friction
// faces holds barely more than one), so the faces are toothed instead and the slip comes from lifting the weight.
// The engine resolves the teeth a little short of what their slopes say, by more in some packs than in others, so
// the pack holds four plates and the portcullis needs all three of their pairs, where a wrong pack has two at most:
// half as much again, where four pairs of five plates would be only a third more than three. With the 19 kg weight
// and a crank strong enough that only the pack gives, the answers hold 18.5 to 19.7 N m and
// every pack with two pairs 11.1 to 15.0; the drum needs 16.7. The crank's motor gives at most 18, short of what
// three pairs hold, so a good pack never slips while lifting. It turns slowly, an eighth of a turn a second at most,
// as a crank on a 40 kg load would: spun fast, a slipping pack throws the weight off the tops of the teeth and lands
// it on the next slopes, so the drum is pushed on and never back, and a wrong pack can wind the portcullis up in
// jerks.
//
// How it is built. The plates are carried pieces; each kind has three hidden carriers on vertical slides, the yellow
// ones on the cage (inside its bars), the blue ones on the hub (inside its shaft). An empty carrier floats at the top
// of the pack on a spring hidden in the bench that carries just its weight; a plate set down on the clutch is welded
// to a free carrier of its kind and sinks with it onto the pack. So every plate stays square on the axis and keyed
// to its member, taking one out lets those above it drop, and a slipping pack can rise as its teeth ride over. The
// plates are 3 cm thick at the teeth's roots, so the place a plate drops from is plainly inside a full pack and as
// plainly clear of the highest pack of three. An end plate's plain face is flat at the teeth's roots, so toothed faces
// standing on it sit as they would nested. A flat face built of segments has seams, and a tooth or a ridge pressed a
// millimetre into one can wedge in a seam and lock there, so that a wrong pack holds: the plain faces and the weight's
// underside are built of segments that reach past their neighbours, drawing back as they go, flat yet seamless. The
// collar is one smooth disc, which the hub turns in as its joint partner, and the hub's shaft is round and well clear
// of the weight's hole. The collar, the plates and the weight are frictionless, so only the teeth carry torque and
// the weight is turned by nothing. The drum is a flywheel, because the cable is solved against the inertia of the drum
// it pulls.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const TAU = 2 * Math.PI;

// The clutch's axis and the bench it stands on.
const AX = -0.6, AZ = -1.75;
const BENCH = 0.8;
const BASE = BENCH + 0.02; // the top of the frictionless collar the pack sits on

// The plates: rings cut with V-teeth on both faces (an end plate on one), the bottom teeth half a tooth round from
// the top ones, so two plates turned alike nest. Nested, each plate adds one pitch to the pack.
const R_IN = 0.1, R_OUT = 0.19;
const CORE = 0.03, TOOTH = 0.01, TEETH = 12;
const PITCH = CORE + TOOTH;
const levelY = (k: number) => BASE + (k - 1) * PITCH + TOOTH + CORE / 2; // plate k's centre, nested
// Where an empty carrier waits: a little above a full pack of three, inside a full pack of four. The cage's top
// ring sits just over it, so a full pack plainly leaves no room for a fifth plate.
const TOP = levelY(4) + TOOTH + 0.008;
const CAGE_TOP = TOP + CORE / 2 + TOOTH + 0.004;

// The cage: four slots, each between two bars.
const BAR_R = 0.245, BAR = 0.03, SLOT_HALF = 0.16;
// The hub: a round shaft up through the pack to the drum on top, well clear of the weight's hole.
const HUB = 0.075;
const DRUM_Y = 1.5, R_DRUM = 0.0425, FLANGE = 0.22;

// The pressure weight: a tall iron ring, so that sitting in the pack it always fills the place a plate drops from.
const W_R_IN = 0.1, W_R_OUT = 0.16, W_H = 0.2, W_MASS = 19;

// The portcullis, behind the bench against the back wall.
const GX = AX, GZ = -3.1, GW = 1.1, GH = 1.3, G0 = 0.02, LIFT = 0.55;
const PULLEY_Y = 2.9;

const YELLOW = 2, BLUE = 3;
const IRON = '#59636b', WOOD = '#b98a5a', DARK = '#3d3631';

const pt = (r: number, a: number, y: number): Vec3 => [r * trig.cos(a), y, r * trig.sin(a)];

/** A flat ring of `n` hull segments, centred at height y. */
function ring(rIn: number, rOut: number, t: number, n: number, y = 0, o: { color?: number | string; visualOnly?: boolean } = {}): PartDef[] {
  return Array.from({ length: n }, (_, k) => {
    const a0 = (k / n) * TAU, a1 = ((k + 1) / n) * TAU, am = (a0 + a1) / 2;
    const pts: Vec3[] = [];
    for (const yy of [y - t / 2, y + t / 2]) pts.push(pt(rIn, a0, yy), pt(rIn, a1, yy), pt(rOut, a0, yy), pt(rOut, am, yy), pt(rOut, a1, yy));
    return part.hull(pts, o);
  });
}

/**
 * The pressure weight: a ring of 16 segments standing on its underside, each reaching a quarter of a segment past its
 * neighbours with its underside drawing back 5 mm as it goes, so the underside is flat throughout yet has no seam for a
 * plate's teeth to catch in: the weight sits on the pack and presses it, and nothing turns it.
 */
function weightRing(): PartDef[] {
  const n = 16, back = 0.005;
  return Array.from({ length: n }, (_, k) => {
    const a0 = (k / n) * TAU, a1 = ((k + 1) / n) * TAU, am = (a0 + a1) / 2, w = (a1 - a0) / 4;
    return part.hull([
      pt(W_R_IN, a0, 0), pt(W_R_IN, a1, 0), pt(W_R_OUT, a0, 0), pt(W_R_OUT, am, 0), pt(W_R_OUT, a1, 0),
      pt(W_R_IN, a0 - w, back), pt(W_R_IN, a1 + w, back), pt(W_R_OUT, a0 - w, back), pt(W_R_OUT, a1 + w, back),
      pt(W_R_IN, a0 - w, W_H), pt(W_R_IN, a1 + w, W_H), pt(W_R_OUT, a0 - w, W_H), pt(W_R_OUT, am, W_H), pt(W_R_OUT, a1 + w, W_H),
    ], { color: IRON });
  });
}

/**
 * A toothed plate: each sector a roof with its ridge on top, and a tooth pointing down between sectors. An end plate
 * has one face plain instead, flat at the teeth's roots, and that half of it bare iron, as the collar and the weight
 * are. Each sector of the plain half reaches a quarter of a sector past its neighbours on either side, its face
 * drawing back 5 mm as it goes, so the face is flat throughout yet has no seam: a tooth pressed a little into it near
 * where two sectors meet is pushed on along the face, never caught against a sector's end. An iron lip, drawn only,
 * stands 2.5 cm out round the plain half, so a plain underside shows from above as a plain top does, and a plain face
 * in a pack shows between the cage's bars.
 */
function teeth(color: number, plain: Plain = null): PartDef[] {
  const out: PartDef[] = [];
  const p = TAU / TEETH, wing = p / 4, back = 0.005;
  // A sector of the plate from y0 to y1, with a ridge along its middle `ridge` high, if any.
  const sector = (a: number, y0: number, y1: number, ridge: number, c: number | string) => part.hull([R_IN, R_OUT].flatMap((r) => [
    pt(r, a - p / 2, y0), pt(r, a + p / 2, y0), pt(r, a - p / 2, y1), pt(r, a + p / 2, y1), ...(ridge ? [pt(r, a, y1 + ridge)] : []),
  ]), { color: c });
  // A sector of the plain half, its face at `face` and its other side at the plate's middle.
  const plainSector = (a: number, face: number) => part.hull([R_IN, R_OUT].flatMap((r) => [
    pt(r, a - p / 2, face), pt(r, a + p / 2, face), pt(r, a - p / 2 - wing, face * (1 - back / Math.abs(face))), pt(r, a + p / 2 + wing, face * (1 - back / Math.abs(face))),
    pt(r, a - p / 2 - wing, 0), pt(r, a + p / 2 + wing, 0),
  ]), { color: IRON });
  for (let j = 0; j < TEETH; j++) {
    const a = j * p, b = a + p / 2;
    if (!plain) out.push(sector(a, -CORE / 2, CORE / 2, TOOTH, color));
    else if (plain === 'top') out.push(sector(a, -CORE / 2, 0, 0, color), plainSector(a, CORE / 2));
    else out.push(plainSector(a, -CORE / 2), sector(a, 0, CORE / 2, TOOTH, color));
    if (plain !== 'bottom') out.push(part.hull([R_IN, R_OUT].flatMap((r) => [pt(r, b - p / 2, -CORE / 2), pt(r, b + p / 2, -CORE / 2), pt(r, b, -CORE / 2 - TOOTH)]), { color }));
  }
  if (plain) out.push(...ring(R_OUT - 0.004, R_OUT + 0.025, CORE / 2, 24, plain === 'top' ? CORE / 4 : -CORE / 4, { color: IRON, visualOnly: true }));
  return out;
}

/** Four radial tabs drawn on a plate, from r0 to r1: lugs into the cage's slots, or keys onto the hub. */
const tabs = (r0: number, r1: number, w: number, color: number): PartDef[] =>
  [0, 1, 2, 3].map((q) => part.box([r1 - r0, CORE * 0.8, w], { at: pt((r0 + r1) / 2, (q * TAU) / 4, 0), rot: [0, -q * 90, 0], color, visualOnly: true }));

/** Which face of a plate is plain, if one is: an end plate's. */
type Plain = 'top' | 'bottom' | null;
/**
 * A variant: which face of each yellow plate is plain, plates 1 to 3 (the blue plates are toothed on both faces in
 * every variant); and the solution's pack, from the bottom up.
 */
interface Faces { yellow: Plain[]; pack: string[] }
const VARIANTS: Faces[] = [
  { yellow: [null, 'bottom', 'bottom'], pack: ['yellow plate 2', 'blue plate 1', 'yellow plate 1', 'blue plate 2'] },
  { yellow: ['top', null, 'top'], pack: ['blue plate 1', 'yellow plate 2', 'blue plate 2', 'yellow plate 1'] },
  { yellow: ['bottom', 'top', null], pack: ['yellow plate 1', 'blue plate 1', 'yellow plate 3', 'blue plate 2'] },
];
/** A surface point on the clutch: a plate or the weight put here drops into the pack. */
const ON_CLUTCH: Vec3 = [AX + 0.1, BASE, AZ + 0.05];

export default defineRoom({
  id: 'clutch-pack',
  number: 110,
  title: 'Clutch and plates',
  group: 'Ratchets and clutches',
  abilities: [],
  goal: 'Raise the portcullis to its outline.',
  notes: 'The crank turns the yellow cage; the blue hub turns the drum that winds the portcullis. Yellow plates ride in the cage\'s slots and blue plates on the hub\'s keys, and the pack holds four. Two of the yellow plates are end plates, toothed on one face and plain on the other. The iron weight presses the pack together. Toothed faces turning against each other can only slip by lifting everything above them; a plain face slides round on anything.',
  palette: 'orchard',
  size: [7, 3.2, 7],
  spawn: { at: [0.95, 0.7], look: [-1.1, 1.0, -2.0] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'pressure weight' },
    { put: 'pressure weight', at: [0.3, 0, -1.4] },
    ...v.pack.flatMap((name): SolutionStep[] => [{ take: name }, { put: name, at: ON_CLUTCH }]),
    { take: 'pressure weight' }, { put: 'pressure weight', at: ON_CLUTCH },
    { click: 'crank', times: 6 },
  ],
  build(r, v) {
    // --- The bench, the collar the pack sits on, and a gantry carrying the drum's top bearing.
    const bench = r.body({
      name: 'bench', at: [AX, 0, AZ], fixed: true, friction: 0.8,
      parts: [
        part.box([1.1, BENCH, 0.85], { at: [0, BENCH / 2, 0], color: WOOD }),
        part.box([0.07, 0.95, 0.07], { at: [-0.47, BENCH + 0.475, 0], color: WOOD }),
        part.box([0.07, 0.95, 0.07], { at: [0.47, BENCH + 0.475, 0], color: WOOD }),
        part.box([1.01, 0.08, 0.1], { at: [0, BENCH + 0.95, 0], color: WOOD }),
        part.box([0.2, 0.06, 0.2], { at: [0, BENCH + 0.88, 0], color: IRON, visualOnly: true }),
      ],
    });
    // The collar is one smooth disc, so an end plate's flat face slides round on it without catching on a seam. The hub
    // turns in it, as its joint partner, so the shaft passes through it.
    const collar = r.body({ name: 'collar', at: [AX, BASE - 0.01, AZ], fixed: true, friction: 0, parts: [part.cylinder(0.205, 0.02, { color: IRON })] });

    // --- The hub: a round shaft from the collar up through the pack to the drum. The drum's flanges are heavy, a
    // flywheel for the cable.
    const shaftLow = BENCH + 0.005, shaftHigh = DRUM_Y + 0.1;
    const hub = r.body({
      name: 'hub', at: [AX, BENCH, AZ], mass: 18, friction: 0, color: BLUE,
      parts: [
        part.cylinder(HUB, shaftHigh - shaftLow, { at: [0, (shaftLow + shaftHigh) / 2 - BENCH, 0] }),
        part.cylinder(FLANGE, 0.025, { at: [0, DRUM_Y - 0.06 - BENCH, 0] }),
        part.cylinder(FLANGE, 0.025, { at: [0, DRUM_Y + 0.06 - BENCH, 0] }),
        part.cylinder(R_DRUM, 0.1, { at: [0, DRUM_Y - BENCH, 0], color: DARK, visualOnly: true }),
        part.cylinder(HUB, 0.09, { at: [0, shaftHigh + 0.045 - BENCH, 0], visualOnly: true }),
      ],
    });
    const drum = r.hinge(collar, hub, { at: [AX, BENCH, AZ], axis: [0, 1, 0], friction: 0.2 });

    // --- The cage: eight bars in four slots, a ring at the foot and one at the top, turned by the crank.
    const bars: Vec3[] = [];
    for (let q = 0; q < 4; q++) for (const s of [-1, 1]) bars.push(pt(BAR_R, (q * TAU) / 4 + s * SLOT_HALF, 0));
    const barH = CAGE_TOP - BENCH;
    const cage = r.body({
      name: 'cage', at: [AX, BENCH, AZ], mass: 4, friction: 0.3, color: YELLOW,
      parts: [
        ...bars.map((b) => part.box([BAR, barH, BAR], { at: [b[0], barH / 2, b[2]] })),
        ...ring(0.22, 0.28, 0.025, 16, 0.0125),
        ...ring(0.24, 0.28, 0.03, 16, barH + 0.015),
      ],
    });
    r.hinge(bench, cage, {
      at: [AX, BENCH, AZ], axis: [0, 1, 0], stops: Array.from({ length: 81 }, (_, i) => (i - 40) * Math.PI), start: 40,
      // Heavily damped, it turns an eighth of a turn a second at most, so a slipping pack slips slowly (see the header).
      stiffness: 300, damping: 900, maxForce: 18,
      handle: { name: 'crank', at: [0, barH + 0.03, 0.245], normal: [0, 1, 0] },
    });

    // --- The plates, laid out on a table to the left of the bench, a row of each kind.
    r.box({ at: [-2.2, 0.35, -1.8], size: [1.1, 0.7, 1.5], fixed: true, friction: 1, color: WOOD });
    // Two yellow plates are end plates, toothed on one face only: the variant says which, and which face.
    const plate = (kind: 'yellow' | 'blue', i: number, x: number, z: number) => {
      const color = kind === 'yellow' ? YELLOW : BLUE;
      const plain = kind === 'yellow' ? v.yellow[i - 1] : null;
      return r.body({
        name: `${kind} plate ${i}`, at: [x, 0.7 + CORE / 2 + (plain === 'bottom' ? 0 : TOOTH) + 0.001, z], mass: 0.35, friction: 0, carry: true,
        parts: [...teeth(color, plain), ...(kind === 'yellow' ? tabs(R_OUT - 0.005, BAR_R - 0.007, 0.034, color) : tabs(HUB, R_IN + 0.004, 0.03, color))],
      });
    };
    const yellow = [1, 2, 3].map((i) => plate('yellow', i, -2.47, -2.3 + 0.5 * (i - 1)));
    const blue = [1, 2, 3].map((i) => plate('blue', i, -1.93, -2.3 + 0.5 * (i - 1)));

    // --- The hidden carriers: three per kind, floating at the top of the pack. A plate set down on the clutch is
    // welded to a free carrier of its kind and sinks onto the pack with it.
    const carriers = (kind: 'yellow' | 'blue', parent: BodyRef, accepts: BodyRef[], mass: number, spots: Vec3[][], k: number) => {
      spots.forEach((s, i) => {
        const c = r.body({ name: `${kind} carrier ${i + 1}`, at: [AX, TOP, AZ], mass, parts: s.map((at) => part.box([0.012, 0.012, 0.012], { at })) });
        r.slide(parent, c, { at: [AX, TOP, AZ], axis: [0, 1, 0], limits: [levelY(1) - TOP - 0.01, 0.06], friction: 3, handle: false });
        // The spring carries the empty carrier's weight exactly at the top; a plate's weight takes it down.
        r.spring(parent, c, { anchorA: [AX, TOP - 0.75, AZ], anchorB: [AX, TOP, AZ], rest: 0.75 + (mass * 9.81) / k, stiffness: k, damping: 1 });
        r.seat({ name: `${kind} seat ${i + 1}`, body: c, at: [AX, TOP, AZ], radius: 0.25, attach: 'weld', accepts });
      });
    };
    // Yellow carriers are light, each inside a pair of opposite bars; blue ones inside the shaft, heavier so they
    // have some inertia about the axis.
    carriers('yellow', cage, yellow, 0.1, [0, 1, 2].map((i) => [bars[i], bars[i + 4]]), 5);
    const hs = 0.045, hd = hs / Math.SQRT2;
    carriers('blue', hub, blue, 1, [[[hs, 0, 0], [-hs, 0, 0]], [[0, 0, hs], [0, 0, -hs]], [[hd, 0, hd], [-hd, 0, -hd]]], 10);

    // --- The pressure weight, sitting in the empty clutch. It drops onto whatever is in the pack; frictionless, it
    // presses the pack and carries no turn.
    const weight = r.body({ name: 'pressure weight', at: [AX, BASE + 0.002, AZ], mass: W_MASS, friction: 0, carry: true, parts: weightRing() });
    for (let k = 0; k <= 26; k++) r.seat({ name: `weight seat ${k}`, at: [AX, BASE + k * TOOTH + (k ? 0.004 : 0.002), AZ], radius: 0.25, accepts: [weight] });

    // --- The portcullis in its frame against the back wall, hung by the cable from the drum over a pulley.
    r.body({
      name: 'frame', at: [GX, 0, GZ], fixed: true,
      parts: [
        part.box([0.1, 2.75, 0.16], { at: [-GW / 2 - 0.07, 1.375, 0], color: WOOD }),
        part.box([0.1, 2.75, 0.16], { at: [GW / 2 + 0.07, 1.375, 0], color: WOOD }),
        part.box([GW + 0.24, 0.1, 0.16], { at: [0, 2.8, 0], color: WOOD }),
        part.box([GW - 0.02, GH + LIFT + 0.05, 0.01], { at: [0, (GH + LIFT + 0.05) / 2, -0.25], color: DARK, visualOnly: true }),
        part.cylinder(0.07, 0.05, { at: [0, PULLEY_Y, 0], rot: [0, 0, 90], color: IRON, visualOnly: true }),
        part.box([0.04, 0.1, 0.04], { at: [0, PULLEY_Y - 0.06 + 0.05, 0], color: IRON, visualOnly: true }),
      ],
    });
    const gy = G0 + GH / 2;
    const bars5: PartDef[] = [-0.4, -0.2, 0, 0.2, 0.4].map((x) => part.box([0.05, GH, 0.05], { at: [x * GW / 1.1, 0, 0] }));
    const rails: PartDef[] = [-0.45, -0.1, 0.25].map((y) => part.box([GW, 0.05, 0.06], { at: [0, y * GH / 1.3 + 0.05, 0] }));
    const portcullis = r.body({ name: 'portcullis', at: [GX, gy, GZ], mass: 40, friction: 0.3, color: IRON, parts: [...bars5, ...rails, part.box([GW, 0.08, 0.07], { at: [0, GH / 2 - 0.04, 0] })] });
    r.slide(r.room, portcullis, { at: [GX, gy, GZ], axis: [0, 1, 0], limits: [0, LIFT], friction: 0.5 });
    r.cable({
      points: [[r.room, [AX, DRUM_Y, AZ - R_DRUM]], [r.room, [GX, PULLEY_Y + 0.07, GZ]], [portcullis, [GX, G0 + GH, GZ]]],
      drum: { joint: drum, radius: R_DRUM },
    });

    r.goal(r.outline(portcullis, { at: [GX, gy + LIFT, GZ], vertical: 0.04 }));
  },
});
