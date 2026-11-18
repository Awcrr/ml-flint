//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two ramps, two cups: two balls on two ramps of different slopes, and a cup past each ramp's lip.
//
// Both ramps stand on benches along the back wall and fall towards the right, each through the same curved
// run-out to a level lip at its bench's end, both lips at the same height. The left ramp is short and steep;
// its ball rests against a flap that only lifts. The right ramp is long and shallow, and its flap rides a
// carriage that steps along the ramp, pushing the ball up or letting it follow down. A ball leaves a level lip
// as fast as the height it has fallen makes it, whatever slope it came down, so it lands as far out as that
// height sends it. Released, the left ball lands in its cup on the floor. The right ball lands in its own cup
// only from the notch level with the left ball.
//
// The boarding behind the ramps is laid in equal courses, one course per notch, with a seam at the centre of a
// ball at every notch, so heights compare by eye. The carriage has ten notches, one to ten courses up. Every notch
// but the one level with the left ball misses: below it short, above it long. The right cup stands in a tray whose
// floor falls to the front corner by its end board, so a ball that misses, short or long, rolls into that corner
// and stops there: once the room is still, a miss shows that the ball missed, not which way. The room's reset puts
// both balls back.
//
// Variants: how high the left ball rests, and so which notch sends the right ball into its cup. The left ramp is the
// same in each, and its flap's post stands six, four or two courses up it; each cup stands where its ball lands from
// that height.
//   v0: six courses up. The carriage starts at three, as far along its ramp as the left flap is along its own, which is
//       only half the height, and the ball drops short: three clicks up.
//   v1: four courses up. The carriage starts at seven, above the left ball, and the ball flies long: three clicks
//       down.
//   v2: two courses up. The carriage starts at nine and the ball flies long: seven clicks down.
// In each, a click with Shift, five notches, overshoots the answer by two, and the notch as far along the right ramp as
// the left ball is along its own stands at about half the height (three, two, one courses) and drops short: v0 starts
// on it, and in the others a player who matches distances along the ramps rather than heights clicks down past the
// answer to it. Knowing one variant's answer does not give the notch: how high the left ball stands is read off the
// boarding each time. A player tells the variants apart by looking, at the left ball against the courses, six, four or
// two above its lip, and at both cups, which stand nearer their lips the lower it rests; or by trying, since each ball
// released shows how far out its height carries it. The carriage starts on a different notch in each, but always one
// that misses.
// The answers, notches six, four and two, are none of them beside another, and each cup takes the ball from its own
// notch alone. One variant's solution played on another leaves the carriage three or more notches from that one's
// answer: v0's at ten in v1 and v2, v1's at one in v0 and six in v2, v2's at one in v0 and v1. No answer is above six:
// this engine turns nothing faster than 47 radians a second (an eighth of a turn a step), so a ball this size rolls no
// faster than 2.8 m/s, and from nine and ten courses it slides down the long ramp and leaves the lip barely faster than
// from eight, landing within 3 cm of it.

import { defineRoom, part, type Builder, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const R = 0.06; // the balls' radius
const Y_LIP = 0.9; // both lips, at the benches' ends
const FLAT = 0.05; // the level run at each lip
const DROP = 0.4; // the left ball's drop in v0: its centre at rest above its centre at the lip
const COURSES = 6; // that drop, in courses of the boarding
const DH = DROP / COURSES; // one course of the boarding, one notch of the carriage
const K_LO = 1, K_HI = 10; // the carriage's lowest and highest notches, in courses above the lip
const K_START = COURSES / 2; // where it starts in v0: as far along its ramp as the left flap, half the height
const STEEP = 35, SHALLOW = 15;
const W = 9; // the room's width
const LEFT_LIP = -2.95, RIGHT_LIP = 1.45;
const Z = -2.55; // the lanes' centre line
const LANE = 0.2, CHEEK = 0.03, CHEEK_H = 0.035; // the lane between the cheeks; the cheeks' thickness and height
const GROOVE = (LANE / 2) * trig.tan((4 * Math.PI) / 180); // the lane's edges stand this much above its centre line
const WIDE = LANE + 2 * CHEEK;
const ZB = Z - WIDE / 2 - 0.045; // behind the lane: the left flap's post and the carriage
const BASE = Y_LIP - 0.15; // the benches' tops, under the ramps' profiles
const BURY = 0.25; // how far each piece of a lane runs on under its neighbours
const FLAP_A = 0.24, FLAP_T = 0.025, GAP = 0.012; // the flaps: axle above the surface, thickness, gap under
const VEE = 25; // the flaps' faces are a shallow V, so a ball rests centred in one
const LIFT = 1.83; // how far a flap swings up
const CRANK = WIDE / 2 + 0.02; // each flap's crank, on its axle's front end, from the lane's centre line
const CUP = 0.16, CUP_W = 0.2, CUP_WALL = 0.012, CUP_H = 0.11; // the cups: inside length and width, walls
// How far past its lip each cup stands in v0, with the left ball six courses up. A ball dropped DROP lands
// on the floor, in this engine, about 0.94 m out from the steep ramp (the steep run-out turns further and loses a
// little more than the shallow one). A ball whose flight would end up to 4 cm past a cup's far wall strikes it and
// drops in, so the left cup stands 5 cm short. The right cup stands higher, on its tray, so nearer: from 0.82 m to
// 0.86 m it takes the ball from the six-course notch and no other (from the notches either side the ball strikes
// the near wall's outside, or the far wall's rim and out).
const LEFT_CUP = 0.887, RIGHT_CUP = 0.84;
// The same with the left ball four and two courses up. The left cup takes the ball from four courses anywhere from
// 0.66 m to 0.75 m out, and from two from 0.45 m to 0.55 m (from six, from 0.84 m to 0.93 m), and stands midway. The
// right cup takes the ball from the four-course notch and no other from 0.665 m to 0.70 m; but a ball from the notch
// below, which comes down by the near wall, can strike its rim and hop in, and only near 0.67 m does it stay out
// however the carriage came to the notch, as the five-course ball does only near 0.84 m. The balls from the notches
// either side of two courses come down 13 cm short and long, and the cup takes the two-course ball alone from 0.44 m
// to 0.53 m.
const CUPS_4 = { leftCup: 0.705, rightCup: 0.672 }, CUPS_2 = { leftCup: 0.5, rightCup: 0.485 };
// The tray the right cup stands in, from the bench's end to an end board, from the back wall to a low front wall.
// Its floor falls to the front and to the end board, so a ball that misses, short or long, rolls to the front
// corner by the end board and stops there, within six seconds.
const TX0 = RIGHT_LIP + 0.06, TX1 = 3, TZF = -2.15, TZB = -3, TRAY_WALL = 0.03, TRAY_H = 0.1, END_H = 0.4;
const SX = 0.08, SZ = 0.07; // the tray floor's fall per metre towards the end board and towards the front
const trayY = (x: number, z: number) => 0.01 + SX * (TX1 - x) + SZ * (TZF - z);

const rad = (d: number) => (d * Math.PI) / 180;
const cos = (d: number) => trig.cos(rad(d)), sin = (d: number) => trig.sin(rad(d));
const FLAP_OFF = (R + FLAP_T / 2) / cos(VEE); // a flap's axle, down the slope from its ball's centre

// The run-out's radius, the same on both ramps: the one that puts the point as far along the shallow ramp as the
// left ball rests along the steep one at exactly half the left ball's height, so the carriage can start there on
// a notch. A ball touching a distance A past the flat, on a slope d, stands (ARC - R)(1 - cos d) + (A - ARC d) sin d
// above its height at the lip.
const ARC = (() => {
  const row = (d: number, h: number) => [sin(d), 1 - cos(d) - rad(d) * sin(d), h + R * (1 - cos(d))];
  const [a1, b1, c1] = row(STEEP, DROP), [a2, b2, c2] = row(SHALLOW, DROP / 2);
  return (a1 * c2 - a2 * c1) / (a1 * b2 - a2 * b1);
})();

/** The surface `s` metres back along a ramp from its lip. */
function surface(deg: number, lip: number, s: number): { x: number; y: number } {
  const t = rad(deg);
  if (s <= FLAT) return { x: lip - s, y: Y_LIP };
  if (s <= FLAT + ARC * t) {
    const a = (s - FLAT) / ARC;
    return { x: lip - FLAT - ARC * trig.sin(a), y: Y_LIP + ARC * (1 - trig.cos(a)) };
  }
  const e = s - FLAT - ARC * t;
  return { x: lip - FLAT - ARC * trig.sin(t) - e * trig.cos(t), y: Y_LIP + ARC * (1 - trig.cos(t)) + e * trig.sin(t) };
}

/** How far back along a ramp the ball touches when its centre stands `h` above its centre at the lip. */
const along = (deg: number, h: number) => FLAT + ARC * rad(deg) + (h - (ARC - R) * (1 - cos(deg))) / sin(deg);

/** A point `du` down the slope and `dn` off the surface from the straight of a ramp, `s` back from its lip. */
function onRamp(deg: number, lip: number, s: number, du: number, dn: number): [number, number] {
  const p = surface(deg, lip, s);
  return [p.x + du * cos(deg) + dn * sin(deg), p.y - du * sin(deg) + dn * cos(deg)];
}

/**
 * A prism under the line through surface points a and b, run on `fore` past a and `back` past b, across [z0, z1],
 * its top raised `lift` at z0 and `lift1` at z1.
 */
function prism(a: { x: number; y: number }, b: { x: number; y: number }, z0: number, z1: number, lift = 0, fore = 0, back = 0, lift1 = lift): PartDef {
  const L = trig.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
  const p = { x: a.x - ux * fore, y: a.y - uy * fore }, q = { x: b.x + ux * back, y: b.y + uy * back };
  const pts: Vec3[] = [];
  for (const [z, h] of [[z0, lift], [z1, lift1]]) pts.push([p.x, p.y + h, z], [q.x, q.y + h, z], [q.x, BASE, z], [p.x, BASE, z]);
  return part.hull(pts);
}

/**
 * A ramp on its bench: a level lip, a run-out of a few straight pieces, a straight slope, a cheek either side of
 * the lane, a plate behind it for the flap's post or carriage, and an end board. Each piece of the lane runs on
 * along its own line under the pieces either side of it. The run-out is hollow, so those lines pass under its
 * surface; and so the ball, which sinks a few millimetres into whatever it rolls on, never meets the corner where
 * a piece ends, which would kick it off the ramp.
 */
function ramp(r: Builder, name: string, deg: number, lip: number, top: number, from: number): BodyRef {
  const t = rad(deg);
  const steps = Math.ceil(deg / 9);
  const ss = [0, FLAT, ...Array.from({ length: steps }, (_, i) => FLAT + (ARC * t * (i + 1)) / steps), top];
  const end = surface(deg, lip, top), mid = surface(deg, lip, FLAT + (ARC * t) / 2), bend = surface(deg, lip, FLAT + ARC * t);
  const parts: PartDef[] = [
    part.box([lip - end.x + 0.04, BASE, Z + WIDE / 2 + 0.03 - (ZB - 0.06)], { at: [(lip + end.x - 0.04) / 2, BASE / 2, (Z + WIDE / 2 + 0.03 + ZB - 0.06) / 2], color: '#7d7799' }),
  ];
  const n = ss.length - 1;
  for (let i = 0; i < n; i++) {
    const a = surface(deg, lip, ss[i]), b = surface(deg, lip, ss[i + 1]);
    // On towards the lip no further than the lip, and never down into the bench.
    const slope = trig.atan2(b.y - a.y, a.x - b.x);
    const fore = i === 0 ? 0 : Math.min(BURY, ss[i], slope > 0 ? (a.y - BASE - 0.03) / trig.sin(slope) : BURY);
    // Two halves, each rising a little to its cheek: a shallow groove that keeps the ball on the centre line.
    const back = i === n - 1 ? 0 : BURY;
    parts.push(prism(a, b, Z - LANE / 2, Z, GROOVE, fore, back, 0), prism(a, b, Z, Z + LANE / 2, 0, fore, back, GROOVE));
  }
  // The cheeks, standing CHEEK_H above the lane: over the run-out each is two straight pieces, so a little higher.
  for (const [z0, z1] of [[Z - WIDE / 2, Z - LANE / 2], [Z + LANE / 2, Z + WIDE / 2]]) {
    parts.push(prism({ x: lip, y: Y_LIP }, mid, z0, z1, CHEEK_H), prism(mid, bend, z0, z1, CHEEK_H), prism(bend, end, z0, z1, CHEEK_H));
  }
  // The plate behind the lane, a centimetre under its surface, from `from` up to the end board.
  const pa = surface(deg, lip, from), pb = surface(deg, lip, top);
  parts.push(prism({ x: pa.x, y: pa.y - 0.01 }, { x: pb.x, y: pb.y - 0.01 }, ZB - 0.045, Z - WIDE / 2));
  // The end board, so a ball pushed up the ramp never rolls off its top.
  parts.push(part.box([0.04, end.y + 0.12 - BASE, Z + WIDE / 2 - (ZB - 0.045)], { at: [end.x - 0.02, (end.y + 0.12 + BASE) / 2, (Z + WIDE / 2 + ZB - 0.045) / 2] }));
  return r.body({ name, at: [0, 0, 0], fixed: true, friction: 0.6, parts });
}

/**
 * A flap across a lane: a plate hanging from an axle, which swings its foot down the slope and up. Its face is a
 * shallow V, two halves meeting down the slope: against a flat face a ball rolls away sideways at the least
 * tilt, since nothing on a ramp holds a ball from rolling across it.
 */
function flap(r: Builder, name: string, deg: number, at: [number, number]): BodyRef {
  const plate = FLAP_A - GAP, half = (LANE - 0.02) / 2 / cos(VEE);
  const z0 = ZB - Z, z1 = CRANK;
  return r.body({
    name, at: [at[0], at[1], Z], rot: [0, 0, -deg], mass: 1, role: 'worked', friction: 0.3,
    parts: [
      ...[-1, 1].map((s) => part.box([FLAP_T, plate, half], { at: [-(half / 2) * sin(VEE), -plate / 2, s * (half / 2) * cos(VEE)], rot: [0, -s * VEE, 0] })),
      part.cylinder(0.016, z1 - z0, { at: [0, 0, (z0 + z1) / 2], rot: [90, 0, 0], visualOnly: true }),
    ],
  });
}

/** A low-walled cup standing at height `y0` (tilted by `rot`), and the zone inside it. */
function cup(r: Builder, name: string, x: number, y0 = 0, rot: Vec3 = [0, 0, 0]) {
  const L = CUP + 2 * CUP_WALL, D = CUP_W + 2 * CUP_WALL, y = 0.02 + CUP_H / 2;
  r.body({
    name, at: [x, y0, Z], rot, fixed: true, color: 1,
    parts: [
      part.box([L, 0.02, D], { at: [0, 0.01, 0] }),
      ...[-1, 1].map((s) => part.box([CUP_WALL, CUP_H, D], { at: [s * (CUP + CUP_WALL) / 2, y, 0] })),
      ...[-1, 1].map((s) => part.box([CUP, CUP_H, CUP_WALL], { at: [0, y, s * (CUP_W + CUP_WALL) / 2] })),
    ],
  });
  return r.zone({ name: `${name} inside`, at: [x, y0 + 0.12, Z], size: [CUP, 0.2, CUP_W] });
}

const ball = (r: Builder, name: string, at: [number, number]) => r.ball({
  name, at: [at[0], at[1], Z], radius: R, mass: 1, friction: 0.6, restitution: 0, linearDamping: 0, angularDamping: 0.02, color: 2,
});

// The flaps' motors are stiff and lightly damped (this engine's motors give far less than their stiffness on a light
// part, and a flap that gives lets its ball creep it open), and strong enough that a ball the carriage shoves
// never forces its flap.
const FLAP_MOTOR = { stiffness: 3000, damping: 10, maxForce: 12 };

/**
 * A version of the room: how many courses above its lip the left ball rests, the notch the carriage starts at, and
 * how far past its lip each cup stands.
 */
interface Variant { courses: number; start: number; leftCup: number; rightCup: number }

export default defineRoom<Variant>({
  id: 'same-drop',
  number: 72,
  title: 'Two ramps, two cups',
  group: 'Rolling balls',
  abilities: ['quantitative-reasoning'],
  goal: 'Land each ball in the cup past its ramp.',
  notes: 'Each flap lifts on its axle and lets its ball roll. The right ball rides between its flap and a back plate on a carriage that steps up and down the ramp. The boards behind the ramps are all one height. The right cup stands in a tray that slopes to one corner.',
  palette: 'twilight',
  size: [W, 3, 6],
  spawn: { at: [-0.5, 1.9], look: [-0.4, 0.8, Z] },
  variants: [
    { courses: COURSES, start: K_START, leftCup: LEFT_CUP, rightCup: RIGHT_CUP },
    { courses: 4, start: 7, ...CUPS_4 },
    { courses: 2, start: 9, ...CUPS_2 },
  ],
  solution: (v) => [
    { click: 'left flap', times: 1 },
    { click: 'carriage', times: v.courses - v.start },
    { click: 'right flap', times: 1 },
  ],
  build(r, v) {
    // The left ramp, its flap on a post behind the lane, and its ball. The ramp is the same in every variant; the
    // flap's post stands lower on it in v1 and v2.
    const sL = along(STEEP, v.courses * DH);
    const left = ramp(r, 'left ramp', STEEP, LEFT_LIP, along(STEEP, DROP) + R + 0.16, FLAT + ARC * rad(STEEP));
    const [lax, lay] = onRamp(STEEP, LEFT_LIP, sL, FLAP_OFF, FLAP_A);
    r.body({
      name: 'left post', at: [lax, lay, ZB], rot: [0, 0, -STEEP], fixed: true,
      parts: [part.box([0.05, FLAP_A + 0.04, 0.05], { at: [0, -(FLAP_A + 0.04) / 2 + 0.03, 0] })],
    });
    const lf = flap(r, 'left flap', STEEP, [lax, lay]);
    r.hinge(left, lf, {
      at: [lax, lay, Z], axis: [0, 0, 1], stops: [0, LIFT], ...FLAP_MOTOR,
      handle: { name: 'left flap', at: [0, 0, CRANK], normal: [0, 0, 1] },
    });
    const lb = ball(r, 'left ball', onRamp(STEEP, LEFT_LIP, sL, -0.002, R + 0.001));

    // The right ramp: the carriage starts at its variant's notch (in v0 at three, as far along as the left flap) and
    // steps one notch, one course of height, a click, from one notch up to ten.
    const notch = DH / sin(SHALLOW);
    const s2 = along(SHALLOW, v.start * DH);
    const right = ramp(r, 'right ramp', SHALLOW, RIGHT_LIP, along(SHALLOW, K_HI * DH) + R + 0.2, along(SHALLOW, K_LO * DH) - 0.16);
    const [cax, cay] = onRamp(SHALLOW, RIGHT_LIP, s2, FLAP_OFF, FLAP_A);
    const lane = Z - ZB, cradle = -FLAP_OFF - R - 0.02;
    const carriage = r.body({
      name: 'carriage', at: [cax, cay, ZB], rot: [0, 0, -SHALLOW], mass: 1.5, role: 'worked',
      parts: [
        part.box([0.2, FLAP_A + 0.025, 0.07], { at: [0, (0.005 + FLAP_A + 0.03) / 2 - FLAP_A, 0] }),
        // An arm over the lane and a back plate hanging from it, a centimetre behind the ball: a cradle, so the
        // ball goes with the carriage both ways and never runs on up the ramp when the carriage stops.
        part.box([0.03, 0.03, lane + 0.1], { at: [cradle, 0.005, (lane + 0.1) / 2 - 0.02] }),
        part.box([0.02, FLAP_A + 0.02 - GAP, LANE - 0.04], { at: [cradle, (GAP - FLAP_A + 0.02) / 2, lane] }),
      ],
    });
    // Stiff enough to hold the ball within a few millimetres, damped so it travels under a metre a second, and with
    // force enough to carry the ball but not to slam it through the flap when it starts or stops. Its travel runs a
    // little past the end notches: held against the end of its slide at the top notch, the carriage jerked as the
    // flap lifted and its back plate knocked the ball on.
    r.slide(right, carriage, {
      at: [cax, cay, ZB], axis: [-cos(SHALLOW), sin(SHALLOW), 0], stops: Array.from({ length: K_HI - K_LO + 1 }, (_, i) => (K_LO + i - v.start) * notch), start: v.start - K_LO,
      stiffness: 6000, damping: 1900, maxForce: 25, limits: [(K_LO - v.start) * notch - 0.03, (K_HI - v.start) * notch + 0.03],
      handle: { name: 'carriage', at: [-0.05, 0.03, 0], normal: [0, 1, 0] },
    });
    const rf = flap(r, 'right flap', SHALLOW, [cax, cay]);
    r.hinge(carriage, rf, {
      at: [cax, cay, Z], axis: [0, 0, 1], stops: [0, LIFT], ...FLAP_MOTOR,
      handle: { name: 'right flap', at: [0, 0, CRANK], normal: [0, 0, 1] },
    });
    const rb = ball(r, 'right ball', onRamp(SHALLOW, RIGHT_LIP, s2, -0.002, R + 0.001));

    // The boarding behind the ramps: equal courses, with a seam level with a ball's centre at every notch.
    const x0 = LEFT_LIP - 1.05, x1 = RIGHT_LIP + 0.1;
    r.body({
      name: 'boarding', at: [(x0 + x1) / 2, 0, -2.985], fixed: true,
      parts: Array.from({ length: K_HI + 1 }, (_, k) => part.box([x1 - x0, DH, 0.02], {
        at: [0, Y_LIP + R + (k - 0.5) * DH, 0], color: k % 2 ? '#bab1da' : '#d9d3ee', visualOnly: true,
      })),
    });

    // Each cup leans a degree or two, so a ball in it rolls into a corner and stops rather than creeping about.
    const lc = cup(r, 'left cup', LEFT_LIP + v.leftCup, 0.005, [-1, 0, -1.5]);
    // The right cup stands in its tray, tilted with the tray's floor.
    const xc = RIGHT_LIP + v.rightCup;
    const rc = cup(r, 'right cup', xc, trayY(xc, Z), [(trig.atan(SZ) * 180) / Math.PI, 0, (-trig.atan(SX) * 180) / Math.PI]);
    // The tray: its sloping floor, a low wall along the front and one against the bench's end, and the end board.
    const slab: Vec3[] = [], front: Vec3[] = [], side: Vec3[] = [], end: Vec3[] = [];
    for (const x of [TX0 - TRAY_WALL, TX1]) for (const z of [TZB, TZF + TRAY_WALL]) slab.push([x, 0, z], [x, trayY(x, z), z]);
    for (const x of [TX0 - TRAY_WALL, TX1]) for (const z of [TZF, TZF + TRAY_WALL]) front.push([x, 0, z], [x, trayY(x, TZF) + TRAY_H, z]);
    for (const x of [TX0 - TRAY_WALL, TX0]) for (const z of [TZB, TZF + TRAY_WALL]) side.push([x, 0, z], [x, trayY(TX0, z) + TRAY_H, z]);
    for (const x of [TX1 - TRAY_WALL, TX1]) for (const z of [TZB, TZF + TRAY_WALL]) end.push([x, 0, z], [x, trayY(TX1, z) + END_H, z]);
    r.body({ name: 'tray', at: [0, 0, 0], fixed: true, friction: 0.6, color: '#8a84a8', parts: [slab, front, side, end].map((p) => part.hull(p)) });
    r.goal(lc.holds(lb), rc.holds(rb));
  },
});
