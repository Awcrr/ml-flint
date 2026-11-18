//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rollers and hopper: three rollers and a pair of rails that rise away from a cradle and can be spread apart.
//
// Two round steel rails run out from a cradle at the left wall, rising 6 cm over their metre. They are hinged
// 8 cm apart at the cradle end on two meshed gear hubs, so the crank on the near hub swings both rails apart
// together, to three stops: parallel, 6 degrees each side and 12 degrees each side. A clear case covers the
// rails beyond the cradle, and under their far end a hopper narrows to the cup. Three rollers 0.4 m long wait
// on a shelf: a cylinder, a double cone (two cones base to base) and a spool (two cones point to point).
// Whatever is set down across the rails at the near end goes into the cradle, against its stop. The rollers lie
// on the shelf the way the rails run, so each goes in only turned a quarter turn to lie across them.
//
// The cylinder rolls back to the stop at every spread: it rides on the rails at its one radius. So does the
// spool, which rides higher the further apart the rails are. The double cone rides on its slopes, so it sinks
// between the rails where they are wider apart. On rails spread 12 degrees it sinks faster than they rise: its
// centre falls as it rolls uphill, until the rails are wider apart than it is long and it drops through into
// the hopper. At 6 degrees it sinks a little slower than they rise and stays in the cradle.
//
// Nothing else reaches the cup. The case is open only at the cradle end, which stands against the wall, so a
// piece can be set down on the rails or pushed along them only near the cradle. Anything that falls between
// the rails there lands on the stand's top, which falls back towards the wall and is slick, behind a lip at
// the hopper's edge. The hopper's sides are too steep to set anything on.
//
// The rails are round: a many-sided roller rolls on a round rod in this engine, but sticks on a flat or ridged
// rail long before the cone's rolling radius has shrunk towards its tips. They are heavy and their motors
// stiff, so a roller in the cradle spreads them by no more than a quarter of a degree; and they grip enough
// that the cone, rolling slower and slower as its rolling radius shrinks, keeps square across them.

import { any, defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const rad = (d: number) => (d * Math.PI) / 180;

const XH = -2.62; // the hinge line (x); the rails run out from it towards +x
const ZC = -1.4; // the rails' centre line (z); "across" is +z, towards the player
const Y0 = 0.95; // the rails' crests at the hinges
const RISE = 0.06; // per metre along the rails
const C0 = 0.04; // each rail's distance from the centre line at its hinge
const RR = 0.012; // rail radius
const RAIL_BACK = 0.03, RAIL_LEN = 1.0;
const SPREAD = [0, 6, 12]; // degrees, each side
const TOP = 0.82, DRAIN = trig.tan(rad(5)); // the stand's top under the rails, at the hopper; it falls towards the wall
const LIP = 0.62, LIP_TOP = 0.885; // where the stand's top ends at the hopper, and the lip there
const CASE0 = 0.14, CASE1 = 1.03, CASE_W = 0.33, ROOF = 1.17, GLASS = 0.012; // the clear case, inside
const STEEP = 65; // the hopper's sides, degrees from level
const CUP_H = 0.12; // the cup, at the bottom of the hopper
const STOP = 0.075; // the face of the cradle's stop, along the rails
const SIDES = 128;
// Friction. On the rails a roller grips enough to roll straight; on the stand's top, which falls towards the wall,
// it slides back down.
const GRIP = { roller: 0.1, rail: 0.4, stand: 0 };
const RACK_X = [-2.3, -1.8, -1.3], RACK_TOP = 1.3, RACK_Z = -2.8; // the rack: where the rollers lie, and its bars' tops

const crest = (s: number) => Y0 + RISE * s;
/** A point along the rails (s from the hinges), at height y, `d` across from the centre line. */
const P = (s: number, y: number, d = 0): Vec3 => [XH + s, y, ZC + d];
const WALL = -3 - XH; // the left wall, along the rails
const topAt = (s: number) => TOP - (LIP - s) * DRAIN;
const HOP_S = (LIP + CASE1) / 2; // the hopper's trough
const HOP_Y = LIP_TOP - ((CASE1 - LIP) / 2) * trig.tan(rad(STEEP));

/** A roller lying along x, as rings of SIDES points at (x, radius), hulled between neighbours. */
function roller(profile: [number, number][]): PartDef[] {
  const parts: PartDef[] = [];
  for (let i = 0; i + 1 < profile.length; i++) {
    const pts: Vec3[] = [];
    for (const [x, r] of [profile[i], profile[i + 1]]) {
      const c = Math.max(r, 0.004) / trig.cos(Math.PI / SIDES);
      for (let k = 0; k < SIDES; k++) {
        const a = ((k + 0.5) / SIDES) * 2 * Math.PI;
        pts.push([x, c * trig.cos(a), c * trig.sin(a)]);
      }
    }
    parts.push(part.hull(pts));
  }
  return parts;
}

/** A plate under the line from a to b (each [s, y]), `t` thick, across [d0, d1], cut off square at sMax. */
function plate(a: [number, number], b: [number, number], d0: number, d1: number, t: number, color?: number | string, sMax = Infinity): PartDef {
  const l = trig.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; // below the line, going from a to b
  const pts: Vec3[] = [];
  for (const d of [d0, d1]) for (const [s, y] of [a, b]) pts.push(P(s, y, d), P(Math.min(sMax, s + n[0] * t), y + n[1] * t, d));
  return part.hull(pts, { color });
}

export default defineRoom({
  id: 'climbing-cone',
  number: 131,
  title: 'Rollers and hopper',
  group: 'Rolling balls',
  abilities: [],
  goal: 'Land a roller in the cup under the far end of the rails.',
  notes: 'The crank swings both rails apart together on their meshed hubs. A roller set down across the rails at the near end rests in the cradle.',
  palette: 'meadow',
  size: [6, 3, 6],
  spawn: { at: [-2.05, 0.75], look: [-2.0, 0.95, -1.6] },
  solution: [
    { take: 'double cone' },
    { put: 'double cone', at: P(STOP + 0.1, topAt(STOP + 0.1)), rot: [0, 90, 0] },
    { click: 'crank', times: 2 },
  ],
  build(r) {
    // The stand: a table under the rails from the wall to the hopper, the block the hinges stand on, and the
    // cradle's stop, a bar across above the rails on two posts.
    const hub = crest(0) - 2 * RR - 0.004;
    const stand = r.body({
      name: 'stand', at: [0, 0, 0], fixed: true, friction: GRIP.stand,
      parts: [
        plate([WALL, topAt(WALL)], [LIP, TOP], -0.45, 0.45, 0.05),
        ...[-1, 1].flatMap((sd) => [WALL + 0.06, LIP - 0.06].map((s) => part.box([0.06, topAt(s) - 0.05, 0.06], { at: P(s, (topAt(s) - 0.05) / 2, sd * 0.4) }))),
        part.box([0.13, hub - topAt(0), 0.2], { at: P(-0.02, (hub + topAt(0)) / 2) }),
        part.box([0.03, 0.085, 0.56], { at: P(STOP - 0.015, crest(STOP) + 0.025 + 0.0425), color: '#8a7a62' }),
        ...[-1, 1].map((sd) => part.box([0.03, crest(STOP) + 0.11 - topAt(STOP), 0.03], { at: P(STOP - 0.015, (crest(STOP) + 0.11 + topAt(STOP)) / 2, sd * 0.295), color: '#8a7a62' })),
        // The lip at the hopper's edge.
        plate([LIP - 0.02, LIP_TOP], [LIP, LIP_TOP], -CASE_W, CASE_W, LIP_TOP - TOP + 0.05),
      ],
    });

    // The rails: round rods hinged at the cradle end, each on a hub with a gear. The gears mesh, so the crank
    // on the near rail's hub swings the far rail the other way. Each rail's frame is turned so that its x
    // points across (+z) and its -z along the rails (+x): the crank's arm then points at the player.
    const pitch = (trig.atan(RISE) * 180) / Math.PI;
    const mid = (RAIL_LEN - RAIL_BACK) / 2;
    const rail = (side: -1 | 1, name: string, column: number): BodyRef => r.body({
      name, at: P(0, Y0, side * C0), rot: [0, -90, 0], mass: 5, role: 'worked', friction: GRIP.rail, color: '#7f8a94',
      parts: [
        part.cylinder(RR, RAIL_BACK + RAIL_LEN, { at: [0, -RR + RISE * mid, -mid], rot: [pitch - 90, 0, 0] }),
        part.cylinder(0.013, column, { at: [0, column / 2 - 2 * RR, 0], visualOnly: true }),
        part.gear(C0, 0.016, 12, { at: [0, 0.018, 0], visualOnly: true, color: '#c9a646' }),
      ],
    });
    const near = rail(1, 'near rail', 0.27);
    const far = rail(-1, 'far rail', 0.05);
    const motor = { stiffness: 5000, damping: 750, maxForce: 60 };
    r.hinge(stand, near, {
      at: P(0, Y0, C0), axis: [0, 1, 0], stops: SPREAD.map((d) => -rad(d)), ...motor,
      handle: { name: 'crank', at: [0, 0.27 - 2 * RR, 0], normal: [0, 1, 0] },
    });
    r.hinge(stand, far, { at: P(0, Y0, -C0), axis: [0, 1, 0], ...motor, friction: 0.5 });

    // The clear case over the rails beyond the cradle, open towards the cradle, with a frame along its edges;
    // and the hopper under the rails' far end.
    const glass = (size: Vec3, at: Vec3): PartDef => part.box(size, { at, clear: true });
    const lc = CASE1 - CASE0 + GLASS, sc = (CASE0 + CASE1 + GLASS) / 2;
    r.body({
      name: 'case', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [
        glass([lc, GLASS, 2 * CASE_W + 2 * GLASS], P(sc, ROOF + GLASS / 2)),
        ...[-1, 1].flatMap((sd) => [
          part.hull([CASE0, LIP].flatMap((sa) => [ROOF, topAt(sa)].flatMap((y) => [P(sa, y, sd * CASE_W), P(sa, y, sd * (CASE_W + GLASS))])), { clear: true }),
          glass([CASE1 - LIP + GLASS, ROOF - HOP_Y, GLASS], P((LIP + CASE1 + GLASS) / 2, (ROOF + HOP_Y) / 2, sd * (CASE_W + GLASS / 2))),
        ]),
        glass([GLASS, ROOF - HOP_Y, 2 * CASE_W], P(CASE1 + GLASS / 2, (ROOF + HOP_Y) / 2)),
      ],
    });
    const f = 0.016, fc = '#8a7a62';
    r.body({
      name: 'case frame', at: [0, 0, 0], fixed: true,
      parts: [
        ...[-1, 1].map((sd) => part.box([lc + f, f, f], { at: P(sc, ROOF + GLASS + f / 2, sd * (CASE_W + GLASS + f / 2)), color: fc })),
        ...[CASE0 - f / 2, CASE1 + GLASS + f / 2].map((s) => part.box([f, f, 2 * CASE_W + 2 * GLASS + 2 * f], { at: P(s, ROOF + GLASS + f / 2), color: fc })),
        ...[-1, 1].flatMap((sd) => [CASE0 - f / 2, CASE1 + GLASS + f / 2].map((s) => {
          const y0 = s < LIP ? topAt(s) : HOP_Y;
          return part.box([f, ROOF + GLASS - y0, f], { at: P(s, (ROOF + GLASS + y0) / 2, sd * (CASE_W + GLASS + f / 2)), color: fc });
        })),
      ],
    });
    r.body({
      name: 'hopper', at: [0, 0, 0], fixed: true,
      parts: [
        // Its sides, the lowest 12 cm of them coloured: the cup.
        ...[[LIP, LIP_TOP, HOP_S, HOP_Y], [CASE1, LIP_TOP, HOP_S, HOP_Y]].flatMap(([s0, y0, s1, y1]) => {
          const k = (CUP_H / (y0 - y1));
          const sm = s1 + (s0 - s1) * k, ym = y1 + CUP_H;
          const up: [[number, number], [number, number]] = s0 < s1 ? [[s0, y0], [sm, ym]] : [[sm, ym], [s0, y0]];
          const down: [[number, number], [number, number]] = s0 < s1 ? [[sm, ym], [s1, y1]] : [[s1, y1], [sm, ym]];
          return [plate(up[0], up[1], -CASE_W, CASE_W, 0.03, undefined, CASE1), plate(down[0], down[1], -CASE_W, CASE_W, 0.03, 0)];
        }),
        part.box([0.08, HOP_Y - 0.02, 0.08], { at: P(HOP_S, (HOP_Y - 0.02) / 2) }),
        part.box([0.3, 0.02, 0.3], { at: P(HOP_S, 0.01) }),
      ],
    });

    // The rollers, each lying across a pair of the rack's bars.
    const roll = (name: string, x: number, rest: number, color: number, profile: [number, number][]) => r.body({
      name, at: [x, RACK_TOP + rest + 0.002, RACK_Z], mass: 2, carry: true, friction: GRIP.roller, angularDamping: 0.01, color, parts: roller(profile),
    });
    const cone = roll('double cone', RACK_X[0], 0.08, 3, [[-0.2, 0], [0, 0.1], [0.2, 0]]);
    const cyl = roll('cylinder', RACK_X[1], 0.06, 4, [[-0.2, 0.06], [0.2, 0.06]]);
    const spool = roll('spool', RACK_X[2], 0.0475, 5, [[-0.2, 0.1], [0, 0.025], [0.2, 0.1]]);
    // The rack: a shelf on the back wall, with a pair of short level bars under each roller.
    const x0 = RACK_X[0] - 0.32, x1 = RACK_X[2] + 0.32, board = RACK_TOP - 0.08;
    r.body({
      name: 'rack', at: [(x0 + x1) / 2, 0, RACK_Z], fixed: true,
      parts: [
        part.box([x1 - x0, 0.03, 0.36], { at: [0, board - 0.015, 0] }),
        // Two brackets against the wall.
        ...[x0 + 0.12, x1 - 0.12].map((x) => part.hull([-0.015, 0.015].flatMap((dx) => [
          [x - (x0 + x1) / 2 + dx, board - 0.03, -0.18], [x - (x0 + x1) / 2 + dx, board - 0.03, 0.14], [x - (x0 + x1) / 2 + dx, board - 0.33, -0.18],
        ] as Vec3[]))),
        ...RACK_X.flatMap((x) => [-1, 1].map((sx) => part.box([0.02, RACK_TOP - board, 0.3], { at: [x + sx * 0.05 - (x0 + x1) / 2, (RACK_TOP + board) / 2, 0], color: '#a9b2bb' }))),
      ],
    });

    // The cradle: where a roller set down across the rails at the near end goes, lying across them a few
    // millimetres off the stop and clear of the rails at any spread. Any roller fits: a thinner one drops a
    // couple of centimetres onto the rails and rolls back to the stop.
    const cs = STOP + 0.105;
    // A roller is round, so it goes in lying across the rails at any turn about its length.
    r.seat({ name: 'cradle', at: P(cs, crest(cs) + 0.085), rot: [0, 90, 0], radius: 0.18, orient: { spin: [0, 0, 1] } });

    const cup = r.zone({ name: 'cup', at: P(HOP_S, HOP_Y + 0.17), size: [0.3, 0.3, 2 * CASE_W], look: 'none' });
    r.goal(any(cup.holds(cone), cup.holds(cyl), cup.holds(spool)));
  },
});
