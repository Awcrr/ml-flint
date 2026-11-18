//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Spring scales: a plank across two spring scales, and three iron weights to set in its sockets.
//
// Each scale is a square pan that rides up and down a post on four coil springs, which squeeze under a load
// and stretch when the pan is pulled up. The plank's left end is pinned to the left pan; a steel heel under
// it rests on an anvil on the right pan, and it runs on a third of the span beyond. Its four sockets stand a
// third of the span apart: two between the scales, one right over the heel and one at the tip. Where a weight
// sits decides how it divides between the scales. Between them it sinks both pans; over the heel it loads the
// right pan alone; out on the overhang it loads the right pan by a third more than its own weight and pulls
// the left pan up by that third. A weight of w units moves the pans, in units of 8 cm:
//     socket       1 (by the pin)   2 (by the heel)   3 (over the heel)   4 (the tip)
//     left pan     2w/3 down        w/3 down          -                   w/3 up
//     right pan    w/3 down         2w/3 down         w down              4w/3 down
// The outlines want the left pan up and the right pan down, by amounts that change between variants, each where
// one way of loading the plank, and only one, puts the pans:
//     v0  left 1 up, right 5 down          the 3 at the tip, the 1 over the heel
//     v1  left 2/3 up, right 5 2/3 down    the 2 at the tip, the 3 over the heel
//     v2  left 1/3 up, right 5 1/3 down    the 3 at the tip, the 2 between the scales by the heel
// Only a weight at the tip lifts the left pan, by a third of itself, and a weight between the scales takes some
// of that back, so the left outline says what goes at the tip and whether anything goes between, and what the
// right pan then still lacks says what goes over the heel or between. The traps stand in each: the big weight
// at the tip with nothing between lifts the left pan past its outline in v1 and v2, and a weight between the
// scales sinks the left pan with the right, which only v2 wants, and there only to take back part of the tip's
// lift.
//
// The weights go only into seats: a socket, which welds the weight to the plank, or one of three places on the
// side table, where any weight can be set back. So the plank carries weights only in its four sockets, one to a
// socket: none lies loose on it between them, stands on another weight or rides on a pan, and a push, which
// cannot move a welded weight, moves one only about the table or the floor, never along the plank. The ways of
// loading the plank are the 73 ways of filling the sockets with none, some or all of the three weights.
//
// Each answer is two weights in two sockets, and no two are alike, so none lies on the way to another: a
// solution played on another variant passes only through its own first weight (the 3 or the 2 at the tip, which
// fits no variant's outlines) to its own answer, which leaves a pan a third of a unit (2.7 cm) or more from that
// variant's outline, against the outlines' 1.2 cm. Measured, each answer settles within 4 mm of its outlines,
// and every other way of filling the sockets at least 22 mm off one: in v0 the 3 at the tip with the 1 a socket
// short of the heel (25 mm), in v1 the answer of v2 (23), in v2 the answer of v1 (29). A player tells the
// variants apart by how far the left outline stands above its pan (8, 5.3 or 2.7 cm) and the right one below
// its pan (40, 45 or 43 cm), or by trying: the 3 at the tip lifts the left pan a whole unit, just to its outline
// in v0 and past it in v1 and v2, and a weight over the heel shows what a unit is on the right.
//
// The heel is a round rocker, slick on a slick anvil, so the anvil only ever pushes straight up, at the point
// under the rocker's centre. That centre and the pin lie on one line, raised to about where the weights' own
// centres stand, so the load divides by distance along the plank however far it tips, as the units promise.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const Z = -0.7; // the plane of the plank
const SPAN = 1.5; // hinge pin to heel
const PITCH = SPAN / 3; // between sockets
const XL = -1.0; // the left scale, under the hinge pin
const XR = XL + SPAN; // the right scale, under the heel
const UNIT = 2.5; // kg per unit of weight
const DROP = 0.08; // how far one unit moves a pan
const K = (UNIT * 9.81) / DROP; // spring rate of a scale, N/m

const PAN = 0.3; // the pan's side
const PAN_T = 0.04;
const PAN_Y = 0.85; // the pans' centres where they start
const PAN_TOP = PAN_Y + PAN_T / 2;
const PLANK_T = 0.05, PLANK_W = 0.2;
const PLANK_Y = PAN_TOP + 0.19 + PLANK_T / 2; // the plank's mid-plane
const RAISE = 0.05; // the pin and the heel's centre stand this far above the plank's mid-plane
const PIVOT_Y = PLANK_Y + RAISE;
const HEEL = 0.17; // the heel's radius, so the anvil's top is this far under the pivot
const PLANK_L = 4 * PITCH + 0.07 + 0.1; // a little behind the pin and beyond the tip socket
const PLANK_X = XL - 0.07 + PLANK_L / 2;
const PLANK_TOP = PLANK_Y + PLANK_T / 2;
const M_PLANK = 3;
const M_PAN = 1.2;
const M_LUG = 0.2, M_HEEL = 0.4;
const BASE_TOP = 0.04;
const POST_Z = Z - 0.25;
const STEEL = '#6d7177';

const R_WEIGHT = 0.08;
const H_UNIT = 0.05;
const PAD = 0.008; // the sockets' rims stand this proud of the plank

/** A version of the room: the one way of loading the plank that puts the pans in their outlines. */
interface Variant {
  /** Each weight (in units) and the socket it sets in (1 to 4 from the pin), the one at the tip first. */
  answer: [weight: number, socket: number][];
}
/** How far a loading moves the pans, in units: the left pan's rise and the right pan's drop. */
const panShift = ({ load }: { load: Variant['answer'] }): { rise: number; drop: number } => ({
  rise: load.reduce((sum, [weight, socket]) => sum + (weight * (socket - 3)) / 3, 0),
  drop: load.reduce((sum, [weight, socket]) => sum + (weight * socket) / 3, 0),
});
/** A socket's place along the plank from the plank's centre, as a solution's offset. */
const socketOffset = ({ socket }: { socket: number }): [number, number] => [XL + socket * PITCH - PLANK_X, 0];

export default defineRoom<Variant>({
  id: 'overhang',
  number: 63,
  title: 'Spring scales',
  group: 'Springs',
  abilities: ['combined-mechanisms', 'experimentation', 'quantitative-reasoning'],
  goal: 'Raise the left scale pan to its outline and sink the right pan to its outline, both at once.',
  notes: 'The plank is pinned to the left pan and rests on a heel on the right pan. Each iron weight sets into any socket on the plank; bigger ones are heavier.',
  palette: 'sunroom',
  size: [7, 3, 6],
  spawn: { at: [0.25, 1.4], look: [0.2, 0.8, Z] },
  variants: [
    { answer: [[3, 4], [1, 3]] }, // the left pan one unit up, the right five down
    { answer: [[2, 4], [3, 3]] }, // two thirds of a unit up, five and two thirds down
    { answer: [[3, 4], [2, 2]] }, // a third of a unit up, five and a third down
  ],
  solution: (v) => v.answer.flatMap(([weight, socket]): SolutionStep[] => [
    { take: `weight ${weight}` },
    { put: `weight ${weight}`, on: 'plank', offset: socketOffset({ socket }) },
  ]),
  build(r, v) {
    // What the springs carry from the start: the pans, and the plank with its lug at the pin and its heel at
    // the right pan.
    const share = (PLANK_X - XL) / SPAN;
    const scale = (x: number, name: string, load: number, limits: [number, number], top: PartDef[]) => {
      const post = r.body({
        at: [x, 0, POST_Z], fixed: true,
        parts: [
          part.box([0.44, BASE_TOP, 0.44], { at: [0, BASE_TOP / 2, Z - POST_Z] }),
          part.box([0.07, PAN_Y + 0.3, 0.07], { at: [0, (PAN_Y + 0.3) / 2, 0] }),
          part.box([0.1, 0.03, 0.1], { at: [0, PAN_Y + 0.315, 0] }),
        ],
      });
      const h = PAN_T / 2, lip = 0.025;
      const pan = r.body({
        name, at: [x, PAN_Y, Z], mass: M_PAN, color: 5, friction: 0,
        parts: [
          part.box([PAN, PAN_T, PAN]),
          part.box([PAN, lip, 0.015], { at: [0, h + lip / 2, PAN / 2 - 0.0075] }),
          part.box([PAN, lip, 0.015], { at: [0, h + lip / 2, -PAN / 2 + 0.0075] }),
          part.box([0.015, lip, PAN], { at: [PAN / 2 - 0.0075, h + lip / 2, 0] }),
          part.box([0.015, lip, PAN], { at: [-PAN / 2 + 0.0075, h + lip / 2, 0] }),
          part.box([0.08, 0.06, Z - PAN / 2 - (POST_Z + 0.035)], { at: [0, -0.01, (POST_Z + 0.035 + Z - PAN / 2) / 2 - Z] }),
          part.box([0.11, 0.16, 0.11], { at: [0, 0, POST_Z - Z] }), // the sleeve round the post
          ...top,
        ],
      });
      r.slide(post, pan, { at: [x, PAN_Y, Z], axis: [0, 1, 0], limits, friction: 60 });
      // Four coil springs from the base to the pan's underside, squeezed by the start load.
      const len = PAN_Y - h - BASE_TOP;
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const a: Vec3 = [x + dx * 0.09, BASE_TOP, Z + dz * 0.09], b: Vec3 = [x + dx * 0.09, PAN_Y - h, Z + dz * 0.09];
        r.spring(post, pan, { anchorA: a, anchorB: b, rest: len + (load * 9.81) / K, stiffness: K / 4, damping: 4 });
      }
      return pan;
    };

    // The left pan: a clevis on top holds the pin through the lug on the plank's end.
    const cheek = PIVOT_Y + 0.045 - PAN_TOP;
    const left = scale(XL, 'left pan', M_PAN + M_PLANK * (1 - share) + M_LUG, [-3.5 * DROP, 1.6 * DROP], [
      ...[-1, 1].map((s) => part.box([0.1, cheek, 0.02], { at: [0, PAN_TOP + cheek / 2 - PAN_Y, s * (PLANK_W / 2 + 0.02)] })),
      part.cylinder(0.018, PLANK_W + 0.08, { at: [0, PIVOT_Y - PAN_Y, 0], rot: [90, 0, 0], color: STEEL, visualOnly: true }),
    ]);
    // The right pan: a slick steel anvil on which the plank's heel rests. The heel creeps towards the pin as
    // the plank tips, so the anvil reaches that way; it stops short the other way, where the tipped plank's
    // underside comes down.
    const anvil = PIVOT_Y - HEEL - PAN_TOP;
    const right = scale(XR, 'right pan', M_PAN + M_PLANK * share + M_HEEL, [-6.2 * DROP, 1.5 * DROP], [
      part.box([0.17, anvil, 0.22], { at: [-0.065, PAN_TOP + anvil / 2 - PAN_Y, 0], color: STEEL }),
    ]);

    // The plank, with its four sockets; a steel lug for the pin and the heel under the third are bolted on.
    const sockets = [1, 2, 3, 4].map((i) => XL + i * PITCH - PLANK_X);
    // The heel's side: an arc of the rocker closed off inside the plank, 16 cm across the grain.
    const side: [number, number][] = [[-HEEL * trig.sin(0.2 * Math.PI), 0]];
    for (let a = -36; a <= 36; a += 2) side.push([HEEL * trig.sin((a * Math.PI) / 180), RAISE - HEEL * trig.cos((a * Math.PI) / 180)]);
    side.push([HEEL * trig.sin(0.2 * Math.PI), 0]);
    const arc = side.flatMap(([x, y]): Vec3[] => [[sockets[2] + x, y, -0.08], [sockets[2] + x, y, 0.08]]);
    const plank = r.body({
      name: 'plank', at: [PLANK_X, PLANK_Y, Z], mass: M_PLANK, color: '#c8955a', friction: 0,
      parts: [
        part.box([PLANK_L, PLANK_T, PLANK_W]),
        ...sockets.map((sx) => part.cylinder(R_WEIGHT + 0.02, PAD, { at: [sx, PLANK_T / 2 + PAD / 2, 0], color: '#7a5634', visualOnly: true })),
      ],
    });
    const lug = RAISE + 0.035 - PLANK_T / 2;
    r.weld(plank, r.box({ at: [XL, PLANK_TOP + lug / 2, Z], size: [0.09, lug, PLANK_W - 0.04], mass: M_LUG, color: STEEL, friction: 0 }));
    r.weld(plank, r.body({ at: [PLANK_X, PLANK_Y, Z], mass: M_HEEL, color: STEEL, friction: 0, parts: [part.hull(arc)] }));
    r.hinge(left, plank, { at: [XL, PIVOT_Y, Z], axis: [0, 0, 1], limits: [-0.6, 0.6], friction: 1 });
    // A weight set down along the plank goes into the nearest free socket within 42 cm and is welded there. The
    // weights go only into seats (below), so that is the only way one rests on the plank.
    for (const [i, sx] of sockets.entries()) {
      r.seat({ name: `socket ${i + 1}`, body: plank, at: [PLANK_X + sx, PLANK_TOP + PAD, Z], radius: 0.85 * PITCH, attach: 'weld' });
    }

    // Three iron weights on a side table, one size per unit, each standing in one of three places there. They go
    // only into seats: a socket, or any free place on the table, so a weight can always be taken off the plank.
    r.box({ at: [1.78, 0.35, -1.15], size: [0.7, 0.7, 0.4], fixed: true });
    const homes = [1, 2, 3].map((n): Vec3 => [1.55 + (n - 1) * 0.23, 0.701, -1.15]);
    const weights = [1, 2, 3].map((n) => {
      const hgt = n * H_UNIT;
      return r.body({
        name: `weight ${n}`, at: homes[n - 1], mass: n * UNIT, carry: true, seatsOnly: true, color: STEEL, friction: 0.9,
        parts: [part.cylinder(R_WEIGHT, hgt, { at: [0, hgt / 2, 0] })],
      });
    });
    homes.forEach((at, i) => r.seat({ name: `table place ${i + 1}`, at, radius: 0.3, accepts: weights, holding: weights[i] }));

    // The outlines stand where the answer puts the pans.
    const { rise, drop } = panShift({ load: v.answer });
    r.goal(
      r.outline(left, { at: [XL, PAN_Y + rise * DROP, Z], vertical: 0.012 }),
      r.outline(right, { at: [XR, PAN_Y - drop * DROP, Z], vertical: 0.012 }),
    );
  },
});
