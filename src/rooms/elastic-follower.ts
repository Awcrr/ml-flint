//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Elastic follower: a spring passes only so much turning force, so gear the load down until it carries less, but no
// further than the crank has turns for.
//
// A drive wheel on the wall is clicked round 30 degrees at a time, from its start and back, as far as the rack behind
// it allows: a pinion on its axle lifts a toothed rack up the wall, and when the stop on the rack's foot meets its
// guide the drive turns no further. How far the stop hangs below the guide is how far the drive can turn. A spoked
// follower wheel turns freely in front of the drive on the same axis, and a coil spring of almost no length joins a
// pin on each wheel; the pins start together. When the follower holds back, the drive runs ahead and the spring pulls
// it on, hardest when it lags a quarter turn and more weakly beyond that. The follower's axle and the barrier's hub
// beside it each take a gear from the table, and the hub lifts a striped barrier arm, which hangs straight down with an
// iron weight on its end, by a dog that pushes a lug on the arm from behind. The table holds six gears, of 12, 16, 21,
// 27, 32 and 36 teeth, and they fit only in pairs whose teeth add up to the spacing of the axles: 12 and 36, 16 and 32,
// or 21 and 27, either way round. The gears lie flat on the table and go on the axles only stood up. The small one of
// a pair on the follower gears the arm down, 3, 2 or 1.29 to 1; the large one on the follower gears it up, and the arm
// barely stirs.
//
// Two things must be found. The spring passes only so much: geared down too little, the arm climbs some 45 to 60
// degrees, the spring stretched long, and stalls; cranking on only lets the follower slip back, so the arm drops, and a
// turn later it climbs and drops again. Geared down enough, the spring never lags more than about 55 degrees and the
// arm goes over the top and onto its rest. But gearing down costs turns: the follower turns 3, 2 or 1.29 times as far
// as the arm, and the drive only as far as its rack. Geared down too far, the drive comes to the end of its rack with
// the arm 47 degrees short of the top. The arm's weight sets how far it must be geared down, and the rack how far it
// can be; in each variant one pair does both:
//     v0  a big weight (2.75 kg), the rack's stop 50 cm down (24 clicks)    12 on the follower, 36 on the hub
//     v1  a middling weight (1.44 kg), the stop 31 cm down (15 clicks)      16 on the follower, 32 on the hub
//     v2  a small weight (0.62 kg), the stop 21 cm down (10 clicks)         21 on the follower, 27 on the hub
// and the drive cranked to the end of its rack. The answer takes the arm over the top at the 19th, 13th and 9th click,
// the spring lagging at most 55, 49 and 47 degrees. The pair geared a step less stalls at 58 degrees in v0 and 57 in
// v1, and in v2 the answer the wrong way round, 27 on the follower, stalls at 44; the pair geared a step more ends at
// 133 degrees in v1 and v2. So no variant's answer opens another: on a heavier arm it stalls, on a shorter rack it runs
// out of turns. The weights are as big as they are heavy. A player tells the variants apart by the weight's size and
// how far the rack's stop hangs below its guide, or by trying a pair: one under which the arm stalls and drops wants
// more teeth on the hub; one that leaves it short at the end of the rack wants fewer.
//
// The gears have real teeth, so the arm's weight comes back through them to the spring (the engine's own meshing
// drives a gear from its neighbour and passes no load back). The follower stands where the drive does, a whole number
// of clicks round, whenever nothing loads it, and the hub at its start, so a gear's teeth can fall in only a few
// places against the other axle's; each axle has a seat for each gear at each of them, and a gear goes into whichever
// leaves it clear. A pair that cannot mesh is refused (too big) or stands apart (too small). A room cannot start with
// a piece in a seat, so both axles start bare and all six gears wait on the table.
//
// The hub, not the arm, takes the barrier's gear, and a spiral spring turns it back to its start whenever nothing
// drives it. Were the gear on the arm, one taken out from under an arm lifted partway could be put back, once the drive
// was wound back, before the arm had fallen far, and lift it on from there, round after round, until a pair geared too
// far had it over the top. The hub springs back faster than the bare follower comes down to a drive wound back, so the
// arm, falling, lands on a dog lower than it was lifted from. The spring between the wheels is damped so that the bare
// follower comes up to the drive without swinging past it: a gear meshed onto a swinging follower gains no turns
// either. The arm is damped enough that no rhythm of clicks swings it over the top with the wrong gears.

import { defineRoom, part, type BodyRef, type Builder } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const X0 = -3; // the left wall
const AY = 1.5; // axle height
const ZF = 0; // the drive and follower axis
const M = 0.016; // gear module: a gear of N teeth has pitch radius N * M / 2
const GT = 0.04; // gear thickness
const SUM = 48; // the teeth of a pair that meshes across the axles
const C = (SUM * M) / 2; // axle spacing
const ZB = ZF + C; // the barrier's axle
const GX = X0 + 0.62; // the plane the gears turn in
const BX = X0 + 0.86; // the plane the barrier arm swings in
const DOGX = X0 + 0.75; // the plane of the hub's dog and the arm's lug
const DX = X0 + 0.16, FX = X0 + 0.33; // drive and follower wheels
const PIN = 0.235; // radius of the spring's pins on both wheels
const K = 206; // spring stiffness, N/m
const SPRING_DAMPING = 30; // N s/m: the bare follower comes up to the drive without swinging past it
const HUB_HOLD = 3; // N m: the spring that turns the barrier's hub back to its start
const GEAR_KG = 0.02; // a gear's mass for each tooth
const STEP = 30; // degrees the drive turns at a click
const REST = 205; // degrees the barrier turns to lie on its rest
const BOB = 0.78; // axle to the barrier's weight
const STRIPES_KG = 0.6; // the striped arm, without its weight
const PINION = 0.04; // pitch radius of the pinion behind the drive wheel: the rack rises this much a radian
const RACK_X = X0 + 0.09, RACK_Z = ZF - PINION; // the rack's plane, and its pitch line
const GUIDE_Y = AY - 0.38; // the middle of the rack's guide, just below the drive wheel
const TABLE: Vec3 = [X0 + 0.85, 0.8, -1.8]; // the centre of the gear table's top
const deg = (d: number) => (d * Math.PI) / 180;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const xRod = (radius: number, len: number, at: Vec3, o: { color?: number | string; visualOnly?: boolean } = {}) =>
  part.cylinder(radius, len, { at, rot: [0, 0, 90], ...o });
const gearName = (teeth: number) => `${teeth}-tooth gear`;

interface Variant {
  /** The answer: the gear on the follower's axle and the gear on the barrier's, by their teeth. */
  follower: number;
  barrier: number;
  /** The iron weight at the barrier arm's end, kg: as big as it is heavy. */
  weight: number;
  /** How many clicks the drive turns before the stop on its rack meets the guide. */
  clicks: number;
}
const VARIANTS: Variant[] = [
  { follower: 12, barrier: 36, weight: 2.75, clicks: 24 },
  { follower: 16, barrier: 32, weight: 1.44, clicks: 15 },
  { follower: 21, barrier: 27, weight: 0.62, clicks: 10 },
];

export default defineRoom<Variant>({
  id: 'elastic-follower',
  number: 76,
  title: 'Elastic follower',
  group: 'Springs',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Swing the barrier arm over the top and onto its rest.',
  notes: 'The crank turns the drive wheel, as far as the rack behind it lets it. A spring joins its pin to the pin on the follower wheel, which turns freely. The follower\'s axle and the barrier\'s hub each take one gear from the table. The hub lifts the arm by a dog, and a spiral spring turns it back when nothing drives it.',
  palette: 'sunroom',
  size: [6, 3.2, 6],
  spawn: { at: [-0.3, -1.6], look: [X0, 1.25, 0] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    // Each gear stood up off the table, its axis along the axles.
    { take: gearName(v.follower) },
    { put: gearName(v.follower), at: [GX, AY, ZF], rot: [0, 0, 0] },
    { take: gearName(v.barrier) },
    { put: gearName(v.barrier), at: [GX, AY, ZB], rot: [0, 0, 0] },
    { click: 'drive wheel', times: v.clicks },
  ],
  build(r, v) {
    const run = PINION * deg(v.clicks * STEP); // how far the rack rises, start to end
    const footTop = GUIDE_Y - 0.02 - 0.003 - run; // the top of the stop on the rack's foot, at the start
    // The spiral spring round the barrier's hub, out past the follower wheel, its outer end on a post from the plate.
    const spiral: PartDef[] = [];
    const coil = (phi: number) => 0.032 + (0.055 * phi) / (5 * Math.PI);
    for (let i = 0; i < 40; i++) {
      const a = (i * 5 * Math.PI) / 40, b = ((i + 1) * 5 * Math.PI) / 40, m = (a + b) / 2;
      const len = trig.hypot(coil(b) * trig.cos(b) - coil(a) * trig.cos(a), coil(b) * trig.sin(b) - coil(a) * trig.sin(a));
      spiral.push(part.box([0.012, 0.005, len + 0.002], { at: [0.45, coil(m) * trig.cos(m), ZB - ZF - 0.14 + coil(m) * trig.sin(m)], rot: [(m * 180) / Math.PI, 0, 0], color: '#5a4a3c', visualOnly: true }));
    }
    spiral.push(xRod(0.008, 0.44, [0.235, coil(5 * Math.PI) * trig.cos(5 * Math.PI), ZB - ZF - 0.14], { color: '#5a4a3c', visualOnly: true }));
    const plate = r.body({
      at: [X0 + 0.02, AY, ZF + 0.14], fixed: true, color: '#d8c3a0',
      parts: [
        part.box([0.04, 1.08, 1.12], { at: [0, 0.01, 0] }), xRod(0.05, 0.06, [0.05, 0, ZB - ZF - 0.14]), ...spiral,
        // A strip down the wall behind the rack, and the guide it rises through.
        part.box([0.04, 0.6, 0.14], { at: [0, 0.98 - 0.3 - AY, RACK_Z - 0.02 - 0.14] }),
        part.box([0.09, 0.04, 0.08], { at: [RACK_X - X0 - 0.035, GUIDE_Y - AY, RACK_Z - 0.019 - 0.14], color: '#7b6a5c' }),
      ],
    });

    // The drive wheel, clicked round 30 degrees at a time from its start, as far as its rack lets it. It is built
    // turned a quarter turn, so that its crank starts on the near side; its pin starts at the bottom. Behind it on
    // the same axle is the pinion that works the rack.
    const pinionTeeth: PartDef[] = Array.from({ length: 12 }, (_, i) => {
      const a = i * STEP;
      return part.box([0.03, 0.016, 0.009], { at: [RACK_X - DX, PINION * trig.cos(deg(a)), PINION * trig.sin(deg(a))], rot: [a, 0, 0], color: '#9a8f86', visualOnly: true });
    });
    const drive = r.body({
      name: 'drive wheel', at: [DX, AY, ZF], rot: [90, 0, 0], mass: 2, role: 'worked',
      parts: [
        xRod(0.33, 0.05, [0, 0, 0]),
        xRod(0.05, 0.07, [0.01, 0, 0], { visualOnly: true }),
        xRod(0.013, 0.04, [0.045, 0, PIN], { color: '#5a4a3c', visualOnly: true }),
        xRod(0.03, 0.03, [RACK_X - DX, 0, 0], { color: '#9a8f86' }), ...pinionTeeth,
        xRod(0.018, DX - RACK_X - 0.01, [(RACK_X - DX) / 2, 0, 0], { color: '#9a8f86', visualOnly: true }),
      ],
    });
    const driveHinge = r.hinge(plate, drive, {
      at: [DX, AY, ZF], axis: [1, 0, 0],
      stops: Array.from({ length: v.clicks + 1 }, (_, i) => deg(i * STEP)), start: 0,
      stiffness: 400, damping: 60, maxForce: 60,
      handle: { name: 'drive wheel', at: [0.025, -0.155, 0], normal: [1, 0, 0] },
    });

    // The rack: a toothed bar on the wall, which the pinion lifts as the drive turns on, until the stop on its foot
    // meets the guide. How far the stop hangs below the guide is how far the drive can turn.
    const rackTop = AY + 0.04, rackBottom = footTop - 0.035, rackLen = rackTop - rackBottom, rackY = (rackTop + rackBottom) / 2;
    const rackZ = RACK_Z - 0.008 - 0.011; // the bar's middle, behind its teeth
    // The pinion has a tooth for each click, and a tooth of it points at the rack at the start, between two of its.
    const pitch = PINION * deg(STEP);
    const rackTeeth: PartDef[] = [];
    for (let y = AY + pitch / 2 - pitch * Math.floor((AY - footTop) / pitch); y < rackTop - 0.008; y += pitch) {
      if (y < footTop + 0.008) continue;
      rackTeeth.push(part.box([0.03, 0.009, 0.016], { at: [0, y - rackY, RACK_Z - rackZ], color: '#9a8f86', visualOnly: true }));
    }
    const rack = r.body({
      name: 'rack', at: [RACK_X, rackY, rackZ], mass: 0.3, color: '#9a8f86',
      parts: [
        part.box([0.026, rackLen, 0.022]), ...rackTeeth,
        part.box([0.05, 0.035, 0.05], { at: [0, footTop - 0.0175 - rackY, 0], color: '#5a4a3c' }),
      ],
    });
    const rackSlide = r.slide(plate, rack, { at: [RACK_X, rackY, rackZ], axis: [0, 1, 0], limits: [-0.01, run + 0.01], friction: 0.5 });
    r.couple(driveHinge, rackSlide, PINION);

    // The follower: a spoked wheel turning freely on the same axis, its axle reaching out to the gears.
    const rim: PartDef[] = Array.from({ length: 20 }, (_, i) => {
      const a = (i * 360) / 20;
      return part.box([0.035, 0.025, 0.066], { at: [0, 0.2 * trig.cos(deg(a)), 0.2 * trig.sin(deg(a))], rot: [a, 0, 0] });
    });
    const spokes: PartDef[] = [45, 135, 225, 315].map((a) =>
      part.box([0.02, 0.16, 0.025], { at: [0, 0.12 * trig.cos(deg(a)), 0.12 * trig.sin(deg(a))], rot: [a, 0, 0] }));
    const follower = r.body({
      name: 'follower wheel', at: [FX, AY, ZF], mass: 2, role: 'cargo', color: 3,
      parts: [
        xRod(0.05, 0.05, [0, 0, 0]), ...rim, ...spokes,
        part.box([0.035, 0.05, 0.035], { at: [0, -0.22, 0] }),
        xRod(0.013, 0.04, [-0.0375, -PIN, 0], { color: '#5a4a3c', visualOnly: true }),
        xRod(0.025, GX + 0.035 - FX, [(GX + 0.035 - FX) / 2, 0, 0], { color: '#9a8f86' }),
        xRod(0.036, 0.02, [GX - FX - GT / 2 - 0.012, 0, 0], { color: '#9a8f86', visualOnly: true }),
      ],
    });
    r.hinge(plate, follower, { at: [FX, AY, ZF], axis: [1, 0, 0], friction: 0.05 });
    r.spring(drive, follower, { anchorA: [DX + 0.065, AY - PIN, ZF], anchorB: [FX - 0.0575, AY - PIN, ZF], rest: 0, stiffness: K, damping: SPRING_DAMPING });

    // The barrier's hub: it turns on the barrier's axle, takes the barrier's gear, and lifts the arm by a dog that
    // pushes a lug on the arm from behind. A spiral spring on the wall turns it back to its start whenever nothing
    // drives it, faster than the arm can fall, so a gear taken out from under a lifted arm lets the arm drop onto a dog
    // already back at the bottom.
    const hubLen = DOGX + 0.03 - (X0 + 0.05);
    const hub = r.body({
      name: 'barrier hub', at: [BX, AY, ZB], mass: 1.5, role: 'cargo', color: '#9a8f86',
      parts: [
        xRod(0.025, hubLen, [X0 + 0.05 + hubLen / 2 - BX, 0, 0]),
        xRod(0.036, 0.02, [GX - BX - GT / 2 - 0.012, 0, 0], { visualOnly: true }),
        part.box([0.06, 0.09, 0.03], { at: [DOGX - BX, -0.105, -0.032], color: '#5a4a3c' }),
      ],
    });
    r.hinge(plate, hub, { at: [BX, AY, ZB], axis: [1, 0, 0], friction: 0.05, notches: { at: [0], hold: HUB_HOLD }, stiffness: 300, damping: 10 });

    // The barrier: a striped arm with an iron weight, on the same axle, and the lug the hub's dog lifts it by. Its
    // origin is the weight, so its outline is judged by where the weight is. The stripes weigh the same in every
    // variant; the weight is as big as it is heavy, at the stripes' density.
    const stripes: PartDef[] = Array.from({ length: 5 }, (_, i) =>
      part.box([0.04, 0.172, 0.07], { at: [0, BOB + 0.03 - 0.086 - i * 0.172, 0], color: i % 2 ? '#f6efe4' : 4 }));
    const density = STRIPES_KG / (5 * 0.04 * 0.172 * 0.07);
    const s = trig.cbrt(v.weight / density / (0.12 * 0.2 * 0.2));
    const barrier = r.body({
      name: 'barrier arm', at: [BX, AY - BOB, ZB], mass: STRIPES_KG + v.weight, role: 'cargo',
      parts: [
        ...stripes,
        part.box([0.12 * s, 0.2 * s, 0.2 * s], { color: '#6d6170' }),
        xRod(0.06, 0.07, [0, BOB, 0], { color: '#6d6170', visualOnly: true }),
        xRod(0.03, BX - DOGX, [(DOGX - BX) / 2, BOB, 0], { color: '#6d6170', visualOnly: true }),
        part.box([0.06, 0.09, 0.03], { at: [DOGX - BX, BOB - 0.105, 0], color: '#6d6170' }),
      ],
    });
    r.hinge(plate, barrier, { at: [BX, AY, ZB], axis: [1, 0, 0], friction: 2.5 });

    // Two brackets from the wall: the rest the arm lies on over the top, and a stop just behind where it hangs.
    const bracket = (angle: number, rho: number, side: 1 | -1) => {
      const t = deg(angle), off = side * 0.057;
      const at: Vec3 = [BX, AY - rho * trig.cos(t) + off * trig.sin(t), ZB + rho * trig.sin(t) + off * trig.cos(t)];
      const len = BX + 0.05 - (X0 + 0.04);
      r.body({
        at, rot: [-angle, 0, 0], fixed: true, color: '#7b6a5c',
        parts: [part.box([0.1, 0.14, 0.04]), part.box([len, 0.05, 0.05], { at: [X0 + 0.04 + len / 2 - BX, 0, side * 0.045], color: '#d8c3a0' })],
      });
    };
    bracket(REST, 0.5, 1);
    bracket(-18, 0.45, -1);

    // The table, and six gears on it, in no order of size.
    const [tx, ty, tz] = TABLE;
    r.body({
      at: [tx, ty - 0.025, tz], fixed: true, color: '#c9a57a',
      parts: [part.box([1.45, 0.05, 1.3]), ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) =>
        part.box([0.06, ty - 0.05, 0.06], { at: [sx * 0.65, -(ty - 0.05) / 2 - 0.025, sz * 0.58] })))],
    });
    const gy = ty + GT / 2 + 0.002;
    const layout: [number, number, number][] = [
      [36, -0.38, -0.3], [21, 0.12, -0.36], [16, 0.5, -0.38],
      [27, -0.43, 0.33], [12, -0.02, 0.38], [32, 0.4, 0.3],
    ];
    const gears = new Map<number, BodyRef>();
    for (const [n, dx, dz] of layout) gears.set(n, gear(r, gearName(n), n, [tx + dx, gy, tz + dz], GEAR_KG * n));

    // Seats: one for each gear on each axle at each turn of it that can mesh with the other axle's gear. The follower
    // stands where the drive does, a whole number of clicks round, whenever nothing loads it, and the hub at its start
    // whenever nothing drives it, so a gear's teeth can fall in only a few places against the other axle's; a gear
    // goes into whichever of its seats leaves it clear of them. A gear goes on only stood up, its axis along the axle,
    // but at any turn about the axle: which tooth is where is not to be seen against seats a fraction of a tooth apart.
    const phases = (n: number, other: number) => {
      const q = 12 / gcd(other, 12);
      return Array.from({ length: q }, (_, j) => (j * 360) / (n * q));
    };
    for (const [n, g] of gears) {
      for (const d of phases(n, n)) r.seat({ body: follower, at: [GX, AY, ZF], rot: [90 + d, 0, 0], accepts: [g], attach: 'weld', axis: [1, 0, 0], orient: { spin: [1, 0, 0] } });
      for (const d of phases(n, SUM - n)) r.seat({ body: hub, at: [GX, AY, ZB], rot: [-90 - 180 / n + d, 0, 0], accepts: [g], attach: 'weld', axis: [1, 0, 0], orient: { spin: [1, 0, 0] } });
    }

    const t = deg(REST);
    r.goal(r.outline(barrier, { at: [BX, AY - BOB * trig.cos(t), ZB + BOB * trig.sin(t)], rot: [-REST, 0, 0] }));
  },
});

/** A spur gear with real teeth, its axis along its local x, lying flat. */
function gear(r: Builder, name: string, teeth: number, at: Vec3, mass: number): BodyRef {
  const R = (teeth * M) / 2;
  const pitch = Math.PI * M;
  const root = R - 1.15 * M, tip = R + 0.85 * M;
  const wp = 0.36 * pitch, slope = 0.6; // tooth width at the pitch circle, and how it tapers
  const wRoot = wp + slope * (R - root), wTip = wp - slope * (tip - R);
  const parts: PartDef[] = [xRod(R - 1.2 * M, GT, [0, 0, 0]), xRod(0.042, GT + 0.016, [0, 0, 0], { color: '#b0892e' })];
  for (let i = 0; i < teeth; i++) {
    const a = (2 * Math.PI * i) / teeth;
    const c = trig.cos(a), s = trig.sin(a);
    const pts: Vec3[] = [];
    for (const [rho, w] of [[root - 0.004, wRoot], [tip, wTip]]) {
      for (const side of [-1, 1]) for (const x of [-GT / 2, GT / 2]) pts.push([x, rho * c - side * (w / 2) * s, rho * s + side * (w / 2) * c]);
    }
    parts.push(part.hull(pts));
  }
  return r.body({ name, at, rot: [0, 0, 90], mass, carry: true, role: 'loose', friction: 0.1, parts });
}
