//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Low bridge: a model barge afloat in a glass-sided canal, its gallows too tall for the footbridge across the canal
// half way along; six iron pigs on the quay beside it and a pole. Bring the barge to its berth beyond the bridge.
//
// The canal is a stone trough 3.4 m long on low timber trestles, its channel 36 cm wide between glass sides and its
// water 34 cm deep, standing at 0.70 m with the barge as it is. Half way along, a timber footbridge crosses it on two
// stone abutments that wall the channel from the floor up to the deck, and a dark stone sill rises from the bed under
// it, running out 15 cm in front of it, where it shows through the glass. The barge (0.7 by 0.34 m, its hull 32 cm deep
// and planked, a seam every 4 cm) floats with its bow 10 cm short of the sill. Amidships it has a gallows, two posts
// and a beam fore and aft 12 cm over the deck, the tallest thing aboard; under it, the mouth of a ballast well that
// runs down to 5.5 cm above the flat bottom and takes six pigs one on another; and under the bottom, an iron keel 22 cm
// long that hangs 5 cm below it. Across the stern a V-shaped board takes the pole's end. The six pigs (9.5 kg each, 14
// by 20 by 4.3 cm) lie in a row on the quay, a timber bench along the near basin, and the 1.7 m pole along its back.
// A push of the pole drives the barge 0.25 to 0.5 m along the canal. The berth is the far end of the canal, its ghost
// floating there.
//
// The crux is Archimedes': a floating body sinks until the water it pushes aside weighs as much as it and all it
// carries, so each kilogram put aboard sinks the barge by a litre spread over its waterline. Each pig sinks it 4.0 cm
// in the water, a seam of its planking, and 3.2 cm against the bridge and the sill, as the canal rises 7.7 mm round
// it. So ballast is what brings a barge under a low bridge, as bargemen take it on to pass one, and too much grounds
// it on the sill: the right load leaves the gallows 0.6 cm under the bridge and the keel 1.2 cm over the sill,
// and one pig either way stops the barge, a pig short at the bridge's face with its gallows 2.5 to 2.7 cm too tall,
// a pig over 15 cm short of it with its keel 2.0 to 2.1 cm too deep against the sill's face.
//
// The box: a boat too tall for a bridge must be made lower, or the bridge higher, and loading it only makes it
// heavier. The trap: pushing the barge as found, then harder: it stops at the bridge's face every time, in v0 and v1
// with its gallows against it (2.6 and 9.1 cm too tall), and in v2 with its bow, 21 cm sooner, the hull's own deck
// standing 3.5 cm over the bridge's underside (and the gallows 15.5 cm). The distractor: loading every pig to be
// sure: in v2 its keel grounds against the sill's face, 2.0 cm too deep; in v0 and v1 the hull's flat bottom then
// stands 9.9 and 3.4 cm below the sill's top, and its bow meets the sill's face, 24 cm before the keel would (as it
// does from three pigs in v0 and from five in v1).
//
// Variants: how high the bridge's underside and the sill stand, and so how many pigs bring the barge through.
//   v0  one pig: the bridge's underside at 1.067 m, 2.6 cm under the empty gallows; the sill's top at 0.559 m, 14 cm
//       under the water (8 actions)
//   v1  three pigs: the bridge at 1.003 m, 9.1 cm under the gallows; the sill at 0.495 m, 21 cm under (12 actions)
//   v2  five pigs: the bridge at 0.939 m, 15.5 cm under it; the sill at 0.431 m, 27 cm under (16 actions)
// The window between the two is as tall in every variant and only stands higher or lower, by two pigs' worth from one
// variant to the next. A player tells them apart by looking: the bridge high over the water or low, against the
// barge's gallows (in v0 hardly under its top, in v2 below its deck), and the sill through the glass in front of
// it, high under the surface or low on the bed; or by trying, a pig in the well and a push showing which of the two
// the barge meets, and by how much. No answer opens another or lies on the way to one: each puts in its own pigs,
// then pushes, and played on another variant leaves the gallows too tall or the keel too deep by two pigs or four
// (v0's one pig is 5.9 cm too tall in v1 and 12.3 in v2; v1's three are 5.3 cm too deep in v0 and 5.8 too tall in
// v2; v2's five are 11.7 and 5.3 cm too deep in v0 and v1). The goal, the notes, the pigs, the pole and the barge are
// the same in all three; the canal holds more water over v2's lower sill, so that it starts at the same level.
//
// What a pole stroke can do, so that none forces the barge through. A pig short or a pig over, the barge meets the
// bridge only with its gallows and the sill only with its keel, both amidships, where its pitching (which a stroke at
// one end gives most of) raises and lowers them least. The pole pushes with 15 N. A pig short, the gallows stands 2.64
// cm too tall up against the bridge's face in every variant, and a stroke presses it down at least 2.3 cm, leaving 0.35
// cm: a long pull from behind the bridge on the far walkway, aimed at the bow's deck just inside the bridge's near
// face, with the barge empty in v0 up against that face. The pole's end bears the bow down and the barge pitches 10
// degrees by the head; as the pole draws back it swings level while still deep, and the gallows' top comes lowest then.
// Heavier, it gives less: a pig short in v1 and v2 (two and four pigs), at least 1.6 cm. What keeps the barge out even
// so is that a gallows partly under the bridge does not stay there. Pitched 11 degrees by the head under the pole's
// end, the gallows leans as much as 10 cm in under the bridge's edge, its front 3 cm under the underside; but as the
// pole draws back the barge levels, the gallows comes back out, and the barge goes back 5 to 18 cm. Started level and
// deep with as much as 15 cm of its 26 cm beam under the edge, held up against the underside, the barge pitches by the
// head about the edge and slides back out. With 17 cm under it creeps back to 14 and stays, and a push at the stern
// board drives it on through: the beam's friction on the underside does not hold it against 15 N. So a stroke would
// have to press the gallows down past the underside and bring the barge's middle 14 cm on from where the face stops it,
// both at once. The canal stands below the hand, so a stroke presses the barge down and never lifts it; but let go, the
// barge bobs back up past where it floats, pitching and rolling, and its keel's lowest corner comes up as much as 8 mm
// over its rest (6.5 mm from up against the sill's face), against the 2.0 to 2.1 cm a pig over leaves it too deep. A
// window sized for such a room should allow a stroke more than 2.5 cm off a pig short's margin, more for a boat lighter
// than 12 kg, and 0.8 cm off a pig over's. The abutments wall the channel up to the deck, so nothing reaches in under
// the bridge from the side.
//
// How it is built:
// - The pigs are welded in a stack in the well: the well's floor has a seat for the first and each pig a seat on top
//   for the next, so that only the top of the stack takes a pig, whichever way it is aimed. With six seats one above
//   another on the barge, a player's put would go into whichever free one the line of sight passed nearest, often one
//   high in the well with those under it empty. The well is a centimetre round a pig, so no face but the top pig's is
//   in sight.
// - Six 9.5 kg pigs welded on a 12 kg barge shake apart at the default solver: the stack swings from side to side, a
//   centimetre and more, until the barge is flung out of the canal (at pgsIterations 1 and 2, under strokes and
//   under kicks). `physics: { pgsIterations: 4 }` holds them within 3 mm under random kicks of up to 10 N s and 7 mm
//   under kicks three times as hard; with the pigs 3 mm apart rather than 6, those shake it apart at 4 too. Seats that
//   only rest let the pigs shift in the well, and the barge comes to rest 0.4 to 1.3 degrees off, or never.
// - The well is a dry tank on the barge, as holed-lighter's hold is, so that its hollow counts as the hull's and the
//   pigs in it are not held up by the canal. The core draws the canal's water through anything floating in it, so the
//   well's floor stands above the water with the well empty and each pig is thicker (4.3 cm) than it sinks the barge
//   (4.0 cm): the top of the stack always stands over the waterline, and no water shows standing over the pigs.
// - A player has to see down the well to put the first pig in, and stands no nearer than 0.5 m from the canal's middle
//   with the eye at 1.6 m: so the canal stands low, its water at 0.7 m, and nothing tall stands round the well's mouth
//   (a coaming or a wheelhouse round it would hide the floor from everywhere a player can stand), only the narrow
//   gallows, and the solution's puts go in beside its beam. The planked deck, drawn only, leaves the mouth open: the
//   crosshair stops on parts that are only drawn.
// - The keel is a body of its own welded on when the room is built (one engine body), 10 kg against the hull's 2, so
//   the barge's weight sits low: loaded with all six pigs it still comes back upright when rolled.
// - The bridge's and the sill's heights come from Archimedes (bottom, below). The stern board trims the barge 0.03
//   degrees by the stern, the same in every variant.
// - The hull and the glass are slick and the keel and the sill grip, so the barge slides along the glass and a keel
//   against the sill's face does not slide up it. The water's drag stops the barge within a few centimetres of where
//   the pole leaves it.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

/** How many pigs bring the barge through: the variant. */
const VARIANTS = [1, 3, 5] as const;
type Pigs = (typeof VARIANTS)[number];

const RHO = 1000;
const ZC = -1.0; // the canal's middle line
const L = 0.7, B = 0.34, D = 0.32; // the hull: length, beam, depth
const W = B + 0.02; // the channel between the glass: a centimetre either side of the hull
const GLASS = 0.02;
const X0 = -2.2, X1 = 1.2; // the trough's ends, inside
const END = 0.08; // the end walls' thickness
const BX0 = 0.1, BX1 = 0.4; // the bridge's two faces
const SX0 = BX0 - 0.15; // where the sill begins, a little short of the bridge
const SILL_INSET = 0.002; // the sill's sides stand this far in from the glass
const BED = 0.36; // the canal's bed
const LEVEL = 0.7; // the water, with the barge as it is
const RIM = 0.78; // the glass's top
const TRESTLE = 0.06; // the bed slab's thickness

// The barge, its origin at the middle of the hull's flat bottom.
const HULL_MASS = 2; // hull, gallows and stern board
const KEEL_MASS = 10; // the iron keel amidships
const KEEL: Vec3 = [0.22, 0.05, 0.08]; // its length, depth below the hull and width
const GALLOWS: Vec3 = [0.26, 0.12, 0.04]; // the gallows over the well: length, height above the deck, width
const PIG_MASS = 9.5;
const PIG: Vec3 = [0.14, PIG_MASS / (7870 * 0.14 * 0.2), 0.2]; // a pig of cast iron, lying flat
const WELL: Vec3 = [PIG[0] + 0.02, 0, PIG[2] + 0.02]; // the well's inside, a centimetre round a pig
const FLOOR = 0.055; // the well's floor above the hull's bottom: above the water with the well empty
const SLOT = PIG[1] + 0.006; // the well's seats, one above another

const AREA = L * B; // the hull's waterplane
const TROUGH = (X1 - X0) * W; // the canal's
const EMPTY = HULL_MASS + KEEL_MASS;
const KEEL_VOLUME = KEEL[0] * KEEL[1] * KEEL[2];
/** Where the hull's bottom floats with n pigs aboard: Archimedes, the canal rising with what goes in. */
const bottom = (n: number) => LEVEL + (n * PIG_MASS) / (RHO * TROUGH) - ((EMPTY + n * PIG_MASS) / RHO - KEEL_VOLUME) / AREA;
const ROOF = D + GALLOWS[1];
const C_TOP = 0.006, C_BOT = 0.012; // the answer's clearance under the bridge and over the sill

const STONE = '#b9b2a6', WOOD = '#9c7552', TIMBER = '#6b4e37', IRON = '#4a4f5c', DECK = '#ead9b5', STERN = '#2f4858';
const ASH = '#e3cf9f', SILL = '#6f665a', SEAM = '#8f3f46';

/** A box from its extents, in a body at the origin. */
const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: Parameters<typeof part.box>[1] = {}): PartDef =>
  part.box([x1 - x0, y1 - y0, z1 - z0], { ...o, at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });

const START = SX0 - 0.1 - L / 2; // the barge's middle as found: its bow 10 cm short of the sill
const BERTH = X1 - L / 2 - 0.015; // against the far end, its stern clear of the bridge anywhere within the outline
const round = (x: number) => Math.round(x * 100) / 100;

export default defineRoom({
  id: 'low-bridge',
  number: 224,
  title: 'Low bridge',
  group: 'Water',
  abilities: ['experimentation', 'quantitative-reasoning'],
  goal: 'Bring the barge to its berth beyond the bridge.',
  notes: 'The barge floats the deeper the more it carries. Its ballast well, amidships under the gallows, takes up to six iron pigs one on another. The footbridge and the stone sill under it are fixed. A push thrusts the pole from the hand towards the crosshair and back; its end slides into the V of the barge\'s stern board and drives it along the canal.',
  palette: 'harbour',
  size: [8, 3, 6],
  spawn: { at: [-0.6, 1.1], look: [-0.15, 0.72, ZC] },
  physics: { pgsIterations: 4 },
  variants: VARIANTS,
  solution: (pigs: Pigs): SolutionStep[] => [
    ...Array.from({ length: pigs }, (_, i): SolutionStep[] => [{ take: `pig ${i + 1}` }, { put: `pig ${i + 1}`, on: 'barge', offset: [0, 0.05] }]).flat(),
    { take: 'pole' },
    // Five pushes from the far side of the canal, each from 1.8 m behind a point a little behind where the stern board
    // should be, so the pole's line runs on into its V wherever the barge has got to; the last leave it at the far end.
    ...[0, 1, 2, 3, 4].map((k): SolutionStep => {
      const x = START - L / 2 + 0.03 + 0.28 * k;
      return { jab: 'pole', stand: [round(x - 1.8), ZC - 0.5], at: [round(x), round(bottom(pigs) + D + 0.02), ZC] };
    }),
  ],
  build(r, pigs) {
    const zi = ZC - W / 2, zo = ZC + W / 2; // the channel's faces, far and near
    const bridgeUnder = bottom(pigs) + ROOF + C_TOP;
    const sillTop = bottom(pigs) - KEEL[1] - C_BOT;

    // The canal: a stone trough on timber trestles, glass along both sides.
    const canal: PartDef[] = [
      slab(X0 - END, X1 + END, BED - TRESTLE, BED, zi - GLASS - 0.02, zo + GLASS + 0.02, { color: STONE }),
      slab(X0 - END, X0, BED, RIM + 0.02, zi - GLASS, zo + GLASS, { color: STONE }),
      slab(X1, X1 + END, BED, RIM + 0.02, zi - GLASS, zo + GLASS, { color: STONE }),
    ];
    // Glass along both sides, either side of the bridge's abutments.
    for (const [x0, x1] of [[X0, BX0], [BX1, X1]]) {
      canal.push(slab(x0, x1, BED, RIM, zi - GLASS, zi, { clear: true }), slab(x0, x1, BED, RIM, zo, zo + GLASS, { clear: true }));
    }
    for (const x of [X0 + 0.15, (X0 + X1) / 2 - 0.4, X1 - 0.15]) {
      for (const z of [zi - 0.02, zo + 0.02]) canal.push(slab(x - 0.04, x + 0.04, 0, BED - TRESTLE, z - 0.04, z + 0.04, { color: WOOD }));
      canal.push(slab(x - 0.03, x + 0.03, 0.15, 0.21, zi - 0.06, zo + 0.06, { color: WOOD }));
    }
    r.body({ name: 'canal', at: [0, 0, 0], fixed: true, role: 'fixed', friction: 0, parts: canal });

    // The sill, rough stone across the bed from a little short of the bridge to its far side, its sides a hair inside
    // the glass, where the water's sides are drawn.
    r.body({ name: 'sill', at: [0, 0, 0], fixed: true, role: 'fixed', friction: 1, parts: [slab(SX0, BX1, BED, sillTop, zi + SILL_INSET, zo - SILL_INSET, { color: SILL })] });

    // The footbridge: a timber deck with a railing either side, on a stone abutment each side of the canal that walls
    // the channel from the floor up to the deck, so nothing reaches in under it from the side.
    const deck = bridgeUnder + 0.07, AB = 0.2;
    const bridge: PartDef[] = [
      slab(BX0, BX1, bridgeUnder, deck, zi - AB, zo + AB, { color: TIMBER }),
      slab(BX0, BX1, 0, bridgeUnder, zi - AB, zi, { color: STONE }),
      slab(BX0, BX1, 0, bridgeUnder, zo, zo + AB, { color: STONE }),
    ];
    for (const s of [-1, 1]) {
      for (const x of [BX0 + 0.02, BX1 - 0.02]) bridge.push(slab(x - 0.015, x + 0.015, deck, deck + 0.24, ZC + s * (W / 2 + AB - 0.02) - 0.015, ZC + s * (W / 2 + AB - 0.02) + 0.015, { color: WOOD }));
    }
    for (const x of [BX0 + 0.02, BX1 - 0.02]) bridge.push(slab(x - 0.012, x + 0.012, deck + 0.21, deck + 0.24, zi - AB + 0.005, zo + AB - 0.005, { color: WOOD }));
    r.body({ name: 'bridge', at: [0, 0, 0], fixed: true, role: 'fixed', friction: 1, parts: bridge });

    // The water, standing at LEVEL with the barge in it as it is.
    const sillVolume = (BX1 - SX0) * (W - 2 * SILL_INSET) * (sillTop - BED);
    r.tank({
      name: 'canal', at: [(X0 + X1) / 2, (BED + RIM) / 2, ZC], size: [X1 - X0, RIM - BED, W],
      water: (TROUGH * (LEVEL - BED) - sillVolume) * RHO - EMPTY,
    });

    // The barge: a hull with a well amidships under its gallows, an iron keel under the well, and a V-shaped board
    // across its stern for the pole.
    const y0 = bottom(0);
    const hx = L / 2, hz = B / 2, wx = WELL[0] / 2, wz = WELL[2] / 2;
    const top = D + GALLOWS[1], gx = GALLOWS[0] / 2, gz = GALLOWS[2] / 2;
    const hull: PartDef[] = [
      // The hull round the well: its sides the whole length, so they show as one face.
      slab(-hx, hx, 0, D, wz, hz, { color: 3 }),
      slab(-hx, hx, 0, D, -hz, -wz, { color: 3 }),
      slab(wx, hx, 0, D, -wz, wz, { color: 3 }),
      slab(-hx, -wx, 0, D, -wz, wz, { color: 3 }),
      slab(-wx, wx, 0, FLOOR, -wz, wz, { color: 3 }),
      // The gallows: a post at each end of the well's mouth and a beam along the middle over it, all narrow, so that a
      // pig is aimed into the well past it from beside the canal.
      slab(gx - 0.04, gx, D, top - 0.03, -gz, gz, { color: DECK }),
      slab(-gx, -gx + 0.04, D, top - 0.03, -gz, gz, { color: DECK }),
      slab(-gx, gx, top - 0.03, top, -gz, gz, { color: DECK }),
      // The deck, planked, round the well's mouth.
      slab(wx, hx - 0.01, D, D + 0.003, -hz + 0.01, hz - 0.01, { color: ASH, visualOnly: true }),
      slab(-hx + 0.01, -wx, D, D + 0.003, -hz + 0.01, hz - 0.01, { color: ASH, visualOnly: true }),
      slab(-wx, wx, D, D + 0.003, wz, hz - 0.01, { color: ASH, visualOnly: true }),
      slab(-wx, wx, D, D + 0.003, -hz + 0.01, -wz, { color: ASH, visualOnly: true }),
      // The hull's planking: a seam every 4 cm up its sides and ends, about as far as a pig sinks it.
      ...Array.from({ length: Math.floor(D / 0.04) - 1 }, (_, k) => 0.04 * (k + 1)).flatMap((y) => [
        slab(-hx, hx, y - 0.0015, y + 0.0015, hz, hz + 0.001, { color: SEAM, visualOnly: true, unlined: true }),
        slab(-hx, hx, y - 0.0015, y + 0.0015, -hz - 0.001, -hz, { color: SEAM, visualOnly: true, unlined: true }),
        slab(hx, hx + 0.001, y - 0.0015, y + 0.0015, -hz, hz, { color: SEAM, visualOnly: true, unlined: true }),
        slab(-hx - 0.001, -hx, y - 0.0015, y + 0.0015, -hz, hz, { color: SEAM, visualOnly: true, unlined: true }),
      ]),
      // The stern board: two wings in a V, so a pole's end slides to the middle.
      ...[-1, 1].map((s) => part.box([0.02, 0.08, 0.2], { at: [-hx + 0.085, D + 0.04, s * 0.075], rot: [0, -40 * s, 0], color: STERN })),
    ];
    const barge = r.body({ name: 'barge', at: [START, y0, ZC], mass: HULL_MASS, role: 'cargo', friction: 0, linearDamping: 0.5, angularDamping: 2, parts: hull });
    const keel = r.body({ name: 'keel', at: [START, y0, ZC], mass: KEEL_MASS, role: 'cargo', friction: 1, parts: [slab(-KEEL[0] / 2, KEEL[0] / 2, -KEEL[1], 0, -KEEL[2] / 2, KEEL[2] / 2, { color: IRON })] });
    r.weld(barge, keel);
    // The well is dry: its hollow counts as the hull's, and what stands in it is not held up by the canal.
    r.tank({ name: 'well', body: barge, at: [START, y0 + (FLOOR + top) / 2, ZC], size: [WELL[0], top - FLOOR, WELL[2]], water: 0 });

    // The quay: a timber bench along the near basin, far enough out that a player walks between it and the canal, the
    // pigs in a row on it and the pole along its back.
    const QZ = ZC + 0.9, QX0 = -2.15, QX1 = -0.35, QTOP = 0.7;
    r.body({
      name: 'quay', at: [0, 0, 0], fixed: true, role: 'fixed', parts: [
        slab(QX0, QX1, QTOP - 0.05, QTOP, QZ, QZ + 0.46, { color: WOOD }),
        ...[QX0 + 0.06, QX1 - 0.06].flatMap((x) => [QZ + 0.06, QZ + 0.4].map((z) => slab(x - 0.035, x + 0.035, 0, QTOP - 0.05, z - 0.035, z + 0.035, { color: TIMBER }))),
      ],
    });
    const pigBodies: BodyRef[] = [];
    for (let i = 0; i < 6; i++) {
      const at: Vec3 = [QX0 + 0.3 + i * 0.25, QTOP + PIG[1] / 2, QZ + 0.31];
      pigBodies.push(r.body({ name: `pig ${i + 1}`, at, mass: PIG_MASS, role: 'loose', carry: true, seatsOnly: true, friction: 0.8, color: IRON, parts: [part.box(PIG)] }));
    }
    for (let i = 0; i < 6; i++) {
      r.seat({ name: `quay ${i + 1}`, at: [QX0 + 0.3 + i * 0.25, QTOP + PIG[1] / 2, QZ + 0.31], accepts: pigBodies, holding: pigBodies[i] });
      // On each pig, a seat for the next one on top of it, so that only the top of the stack takes one.
      r.seat({ name: `on pig ${i + 1}`, body: pigBodies[i], at: [QX0 + 0.3 + i * 0.25, QTOP + PIG[1] / 2 + SLOT, QZ + 0.31], attach: 'weld', accepts: pigBodies.filter((_, j) => j !== i) });
    }
    // The well's floor takes the first pig.
    r.seat({ name: 'well', body: barge, at: [START, y0 + FLOOR + SLOT / 2 + 0.0005, ZC], attach: 'weld', accepts: pigBodies });
    r.body({
      name: 'pole', at: [QX0 + 0.12, QTOP + 0.016, QZ + 0.09], mass: 0.6, tool: { maxForce: 15 }, parts: [
        part.box([1.7, 0.03, 0.03], { at: [0.65, 0, 0], color: ASH }),
      ],
    });

    // The berth: against the far end of the canal, afloat as the barge floats as it is.
    r.goal(r.outline(barge, { at: [BERTH, y0, ZC], horizontal: 0.07, vertical: 0.25, angle: 10 }));
  },
});
