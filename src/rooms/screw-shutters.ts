//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Screw shutters: two shutters close a window only when the threads that drive them run opposite ways.
//
// A window in the back wall is shut by two sliding shutters that hang from a rail and meet in the middle. At the
// start each is parked beside the window, with as much room again behind it in its pocket. Under the window two
// threaded rods lie end to end in three bearings, and a nut at the foot of each shutter rides its own rod. The
// crank is on the left rod, which stays put; a coupling in the middle bearing turns whatever rod lies in the
// right bearings along with it. Both rods have the same hand of thread, so cranking carries the two shutters the
// same way: one closes as the other runs to the back of its pocket, and cranking back only swaps them over. The
// right rod lifts out, and a bench holds two spares that look just like it. One has that hand too and changes
// nothing; the other has the other hand, so its nut runs against the left one and one turn of the crank the
// right way draws them together. Ten turns from the start close both.
//
// Variants: which hand the rods have, and so which spare and which way of the crank close the window. The left
// rod and the fitted right rod always share a hand (the trap), and of the spares one shares it and one does not.
//   v0: the rods are right-handed, spare B is left-handed: fit B, ten left clicks.
//   v1: the rods are right-handed, spare A is left-handed: fit A, ten left clicks.
//   v2: the rods are left-handed, spare A is right-handed: fit A, ten right clicks.
//   v3: the rods are left-handed, spare B is right-handed: fit B, ten right clicks.
// So knowing that the threads must run opposite ways is not the answer: which spare runs opposite, and which way
// the crank then closes, are found in the room. One variant's solution played in another either fits the spare of
// the left rod's hand, which carries both shutters one way as before, or fits the odd spare and cranks it the
// wrong way, which runs both shutters back into their pockets. Neither closes more than one shutter. A player
// tells them apart by trying, cheaply and undoably: the first turn of the crank shows which way it closes the
// left shutter, and one turn with a spare fitted shows whether its nut runs with the left one or against it. The
// rods look alike in every variant, so a thread's hand is found by turning it.
//
// While its rod is out the right shutter is drawn back to its place by a spring. Left where it was instead, it
// could be parked anywhere while the crank moved the left one alone, and any pair of rods would close the window.
// The left rod stays put, and the crank's ten turns either way are exactly the left shutter's travel, so the left
// shutter is always where the crank says: a coupling never jams the crank, it only winds on past a shutter held
// at a stop, and with the left rod out too the crank could be wound round to the same effect as parking.
//
// How the right bearings know which thread lies in them: each rod rests on two square collars hidden in the
// bearing blocks, and a right-handed rod's collars stand 6 cm along from a left-handed one's (every rod also
// carries drawn collars at the other places, so the rods look alike). Under each set of collars is a cradle
// that a rod's weight presses down 8 mm against a spring; the cradle that is down couples the right shutter to
// the crank with that thread's hand. A coupling picks up from wherever the shutter is when a rod goes in.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const BACK = -2.5;
const BOARD = BACK + 0.1; // the front face of the board the window is let into
const SH_Z = BOARD + 0.04; // the plane the shutters slide in
const ROD_Z = BOARD + 0.15;
const ROD_Y = 0.72; // the rods' axis, resting on a pressed cradle
const SINK = 0.008; // how far a rod's weight presses its cradle down
const PITCH = 0.045; // nut travel per turn of a rod
const TURNS = 10;
const RUN = PITCH * TURNS; // parked to closed, and parked to the back of the pocket
const SW = 0.44, SH = 1.0, ST = 0.03; // a shutter's panel
const SY = 0.95 + SH / 2;
const PARK = SW / 2 + 0.005 + RUN; // a parked shutter's centre, either side
const CORE = 0.022; // a rod's radius
const COLLAR = 0.08; // the square collars a rod rests on, inside the bearings
const STEEL = '#a9b1b8';
const SHUTTER = '#e2a84b';

// The right rod and the spares: centred at RX in the right bearings. Collars are given along the rod.
const RX = 0.68, RL = 1.3;
const RH_COLLARS = [-0.615, 0.52];
const LH_COLLARS = [-0.555, 0.58];
// The left rod, which carries the crank.
const LX = -0.695, LL = 1.33;
// Bearings: [x0, x1] of each block.
const BEARINGS: [number, number][] = [[-1.24, -1.17], [-0.08, 0.16], [1.18, 1.36]];
const LEDGE = ROD_Y - 0.11, LEDGE_D = 0.28; // the top of the ledge under the rods, and its depth
// The bench the spares wait on.
const TX = 1.05, TOP = 0.56, SLOTS = [-1.5, -1.3, -1.1];
const REST_Y = TOP + COLLAR / 2 + 0.001;

/** A threaded rod along x: a core, collars to rest on (solid at `solid`, drawn only at the rest) and its thread. */
function rod(len: number, solid: number[], drawn: number[]): PartDef[] {
  const parts = [part.cylinder(CORE, len, { rot: [0, 0, 90] })];
  for (const u of solid) parts.push(part.box([0.03, COLLAR, COLLAR], { at: [u, 0, 0] }));
  for (const u of drawn) parts.push(part.box([0.03, COLLAR, COLLAR], { at: [u, 0, 0], visualOnly: true }));
  for (let u = -len / 2 + 0.08; u < len / 2 - 0.08; u += 0.018) {
    parts.push(part.cylinder(CORE + 0.005, 0.008, { at: [u, 0, 0], rot: [0, 0, 90], visualOnly: true }));
  }
  return parts;
}

type Hand = 'right' | 'left';
const other = (h: Hand): Hand => (h === 'right' ? 'left' : 'right');
/** A version of the room: the hand of the left rod (and of the fitted right rod), and the spare of the other hand. */
interface Variant { rods: Hand; odd: 'A' | 'B' }

export default defineRoom<Variant>({
  id: 'screw-shutters',
  number: 46,
  title: 'Screw shutters',
  group: 'Screws and wedges',
  abilities: ['experimentation'],
  goal: 'Close the two shutters onto their outlines across the window.',
  notes: 'The crank turns the left rod, and through the coupling in the middle bearing whatever rod lies in the right bearings. Each shutter has a nut riding its rod. The right rod lifts out, and the rods on the bench fit its bearings too; while it is out, a spring draws the right shutter back to its place.',
  palette: 'sunroom',
  size: [7.4, 3, 5],
  spawn: { at: [0.15, 0.8], look: [0.2, 1.0, BACK] },
  variants: [
    { rods: 'right', odd: 'B' },
    { rods: 'right', odd: 'A' },
    { rods: 'left', odd: 'A' },
    { rods: 'left', odd: 'B' },
  ],
  solution: (v) => [
    { take: 'right rod' },
    { put: 'right rod', at: [TX, TOP, SLOTS[2]] },
    { take: `spare rod ${v.odd}` },
    { put: `spare rod ${v.odd}`, at: [RX, LEDGE, ROD_Z - 0.08] },
    { click: 'crank', times: v.rods === 'right' ? TURNS : -TURNS },
  ],
  build(r, v) {
    // The board with the window let into it, the rail the shutters hang from and the posts at the pockets' ends.
    const sky = '#e6f4f8', trim = '#c2a179';
    const wx = 0.36, wy0 = 1.06, wy1 = 1.84; // smaller than the closed shutters, so their outlines show round it
    const frame = (size: Vec3, at: Vec3): PartDef => part.box(size, { at, color: trim });
    r.body({
      at: [0, 0, 0], fixed: true,
      parts: [
        part.box([3.1, 1.75, 0.08], { at: [0, 1.3, BOARD - 0.04] }),
        part.box([2 * wx, wy1 - wy0, 0.004], { at: [0, (wy0 + wy1) / 2, BOARD + 0.002], color: sky, visualOnly: true }),
        frame([2 * wx + 0.08, 0.04, 0.02], [0, wy1 + 0.02, BOARD + 0.01]),
        frame([2 * wx + 0.08, 0.04, 0.02], [0, wy0 - 0.02, BOARD + 0.01]),
        frame([0.04, wy1 - wy0, 0.02], [-wx - 0.02, (wy0 + wy1) / 2, BOARD + 0.01]),
        frame([0.04, wy1 - wy0, 0.02], [wx + 0.02, (wy0 + wy1) / 2, BOARD + 0.01]),
        part.box([0.025, wy1 - wy0, 0.01], { at: [0, (wy0 + wy1) / 2, BOARD + 0.006], color: trim, visualOnly: true }),
        part.box([2 * wx, 0.025, 0.01], { at: [0, (wy0 + wy1) / 2, BOARD + 0.006], color: trim, visualOnly: true }),
        // The ledge the bearings stand on, the rail and the pocket posts.
        part.box([2.9, 0.04, LEDGE_D], { at: [0, LEDGE - 0.02, BOARD + LEDGE_D / 2] }),
        part.box([2.92, 0.05, 0.05], { at: [0, 2.03, SH_Z] }),
        part.box([0.04, 1.2, 0.05], { at: [-1.42, 1.45, SH_Z] }),
        part.box([0.04, 1.2, 0.05], { at: [1.42, 1.45, SH_Z] }),
      ],
    });

    // The bearing blocks: closed boxes the rods pass through, so a rod only gets in by being set in its place,
    // with 5 mm to spare round the collars.
    for (const [x0, x1] of BEARINGS) {
      const w = x1 - x0, cx = (x0 + x1) / 2;
      r.body({
        at: [cx, ROD_Y, ROD_Z], fixed: true, color: '#8d7a66',
        parts: [
          part.box([w, 0.02, 0.13], { at: [0, -0.1, 0] }),
          part.box([w, 0.02, 0.13], { at: [0, 0.08, 0] }),
          part.box([w, 0.16, 0.02], { at: [0, -0.01, 0.055] }),
          part.box([w, 0.16, 0.02], { at: [0, -0.01, -0.055] }),
          part.box([0.006, 0.16, 0.09], { at: [-w / 2 + 0.003, -0.01, 0], visualOnly: true }),
          part.box([0.006, 0.16, 0.09], { at: [w / 2 - 0.003, -0.01, 0], visualOnly: true }),
        ],
      });
    }
    // Inside the right bearings: a plate at each end of the right rod, and a block under each cradle pad for the
    // cradle to come down on, so a rod lying in them can only shift a few millimetres.
    const padY = ROD_Y + SINK - COLLAR / 2 - 0.01;
    r.body({
      at: [RX, 0, ROD_Z], fixed: true, color: '#8d7a66',
      parts: [
        part.box([0.01, 0.1, 0.1], { at: [-RL / 2 - 0.011, ROD_Y, 0] }),
        part.box([0.01, 0.1, 0.1], { at: [RL / 2 + 0.011, ROD_Y, 0] }),
        ...[...RH_COLLARS, ...LH_COLLARS].map((u) => part.box([0.03, 0.025, 0.06], { at: [u, padY - 0.01 - SINK - 0.0125, 0] })),
      ],
    });

    // The left rod and its crank, a turn a click: ten turns either way from the start take the left shutter to the
    // middle (left click) or to the back of its pocket.
    const left = r.body({
      name: 'left rod', at: [LX, ROD_Y, ROD_Z], mass: 3, color: STEEL,
      parts: [...rod(LL, [], [-0.51, 0.63]), part.cylinder(0.04, 0.03, { at: [-LL / 2 + 0.015, 0, 0], rot: [0, 0, 90] })],
    });
    const crank = r.hinge(r.room, left, {
      at: [LX, ROD_Y, ROD_Z], axis: [1, 0, 0],
      stops: Array.from({ length: 2 * TURNS + 1 }, (_, i) => (i - TURNS) * 2 * Math.PI), start: TURNS,
      stiffness: 60, damping: 12, maxForce: 40,
      handle: { name: 'crank', at: [-LL / 2, 0, 0], normal: [-1, 0, 0], sign: -1 },
    });

    // The shutters, each with hangers to the rail and a bracket down to its nut.
    const shutter = (side: -1 | 1, name: string) => {
      const x0 = side * PARK;
      const parts: PartDef[] = [
        part.box([SW, SH, ST]),
        part.box([SW, 0.05, ST + 0.01], { at: [0, SH / 2 - 0.025, 0], visualOnly: true }),
        part.box([SW, 0.05, ST + 0.01], { at: [0, -SH / 2 + 0.025, 0], visualOnly: true }),
        part.box([0.05, SH, ST + 0.01], { at: [-SW / 2 + 0.025, 0, 0], visualOnly: true }),
        part.box([0.05, SH, ST + 0.01], { at: [SW / 2 - 0.025, 0, 0], visualOnly: true }),
        part.box([SW - 0.1, 0.03, ST + 0.006], { at: [0, 0, 0], visualOnly: true }),
      ];
      for (const hx of [-0.13, 0.13]) {
        parts.push(part.box([0.03, 0.06, 0.012], { at: [hx, SH / 2 + 0.03, 0], color: '#6b5b4d', visualOnly: true }));
        parts.push(part.cylinder(0.03, 0.02, { at: [hx, 2.03 + 0.055 - SY, 0], rot: [90, 0, 0], color: '#6b5b4d', visualOnly: true }));
      }
      // The bracket and the nut: open on top, so the rod lifts out of it.
      const ny = ROD_Y - SY, nz = ROD_Z - SH_Z;
      parts.push(part.box([0.04, 0.12, 0.012], { at: [0, -SH / 2 - 0.06, 0], color: '#6b5b4d', visualOnly: true }));
      parts.push(part.box([0.04, 0.012, nz + 0.05], { at: [0, -SH / 2 - 0.12, (nz + 0.05) / 2 - 0.006], color: '#6b5b4d', visualOnly: true }));
      parts.push(part.box([0.07, 0.012, 0.07], { at: [0, ny - 0.032, nz], color: '#6b5b4d', visualOnly: true }));
      for (const dz of [-0.032, 0.032]) parts.push(part.box([0.07, 0.07, 0.012], { at: [0, ny, nz + dz], color: '#6b5b4d', visualOnly: true }));
      parts.push(part.box([0.04, -SH / 2 - 0.12 - ny - 0.03, 0.012], { at: [0, (ny + 0.03 - SH / 2 - 0.12) / 2, nz + 0.038], color: '#6b5b4d', visualOnly: true }));
      const b = r.body({ name, at: [x0, SY, SH_Z], mass: 1.5, color: SHUTTER, friction: 0.2, parts });
      const j = r.slide(r.room, b, {
        at: [x0, SY, SH_Z], axis: [1, 0, 0], limits: [-RUN, RUN], friction: 18,
        stiffness: 20000, damping: 3000, maxForce: 400,
      });
      return { b, j };
    };
    const ls = shutter(-1, 'left shutter');
    const rs = shutter(1, 'right shutter');
    // The spring that draws the right shutter back to its place while its rod is out.
    r.spring(r.room, rs.b, { anchorA: [1.4, 1.86, SH_Z], anchorB: [PARK + SW / 2, 1.86, SH_Z], stiffness: 80, damping: 4 });

    // The rods that lift out: the right rod in its bearings, and the two spares on the bench.
    // The fitted rod has the left rod's hand, and so does one spare; the odd spare has the other.
    const rodBody = (name: string, at: Vec3, hand: Hand) => r.body({
      name, at, mass: 2, color: STEEL, carry: true, friction: 0.9, linearDamping: 1, angularDamping: 1,
      parts: rod(RL, hand === 'right' ? RH_COLLARS : LH_COLLARS, hand === 'right' ? LH_COLLARS : RH_COLLARS),
    });
    const fitted = rodBody('right rod', [RX, ROD_Y + SINK + 0.001, ROD_Z], v.rods);
    const spareA = rodBody('spare rod A', [TX, REST_Y, SLOTS[0]], v.odd === 'A' ? other(v.rods) : v.rods);
    const spareB = rodBody('spare rod B', [TX, REST_Y, SLOTS[1]], v.odd === 'B' ? other(v.rods) : v.rods);
    const rods = [fitted, spareA, spareB];

    // Under the right bearings, a cradle for each hand of thread, pressed down by a rod's weight.
    const cradle = (name: string, collars: number[]) => {
      const b = r.body({
        name, at: [RX, padY, ROD_Z], mass: 0.5, friction: 0.9, color: '#8d7a66',
        parts: collars.map((u) => part.box([0.03, 0.02, 0.06], { at: [u, 0, 0] })),
      });
      const j = r.slide(r.room, b, { at: [RX, padY, ROD_Z], axis: [0, 1, 0], stops: [0, -SINK], limits: [-SINK - 0.004, 0], handle: false, stiffness: 20, damping: 2, maxForce: 0.05 });
      // A spring under each pad, so the cradle is pushed up square and never tips the rod along.
      for (const u of collars) r.spring(r.room, b, { anchorA: [RX + u, padY - 0.05, ROD_Z], anchorB: [RX + u, padY - 0.01, ROD_Z], rest: 0.08, stiffness: 150 });
      return j;
    };
    const rhCradle = cradle('right-hand cradle', RH_COLLARS);
    const lhCradle = cradle('left-hand cradle', LH_COLLARS);

    // The threads. A right-handed rod turned the crank's left-click way drives its nut towards +x, a left-handed
    // one towards -x: so with left-handed rods the crank's right clicks close the left shutter.
    const k = PITCH / (2 * Math.PI);
    r.couple(crank, ls.j, v.rods === 'right' ? -k : k);
    r.couple(crank, rs.j, -k, 0, { clutch: { joint: rhCradle, engaged: 1 } });
    r.couple(crank, rs.j, k, 0, { clutch: { joint: lhCradle, engaged: 1 } });

    // The right bearings take any of the three rods; the bench has a place for each.
    r.seat({ name: 'right bearings', at: [RX, ROD_Y + SINK + 0.002, ROD_Z], radius: 0.25, accepts: rods });
    SLOTS.forEach((z, i) => r.seat({ name: `bench ${i + 1}`, at: [TX, REST_Y + 0.001, z], radius: 0.1, accepts: rods }));

    // The bench: a top the rods lie on by their collars, on four legs.
    const legs: PartDef[] = [];
    for (const lx of [-0.62, 0.62]) for (const lz of [-1.56, -1.04]) legs.push(part.box([0.05, TOP - 0.04, 0.05], { at: [lx, (TOP - 0.04) / 2, lz] }));
    r.body({
      at: [TX, 0, 0], fixed: true, color: '#b88a5a',
      parts: [part.box([1.42, 0.04, 0.64], { at: [0, TOP - 0.02, -1.3] }), ...legs, part.box([1.2, 0.04, 0.04], { at: [0, 0.15, -1.3] })],
    });

    r.goal(
      r.outline(ls.b, { at: [-PARK + RUN, SY, SH_Z], horizontal: 0.025 }),
      r.outline(rs.b, { at: [PARK - RUN, SY, SH_Z], horizontal: 0.025 }),
    );
  },
});
