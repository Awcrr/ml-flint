//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two-court tilt table: two walled courts side by side on one table on a gimbal, a steel ball in each. Tip the
// table to bring each ball to rest in the ringed cell of its own court.
//
// An outer frame swings on two posts and tips the table towards or away from the player; the table swings inside
// the frame and tips it left or right, five degrees a click, one click each way from level. A grip on each edge
// tips that edge down or up. A peg under the near edge runs in a cross-shaped slot, so the table tips one way at a
// time and only from level: a click on a grip while the table is tipped another way brings it level first, then
// tips it. Each court is a 3 x 3 grid of 0.3 m cells with four low walls, and every tilt rolls both balls: each runs
// until a wall stops it.
//
// The courts come three ways (VARIANTS, with their maps): in each, four walls to a court, a ball and a ring in each,
// and an answer of eight tilts, a different order of the four edges each time. Cells are numbered 1 to 9 from the far
// left, row by row toward the player:
//     v0  the left ball in 4, ringed 6; the right ball in 3, ringed 9
//         right, near, left, far, left, near, right, far
//     v1  the left ball in 6, ringed 1; the right ball in 8, ringed 6
//         far, left, near, left, far, right, near, left
//     v2  the left ball in 3, ringed 9; the right ball in 2, ringed 4
//         near, left, near, right, near, left, far, right
// Each is the one way in eight tilts, none shorter (with tilts whole or levelled after one cell), and each keeps the
// crux: every tilt rolls both balls, so one ball must wait where walls hold it while the other travels, and filling
// one ring first is the trap. (A ball stranded below is stranded for whole tilts: a tilt levelled mid-roll can free
// it, but only at the cost of more tilts than the answer.)
//
// v0. The left ring, the middle of the right column, is walled beside and above, so only a near tilt rolls its ball
// out and only a far tilt from the cell below brings one in; the right ring, the near right corner, is walled above,
// so only a left tilt rolls its ball out. The left ball alone goes home in four tilts (right, near, right, far), but
// that leaves the right ball where it started, seven tilts from home with the left ball to come out again; the right
// ball alone goes home in six, and played first that strands the left ball in the left column, whose two corners are
// walled beside, where it can only run from end to end until the reset. The one way: right brings the left ball
// against the wall beside cell 6, the right ball already at the rim; near drops the left ball to the bottom row and
// the right ball onto the wall under cell 6; left takes the right ball to the wall beside cell 4, the left held by the
// wall beside cell 7; far runs both up to the top row; left takes the right ball into the far left corner, the left
// held by the wall beside cell 1; near runs both down to the bottom row; right runs both along it, the right ball
// home; far takes the left ball up home, the right held by the wall above its ring. So both balls are walked round
// together, one held while the other moves on, and go home on the last two tilts.
//
// v1. The left ring, the far left corner, is open below and to the right, so a near or a right tilt rolls its ball
// out; the right ring, in the right column, is walled beside and below, so only a far tilt does. The left ball alone
// goes home in four tilts (left, near, left, far), and played first that strands the right ball in a bottom corner,
// under a wall, where it can only run along the bottom row; the right ball alone goes home in five, and must come out
// again. The one way: far takes the right ball up to the middle cell, the left held under the wall above it; left
// brings the left ball against the wall beside cell 4 and the right ball to 4; near drops the left ball to the bottom
// row, the right held by the wall under it; left takes it into the corner; far runs the left ball up the left column
// home and the right ball up to 1; right runs both along the top row, the left ball out of its ring again; near drops
// the right ball home, the left held by the wall under it; left brings the left ball back home along the top row, the
// right held by the wall beside its ring. So here it is the left ball that gets home first and has to leave.
//
// v2. The left ring, the near right corner, is open above and to the left; the right ring, in the left column, is
// walled above and beside, so only a near tilt rolls its ball out. The left ball alone goes home in five tilts, and
// played first that strands the right ball in the top row, whose corners are walled below, where it can only run from
// corner to corner; the right ball alone goes home in five and must come out again. The one way: near drops the right
// ball to the middle cell, the left held by the wall under it; left runs the left ball along the top row, the right
// held by the wall beside cell 4; near drops the left ball to 4; right brings it against the wall beside cell 6 and
// the right ball to 6; near drops both to the bottom row and left runs both to its left end; far takes the right ball
// up home, the left held under the wall above it; right runs the left ball home along the bottom row, the right held
// by the wall beside its ring. So both balls are brought together first, and go home one at a time.
//
// No variant's answer opens another or lies on the way to one. Played on another variant, each answer leaves its
// balls where whole tilts can never bring both home until the reset (on v0, v1's in cells 7 and 5 and v2's in 1 and
// 2; on v1, v0's in 5 and 9 and v2's in 6 and 9; on v2, v0's in 5 and 3 and v1's in 1 and 1), and so does any
// sequence of whole tilts: whatever opens one variant leaves each of the others, at that moment, unable to open by
// whole tilts until the reset, so no plan of whole tilts, however long, runs through two variants' answers. Levelling
// the table mid-roll, to catch the balls after exactly one cell, frees them: with such tilts one plan can open two
// variants in no fewer than thirteen tilts, and all three in eighteen, two of them levelled, each within a window of
// about 0.4 s (no plan does it with one). No courts on this table can rule that out. Every layout whose one answer
// stays the shortest with tilts stopped early and one ball a cell ahead of the other, as it must or a timed tap
// shortens it, can still be opened from anywhere levelled tilts take its balls (all 104,208 with an answer of eight
// and three to seven walls a court), so for any three a plan can open one, then the next from wherever its balls lie,
// then the last. Such a plan is worked out from all three variants, and whoever knows all three tells them apart at a
// glance and needs only one answer's eight tilts. The answers start with different tilts, and none is another's with
// the edges swapped round. A player tells the variants apart by looking: each court's walls, where each ball lies and
// which cell is ringed are in plain sight and differ in each; and the first tilt shows how both balls run.
//
// The puzzle needs the two balls to move together, and a person does not wait for the table to settle. Each cell's
// floor is a shallow dish, so a ball at rest sits in the middle of its cell; a tipped ball climbs out of its dish
// and rolls from cell to cell until a wall stops it, and when the table comes level it rolls back into the middle
// of the cell it is in. So a ball always sets off along the middle of a row or column, clear of the walls' ends,
// whose corners would knock a ball running along a wall's face sideways and set it drifting; and levelling the
// table early leaves both balls in whole cells. A table levelled early, or tipped back mid-roll, can still leave the
// two balls a cell apart (one held at a wall, the other still rolling), so these courts come from a search that
// counts such stops as moves: even with any tilt stopped early, and with one ball moving a cell more or less than
// the other on any tilt, the shortest answer is still eight tilts. (All three variants come from that search, run over
// every pair of courts with four walls each, a ball and a ring in each: 1.27 billion.) Each dish is four slabs whose
// tops rise along the diagonals, so a ball rolling along a row is not helped out of its dish across it, and the rims
// stand in by half a wall, so a ball stops as far from the middle of its cell at a rim as at a wall and the two balls
// rock alike.

import { defineRoom, part, volume, type BodyRef, type JointRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

type Edge = 'near' | 'far' | 'left' | 'right';
interface Variant {
  /**
   * The two courts as the player sees them from the start: far edge at the top. Cells sit at odd rows and columns;
   * '|' and '-' between them are walls. Cells are numbered 1 to 9 from the far left, row by row toward the player; o
   * is the ball's cell and R the ringed cell. Each court has four walls.
   */
  left: string[];
  right: string[];
  /** The one shortest answer: the edge each tilt tips down. */
  tilts: Edge[];
}
const VARIANTS: Variant[] = [
  {
    left: [
      '+-+-+-+',
      '|.|. .|', // 1 2 3
      '+ + +-+',
      '|o .|R|', // 4 5 6
      '+ + + +',
      '|.|. .|', // 7 8 9
      '+-+-+-+',
    ],
    right: [
      '+-+-+-+',
      '|. .|o|',
      '+ + + +',
      '|.|. .|',
      '+ +-+-+',
      '|. . R|',
      '+-+-+-+',
    ],
    // Both balls are walked round together, one held by a wall while the other moves on, and go home on the last two
    // tilts (see the header).
    tilts: ['right', 'near', 'left', 'far', 'left', 'near', 'right', 'far'],
  },
  {
    left: [
      '+-+-+-+',
      '|R . .|',
      '+ +-+-+',
      '|.|. o|',
      '+ + + +',
      '|. .|.|',
      '+-+-+-+',
    ],
    right: [
      '+-+-+-+',
      '|. . .|',
      '+ +-+ +',
      '|. .|R|',
      '+-+ +-+',
      '|. o .|',
      '+-+-+-+',
    ],
    // The left ball gets home first and has to leave again with the right ball (see the header).
    tilts: ['far', 'left', 'near', 'left', 'far', 'right', 'near', 'left'],
  },
  {
    left: [
      '+-+-+-+',
      '|. . o|',
      '+ +-+-+',
      '|. .|.|',
      '+-+ + +',
      '|. . R|',
      '+-+-+-+',
    ],
    right: [
      '+-+-+-+',
      '|. o .|',
      '+-+ +-+',
      '|R|. .|',
      '+ +-+ +',
      '|. . .|',
      '+-+-+-+',
    ],
    // Both balls are brought to the left end of the bottom row together, then go home one at a time (see the header).
    tilts: ['near', 'left', 'near', 'right', 'near', 'left', 'far', 'right'],
  },
];

/** The cell (1 to 9) a court's map marks with `mark`. */
const cellOf = ({ court, mark }: { court: string[]; mark: string }): number => {
  for (let cell = 1; cell <= 9; cell++) {
    if (court[2 * Math.floor((cell - 1) / 3) + 1][2 * ((cell - 1) % 3) + 1] === mark) return cell;
  }
  throw new Error(`no ${mark} in the court`);
};

const CELL = 0.3;
const N = 3;
const HALF = (N * CELL) / 2; // half-width of a court, to the middle of its rim
const MID = 0.16; // between the two courts
const CX = HALF + MID / 2; // each court's centre, either side of the table's
const WALL = 0.04, WALL_H = 0.06, RIM_H = 0.065;
const RIM = 0.075, DIV = 0.05; // outer rim and each court's rim along the middle, beyond the court's edge
const IN = WALL / 2; // how far each rim stands in from the court's edge, as a wall stands either side of its line
const WX = CX + HALF + RIM, WZ = HALF + RIM; // the table's outer half-width and half-depth
const TX = 0, TZ = -0.45; // table centre
const Y = 0.86; // the playing surface, at the rims and the middles of the cells' edges
const GAP = 0.13; // between the table's edge and the frame
const BALL = 0.04;
const DISH = trig.tan(deg(2)); // slope of each cell's dish from its middle along a row or a column
const DEEP = (DISH * CELL) / 2; // the middle of a dish below the middles of its edges
// Both gimbal axes run at the height of the balls' centres, where they touch the walls: tipping the table then
// moves a wall a ball rests against straight up or down, never shoving the ball off it.
const AXIS = Y + BALL;
// The shift gate under the near edge: a peg hanging from the table runs in a cross-shaped slot in a fixed plate,
// so the table tips about one axis at a time and only from level.
const PEG_X = 0, PEG_Z = WZ - 0.13; // where the peg hangs, from the table's centre
const GATE_Y = 0.45; // the plate's height
const SLOT = 0.026; // slot width; the peg is 2 cm square, and 3 mm either side lets the next tilt start before the table is quite level
const REACH = 0.065; // how far each arm of the cross runs from the centre
const STOPS = [-5, 0, 5].map(deg);
const DECK = '#fbeee4', INNER = '#c9826b', STEEL = '#9aa3ad', GOAL = '#4fa8b8';

/** Length of a wall hull along its run. */
const spanOf = (pts: Vec3[]) => Math.max(...pts.map((p) => Math.max(Math.abs(p[0]), Math.abs(p[2])))) * 2;

/** Centre of a court's cell (1 to 9), in table coordinates. */
const cellAt = (cx: number, n: number): [number, number] => {
  const c = (n - 1) % 3, r = Math.floor((n - 1) / 3);
  return [cx - HALF + (c + 0.5) * CELL, -HALF + (r + 0.5) * CELL];
};

/** Height of a dish's floor at (u, w) from the middle of its cell. */
const dishAt = (u: number, w: number) => -DEEP + DISH * (Math.abs(u) + Math.abs(w));

/**
 * A court's walls from its map, joining runs of wall along a line into one piece. Each end stops a few millimetres
 * short of the far face of the wall it meets, so no two faces lie flush, and narrows a little over its last few
 * centimetres.
 */
function walls(map: string[], cx: number): PartDef[] {
  const out: PartDef[] = [];
  const end = WALL / 2 - 0.006;
  const t = WALL / 2, c = 0.002, l = 0.03, hh = WALL_H / 2;
  const run = (horizontal: boolean, line: number, from: number, to: number) => {
    const fixed = -HALF + line * CELL;
    const a = -HALF + from * CELL - end, b = -HALF + to * CELL + end;
    const mid = (a + b) / 2, u = (b - a) / 2;
    const plan = [[-u, -t + c], [-u + l, -t], [u - l, -t], [u, -t + c], [u, t - c], [u - l, t], [-u + l, t], [-u, t - c]];
    const pts = plan.flatMap(([along, across]) => [-hh, hh].map((y): Vec3 => (horizontal ? [along, y, across] : [across, y, along])));
    out.push(part.hull(pts, { at: horizontal ? [cx + mid, hh, fixed] : [cx + fixed, hh, mid], color: INNER }));
  };
  // Horizontal walls lie on even map rows, between cell rows; vertical walls on even map columns.
  for (let line = 1; line < N; line++) {
    let start = -1;
    for (let c = 0; c <= N; c++) {
      const on = c < N && map[2 * line][2 * c + 1] === '-';
      if (on && start < 0) start = c;
      if (!on && start >= 0) { run(true, line, start, c); start = -1; }
    }
    start = -1;
    for (let r = 0; r <= N; r++) {
      const on = r < N && map[2 * r + 1][2 * line] === '|';
      if (on && start < 0) start = r;
      if (!on && start >= 0) { run(false, line, start, r); start = -1; }
    }
  }
  return out;
}

/**
 * A court's floor: a dish in each cell, the union of four slabs over the whole cell whose tops rise along the
 * diagonals. Lowest in the middle, it is level with the rims where a row or column crosses into the next cell and
 * a little higher at the corners, under the walls or between dishes where no ball runs.
 */
function dishes(cx: number): PartDef[] {
  const out: PartDef[] = [];
  const h = CELL / 2, B = -0.03;
  for (let n = 1; n <= 9; n++) {
    const [x, z] = cellAt(cx, n);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const pts: Vec3[] = [];
      for (const u of [-h, h]) for (const w of [-h, h]) pts.push([u, B, w], [u, -DEEP + DISH * (a * u + b * w), w]);
      out.push(part.hull(pts, { at: [x, 0, z], color: DECK }));
    }
  }
  return out;
}

/** The ring painted round a court's home cell, lying on its dish. */
function ring(cx: number, n: number): PartDef[] {
  const [x, z] = cellAt(cx, n);
  const R = 0.1, K = 16;
  return Array.from({ length: K }, (_, i) => {
    const a = ((i + 0.5) / K) * 2 * Math.PI, u = R * trig.cos(a), w = R * trig.sin(a);
    return part.box([0.018, 0.002, (2 * Math.PI * R) / K + 0.004], {
      at: [x + u, dishAt(u, w) + 0.0015, z + w], rot: [0, (-a * 180) / Math.PI, 0], color: GOAL, visualOnly: true,
    });
  });
}

/** The fixed plate of the shift gate, in the stand's coordinates. */
function gate(): PartDef[] {
  const out: PartDef[] = [];
  const edge = REACH + 0.02, block = edge - SLOT / 2, mid = (SLOT / 2 + edge) / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    out.push(part.box([block, 0.04, block], { at: [PEG_X + sx * mid, GATE_Y, PEG_Z + sz * mid] }));
    out.push(part.box([0.02, GATE_Y - 0.02, 0.02], { at: [PEG_X + sx * 0.055, (GATE_Y - 0.02) / 2, PEG_Z + sz * 0.055] }));
  }
  for (const s of [-1, 1]) {
    out.push(part.box([0.02, 0.04, SLOT], { at: [PEG_X + s * (REACH + 0.01), GATE_Y, PEG_Z] }));
    out.push(part.box([SLOT, 0.04, 0.02], { at: [PEG_X, GATE_Y, PEG_Z + s * (REACH + 0.01)] }));
  }
  return out;
}

export default defineRoom<Variant>({
  id: 'two-court-tilt-table',
  number: 167,
  title: 'Two-court tilt table',
  group: 'Rolling balls',
  abilities: ['spatial-cognition', 'planning'],
  goal: 'Bring each ball to rest in the ringed cell of its own court.',
  notes: 'Each grip tips its edge of the table down or up, one click each way from level; tipped another way, the table comes level before that edge goes down. A peg under the near edge runs in a cross-shaped slot. Both balls are on the one table, and each cell is a shallow dish.',
  palette: 'sherbet',
  size: [6, 3, 6],
  spawn: { at: [0, 1.15], look: [0, 0.5, -0.5] },
  variants: VARIANTS,
  // One click on the grip of each edge in turn (see the header for what each tilt does).
  solution: ({ tilts }): SolutionStep[] => tilts.map((edge) => ({ click: `${edge} edge`, times: 1 })),
  build(r, { left, right }) {
    const START = [cellOf({ court: left, mark: 'o' }), cellOf({ court: right, mark: 'o' })];
    const HOME = [cellOf({ court: left, mark: 'R' }), cellOf({ court: right, mark: 'R' })];
    const FX = WX + GAP, FZ = WZ + GAP; // inner half-sizes of the frame
    const BAR = 0.05;
    const P = FX + BAR + 0.06; // the posts' centres

    // Two posts on a floor beam, holding the frame's pivots. The beam is let 2 cm into the floor, so its sides meet
    // the floor square.
    const stand = r.body({
      name: 'stand', at: [TX, 0, TZ], fixed: true,
      parts: [
        part.box([2 * P + 0.2, 0.08, 0.16], { at: [0, 0.02, 0] }),
        ...[-1, 1].map((s) => part.box([0.08, Y + 0.05, 0.1], { at: [s * P, (Y + 0.05) / 2, 0] })),
        // The shift gate: four corner blocks and four end stops leave a cross-shaped slot, on four legs.
        ...gate(),
      ],
    });

    // The frame: a ring round the table, pinned to the posts on the left-right axis. Frame and table are heavy and
    // their motors stiff, so the balls' weight cannot lean the table.
    const frame = r.body({
      name: 'frame', at: [TX, Y, TZ], mass: 300, role: 'worked',
      parts: [
        ...[-1, 1].map((s) => part.box([2 * (FX + BAR), 0.05, BAR], { at: [0, -0.015, s * (FZ + BAR / 2)] })),
        ...[-1, 1].map((s) => part.box([BAR, 0.05, 2 * FZ], { at: [s * (FX + BAR / 2), -0.015, 0] })),
        ...[-1, 1].map((s) => part.cylinder(0.014, P - FX - BAR, { at: [s * (FX + BAR + (P - FX - BAR) / 2), AXIS - Y, 0], rot: [0, 0, 90], visualOnly: true })),
        ...[-1, 1].map((s) => part.cylinder(0.014, GAP, { at: [0, AXIS - Y, s * (WZ + GAP / 2)], rot: [90, 0, 0], visualOnly: true })),
      ],
    });
    const pitch = r.hinge(stand, frame, {
      at: [TX, AXIS, TZ], axis: [1, 0, 0], stops: STOPS, start: 1,
      stiffness: 2e7, damping: 3e6, maxForce: 600, handle: false,
    });

    // The table: the two courts' dished floors and a strip between them, a rim round each court, and the walls.
    const RH = RIM_H + 0.03; // rims run down to the floor's underside
    const solid: PartDef[] = [
      ...dishes(-CX), ...dishes(CX),
      part.box([2 * (CX - HALF), 0.03, 2 * HALF], { at: [0, -0.015, 0], color: DECK }),
      // The outer rim.
      ...[-1, 1].map((s) => part.box([2 * WX, RH, RIM + IN], { at: [0, RH / 2 - 0.03, s * (WZ - (RIM + IN) / 2)] })),
      ...[-1, 1].map((s) => part.box([RIM + IN, RH, 2 * HALF], { at: [s * (WX - (RIM + IN) / 2), RH / 2 - 0.03, 0] })),
      // Each court's rim along the middle of the table.
      ...[-1, 1].map((s) => part.box([DIV + IN, RH, 2 * HALF], { at: [s * (CX - HALF - (DIV - IN) / 2), RH / 2 - 0.03, 0] })),
      ...walls(left, -CX),
      ...walls(right, CX),
      // The peg that runs in the shift gate.
      part.box([0.02, Y - 0.03 - (GATE_Y - 0.15), 0.02], { at: [PEG_X, (-0.03 + GATE_Y - 0.15 - Y) / 2, PEG_Z] }),
    ];
    // A ballast plate under the floor puts the table's centre of mass on both pivots, so the motors hold it level
    // without a lean a ball would slowly roll down. (A dish slab is near enough a 0.3 x 0.03 x 0.3 box.)
    const ballast: Vec3 = [0.3, 0.02, 0.3];
    const vol = (p: PartDef) => {
      if (p.shape.kind !== 'hull') return volume(p.shape);
      return p.shape.points.length === 8 ? CELL * CELL * 0.03 : WALL * WALL_H * spanOf(p.shape.points);
    };
    const moment = (i: 0 | 2) => solid.reduce((m, p) => m + vol(p) * p.at[i], 0);
    const bv = ballast[0] * ballast[1] * ballast[2];
    solid.push(part.box(ballast, { at: [-moment(0) / bv, -0.03 - ballast[1] / 2, -moment(2) / bv] }));
    const table = r.body({
      name: 'table', at: [TX, Y, TZ], mass: 600, role: 'worked', friction: 0.5,
      parts: [...solid, ...ring(-CX, HOME[0]), ...ring(CX, HOME[1])],
    });
    const roll = r.hinge(frame, table, {
      at: [TX, AXIS, TZ], axis: [0, 0, 1], stops: STOPS, start: 1,
      stiffness: 2e7, damping: 3e6, maxForce: 300, handle: false,
    });
    r.shiftGate(pitch, roll);
    // A grip at each edge: a left click tips that edge down. The near and far grips stand on the rim, clear of the
    // pins the table turns on.
    const grip = (name: string, joint: JointRef, sign: 1 | -1, at: Vec3, normal: Vec3) =>
      r.handle(table, joint, { name, sign, at, normal, along: normal[0] ? [0, 0, 1] : [1, 0, 0] });
    grip('near edge', pitch, 1, [0, RIM_H, WZ - RIM / 2], [0, 1, 0]);
    grip('far edge', pitch, -1, [0, RIM_H, -WZ + RIM / 2], [0, 1, 0]);
    grip('right edge', roll, -1, [WX, RIM_H / 2, 0], [1, 0, 0]);
    grip('left edge', roll, 1, [-WX, RIM_H / 2, 0], [-1, 0, 0]);

    // A steel ball in each court, in the middle of the cell its map marks. Rolling resistance (angular damping) settles
    // a ball in its dish within a couple of seconds of the table coming level.
    const steel = (name: string, cx: number, n: number): BodyRef => {
      const [x, z] = cellAt(cx, n);
      return r.ball({ name, at: [TX + x, Y - DEEP + BALL + 0.001, TZ + z], radius: BALL, mass: 2, color: STEEL, linearDamping: 0.05, angularDamping: 3 });
    };
    const leftBall = steel('left ball', -CX, START[0]);
    const rightBall = steel('right ball', CX, START[1]);

    // The rings, round the cells the maps mark. Tall enough to hold a ball with the table tipped either way.
    const home = (name: string, cx: number, n: number) => {
      const [x, z] = cellAt(cx, n);
      return r.zone({ name, at: [TX + x, Y + BALL, TZ + z], size: [0.26, 0.3, 0.26], look: 'none' });
    };
    r.goal(home('left ring', -CX, HOME[0]).holds(leftBall), home('right ring', CX, HOME[1]).holds(rightBall));
  },
});
