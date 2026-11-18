//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Collars on posts: raise two collars up their posts and leave them there, using nothing but where a weight sits.
//
// Each collar rides loose on a square post, 2 mm clear all round, and carries an arm reaching 95 cm to the front
// and to the back, with three pans on each half (15, 28 and 85 cm out) and an iron knob fast on top of one half,
// between its middle and tip pans. The two halves balance, so the knob makes the collar lopsided: bare, it leans
// towards its knob as far as its play lets it, about a degree, but it still slides up and down freely. A fork on a
// carriage lifts whichever collar it stands under, but the carriage must end up home under its arch, and the arch
// only lets it through with the fork down, so the collars have to stay up on their own.
// A weight set on an arm cocks the collar on its post: the top edge of the collar presses one face, the bottom
// edge the opposite face, and the farther out the load leans, the harder those two edges pinch. What pinches is
// the lean of all the collar carries, knob and weight together. A weight in the tip pan on the knob's half adds to
// the knob's lean, and the pinch holds the collar wherever the fork leaves it, the way a bar clamp's sliding jaw
// locks. In the near pan, sparing the arm, the pinch is too weak and the collar follows the fork back down; the
// middle pan is not enough either. And on the other half the weight works against the knob: in the tip pan it
// balances it, as a lopsided arm seems to ask, and a balanced collar slides like a bare one. So: a weight in the
// tip pan on each collar's knob half, lift each collar to its outline, lower the fork, and bring the carriage home.
//
// Variants: only which half of its arm each collar's knob is on changes; the posts, collars, pans, knobs, weights,
// fork and arch are the same in all three. The weights go in these tip pans (and the knobs are on those halves):
//     v0  left collar's front, right collar's back
//     v1  left collar's back, right collar's back
//     v2  left collar's back, right collar's front
// Any two variants have a collar whose knob is on different halves, and played there, the one's answer puts that
// collar's weight in the tip pan on the half away from its knob, where it balances the knob: the collar goes back
// down to its plinth with the fork. So no variant's answer opens another, and each way of choosing the tip pans
// opens one variant at most (both front ones, none). A collar's two answers are its two tip pans, 1.7 m apart, not
// neighbours; its middle and near pans hold in no variant. A player tells the variants apart by looking: each knob
// sits up on its arm, in view from the start, and each bare collar leans a little towards it. Or by trying, cheaply:
// a weight in a tip pan, the collar lifted and the fork lowered, and it stays or slides.
//
// The pinch is plain contact friction between collar and post. It holds when MU times the lean (how far out from
// the post the centre of mass of collar, knob and weight sits, 49 cm with the answer) clears 9 cm, half the height
// of the collar's bore with its flange, whatever the play. In the engine the knob half's tip pan holds the collar at
// the top for MU from 0.19 up; the nearest wrong way, the other half's tip pan, first sticks, a click down, from
// 0.33 to 0.34, and holds at the top from 0.36 to 0.46 (by collar and half); the knob half's middle pan sticks from
// 0.38, the bare collar from 0.46, the knob half's near pan from 0.50, and the other half's near and middle pans not
// below 0.70. So MU is 0.25, 1.3 times clear of the answer and of the nearest wrong way's first stick. The collar
// weighs 6.4 kg, arm and pans included; the knob, 3.5 kg, is its own body, welded on when the room is built, so it
// weighs exactly that. The weights rest in their pans by contact: a weight joined to the arm by a joint (a hinge or
// weld seat) does not load the pinch in the engine, and the collar slides whatever its reach. Lowered within a fifth of
// a second of reaching the top, before the collar settles on it, the fork takes even the answer down with it; waiting a
// moment there holds it.
//
// The bore is 2 mm clear, so a held collar cocks 1.4 degrees, the ends of its arm 2 cm off the outline's, and the
// outline stands a centimetre below a collar on the raised fork, where a held collar comes to rest once the fork drops
// away. (With a centimetre of play all round, a held collar would cock 6.4 degrees, inside the outline's 12 but with
// the ends of its arm about 10 cm off the outline's, plainly out of it.) The pinch does not depend on the play, but
// with so little of it the engine at its default settings usually lets a held collar slip a click down with the fork,
// at any friction; four PGS iterations (`physics`) hold it, and with them the friction at which each loading
// sticks follows the statics above.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const PX = 1.0; // the posts stand at x = -PX and +PX
const ZP = -0.9; // the plane of the posts, rail and fork
const MU = 0.25; // friction of posts and collars
// The collar: walls H tall, 2 mm clear of the 8 cm post, a flange at the bottom for the fork.
const H = 0.16, IN = 0.042, T = 0.025, OUT = IN + T, FT = 0.02, FO = 0.13;
const COLLAR_MASS = 6.4; // the collar with its arm and pans, spread by volume
// The arm reaches ARM to the front and to the back from the top of the collar, with three pans on each half.
const ARM = 0.95, ARM_T = 0.03, ARM_D = 0.04;
const PANS = [0.15, 0.28, 0.85];
const TIP = PANS[2];
const PAN: Vec3 = [0.125, 0.01, 0.125];
const WEIGHT: Vec3 = [0.1, 0.1, 0.1];
const WEIGHT_MASS = 8;
// The iron knob fast on top of one half of each arm, between its middle and tip pans, as big as it is heavy.
const KNOB_MASS = 3.5, IRON = 7800, KNOB_AT = 0.565;
const KNOB_R = trig.cbrt((3 * KNOB_MASS) / (4 * Math.PI * IRON));
// The plinth each collar rests on at the bottom: narrow across the fork's tines, wide along them.
const PLX = 0.085, PLZ = 0.065, PL = 0.385;
// The fork: two pairs of tines on a beam, lowered GAP under a resting collar's flange; it rises LIFT a click.
const GAP = 0.035, LIFT = 0.15, CLICKS = 3;
const TZ = 0.095, TW = 0.035, TH = 0.035, LT = 0.3;
const FORK_TOP = PL - GAP;
const ROOT = PX - PLX - 0.015 - 0.02; // the outer root crossbar's centre, from the post, at a station
const HALF_B = 0.1; // half the beam between the two pairs of tines
const S = ROOT - HALF_B; // the carriage's travel either way from home
// The carriage's home is an arch over the rail. The lowered fork passes under its sides; a raised fork's inner
// tines meet a side, 2.5 cm off at a station, so the carriage cannot move with the fork up.
const ARCH_X = S - HALF_B - LT - 0.025, ARCH_W = 0.04, ARCH_Z = 0.26;
// A collar on the raised fork, and its outline a centimetre lower, where a held collar rests once the fork drops.
const Y0 = PL + FT + H / 2;
const TOP_Y = FORK_TOP + CLICKS * LIFT + FT + H / 2;
const HELD_Y = TOP_Y - 0.01;
const PAN_Y = Y0 + H / 2 + PAN[1]; // the floor of a pan, on a collar resting upright

type Side = -1 | 1; // back, front
// Each version: which half of its arm each collar's knob is on, left collar then right.
interface Variant { knobs: [Side, Side] }
const VARIANTS: Variant[] = [
  { knobs: [1, -1] }, // left knob in front, right knob at the back
  { knobs: [-1, -1] }, // both at the back
  { knobs: [-1, 1] }, // left at the back, right in front
];

/** A collar's parts, its arm reaching ARM to the front and to the back with three pans on each half. */
function collarParts(): PartDef[] {
  const out: PartDef[] = [];
  const box = (size: Vec3, at: Vec3, color?: string | number) => out.push(part.box(size, { at, color }));
  box([2 * OUT, H, T], [0, 0, IN + T / 2]);
  box([2 * OUT, H, T], [0, 0, -IN - T / 2]);
  box([T, H, 2 * IN], [IN + T / 2, 0, 0]);
  box([T, H, 2 * IN], [-IN - T / 2, 0, 0]);
  const fy = -H / 2 - FT / 2;
  box([2 * FO, FT, FO - IN], [0, fy, (FO + IN) / 2]);
  box([2 * FO, FT, FO - IN], [0, fy, -(FO + IN) / 2]);
  box([FO - IN, FT, 2 * IN], [(FO + IN) / 2, fy, 0]);
  box([FO - IN, FT, 2 * IN], [-(FO + IN) / 2, fy, 0]);
  // Each half of the arm, and its pans: trays with a low rim a weight sits in.
  const LIP = 0.01, LH = 0.024, top = H / 2 + PAN[1];
  for (const half of [-1, 1]) {
    box([ARM_D, ARM_T, ARM - OUT], [0, H / 2 - ARM_T / 2, half * (ARM + OUT) / 2]);
    for (const reach of PANS) {
      const panZ = half * reach;
      box(PAN, [0, H / 2 + PAN[1] / 2, panZ], 2);
      for (const rim of [-1, 1]) {
        box([PAN[0], LH, LIP], [0, top + LH / 2, panZ + rim * (PAN[2] - LIP) / 2], 2);
        box([LIP, LH, PAN[2] - 2 * LIP], [rim * (PAN[0] - LIP) / 2, top + LH / 2, panZ], 2);
      }
    }
  }
  return out;
}

export default defineRoom<Variant>({
  id: 'weight-far-out',
  number: 128,
  title: 'Collars on posts',
  group: 'Locks and linkages',
  abilities: ['combined-mechanisms'],
  goal: 'Raise both collars to their outlines on the posts, and bring the fork carriage home to its outline.',
  notes: 'Each collar rides loose on its post and carries an arm reaching to the front and to the back, with three pans on each half and an iron knob fast on one half. The fork lifts a collar by its flange, and passes under the arch only when lowered. Two iron weights wait on the stand.',
  palette: 'sherbet',
  size: [7, 3, 6],
  physics: { pgsIterations: 4 },
  spawn: { at: [0.2, 1.6], look: [0, 0.55, ZP] },
  variants: VARIANTS,
  solution: ({ knobs: [left, right] }): SolutionStep[] => [
    { take: 'weight 1' },
    { put: 'weight 1', at: [-PX, PAN_Y, ZP + left * TIP] },
    { take: 'weight 2' },
    { put: 'weight 2', at: [PX, PAN_Y, ZP + right * TIP] },
    { click: 'carriage', times: -1 },
    { click: 'fork', times: CLICKS },
    { click: 'fork', times: -CLICKS },
    { click: 'carriage', times: 2 },
    { click: 'fork', times: CLICKS },
    { click: 'fork', times: -CLICKS },
    { click: 'carriage', times: -1 },
  ],
  build(r, { knobs }) {
    // The posts, each on a plinth the collar rests on, and the collars, each with its knob welded on.
    const collars: BodyRef[] = [];
    for (const side of [-1, 1] as const) {
      const x = side * PX;
      const name = side < 0 ? 'left' : 'right';
      r.body({
        name: `${name} post`, at: [x, 0, ZP], fixed: true, friction: MU, color: '#8a8f99',
        parts: [
          part.box([0.08, 1.8, 0.08], { at: [0, 0.9, 0] }),
          part.box([2 * PLX, PL, 2 * PLZ], { at: [0, PL / 2, 0], color: '#b9a49c' }),
          part.box([0.12, 0.03, 0.12], { at: [0, 1.815, 0] }),
        ],
      });
      const collar = r.body({
        name: `${name} collar`, at: [x, Y0 + 0.001, ZP], mass: COLLAR_MASS, friction: MU, color: 3, parts: collarParts(),
      });
      const knobHalf = knobs[side < 0 ? 0 : 1];
      const knob = r.body({
        name: `${name} knob`, at: [x, Y0 + 0.001 + H / 2 + KNOB_R - 0.01, ZP + knobHalf * KNOB_AT], mass: KNOB_MASS,
        color: '#4a4a52', parts: [part.ball(KNOB_R)],
      });
      r.weld(collar, knob);
      collars.push(collar);
    }

    // The weights, on a stand to the left, clear of the left collar's arm.
    const standX = -1.5, standZ = -0.1, standTop = 0.6;
    r.body({
      at: [standX, 0, standZ], fixed: true,
      parts: [part.box([0.6, 0.04, 0.4], { at: [0, standTop - 0.02, 0] }), part.box([0.08, standTop - 0.04, 0.08], { at: [0, (standTop - 0.04) / 2, 0] }), part.box([0.4, 0.03, 0.3], { at: [0, 0.015, 0] })],
    });
    const weights: BodyRef[] = [];
    for (const [i, dx] of [[1, -0.15], [2, 0.15]] as const) {
      weights.push(r.body({
        name: `weight ${i}`, at: [standX + dx, standTop + WEIGHT[1] / 2 + 0.002, standZ], mass: WEIGHT_MASS, carry: true, friction: 0.8,
        color: '#4a4a52', linearDamping: 0.3, angularDamping: 0.5,
        parts: [
          part.box(WEIGHT),
          part.box([0.012, 0.035, 0.012], { at: [-0.025, WEIGHT[1] / 2 + 0.0175, 0], visualOnly: true }),
          part.box([0.012, 0.035, 0.012], { at: [0.025, WEIGHT[1] / 2 + 0.0175, 0], visualOnly: true }),
          part.box([0.064, 0.012, 0.012], { at: [0, WEIGHT[1] / 2 + 0.035, 0], visualOnly: true }),
        ],
      }));
    }
    // Each pan takes a weight; so does each place on the stand.
    collars.forEach((collar, k) => {
      const x = (k === 0 ? -1 : 1) * PX;
      for (const half of [1, -1]) {
        for (const reach of PANS) r.seat({ body: collar, at: [x, Y0 + 0.001 + H / 2 + PAN[1] + WEIGHT[1] / 2 + 0.003, ZP + half * reach], radius: 0.07, accepts: weights });
      }
    });
    for (const dx of [-0.15, 0.15]) r.seat({ at: [standX + dx, standTop + WEIGHT[1] / 2 + 0.002, standZ], radius: 0.1, accepts: weights });

    // The rail and the carriage, home between the posts.
    r.box({ at: [0, 0.015, ZP], size: [2 * (PX - PLX - 0.015), 0.03, 0.1], fixed: true, color: '#b9a49c' });
    const cy = 0.03 + 0.003 + 0.05;
    const sleeve = (dx: number, dz: number, sx: number, sz: number) => part.box([sx, FORK_TOP - TH - 0.025 - (cy + 0.05), sz], { at: [dx, (FORK_TOP - TH - 0.025 + cy + 0.05) / 2 - cy, dz] });
    const carriage = r.body({
      name: 'carriage', at: [0, cy, ZP], mass: 12, role: 'worked', friction: 0.3,
      parts: [
        part.box([0.24, 0.1, 0.26]),
        sleeve(-0.035, 0, 0.012, 0.082), sleeve(0.035, 0, 0.012, 0.082), sleeve(0, -0.035, 0.058, 0.012), sleeve(0, 0.035, 0.058, 0.012),
      ],
    });
    r.slide(r.room, carriage, {
      at: [0, cy, ZP], axis: [1, 0, 0], stops: [-S, 0, S], start: 1,
      stiffness: 20000, damping: 5000, maxForce: 400,
      handle: { name: 'carriage', at: [0, 0, 0.13], normal: [0, 0, 1] },
    });

    // The fork: tines at both ends of a beam, so it serves either post.
    const fy = FORK_TOP - TH / 2;
    const forkParts: PartDef[] = [part.box([2 * HALF_B, TH, 0.05])];
    for (const e of [-1, 1]) {
      forkParts.push(part.box([0.04, TH, 2 * TZ + TW], { at: [e * HALF_B, 0, 0] }));
      for (const z of [-TZ, TZ]) forkParts.push(part.box([LT, TH, TW], { at: [e * (HALF_B + LT / 2), 0, z] }));
    }
    forkParts.push(part.box([0.045, 0.5, 0.045], { at: [0, -TH / 2 - 0.25, 0], visualOnly: true }));
    const fork = r.body({ name: 'fork', at: [0, fy, ZP], mass: 6, role: 'worked', friction: 0.6, parts: forkParts });
    r.slide(carriage, fork, {
      at: [0, fy, ZP], axis: [0, 1, 0], stops: Array.from({ length: CLICKS + 1 }, (_, i) => i * LIFT),
      stiffness: 40000, damping: 6000, maxForce: 900,
      handle: { name: 'fork', at: [0, 0, 0.025], normal: [0, 0, 1] },
    });

    // The arch at home: two sides on legs, a bar across the top front and back.
    const lo = FORK_TOP + 0.02, hi = FORK_TOP + CLICKS * LIFT + 0.08, x = ARCH_X - ARCH_W / 2;
    const arch: PartDef[] = [];
    for (const e of [-1, 1]) {
      arch.push(part.box([ARCH_W, hi - lo, 2 * ARCH_Z], { at: [e * x, (lo + hi) / 2, 0] }));
      for (const f of [-1, 1]) arch.push(part.box([ARCH_W, lo, 0.04], { at: [e * x, lo / 2, f * (ARCH_Z - 0.02)] }));
    }
    for (const f of [-1, 1]) arch.push(part.box([2 * x + ARCH_W, 0.04, 0.04], { at: [0, hi + 0.02, f * (ARCH_Z - 0.02)] }));
    r.body({ name: 'arch', at: [0, 0, ZP], fixed: true, color: '#b9a49c', parts: arch });

    r.goal(
      ...collars.map((c, k) => r.outline(c, { at: [(k === 0 ? -1 : 1) * PX, HELD_Y, ZP], vertical: 0.04, angle: 12 })),
      r.outline(carriage, { at: [0, cy, ZP] }),
    );
  },
});
