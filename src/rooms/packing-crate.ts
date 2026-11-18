//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Packing crate: four wooden pieces standing on a bench go into a crate below its rim, so that its lid shuts, only if
// each is laid in lying the right way round.
//
// The crate is 44 cm across inside, 64 long and 31.5 deep, its length running away from where the player starts, its
// lid hinged along its right-hand side at the rim. On the bench stand, each in its own colour and on end, a slab
// (40 x 60 x 10 cm), a bar 10 cm square, an L block (an angle 20 cm each way) and a purple fourth piece, the last three
// 58 cm long. The fourth piece is what the variants change: in v0 a stepped block (three columns 10 cm wide, the middle
// one 20 cm tall, the outer ones 10 cm tall at its foot and at its head: two steps); in v1 a T block (a top 30 cm wide
// on a stem 10 cm square); in v2 a long L block (an angle 30 cm one way and 20 the other). Their end grain is drawn
// darker, so a piece's outline across reads from above at a glance.
//
// The slab lies flat on the crate's floor and fills it 10 cm deep. The 44 x 21.5 cm across left above it the other
// three fill one way, which the fourth piece decides (of the pieces made of four 10 cm squares, only these three pack
// with the bar and the L block in a single pattern: a square block packs two ways, a straight one none):
//     v0  the bar along one side, the stepped block over it with its high step on the bar, the L block along the
//         other side with its arm over the stepped block's low step
//     v1  the bar along one side, the T block standing on its stem with one arm over the bar, the L block along the
//         other side the other way up from v0, its arm along the bottom under the T block's other arm
//     v2  the long L block standing on its leg against one side with its arm lying on the bar, the L block along the
//         other side as in v1, its arm under the end of the long L block's
// Packed so, their tops stand 1.5 cm under the rim and the lid shuts. The pattern may be mirrored left to right or
// turned upside down (the bar then lies on the fourth piece: on the stepped block's low step, on one arm of the T block
// standing on its top, or on the long L block's arm by its leg; and the L block's arm lies under the stepped block's
// high step, or over the T block's other arm or the end of the long L block's), and the slab may go under the other
// three or over them: every one of these has seats, so no packing needs fine placing. Upside down the bar goes in after
// the fourth piece, which it lies on; the right way up the long L block goes in after the bar, which it leans on (put
// in before, it tips over 28 degrees and must be taken out again). Any other order works.
//
// The trap is dropping the pieces in as they stand. On end they stand 26 to 29 cm above the rim and the lid stops on
// them, 19 to 39 degrees of its 100 shut in the three variants. A single piece on end stops it at 19 to 88 degrees;
// it may tip the piece over against the far side, where it still stands 14 to 38 cm proud, and it never lays one down
// or knocks one out. Laid down across the crate a piece is 58 cm long for 44 cm and does
// not go in.
//
// Each piece has a seat at every place it lies in some packing of its variant, which takes it only turned so that it
// fits there, worked out from its cross-section, within 40 degrees (so a piece tilted while facing the crate 15 or 30
// degrees off square still goes in), sets it square, and refuses it if anything is in the way. Of the 24 square
// turns, with the pieces before it packed, the L block goes in 2 (it looks the same both ways), the bar 8 (any turn
// lying along the crate), the stepped block and the T block 2 each (and 2 more in the mirrored place, which leaves no
// room for the L), the long L block 1. Where one piece overhangs another the overhang is 9.5 cm thick, and the pieces
// stand 1 cm apart, so pieces that nest clear each other: the T block stands on its stem alone, its arm half a
// centimetre over the bar; the long L block stands on its leg and on the bar, its arm's end over the L block. The lid
// has five stops 25 degrees apart, so a lid stopped on something rests on it rather than going back open. Masses (kg):
// slab 12, fourth piece 11, L block 8, bar 3, lid 3; the lid's motor gives 12 N m, against the 7 N m the lid weighs
// lying flat.
//
// A player tells the variants apart by the purple piece's end grain on the bench, or by trying: carried to the crate,
// its pale copy drops into a place only lying the way it fits there. A player who has packed one variant knows the
// trick, not the packing. No variant's answer opens another, in any of its eight packings, in any order, and laid in
// any of the turns its pieces look the same in. The bar goes in any way, so it is the L block and the fourth piece that
// must refuse. The stepped block stands on the bench with its steps across it (30 cm across and 20 along), the T and
// long L blocks with their outlines along it (20 across and 30 along). So the stepped block lies in the crate with its
// 30 cm across as it stood, and the T and long L blocks only turned a quarter about their length as well, their 30 cm
// from along the bench to across the crate: the turns that lay the stepped block never lay the other two, nor theirs
// it. Between v1 and v2, a turn that lays the T block on its stem lays the long L block upside down, and one that lays
// the T block on its top lays the long L block the right way up; but the L block's arm lies along the bottom beside the
// T block on its stem and along the top beside the long L block upside down, and the other way about, so the two never
// fit together.

import { defineRoom, level, part, type BodyRef } from '../core/builder.ts';
import { quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const C = 0.1; // the pieces are built on a 10 cm grid
const LEN = 0.58; // the bar, the L block and the fourth piece are 58 cm long
const D = 0.005; // an overhanging part is half a centimetre thinner than the grid, so pieces that nest clear each other
const GAP = 0.01; // between neighbouring pieces side by side, and between a piece and the crate's side
const SLAB: Vec3 = [0.4, C, 0.6];
// The crate inside, its length along z: 44 cm across, 64 long and 31.5 deep: the slab's 10 cm, two rows of 10 cm,
// and 1.5 cm to spare under the lid.
const IN: Vec3 = [4 * C + 4 * GAP, 3 * C + 0.015, 0.64];
const WALL = 0.025;
const RIDGE = 0.02; // the walls' ridged tops: 2 cm tall on a 2.5 cm wall, 58 degrees steep
const FLOOR = 0.09; // the crate's inside floor, on its skids and bottom boards
const RIM = FLOOR + IN[1];
const CX = 0.55, CZ = -0.8; // the crate's middle
const LID_OPEN = 100; // degrees the lid stands open, leaning out past upright
const BENCH: Vec3 = [-0.95, 0.45, -0.8]; // the bench top's middle; it runs along z
const PINE = '#d1aa72', PINE_DARK = '#a77d48', BENCH_WOOD = '#9c7a55';

/** A piece's cross-section, square to its length (local z): cells [x, y] on the grid, counted from its corner. */
type Cells = [number, number][];
const BAR: Cells = [[0, 0]];
const ELL: Cells = [[0, 0], [0, 1], [1, 1]];

/** The cells' middles, in grid units, from the middle of their box. */
function middles(cells: Cells): Vec3[] {
  const nx = Math.max(...cells.map((c) => c[0])) + 1, ny = Math.max(...cells.map((c) => c[1])) + 1;
  return cells.map(([x, y]) => [x + 0.5 - nx / 2, y + 0.5 - ny / 2, 0]);
}
const key = (vs: Vec3[]) => vs.map((v) => v.map((x) => Math.round(x * 2) + 0).join(',')).sort().join(' ');
/** The eight turns that keep a long piece lying along z: end for end or not, then a quarter turn about its length. */
const TURNS: Vec3[] = [0, 180].flatMap((b) => [0, 90, 180, 270].map((a) => [0, b, a] as Vec3));
/** The cross-section a piece turned `rot` shows, from the middle of its box. */
const turned = (cells: Cells, rot: Vec3) => middles(cells).map((v) => rotate(quatFromEuler(rot), v));
/** The turns that bring a piece onto itself (but the turn that does nothing). */
const symmetry = (cells: Cells): Vec3[] => TURNS.slice(1).filter((t) => key(turned(cells, t)) === key(middles(cells)));
/** A turn that lays the piece so it fills `target`, cells [column, row] counted from the corner of their box. */
function turnFor(cells: Cells, target: Cells): Vec3 {
  const t = TURNS.find((rot) => key(turned(cells, rot)) === key(middles(target)));
  if (!t) throw new Error(`no turn of ${JSON.stringify(cells)} fills ${JSON.stringify(target)}`);
  return t;
}
/** Cells mirrored left to right, or turned upside down, within their box. */
const mirrored = (cells: Cells): Cells => cells.map(([c, w]) => [Math.max(...cells.map((x) => x[0])) - c, w] as [number, number]);
const flipped = (cells: Cells): Cells => cells.map(([c, w]) => [c, Math.max(...cells.map((x) => x[1])) - w] as [number, number]);

/**
 * Where a long piece lies in a variant's packing: the cells it fills, counted from the corner of their box, in the
 * crate's 4 x 2 across over or under the slab, with the bar on the right and the pattern the right way up; the middle
 * of its box across the crate; and the words its seats go by, the pattern the right way up and upside down.
 */
interface Place { target: Cells; x: number; ways: [string, string] }
/**
 * A variant: the fourth piece, which is all that changes, and the one pattern in which it, the bar and the L block
 * fill the 4 x 2 across left over or under the slab.
 */
interface Packing {
  /** The fourth piece's name, and the short one its seats go by. */
  name: string; short: string;
  /**
   * Its cross-section, and the blocks it is built of, each [width, height, x, y] across it: x across the bench (toward
   * the crate) and y along it (away from the player) as it stands there, and how it lies turned [0, 0, 0].
   */
  cells: Cells; blocks: number[][];
  bar: Place; fourth: Place; ell: Place;
  /** How far the bar sinks into its high place, on the fourth piece's top, below a full row. */
  sink: number;
}
const VARIANTS: Packing[] = [
  // A stepped block: three columns, the middle one 20 cm tall and the outer ones 9.5 at its foot and at its head, its
  // steps across the bench. The bar under its high step, the L block's arm over its low one.
  {
    name: 'stepped block', short: 'step', cells: [[0, 0], [1, 0], [1, 1], [2, 1]],
    blocks: [[C, C - D, -C, -(C + D) / 2], [C, 2 * C, 0, 0], [C, C - D, C, (C + D) / 2]],
    bar: { target: BAR, x: 0.16, ways: ['low', 'high'] },
    fourth: { target: [[0, 0], [1, 0], [1, 1], [2, 1]], x: 0.05, ways: ['up', 'down'] },
    ell: { target: [[0, 0], [0, 1], [1, 1]], x: -0.11, ways: ['over', 'under'] },
    sink: D,
  },
  // A T block: a top 30 cm wide on a stem 10 cm square, its arms 9.5 cm thick, standing on the bench with its top
  // along the bench and its stem toward the crate. It lies on its stem with one arm over the bar and the other over
  // the L block's arm.
  {
    name: 'T block', short: 'T', cells: [[0, 0], [0, 1], [0, 2], [1, 1]],
    blocks: [[C - D, C, -(C + D) / 2, -C], [2 * C, C, 0, 0], [C - D, C, -(C + D) / 2, C]],
    bar: { target: BAR, x: 0.16, ways: ['low', 'high'] },
    fourth: { target: [[1, 0], [0, 1], [1, 1], [2, 1]], x: 0.05, ways: ['down', 'up'] },
    ell: { target: [[0, 0], [0, 1], [1, 0]], x: -0.11, ways: ['under', 'over'] },
    sink: D,
  },
  // A long L block: an angle 30 cm one way and 20 the other, its arm's end 9.5 cm thick, standing on the bench with
  // its arm along the bench on the crate's side and its leg toward the wall at the near end. It lies on its leg
  // against the crate's side, its arm on the bar, the end of its arm over the L block's arm.
  {
    name: 'long L block', short: 'long L', cells: [[0, 0], [1, 0], [1, 1], [1, 2]],
    blocks: [[C, C, -C / 2, -C], [C, 2 * C, C / 2, -C / 2], [C - D, C, (C + D) / 2, C]],
    bar: { target: BAR, x: 0.05, ways: ['low', 'high'] },
    fourth: { target: [[0, 1], [1, 1], [2, 1], [2, 0]], x: 0.06, ways: ['over', 'under'] },
    ell: { target: [[0, 0], [0, 1], [1, 0]], x: -0.11, ways: ['under', 'over'] },
    sink: 0,
  },
];

export default defineRoom<Packing>({
  id: 'packing-crate',
  number: 155,
  title: 'Packing crate',
  group: 'Building and stacking',
  abilities: ['spatial-cognition'],
  goal: 'Pack all four pieces into the crate and shut its lid.',
  notes: 'The lid swings over from its hinge along one side of the crate and stops on anything standing above the rim. A carried piece can be turned, and tipped over onto any side. In the crate a piece drops into place where it fits, if it lies the way it fits there.',
  palette: 'harbour',
  size: [5, 2.6, 4.6],
  spawn: { at: [-0.1, 1.5], look: [-0.1, 0.35, -0.85] },
  variants: VARIANTS,
  solution: (p): SolutionStep[] => [
    { take: 'slab' },
    { put: 'slab', at: [CX, FLOOR, CZ], rot: [0, 0, 0] },
    { take: 'bar' },
    { put: 'bar', at: [CX + p.bar.x, FLOOR + C, CZ], rot: [0, 0, 0] },
    { take: p.name },
    { put: p.name, at: [CX + p.fourth.x, FLOOR + C, CZ], rot: turnFor(p.cells, p.fourth.target) },
    { take: 'L block' },
    { put: 'L block', at: [CX + p.ell.x, FLOOR + C, CZ], rot: turnFor(ELL, p.ell.target) },
    { click: 'lid', times: 4 },
  ],
  build(r, p) {
    // The crate: bottom boards on two skids, four walls, and battens round the outside, only drawn.
    const OUT: Vec3 = [IN[0] + 2 * WALL, 0, IN[2] + 2 * WALL];
    const batten = (size: Vec3, at: Vec3) => part.box(size, { at, color: PINE_DARK, visualOnly: true });
    /** A wall's ridged top, `length` long along z (or along x, `across`), its middle at its own origin. */
    const ridge = (length: number, across: boolean): Vec3[] => [-1, 1].flatMap((e) => [
      [-WALL / 2, -RIDGE / 2, e * length / 2], [WALL / 2, -RIDGE / 2, e * length / 2], [0, RIDGE / 2, e * length / 2],
    ] as Vec3[]).map(([a, b, c]) => (across ? [c, b, a] : [a, b, c]) as Vec3);
    const crate = r.body({
      name: 'crate', at: [CX, 0, CZ], fixed: true, color: PINE,
      parts: [
        part.box([OUT[0], 0.03, OUT[2]], { at: [0, FLOOR - 0.015, 0] }),
        ...[-1, 1].map((s) => part.box([0.07, FLOOR - 0.03, OUT[2]], { at: [s * (IN[0] / 2 - 0.03), (FLOOR - 0.03) / 2, 0], color: PINE_DARK })),
        ...[-1, 1].map((s) => part.box([WALL, IN[1] - RIDGE, OUT[2]], { at: [s * (IN[0] + WALL) / 2, FLOOR + (IN[1] - RIDGE) / 2, 0] })),
        ...[-1, 1].map((s) => part.box([IN[0], IN[1] - RIDGE, WALL], { at: [0, FLOOR + (IN[1] - RIDGE) / 2, s * (IN[2] + WALL) / 2] })),
        // Each wall's top is a ridge, too steep to set a piece on: a piece aimed at the rim goes in, or nowhere.
        ...[-1, 1].map((s) => part.hull(ridge(OUT[2], false), { at: [s * (IN[0] + WALL) / 2, RIM - RIDGE / 2, 0] })),
        ...[-1, 1].map((s) => part.hull(ridge(IN[0], true), { at: [0, RIM - RIDGE / 2, s * (IN[2] + WALL) / 2] })),
        // Battens: a rail round the top and the bottom of every side, and a post at each corner.
        ...[-1, 1].flatMap((s) => [FLOOR + 0.03, RIM - 0.03].map((y) => batten([0.015, 0.05, OUT[2] + 0.03], [s * (OUT[0] / 2 + 0.0075), y, 0]))),
        ...[-1, 1].flatMap((s) => [FLOOR + 0.03, RIM - 0.03].map((y) => batten([OUT[0], 0.05, 0.015], [0, y, s * (OUT[2] / 2 + 0.0075)]))),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => batten([0.015, IN[1] - 0.11, 0.05], [sx * (OUT[0] / 2 + 0.0075), FLOOR + IN[1] / 2, sz * (OUT[2] / 2 - 0.04)]))),
      ],
    });

    // The lid, hinged along the crate's right-hand side at the rim, built standing open; its own frame is the lid's
    // shut. Five stops from open to shut, so a lid stopped on something rests where it stopped.
    const LID: Vec3 = [OUT[0] + 0.005, 0.022, OUT[2] + 0.01];
    const hingeAt: Vec3 = [CX + OUT[0] / 2, RIM, CZ];
    const lid = r.body({
      name: 'lid', at: hingeAt, rot: [0, 0, -LID_OPEN], mass: 3, color: PINE, angularDamping: 0.5,
      parts: [
        part.box(LID, { at: [-LID[0] / 2, LID[1] / 2, 0] }),
        ...[-1, 1].map((s) => part.box([LID[0] - 0.04, 0.02, 0.06], { at: [-LID[0] / 2, LID[1] + 0.01, s * (LID[2] / 2 - 0.09)], color: PINE_DARK })),
        part.box([0.06, 0.02, LID[2] - 0.24], { at: [-LID[0] / 2, LID[1] + 0.01, 0], color: PINE_DARK }),
      ],
    });
    r.hinge(crate, lid, {
      at: hingeAt, axis: [0, 0, 1], stops: [0, 1, 2, 3, 4].map((k) => (k * LID_OPEN * Math.PI) / 720),
      stiffness: 800, damping: 160, maxForce: 12,
      handle: { name: 'lid', at: [-LID[0] + 0.12, LID[1] / 2, LID[2] / 2], normal: [0, 0, 1], look: 'grip' },
    });

    // The bench along the left, and the four pieces standing on end on it.
    r.body({
      name: 'bench', at: [BENCH[0], 0, BENCH[2]], fixed: true, color: BENCH_WOOD,
      parts: [
        part.box([0.45, 0.05, 2.0], { at: [0, BENCH[1] - 0.025, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, BENCH[1] - 0.05, 0.05], { at: [sx * 0.19, (BENCH[1] - 0.05) / 2, sz * 0.94] }))),
        ...[-1, 1].map((sx) => part.box([0.03, 0.04, 1.9], { at: [sx * 0.19, 0.12, 0] })),
      ],
    });
    const piece = (name: string, color: number, mass: number, parts: PartDef[], at: Vec3, rot: Vec3): BodyRef =>
      r.body({ name, at, rot, mass, color, carry: true, friction: 0.6, restitution: 0, linearDamping: 0.3, angularDamping: 0.6, parts });
    // A long piece from blocks running its length, each [width, height, x, y] across it, its end grain drawn darker
    // so its outline across reads at a glance. The end grain reaches 2 mm into the block, so that none of its faces
    // lies level with whatever a piece stood on end stands on.
    const long = (blocks: number[][], end: string): PartDef[] => blocks.flatMap(([w, h, x, y]) => [
      part.box([w, h, LEN], { at: [x, y, 0] }),
      ...[-1, 1].map((s) => part.box([w, h, 0.006], { at: [x, y, s * (LEN / 2 + 0.001)], color: end, visualOnly: true })),
    ]);
    const top = BENCH[1] + 0.001;
    const UP: Vec3 = [-90, 0, 0]; // on end
    const slab = piece('slab', 5, 12, [part.box(SLAB)], [BENCH[0], top + SLAB[2] / 2, BENCH[2] - 0.6], [-90, 0, -90]);
    const bar = piece('bar', 3, 3, long([[C, C, 0, 0]], '#a9454b'), [BENCH[0], top + LEN / 2, BENCH[2] - 0.05], UP);
    const ell = piece('L block', 2, 8, long([
      [C - D, 2 * C, -(C + D) / 2, 0],
      [C + D, C - D, (C - D) / 2, (C + D) / 2],
    ], '#3a8f80'), [BENCH[0], top + LEN / 2, BENCH[2] + 0.32], UP);
    const fourth = piece(p.name, 4, 11, long(p.blocks, '#5f509e'), [BENCH[0], top + LEN / 2, BENCH[2] + 0.72], UP);

    // Seats in the crate for every way the pieces fill it, each taking its piece only lying the way it fits there,
    // within 40 degrees, and setting it square. The slab fills the bottom or the top; the other three fill the
    // 40 x 20 cm across that is left, in one pattern, mirrored left to right or turned upside down.
    const seat = (name: string, b: BodyRef, cells: Cells, target: Cells | null, at: Vec3) => r.seat({
      name, at: [CX + at[0], at[1], CZ], rot: target ? turnFor(cells, target) : [0, 0, 0], accepts: [b], radius: 0.12,
      orient: { tolerance: 40, symmetry: cells.length ? symmetry(cells) : [[180, 0, 0], [0, 180, 0]] },
    });
    for (const low of [true, false]) {
      const base = low ? FLOOR + C : FLOOR; // the bottom of the two rows: on the slab, or on the floor under it
      const lv = low ? 'on the slab' : 'under the slab';
      seat(`slab ${low ? 'bottom' : 'top'}`, slab, [], null, [0, low ? FLOOR + C / 2 + 0.001 : FLOOR + 2 * C + C / 2 + 0.001, 0]);
      for (const side of [1, -1]) {
        const sd = side > 0 ? 'right' : 'left';
        const way = (place: Place, upside: boolean): Cells => {
          const cells = upside ? flipped(place.target) : place.target;
          return side > 0 ? cells : mirrored(cells);
        };
        // The bar along the long side, on the slab (or the floor), or up on the fourth piece.
        seat(`bar ${sd} ${p.bar.ways[0]} ${lv}`, bar, BAR, BAR, [side * p.bar.x, base + C / 2 + 0.001, 0]);
        seat(`bar ${sd} ${p.bar.ways[1]} ${lv}`, bar, BAR, BAR, [side * p.bar.x, base + C + C / 2 - p.sink + 0.001, 0]);
        for (const upside of [false, true]) {
          seat(`${p.short} ${sd} ${p.fourth.ways[upside ? 1 : 0]} ${lv}`, fourth, p.cells, way(p.fourth, upside), [side * p.fourth.x, base + C + 0.001, 0]);
        }
        for (const upside of [false, true]) {
          seat(`L ${sd} ${p.ell.ways[upside ? 1 : 0]} ${lv}`, ell, ELL, way(p.ell, upside), [side * p.ell.x, base + C + 0.001, 0]);
        }
      }
    }

    const inside = r.zone({ name: 'crate inside', at: [CX, FLOOR + IN[1] / 2, CZ], size: IN, look: 'none' });
    r.goal(level(lid, 2), ...[slab, bar, ell, fourth].map((b) => inside.holds(b)));
  },
});
