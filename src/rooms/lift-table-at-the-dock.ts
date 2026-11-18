//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lift table at the dock: a table rides a guide on three coil springs beside a loading dock. Settle it in its ghost,
// level with the dock.
//
// In v0, a loading dock, its deck 0.85 m high, stands on the right, and beside it, 6 mm off its face, a lift table: a
// plate 0.6 x 0.16 m, 4 kg, with a low lip round it and three rings marking places for weights, riding a vertical guide
// (two posts behind it) on three coil springs side by side. The coils stand in cups on a plinth, all alike, 0.55 m long
// when free and 163.5 N/m each, so the three together sink the table 4 cm for every 2 kg on it. The table carries an
// iron weight of four rings in its middle place, and on a bench to the left stand two more, of one ring and of two;
// every ring weighs 2 kg, so the weights are 8, 2 and 4 kg. So loaded, the table's top stands 6 cm above the dock's
// deck. Its ghost, level with the deck, holds it to 4 mm.
//
// The table settles where its springs hold up its load. Three coils carrying the table (two rings' worth) and n rings
// squeeze by (2 + n) x 4 cm, and the ghost lies at 5.5 rings: every load of whole rings steps past it. The 8 kg and the
// 2 kg weights (five rings) leave the table 2 cm high, the 8 kg and the 4 kg (six rings) 2 cm low, all three 6 cm low,
// and no other load comes nearer than 6 cm. Two coils carry it half as stiffly again, 6 cm a ring, and their whole-ring
// heights fall half a step the other way: with three rings, the table squeezes them by 5 x 6 = 30 cm, the ghost's depth
// exactly. So the answer is to take a coil out, any of the three, set the 8 kg weight back on the bench and load the 2
// kg and the 4 kg: eight actions, in any order. Pulled with the 8 kg still on, a coil leaves the table 6 cm low; two
// coils stand 18 cm high bare, then 12 and 6 cm high and 6 cm low with one, two and four rings. One coil alone sinks
// 12 cm a ring, 6 cm high bare and 6 cm low with a ring; with none, the table rests on its guide's stop, 21 cm low.
//
// The crux is subtraction. The table is too high, so the obvious move is to push it down with more weight, and the near
// misses keep the player swapping weights, a ring short or a ring over, never between: with the coils all in, nothing
// lighter than a ring can be loaded, and the ghost lies half a ring between the heights whole rings reach. Taking a
// spring away changes which heights they reach, and one lands on the ghost.
//
// Variants: the dock's height changes, and with it the load that lands on the ghost, and so do the weights and which of
// them start on the table. The table, its coils, places and lip, the bench and its places, and the 2 kg ring are the
// same in all three, and there are three weights in each. The dock stands where two coils hold the table with the
// answer's rings on it, which with three coils is half a ring between two whole-ring heights, and the table starts
// above it:
//   v0  deck 0.85 m  weights of 1, 2 and 4 rings (2, 4 and 8 kg); the 8 kg on the table, 6 cm high. The ghost lies at
//                    5.5 rings with three coils, 3 with two: take a coil out, the 8 kg off, the 2 and the 4 kg on.
//   v1  deck 0.73 m  weights of 1, 3 and 5 rings (2, 6 and 10 kg); the 2 kg and the 6 kg on the table, 18 cm high.
//                    The ghost lies at 8.5 rings with three coils, 5 with two: take a coil out, the 2 and the 6 kg
//                    off, the 10 kg on.
//   v2  deck 0.97 m  v0's weights; the 4 kg on the table, 2 cm high. The ghost lies at 2.5 rings with three coils, 1
//                    with two: take a coil out, the 4 kg off, the 2 kg on.
// Each has the same trap and the same way out. In v1 the 10 kg added leaves the table 2 cm low, and with the 2 kg then
// taken off, 2 cm high; in v2 the 2 kg added leaves it 2 cm low, and the 4 kg alone, as it starts, is 2 cm high: a ring
// short or a ring over, and no other load nearer than 6 cm. Two coils, 6 cm a ring, land the answer's load on the ghost
// and the loads a ring either side of it 6 cm off; one coil, 12 cm a ring, misses by 6 cm or more; none leaves the
// table on its stop, 9 cm low in v1 and 33 cm in v2. In each, of the 64 ways the coils and weights can stand, only the
// three answers settle in the ghost, and the nearest misses are the 2 cm ones. v1's weights differ from v0's because with v0's
// weights no other dock asks for a coil out and three weights moved: the dock must lie an odd number of rings deep with
// two coils, and at five, 12 cm below v0's, three coils want 8.5 rings, more than v0's weights make; 1, 3 and 5 rings
// make 8 and 9, and 5 only one way. v2's answer is two actions shorter, six: only a load under 2.5 rings starts the
// table high there, so only the 4 kg can start on it, and only it need come off.
//
// No variant's answer opens another. The docks stand 12 cm apart, two rings with two coils, so each answer's load is 12
// or 24 cm off another's ghost: v0's three rings on two coils 12 cm low in v2 and, as the 6 kg, 12 cm high in v1; v1's
// five rings 12 cm low in v0 and 24 cm in v2; v2's one ring 12 cm high in v0 and 24 cm in v1. Played by name on
// another, skipping the weights that version lacks, a solution leaves the table 6 to 12 cm off its ghost. v2's answer
// is v0's with the 4 kg lifted off, so v0's solution loads the 4 kg before the 2 kg: on v2, where the 4 kg starts on
// the table, it never lifts it while the 2 kg is on. A player tells the versions apart by looking, at the dock's deck
// below the table (6, 18 or 2 cm) and at the weights' rings and where they stand; or by trying, cheaply and undoably: a
// weight on or off shows that a ring sinks the table 4 cm, and so how many rings three coils would want.
//
// Built so: the weights go only into places (seatsOnly), three on the bench and the three on the table, with the lip
// round the table so a weight nudged about there stays on it. So the load is always whole rings, and nothing can be
// propped under the table or bridged onto the dock to put part of a weight on it. Set down anywhere else in the room, a
// weight is refused. The coils go anywhere: one set on the table weighs 0.3 kg, so the answer with it there sinks 0.9
// cm too far; one laid on the plinth under the table is a prop 10 cm tall where the ghost leaves a 25 cm gap (13 cm in
// v1, 37 in v2); one moved to another seat changes nothing, the three seats being alike and on the slide's line. Of the
// 64 ways the coils and weights can stand (which coils seated, which weights on the table), only the three answers
// settle in the ghost; the nearest misses are the 2 cm ones above. The guide is damped beyond critical, so the table
// settles in about two seconds without overshooting, and played without waiting, moving weights at any moment, the
// table never stays in the ghost more than a third of a second in any version, where the goal wants a second.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const G = 9.81;
const Z = -1.1; // the table's slide line, and the coils'
const PX = -0.3; // the table's middle, x

// The table: a plate with a lip round it and three places for weights.
const PLATE: Vec3 = [0.6, 0.04, 0.16];
const HX = PLATE[0] / 2, HZ = PLATE[2] / 2, HT = PLATE[1] / 2;
const RING_KG = 2; // one iron ring
const M_TABLE = 2 * RING_KG; // two rings' worth
const WALL = 0.015, LIP = 0.025;
const PLACES_X = [-0.19, 0, 0.19];

// The coils: three alike side by side under the plate, together sinking it 4 cm a ring.
const K = (G * RING_KG) / (3 * 0.04);
const L = 0.55; // free length
const R_COIL = 0.05;
const M_COIL = 0.3;
const squeeze = (coils: number, kg: number) => (kg * G) / (coils * K);

// The dock's top in v0, which two coils carrying the table and three rings bring the table's top level with; the plinth
// is built to it, and the dock stands higher or lower in the others.
const S = 0.85;
const GAP = 0.006; // between the table's right end and the dock
const BASE_TOP = S - PLATE[1] - (L - squeeze(2, M_TABLE + 3 * RING_KG));
// The guide's posts, as tall in every version: they reach 30 cm over where three coils hold the table with four rings.
const POST_H = BASE_TOP + L - squeeze(3, M_TABLE + 4 * RING_KG) + HT + 0.3;
const XD = PX + HX + GAP; // the dock's left face
const DOCK_W = 0.8, DOCK_D = 0.5;
const DOCK_Z = Z - 0.08;
const DECK = 0.05; // the dock's deck slab

const BENCH: Vec3 = [-1.45, 0, -0.95];
const BENCH_TOP = 0.75;
const BENCH_X = [-0.22, 0, 0.22];
const RING_R = 0.05;
const RING = RING_KG / (7800 * Math.PI * RING_R * RING_R); // one ring's height

const STEEL = '#5f646c', IRON = '#55525a', RING_LIGHT = '#a9a3ad', DECK_COLOR = '#8fa3ad';

// Each version: the rings in each of the three weights, smallest first, each with its own place on the bench in that
// order; which of them start on the table, and in which of its places ([weight, place]); and its answer, a coil to take
// out and the weights to load, in that order, and where. The dock stands where two coils hold the table with the
// answer's rings on it. v0 loads the 4 kg before the 2 kg, so that played on v2, where the 4 kg starts on the table, its
// solution never lifts the 4 kg off while the 2 kg is on, which is v2's answer.
interface Version {
  rings: readonly number[];
  start: readonly (readonly [number, number])[];
  coil: number;
  answer: readonly (readonly [number, number])[];
}
const VARIANTS: readonly Version[] = [
  { rings: [1, 2, 4], start: [[2, 1]], coil: 2, answer: [[1, 2], [0, 0]] }, // deck 0.85 m: 8 kg off, 4 and 2 kg on
  { rings: [1, 3, 5], start: [[0, 0], [1, 1]], coil: 0, answer: [[2, 1]] }, // deck 0.73 m: 2 and 6 kg off, 10 kg on
  { rings: [1, 2, 4], start: [[1, 1]], coil: 1, answer: [[0, 1]] }, // deck 0.97 m: 4 kg off, 2 kg on
];
const weightName = (rings: number) => `${rings * RING_KG} kg weight`;

export default defineRoom({
  id: 'lift-table-at-the-dock',
  number: 176,
  title: 'Lift table at the dock',
  group: 'Springs',
  abilities: ['experimentation', 'quantitative-reasoning'],
  goal: 'Settle the lift table in its ghost, level with the dock.',
  notes: 'The table rides up and down its guide on three coil springs, all alike, and settles where they hold up its load. The weights are stacked from iron rings of 2 kg each; a weight goes in a ringed place on the table or a place on the bench.',
  palette: 'harbour',
  size: [6, 3, 5],
  spawn: { at: [-0.1, 0.55], look: [-0.25, 0.7, Z] },
  variants: VARIANTS,
  // Take the coil out and set it on the floor, set back on the bench the weights on the table that the answer does not
  // use, and load the ones it does.
  solution: ({ rings, start, coil, answer }): SolutionStep[] => [
    { take: `coil ${coil}` },
    { put: `coil ${coil}`, at: [-1.45, 0, -0.3] },
    ...start.filter(([w]) => !answer.some(([a]) => a === w)).flatMap(([w]): SolutionStep[] => [
      { take: weightName(rings[w]) },
      { put: weightName(rings[w]), on: 'bench', offset: [BENCH_X[w], 0] },
    ]),
    ...answer.filter(([w]) => !start.some(([s]) => s === w)).flatMap(([w, p]): SolutionStep[] => [
      { take: weightName(rings[w]) },
      { put: weightName(rings[w]), on: 'table', offset: [PLACES_X[p], 0] },
    ]),
  ],
  build(r, { rings, start, answer }) {
    // The load on the table at the start, built where three coils hold it so, and the dock's top, where two coils hold
    // the table with the answer's rings on it.
    const loaded = start.reduce((kg, [w]) => kg + rings[w] * RING_KG, 0);
    const TABLE_Y = BASE_TOP + L - squeeze(3, M_TABLE + loaded) + HT;
    const level = answer.reduce((n, [w]) => n + rings[w], 0);
    const S_DOCK = S + (squeeze(2, M_TABLE + 3 * RING_KG) - squeeze(2, M_TABLE + level * RING_KG));

    // The plinth the coils stand on, a shallow cup for each, and two guide posts behind the table.
    const base = r.body({
      name: 'base', at: [PX, 0, Z], fixed: true,
      parts: [
        part.box([PLATE[0] + 0.02, BASE_TOP, 0.13], { at: [0, BASE_TOP / 2, 0] }),
        ...PLACES_X.map((x) => part.cylinder(R_COIL + 0.01, 0.008, { at: [x, BASE_TOP + 0.004, 0], color: STEEL, visualOnly: true })),
      ],
    });
    r.body({
      name: 'guide', at: [PX, 0, Z - HZ - 0.035], fixed: true, color: STEEL,
      parts: [-0.22, 0.22].flatMap((x) => [
        part.box([0.04, POST_H, 0.04], { at: [x, POST_H / 2, 0] }),
        part.box([0.06, 0.02, 0.06], { at: [x, POST_H + 0.01, 0] }),
      ]),
    });

    // The table, with a lip round it so a weight can be nudged about on it but not off it, and collars round the
    // posts (for show).
    const lip = (w: number, d: number, x: number, z: number): PartDef => part.box([w, LIP, d], { at: [x, HT + LIP / 2, z] });
    const table = r.body({
      name: 'table', at: [PX, TABLE_Y, Z], mass: M_TABLE, role: 'cargo', color: 3,
      parts: [
        part.box(PLATE),
        lip(PLATE[0], WALL, 0, -HZ + WALL / 2), lip(PLATE[0], WALL, 0, HZ - WALL / 2),
        lip(WALL, PLATE[2] - 2 * WALL, -HX + WALL / 2, 0), lip(WALL, PLATE[2] - 2 * WALL, HX - WALL / 2, 0),
        ...PLACES_X.map((x) => part.cylinder(RING_R + 0.008, 0.003, { at: [x, HT + 0.0015, 0], color: STEEL, visualOnly: true })),
        ...[-0.22, 0.22].map((x) => part.box([0.08, PLATE[1], 0.06], { at: [x, 0, -HZ - 0.03], color: STEEL, visualOnly: true })),
      ],
    });
    // Damped beyond critical, so it never overshoots; it rests on the guide's stop with no coil under it.
    r.slide(r.room, table, {
      at: [PX, TABLE_Y, Z], axis: [0, 1, 0], friction: 150,
      limits: [-(L - squeeze(3, M_TABLE + loaded) - 0.04), squeeze(3, loaded) + 0.03],
    });

    PLACES_X.forEach((x, i) => {
      const at: Vec3 = [PX + x, BASE_TOP, Z];
      const coil = r.coil({ name: `coil ${i}`, at, radius: R_COIL, length: L, stiffness: K, mass: M_COIL, color: STEEL });
      r.seat({ name: `coil seat ${i}`, body: base, at, attach: 'spring', under: table, holding: coil });
    });

    // The dock, its deck a darker slab on top.
    r.body({
      name: 'dock', at: [XD + DOCK_W / 2, 0, DOCK_Z], fixed: true,
      parts: [
        part.box([DOCK_W, S_DOCK - DECK, DOCK_D], { at: [0, (S_DOCK - DECK) / 2, 0] }),
        part.box([DOCK_W, DECK, DOCK_D], { at: [0, S_DOCK - DECK / 2, 0], color: DECK_COLOR }),
      ],
    });

    // The bench, and the weights, stacked from iron rings (alternate rings lighter, so they can be counted). They go
    // only into places: three on the bench, one for each weight, smallest on the left, and the ringed places on the
    // table. Those the version starts on the table are in their places there, their places on the bench free.
    const legs: PartDef[] = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, BENCH_TOP - 0.04, 0.05], { at: [sx * 0.32, (BENCH_TOP - 0.04) / 2, sz * 0.15] })));
    r.body({ name: 'bench', at: BENCH, fixed: true, parts: [part.box([0.74, 0.04, 0.38], { at: [0, BENCH_TOP - 0.02, 0] }), ...legs] });
    const onTable: Vec3[] = PLACES_X.map((x) => [PX + x, TABLE_Y + HT + 0.001, Z]);
    const onBench: Vec3[] = BENCH_X.map((x) => [BENCH[0] + x, BENCH_TOP + 0.001, BENCH[2]]);
    const weight = (n: number, at: Vec3) => {
      const h = n * RING;
      const ps: PartDef[] = [part.cylinder(RING_R, h, { at: [0, h / 2, 0] })];
      for (let k = 1; k < n; k += 2) ps.push(part.cylinder(RING_R + 0.0015, RING - 0.003, { at: [0, (k + 0.5) * RING, 0], color: RING_LIGHT, visualOnly: true }));
      return r.body({ name: weightName(n), at, mass: n * RING_KG, carry: true, seatsOnly: true, color: IRON, friction: 0.8, parts: ps });
    };
    const placed = (w: number) => start.find(([s]) => s === w)?.[1];
    const pieces = rings.map((n, w) => { const p = placed(w); return weight(n, p === undefined ? onBench[w] : onTable[p]); });
    onBench.forEach((at, i) => r.seat({ name: `bench place ${i}`, at, holding: placed(i) === undefined ? pieces[i] : undefined }));
    onTable.forEach((at, i) => r.seat({ name: `table place ${i}`, body: table, at, holding: pieces[start.find(([, p]) => p === i)?.[0] ?? -1] }));

    // The ghost: the table's top level with the dock's.
    r.goal(r.outline(table, { at: [PX, S_DOCK - HT, Z], vertical: 0.004 }));
  },
});
