//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ramp and bin: a ball runs off a high shelf and must get over a low wall into a bin. The board leaning on the wall
// as a ramp never gets it there; laid on the floor where the ball comes down, it bounces it over.
//
// v0: on the left a stand carries a shelf sloping down towards the wall at 12 degrees, its lip 1.25 m up and out over
// the open floor, with a pointed post either side of the trough's end. The ball waits behind a gate near the top.
// Lifting the gate rolls it down the shelf and off the lip at 1.55 m/s (1.5 across, 0.4 down); it falls 1.2 m and comes
// down 0.75 m out, at 5 m/s. 1.7 m from the lip stands a padded wall 0.4 m high, and behind it the bin: a floor, two
// low sides and a tall backboard. A board 0.9 m long, faced with rubber, leans on the wall as a ramp from the floor to
// the wall's top edge at 30 degrees, its ends cut level so its top face meets the floor in an edge. It is the only
// thing the player can carry.
//
// The ramp looks like the way in, and the cup is lower than the ball starts, so there is height enough. But the fall
// spends it: the floor is dead, and the ball comes away from it rolling at 1.48 m/s, the speed it left the shelf with.
// To roll up 0.4 m it would need 2.4 m/s (v^2 = 10gh/7). It reaches the ramp, climbs it in little springy hops to 11 cm
// and rolls back to the stand. Nothing in the room can make it roll faster: the board is the only loose piece, no seat
// holds it as a chute under the lip, and carried it keeps the tilt it had, so set down on open floor it topples flat. It
// cannot bridge the 1.9 m from the lip to the wall's top either.
//
// The crux: the height the ball falls is the energy it needs, and a springy board gives it back. Laid flat on the floor
// under the lip, the board throws the ball straight back up to 1.24 m (about 0.93 of the height it fell), and the ball
// carries its 1.5 m/s on through the bounce, so it crosses the wall with its underside 0.42 m above the top and comes
// down 0.38 m inside the bin. The board does it lying any way round with its middle anywhere within 0.95 m along the
// line and 0.1 m across it that keeps the ball's landing point on its face: take, put, lift the gate.
//
// Variants: where the ball comes down, and so where the board goes. In v1 the room is turned round and moved over: the
// stand is on the right, its lip at x = -0.1 and 1.6 m up, and the ball waits at the top of the shelf against its stop,
// so it leaves at 1.6 m/s, falls 1.55 m and comes down 0.88 m out, at x = -0.99, with the wall 2.1 m from the lip and
// the bin beyond it on the left. v2 keeps v0's side, but its stand is taller and further over: the lip at x = 0.25 and
// 1.9 m up, the ball where v0's waits, so it leaves as v0's does, falls 1.85 m and comes down 0.92 m out, at x = 1.17,
// with the wall 2.05 m from the lip. The three landing points are 0.98 and 1.18 m apart, more than the board is long.
// The trap is the same in each: the ball comes off the dead floor rolling at the speed it left the shelf with (1.55 m/s
// in v1, 1.47 in v2) and climbs the ramp to 12 and 11 cm. So is the answer: laid flat with the landing point on its
// face, the board throws the ball back up to 0.93 of its fall with its speed across kept, so it crosses the wall with
// its underside 0.59 m (v1) and 1.05 m (v2) above the top and comes down 0.42 and 0.59 m inside the bin; any way round,
// from a window 0.95 m long on the line as in v0. Take, put (its middle about x = -1 in v1, 1.2 in v2), lift the gate.
// Each solution aims the board 0.1 m short of where it should lie, on the lip's side, as it topples towards the wall.
//
// No variant's answer opens another. v0's board laid in v1 ends 0.37 m short of where v1's ball comes down, and v1's
// laid in v0 0.34 m short of v0's. Anywhere else, the other variant's stand or wall is where the board would go: it is
// refused, and set down at the nearest place it fits (as the game does for a person aiming there) it lies 0.52 m or
// more from the landing point, or in the bin. In v1 and v2 the wall stands 1.22 and 1.13 m past the landing point, so a
// board pushed against it ends 0.31 and 0.22 m short; in v0, 0.96 m past, a board against the wall takes the ball on
// its end. A player tells the variants apart by looking: which side the stand is on, how high its shelf is (1.25, 1.6
// or 1.9 m) and where the wall stands. Or by trying: lifting the gate shows where the ball comes down, and the reset
// undoes it. Measured from the lip, though, the ball comes down alike in all three, 0.74 to 0.92 m out. It must come
// down short of the ramp's foot and still be thrown over the wall, and leave the shelf too slowly to roll up the ramp,
// so any fall this room can give brings it down about 0.6 to 1.2 m out, within a board's length of any other. So the
// variants move the landing point about the room, turning the stand round and changing its height and the ball's start
// so that the fall and the throw are each one's own: a new layout, which is all this room allows.
//
// Restitution is averaged between the two bodies in a contact (as in cushion-shot): the ball, floor, stand, wall and
// bin have none and the board has 2, so the ball bounces fully off the board and not at all off anything else. The
// engine gives back less off a light board resting on the floor than off a heavy one (3 kg under a 0.5 kg ball returned
// 62% of the height), so the board weighs 12 kg against the ball's 0.3; a ball of 0.15 to 0.6 kg, a board of 6 to 24 kg
// or spin damping on the ball from 0 to 0.5 all still sink it from anywhere in that window. The board is damped
// (linearly 2, angularly 6): set down tilted from the ramp, it topples flat towards its high end and lies still within
// about a second, 11 cm from where it was aimed, where undamped it would clatter on its springy faces for up to five
// seconds and end anywhere up to 21 cm off. The posts at the lip stop the board being set across the shelf's end: put
// there, turned diagonally, it could topple off onto the landing spot, a bounce nobody meant; with the
// posts the board cannot reach the lip, and their tips take nothing.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { SolutionStep } from '../core/types.ts';

const ZL = -1.3; // the line the ball runs along, across the room in front of the player
const R = 0.07; // the ball
// The shelf: one slab sloping down towards the wall, its top face ending in the lip.
const SLOPE = 12, SHELF_LEN = 1.05, TROUGH = 0.2, SHELF_T = 0.05;
const OVERHANG = 0.6; // the stand's face, this far back from the lip
// The wall, and the bin behind it.
const HW = 0.4, TW = 0.12;
const BIN_LEN = 0.9, BIN_W = 0.8, BIN_RIM = 0.15, BACK_H = 1.3;
// The board, and the ramp it leans in at the start: its underside from the floor to the wall's top edge.
const BOARD: Vec3 = [0.9, 0.05, 0.3];
const RAMP = 30;
const SPRING = 2; // restitution: averaged with the ball's 0, a contact of 1

const WOOD = '#b98a5e', STAND = '#9c714c', RUBBER = '#34393c', PAD = '#c96f5a', BALL = '#3b6fc4';

const POST_H = 0.3; // the posts at the lip, above the rails

interface Variant {
  /** Which way the ball runs, from the stand towards the wall: +1 to the right (+x), -1 to the left. */
  dir: 1 | -1;
  /** The lip: across the room (x), and how high its top face is. */
  lip: number;
  high: number;
  /** How far up the shelf from the lip the ball's centre starts, behind the gate. */
  start: number;
  /** From the lip to the wall's face, along the line. */
  wall: number;
  /** Where the answer aims the board's middle, on the line: 0.1 m short of where it lies once it has toppled flat. */
  board: number;
}

// Each comes down somewhere else (x, and how far out from the lip), more than a board's length from the others.
const VARIANTS: Variant[] = [
  { dir: 1, lip: -0.75, high: 1.25, start: 0.85, wall: 1.7, board: -0.75 + 0.7 }, // v0: x = -0.01, 0.74 out
  { dir: -1, lip: -0.1, high: 1.6, start: 0.93, wall: 2.1, board: -0.9 }, // turned round: x = -0.99, 0.88 out
  { dir: 1, lip: 0.25, high: 1.9, start: 0.85, wall: 2.05, board: 1.1 }, // taller, further over: x = 1.17, 0.92 out
];

const rad = (d: number) => (d * Math.PI) / 180;
/** A square post 4 cm across standing up from `foot`, h tall, its top a point. */
const post = ([x, y, z]: Vec3, h: number): Vec3[] => [
  ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([u, v]) => [[x + 0.02 * u, y, z + 0.02 * v], [x + 0.02 * u, y + h - 0.04, z + 0.02 * v]] as Vec3[]),
  [x, y + h, z],
];
/** A plank L long (its underside), T thick and W wide, its ends cut parallel, the top face set back k along -x. */
const plank = (L: number, T: number, W: number, k: number): Vec3[] => [-W / 2, W / 2].flatMap((z) => [
  [-L / 2, -T / 2, z], [L / 2, -T / 2, z], [-L / 2 - k, T / 2, z], [L / 2 - k, T / 2, z],
] as Vec3[]);

export default defineRoom<Variant>({
  id: 'ramp-and-bin',
  number: 172,
  title: 'Ramp and bin',
  group: 'Rolling balls',
  abilities: ['combined-mechanisms', 'out-of-the-box'],
  goal: 'Get the ball into the bin behind the wall.',
  notes: 'Lifting the gate lets the ball roll down the shelf and off its end. The board is springy, with a rubber face; the ball, the floor, the wall and the bin are not.',
  palette: 'sunroom',
  size: [7, 3, 6],
  spawn: { at: [0.1, 2.4], look: [0.1, 0.75, ZL] },
  dressing: { rug: false },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'board' },
    { put: 'board', at: [v.board, 0, ZL] },
    { click: 'gate', times: 1 },
  ],
  build(r, v) {
    // Along the line, everything is measured from the lip towards the wall, D turning it round. The sums keep D as a
    // factor, so v0 builds to the last digit and its recordings play back.
    const D = v.dir, XLIP = v.lip, HLIP = v.high, BALL_S = v.start;
    const XW = XLIP + D * v.wall;
    const a = rad(SLOPE), ca = trig.cos(a), sa = trig.sin(a);
    /** A point s up the slope from the lip, n above the shelf's top face, dz across it. */
    const shelfAt = (s: number, n: number, dz = 0): Vec3 => [XLIP - D * s * ca + D * n * sa, HLIP + s * sa + n * ca, ZL + dz];
    const tilt: Vec3 = [0, 0, -D * SLOPE];

    // The stand and its shelf: one sloping slab with a rail along each side and a stop at the top, on a block whose
    // top follows the slab's underside. The lip stands out over the open floor.
    const x0 = shelfAt(SHELF_LEN, 0)[0] - D * 0.08, x1 = XLIP - D * OVERHANG;
    const under = (x: number) => HLIP - SHELF_T / ca + D * (XLIP - x) * trig.tan(a);
    r.body({
      name: 'stand', at: [0, 0, 0], fixed: true, friction: 0.5, restitution: 0, color: STAND,
      parts: [part.hull([-0.25, 0.25].flatMap((dz) => [[x0, 0, ZL + dz], [x1, 0, ZL + dz], [x0, under(x0), ZL + dz], [x1, under(x1), ZL + dz]] as Vec3[]))],
    });
    r.body({
      name: 'shelf', at: [0, 0, 0], fixed: true, friction: 0.5, restitution: 0, color: WOOD,
      parts: [
        part.box([SHELF_LEN, SHELF_T, TROUGH + 0.08], { at: shelfAt(SHELF_LEN / 2, -SHELF_T / 2), rot: tilt }),
        ...[-1, 1].map((s) => part.box([SHELF_LEN, 0.06, 0.04], { at: shelfAt(SHELF_LEN / 2, 0.03, s * (TROUGH / 2 + 0.02)), rot: tilt })),
        part.box([0.04, 0.1, TROUGH], { at: shelfAt(SHELF_LEN - 0.02, 0.05), rot: tilt }),
        ...[-1, 1].map((s) => part.hull(post(shelfAt(0.025, 0.04, s * (TROUGH / 2 + 0.02)), POST_H))),
      ],
    });

    // The gate: a blade across the trough just below the ball, lifted by its handle, beside a post on the far side.
    const g = shelfAt(BALL_S - R - 0.02, 0);
    const gate0: Vec3 = [g[0], g[1] + 0.08, ZL];
    r.body({
      name: 'gate post', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [part.box([0.05, 0.4, 0.05], { at: [g[0], g[1] + 0.17, ZL - TROUGH / 2 - 0.08] })],
    });
    const gate = r.body({
      name: 'gate', at: gate0, mass: 1, role: 'worked', friction: 0,
      parts: [part.box([0.03, 0.14, TROUGH - 0.02]), part.box([0.04, 0.04, TROUGH + 0.06], { at: [0, 0.12, 0] })],
    });
    r.slide(r.room, gate, {
      at: gate0, axis: [0, 1, 0], stops: [0, 0.18], stiffness: 3000, damping: 300, maxForce: 30,
      handle: { name: 'gate', at: [0, 0.14, 0], normal: [0, 1, 0], along: [0, 0, 1] },
    });

    const ball = r.ball({
      name: 'ball', at: shelfAt(BALL_S, R + 0.001), radius: R, mass: 0.3, restitution: 0, friction: 0.5,
      linearDamping: 0, angularDamping: 0.2, color: BALL,
    });

    // The wall, padded, and the bin behind it: a floor, two low sides and a tall backboard.
    r.body({
      name: 'wall', at: [0, 0, 0], fixed: true, restitution: 0, color: PAD,
      parts: [part.box([TW, HW, BIN_W + 0.4], { at: [XW + D * TW / 2, HW / 2, ZL] })],
    });
    const b0 = XW + D * TW, b1 = b0 + D * BIN_LEN;
    r.body({
      name: 'bin', at: [0, 0, 0], fixed: true, restitution: 0, friction: 0.8,
      parts: [
        part.box([BIN_LEN, 0.03, BIN_W], { at: [(b0 + b1) / 2, 0.015, ZL] }),
        ...[-1, 1].map((s) => part.box([BIN_LEN, BIN_RIM, 0.03], { at: [(b0 + b1) / 2, BIN_RIM / 2, ZL + s * (BIN_W / 2 + 0.015)] })),
        part.box([0.05, BACK_H, BIN_W + 0.06], { at: [b1 + D * 0.025, BACK_H / 2, ZL] }),
      ],
    });
    const bin = r.zone({ name: 'bin floor', at: [(b0 + b1) / 2, 0.13, ZL], size: [BIN_LEN, 0.2, BIN_W], look: 'paint' });

    // The board, leaning on the wall as a ramp, its underside on the floor and on the wall's top edge. Its ends are cut
    // level for the ramp, so its top face runs down to the floor in an edge.
    const [L, T, W] = BOARD;
    const ramp = rad(RAMP), cr = trig.cos(ramp), sr = trig.sin(ramp);
    const toe = XW - D * HW / trig.tan(ramp); // where the underside meets the floor
    const k = D * T / trig.tan(ramp);
    const centre: Vec3 = [toe + D * (L / 2) * cr - D * (T / 2) * sr, (L / 2) * sr + (T / 2) * cr + 0.002, ZL];
    const board = r.body({
      name: 'board', at: centre, rot: [0, 0, D * RAMP], mass: 12, restitution: SPRING, friction: 0.6,
      carry: true, color: WOOD, linearDamping: 2, angularDamping: 6,
      parts: [
        part.hull(plank(L, T, W, k)),
        part.box([L - 0.03, 0.006, W - 0.02], { at: [-k, T / 2 + 0.003, 0], color: RUBBER, visualOnly: true }),
      ],
    });
    r.seat({ name: 'ramp', at: centre, rot: [0, 0, D * RAMP], holding: board });

    r.goal(bin.holds(ball));
  },
});
