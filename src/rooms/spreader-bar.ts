//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hatch cover crane: lift a hinged hatch cover across the room and lay it flat over the hatch.
//
// A crane runs along a beam 3 m up: a trolley clicked along it 0.3 m at a time, and under it a hoist drum that
// winds the crane hook up and down 0.15 m a click. The hatch cover lies on two low trestles. It is two steel
// leaves joined by a hinge along the middle of their top faces, so they fold up into a tent but not down past
// flat. From each leaf's outer edge two stout lugs hang 0.35 m down, and a sling leg runs from each lug to a
// ring, one ring for each leaf, lying on the floor. Across the room is the hatch: a coaming round an opening
// narrower than the flat cover and wider than a folded one, with the cover's outline lying flat across it and
// its lugs outside the coaming. A spreader bar lies on a rack behind the cover, an eye at its middle and a hook
// at each end, the hooks as far apart as the lugs.
//
// Both rings straight on the crane hook (the ordinary rig) bring the legs in from the lugs at about 60 degrees.
// Their pull squeezes the lugs together below the hinge, so as the hook rises the cover folds into a tent on
// the trestles, then lifts as a tent; lowered at the hatch it drops through the opening into the hold. Hung from
// the spreader, whose hooks stand right over the lugs, the legs hang plumb: they lift each leaf at its outer
// edge, the hinge holds it at flat, and the cover rides flat across the room and down onto the coaming.
//
// (Design choices, all for the physics. Each leaf has two lugs, near the ends of its edge, whose legs meet at its ring:
// a cover hung from one eye per leaf, both on one line below its centre of mass, just rolls over. The legs are 1.06 m,
// which keeps the 60 degree slope with them spread to the lugs, and the spreader is 1.72 m to put its hooks over the
// lugs. The leaves fold only to a right angle: that tent is 1.2 m wide, narrow enough for the 1.4 m opening, and its
// eyes stay far enough apart to hang steady; a tent folded shut hangs from eyes so close together that it rolls over.
// The trestles run along the crane's line between the front and back lugs, so a leaf folding on them never catches a
// lug.)
//
// The rings snap fast onto the crane hook, which never leaves the crane, side by side in its bowl so that the two
// pulls are in line and never twist the hook. A ring lies flat on the floor, and goes on a hook however it is carried,
// set there stood up, its bail in the hook and its legs hanging from its foot: which way up a ring goes is no part of
// the room. On the spreader's hooks a ring only
// sits in a shallow cup: a carried spreader drops its rings, and a ring set on a hook beyond its legs' reach is
// pulled out of the cup instead of dragging the cover across the room (a leg holds nothing while its ring is
// carried). The hook hangs from two strands from the two ends of the drum, so the spreader stays level and square.
// The trolley moves slowly and the cover is damped, so even two quick five-stop clicks of the trolley leave the
// cover swinging well inside the cups; the lugs straddle the coaming with 5 cm to spare each side.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const ZC = -1.0; // the crane's line along the room
const XA = -1.5; // the cover's middle, on the trestles
const XB = 1.5; // the hatch's middle
const YC = 0.46; // the cover's top face, resting
const T = 0.04; // a leaf's thickness
const LEAF = 0.8; // a leaf across the hinge
const LEN = 1.2; // the leaves along the hinge
const LUG_X = 0.82; // the lugs' middle from the hinge line
const LUG_Z = 0.45; // and either side of the middle of the edge
const LUG_H = 0.35;
const EYE_Y = YC - LUG_H + 0.03; // where each leg is tied to its lug
const LEG = 1.06;
const FOLD = (90 * Math.PI) / 180; // how far the leaves fold together: a right angle, 45 degrees each
const REST = YC - T; // the trestles' and the coaming's tops
const OPEN_X = 0.7, OPEN_Z = 0.65, WALL = 0.05; // the hatch opening's half sizes, and the coaming's thickness
// The crane.
const BEAM_Y = 3.0; // the beam's underside
const DRUM_Y = 2.72, DRUM_R = 0.1;
const WIND = 0.15 / (Math.PI / 2); // cable taken in per radian: 0.15 m a quarter turn
const STRAND = 0.13; // the two strands, either side of the trolley's middle
const TROLLEY_STOPS = Array.from({ length: 15 }, (_, i) => -2.1 + 0.3 * i);
const T0 = 2; // the trolley starts over the cover
const HOOK_STOPS = Array.from({ length: 11 }, (_, i) => 0.62 + 0.15 * i); // the hook's bowl, low to high
const H0 = 2;
const P0 = HOOK_STOPS[H0];
const TIE = 0.32; // the hook block's top, where the strands are tied, above the bowl
// The spreader: its bar hangs this far under the crane hook's bowl, its rings this far under the bar.
const SP_DROP = 0.12;
const SADDLE = 0.12; // the cups under the bar
const SP_LEN = 1.72;
// A ring: a loop hanging from its bail, the leg tied at its foot.
const RING_R = 0.06;
const BAIL_R = 0.016;
const FOOT = 2 * RING_R;

const STEEL = '#7d8a96';
const DARK = '#4c4f57';
const TIMBER = '#c79a6d';
const RING = '#f0b84a';
const COVER = '#7f9fd0';

/** A loop of `n` short boxes round a centre, in the plane of axes u and v (0 x, 1 y, 2 z). */
function loop(centre: Vec3, r: number, u: number, v: number, t: number, color: string, n = 10): PartDef[] {
  const out: PartDef[] = [];
  const side = 2 * r * trig.tan(Math.PI / n) + 0.004;
  const w = 3 - u - v; // the loop's axis
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 2 * Math.PI;
    const at: Vec3 = [...centre];
    at[u] += r * trig.cos(a);
    at[v] += r * trig.sin(a);
    const size: Vec3 = [t, t, t];
    // Each box lies along the tangent: rotate a box long in u about the loop's axis.
    size[u] = side;
    const rot: Vec3 = [0, 0, 0];
    const deg = (a * 180) / Math.PI + 90;
    rot[w] = w === 1 ? -deg : deg;
    out.push(part.box(size, { at, rot, color, visualOnly: true }));
  }
  return out;
}

/**
 * A shallow four-sided cup for a ring's bail, a ball of radius BAIL_R whose centre goes at `c`: four plates
 * sloping up and out at 40 degrees. A pull within about 55 degrees of straight down holds the bail; a harder
 * sideways pull rolls it up a plate and out.
 */
function cup(c: Vec3): PartDef[] {
  const deg = 40, a = (deg * Math.PI) / 180, sa = trig.sin(a), ca = trig.cos(a), th = 0.01;
  const plates: { n: Vec3; t: Vec3; rot: Vec3 }[] = [
    { n: [-sa, ca, 0], t: [ca, sa, 0], rot: [0, 0, deg] },
    { n: [sa, ca, 0], t: [-ca, sa, 0], rot: [0, 0, -deg] },
    { n: [0, ca, -sa], t: [0, sa, ca], rot: [-deg, 0, 0] },
    { n: [0, ca, sa], t: [0, sa, -ca], rot: [deg, 0, 0] },
  ];
  return plates.map(({ n, t, rot }) => {
    const at = [0, 1, 2].map((i) => c[i] - BAIL_R * n[i] + 0.008 * t[i] - (th / 2) * n[i]) as Vec3;
    return part.box([0.05, th, 0.05], { at, rot, color: DARK });
  });
}

export default defineRoom({
  id: 'spreader-bar',
  number: 118,
  title: 'Hatch cover crane',
  group: 'Cranes and grippers',
  abilities: ['combined-mechanisms'],
  goal: 'Lay the hatch cover flat over the hatch, in its outline.',
  notes: 'The trolley runs along the beam and the hoist winds the crane hook up and down. The two leaves of the cover are hinged along their top faces: they fold up, never down. Each ring gathers the two legs from one leaf. A ring goes on the crane hook or on a hook of the spreader bar; the spreader bar hangs on the crane hook by its eye.',
  palette: 'sherbet',
  size: [7, 3.4, 6.6],
  spawn: { at: [0.9, 3.0], look: [-0.3, 1.3, ZC] },
  solution: [
    { take: 'spreader bar' },
    { put: 'spreader bar', at: [XA, YC, ZC] },
    // Each ring stood up off the floor, its bail at the top.
    { take: 'left ring' },
    { put: 'left ring', at: [XA - LUG_X, YC, ZC], rot: [0, 0, 0] },
    { take: 'right ring' },
    { put: 'right ring', at: [XA + LUG_X, YC, ZC], rot: [0, 0, 0] },
    { click: 'hoist', times: 8 },
    { click: 'trolley', times: 10 },
    { click: 'hoist', times: -6 },
  ],
  build(r) {
    // The beam, wall to wall, on two brackets.
    const beam = r.body({
      name: 'beam', at: [0, BEAM_Y, ZC], fixed: true, color: DARK,
      parts: [
        part.box([7, 0.025, 0.14], { at: [0, 0.0125, 0] }),
        part.box([7, 0.16, 0.025], { at: [0, 0.105, 0] }),
        part.box([7, 0.025, 0.14], { at: [0, 0.1975, 0] }),
        part.box([0.12, 0.6, 0.3], { at: [-3.44, 0.1, 0] }),
        part.box([0.12, 0.6, 0.3], { at: [3.44, 0.1, 0] }),
      ],
    });

    // The trolley: two cheeks either side of the beam on wheels on its lower flange, and a frame under the
    // beam, clear of the drum's flanges, with two hangers carrying the hoist drum.
    const tx = TROLLEY_STOPS[T0];
    const ty = 2.92;
    const trolley = r.body({
      name: 'trolley', at: [tx, ty, ZC], mass: 40, role: 'worked',
      parts: [
        part.box([0.34, 0.3, 0.025], { at: [0, 0.1, 0.1] }),
        part.box([0.34, 0.3, 0.025], { at: [0, 0.1, -0.1] }),
        part.box([0.5, 0.02, 0.24], { at: [0, -0.055, 0] }),
        part.box([0.025, 0.24, 0.12], { at: [-0.22, -0.17, 0] }),
        part.box([0.025, 0.24, 0.12], { at: [0.22, -0.17, 0] }),
        ...[-0.1, 0.1].flatMap((x) => [0.075, -0.075].map((z) =>
          part.cylinder(0.035, 0.02, { at: [x, 0.115, z], rot: [90, 0, 0], color: DARK, visualOnly: true }))),
      ],
    });
    r.slide(beam, trolley, {
      at: [tx, ty, ZC], axis: [1, 0, 0], stops: TROLLEY_STOPS.map((x) => x - tx), start: T0,
      stiffness: 1500, damping: 2000, maxForce: 120,
      handle: { name: 'trolley', at: [0, 0.12, 0.115], normal: [0, 0, 1] },
    });

    // The hoist drum, along the beam, a quarter turn a click. Its two strands leave it near its ends and run
    // down to the crane hook, so the hook hangs square in the plane the legs pull in.
    const drum = r.body({
      name: 'drum', at: [tx, DRUM_Y, ZC], mass: 8, role: 'worked',
      parts: [
        part.cylinder(DRUM_R, 0.36, { rot: [0, 0, 90] }),
        part.cylinder(DRUM_R + 0.03, 0.02, { at: [0.18, 0, 0], rot: [0, 0, 90], color: DARK }),
        part.cylinder(DRUM_R + 0.03, 0.02, { at: [-0.18, 0, 0], rot: [0, 0, 90], color: DARK }),
        part.cylinder(0.02, 0.5, { rot: [0, 0, 90], color: DARK, visualOnly: true }),
      ],
    });
    const hoist = r.hinge(trolley, drum, {
      at: [tx, DRUM_Y, ZC], axis: [1, 0, 0],
      stops: HOOK_STOPS.map((_, i) => ((i - H0) * Math.PI) / 2), start: H0,
      stiffness: 1500, damping: 400, maxForce: 150,
      handle: { name: 'hoist', at: [0.25, 0, 0], normal: [1, 0, 0] },
    });

    // The crane hook: a block the strands are tied to, a shank and a hook. Its bowl is the body's origin.
    const hook = r.body({
      name: 'crane hook', at: [tx, P0, ZC], mass: 6, color: DARK, linearDamping: 0.6, angularDamping: 3,
      parts: [
        part.box([2 * STRAND + 0.08, 0.12, 0.14], { at: [0, TIE - 0.06, 0], color: STEEL }),
        part.box([0.035, 0.2, 0.035], { at: [-0.065, 0.1, 0] }),
        part.box([0.165, 0.03, 0.035], { at: [0, -0.035, 0] }),
        part.box([0.03, 0.06, 0.035], { at: [0.065, -0.005, 0] }),
      ],
    });
    for (const dx of [-STRAND, STRAND]) {
      r.cable({
        points: [[trolley, [tx + dx, DRUM_Y - DRUM_R, ZC]], [hook, [tx + dx, P0 + TIE, ZC]]],
        drum: { joint: hoist, radius: WIND },
      });
    }

    // The trestles: two sawhorses running under both leaves, between the front and back pairs of lugs and
    // shorter than the cover, so nothing catches on a lug however the cover moves on them.
    for (const z of [-0.28, 0.28]) {
      r.body({
        at: [XA, 0, ZC + z], fixed: true, color: TIMBER, friction: 0.5,
        parts: [
          part.box([1.5, 0.05, 0.08], { at: [0, REST - 0.025, 0] }),
          ...[-0.62, 0.62].flatMap((x) => [-1, 1].map((k) =>
            part.box([0.05, REST - 0.03, 0.04], { at: [x + Math.sign(x) * 0.03, (REST - 0.05) / 2, k * 0.025], rot: [k * 9, 0, -Math.sign(x) * 8] }))),
        ],
      });
    }

    // The cover: two leaves on a hinge along the middle of their top faces, and a lug hanging from each
    // outer edge with an eye at its foot.
    const leaf = (s: -1 | 1, name: string) => r.body({
      name, at: [XA + (s * LEAF) / 2, YC - T / 2, ZC], mass: 8, color: COVER, friction: 0.5,
      linearDamping: 1.5, angularDamping: 1.5,
      parts: [
        part.box([LEAF, T, LEN]),
        ...[-LUG_Z, LUG_Z].flatMap((z) => [
          part.box([0.04, LUG_H, 0.1], { at: [s * (LUG_X - LEAF / 2), T / 2 - LUG_H / 2, z], color: DARK }),
          ...loop([s * (LUG_X - LEAF / 2), EYE_Y - (YC - T / 2), z], 0.025, 1, 2, 0.01, DARK, 8),
        ]),
        part.box([LEAF - 0.06, 0.012, 0.06], { at: [0, T / 2 + 0.006, LEN / 2 - 0.12], color: '#6d8cc0', visualOnly: true }),
        part.box([LEAF - 0.06, 0.012, 0.06], { at: [0, T / 2 + 0.006, -LEN / 2 + 0.12], color: '#6d8cc0', visualOnly: true }),
        // The hinge's knuckles, drawn on one leaf.
        ...(s < 0 ? [part.cylinder(0.016, LEN - 0.04, { at: [LEAF / 2, T / 2, 0], rot: [90, 0, 0], color: DARK, visualOnly: true })] : []),
      ],
    });
    const left = leaf(-1, 'left leaf');
    const right = leaf(1, 'right leaf');
    r.hinge(left, right, { at: [XA, YC, ZC], axis: [0, 0, 1], limits: [-FOLD, 0], friction: 0.3 });

    // The rings, lying on the floor beside the lugs, each tied to its lug by a leg.
    const ringParts = (): PartDef[] => [
      part.ball(BAIL_R, { color: RING }),
      part.box([2 * BAIL_R, 0.024, 0.03], { at: [0, -FOOT, 0], color: RING }),
      ...loop([0, -RING_R, 0], RING_R, 1, 2, 0.014, RING),
    ];
    const rings = ([-1, 1] as const).map((s) => {
      const at: Vec3 = [XA + s * 1.02, BAIL_R + 0.001, ZC + 0.32];
      const ring = r.body({
        name: s < 0 ? 'left ring' : 'right ring', at, rot: [0, 0, s * 90], mass: 0.4, carry: true, ccd: true,
        friction: 0.2, linearDamping: 0.3, angularDamping: 0.5, parts: ringParts(),
      });
      for (const z of [-LUG_Z, LUG_Z]) {
        r.rope(s < 0 ? left : right, ring, { anchorA: [XA + s * LUG_X, EYE_Y, ZC + z], anchorB: [at[0] + s * FOOT, at[1], at[2]], length: LEG });
      }
      return ring;
    });

    // Two places for rings in the crane hook's bowl, side by side along it, so their pulls are in line and
    // never twist the hook; and one for the spreader's eye. A ring goes on a hook however it is carried, and hangs
    // there stood up.
    for (const dx of [-0.025, 0.025]) {
      r.seat({ name: `crane hook ${dx < 0 ? 'left' : 'right'}`, body: hook, at: [tx + dx, P0, ZC], radius: 0.25, accepts: rings, attach: 'weld', orient: 'any' });
    }

    // The spreader bar on its rack: an eye at its middle and a hook at each end, a shallow cup in each hook's
    // bowl for a ring's bail, which sits in it stood up however the ring was carried.
    const RACK: Vec3 = [XA, 0.95, ZC - 1.25];
    const spAt: Vec3 = [RACK[0], RACK[1] + 0.035 + 0.001, RACK[2]];
    const endHook = (s: -1 | 1): PartDef[] => {
      const x = s * LUG_X, y = -SADDLE;
      return [
        // The shank, down from the bar on the outer side, and the bowl round the cup (drawn only).
        part.box([0.03, SADDLE - 0.02, 0.035], { at: [x + s * 0.065, -0.035 - (SADDLE - 0.055) / 2, 0], color: DARK, visualOnly: true }),
        part.box([0.15, 0.025, 0.05], { at: [x + s * 0.0075, y - 0.04, 0], color: DARK, visualOnly: true }),
        part.box([0.025, 0.06, 0.035], { at: [x - s * 0.065, y - 0.02, 0], color: DARK, visualOnly: true }),
        ...cup([x, y, 0]),
      ];
    };
    const spreader = r.body({
      name: 'spreader bar', at: spAt, mass: 5, carry: true, color: '#c07fc0', friction: 0.4,
      parts: [
        part.box([SP_LEN, 0.07, 0.06]),
        part.box([0.1, 0.03, 0.03], { at: [0, 0.05, 0], color: DARK }),
        ...loop([0, SP_DROP - RING_R, 0], RING_R, 1, 2, 0.016, DARK),
        ...endHook(-1),
        ...endHook(1),
      ],
    });
    for (const s of [-1, 1] as const) {
      r.seat({ name: `spreader ${s < 0 ? 'left' : 'right'} hook`, body: spreader, at: [spAt[0] + s * LUG_X, spAt[1] - SADDLE, spAt[2]], radius: 0.15, accepts: rings, orient: 'any' });
    }
    r.seat({ name: 'crane hook eye', body: hook, at: [tx, P0 - SP_DROP, ZC], radius: 0.7, accepts: [spreader], attach: 'weld' });
    for (const s of [-1, 1]) {
      r.body({
        at: [RACK[0] + s * 0.5, 0, RACK[2]], fixed: true, color: TIMBER,
        parts: [
          part.box([0.06, RACK[1], 0.06], { at: [0, RACK[1] / 2, 0] }),
          part.box([0.1, 0.03, 0.1], { at: [0, RACK[1] - 0.015, 0] }),
          part.box([0.1, 0.06, 0.02], { at: [0, RACK[1] + 0.03, 0.05] }),
          part.box([0.1, 0.06, 0.02], { at: [0, RACK[1] + 0.03, -0.05] }),
          part.box([0.3, 0.03, 0.3], { at: [0, 0.015, 0] }),
        ],
      });
    }

    // The hatch: a coaming round the opening, the dark hold inside.
    const hx = OPEN_X + WALL / 2, hz = OPEN_Z + WALL / 2;
    r.body({
      name: 'coaming', at: [XB, 0, ZC], fixed: true, color: '#8f98a6',
      parts: [
        part.box([WALL, REST, 2 * (OPEN_Z + WALL)], { at: [-hx, REST / 2, 0] }),
        part.box([WALL, REST, 2 * (OPEN_Z + WALL)], { at: [hx, REST / 2, 0] }),
        part.box([2 * OPEN_X, REST, WALL], { at: [0, REST / 2, -hz] }),
        part.box([2 * OPEN_X, REST, WALL], { at: [0, REST / 2, hz] }),
        part.box([2 * OPEN_X, 0.004, 2 * OPEN_Z], { at: [0, 0.002, 0], color: '#3b3640', visualOnly: true }),
      ],
    });

    r.goal(
      r.outline(left, { at: [XB - LEAF / 2, YC - T / 2, ZC] }),
      r.outline(right, { at: [XB + LEAF / 2, YC - T / 2, ZC] }),
    );
  },
});
