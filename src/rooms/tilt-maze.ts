//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tilt maze: a ball rolls about a square table on a gimbal. Tip the table to roll it into the cup.
//
// An outer frame swings on two posts and tips the table towards or away from the player; the table swings
// inside the frame and tips it left or right. A grip on each edge tips that edge down or up, four degrees a
// click. A peg under the near edge runs in a cross-shaped slot, so the table tips one way at a time and only
// from level: a click on a grip while the table is tipped another way brings it level first, then tips it. A
// tipped ball rolls until a wall stops it, so it comes to rest only against walls.
//
// The cup is a pit in the middle of the table, walled on three sides; its mouth opens onto a short lane, walled
// in, whose only way in is a hanging flap across it beside the mouth. The flap leans on a stop bar: a ball
// pushing from outside swings it up and rolls under, but a ball coming back presses it against the stop.
// Nothing else stops a ball beside the cup's mouth, so the ball has to go through the flap first, run to the far
// end of the lane, and come back against the flap's back before it can be tipped into the cup. Getting the ball
// to the flap at all takes most of the way round the maze.
//
// Three variants, each its own maze: the table, the cup, the flap, the ball and the thirteen lengths of wall are
// the same, but the walls stand elsewhere, the cup's mouth faces another way, the lane and its flap lie on another
// side of the cup and the ball starts in another corner, so the answer, the order of tilts, changes:
//     v0  the mouth on the far side, the flap on its left letting a ball rightwards, the ball near left. Right,
//         far, left, far, right, far, left, near, right, far; right through the flap, left back onto it, near in.
//     v1  the mouth on the near side, the flap on its left letting a ball rightwards, the ball far left. Near,
//         right, far, right, near, left, far, right, near; right through the flap, left back onto it, far in.
//     v2  the mouth on the left, the flap above it letting a ball down the page, the ball near right. Far, left,
//         near, left, near, left, far, right, near, left; near through the flap, far back onto it, right in.
// A player tells them apart at a glance, by the cup's open side, the flap and the ball's corner, all in view from the
// start, and then reads the maze. The crux stands in each: the lane is walled in, so with the flap held shut no order
// of tilts reaches the cup; and a flap is reached only by a run that ends beside it or goes straight through it, never
// by tipping the table as the ball rolls past. No variant's answer opens another: played on another maze, each leaves
// the ball against a wall two or more cells from that maze's flap, and opens it at no pace of clicking; nor does any
// answer with one click left out, added, changed or two swapped, nor one played after another's without a reset. Nor
// does one order of tilts open all three without looking at the table: the mazes come from a search over all three
// at once, and the shortest order that opens every one of them without a reset is 29 tilts, against 12 or 13 for one
// answer (20 to 23 for any two). In no answer, on its own maze or another, does a ball
// pressed against a wall roll along it into the end of the next wall on that line: the knock it gets there can send it
// sideways down another lane.

import { defineRoom, part, volume, type BodyRef, type JointRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// Each variant's maze as the player sees it from the start: far edge at the top. Cells sit at odd rows and
// columns; '|' and '-' between them are walls. The flap is drawn as the way it lets a ball by ('^' up the page,
// 'v' down, '<' left, '>' right), C is the cup and S the ball; those three are placed by hand below. `route` is
// the answer: the edges tipped down in turn, one left click on each grip.
type Grip = 'near' | 'far' | 'left' | 'right';
interface Variant { maze: string[]; route: Grip[] }
const VARIANTS: Variant[] = [
  {
    maze: [
      '+-+-+-+-+-+',
      '|. . . . .|',
      '+ +-+-+-+ +',
      '|.|.>. .|.|',
      '+ + + +-+ +',
      '|. .|C|. .|',
      '+-+-+-+ +-+',
      '|. . .|. .|',
      '+ + + + + +',
      '|S . . . .|',
      '+-+-+-+-+-+',
    ],
    // Right along the near rim; up to a short wall; left to a short wall; up to the lane's wall; right to the rim;
    // up the right side; left along the far rim; down to a long wall; right to the cup's wall; up beside the flap;
    // right through it to the lane's end; back left against it; down into the cup.
    route: ['right', 'far', 'left', 'far', 'right', 'far', 'left', 'near', 'right', 'far', 'right', 'left', 'near'],
  },
  {
    maze: [
      '+-+-+-+-+-+',
      '|S|. . . .|',
      '+ + + + + +',
      '|. .|. . .|',
      '+-+-+-+ + +',
      '|. .|C|. .|',
      '+ + + +-+ +',
      '|.|.>. .|.|',
      '+ +-+-+-+ +',
      '|. . . . .|',
      '+-+-+-+-+-+',
    ],
    // Down to a long wall; right to a short wall; up to the rim; right along the far rim; down the right side;
    // left along the near rim; up to the long wall it met first; right to the cup's wall; down beside the flap;
    // right through it to the lane's end; back left against it; up into the cup.
    route: ['near', 'right', 'far', 'right', 'near', 'left', 'far', 'right', 'near', 'right', 'left', 'far'],
  },
  {
    maze: [
      '+-+-+-+-+-+',
      '|. . . . .|',
      '+ +-+ + + +',
      '|.|. . . .|',
      '+ +v+-+-+-+',
      '|.|. C|. .|',
      '+ + +-+ + +',
      '|.|.|. . .|',
      '+ +-+ +-+ +',
      '|. . .|. S|',
      '+-+-+-+-+-+',
    ],
    // Up to a long wall; left to the cup's wall; down to a short wall; left to a short wall; down to the rim; left
    // along the near rim; up the left side; right along the far rim; down to the long wall it met first; left
    // beside the flap; down through it to the lane's end; back up against it; right into the cup.
    route: ['far', 'left', 'near', 'left', 'near', 'left', 'far', 'right', 'near', 'left', 'near', 'far', 'right'],
  },
];

const CELL = 0.3;
const N = 5;
const HALF = (N * CELL) / 2; // inner half-width of the table
const RIM = 0.05;
const TX = 0, TZ = -0.4; // table centre
const Y = 0.86; // the playing surface
const WALL = 0.04, WALL_H = 0.06, RIM_H = 0.065;
const GAP = 0.13; // between the table's edge and the frame
const BALL = 0.04;
// Both gimbal axes run at the height of the ball's centre, where it touches the walls: tipping the table then
// moves a wall the ball rests against straight up or down, never shoving the ball off it.
const AXIS = Y + BALL;
// The shift gate under the near edge: a peg hanging from the table runs in a cross-shaped slot in a fixed
// plate, so the table tips about one axis at a time and only from level.
const PEG_X = 0.4, PEG_Z = 0.68; // where the peg hangs, from the table's centre
const GATE_Y = 0.45; // the plate's height
const SLOT = 0.021; // slot width; the peg is 2 cm square
const REACH = 0.08; // how far each arm of the cross runs from the centre
const PIT = 0.06; // depth of the cup below the surface
const STOPS = [-8, -4, 0, 4, 8].map(deg);
const AXLE = 0.13, LEN = 0.12, LEAN = 15; // the flap: axle height, length, and lean at rest (degrees)

/** Length of a wall hull along its run. */
const spanOf = (pts: Vec3[]) => Math.max(...pts.map((p) => Math.max(Math.abs(p[0]), Math.abs(p[2])))) * 2;

/** Centre of cell (column, row) in table coordinates. */
const cellAt = (c: number, r: number): [number, number] => [-HALF + (c + 0.5) * CELL, -HALF + (r + 0.5) * CELL];

/**
 * Walls from the map, joining runs of wall along a line into one piece. Each end stops a few millimetres short
 * of the far face of the wall it meets, so no two faces lie flush, and narrows a little over its last few
 * centimetres: a ball rolling along the line of a wall's face meets the end on a slope instead of a square
 * corner, which would knock it sideways.
 */
function walls(maze: readonly string[]): PartDef[] {
  const out: PartDef[] = [];
  const end = WALL / 2 - 0.006;
  const t = WALL / 2, c = 0.002, l = 0.03, hh = WALL_H / 2;
  const run = (horizontal: boolean, line: number, from: number, to: number) => {
    const fixed = -HALF + line * CELL;
    const a = -HALF + from * CELL - end, b = -HALF + to * CELL + end;
    const mid = (a + b) / 2, u = (b - a) / 2;
    const plan = [[-u, -t + c], [-u + l, -t], [u - l, -t], [u, -t + c], [u, t - c], [u - l, t], [-u + l, t], [-u, t - c]];
    const pts = plan.flatMap(([along, across]) => [-hh, hh].map((y): Vec3 => (horizontal ? [along, y, across] : [across, y, along])));
    out.push(part.hull(pts, { at: horizontal ? [mid, hh, fixed] : [fixed, hh, mid] }));
  };
  // Horizontal walls lie on even map rows, between cell rows; vertical walls on even map columns.
  for (let line = 1; line < N; line++) {
    let start = -1;
    for (let c = 0; c <= N; c++) {
      const on = c < N && maze[2 * line][2 * c + 1] === '-';
      if (on && start < 0) start = c;
      if (!on && start >= 0) { run(true, line, start, c); start = -1; }
    }
    start = -1;
    for (let r = 0; r <= N; r++) {
      const on = r < N && maze[2 * r + 1][2 * line] === '|';
      if (on && start < 0) start = r;
      if (!on && start >= 0) { run(false, line, start, r); start = -1; }
    }
  }
  return out;
}

/**
 * The marks on a map: the ball's start cell (a corner), and the flap: the middle of the line it hangs on, in
 * table coordinates, and the way it lets a ball by. The cup is always the middle cell.
 */
function marks(maze: readonly string[]): { start: [number, number]; flapAt: [number, number]; pass: [number, number] } {
  let start: [number, number] | undefined, flapAt: [number, number] | undefined, pass: [number, number] | undefined;
  maze.forEach((line, mapRow) => [...line].forEach((glyph, mapColumn) => {
    if (glyph === 'S') start = [(mapColumn - 1) / 2, (mapRow - 1) / 2];
    if (glyph === '^' || glyph === 'v') {
      flapAt = [cellAt((mapColumn - 1) / 2, 0)[0], -HALF + (mapRow / 2) * CELL];
      pass = [0, glyph === '^' ? -1 : 1];
    }
    if (glyph === '<' || glyph === '>') {
      flapAt = [-HALF + (mapColumn / 2) * CELL, cellAt(0, (mapRow - 1) / 2)[1]];
      pass = [glyph === '>' ? 1 : -1, 0];
    }
  }));
  if (!start || !flapAt || !pass || maze[N][N] !== 'C') throw new Error('a maze needs S, a flap, and C in the middle');
  return { start, flapAt, pass };
}

/** The fixed plate of the shift gate, in the stand's coordinates. */
function gate(): PartDef[] {
  const out: PartDef[] = [];
  const edge = REACH + 0.02, block = edge - SLOT / 2, mid = (SLOT / 2 + edge) / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    out.push(part.box([block, 0.04, block], { at: [PEG_X + sx * mid, GATE_Y, PEG_Z + sz * mid] }));
    out.push(part.box([0.02, GATE_Y - 0.02, 0.02], { at: [PEG_X + sx * 0.06, (GATE_Y - 0.02) / 2, PEG_Z + sz * 0.06] }));
  }
  for (const s of [-1, 1]) {
    out.push(part.box([0.02, 0.04, SLOT], { at: [PEG_X + s * (REACH + 0.01), GATE_Y, PEG_Z] }));
    out.push(part.box([SLOT, 0.04, 0.02], { at: [PEG_X, GATE_Y, PEG_Z + s * (REACH + 0.01)] }));
  }
  return out;
}

export default defineRoom<Variant>({
  id: 'tilt-maze',
  number: 21,
  title: 'Tilt maze',
  group: 'Rolling balls',
  abilities: ['combined-mechanisms', 'spatial-cognition', 'planning'],
  goal: 'Roll the ball into the cup in the middle of the table.',
  notes: 'Each grip tips its edge of the table down or up; tipped another way, the table comes level before that edge goes down. A peg under the near edge runs in a cross-shaped slot. The flap hangs from an axle and leans on a stop bar.',
  palette: 'sunroom',
  size: [6, 3, 6],
  spawn: { at: [0, 1.0], look: [0, 0.62, -0.35] },
  variants: VARIANTS,
  solution: (v) => v.route.map((edge) => ({ click: `${edge} edge`, times: 1 })),
  build(r, v) {
    const W = HALF + RIM; // outer half-width of the table
    const F = W + GAP; // inner half-width of the frame
    const BAR = 0.05;
    const P = F + BAR + 0.06; // the posts' centres

    // Two posts on a floor beam, holding the frame's pivots.
    const stand = r.body({
      name: 'stand', at: [TX, 0, TZ], fixed: true,
      parts: [
        part.box([2 * P + 0.2, 0.06, 0.16], { at: [0, 0.03, 0] }),
        ...[-1, 1].map((s) => part.box([0.08, Y + 0.05, 0.1], { at: [s * P, (Y + 0.05) / 2, 0] })),
        // The shift gate: four corner blocks and four end stops leave a cross-shaped slot, on four legs.
        ...gate(),
      ],
    });

    // The frame: a square ring round the table, pinned to the posts on the left-right axis. Frame and table are
    // heavy and their motors stiff, so the ball's weight cannot lean the table and set a resting ball creeping.
    const frame = r.body({
      name: 'frame', at: [TX, Y, TZ], mass: 300, role: 'worked',
      parts: [
        ...[-1, 1].map((s) => part.box([2 * (F + BAR), 0.05, BAR], { at: [0, -0.015, s * (F + BAR / 2)] })),
        ...[-1, 1].map((s) => part.box([BAR, 0.05, 2 * F], { at: [s * (F + BAR / 2), -0.015, 0] })),
        ...[-1, 1].map((s) => part.cylinder(0.014, P - F - BAR, { at: [s * (F + BAR + (P - F - BAR) / 2), AXIS - Y, 0], rot: [0, 0, 90], visualOnly: true })),
        ...[-1, 1].map((s) => part.cylinder(0.014, GAP, { at: [0, AXIS - Y, s * (W + GAP / 2)], rot: [90, 0, 0], visualOnly: true })),
      ],
    });
    const pitch = r.hinge(stand, frame, {
      at: [TX, AXIS, TZ], axis: [1, 0, 0], stops: STOPS, start: 2,
      stiffness: 2e7, damping: 3e6, maxForce: 600, handle: false,
    });

    // The table: a floor with a pit in the middle cell, a rim, and the maze walls.
    const [cx, cz] = cellAt(2, 2);
    const { start, flapAt: [fx, fz], pass: [passX, passZ] } = marks(v.maze);
    // The flap's axle runs along the line it hangs on: across the page for a flap a ball passes up or down it.
    const [axleAlongX, axleAlongZ] = [Math.abs(passZ), Math.abs(passX)];
    const axleRot: Vec3 = passZ !== 0 ? [0, 0, 90] : [90, 0, 0];
    const h = CELL / 2 - WALL / 2; // the pit's half-width: the cup cell inside its walls
    // The floor is four pieces round the pit, drawn without the ink line round each, which would draw the joins
    // between them across the table as cracks. Drawn-only strips under the rim ink the table's edge instead, and
    // drawn-only covers lie over the joins, flush with the floor.
    const floorColor = '#f6ead2';
    const floor = (x0: number, x1: number, z0: number, z1: number) =>
      part.box([x1 - x0, 0.03, z1 - z0], { at: [(x0 + x1) / 2, -0.015, (z0 + z1) / 2], color: floorColor, unlined: true });
    // The strips under the rim stop a little short of its inner face, so their ink stays hidden under it.
    const edgeWidth = RIM - 0.006;
    const floorEdges: PartDef[] = [-1, 1].flatMap((s) => [
      part.box([2 * W, 0.03, edgeWidth], { at: [0, -0.015, s * (W - edgeWidth / 2)], color: floorColor, visualOnly: true }),
      part.box([edgeWidth, 0.03, 2 * W], { at: [s * (W - edgeWidth / 2), -0.015, 0], color: floorColor, visualOnly: true }),
    ]);
    // The joins run along the pit's near and far edges, out from either side of it, clear of the cup's coloured rim.
    const joinFrom = h + 0.012, joinTo = W - 0.01;
    const floorJoins: PartDef[] = [-1, 1].flatMap((sx) => [-1, 1].map((sz) =>
      part.box([joinTo - joinFrom, 0.01, 0.03], { at: [cx + sx * (joinFrom + joinTo) / 2, -0.005, cz + sz * h], color: floorColor, visualOnly: true, unlined: true })));
    const cupColor = 2;
    const solid: PartDef[] = [
      floor(-W, W, -W, cz - h),
      floor(-W, W, cz + h, W),
      floor(-W, cx - h, cz - h, cz + h),
      floor(cx + h, W, cz - h, cz + h),
      // The cup: a pit below the floor.
      part.box([2 * h + 0.02, 0.01, 2 * h + 0.02], { at: [cx, -PIT - 0.005, cz], color: cupColor }),
      ...[-1, 1].map((s) => part.box([0.01, PIT, 2 * h + 0.02], { at: [cx + s * (h + 0.005), -PIT / 2, cz], color: cupColor })),
      ...[-1, 1].map((s) => part.box([2 * h, PIT, 0.01], { at: [cx, -PIT / 2, cz + s * (h + 0.005)], color: cupColor })),
      // The rim.
      ...[-1, 1].map((s) => part.box([2 * W, RIM_H, RIM], { at: [0, RIM_H / 2, s * (HALF + RIM / 2)] })),
      ...[-1, 1].map((s) => part.box([RIM, RIM_H, 2 * HALF], { at: [s * (HALF + RIM / 2), RIM_H / 2, 0] })),
      ...walls(v.maze),
      // The peg that runs in the shift gate.
      part.box([0.02, Y - 0.03 - (GATE_Y - 0.15), 0.02], { at: [PEG_X, (-0.03 + GATE_Y - 0.15 - Y) / 2, PEG_Z] }),
    ];
    // A ballast plate under the floor puts the table's centre of mass on both pivots, so the motors hold it
    // level without a lean the ball would slowly roll down. Where it goes depends on the walls; in each maze it
    // lands clear of the pit, where it would hold a ball up short of the cup's floor.
    const ballast: Vec3 = [0.3, 0.02, 0.3];
    const vol = (p: PartDef) => (p.shape.kind === 'hull' ? WALL * WALL_H * spanOf(p.shape.points) : volume(p.shape));
    const moment = (i: 0 | 2) => solid.reduce((m, p) => m + vol(p) * p.at[i], 0);
    const bv = ballast[0] * ballast[1] * ballast[2];
    solid.push(part.box(ballast, { at: [-moment(0) / bv, -0.03 - ballast[1] / 2, -moment(2) / bv] }));
    const table = r.body({
      name: 'table', at: [TX, Y, TZ], mass: 600, role: 'worked', friction: 0.5,
      parts: [
        ...solid,
        ...floorEdges,
        ...floorJoins,
        // The flap's axle on two posts, and the stop bar it leans on.
        ...[-1, 1].map((s) => part.box([0.02, AXLE - WALL_H + 0.01, 0.02], { at: [fx + s * CELL / 2 * axleAlongX, (AXLE + WALL_H) / 2 + 0.005, fz + s * CELL / 2 * axleAlongZ], visualOnly: true })),
        part.cylinder(0.007, CELL, { at: [fx, AXLE, fz], rot: axleRot, visualOnly: true }),
        part.cylinder(0.006, CELL, { at: [fx - 0.006 * passX, AXLE - 0.025, fz - 0.006 * passZ], rot: axleRot, visualOnly: true }),
      ],
    });
    const roll = r.hinge(frame, table, {
      at: [TX, AXIS, TZ], axis: [0, 0, 1], stops: STOPS, start: 2,
      stiffness: 2e7, damping: 3e6, maxForce: 300, handle: false,
    });
    r.shiftGate(pitch, roll);
    // A grip at each edge: a left click tips that edge down.
    const grip = (name: string, joint: JointRef, sign: 1 | -1, at: Vec3, normal: Vec3) =>
      r.handle(table, joint, { name, sign, at, normal, along: normal[0] ? [0, 0, 1] : [1, 0, 0] });
    grip('near edge', pitch, 1, [-0.35, RIM_H / 2, W], [0, 0, 1]);
    grip('far edge', pitch, -1, [-0.35, RIM_H / 2, -W], [0, 0, -1]);
    grip('right edge', roll, -1, [W, RIM_H / 2, 0], [1, 0, 0]);
    grip('left edge', roll, 1, [-W, RIM_H / 2, 0], [-1, 0, 0]);

    // The flap across the lane by the cup's mouth. It hangs from an axle on two posts, leaning the way it lets a
    // ball by against a stop bar, so it swings further that way but never back.
    const lean = deg(LEAN);
    const flapWidth = CELL - WALL - 0.01;
    const flap = r.body({
      name: 'flap', at: [TX + fx + (LEN / 2) * trig.sin(lean) * passX, Y + AXLE - (LEN / 2) * trig.cos(lean), TZ + fz + (LEN / 2) * trig.sin(lean) * passZ],
      rot: passZ !== 0 ? [-passZ * LEAN, 0, 0] : [0, 0, passX * LEAN], mass: 0.004, color: 4,
      parts: [
        part.box(passZ !== 0 ? [flapWidth, LEN, 0.012] : [0.012, LEN, flapWidth]),
        part.cylinder(0.012, flapWidth, { at: [0, LEN / 2, 0], rot: axleRot, visualOnly: true }),
      ],
    });
    r.hinge(table, flap, { at: [TX + fx, Y + AXLE, TZ + fz], axis: [-passZ, 0, passX], limits: [0, 1.7], friction: 0.0002 });

    // The ball starts in a corner, against the rim on both sides.
    const besideRim = (cellIndex: number) => (cellIndex === 0 ? -HALF + BALL + 0.002 : HALF - BALL - 0.002);
    const [sx, sz] = [besideRim(start[0]), besideRim(start[1])];
    const ball: BodyRef = r.ball({ name: 'ball', at: [TX + sx, Y + BALL + 0.001, TZ + sz], radius: BALL, mass: 0.15, color: 3, linearDamping: 0.1 });

    const cup = r.zone({ name: 'cup', at: [TX + cx, Y - 0.02, TZ + cz], size: [2 * h, 0.04, 2 * h] });
    r.goal(cup.holds(ball));
  },
});
