//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Peg drum and chest: three followers ride a pinned drum, and a chest opens only while all three are lifted at once.
//
// A wooden drum lies across a frame at the back of the room, and a crank at its left end turns it one hole a
// click, as far as you like either way. It has three rings of eight holes, each ring banded in the colour of
// its follower (red on the left, yellow in the middle, blue on the right). Two arms rest a ball nose on each ring
// from a beam over the drum, one on the front shoulder and one on the back shoulder, two holes apart round the
// drum. One of them is the ring's follower, in its colour, whose tail rises to a pin held down under a hasp on the
// front of a chest's lid, above the drum; the other is a grey spare arm, joined to nothing but the beam. Which arm
// on each ring is the follower is the variant (below). Two counterweights on the lid's back edge try to swing it
// open. A peg under a follower's nose lifts the follower and slides its pin off its hasp; a click later the peg has
// moved on and the pin drops back under. The lid swings open only while all three pins are off together.
// Three pegs stand head up on a table; a peg set down by a hole drops in and turns with the drum, but only pointing
// straight out of the hole, head out: nearly upright in a hole on the crown, and in the low front hole tipped over
// toward the room, a little past lying on its side. Set in a straight row along the drum, like a chord on a music
// box, the pegs reach their followers one after another, and each hasp lets go while the other two still hold the
// lid. They have to be staggered the way the followers stand: the peg for a follower on the front shoulder two
// holes further round toward the front than the pegs for the followers on the back shoulder, which go in a row. A
// nose is in the way of a peg in the hole right under it, so the pegs go a hole before their followers, and one
// click brings all three under their noses together.
//
// Variants. Which arm on each ring is the follower, and with that the stagger. The drum, its holes, the pegs, the
// chest, the six arms where they rest, the colours, the goal and the notes are the same in all three:
//     v0  red on the front shoulder, yellow and blue on the back     the left peg two holes ahead of the other two
//     v1  yellow on the front shoulder, red and blue on the back     the middle peg two holes ahead
//     v2  blue on the front shoulder, red and yellow on the back     the right peg two holes ahead
// Each solution sets peg 1 in the left ring, peg 2 in the middle and peg 3 in the right, each a hole before its
// follower's nose (the low front hole for the one on the front shoulder, the hole on the crown for the two on the
// back), and clicks the crank once. Any two of these staggers are two pegs apart, each moved two holes: v1's is v0's
// with the left peg two holes back and the middle two ahead, and so on round. So no answer is on the way to another
// or a near miss of one (one peg out, or two pegs a hole each), and a stagger that is not this variant's never has
// all three pins off at once, however far the drum is cranked either way, settled or fast.
// A player tells the variants apart by looking at which colour
// leans forward over the front shoulder (and which arms are grey); or by trying, cheaply: a peg cranked round lifts
// the front and back arm of its ring in turn, and only the follower slides its pin.
//
// How it is built. Each arm turns on the beam, which stands where the tangents to the drum at the two shoulders
// meet over the crown, so a peg pushes a nose straight out whichever way the drum turns (off the tangent, a peg
// drives the nose sideways and jams it one way). A spare arm runs beside its ring, to the right of the follower's,
// and crosses over to the ring at its knee, so the two never touch; it lifts as far as a follower. Every pin rests
// directly over the beam, and each hasp's top is an arc round the beam, so the lid's push goes straight through the
// pivot and a pin slides along its hasp without stirring the lid: only a follower's own weight decides where it
// rests, and it always drops back under its hasp. A lift (5.4 degrees) slides a pin 6 cm, and it is clear after 3.
// Cranked fast, a peg would fling its follower up to hang off its hasp until the next peg came round, so the drum
// is heavily damped (even Shift-clicks turn it no faster than about 2 rad/s, a third of the speed that would let two
// pegs in place do) and the arms are damped and stop just past a full lift. The holes stand 11.25 degrees round
// from the arms' symmetric places and the drum is 0.8 m across, so no two holes of a ring ever stand one over the
// other: a peg set down goes to the nearest hole in plan, and a hole underneath would otherwise take a peg aimed at
// the one above it. The counterweights still pull at the lid's stop, so it stays open without a catch.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D = Math.PI / 180;
type YZ = [number, number];

// The drum lies along x. Points round it are given as (y, z) from its axis; angles from the top, toward the player.
const Y = 0.8, ZD = -2.1;
const R = 0.4, LEN = 1.3;
const RINGS = [-0.4, 0, 0.4];
const PHI0 = 11.25; // the holes stand at PHI0 + 45k: no two holes of a ring ever stand one above the other
const STEP = 45;
const RB = 0.03, HEAD = 0.012; // a peg's ball head, its centre this far out of the hole
const RN = 0.04, NR = R + RN; // an arm's nose ball, resting on the drum
const RP = 0.015; // the pin at the top of each follower's tail

const polar = (th: number, r: number): YZ => [r * trig.cos(th * D), r * trig.sin(th * D)];
const add2 = (a: YZ, b: YZ, k = 1): YZ => [a[0] + k * b[0], a[1] + k * b[1]];
const sub2 = (a: YZ, b: YZ): YZ => [a[0] - b[0], a[1] - b[1]];
const len2 = (a: YZ) => trig.hypot(a[0], a[1]);
const W = (p: YZ, x = 0): Vec3 => [x, Y + p[0], ZD + p[1]];

// Each arm turns on a pivot on the tangent to the drum at its nose, so a peg lifts the nose straight out. The
// tangents at the two shoulders meet over the crown: every arm turns there, on one beam. Every tail ends in a pin
// directly over the beam, under the lid's hasps.
const Q = polar(PHI0, NR / trig.cos(45 * D));
const PIN: YZ = [1.25, Q[1]];
const LUG = 0.12; // the pins stand this far in front of the lid
const Z_FACE = PIN[1] - LUG;
const LID_D = 0.5;
const HINGE: YZ = [PIN[0] - 0.01, Z_FACE - LID_D];
const OPEN = 95; // degrees the lid opens to, against its stop
const XT = -0.05; // each tail runs this far to the left of its ring
const XS = 0.06; // each spare arm runs this far to the right of its ring, and crosses over to it at its knee

// The two places round the drum an arm rests: its nose's angle, and which way a lift turns it.
const SLOTS = {
  front: { th: PHI0 + STEP, sign: -1 },
  back: { th: PHI0 - STEP, sign: 1 },
};
type Slot = keyof typeof SLOTS;
const OTHER: Record<Slot, Slot> = { front: 'back', back: 'front' };
/** Which arm of the left, middle and right ring is its follower: the one on the front shoulder or the back. */
interface Variant { live: [Slot, Slot, Slot] }
const VARIANTS: Variant[] = [
  { live: ['front', 'back', 'back'] }, // red leans forward: the left peg two holes ahead
  { live: ['back', 'front', 'back'] }, // yellow leans forward: the middle peg two holes ahead
  { live: ['back', 'back', 'front'] }, // blue leans forward: the right peg two holes ahead
];
const SIDES = ['left', 'middle', 'right'];
const COLORS = [0, 2, 3]; // red, yellow, blue: each follower and the bands of its ring
const SPARE = '#8f8a84';
/** The six arms: on each ring its follower and its spare arm. */
const armsOf = (v: Variant) => v.live.flatMap((slot, ring) => [
  { name: `${SIDES[ring]} follower`, x: RINGS[ring], live: true, color: COLORS[ring] as number | string, ...SLOTS[slot] },
  { name: `${SIDES[ring]} spare arm`, x: RINGS[ring], live: false, color: SPARE as number | string, ...SLOTS[OTHER[slot]] },
]);
/** The hole a ring's peg goes in for one click to bring it under its follower's nose: one hole toward the front. */
const pegAt = (v: Variant, ring: number): Vec3 => W(polar(SLOTS[v.live[ring]].th + STEP, R), RINGS[ring]);

/** A bar from a to b (y, z) in the plane x, as a box. */
const bar = (a: YZ, b: YZ, w: number, x = 0, o: { color?: number | string; visualOnly?: boolean } = {}): PartDef => {
  const d = sub2(b, a);
  return part.box([w, len2(d), w], { at: [x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], rot: [trig.atan2(d[1], d[0]) / D, 0, 0], ...o });
};
const alongX: Vec3 = [0, 0, 90];

export default defineRoom<Variant>({
  id: 'staggered-pegs',
  number: 123,
  title: 'Peg drum and chest',
  group: 'Cams and linkages',
  abilities: ['spatial-cognition'],
  goal: 'Swing the chest lid open onto its outline.',
  notes: 'The crank turns the drum one hole a click, either way. A peg set down by a hole drops in and turns with the drum. Each follower rests its nose on its own ring; a peg under the nose lifts it, sliding its pin off its hasp on the lid. A grey spare arm rests on each ring too, joined to nothing.',
  palette: 'orchard',
  size: [7, 3, 6],
  spawn: { at: [0.55, 0.75], look: [0.1, 1.45, ZD] },
  variants: VARIANTS,
  solution: (v) => {
    // Each peg tipped forward to point out of the hole pegAt puts it in, to the nearest 15 degrees a player tips it by.
    const tipped = (ring: number): Vec3 => [15 * Math.round((SLOTS[v.live[ring]].th + STEP) / 15), 0, 0];
    return [
      { take: 'peg 1' }, { put: 'peg 1', at: pegAt(v, 0), rot: tipped(0) },
      { take: 'peg 2' }, { put: 'peg 2', at: pegAt(v, 1), rot: tipped(1) },
      { take: 'peg 3' }, { put: 'peg 3', at: pegAt(v, 2), rot: tipped(2) },
      { click: 'crank', times: 1 },
    ];
  },
  build(r, v) {
    const ARMS = armsOf(v);
    const FOLLOWERS = ARMS.filter((a) => a.live);
    // The frame: a rear post at each end carrying the drum's bearing, the arms' beam and the chest.
    const frameParts: PartDef[] = [];
    const XF = 0.76;
    const chestBottom = PIN[0] - 0.43;
    const wyz = (p: YZ): YZ => [Y + p[0], ZD + p[1]];
    for (const s of [-1, 1]) {
      const x = s * XF;
      frameParts.push(
        part.box([0.07, Y + chestBottom, 0.08], { at: [x, (Y + chestBottom) / 2, ZD - 0.3] }),
        part.box([0.16, 0.04, 0.5], { at: [x, 0.02, ZD - 0.15] }),
        part.box([0.06, 0.06, 0.3], { at: [x, Y, ZD - 0.15] }),
        part.cylinder(0.06, 0.08, { at: [x, Y, ZD], rot: alongX }),
        bar(wyz([Q[0] - 0.25, -0.3]), wyz(Q), 0.05, x),
      );
    }
    frameParts.push(part.cylinder(0.018, 2 * XF, { at: W(Q), rot: alongX })); // the arms' beam
    // A board between the posts' tops, under the chest.
    frameParts.push(part.box([2 * XF - 0.07, 0.04, LID_D - 0.06], { at: [0, Y + chestBottom - 0.02, ZD + Z_FACE - LID_D / 2], visualOnly: true }));
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, parts: frameParts });
    // The chest, on the board.
    const zc = Z_FACE - LID_D / 2, yc = Y + chestBottom + 0.19;
    const chest = r.body({
      name: 'chest', at: [0, yc, ZD + zc], fixed: true, color: '#c9a67a',
      parts: [
        part.box([1.2, 0.38, LID_D - 0.02]),
        part.box([1.24, 0.04, LID_D + 0.02], { at: [0, -0.17, 0], color: '#8a6440', visualOnly: true }),
        ...[-0.45, 0.45].map((x) => part.box([0.05, 0.382, LID_D - 0.018], { at: [x, 0, 0], color: '#8a6440', visualOnly: true })),
      ],
    });

    // The drum, with three rings of eight holes.
    const drumParts: PartDef[] = [
      part.cylinder(R, LEN, { rot: alongX, color: '#c99a5e' }),
      part.cylinder(0.035, 0.32, { at: [-LEN / 2 - 0.15, 0, 0], rot: alongX, color: '#8c8c8c' }),
      part.cylinder(0.035, 0.2, { at: [LEN / 2 + 0.1, 0, 0], rot: alongX, color: '#8c8c8c' }),
    ];
    for (const s of [-1, 1]) drumParts.push(part.cylinder(R + 0.012, 0.03, { at: [s * (LEN / 2 - 0.012), 0, 0], rot: alongX, color: '#8a6440', visualOnly: true }));
    RINGS.forEach((x, i) => {
      drumParts.push(part.cylinder(R + 0.002, 0.012, { at: [x - 0.045, 0, 0], rot: alongX, color: COLORS[i], visualOnly: true }));
      drumParts.push(part.cylinder(R + 0.002, 0.012, { at: [x + 0.045, 0, 0], rot: alongX, color: COLORS[i], visualOnly: true }));
      for (let k = 0; k < 8; k++) {
        const th = PHI0 + STEP * k;
        const [y, z] = polar(th, R + 0.001);
        drumParts.push(part.cylinder(0.02, 0.004, { at: [x, y, z], rot: [th, 0, 0], color: '#3b2a1c', visualOnly: true }));
      }
    });
    const drum = r.body({ name: 'drum', at: [0, Y, ZD], mass: 6, friction: 0.1, role: 'worked', angularDamping: 20, parts: drumParts });
    r.hinge(frame, drum, {
      // Round without end either way, a hole a click.
      at: [0, Y, ZD], axis: [1, 0, 0], stops: Array.from({ length: 360 / STEP }, (_, i) => i * STEP * D), start: 0, wrap: true,
      stiffness: 600, damping: 120, maxForce: 15,
      handle: { name: 'crank', at: [-LEN / 2 - 0.3, 0, 0], normal: [-1, 0, 0], sign: -1 },
    });

    // The pegs, waiting on a table to the right.
    const TX = 1.45, TZ = -1.45, TY = 0.78;
    r.body({
      name: 'table', at: [TX, 0, TZ], fixed: true,
      parts: [part.box([0.5, 0.04, 0.36], { at: [0, TY - 0.02, 0] }), ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.04, TY - 0.04, 0.04], { at: [sx * 0.2, (TY - 0.04) / 2, sz * 0.13] })))],
    });
    const pegs: BodyRef[] = [0, 1, 2].map((i) => r.body({
      name: `peg ${i + 1}`, at: [TX - 0.14 + 0.14 * i, TY + 0.05, TZ], mass: 0.15, carry: true, color: 4, friction: 0.1,
      parts: [part.ball(RB, { at: [0, HEAD, 0] }), part.cylinder(0.013, 0.05, { at: [0, -0.025, 0] })],
    }));
    RINGS.forEach((x, i) => {
      for (let k = 0; k < 8; k++) {
        const th = PHI0 + STEP * k;
        r.seat({ name: `ring ${i + 1} hole ${k + 1}`, body: drum, at: W(polar(th, R), x), rot: [th, 0, 0], attach: 'weld', radius: 0.08, accepts: pegs });
      }
    });

    // The arms: on each ring the follower, its arm in the ring's plane and its tail rising to the pin, and the spare
    // arm, which runs to the right of the ring and crosses over to it at its knee.
    for (const f of ARMS) {
      const n = polar(f.th, NR);
      const knee = polar(f.th, NR + 0.065);
      const rel = (p: YZ): YZ => sub2(p, Q);
      const pin = rel(PIN);
      const parts: PartDef[] = f.live ? [
        part.cylinder(0.022, 0.03 - XT, { at: [XT / 2, 0, 0], rot: alongX }),
        bar([0, 0], rel(knee), 0.026),
        bar(rel(knee), rel(n), 0.02),
        part.ball(RN, { at: [0, ...rel(n)] }),
        bar([0, 0], pin, 0.024, XT),
        part.cylinder(RP, 0.02 - XT, { at: [(XT + 0.02) / 2, ...pin], rot: alongX }),
      ] : [
        part.cylinder(0.022, 0.05, { at: [XS, 0, 0], rot: alongX }),
        bar([0, 0], rel(knee), 0.026, XS),
        part.box([XS + 0.02, 0.022, 0.022], { at: [XS / 2, ...rel(knee)] }),
        bar(rel(knee), rel(n), 0.02),
        part.ball(RN, { at: [0, ...rel(n)] }),
      ];
      const body = r.body({ name: f.name, at: W(Q, f.x), mass: f.live ? 0.6 : 0.4, friction: 0, color: f.color, parts });
      r.hinge(frame, body, { at: W(Q, f.x), axis: [1, 0, 0], friction: 1.5, limits: [-0.15, 0.15] });
    }

    // The lid, hinged along its back edge, with a hasp under each follower's pin. A hasp's top is an arc round the
    // beam, so the pin slides along it without lifting the lid, and the lid's push goes straight through the pivot.
    const lidParts: PartDef[] = [
      part.box([1.24, 0.04, LID_D], { at: [0, -0.02, LID_D / 2], color: '#9a6a3c' }),
    ];
    const loc = (p: YZ, x: number): Vec3 => [x, p[0] - HINGE[0], p[1] - HINGE[1]];
    FOLLOWERS.forEach((f) => {
      const u = sub2(PIN, Q), rho = len2(u) - RP, psi0 = trig.atan2(u[1], u[0]);
      const back = 0.04, ahead = 0.012; // how far the hasp reaches either side of the pin, along its slide
      const pts: Vec3[] = [];
      for (let k = 0; k <= 8; k++) {
        const s = -back + ((back + ahead) * k) / 8;
        const psi = psi0 + (f.sign * s) / rho;
        for (const rr of [rho, rho - 0.035]) {
          const p = add2(Q, [rr * trig.cos(psi), rr * trig.sin(psi)]);
          for (const x of [f.x - 0.02, f.x + 0.041]) pts.push(loc(p, x));
        }
      }
      lidParts.push(part.hull(pts, { color: '#5b5048' }));
      const zs = pts.map((p) => p[2]), ys = pts.map((p) => p[1]);
      const z1 = Math.max(...zs) + 0.005, y0 = Math.min(...ys);
      lidParts.push(part.box([0.012, -y0, z1 - LID_D], { at: [f.x + 0.041, y0 / 2, (z1 + LID_D) / 2], color: '#5b5048' }));
    });
    // Counterweight arms at the lid's ends, leaning back past upright.
    const CW_ANG = 30, CW_LEN = 0.24;
    const tip: YZ = [CW_LEN * trig.cos(CW_ANG * D), -CW_LEN * trig.sin(CW_ANG * D)];
    for (const s of [-1, 1]) lidParts.push(bar([0, 0], tip, 0.03, s * 0.66));
    const lid = r.body({ name: 'lid', at: W(HINGE), mass: 1.5, color: '#9a6a3c', friction: 0, parts: lidParts });
    r.hinge(chest, lid, { at: W(HINGE), axis: [1, 0, 0], friction: 1.5, limits: [-OPEN * D, 0.003] });
    for (const s of [-1, 1]) {
      const wgt = r.body({ name: `counterweight ${s < 0 ? 'left' : 'right'}`, at: W(add2(HINGE, tip), s * 0.66), mass: 3, color: '#56525e', parts: [part.cylinder(0.07, 0.07, { rot: alongX })] });
      r.weld(lid, wgt);
    }

    r.goal(r.outline(lid, { at: W(HINGE), rot: [-OPEN, 0, 0] }));
  },
});
