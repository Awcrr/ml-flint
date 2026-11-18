//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plank on sprung pads: two sprung pads hold a plank; settle it level, 20 cm down, with iron weights in its trays.
//
// The plank lies across two square pads 1.4 m apart, each riding a vertical guide on a bar held up by a row of
// coil springs. The springs are all alike, six in all, but the pads stand on unequal shares of them, and a pad on
// more springs is stiffer in proportion. Their lengths are set so the bare plank rests level. Nine walled trays
// sit on the plank, one over each pad and the rest at every eighth of the span, and three iron weights stacked
// from alike rings of 1.5 kg, one, five and six rings high (1.5, 7.5 and 9 kg), wait on a bench. The ghost of
// the plank, level, hangs 20 cm below it.
//
// Pads side by side share a load by stiffness, not equally: each sinks as far as its share divided by its
// stiffness. One spring sinks 20 cm under one ring, so the plank comes down level to the ghost only with six
// rings on it, one to each spring: a pad on n springs must take n rings, and the load's centre must stand as far
// across from the left pad as the right pad's springs are a share of the six. How much load there is sets the
// depth, and the six-ring weight alone stands at no tray that would do, so the six rings must be the five and the
// one, their moments about the left pad adding to 8 ring-trays for each spring under the right pad.
//
// Variants: the springs are shared out three ways, and each way has two answers and no others (trays counted out
// from the left pad):
//     v0  four left and two right, the left pad twice as stiff: 16 ring-trays, the five three trays out with the one
//         one tray out (15 + 1), or the five two out with the one six out (10 + 6)
//     v1  one left and five right, the right pad five times as stiff: 40, the five over the right pad with the
//         one over the left (40 + 0), or the five seven out with the one five out (35 + 5)
//     v2  two left and four right, the right pad twice as stiff: 32, the five five out with the one seven out
//         (25 + 7), or the five six out with the one two out (30 + 2)
// v0's answers settle within 0.03 degrees. The answers are 8 ring-trays of moment or more apart, and each tips the
// plank 6.6 to 12 degrees in the other variants; the solutions put the five in trays 3, 8 and 5 and the one in 1, 0 and
// 7, and no mix of them met on the way from one to another (15, 22, 25, 26, 41 or 47 ring-trays) is any variant's
// answer. A player tells the variants apart by counting the springs under each pad, standing in a row in plain view
// from where they start, or by trying: a weight over the middle sinks the softer side. A load centred a third of the
// way from the stiffer pad opens v0 and v2, never v1. Centring the six-ring weight, as if the pads shared it equally,
// tips the plank 6.7 degrees toward the softer pad in v0 and v2, and 9.2 in v1, where the soft pad sinks onto its stop;
// one tray toward the stiffer pad it still tips 1.6 degrees in v0 and v2. Piling on every weight drives the plank far
// past the ghost.
//
// A tray takes one weight: a weight set down on an occupied tray goes into the nearest free one (the seats
// reach 26 cm, past the next tray), and one aimed between trays or at the plank's end goes into the nearest.
// So every load stands at a tray's centre, with no half-tray positions across two trays' walls and no stack
// to knock over. (Only with all three weights on, far too much, can one land on another, at an end tray.) A
// weight aimed at a pad's bar beyond the plank's end goes into the end tray unless that is full or the weight is
// aimed at the bar's very tip; one that stays on the bar (the taller weights mostly topple off) loads the pad as
// it would in that tray, so the bars make no answer the trays do not: two weights at one end are none. A load
// one ring-tray of moment off the right one (in v0 the five three out and the one at the left pad or two out,
// say) leaves the plank tipped 0.8 degrees in v0 and v2, and 1.25 to 1.4 in v1; the outline allows 0.5 degrees,
// and 2 cm in height, where a load of five or seven rings is 3.1 to 3.3 cm off.
//
// The plank rests on a narrow edge under each end, sitting between two low lips on its pad, so each pad's
// push acts along one line and the plank's tilt follows the load exactly; a flat plank on flat pads would stay
// level over a band of load positions. The pads are slick, so the edges slide a little as the plank tips
// rather than gripping and holding it askew. Each pad's springs push on a bar under it, wider than the pad so
// five stand clear of each other, and set below the pad's top, so the tipped plank meets it no sooner than it
// meets the pad. The pads are damped on their guides and the plank settles in about a second.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const Z = -1.1;
const SPAN = 1.4;
const PAD_X = SPAN / 2; // the left pad at -PAD_X, the right one at +PAD_X
const G = 9.81;

const PAD = 0.24; // square pad
const PAD_T = 0.04;
const BAR: Vec3 = [0.56, 0.03, 0.1]; // the bar under each pad that its springs push on
const SPRINGS = 6; // under the two pads together, all alike
const ROW = 0.55; // the springs under a pad share this much of its bar evenly, so five stand 11 cm apart
const PAD_TOP = 0.6; // where the pads' tops stand with the bare plank on them
const LIP = 0.012; // the lips on each pad's top
const LIP_W = 0.016;
const CRADLE = 0.024; // the lips either side of the plank's edge stand this far from the pad's centre
const BASE_TOP = 0.05;
const GUIDE_Z = -0.17; // the guide post behind each pad, from the pad's centre

const EDGE = 0.03; // the narrow edge under each end of the plank, running across it, that rests on the pad
const EDGE_W = 0.014;
const PLANK: Vec3 = [1.68, 0.05, 0.2];
const PLANK_Y = PAD_TOP + EDGE + PLANK[1] / 2;
const PLANK_TOP = PLANK_Y + PLANK[1] / 2;
const TRAY_IN = 0.142; // inside width of a tray
const TRAY_WALL = 0.012;
const TRAY_H = 0.03;
const TRAY = '#fff4e6';
const N = 8; // trays at every eighth of the span: none at a third or a sixth
const TRAYS = Array.from({ length: N + 1 }, (_, i) => -PAD_X + (i * SPAN) / N);
const SEAT_R = 0.26; // a weight set down on a full tray goes into the next one

const WEIGHT_R = 0.065;
const RING = 0.025; // one ring of iron
const RING_KG = 1.5;
const WEIGHTS = [1, 5, 6]; // rings
const DROP = 0.2; // the ghost is this far below the plank

const M_PAD = 1.5;
const M_PLANK = 4;
// One spring sinks DROP under one ring, so six rings, one to a spring, take the plank down to the ghost.
const K = (RING_KG * G) / DROP;
const SPRING_LEN = PAD_TOP - PAD_T - BAR[1] - BASE_TOP;
// Each pad carries its own weight and half the plank; the springs are longer than built by what that squeezes.
const PRELOAD = (M_PAD + M_PLANK / 2) * G;

interface Variant {
  /** How many of the six springs stand under the left pad; the right pad stands on the rest. */
  left: number;
  /** The answer: the trays, counted from the left, that the five-ring and the one-ring weights go in. */
  five: number;
  one: number;
}
const VARIANTS: Variant[] = [
  { left: 4, five: 3, one: 1 }, // the left pad twice as stiff as the right
  { left: 1, five: 8, one: 0 }, // the right pad five times as stiff as the left
  { left: 2, five: 5, one: 7 }, // the right pad twice as stiff as the left
];

export default defineRoom<Variant>({
  id: 'stiffer-takes-more',
  number: 27,
  title: 'Plank on sprung pads',
  group: 'Springs',
  abilities: ['combined-mechanisms', 'experimentation', 'quantitative-reasoning'],
  goal: 'Settle the plank level in its outline.',
  notes: 'The plank lies on two pads that ride up and down on springs, all alike. The iron weights are carried and set in the trays on the plank, one to a tray; every ring of iron weighs the same, 1.5 kg.',
  palette: 'sherbet',
  size: [7, 3, 6],
  spawn: { at: [0.4, 0.75], look: [0.4, 0.4, Z] },
  variants: VARIANTS,
  solution: ({ five, one }) => [
    { take: 'weight 5' },
    { put: 'weight 5', on: 'plank', offset: [TRAYS[five], 0] },
    { take: 'weight 1' },
    { put: 'weight 1', on: 'plank', offset: [TRAYS[one], 0] },
  ],
  build(r, v) {
    // The two pads, each on a guide post behind it and on a bar under it, held up by springs standing in a row on a
    // base plate.
    const pad = (side: -1 | 1, name: string, springs: number) => {
      const x = side * PAD_X;
      r.box({ at: [x, BASE_TOP / 2, Z], size: [BAR[0] + 0.04, BASE_TOP, PAD + 0.04], fixed: true });
      const postH = PAD_TOP + 0.05;
      const post = r.body({
        at: [x, 0, Z + GUIDE_Z], fixed: true,
        parts: [part.box([0.045, postH, 0.045], { at: [0, postH / 2, 0] }), part.box([0.07, 0.025, 0.07], { at: [0, postH + 0.012, 0] })],
      });
      const y = PAD_TOP - PAD_T / 2;
      const lip = (sx: number, sz: number, w: number, d: number): PartDef =>
        part.box([w, LIP, d], { at: [sx, PAD_T / 2 + LIP / 2, sz] });
      // Slick, so the plank's edges slide on it instead of gripping as the plank tips.
      const p = r.body({
        name, at: [x, y, Z], mass: M_PAD, role: 'cargo', color: 4, friction: 0.1,
        parts: [
          part.box([PAD, PAD_T, PAD]),
          // A low lip each side of the plank's edge, and one along the front and back.
          lip(-CRADLE - LIP_W / 2, 0, LIP_W, PAD - 2 * LIP_W), lip(CRADLE + LIP_W / 2, 0, LIP_W, PAD - 2 * LIP_W),
          lip(0, -(PAD - LIP_W) / 2, PAD, LIP_W), lip(0, (PAD - LIP_W) / 2, PAD, LIP_W),
          // The bar the springs push on, wider than the pad and below its top, so the plank, tipped, meets it no
          // sooner than the pad's own corner, 14 degrees over.
          part.box(BAR, { at: [0, -PAD_T / 2 - BAR[1] / 2, 0] }),
          // The collar round the guide post.
          part.box([0.04, 0.03, -GUIDE_Z - PAD / 2], { at: [0, 0, (GUIDE_Z - PAD / 2) / 2] }),
          part.box([0.09, 0.08, 0.09], { at: [0, 0, GUIDE_Z] }),
        ],
      });
      r.slide(post, p, { at: [x, y, Z], axis: [0, 1, 0], limits: [-0.34, 0.03], friction: 40 });
      // The springs in a row along the bar, each in the middle of its share of it.
      const rest = SPRING_LEN + PRELOAD / springs / K;
      for (let i = 0; i < springs; i++) {
        const dx = ((i + 0.5) / springs - 0.5) * ROW;
        r.spring(null, p, { anchorA: [x + dx, BASE_TOP, Z], anchorB: [x + dx, PAD_TOP - PAD_T - BAR[1], Z], rest, stiffness: K, damping: 2 });
      }
    };
    pad(-1, 'left pad', v.left);
    pad(1, 'right pad', SPRINGS - v.left);

    // The plank: an edge under each end, and nine walled trays along its top.
    const parts: PartDef[] = [part.box(PLANK)];
    for (const x of [-PAD_X, PAD_X]) parts.push(part.box([EDGE_W, EDGE, PLANK[2]], { at: [x, -PLANK[1] / 2 - EDGE / 2, 0], color: '#8a6a3a' }));
    const wy = PLANK[1] / 2 + TRAY_H / 2, o = (TRAY_IN + TRAY_WALL) / 2, len = TRAY_IN + 2 * TRAY_WALL;
    for (const x of TRAYS) {
      parts.push(
        part.box([TRAY_WALL, TRAY_H, len], { at: [x - o, wy, 0], color: TRAY }), part.box([TRAY_WALL, TRAY_H, len], { at: [x + o, wy, 0], color: TRAY }),
        part.box([TRAY_IN, TRAY_H, TRAY_WALL], { at: [x, wy, -o], color: TRAY }), part.box([TRAY_IN, TRAY_H, TRAY_WALL], { at: [x, wy, o], color: TRAY }),
      );
    }
    const plank = r.body({ name: 'plank', at: [0, PLANK_Y, Z], mass: M_PLANK, role: 'cargo', color: 2, friction: 0, parts });
    for (const [i, x] of TRAYS.entries()) r.seat({ name: `tray ${i}`, body: plank, at: [x, PLANK_TOP + 0.001, Z], radius: SEAT_R });

    // The bench and its weights: iron rings of one size stacked one, five and six high, in alternate shades
    // so the rings can be counted.
    const BENCH: Vec3 = [1.45, 0, -0.8];
    const benchTop = 0.72;
    const legs: PartDef[] = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, benchTop - 0.04, 0.05], { at: [sx * 0.37, (benchTop - 0.04) / 2, sz * 0.16] })));
    r.body({ at: [BENCH[0], 0, BENCH[2]], fixed: true, parts: [part.box([0.84, 0.04, 0.4], { at: [0, benchTop - 0.02, 0] }), ...legs] });
    WEIGHTS.forEach((rings, i) => {
      const h = rings * RING;
      const ps: PartDef[] = [part.cylinder(WEIGHT_R, h, { at: [0, h / 2, 0] })];
      for (let k = 1; k < rings; k += 2) ps.push(part.cylinder(WEIGHT_R + 0.0015, RING - 0.003, { at: [0, (k + 0.5) * RING, 0], color: '#b4aeb6', visualOnly: true }));
      r.body({ name: `weight ${rings}`, at: [BENCH[0] - 0.27 + i * 0.27, benchTop + 0.002, BENCH[2]], mass: rings * RING_KG, carry: true, color: '#5a555c', friction: 1, parts: ps });
    });

    r.goal(r.outline(plank, { at: [0, PLANK_Y - DROP, Z], vertical: 0.02, angle: 0.5 }));
  },
});
