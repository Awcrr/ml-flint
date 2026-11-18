//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Flag-door tilt table: a steel ball runs round a walled grid on a gimballed table, past four flag doors.
//
// The table stands waist high on a gimbal like the tilt maze's: an outer frame tips it towards or away from the
// player, and the table tips left or right inside the frame. A grip on each edge tips that edge down or up, 4 degrees
// at the first click and 12 at the second. A peg under the near edge runs in a cross-shaped slot, so the table tips
// one way at a time and only from level: a click on a grip while the table is tipped another way brings it level
// first, then tips it gently. On the table nine junctions stand half a metre apart in a three by three grid (numbered
// 1 to 9 from the far left, row by row towards the player), joined by ten corridors between walls; a tipped ball runs
// until a wall stops it, so it comes to rest only at the last junction before a closed side. It starts in a ring at
// one junction, its home.
//
// Four of those closed sides are flag doors: a leaf on an upright pin, notched shut and notched open a quarter turn
// round. Shut, the leaf holds the ball's push at the gentle grade and gives way to it at the steep one; past halfway
// it swings on into its open notch and stays there, and the ball runs on into a short pocket behind it, leaving only
// when tipped back the way it came. So a door falls only when the ball rests against it and the table is tipped
// harder, and a fallen door no longer stops the ball at its junction. A door that is the only stop turning the ball
// towards another door has to stand until that one is down, and in every version the doors the ball first meets from
// its ring are such turns: knocked at once, each leaves a door, or the way back to the ring, out of reach for good.
//
// Each door is balanced on its pin by a curved tail at deck level and the flag above, so no tilt turns it. Swung open,
// the tail lies across the corridor on the pin's side of the doorway, where there is one, and closes it: a ball running
// into the tail stops against it, in its hollow just past the doorway or against its back short of the junction
// beyond, and leaves only back the way it came, or by a corridor or pocket opening right beside it that the arc and the
// tapered wall ends turn it into. A person can stop the ball anywhere by levelling or tapping the table mid-run, so the
// ball could be parked at a junction it would otherwise run through and turned from there; the tails, and a sill across
// the mouth of one corridor at junction 5, close every such turn that would get round the doors' order. The sill stops
// the ball as a wall would, from either side and however it comes: parked short of it and sent at it steeply with a
// quick double click, from the far end of its corridor, the ball meets the sill's top edge a centimetre below its own
// centre and is thrown back. So with the ball free to stop anywhere it passes, no version can still be opened once a
// door it meets first from the ring is knocked at once. Every face of a tail is square to its pin, so the ball pressing
// on a tail never turns the door.
//
// Variants: the corridors, the doors and the ring change, and with them which doors are the turns and the order the
// doors fall in. Each has ten corridors, four doors, a sill at junction 5 and the ring.
//   v0: rows 1-2-3, 4-5-6 and 7-8-9, with 1-4, 2-5-8 and 6-9; doors on 1's and 3's far sides, 6's right side and 9's
//   near side; the ring at 4; the sill across the mouth of 2-5. Right from the ring the ball rests on door 6, the only
//   stop that turns it down to 9, whose tail then closes 6-9; far, on door 1, whose tail closes 1-2, the only way along
//   to 3 with the sill shutting 2-5. So 9 before 6, and 3 before 1: right; near, steep (9 falls); far; right, steep
//   (6); left; far; right; far, steep (3); near; left; far, steep (1); near, home.
//   v1: rows 1-2-3, 4-5-6 and 7-8-9, with 2-5, 3-6-9 and 4-7; doors on 1's and 3's far sides, 4's left side and 7's
//   near side; the ring at 6; the sill across the mouth of 2-5. Far from the ring the ball rests on door 3, the only
//   stop that turns it along the top row to 1, whose tail closes 3-2; left, on door 4, whose tail closes 4-7, the only
//   way back from door 7 to the ring. So 1 before 3, and 7 before 4: far; left; far, steep (1 falls); near; right;
//   far, steep (3); near; left; near, steep (7); far; left, steep (4); right, home.
//   v2: rows 1-2-3, 4-5-6 and 7-8-9, with 1-4, 3-6-9 and 5-8; doors on 1's far side, 4's left side and 7's and 8's
//   near sides; the ring at 5; the sill across the mouth of 5-6. Near from the ring the ball rests on door 8, the only
//   stop that turns it along the bottom row to 7, whose tail closes 8-7; left, on door 4, whose tail closes 4-1, the
//   way down from door 1. So 7 before 8, and 1 before 4: near; left; near, steep (7 falls); far; right; far; left;
//   far, steep (1); near; left, steep (4); right; near, steep (8); far, home.
// So the rule, keep the door that turns the ball, is not the answer: which doors are the turns, and what lies beyond
// them, is read from the table. No version's answer opens another: played on another table it sends the ball
// elsewhere and leaves at least two doors shut. Nor does one fixed run of tilts open all three without a reset, though
// trying each answer in turn would be fair: the tilts one version needs knock another's doors out of turn or shut its
// ball away, so no plan of tilts opens v1 together with either other, and those that open v0 and v2 (17 tilts at the
// fewest) leave v1 shut. A player tells the versions apart by looking: where the ring is, where the four flags stand
// and which corridors the walls leave; the first doors lie right and far of the ring in v0, far and left in v1, near
// and left in v2.
//
// The ball slides on a frictionless deck, damped, so it comes to rest and sideways knocks die out. Each leaf's face is
// a shallow V that centres the ball, so the push always bears 10 cm from the pin and the gentle and steep pushes stand
// well either side of the hold, and stands 4 mm back from the wall line, so a ball running past a shut door does not
// brush it. A ball running a metre into a door at the gentle grade comes in much harder than a steady push, so the
// doors are heavy for their size and damped on their pins: such a door leans at most about 0.28 rad of the 0.79 it
// would take to fall, and springs back; the steep push carries a door past halfway in under two seconds.
//
// Each door has an outline of itself swung open in its notch: the ball's outline in its ring alone is met from the
// start, and would not show that the doors must be opened. The outlines show only that every door opens, as the flags
// already show where the doors are; the order they must fall in is still read from the table. They are loose enough
// that a table left tipped, even steeply, keeps no open door out of its outline, and no door that is not open is ever
// inside.

import { defineRoom, part } from '../core/builder.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const S = 0.5; // between junctions
const HW = 0.07; // half a corridor's width
const WALL_H = 0.065;
// The sill stands 4 cm high, four fifths of the ball's radius, so a ball running into it meets its top edge a
// centimetre below its own centre, nearly square on: it would have to come at close to 4 m/s to ride over, and the
// longest steep run at a sill brings it in at about 1.3. At 1.4 cm a ball parked short of it and sent at it steeply
// with a quick double click goes over.
const SILL_H = 0.04;
const BALL = 0.05;
const HALF = 0.9; // the table's half-width
const DECK = 0.03;
const TX = 0, TZ = -0.55; // the table's centre
const Y = 0.62; // the deck's top
// Both gimbal axes run at the height of the ball's centre, where it touches the walls: tipping the table then moves
// a wall the ball rests against straight up or down, never shoving the ball off it.
const AXIS = Y + BALL;
const GAP = 0.13; // between the table's edge and the frame
const STOPS = [-12, -4, 0, 4, 12].map(deg);
// The shift gate under the near edge: a peg hanging from the table runs in a cross-shaped slot in a fixed plate.
const PEG_X = 0.4, PEG_Z = 0.55;
const GATE_Y = 0.36;
// The peg is 2 cm square and the slot 3.2 cm wide: the 6 mm either side takes the little the axis coming home
// overshoots once the next tilt has started, which in a 0.5 mm slot pinched the peg and lost that tilt.
const SLOT = 0.032;
const REACH = 0.11;

// A door, in its junction's frame: u runs out from the junction through the doorway, v along the doorway towards
// the pin's side. The pin stands PIN out and PIN to the side, so the leaf swings out into the pocket and lies along
// the pocket's side, in a recess, when open. The leaf's face stands 4 mm behind the wall line (HW out).
const PIN = 0.1;
const LEAF_T = PIN - HW - 0.004; // the leaf's thickness, face to pin
const TIP = 0.065; // the leaf's free end, just short of the far jamb
const LEAF_LEN = PIN + TIP;
const POCKET = 0.28; // how far the pocket runs out from the junction
const V_DEPTH = HW * trig.tan(deg(12)); // the V in the leaf's face
const LEAF_Y0 = 0.006, LEAF_Y1 = 0.076;
const POLE_R = 0.013, POLE_H = 0.45;
const FLAG_Y0 = 0.32, FLAG_Y1 = 0.44, FLAG_L = 0.15;
const OPEN = Math.PI / 2;
// The tail: an arc round the pin on the far side from the leaf, low enough to stop the ball.
const TAIL_R = 0.18, TAIL_T = 0.008, TAIL_Y0 = 0.006, TAIL_Y1 = 0.09;
const TAIL_FROM = deg(-2), TAIL_TO = deg(96); // from the body's +x round towards -z
const DOOR_MASS = 3;
const DOOR_DAMP = 30; // the door's angular damping, which takes up a ball running into it
const HOLD = 0.45; // N·m: the ball's push 10 cm out is 0.27 at the gentle grade and 0.82 at the steep one

/** Centre of junction n (1 to 9, from the far left, row by row towards the player), on the table. */
const junction = (n: number): [number, number] => [((n - 1) % 3 - 1) * S, (Math.floor((n - 1) / 3) - 1) * S];

type Rect = [number, number, number, number]; // x0, x1, z0, z1 on the table

/** The four ways across the table, as (x, z) steps: right, towards the player (near), left, away (far). */
const DIR = { R: [1, 0], N: [0, 1], L: [-1, 0], F: [0, -1] } as const satisfies Record<string, [number, number]>;
type Dir = keyof typeof DIR;

/** A door shutting junction n's side `side`, its pin on the side `pin`, whose corridor the open door's tail closes. */
interface Door { n: number; side: Dir; pin: Dir }

/**
 * A version of the room: its corridors, as straight runs from one junction to another; its four doors; the sill across
 * the mouth of one corridor at a junction, on the side `toward`; and the junction the ring stands at, where the ball
 * starts.
 */
interface Layout { runs: [number, number][]; doors: Door[]; sill: { n: number; toward: Dir }; home: number }

/** The open floor: the corridors, then the doors' pockets and the recesses their leaves swing into. */
function floorOf(layout: Layout): Rect[] {
  const corridors = layout.runs.map(([a, b]): Rect => {
    const [ax, az] = junction(a), [bx, bz] = junction(b);
    return [Math.min(ax, bx) - HW, Math.max(ax, bx) + HW, Math.min(az, bz) - HW, Math.max(az, bz) + HW];
  });
  return [
    ...corridors,
    ...layout.doors.flatMap((d) => [
      doorRect(d, HW, POCKET, -HW, HW), // the pocket
      doorRect(d, HW, POCKET, HW, PIN + 0.002), // the open leaf's recess
    ]),
  ];
}

/** A rectangle given in a door's (u, v) frame, on the table. */
function doorRect(d: Door, u0: number, u1: number, v0: number, v1: number): Rect {
  const [jx, jz] = junction(d.n), [ux, uz] = DIR[d.side], [vx, vz] = DIR[d.pin];
  const pts = [[u0, v0], [u1, v1]].map(([a, b]) => [jx + a * ux + b * vx, jz + a * uz + b * vz]);
  return [Math.min(pts[0][0], pts[1][0]), Math.max(pts[0][0], pts[1][0]), Math.min(pts[0][1], pts[1][1]), Math.max(pts[0][1], pts[1][1])];
}

const isFree = ({ floor, x, z }: { floor: Rect[]; x: number; z: number }) => floor.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]);

/**
 * The walls: everything on the table that is not open floor, as rectangles, the largest first, so that long walls are
 * single blocks.
 */
function wallRects(floor: Rect[]): Rect[] {
  const cut = (i: 0 | 2) => [...new Set([-HALF, HALF, ...floor.flatMap((r) => [r[i], r[i + 1]])].map((v) => Math.round(v * 1e6) / 1e6))]
    .filter((v) => v >= -HALF && v <= HALF).sort((a, b) => a - b);
  const xs = cut(0), zs = cut(2);
  const nx = xs.length - 1, nz = zs.length - 1;
  const left = Array.from({ length: nx }, (_, i) => Array.from({ length: nz }, (_, k) => !isFree({ floor, x: (xs[i] + xs[i + 1]) / 2, z: (zs[k] + zs[k + 1]) / 2 })));
  const out: Rect[] = [];
  for (;;) {
    let best: [number, number, number, number] | null = null, area = 0;
    for (let i0 = 0; i0 < nx; i0++) for (let k0 = 0; k0 < nz; k0++) {
      if (!left[i0][k0]) continue;
      let kMax = nz;
      for (let i1 = i0; i1 < nx && left[i1][k0]; i1++) {
        let k1 = k0;
        while (k1 + 1 < kMax && left[i1][k1 + 1]) k1++;
        kMax = k1 + 1;
        const a = (xs[i1 + 1] - xs[i0]) * (zs[kMax] - zs[k0]);
        if (a > area) { area = a; best = [i0, i1, k0, kMax - 1]; }
      }
    }
    if (!best) return out;
    const [i0, i1, k0, k1] = best;
    for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) left[i][k] = false;
    out.push([xs[i0], xs[i1 + 1], zs[k0], zs[k1 + 1]]);
  }
}

/**
 * A wall block, with each corner the ball can meet end on set back 5 mm, the face tapering out to it over up to 12 cm:
 * a ball running along the line of a wall's face meets the next wall's end on a slope of about 2 degrees, not a square
 * corner, so it is barely knocked aside (and on this frictionless deck a sideways knock would carry it a long way).
 */
function wall({ rect, floor }: { rect: Rect; floor: Rect[] }): PartDef {
  const [x0, x1, z0, z1] = rect;
  const open = (x: number, z: number) => Math.abs(x) < HALF && Math.abs(z) < HALF && isFree({ floor, x, z });
  const e = 0.004, l = Math.min(0.12, (x1 - x0) / 2.2, (z1 - z0) / 2.2), c = Math.min(0.005, l / 3);
  const plan: [number, number][] = [];
  let cut = false;
  for (const [cx, cz, ox, oz] of [[x0, z0, -1, -1], [x1, z0, 1, -1], [x1, z1, 1, 1], [x0, z1, -1, 1]]) {
    if (open(cx + ox * e, cz + oz * e) && open(cx + ox * e, cz - oz * e) && open(cx - ox * e, cz + oz * e)) {
      plan.push([cx - ox * l, cz], [cx - ox * c, cz - oz * c], [cx, cz - oz * l]);
      cut = true;
    } else plan.push([cx, cz]);
  }
  if (!cut) return part.box([x1 - x0, WALL_H, z1 - z0], { at: [(x0 + x1) / 2, WALL_H / 2, (z0 + z1) / 2] });
  return part.hull(plan.flatMap(([x, z]) => [0, WALL_H].map((y): Vec3 => [x, y, z])));
}

/** A flat polygon's area and centroid. */
function polygon(pts: [number, number][]): { area: number; at: [number, number] } {
  let a = 0, cx = 0, cz = 0;
  pts.forEach(([x0, z0], i) => {
    const [x1, z1] = pts[(i + 1) % pts.length];
    const k = x0 * z1 - x1 * z0;
    a += k; cx += (x0 + x1) * k; cz += (z0 + z1) * k;
  });
  return { area: Math.abs(a / 2), at: [cx / (3 * a), cz / (3 * a)] };
}

/**
 * A door's parts, about its pin: the leaf runs along +z from the pin (or -z, mirrored) with its face towards -x; the
 * tail is an arc round the pin on the other side, from +x round to -z, which swings across the corridor beside the
 * doorway when the door turns open; the pole stands on the pin, and the flag on the pole is sized and set so that the
 * door's centre of mass lies on the pin. Every face of the tail is square to a line through the pin, so the ball
 * pressing on the tail from either side turns the door neither way.
 */
function doorParts(m: 1 | -1): PartDef[] {
  const color = '#e5674f';
  const h = LEAF_Y1 - LEAF_Y0;
  const plans: [number, number][][] = [
    // The end by the pin is set back a little, so a ball running along the wall past it is not knocked aside.
    [[-LEAF_T + 0.003, 0], [0, 0], [0, PIN - HW], [-LEAF_T, PIN - HW]],
    [[-LEAF_T, PIN - HW], [0, PIN - HW], [0, PIN], [-LEAF_T + V_DEPTH, PIN]],
    [[-LEAF_T + V_DEPTH, PIN], [0, PIN], [0, LEAF_LEN], [-LEAF_T + V_DEPTH * (1 - TIP / HW), LEAF_LEN]],
  ];
  let mx = 0, mz = 0;
  for (const p of plans) {
    const { area, at } = polygon(p);
    mx += area * h * at[0];
    mz += area * h * at[1];
  }
  const out: PartDef[] = plans.map((p) => part.hull(p.flatMap(([px, pz]) => [LEAF_Y0, LEAF_Y1].map((py): Vec3 => [px, py, m * pz])), { color }));
  // The tail, in short straight pieces, each square to the radius through its middle.
  const n = Math.round((TAIL_TO - TAIL_FROM) / deg(8));
  const step = (TAIL_TO - TAIL_FROM) / n, th = TAIL_Y1 - TAIL_Y0;
  for (let i = 0; i < n; i++) {
    const a = TAIL_FROM + (i + 0.5) * step;
    const [cx, cz] = [TAIL_R * trig.cos(a), -TAIL_R * trig.sin(a)];
    const len = 2 * TAIL_R * trig.tan(step / 2) + 0.001;
    out.push(part.box([len, th, TAIL_T], { at: [cx, (TAIL_Y0 + TAIL_Y1) / 2, m * cz], rot: [0, (trig.atan2(cx, m * cz) * 180) / Math.PI, 0], color }));
    mx += len * th * TAIL_T * cx;
    mz += len * th * TAIL_T * cz;
  }
  // The flag points along -x from the pole, as thick as it takes to balance the door that way, and set off the pole
  // a little in z to balance it the other way.
  const fh = FLAG_Y1 - FLAG_Y0, fx = -(POLE_R + FLAG_L / 2);
  const vol = mx / -fx, thick = vol / (fh * FLAG_L);
  out.push(
    part.cylinder(POLE_R, POLE_H, { at: [0, POLE_H / 2 + 0.002, 0], color: '#8c8f94' }),
    part.box([FLAG_L, fh, thick], { at: [fx, (FLAG_Y0 + FLAG_Y1) / 2, m * (-mz / vol)], color }),
    part.ball(POLE_R * 1.6, { at: [0, POLE_H + 0.004, 0], color: '#8c8f94', visualOnly: true }),
  );
  return out;
}

/**
 * The slot a door's tail swings through: wherever its arc, from shut round to open, runs over a wall, a dark groove is
 * drawn on the wall's top, so the tail shows standing in a slot rather than passing through the wall.
 */
function tailSlot({ door, floor }: { door: Door; floor: Rect[] }): PartDef[] {
  const [junctionX, junctionZ] = junction(door.n), [ux, uz] = DIR[door.side], [vx, vz] = DIR[door.pin];
  const pinX = junctionX + PIN * (ux + vx), pinZ = junctionZ + PIN * (uz + vz);
  // About the pin, the shut tail runs from out through the doorway round towards the pin's side; opening turns it a
  // quarter turn further round.
  const sweepFrom = TAIL_FROM, sweepTo = TAIL_TO + OPEN, slotWidth = TAIL_T + 0.012;
  const pointAt = ({ angle, radius = TAIL_R }: { angle: number; radius?: number }): [number, number] => [
    pinX + radius * (trig.cos(angle) * ux + trig.sin(angle) * vx),
    pinZ + radius * (trig.cos(angle) * uz + trig.sin(angle) * vz),
  ];
  const overWall = ([x, z]: [number, number]) => Math.abs(x) < HALF && Math.abs(z) < HALF && !isFree({ floor, x, z });
  // Degree by degree along the sweep, which steps lie over a wall from one edge of the groove to the other; then a
  // straight piece of groove over up to eight.
  const steps = Math.round((sweepTo - sweepFrom) / deg(1)), step = (sweepTo - sweepFrom) / steps;
  const stepOverWall = Array.from({ length: steps }, (_, i) => [-1, 1].every((edge) =>
    overWall(pointAt({ angle: sweepFrom + (i + 0.5) * step, radius: TAIL_R + (edge * slotWidth) / 2 }))));
  const pieces: PartDef[] = [];
  for (let first = 0; first < steps;) {
    if (!stepOverWall[first]) { first++; continue; }
    let last = first;
    while (last + 1 < steps && stepOverWall[last + 1] && last - first < 7) last++;
    const [startX, startZ] = pointAt({ angle: sweepFrom + first * step }), [endX, endZ] = pointAt({ angle: sweepFrom + (last + 1) * step });
    pieces.push(part.box([trig.hypot(endX - startX, endZ - startZ) + 0.001, 0.002, slotWidth], {
      at: [(startX + endX) / 2, WALL_H + 0.0005, (startZ + endZ) / 2], rot: [0, (trig.atan2(startZ - endZ, endX - startX) * 180) / Math.PI, 0],
      color: '#4a4540', visualOnly: true, unlined: true,
    }));
    first = last + 1;
  }
  return pieces;
}

/** The fixed plate of the shift gate, in the stand's coordinates. */
function gate(): PartDef[] {
  const out: PartDef[] = [];
  const edge = REACH + 0.02, block = edge - SLOT / 2, mid = (SLOT / 2 + edge) / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    out.push(part.box([block, 0.04, block], { at: [PEG_X + sx * mid, GATE_Y, PEG_Z + sz * mid] }));
    out.push(part.box([0.02, GATE_Y - 0.02, 0.02], { at: [PEG_X + sx * 0.07, (GATE_Y - 0.02) / 2, PEG_Z + sz * 0.07] }));
  }
  for (const s of [-1, 1]) {
    out.push(part.box([0.02, 0.04, SLOT], { at: [PEG_X + s * (REACH + 0.01), GATE_Y, PEG_Z] }));
    out.push(part.box([SLOT, 0.04, 0.02], { at: [PEG_X, GATE_Y, PEG_Z + s * (REACH + 0.01)] }));
  }
  return out;
}

/** The grip that tips each edge of the table down. */
const EDGE: Record<Dir, string> = { R: 'right edge', N: 'near edge', L: 'left edge', F: 'far edge' };
/** Tilts, each an edge tipped down: gently, one click, or steeply with a '!', two. */
const tilts = (moves: string): SolutionStep[] => moves.split(' ').map((t) => ({ click: EDGE[t[0] as Dir], times: t.endsWith('!') ? 2 : 1 }));

export default defineRoom<Layout & { answer: string }>({
  id: 'flag-door-tilt-table',
  number: 164,
  title: 'Flag-door tilt table',
  group: 'Rolling balls',
  abilities: ['combined-mechanisms', 'spatial-cognition', 'planning'],
  goal: 'Swing open all four flag doors, then bring the ball back to rest in its ring.',
  notes: 'Each grip tips its edge of the table down or up, gently at the first click and steeply at the second; tipped another way, the table comes level before that edge goes down. A peg under the near edge runs in a cross-shaped slot. Each flag door is notched shut and notched open on its pin, and its curved tail turns with it.',
  palette: 'meadow',
  size: [6, 3, 6],
  spawn: { at: [0, 1.15], look: [0, 0.5, -0.6] },
  variants: [
    // Right: the ball rests on door 6, which holds. Near and steep: down to 9, which falls. Far: back up to 6. Right
    // and steep: 6 falls. Left: home. Far: to 1, which holds. Right: past 2 to 3. Far and steep: 3 falls. Near: out
    // to 3. Left: past 2 to 1. Far and steep: 1 falls. Near: down to home.
    {
      runs: [[1, 3], [4, 6], [7, 9], [1, 4], [2, 8], [6, 9]],
      doors: [{ n: 1, side: 'F', pin: 'R' }, { n: 3, side: 'F', pin: 'R' }, { n: 6, side: 'R', pin: 'N' }, { n: 9, side: 'N', pin: 'L' }],
      sill: { n: 5, toward: 'F' }, home: 4,
      answer: 'R N! F R! L F R F! N L F! N',
    },
    // Far: the ball rests on door 3. Left: past 2 to 1. Far and steep: 1 falls. Near: out to 1. Right: past 2 to 3.
    // Far and steep: 3 falls. Near: past home to 9. Left: past 8 to 7. Near and steep: 7 falls. Far: up to 4. Left and
    // steep: 4 falls. Right: past 5 to home.
    {
      runs: [[1, 3], [4, 6], [7, 9], [2, 5], [3, 9], [4, 7]],
      doors: [{ n: 1, side: 'F', pin: 'L' }, { n: 3, side: 'F', pin: 'L' }, { n: 4, side: 'L', pin: 'N' }, { n: 7, side: 'N', pin: 'R' }],
      sill: { n: 5, toward: 'F' }, home: 6,
      answer: 'F L F! N R F! N L N! F L! R',
    },
    // Near: the ball rests on door 8. Left: to 7. Near and steep: 7 falls. Far: out to 7. Right: past 8 to 9. Far:
    // past 6 to 3. Left: past 2 to 1. Far and steep: 1 falls. Near: down to 4. Left and steep: 4 falls. Right: to
    // home, against the sill. Near and steep: 8 falls. Far: back home.
    {
      runs: [[1, 3], [4, 6], [7, 9], [1, 4], [3, 9], [5, 8]],
      doors: [{ n: 1, side: 'F', pin: 'R' }, { n: 4, side: 'L', pin: 'F' }, { n: 7, side: 'N', pin: 'L' }, { n: 8, side: 'N', pin: 'L' }],
      sill: { n: 5, toward: 'R' }, home: 5,
      answer: 'N L N! F R F L F! N L! R N! F',
    },
  ],
  solution: (v) => tilts(v.answer),
  build(r, v) {
    const W = HALF; // the table's outer half-width
    const F = W + GAP; // the frame's inner half-width
    const BAR = 0.05;
    const P = F + BAR + 0.06; // the posts' centres

    // Two posts on a floor beam, holding the frame's pivots, and the shift gate.
    const stand = r.body({
      name: 'stand', at: [TX, 0, TZ], fixed: true,
      parts: [
        part.box([2 * P + 0.2, 0.06, 0.16], { at: [0, 0.03, 0] }),
        ...[-1, 1].map((s) => part.box([0.08, AXIS + 0.04, 0.1], { at: [s * P, (AXIS + 0.04) / 2, 0] })),
        ...gate(),
      ],
    });

    // The frame: a square ring round the table, pinned to the posts on the left-right axis. Frame and table are heavy
    // and their motors stiff, so the ball's weight cannot lean the table.
    const frame = r.body({
      name: 'frame', at: [TX, Y, TZ], mass: 300, role: 'worked',
      parts: [
        ...[-1, 1].map((s) => part.box([2 * (F + BAR), 0.05, BAR], { at: [0, -0.015, s * (F + BAR / 2)] })),
        ...[-1, 1].map((s) => part.box([BAR, 0.05, 2 * F], { at: [s * (F + BAR / 2), -0.015, 0] })),
        ...[-1, 1].map((s) => part.cylinder(0.016, P - F - BAR, { at: [s * (F + BAR + (P - F - BAR) / 2), AXIS - Y, 0], rot: [0, 0, 90], visualOnly: true })),
        ...[-1, 1].map((s) => part.cylinder(0.016, GAP, { at: [0, AXIS - Y, s * (W + GAP / 2)], rot: [90, 0, 0], visualOnly: true })),
      ],
    });
    const pitch = r.hinge(stand, frame, {
      at: [TX, AXIS, TZ], axis: [1, 0, 0], stops: STOPS, start: 2,
      stiffness: 2e7, damping: 3e6, maxForce: 900, handle: false,
    });

    // The table: one deck, the walls, a ring round home, and the peg that runs in the shift gate.
    const floor = floorOf(v);
    const walls = wallRects(floor);
    const pegTop = -DECK, pegBottom = GATE_Y - 0.17 - Y;
    // A sill across the mouth of one corridor at a junction, which the ball cannot climb from either side, however
    // fast it comes.
    const [sillJunctionX, sillJunctionZ] = junction(v.sill.n), [towardX, towardZ] = DIR[v.sill.toward];
    const sillAt: [number, number] = [sillJunctionX + towardX * (HW + 0.015), sillJunctionZ + towardZ * (HW + 0.015)];
    const solid: { part: PartDef; vol: number; x: number; z: number }[] = [
      { part: part.box([2 * W, DECK, 2 * W], { at: [0, -DECK / 2, 0], color: '#efe2c4' }), vol: 4 * W * W * DECK, x: 0, z: 0 },
      ...walls.map((w) => ({ part: wall({ rect: w, floor }), vol: (w[1] - w[0]) * (w[3] - w[2]) * WALL_H, x: (w[0] + w[1]) / 2, z: (w[2] + w[3]) / 2 })),
      { part: part.box([0.02, pegTop - pegBottom, 0.02], { at: [PEG_X, (pegTop + pegBottom) / 2, PEG_Z] }), vol: 0.02 * 0.02 * (pegTop - pegBottom), x: PEG_X, z: PEG_Z },
      {
        part: part.box(towardX ? [0.02, SILL_H, 2 * HW] : [2 * HW, SILL_H, 0.02], { at: [sillAt[0], SILL_H / 2, sillAt[1]] }),
        vol: 2 * HW * SILL_H * 0.02, x: sillAt[0], z: sillAt[1],
      },
    ];
    // A ballast plate under the deck puts the table's centre of mass on both pivots, so the motors hold it level.
    const ballast: Vec3 = [0.5, 0.04, 0.5];
    const bv = ballast[0] * ballast[1] * ballast[2];
    const mx = solid.reduce((m, p) => m + p.vol * p.x, 0), mz = solid.reduce((m, p) => m + p.vol * p.z, 0);
    const [hx, hz] = junction(v.home);
    const ring = (radius: number, y: number, color: string) => part.cylinder(radius, 0.001, { at: [hx, y, hz], color, visualOnly: true });
    const table = r.body({
      name: 'table', at: [TX, Y, TZ], mass: 600, role: 'worked', friction: 0,
      parts: [
        ...solid.map((p) => p.part),
        part.box(ballast, { at: [-mx / bv, -DECK - ballast[1] / 2, -mz / bv] }),
        ring(0.072, 0.0007, '#f2a03d'),
        ring(0.058, 0.0014, '#efe2c4'),
        ...v.doors.flatMap((door) => tailSlot({ door, floor })),
      ],
    });
    const roll = r.hinge(frame, table, {
      at: [TX, AXIS, TZ], axis: [0, 0, 1], stops: STOPS, start: 2,
      stiffness: 2e7, damping: 3e6, maxForce: 450, handle: false,
    });
    r.shiftGate(pitch, roll);
    // A grip at each edge: a left click tips that edge down.
    r.handle(table, pitch, { name: 'near edge', sign: 1, at: [-0.3, WALL_H / 2, W], normal: [0, 0, 1] });
    r.handle(table, pitch, { name: 'far edge', sign: -1, at: [0.25, WALL_H, -W], normal: [0, 0.6, -0.8] });
    r.handle(table, roll, { name: 'right edge', sign: -1, at: [W, WALL_H / 2, 0.3], normal: [1, 0, 0], along: [0, 0, 1] });
    r.handle(table, roll, { name: 'left edge', sign: 1, at: [-W, WALL_H / 2, 0.3], normal: [-1, 0, 0], along: [0, 0, 1] });

    // The flag doors, each on a notched pin standing up from the deck: shut, and a quarter turn open. The goal wants
    // each in its outline, swung open in its notch. The outline stands still while the door tips with the table, so it
    // is judged loosely in place (the pin, which the door's own turn does not move, rises up to 13 cm with the table
    // tipped steeply) and by the door's turn to within 14 degrees: an open door tipped 12 degrees with the table is
    // inside it, and a door short of 1.2 radians on its pin, as the goal once asked, never is.
    const open: Check[] = [];
    for (const d of v.doors) {
      const [jx, jz] = junction(d.n);
      const [ux, uz] = DIR[d.side], [vx, vz] = DIR[d.pin];
      const px = jx + PIN * (ux + vx), pz = jz + PIN * (uz + vz);
      // The body's x runs out through the doorway; its z runs along the leaf, or against it for a door hung the other
      // way, whose parts are mirrored and which swings open the other way about the upright.
      const yaw = trig.atan2(-uz, ux);
      const m = trig.sin(yaw) * -vx + trig.cos(yaw) * -vz > 0 ? 1 : -1;
      const door = r.body({
        name: `door ${d.n}`, at: [TX + px, Y, TZ + pz], rot: [0, (yaw * 180) / Math.PI, 0],
        mass: DOOR_MASS, angularDamping: DOOR_DAMP, friction: 0.2, parts: doorParts(m),
      });
      r.hinge(table, door, {
        name: `door ${d.n} pin`, at: [TX + px, Y, TZ + pz], axis: [0, m, 0], limits: [-0.03, OPEN + 0.03],
        notches: { at: [0, OPEN], hold: HOLD }, stiffness: 300, damping: 30,
      });
      open.push(r.outline(door, {
        name: `door ${d.n} open`, at: [TX + px, Y, TZ + pz], rot: [0, ((yaw + m * OPEN) * 180) / Math.PI, 0],
        horizontal: 0.06, vertical: 0.14, angle: 14,
      }));
    }

    const ball = r.ball({ name: 'ball', at: [TX + hx, Y + BALL + 0.0005, TZ + hz], radius: BALL, mass: 4, color: '#56616c', friction: 0, linearDamping: 1, angularDamping: 3 });
    r.goal(r.outline(ball, { name: 'home', at: [TX + hx, Y + BALL, TZ + hz], vertical: 0.05 }), ...open);
  },
});
