//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Boom yard: a steel ball in a walled yard on a gimballed table, with two booms that each gate two lanes.
//
// The table is a 5 x 5 yard of 32 cm cells, columns a to e from left to right and rows 1 to 5 from the far side to
// the near one, on a gimbal like the tilt maze's: a grip at the middle of each edge tips that edge down or up five
// degrees, and a peg under the near edge runs in a cross-shaped slot, so the table tips one way at a time and only
// from level: a click on a grip while the table is tipped another way brings it level first, then tips it. A tipped
// ball rolls until a wall or a boom stops it. The bay at the near end of the middle lane, c5, is painted green.
//
// Two booms lie across the lanes like level-crossing barriers, each a leaf on a clicked hinge whose axis runs along
// the lanes, three stops: down it closes both its lanes; half up (18 degrees) its tip end clears the far lane while
// its root still crosses the near one; up it clears both. As the yard stands with its booms on the left, the far boom
// lies between rows 2 and 3, pivoted in the left rim, across lanes a (near) and b (far); the near boom between rows 4
// and 5, pivoted in the block between lanes a and b, across lanes b (near) and c (far). Lanes a and b are tracks 12 cm
// wide, each down the left side of its column between thick blocks, so the ball in them is always beside a boom's
// root: the half stop then holds it in the near lane and lets it under in the far one wherever it came from, with no
// funnel to lead it there.
//
// The only way into the middle lane short of its far wall is a doorway out of track b at b3, beside the far boom on
// its near side, and the ball comes to rest by the doorway only by rolling back against the far boom, lowered behind
// it after it has passed. Row 2 is open from track b across to the right rim, row 1 from the left rim to b1, and lanes
// d and e are open to each other but in rows 4 and 5; a ball run out along row 2 to e2 and then tipped near or far is
// penned at e5, or at e1 and c1, beside the bay but walled off.
//
// Three variants keep all this and change, in plain sight, which side the booms are on, how they stand to begin with
// and where the ball starts; each has one short wall across lane d besides (as the yard stands with booms on the left):
//     v0  booms on the left, both down; the ball at e2, the right end of row 2; the wall between d3 and d4
//     v1  booms on the right (the yard mirrored: the tracks down lanes e and d, the doorway out of d3); the far boom up
//         and the near boom half up; the ball at b1, in the far row; the wall between b2 and b3
//     v2  booms on the right; the far boom half up and the near boom down; the ball at a3, by the left rim; the wall
//         between b1 and b2
// v0: left (along row 2 into track b, at b2); near (it waits against the far boom); far boom half up (it runs on to
// b4, against the near boom); far boom down behind it; far (back against it, at b3); right (through the doorway to
// c3); near (against the near boom at c4); near boom half up (into the bay). v1: near (down to the wall, at b2); right
// (along row 2 into track d, at d2); near (past the far boom, up, on to d4 against the near boom, whose root still
// crosses the track half up); far boom down, two clicks, behind it; far (back against it, at d3); left (through the
// doorway to c3); near (down lane c, under the near boom's tip, into the bay). v2: right (along row 3 to b3); far (up
// to the wall, at b2); right (into track d); near (past the far boom, half up, to d4); far boom down behind it; far (to
// d3); left (to c3); near (to c4); near boom half up. Each still asks for the far boom lowered behind the ball as the
// one stop by the doorway: lifted and lowered in v0; in v1 lowered from up through half up, where its tip end clears
// the track and the ball would run back under it; in v2 lowered from half up.
//
// No plan of clicks made with the ball at rest opens two of the variants without a reset, let alone one variant's
// answer another. Each starts the ball where two of its tilts pen it: near or far in v0 (to e5 or e1), left or right in
// v1 (to a1, or along row 1 to c1), near or far in v2 (to a5 or a1). And the tilts that bring one ball into its track
// pen the others: v0's left pens v1's ball at a1, and its near v2's at a5; v1's near, its first click, pens v0's at e5
// and v2's at a5; v2's right pens v1's at c1, and its far v0's at e1. A player tells the variants apart by looking:
// which side the red booms are on and how they stand, where the ball lies, and where the short wall runs.
//
// A person need not wait for the ball to stop: tipping the table a moment and levelling it sets the ball rolling
// slowly, and the next tilt turns it partway along a lane. So the cell by the doorway could be had by stopping the
// ball there in passing, with the far boom still up. The doorway therefore has a gate driven from the far boom's
// angle, standing up beside its tip while the boom is down and lying across the doorway as soon as it rises: the ball
// goes through only with the boom down behind it, however it got there. It follows the boom's angle, not its stop,
// because a boom lowered onto a passing ball rests on it a while, and its slanted underside shoves the ball sideways
// toward the doorway. And lane c is walled across between rows 2 and 3 and from lane d all the way down, so a slow ball
// turned off row 2 or lane d never reaches c4. A ball turned off in mid-roll can be got out of a pen the same way, so
// the pens hold only against tilts made with the ball at rest. The ball's rolling is damped a little, so a ball nudged
// across a level table, by a tap or by a tilt the shift gate holds back, soon stops; the shift gate's slot is 1 mm
// wider than its peg each side, so a held-back tilt leans the table only a tenth of a degree. With the booms on the
// right every part is mirrored, the peg among them; a boom that starts raised is built raised, the gate built across
// its doorway.

import { defineRoom, part, volume, type JointRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';

const CELL = 0.32;
const N = 5;
const HALF = (N * CELL) / 2; // inner half-width of the table
const RIM = 0.05;
const TX = 0, TZ = -0.45; // table centre
const Y = 0.86; // the deck
const WALL = 0.04, WALL_H = 0.09;
const GAP = 0.13; // between the table's edge and the frame
const R = 0.05; // the ball
// Both gimbal axes run at the height of the ball's centre, where it touches the walls: tipping the table then moves
// a wall the ball rests against straight up or down, never shoving the ball off it.
const AXIS = Y + R;
const TILT = [-5, 0, 5].map(deg);
// The shift gate under the near edge, as in the tilt maze, its slot a millimetre wider than the peg each side.
const PEG_X = 0.4, PEG_Z = HALF - 0.08;
const GATE_Y = 0.45, SLOT = 0.022, REACH = 0.08;

// A boom: the leaf turns about an axle along the lanes, 2 cm above the deck. Its underside lies 1 cm below the axle,
// so down it clears the deck by a centimetre and crosses the ball's centre with its face. Half up, its underside is
// still below the ball's centre over the near track and 4 cm clear of the ball's top over the far one.
const LEAF_T = 0.03; // thickness, along the lanes
const LEAF_LO = -0.01, LEAF_HI = 0.06; // its faces below and above the axle
const AXLE_Y = 0.02;
const BOOM_STOPS = [0, deg(18), deg(90)];
const LEAF_M = 3; // three times the ball, so it stops the ball dead instead of springing it back
const SLIT = LEAF_T / 2 + 0.005; // half the gap left in a wall the leaf passes through
const TRACK = 0.12; // lanes a and b: the ball and a centimetre either side

const WOOD = '#cfae86', BARRIER = '#d9534f', WHITE = '#fff7e6', STEEL = '#c9d2d8', RIM_C = '#ef8f5a';

const lineX = (i: number) => -HALF + i * CELL;
const lineZ = (j: number) => -HALF + j * CELL;
const end = WALL / 2 - 0.006; // a thin wall runs on this far past the cell line it ends at

// Everything below is laid out as the yard stands with its booms on the left; a variant with them on the right is
// this mirrored, left for right.
// The tracks and lane c, across (x, table coordinates).
const A0 = -HALF, A1 = A0 + TRACK; // lane a, along the left rim
const B0 = lineX(1) + WALL / 2, B1 = B0 + TRACK; // lane b, down the left side of its column
const C0 = lineX(2) + WALL / 2, C1 = lineX(3) - WALL / 2; // lane c, full width
// The booms, in table coordinates: the axle's x, the row line, and where the leaf's tip ends.
const FAR_BOOM = { x: A0 - 0.03, z: lineZ(2), tip: B1 + 0.01 };
const NEAR_BOOM = { x: B0 - 0.03, z: lineZ(4), tip: lineX(3) };
const z2 = FAR_BOOM.z, z4 = NEAR_BOOM.z;
// The doorway out of b3 beside the far boom: from the boom's face to past a ball resting against it by 25 mm.
const DOOR = z2 + LEAF_T / 2 + 2 * R + 0.025;
// The wall across lane c on the far boom's line, a few millimetres thinner than the leaf, so a ball stops against it
// about where it would against the boom, and a ball rolling along the leaf's face passes it untouched.
const CROSS_T = LEAF_T - 0.006;
// The doorway's gate, a bar as thin as that wall on a hinge across the lanes just past the far boom's tip. It follows
// the boom's angle as the boom stands, not the stop it was sent to: standing up beside the tip while the boom is down,
// and turned 70 degrees for each degree the boom rises, so it lies across the doorway once the boom is 1.3 degrees up.
// A boom held up by the ball it was lowered onto keeps the doorway shut.
const DG_X = FAR_BOOM.tip + 0.02, DG_Y = 0.05, DG_Z = z2, DG_LEN = DOOR - 0.007 - (DG_Z - CROSS_T / 2);
const GATE_RATIO = 70;
const ACROSS = deg(100); // the gate lying across the doorway, from standing up

type Side = 1 | -1;
interface Variant {
  /** Where the booms are pivoted and tracks a and b run: 1 down the left of the yard (v0); -1 the right. */
  side: Side;
  /** The ball's cell, as the yard stands with its booms on the left. */
  ball: string;
  /** The stop each boom stands at to begin with: 0 down, 1 half up, 2 up. */
  far: number;
  near: number;
  /** The short wall across lane d, as the yard stands with its booms on the left: on the line below this row. */
  wall: number;
}
const VARIANTS: Variant[] = [
  { side: 1, ball: 'e2', far: 0, near: 0, wall: 3 }, // booms on the left, both down; the ball at e2
  { side: -1, ball: 'd1', far: 2, near: 1, wall: 2 }, // booms on the right, far up, near half up; the ball at b1
  { side: -1, ball: 'e3', far: 1, near: 0, wall: 1 }, // booms on the right, far half up, near down; the ball at a3
];

/**
 * A thin wall along x (`alongX`) or z, at `fixed` across, from `a` to `b` (table coordinates). Its ends narrow a
 * little over their last few centimetres, so a ball rolling along its line meets the end on a slope, not a square
 * corner; but an end at a gap a ball rolls past along the wall's face (`square`: 'a', 'b' or both) is square, for the
 * slope would knock it sideways.
 */
function wall(alongX: boolean, fixed: number, a: number, b: number, square = '', t = WALL): PartDef {
  const mid = (a + b) / 2, u = (b - a) / 2, w = t / 2, l = Math.min(0.03, u / 3), hh = WALL_H / 2;
  const ca = square.includes('a') ? 0 : 0.002, cb = square.includes('b') ? 0 : 0.002;
  const plan = [[-u, -w + ca], [-u + l, -w], [u - l, -w], [u, -w + cb], [u, w - cb], [u - l, w], [-u + l, w], [-u, w - ca]];
  const pts = plan.flatMap(([along, across]) => [-hh, hh].map((y): Vec3 => (alongX ? [along, y, across] : [across, y, along])));
  return part.hull(pts, { at: alongX ? [mid, hh, fixed] : [fixed, hh, mid], color: WOOD });
}

/** A block standing on the deck between two x and two z (table coordinates), square-cornered. */
const block = (x0: number, x1: number, z0: number, z1: number, color: string = WOOD): PartDef =>
  part.box([x1 - x0, WALL_H, z1 - z0], { at: [(x0 + x1) / 2, WALL_H / 2, (z0 + z1) / 2], color });

/** A part mirrored left for right in the coordinates it is given in. */
function mirrored(p: PartDef): PartDef {
  const shape = p.shape.kind === 'hull' ? { ...p.shape, points: p.shape.points.map(([x, y, z]): Vec3 => [-x, y, z]) } : p.shape;
  return { ...p, shape, at: [-p.at[0], p.at[1], p.at[2]], rot: [p.rot[0], -p.rot[1], -p.rot[2]] };
}

/** A solid part's volume and the centre of its plan (x, z): exact for the boxes and upright prisms here. */
function heft(p: PartDef): [number, number, number] {
  if (p.shape.kind !== 'hull') return [volume(p.shape), p.at[0], p.at[2]];
  const pts = p.shape.points, lo = Math.min(...pts.map((q) => q[1])), hi = Math.max(...pts.map((q) => q[1]));
  const base = pts.filter((q) => q[1] - lo < 1e-9);
  let a = 0, cx = 0, cz = 0;
  base.forEach((q, k) => {
    const n = base[(k + 1) % base.length], c = q[0] * n[2] - n[0] * q[2];
    a += c / 2; cx += (q[0] + n[0]) * c; cz += (q[2] + n[2]) * c;
  });
  return [Math.abs(a) * (hi - lo), p.at[0] + cx / (6 * a), p.at[2] + cz / (6 * a)];
}

/** The fixed plate of the shift gate, in the stand's coordinates. */
function shiftGate(): PartDef[] {
  const out: PartDef[] = [];
  const edge = REACH + 0.02, plate = edge - SLOT / 2, mid = (SLOT / 2 + edge) / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    out.push(part.box([plate, 0.04, plate], { at: [PEG_X + sx * mid, GATE_Y, PEG_Z + sz * mid] }));
    out.push(part.box([0.02, GATE_Y - 0.02, 0.02], { at: [PEG_X + sx * 0.06, (GATE_Y - 0.02) / 2, PEG_Z + sz * 0.06] }));
  }
  for (const s of [-1, 1]) {
    out.push(part.box([0.02, 0.04, SLOT], { at: [PEG_X + s * (REACH + 0.01), GATE_Y, PEG_Z] }));
    out.push(part.box([SLOT, 0.04, 0.02], { at: [PEG_X, GATE_Y, PEG_Z + s * (REACH + 0.01)] }));
  }
  return out;
}

/**
 * The yard, as it stands with its booms on the left: the rim, and the blocks and walls, cut where a boom's leaf passes
 * through them. `row` places the short wall across lane d, as in Variant.
 */
function yard(row: number): PartDef[] {
  const W = HALF + RIM; // outer half-width of the table
  const z = lineZ(row);
  return [
    // The rim, its left side cut for the far boom's root.
    ...[-1, 1].map((s) => part.box([2 * W, WALL_H, RIM], { at: [0, WALL_H / 2, s * (HALF + RIM / 2)] })),
    part.box([RIM, WALL_H, 2 * HALF], { at: [HALF + RIM / 2, WALL_H / 2, 0] }),
    block(-W, -HALF, -W, z2 - SLIT, RIM_C),
    block(-W, -HALF, z2 + SLIT, W, RIM_C),
    // Between the tracks, rows 2 and 3, cut for the far boom; row 1 is open from the rim to b1.
    block(A1, B0, lineZ(1), z2 - SLIT),
    block(A1, B0, z2 + SLIT, lineZ(3)),
    // Rows 4 and 5 of lane a are solid: the near boom's axle stands in them, a slot left round its root.
    block(A0, B0, lineZ(3), z4 - SLIT),
    block(A0, B0, z4 + SLIT, HALF),
    block(A0, NEAR_BOOM.x - 0.1, z4 - SLIT, z4 + SLIT),
    // Between track b and lane c: row 1; and from the doorway beside the far boom down to the near rim, cut for the
    // near boom. Row 2 is open.
    block(B1, C0, -HALF, lineZ(1)),
    block(B1, C0, DOOR, z4 - SLIT),
    block(B1, C0, z4 + SLIT, HALF),
    // Across lane c between rows 1 and 2, and between rows 2 and 3 on the far boom's line.
    wall(true, lineZ(1), C0 - 0.01, lineX(3) + end, 'a'),
    wall(true, z2, DG_X + 0.015, lineX(3) + end, '', CROSS_T),
    // Between c and d, rows 3 to 5, cut for the near boom's tip; it starts inside the wall across lane c, short of a
    // ball rolling along row 2.
    wall(false, lineX(3), z2 - CROSS_T / 2 + 0.003, z4 - SLIT, 'b'),
    wall(false, lineX(3), z4 + SLIT, HALF + end, 'a'),
    // Between d and e, rows 4 and 5.
    wall(false, lineX(4), lineZ(3) - end, HALF + end),
    // Across lane d. Below row 1 or 2 it carries on the wall across lane c on that line, as thick, square where they
    // meet and running on over that one's end, so a ball rolling along the two meets no notch; its other end stands
    // free at the line between lanes d and e. Below row 3 it joins the walls between c and d and between d and e.
    row === 3
      ? wall(true, z, lineX(3), lineX(4) + end)
      : wall(true, z, lineX(3) - WALL / 2, lineX(4), 'a', row === 2 ? CROSS_T : WALL),
  ];
}

export default defineRoom<Variant>({
  id: 'boom-yard',
  number: 163,
  title: 'Boom yard',
  group: 'Rolling balls',
  abilities: ['combined-mechanisms', 'spatial-cognition', 'planning'],
  goal: 'Roll the ball into the green bay at the near end of the middle lane.',
  notes: 'Each grip tips its edge of the table down or up; tipped another way, the table comes level before that edge goes down. A peg under the near edge runs in a cross-shaped slot. Each boom lifts in two steps: half up, its tip end clears the farther of the two lanes it crosses while its root still crosses the nearer; all the way up it clears both. The little gate beside the far boom\'s tip is worked by the boom\'s angle: up while the boom is down, across its doorway as soon as the boom rises.',
  palette: 'sunroom',
  size: [6, 3, 6],
  spawn: { at: [0, 1.2], look: [0, 0.65, -0.45] },
  variants: VARIANTS,
  solution: ({ side, ball, far, near }): SolutionStep[] => {
    // Toward lane c from the tracks, and away from it.
    const across = side > 0 ? 'right edge' : 'left edge', back = side > 0 ? 'left edge' : 'right edge';
    // Into track b above the far boom, from where the ball lies (as the yard stands with its booms on the left).
    const way: Record<string, string[]> = { e2: [back], d1: ['near edge', back], e3: [back, 'far edge', back] };
    return [
      ...way[ball].map((click) => ({ click, times: 1 })),
      // Down the track and past the far boom, lifted if it is down, which is then lowered behind it.
      { click: 'near edge', times: 1 },
      ...(far === 0 ? [{ click: 'far boom', times: 1 }] : []),
      { click: 'far boom', times: -Math.max(far, 1) },
      // Back against it by the doorway, through, down lane c to the near boom, and past it.
      { click: 'far edge', times: 1 },
      { click: across, times: 1 },
      { click: 'near edge', times: 1 },
      ...(near === 0 ? [{ click: 'near boom', times: 1 }] : []),
    ];
  },
  build(r, { side, ball: start, far, near, wall: row }) {
    const W = HALF + RIM; // outer half-width of the table
    const F = W + GAP; // inner half-width of the frame
    const BAR = 0.05;
    const P = F + BAR + 0.06; // the posts' centres
    // Left for right where the booms are on the right.
    const flip = (p: PartDef): PartDef => (side > 0 ? p : mirrored(p));
    const X = (x: number) => side * x;

    const stand = r.body({
      name: 'stand', at: [TX, 0, TZ], fixed: true,
      parts: [
        // The foot, a hair clear of the floor so that its edge along the floor draws cleanly.
        part.box([2 * P + 0.2, 0.058, 0.16], { at: [0, 0.031, 0] }),
        ...[-1, 1].map((s) => part.box([0.08, Y + 0.05, 0.1], { at: [s * P, (Y + 0.05) / 2, 0] })),
        ...shiftGate().map(flip),
      ],
    });

    // The frame: a square ring round the table, pinned to the posts on the left-right axis. Frame and table are heavy
    // and their motors stiff, so the ball's weight cannot lean the table and set a resting ball creeping.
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
      at: [TX, AXIS, TZ], axis: [1, 0, 0], stops: TILT, start: 1,
      stiffness: 2e7, damping: 3e6, maxForce: 600, handle: false,
    });

    const fences = yard(row).map(flip);
    // The deck, which the ball rolls on, is grippy; the walls, blocks and rim, a body of their own welded to it, and
    // the booms are slick, so a wall rising or falling past the ball as the table tips never sets it spinning.
    const peg = flip(part.box([0.02, Y - 0.03 - (GATE_Y - 0.15), 0.02], { at: [PEG_X, (-0.03 + GATE_Y - 0.15 - Y) / 2, PEG_Z] }));
    const deck = part.box([2 * W, 0.03, 2 * W], { at: [0, -0.015, 0], color: '#f6ead2' });
    // A ballast plate under the deck puts the centre of mass of the table, its fences and the booms lying down on
    // both pivots, so the motors hold it level without a lean the ball would slowly roll down.
    const ballast: Vec3 = [0.6, 0.03, 0.6];
    const FENCE_M = 100, DECK_M = 500;
    const fenceHeft = fences.map(heft);
    const fenceV = fenceHeft.reduce((s, h) => s + h[0], 0);
    const leafCentre = (b: { x: number; tip: number }) => b.x + (b.tip - b.x) / 2 - 0.006;
    const deckV = volume(deck.shape), pegV = volume(peg.shape), bv = ballast[0] * ballast[1] * ballast[2];
    const offset = (i: 1 | 2) => {
      const fence = (FENCE_M / fenceV) * fenceHeft.reduce((s, h) => s + h[0] * h[i], 0);
      const leaves = LEAF_M * (i === 1 ? X(leafCentre(FAR_BOOM) + leafCentre(NEAR_BOOM)) : FAR_BOOM.z + NEAR_BOOM.z);
      return -(((fence + leaves) * (deckV + pegV + bv)) / DECK_M + pegV * peg.at[i === 1 ? 0 : 2]) / bv;
    };
    const ballastPart = part.box(ballast, { at: [offset(1), -0.03 - ballast[1] / 2, offset(2)] });

    // Dressing: the bay painted, and the booms' axles.
    const bayZ0 = z4 + SLIT;
    const dressing: PartDef[] = [
      part.box([C1 - C0 - 0.004, 0.002, HALF - bayZ0 - 0.004], { at: [0, 0.001, (HALF + bayZ0) / 2], color: 1, visualOnly: true }),
      flip(part.cylinder(0.006, RIM + 0.02, { at: [FAR_BOOM.x, AXLE_Y, z2], rot: [90, 0, 0], visualOnly: true })),
      flip(part.cylinder(0.006, 2 * SLIT + 0.02, { at: [NEAR_BOOM.x, AXLE_Y, z4], rot: [90, 0, 0], visualOnly: true })),
    ];
    const table = r.body({ name: 'table', at: [TX, Y, TZ], mass: DECK_M, role: 'worked', friction: 1, restitution: 0, parts: [deck, peg, ballastPart, ...dressing] });
    const fence = r.body({ name: 'yard', at: [TX, Y, TZ], mass: FENCE_M, role: 'worked', friction: 0, restitution: 0, parts: fences });
    r.weld(table, fence);
    const roll = r.hinge(frame, table, {
      at: [TX, AXIS, TZ], axis: [0, 0, 1], stops: TILT, start: 1,
      stiffness: 2e7, damping: 3e6, maxForce: 300, handle: false,
    });
    r.shiftGate(pitch, roll);
    // A grip at the middle of each edge: a left click tips that edge down.
    const grip = (name: string, joint: JointRef, sign: 1 | -1, at: Vec3, normal: Vec3) => r.handle(table, joint, { name, sign, at, normal, along: normal[0] ? [0, 0, 1] : [1, 0, 0] });
    grip('near edge', pitch, 1, [0.3, WALL_H / 2, W], [0, 0, 1]);
    grip('far edge', pitch, -1, [0.3, WALL_H / 2, -W], [0, 0, -1]);
    grip('right edge', roll, -1, [W, WALL_H / 2, 0], [1, 0, 0]);
    grip('left edge', roll, 1, [-W, WALL_H / 2, 0], [-1, 0, 0]);

    // The booms. Each leaf is built at the stop it starts at, its axle at its root; a lift bar near its tip works it.
    // Mirrored, the leaf turns about the axle the other way round, so a left click still lifts it.
    const boom = (name: string, b: { x: number; z: number; tip: number }, stop: number): JointRef => {
      const len = b.tip - b.x + 0.012, lift = BOOM_STOPS[stop];
      const leaf = r.body({
        name, at: [TX + X(b.x), Y + AXLE_Y, TZ + b.z], rot: [0, 0, (side * lift * 180) / Math.PI],
        mass: LEAF_M, role: 'worked', color: BARRIER, friction: 0, restitution: 0,
        parts: [
          part.box([len, LEAF_HI - LEAF_LO, LEAF_T], { at: [len / 2 - 0.012, (LEAF_HI + LEAF_LO) / 2, 0] }),
          part.cylinder(0.016, LEAF_T + 0.008, { rot: [90, 0, 0], visualOnly: true }),
          // Painted bands, as on a level-crossing barrier.
          ...[0.3, 0.55, 0.8].map((f) => part.box([0.05, LEAF_HI - LEAF_LO + 0.002, LEAF_T + 0.002], { at: [f * len, (LEAF_HI + LEAF_LO) / 2, 0], color: WHITE, visualOnly: true })),
        ].map(flip),
      });
      return r.hinge(table, leaf, {
        at: [TX + X(b.x), Y + AXLE_Y, TZ + b.z], axis: [0, 0, side], stops: BOOM_STOPS.map((s) => s - lift), start: stop,
        stiffness: 4000, damping: 600, maxForce: 40,
        handle: { name, at: [X(len - 0.14), LEAF_HI, 0], normal: [0, 1, 0], look: 'lift' },
      });
    };
    const farBoom = boom('far boom', FAR_BOOM, far);
    boom('near boom', NEAR_BOOM, near);

    // The doorway's gate turns about its hinge, along the lanes' cross line, from standing up to lying across the
    // doorway at the ball's height toward the near rim, following the far boom's angle. It is built as it stands at the
    // start: standing up beside a boom that is down, across the doorway by one that is up. The bar is the same either
    // side of its hinge's line, so it needs no mirroring.
    const dgAt: Vec3 = [TX + X(DG_X), Y + DG_Y, TZ + DG_Z];
    const g0 = far > 0 ? ACROSS : 0;
    const gate = r.body({
      name: 'doorway gate', at: dgAt, rot: [(g0 * 180) / Math.PI, 0, 0], mass: 0.3, role: 'worked', color: BARRIER, friction: 0, restitution: 0,
      parts: [
        part.box([0.02, DG_LEN, CROSS_T], { at: [0, DG_LEN / 2 - CROSS_T / 2, 0] }),
        part.cylinder(0.012, 0.03, { rot: [0, 0, 90], visualOnly: true }),
        part.box([0.022, 0.03, CROSS_T + 0.002], { at: [0, DG_LEN * 0.6, 0], color: WHITE, visualOnly: true }),
      ],
    });
    const gateHinge = r.hinge(table, gate, {
      // Limits a turn apart, so the core holds them by keeping the gate's target inside: lying across the doorway it is
      // not driven on into a stop, where it would chatter. Angles are from where it is built.
      at: dgAt, axis: [1, 0, 0], limits: [ACROSS - 2 * Math.PI - g0, ACROSS - g0], stiffness: 3000, damping: 100, maxForce: 3,
    });
    // Standing up with the boom down, 70 degrees on for each degree the boom rises.
    r.couple(farBoom, gateHinge, GATE_RATIO, GATE_RATIO * BOOM_STOPS[far] - g0);

    // The ball, at the middle of its cell. It rolls on the deck but slides on the walls and booms, a wall stops it
    // dead, and its rolling is damped enough that a nudged ball soon comes to rest.
    const col = 'abcde'.indexOf(start[0]), line = Number(start[1]) - 1;
    const ballAt: Vec3 = [TX + X(lineX(col) + CELL / 2), Y + R + 0.001, TZ + lineZ(line) + CELL / 2];
    const ball = r.ball({
      name: 'ball', at: ballAt, radius: R, mass: 1,
      friction: 0, restitution: 0, color: STEEL, linearDamping: 0.05, angularDamping: 1,
    });

    // The bay: c5, judged in the room's frame, tall enough for the table tipped either way.
    const bay = r.zone({ name: 'bay', at: [TX, AXIS - 0.03, TZ + (HALF + bayZ0) / 2], size: [C1 - C0, 0.16, HALF - bayZ0], look: 'none' });
    r.goal(bay.holds(ball));
  },
});
