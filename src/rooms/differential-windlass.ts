//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Millstone windlass: raise a 60 kg millstone with a crank too weak to lift it on a plain tackle.
//
// A waist-high windlass stands against the back wall: a level shaft, turned by a crank, carrying three barrels
// side by side. The rope is wound on the middle barrel. It comes down off its front, round the sheave of a block on
// the millstone, and back up to a heavy hook hanging in an eye on the frame. The stone rides up between the frame's
// posts. The crank is weak: it stalls above 30 N·m. It turns either way, 200 clicks (25 turns) each way from the start.
//
// Hung in the eye, the rope is a plain two-fall tackle. The stone pulls about 300 N on each fall, nearly 50 N·m
// at a barrel of 16 cm, and the crank stalls at once. The hook also hangs on either outer barrel. A rope made fast
// there winds onto that barrel over its back, so the barrel pays rope out as the middle one takes it in: the block
// rises by half the difference of the two radii for each radian, and the crank feels the fall's 300 N at that
// difference. An outer barrel as big as the middle one pays out exactly as fast as the middle one winds in: the crank
// turns freely and the stone never moves. One 6 cm thinner pays out 6 cm a radian less, so the block rises 3 cm a
// radian on the crank's left clicks and the crank needs only 18 to 20 N·m. One 6 cm fatter does the same the other
// way: it raises the stone on the right clicks. One 14 cm thinner asks 42 N·m, and the crank stalls as in the eye.
// Nineteen or twenty clicks (two and a half turns) the right way bring the stone into its outline. Taken off a
// barrel, the hook leaves the stone on the plain tackle, which lets it back down.
//
// Variants: the barrels' sizes, and so which barrel the hook goes on and which way the crank then raises the stone.
// The barrels sit where they always do; only their radii change (left, middle, right, in cm):
//   v0  10, 16, 16: the left barrel, 19 left clicks. The right barrel is the middle one's twin.
//   v1  16, 16, 22: the right barrel, 19 right clicks. The left barrel is the middle one's twin.
//   v2   6, 20, 14: the right barrel, 19 left clicks. The left barrel, 14 cm thinner than the middle one, stalls the
//       crank at 42 N·m, and the eye at 60.
// So knowing the textbook windlass, a thin barrel against a fat one, is not the answer: which barrel differs from the
// middle one by a little, not nothing and not much, and which way it then takes the rope, are found in the room. In
// each variant the eye and one barrel are traps, and every place but the answer leaves the stone on the floor
// either way of the crank: the twin turns freely, the eye and the very thin barrel stall it one way and pay rope out
// the other, and the answer's barrel cranked the wrong way pays rope out. So no variant's solution opens another:
// v0's turns v1's twin and stalls v2's very thin barrel; v1's and v2's turn v0's twin, and each pays rope out on the
// other's right barrel. A player tells them apart by looking, at each outer barrel against the middle one (the same,
// a little thinner or fatter, or much thinner), or by trying: hung on a barrel, a click or two each way shows
// whether the stone rises, the crank turns freely, or it stalls.
//
// Rope paid out while the stone lies on the floor (the crank turned back with the hook in the eye, say) lies slack,
// drawn sagging, and is wound in again before the stone rises: click for click where it was paid out, or at the
// answer's 4.7 cm a click once the hook has moved. The eye pays out 12.6 cm a click (15.7 in v2), so a dozen clicks
// back there cost about thirty on the answer before the stone stirs. The reset takes it all up.
//
// How it is built. The engine's cables keep the drums they are built with, so a rope whose second end goes onto
// whichever barrel the hook hangs on is made from hidden parts. Behind each outer barrel a small latch, sprung
// up from inside the head beam, sinks 1.5 cm under the 20 kg hook, which is welded to it there. Inside each
// outer barrel a hidden wheel is a drum of the rope at that barrel's radius. Couplings clutched on the latch
// lock the wheel to the shaft while the latch is down: the barrel pays out as it turns, and the rope's pull on
// the wheel reaches the crank through the lock. While the latch is up, they hold the wheel to the frame: the barrel
// carries nothing and the pull goes into the frame. The rope's drum joint is a third joint on the wheel that
// follows it with almost no force, so the cable solver always sees the wheel as held. Every free joint keeps a
// little friction: the engine holds a joint with none rigid.
//
// The hook only ever hangs in those three places; it is seat-only, and on its rope, so set down anywhere else it
// stays in the hand. (Let down loose, it would lie on the floor behind the barrel, and the crank drag it about while
// the stone stayed put, so a player who had aimed at the right barrel and clicked the right way would see nothing
// happen.) The three places are at one height and equally far from the line the block's sheave rises on (the stone is
// guided), which moves a centimetre or two with the barrels' sizes. So moving the hook never asks for more rope than
// there is, which would make the rope yank the stone up, and never leaves more than a centimetre slack, at any height
// of the stone. The shaft is low so that the barrels' tops can be seen and aimed at. A barrel's hang point is hidden
// behind it, and little of what can be aimed at in front of a barrel is within a seat's 12 cm catch of it, none of a
// fat one's, so a yellow catch drawn on each latch stands just over the barrel's crown, alike on both barrels, to show
// where the hook goes and to be aimed at.

import { defineRoom, part, type JointRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const SY = 1.3; // the shaft's axis: low enough that the barrels' tops can be aimed at
const SZ = -1.7;
const AX: Vec3 = [-1, 0, 0]; // a positive turn lifts the front of every barrel
const BL = 0.15; // barrel length
const XL = -0.26, XM = 0, XR = 0.26; // the left barrel, the middle one (the rope's barrel), the right one
const POST = 0.56; // the frame's posts
const PITCH = Math.PI / 4;
const TURNS = 200; // crank stops behind the start, and as many ahead
const STALL = 30; // the crank's greatest torque, N·m
const GAP = 0.03; // a hook on a barrel hangs with its crossbar this far behind the barrel
const KNOT = 0.2; // the hook's crossbar down to the rope's knot under its ball
const DROP = 0.015; // a barrel's latch sinks this far under the hook
const EYE_X = -0.13, EYE_Z = SZ + 0.32; // the frame's eye, in front of the gap between the left and middle barrels
const STONE_R = 0.28, THICK = 0.14;
const Y0 = THICK / 2 + 0.001; // the millstone's centre, resting
const SHEAVE_Y = 0.3; // the block's sheave axle
const RISE = 0.456; // the outline, between the 19th and 20th click's heights
const CLICKS = 19; // the crank's clicks that raise the stone into it, on the barrel that works, the way that works
const BEAM_Y = 1.92;
const COIL = 0.012; // rope wound on the middle barrel
const IRON = '#56504b';
const ROPE = '#4a3a2c';
const EYE_COLOUR = 5; // the palette's yellow

type Side = 'left' | 'right';
/** A version of the room: the barrels' radii, and the answer they make. */
interface Variant {
  /** The left, middle (the rope's) and right barrels' radii, m. */
  barrels: [number, number, number];
  /** The barrel the hook raises the stone from, and which way the crank does it there (+1 left clicks, -1 right). */
  answer: { side: Side; way: 1 | -1 };
}
const VARIANTS: Variant[] = [
  // Thin, fat, fat: the thin barrel, left clicks. The right barrel is the middle one's twin.
  { barrels: [0.1, 0.16, 0.16], answer: { side: 'left', way: 1 } },
  // Fat, fat, fatter: the fatter barrel, right clicks. The left barrel is the middle one's twin.
  { barrels: [0.16, 0.16, 0.22], answer: { side: 'right', way: -1 } },
  // Very thin, fatter, middling: the middling barrel, left clicks. The very thin one stalls the crank.
  { barrels: [0.06, 0.2, 0.14], answer: { side: 'right', way: 1 } },
];

type V2 = [number, number];
/** The point in the floor plane equally far from three points. */
function circumcentre(a: V2, b: V2, c: V2): V2 {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const n = (p: V2) => p[0] * p[0] + p[1] * p[1];
  return [
    (n(a) * (b[1] - c[1]) + n(b) * (c[1] - a[1]) + n(c) * (a[1] - b[1])) / d,
    (n(a) * (c[0] - b[0]) + n(b) * (a[0] - c[0]) + n(c) * (b[0] - a[0])) / d,
  ];
}

/**
 * Where the stone rides, for a variant's barrels. The hook hangs behind the left barrel, behind the right barrel, or
 * in the eye. The block's rope leaves the sheave straight under the point equally far from all three, so moving the
 * hook between them never asks for more rope than there is, whatever height the stone is at.
 */
function geometry([left, middle, right]: Variant['barrels']) {
  const L: V2 = [XL, SZ - left - GAP], R: V2 = [XR, SZ - right - GAP], E: V2 = [EYE_X, EYE_Z];
  const [xs, zr] = circumcentre(L, R, E);
  const zl = SZ + middle + COIL; // the rope comes down off the front of the middle barrel
  // Also the sheave's radius, and the stone's centre line.
  return { xs, zl, zr, sr: (zl - zr) / 2, zs: (zl + zr) / 2 };
}

export default defineRoom<Variant>({
  id: 'differential-windlass',
  number: 87,
  title: 'Millstone windlass',
  group: 'Pulleys and winches',
  abilities: ['quantitative-reasoning'],
  goal: 'Raise the millstone into its outline.',
  notes: 'The crank is weak, and turns either way. The rope comes down off the front of the middle barrel, round the block on the millstone and back up to the hook in the eye. The hook also hangs on either outer barrel; a rope hung there is wound round that barrel over its back.',
  palette: 'harbour',
  size: [6, 3, 5],
  spawn: { at: [-0.2, 0.9], look: [0.05, 0.8, SZ] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const [x, radius] = v.answer.side === 'left' ? [XL, v.barrels[0]] : [XR, v.barrels[2]];
    return [
      { take: 'hook' },
      { put: 'hook', at: [x, SY + radius, SZ - radius - GAP] },
      { click: 'crank', times: v.answer.way * CLICKS },
    ];
  },
  build(r, v) {
    const [leftR, middleR, rightR] = v.barrels;
    const { xs: XS, zl: ZL, zr: ZR, sr: SR, zs: ZS } = geometry(v.barrels);
    // The frame: two posts the millstone rides between, a head beam across their tops, and the eye.
    const postH = BEAM_Y + 0.06;
    const ring = (x: number, y: number, z: number) => [
      part.box([0.11, 0.02, 0.03], { at: [x, y, z - 0.04], color: EYE_COLOUR }),
      part.box([0.11, 0.02, 0.03], { at: [x, y, z + 0.04], color: EYE_COLOUR }),
      part.box([0.03, 0.02, 0.05], { at: [x - 0.04, y, z], color: EYE_COLOUR }),
      part.box([0.03, 0.02, 0.05], { at: [x + 0.04, y, z], color: EYE_COLOUR }),
    ];
    const eyeY = SY - 0.0135 - 0.01; // the ring plate's mid-height, under the hook's crossbar
    const frame = r.body({
      name: 'frame', at: [0, 0, 0], fixed: true,
      parts: [
        ...[-POST, POST].flatMap((x) => [
          part.box([0.12, postH, 0.2], { at: [x, postH / 2, SZ + 0.03] }),
          part.box([0.32, 0.06, 0.56], { at: [x, 0.03, SZ + 0.03] }),
          // The groove the stone's lug runs in.
          part.box([0.012, RISE + 0.35, 0.05], { at: [x - Math.sign(x) * 0.061, (RISE + 0.35) / 2 + 0.03, ZS], color: IRON, visualOnly: true }),
          part.cylinder(0.06, 0.13, { at: [x, SY, SZ], rot: [0, 0, 90], color: IRON, visualOnly: true }),
        ]),
        // The head beam, deep enough to carry the eye in front and hide the latches' springs behind.
        part.box([2 * POST + 0.16, 0.12, 0.56], { at: [0, BEAM_Y, SZ + 0.03] }),
        // The eye: an iron ring plate hung from the beam on a rod.
        part.box([0.025, BEAM_Y - 0.06 - eyeY, 0.025], { at: [EYE_X, (BEAM_Y - 0.06 + eyeY) / 2, EYE_Z - 0.06], color: EYE_COLOUR }),
        ...ring(EYE_X, eyeY, EYE_Z),
      ],
    });

    // The shaft and its three barrels, the rope wound on the middle one. Iron rims, spoked, show it turn.
    const rim = (x: number, rr: number) => [
      part.cylinder(rr + 0.015, 0.02, { at: [x, 0, 0], rot: [0, 0, 90], color: IRON }),
      part.box([0.022, 2 * rr + 0.012, 0.025], { at: [x, 0, 0], color: '#d9d2c4', visualOnly: true }),
    ];
    const barrel = (x: number, rr: number) => [
      part.cylinder(rr, BL, { at: [x, 0, 0], rot: [0, 0, 90] }),
      ...rim(x - BL / 2 - 0.01, rr), ...rim(x + BL / 2 + 0.01, rr),
    ];
    const shaft = r.body({
      name: 'shaft', at: [0, SY, SZ], mass: 15, role: 'worked',
      parts: [
        part.cylinder(0.035, 2 * POST + 0.28, { at: [0.06, 0, 0], rot: [0, 0, 90], color: IRON }),
        ...barrel(XL, leftR), ...barrel(XM, middleR), ...barrel(XR, rightR),
        part.cylinder(middleR + COIL, BL - 0.04, { at: [XM, 0, 0], rot: [0, 0, 90], color: ROPE, visualOnly: true }),
      ],
    });
    const stops = Array.from({ length: 2 * TURNS + 1 }, (_, i) => (i - TURNS) * PITCH);
    const crank = r.hinge(frame, shaft, {
      at: [0, SY, SZ], axis: AX, stops, start: TURNS, stiffness: 300, damping: 60, maxForce: STALL,
      handle: { name: 'crank', at: [POST + 0.2, 0, 0], normal: [1, 0, 0] },
    });

    // The rope's end on a barrel (see the top): a sprung latch behind each outer barrel, and a hidden payout wheel
    // inside it, locked to the shaft while the hook weighs the latch down and held by the frame otherwise. On the
    // latch, drawn only, a yellow catch, as the eye is yellow, stands on a stem just over the barrel's crown, tilted to
    // face the front: the place a hook hangs on a barrel is hidden behind it, and this shows it, and is something to
    // aim at within a seat's catch of it.
    const latch = (x: number, rr: number, name: string) => {
      const at: Vec3 = [x, SY + DROP, SZ - rr - GAP];
      const rise = rr + 0.015;
      const p = r.body({
        name: `${name} latch`, at, mass: 5, color: IRON,
        parts: [
          part.box([0.03, 0.03, 0.02]),
          part.box([0.02, rise, 0.015], { at: [0, rise / 2, -0.03], color: EYE_COLOUR, visualOnly: true }),
          part.box([0.11, 0.012, 0.08], { at: [0, rise, -0.03], rot: [40, 0, 0], color: EYE_COLOUR, visualOnly: true }),
        ],
      });
      const k = r.slide(frame, p, { at, axis: [0, 1, 0], stops: [0, -DROP], clicked: false, friction: 5 });
      // Its spring hangs it from the head beam, the coil inside the beam, straight over the latch.
      const top: Vec3 = [x, BEAM_Y - 0.03, at[2]];
      r.spring(frame, p, { anchorA: [top[0], top[1] + 0.05, top[2]], anchorB: top, stiffness: 2000, rest: 0.05 - 0.035 });
      return { body: p, joint: k, at };
    };
    const payout = (x: number, rr: number, k: JointRef, name: string) => {
      const q = r.body({ name: `${name} payout`, at: [x, SY, SZ], mass: 3, parts: [part.cylinder(rr * 0.5, 0.08, { rot: [0, 0, 90] })] });
      // No joint here is left with zero friction: a free joint with none is held rigid by the engine.
      const o = { at: [x, SY, SZ] as Vec3, axis: AX, friction: 0.001 };
      const lock = r.hinge(shaft, q, { ...o, stiffness: 20000, damping: 400, maxForce: 3000 });
      const hold = r.hinge(frame, q, { ...o, stiffness: 20000, damping: 400, maxForce: 3000 });
      const drum = r.hinge(frame, q, { ...o, stiffness: 2000, damping: 40, maxForce: 0.5 });
      r.couple(crank, lock, 0, 0, { clutch: { joint: k, engaged: 1 } });
      r.couple(crank, hold, 0, 0, { clutch: { joint: k, engaged: 0 } });
      r.couple(crank, drum, 0, 0, { clutch: { joint: k, engaged: 0 } });
      r.couple(crank, drum, 1, 0, { clutch: { joint: k, engaged: 1 } });
      return { joint: drum, radius: -rr };
    };
    const leftLatch = latch(XL, leftR, 'left');
    const rightLatch = latch(XR, rightR, 'right');
    const leftPay = payout(XL, leftR, leftLatch.joint, 'left');
    const rightPay = payout(XR, rightR, rightLatch.joint, 'right');

    // The hook: a crossbar that rests on a ring or lug, a shank, a heavy iron ball; the rope is knotted under it. It
    // goes down only in its three places: on its rope, set down loose it would be dragged about the floor.
    const eyeAt: Vec3 = [EYE_X, SY, EYE_Z];
    const hook = r.body({
      name: 'hook', at: eyeAt, mass: 20, carry: true, seatsOnly: true, friction: 0.8, color: IRON, angularDamping: 3,
      parts: [
        part.box([0.09, 0.025, 0.025]),
        part.box([0.022, KNOT - 0.1, 0.022], { at: [0, -(KNOT - 0.1) / 2, 0] }),
        part.ball(0.05, { at: [0, -KNOT + 0.05, 0] }),
      ],
    });
    r.seat({ name: 'eye', body: frame, at: eyeAt, radius: 20, accepts: [hook], attach: 'rest' });
    // A barrel's seat is on its latch, behind the barrel. However wide its radius (25 cm round the latch behind a
    // barrel of 10 cm, 32 behind one of 16), it catches a put only within SEAT_CATCH, 12 cm: from in front, at the
    // yellow catch over the barrel's crown.
    const reach = (rr: number) => 0.25 + ((rr - 0.1) * 0.07) / 0.06;
    r.seat({ name: 'left barrel', body: leftLatch.body, at: leftLatch.at, radius: reach(leftR), accepts: [hook], attach: 'weld' });
    r.seat({ name: 'right barrel', body: rightLatch.body, at: rightLatch.at, radius: reach(rightR), accepts: [hook], attach: 'weld' });

    // The millstone and its block, riding up between the posts.
    const lugL = XS + POST - 0.066, lugR = POST - 0.066 - XS;
    const stone = r.body({
      name: 'millstone', at: [XS, Y0, ZS], mass: 60, color: '#c4b9a2', linearDamping: 0.5,
      parts: [
        part.cylinder(STONE_R, THICK),
        part.cylinder(0.055, 0.005, { at: [0, THICK / 2 + 0.002, 0], color: '#5c554c', visualOnly: true }),
        // The lugs, set high enough on the stone's rim to clear the posts' feet while it rests.
        part.box([lugL - STONE_R + 0.02, 0.05, 0.04], { at: [-(STONE_R - 0.02 + lugL) / 2, 0.02, 0], color: IRON, visualOnly: true }),
        part.box([lugR - STONE_R + 0.02, 0.05, 0.04], { at: [(STONE_R - 0.02 + lugR) / 2, 0.02, 0], color: IRON, visualOnly: true }),
        // An iron stem up from the stone's eye to the block, and the block's cheeks round its sheave.
        part.box([0.03, SHEAVE_Y - Y0 - THICK / 2 - SR, 0.03], { at: [0, (SHEAVE_Y - Y0 + THICK / 2 - SR) / 2, 0], color: IRON, visualOnly: true }),
        part.box([0.012, 2 * SR + 0.05, 2 * SR + 0.04], { at: [-0.03, SHEAVE_Y - Y0, 0], color: IRON, visualOnly: true }),
        part.box([0.012, 2 * SR + 0.05, 2 * SR + 0.04], { at: [0.03, SHEAVE_Y - Y0, 0], color: IRON, visualOnly: true }),
        part.cylinder(SR, 0.035, { at: [0, SHEAVE_Y - Y0, 0], rot: [0, 0, 90], color: '#e2686f', visualOnly: true }),
      ],
    });
    r.slide(r.room, stone, { at: [XS, Y0, ZS], axis: [0, 1, 0], limits: [-0.003, RISE + 0.12], friction: 20 });

    // The rope: off the front of the middle barrel, down round the sheave, up to the knot under the hook.
    const front: Vec3 = [XM, SY, ZL];
    const L: Vec3 = [XS, SHEAVE_Y, ZL], R: Vec3 = [XS, SHEAVE_Y, ZR];
    const knot: Vec3 = [EYE_X, SY - KNOT, EYE_Z];
    const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const length = dist(front, L) + dist(L, R) + dist(R, knot) + 0.01;
    r.cable({
      name: 'rope', points: [[r.room, front], [stone, L], [stone, R], [hook, knot]], length,
      drums: [{ joint: crank, radius: middleR }, leftPay, rightPay],
    });

    // A little dressing: crates and a spare coil of rope by the left wall.
    r.body({
      at: [-2.4, 0, -2.05], fixed: true, color: '#b98a5a',
      parts: [
        part.box([0.6, 0.5, 0.6], { at: [0, 0.25, 0] }),
        part.box([0.5, 0.4, 0.5], { at: [0.05, 0.7, 0.02], rot: [0, 12, 0] }),
        part.box([0.62, 0.04, 0.04], { at: [0, 0.4, 0.305], color: '#8f6a45', visualOnly: true }),
        part.box([0.62, 0.04, 0.04], { at: [0, 0.1, 0.305], color: '#8f6a45', visualOnly: true }),
      ],
    });
    r.body({
      at: [-1.6, 0, -2.15], fixed: true, color: '#9b7a52',
      parts: [
        part.cylinder(0.26, 0.07, { at: [0, 0.035, 0] }),
        part.cylinder(0.24, 0.07, { at: [0, 0.105, 0] }),
        part.cylinder(0.11, 0.005, { at: [0, 0.143, 0], color: '#3b2f24', visualOnly: true }),
      ],
    });

    r.goal(r.outline(stone, { at: [XS, Y0 + RISE, ZS] }));
  },
});
