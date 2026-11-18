//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rope dancer: stand a painted acrobat upright on a knife edge, with a lantern on its head.
//
// The acrobat stands with its sole on a steel ridge on top of a post and rocks on it, about an axis pointing
// at the player, between stops 35 degrees either way, where the sole lies flat on one of the ridge's flanks.
// It holds a balance pole with an open cup on each end, and from each end an iron rod runs down to a level bar
// well below its feet with two hooks, an inner one (34 cm out) and an outer one (56 cm out). A socket on its head
// takes the lantern, and an iron knob is fast on one rod, level with the knife edge. Acrobat, pole, rods and knob
// are one piece. A weight set in a cup, or the lantern in the socket, is fixed there; a weight hung on a hook
// swings free and hangs plumb. The socket and the cups tip with the acrobat, and the lantern or a weight goes into
// one only tipped to match. The two iron weights are unequal, 1.2 and 1.8 kg, and look it. Bare, the acrobat
// leans on a stop.
//
// Two things must be found. First: the cups look like the place for the weights, but with them there the centre of mass
// is well above the knife edge and the acrobat lies on a stop whatever the left-right balance; balanced is not steady.
// A weight hanging from a hook pulls as if all its mass were at the hook, far below the edge, and only with both
// weights on hooks is the centre of mass under the edge. With the lantern on, it stands
//     weights in both cups                    27 to 30 cm above the edge   lies on a stop
//     heavy in a cup, light on a hook         14 to 16 cm above            lies on a stop
//     light in a cup, heavy on a hook          8 to 9 cm above             lies on a stop
//     the heavy weight alone on a hook         3 cm above                  lies on a stop
//     both on hooks                            5 cm below (My -0.30 kg m)  stands, leaning as left and right differ
// Second, which hook each weight takes. The knob makes the acrobat lopsided, and only one way of hanging the two
// weights, one on each side, balances it: the knob's moment about the edge is what the weights' must cancel.
// Each variant has the knob on one side, and sized (as heavy as it looks, at the weights' density) so that:
//     v0  small knob (0.13 kg) on the right    heavy on the right inner hook, light on the left outer
//     v1  middling knob (0.43 kg) on the left  heavy on the right inner hook, light on the left inner
//     v2  big knob (0.71 kg) on the right      heavy on the left outer hook, light on the right outer
//     v3  small knob (0.13 kg) on the left     heavy on the left inner hook, light on the right outer
// Hung the heavy on the right and the light on the left, the weights turn the acrobat (kg m, + to the right)
// -0.06 heavy inner and light outer, +0.20 both inner, +0.34 both outer, +0.60 heavy outer and light inner, and
// the same the other way with the heavy on the left; the knobs turn it 0.06, 0.20 and 0.34 kg m towards their side.
// So each answer nets nothing in its own variant and at least 0.12 kg m in any other; the nearest wrong ways in
// each variant, the other answers among them, lean the acrobat 22 to 26 degrees (atan of 0.12 to 0.14 over 0.30),
// and every other way lies on a stop (degrees it settles at, + leaning left):
//     v0  answer 0.1   light right inner + heavy left inner 26   light right outer + heavy left inner -22 (v3's)
//     v1  answer 0.1   light left outer + heavy right outer -24  light right outer + heavy left inner 26 (v3's)
//     v2  answer 0.1   light right inner + heavy left inner -24
//     v3  answer 0.1   light left inner + heavy right inner -26  light left outer + heavy right inner 22 (v0's)
// So nothing transfers, and no fixed way does: both on the outer hooks opens only v2 (heavy left), both on the
// inner only v1 (heavy right), heavy in and light out (the lever law) only v0 or v3, by side; heavy out and light
// in, and the cups, never. A player tells the variants apart by the knob's side and size, or by hanging both
// weights and watching which way, and how far, the acrobat leans.
//
// Physics. The engine spreads a body's mass by volume, so only the figure and the pole are solid and the rods, bars and
// hooks are drawn: the bare figure (1.5 kg) has its centre of mass 22 cm over the edge. The knob is its own body,
// welded on when the room is built, so it weighs exactly its mass, and it is level with the edge so it moves the centre
// of mass sideways only: the sensitivity, 0.30 kg m under the edge with both weights hung, is the same in every
// variant. The figure is small, its head 45 cm over the knife edge, and the post 0.8 m tall, so the cups, hooks and
// socket stay below the player's eye in every pose and can be aimed at from above; a heavy weight on a low outer hook
// at a stop still hangs 4 cm clear of the floor. The hooks point 9 cm at the player, so a weight on a low inner hook
// passes in front of the post (3 cm clear). The cups are wide and shallow so their floors show over the rim even tipped
// on a stop. The knife edge is a passive hinge, limited at the stops, with friction 2, so the acrobat settles and the
// door opens about 5 s after the last weight. The outline holds the acrobat to 1.5 degrees: the right way settles
// within 0.2, and a wrong way that stands 22 degrees over can still swing round slowly near upright when a piece goes
// on mid-swing, for up to 0.9 s within 2 degrees (and longer than the goal's 1 s within 6); within 1.5 it stays under
// 0.8 s. The ridge's flanks are steep and slick, so nothing set on them stays, and nothing else stands within reach of
// the swinging rods and weights, so the acrobat cannot be propped upright. Every solution hangs the right-hand weight
// first, which keeps the acrobat on its right stop in every variant, so each solution's steps land on the same hooks
// when played on another.
//
// So that it can be played with its goal hidden, a ghost of the lantern stands in the socket of the acrobat's ghost.
// Without it the lantern on its head would be the part of the goal the room does not show: the lantern has no sideways
// pull, so the acrobat stands upright in its ghost without it, and the room would stay shut with no sign why. The room
// also checks that the socket holds the lantern (without the lantern, weights in the cups may stand), and the ghost
// asks only where the lantern is, within 3 cm sideways and 2 cm up or down, at any turn, since the socket takes it at
// any turn about the acrobat's length; with the acrobat within its ghost's 1.5 degrees, the lantern in the socket is
// within 1.2 cm of its own. It is the same in every variant.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { add, deg, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -0.9; // the plane the acrobat swings in
const EDGE = 0.8; // the knife edge's height: the acrobat's sole rocks on it
const STOP = 35; // the stops, degrees either way
const LEAN = -STOP; // it is built leaning on its right-hand stop
const RIDGE = 0.1; // half the width of the knife edge's flanks, which slope at the stops' angle
// The acrobat, in its own frame: the origin on the knife edge, upright.
const POLE_Y = 0.225, POLE_X = 0.45, POLE_R = 0.013;
const CUP_FLOOR = POLE_Y + POLE_R + 0.01, CUP_R = 0.064;
// Each rod ends in a level bar with a hook at each end, an inner and an outer, all at one depth, pointing at the
// player so the weights hang in front of the post.
const INNER = 0.34, OUTER = 0.56, HOOK_Y = -0.375, HOOK_Z = 0.09;
const KNOB_X = 0.476, KNOB_Y = 0; // the iron knob on one rod, level with the knife edge
const HEAD_Y = 0.45; // the socket on the head, where the lantern's base sits
const W_DROP = 0.12; // a weight's eye down to its underside
const LIGHT = 1.2, HEAVY = 1.8; // the two weights, kg
const IRON_DENSITY = 3300; // the weights' and the knob's: sizes show mass

const IRON = '#5b5560', DARK = '#4a3b40', WOOD = '#c99e78', SKIN = '#f3c9a8', BRASS = '#d4a94e';
const BENCH: Vec3 = [1.2, 0.62, -0.35];

type Side = -1 | 1; // left, right
type Reach = typeof INNER | typeof OUTER;
interface Variant {
  /** The side of the rod the iron knob is on. */
  knob: Side;
  /** Where each weight hangs in the answer: a side and a reach. */
  heavy: [Side, Reach];
  light: [Side, Reach];
}
// The knob is sized so that the answer, and only it, balances left against right.
const VARIANTS: Variant[] = [
  { knob: 1, heavy: [1, INNER], light: [-1, OUTER] }, // a small knob on the right
  { knob: -1, heavy: [1, INNER], light: [-1, INNER] }, // a middling knob on the left
  { knob: 1, heavy: [-1, OUTER], light: [1, OUTER] }, // a big knob on the right
  { knob: -1, heavy: [-1, INNER], light: [1, OUTER] }, // a small knob on the left
];
/** The knob's mass: what balances the two weights hung as the answer says, at the knob's reach. */
const knobMass = (v: Variant) => -(HEAVY * v.heavy[0] * v.heavy[1] + LIGHT * v.light[0] * v.light[1]) / (v.knob * KNOB_X);

/** A point on the acrobat, from its frame to the world, leaning `lean` degrees. */
const onAcrobat = (p: Vec3, lean = LEAN): Vec3 => add([0, EDGE, Z], rotate(quatFromEuler([0, 0, lean]), p));
const hookAt = ([side, reach]: [Side, Reach]): Vec3 => [side * reach, HOOK_Y, HOOK_Z];

/** A bar from a to b in the x-y plane, at depth z. */
function bar(a: [number, number], b: [number, number], t: number, z: number, o: { color?: string | number; visualOnly?: boolean } = {}): PartDef {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return part.box([trig.hypot(dx, dy) + t * 0.6, t, t], { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], rot: [0, 0, (trig.atan2(dy, dx) * 180) / Math.PI], ...o });
}

export default defineRoom<Variant>({
  id: 'rope-dancer',
  number: 109,
  title: 'Rope dancer',
  group: 'Levers and weights',
  abilities: ['quantitative-reasoning'],
  goal: 'Stand the acrobat upright in its outline on the post, with the lantern on its head.',
  notes: 'The acrobat rocks on a knife edge; its pole, iron rods and knob are one piece with it. A cup, or the socket on its head, fixes whatever is set in it. A weight hung on a hook swings free.',
  palette: 'sherbet',
  size: [6, 3, 6],
  spawn: { at: [0.25, 0.75], look: [0.45, 0.85, Z] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    // The lantern on the head, then the weight for the right-hand rod, whose hook the acrobat still leans on (it
    // stays on that stop), then the one for the left-hand rod, which swings it up to stand.
    const right = v.heavy[0] > 0 ? ['heavy weight', v.heavy] as const : ['light weight', v.light] as const;
    const left = v.heavy[0] > 0 ? ['light weight', v.light] as const : ['heavy weight', v.heavy] as const;
    return [
      { take: 'lantern' },
      { put: 'lantern', at: onAcrobat([0, HEAD_Y, 0]), rot: [0, 0, LEAN] },
      { take: right[0] },
      { put: right[0], at: onAcrobat(add(hookAt(right[1]), [0, 0.012, 0])) },
      { take: left[0] },
      { put: left[0], at: onAcrobat(add(hookAt(left[1]), [0, 0.012, 0])) },
    ];
  },
  build(r, v) {
    // The post, and on top the knife edge: a steel ridge whose flanks slope at the stops' angle, so the
    // acrobat's sole lies flat on one when it leans on its stop. They are slick, so nothing rests on them.
    const ridgeH = RIDGE * trig.tan(deg(STOP));
    const capY = EDGE - ridgeH - 0.0125;
    const post = r.body({
      name: 'post', at: [0, 0, Z], fixed: true, friction: 0.1,
      parts: [
        part.box([0.28, 0.04, 0.28], { at: [0, 0.02, 0], color: WOOD }),
        part.cylinder(0.028, capY - 0.04, { at: [0, (capY + 0.04) / 2, 0], color: WOOD }),
        part.box([2 * RIDGE, 0.025, 0.1], { at: [0, capY, 0], color: IRON }),
        part.hull([
          [-RIDGE, EDGE - ridgeH, -0.05], [RIDGE, EDGE - ridgeH, -0.05], [0, EDGE, -0.05],
          [-RIDGE, EDGE - ridgeH, 0.05], [RIDGE, EDGE - ridgeH, 0.05], [0, EDGE, 0.05],
        ], { color: '#a3a1ae' }),
      ],
    });

    // The acrobat: sole, legs, tutu, body, head, the balance pole with a cup on each end, and an iron rod from
    // each end down to a level bar with two hooks. Only the figure and the pole carry mass; the rods are drawn.
    const parts: PartDef[] = [
      part.box([0.18, 0.024, 0.09], { at: [0, 0.012, 0], color: DARK }),
      ...[-1, 1].map((s) => part.box([0.034, 0.172, 0.038], { at: [s * 0.023, 0.11, 0], color: 3 })),
      part.cylinder(0.075, 0.02, { at: [0, 0.2, 0], color: 4 }),
      part.box([0.11, 0.142, 0.06], { at: [0, 0.278, 0], color: 0 }),
      part.box([0.03, 0.024, 0.03], { at: [0, 0.356, 0], color: SKIN, visualOnly: true }),
      part.ball(0.047, { at: [0, 0.393, 0], color: SKIN }),
      part.cylinder(0.036, 0.012, { at: [0, HEAD_Y - 0.006, 0], color: BRASS, visualOnly: true }),
      ...[-1, 1].map((s) => part.box([0.009, 0.009, 0.005], { at: [s * 0.017, 0.398, 0.045], color: DARK, visualOnly: true })),
      ...[-1, 1].map((s) => bar([s * 0.06, 0.334], [s * 0.13, POLE_Y], 0.026, 0, { color: 0, visualOnly: true })),
      part.cylinder(POLE_R, 2 * POLE_X + 0.02, { at: [0, POLE_Y, 0], rot: [0, 0, 90], color: WOOD }),
    ];
    for (const s of [-1, 1]) {
      // The cup on the pole's end: a wide, shallow brass cup, a floor and a flared rim of staves.
      parts.push(part.cylinder(CUP_R, 0.01, { at: [s * POLE_X, CUP_FLOOR - 0.005, 0], color: BRASS }));
      for (let k = 0; k < 12; k++) {
        const a = k * 30;
        parts.push(part.box([0.008, 0.024, 0.036], { at: [s * POLE_X + (CUP_R + 0.002) * trig.cos(deg(a)), CUP_FLOOR + 0.01, -(CUP_R + 0.002) * trig.sin(deg(a))], rot: [0, a, -25], color: BRASS, visualOnly: true }));
      }
      // The rod, bowing out a little past the knob's place and in again to the middle of the hook bar.
      const mid = (INNER + OUTER) / 2;
      const path: [number, number][] = [[POLE_X, POLE_Y - 0.008], [0.466, 0.14], [KNOB_X, 0.05], [KNOB_X, -0.05], [0.468, -0.17], [mid, -0.29], [mid, HOOK_Y]];
      for (let i = 0; i + 1 < path.length; i++) parts.push(bar([s * path[i][0], path[i][1]], [s * path[i + 1][0], path[i + 1][1]], 0.015, 0, { color: IRON, visualOnly: true }));
      // The hook bar, and a hook at each end: a bar pointing at the player, its tip turned up.
      parts.push(bar([s * (INNER - 0.012), HOOK_Y], [s * (OUTER + 0.012), HOOK_Y], 0.018, 0, { color: IRON, visualOnly: true }));
      for (const reach of [INNER, OUTER]) {
        parts.push(part.box([0.028, 0.022, HOOK_Z + 0.04], { at: [s * reach, HOOK_Y, (HOOK_Z + 0.04) / 2 - 0.005], color: BRASS, visualOnly: true }));
        parts.push(part.box([0.028, 0.055, 0.02], { at: [s * reach, HOOK_Y + 0.017, HOOK_Z + 0.035], color: BRASS, visualOnly: true }));
      }
    }
    const acrobat = r.body({ name: 'acrobat', at: [0, EDGE, Z], rot: [0, 0, LEAN], mass: 1.5, angularDamping: 0.3, parts });
    r.hinge(post, acrobat, { at: [0, EDGE, Z], axis: [0, 0, 1], limits: [0, deg(2 * STOP)], friction: 2 });

    // The knob: an iron ball fast on one rod, level with the knife edge, as big as it is heavy.
    const kg = knobMass(v);
    const knobR = trig.cbrt((3 * kg) / (4 * Math.PI * IRON_DENSITY));
    const knob = r.body({
      name: 'knob', at: onAcrobat([v.knob * KNOB_X, KNOB_Y, 0]), rot: [0, 0, LEAN], mass: kg, color: IRON,
      parts: [part.ball(knobR)],
    });
    r.weld(acrobat, knob);

    // The bench, with the lantern and the two iron weights.
    r.body({
      name: 'bench', at: BENCH, fixed: true, color: WOOD,
      parts: [
        part.box([0.9, 0.04, 0.4], { at: [0, -0.02, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.05, BENCH[1] - 0.04, 0.05], { at: [sx * 0.4, -(BENCH[1] - 0.04) / 2 - 0.04, sz * 0.16] })),
      ],
    });
    const lantern = r.body({
      name: 'lantern', at: [BENCH[0] - 0.28, BENCH[1] + 0.002, BENCH[2]], mass: 1, carry: true, angularDamping: 1,
      parts: [
        part.box([0.08, 0.016, 0.08], { at: [0, 0.008, 0], color: DARK }),
        part.box([0.064, 0.08, 0.064], { at: [0, 0.056, 0], color: '#ffe28a' }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.01, 0.08, 0.01], { at: [sx * 0.034, 0.056, sz * 0.034], color: DARK, visualOnly: true })),
        part.hull([[-0.045, 0.096, -0.045], [0.045, 0.096, -0.045], [-0.045, 0.096, 0.045], [0.045, 0.096, 0.045], [0, 0.132, 0]], { color: 0, visualOnly: true }),
        part.cylinder(0.013, 0.007, { at: [0, 0.145, 0], rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });
    // A weight's origin is the eye it hangs by; the iron hangs below, a drum as big as it is heavy, all its
    // underside W_DROP below the eye, so either sits in a cup the same way.
    const weight = (name: string, kg: number, x: number): BodyRef => {
      const h = 0.066 * trig.cbrt(kg / LIGHT), rad = Math.sqrt(kg / (IRON_DENSITY * Math.PI * h));
      return r.body({
        name, at: [x, BENCH[1] + W_DROP + 0.002, BENCH[2]], mass: kg, carry: true, color: IRON, angularDamping: 3,
        parts: [
          part.cylinder(0.018, 0.008, { at: [0, -0.01, 0], rot: [90, 0, 0], visualOnly: true }),
          part.box([0.016, W_DROP - 0.02 - h, 0.016], { at: [0, -(W_DROP - h + 0.02) / 2, 0] }),
          part.cylinder(rad, h, { at: [0, -W_DROP + h / 2, 0] }),
        ],
      });
    };
    const weights = [weight('light weight', LIGHT, BENCH[0]), weight('heavy weight', HEAVY, BENCH[0] + 0.25)];

    // The seats: a socket on the head for the lantern, a cup at each end of the pole and two hooks under each
    // end for a weight. The socket and the cups are round, so the lantern and a weight go in at any turn about the
    // acrobat's length, tipped as it leans.
    const up = rotate(quatFromEuler([0, 0, LEAN]), [0, 1, 0]);
    const socket = r.seat({ name: 'head socket', body: acrobat, at: onAcrobat([0, HEAD_Y, 0]), rot: [0, 0, LEAN], attach: 'weld', accepts: [lantern], orient: { spin: up } });
    for (const s of [-1, 1] as Side[]) {
      const side = s < 0 ? 'left' : 'right';
      r.seat({ name: `${side} cup`, body: acrobat, at: onAcrobat([s * POLE_X, CUP_FLOOR + W_DROP, 0]), rot: [0, 0, LEAN], attach: 'weld', accepts: weights, orient: { spin: up } });
      for (const reach of [INNER, OUTER] as Reach[]) {
        r.seat({ name: `${side} ${reach === INNER ? 'inner' : 'outer'} hook`, body: acrobat, at: onAcrobat(hookAt([s, reach])), rot: [0, 0, LEAN], attach: 'hinge', axis: [0, 0, 1], accepts: weights });
      }
    }

    // The lantern's ghost stands in the socket of the acrobat's ghost, so the room shows the lantern goes on its head.
    // The socket takes the lantern at any turn about the acrobat's length, so the ghost asks only where it stands: with
    // the acrobat within 1.5 degrees of its own ghost, the lantern in the socket is within 1.2 cm of it.
    r.goal(
      r.outline(acrobat, { at: [0, EDGE, Z], angle: 1.5 }),
      r.outline(lantern, { at: [0, EDGE + HEAD_Y, Z], horizontal: 0.03, vertical: 0.02, angle: 180 }),
      socket.holds(lantern),
    );
  },
});
