//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hatch on springs: four dogs press a sprung hatch cover down onto its coaming, and the cover rocks on its diagonals.
//
// A square coaming stands in the middle of the room with a steel cover over it, held about 13 cm above its seat by a
// coil spring under each corner. Each corner of the cover carries a lip, a wedge rising inward from its nose, with the
// spring under it, and beside each corner hangs a dog on a pin: a heavy lever that clicks up, over and home. Over, its
// lug waits just outside the lip's nose; going home, the lug comes in over the nose, rides down the wedge and presses
// that corner onto the seat. The lug only clears a nose standing up to about 16 cm above its seated height: a higher
// one meets the lug's face square, and the dog stops and falls back to over. An iron weight bolted on by the middle of
// one side, a little towards one end, tips the cover. In v0 it lies by the front side, towards the right: left alone,
// the noses stand at 5 cm at the front right, 8 at the front left, 18 at the back right and 21 at the back left, the
// last two out of reach. The room starts with the dog at the other end of the weight's side home, in v0 the front left.
//
// The cover is rigid, so pressing one corner down tips it across the other diagonal: the two neighbouring corners sink
// and the opposite one rises; and with two neighbouring corners home, the far two stand level, halfway between where
// they stood left alone. In v0, as the room starts, dogged at the front left, the back right nose stands at 21 cm and
// the back left at 17, and only the front right dog reaches; home, it pins the weight's side and leaves the far side
// level at 19, and neither of the last two dogs reaches. So the front left dog has to come off, and a player who only
// ever clicks dogs home never gets there. Off, the cover tips back to the weight's tilt, where again only the two dogs
// on the weight's side reach. The low corner goes home first: dogged at the front right, the cover brings the back
// right nose down to 15 (and the front left to 6) while the back left rises to 23. Then the back right, the low
// corner's other neighbour: the left side stands level at 14, both its dogs reach, and the third brings the fourth
// corner down with its own. The front left second instead pins the weight's side again, the dead end; the back left
// second, the wheel-nut order, stalls; and the back right first, at 18, stalls. So the dogs go on along an edge from
// the low corner, and it is the side running away from the weight, not the weight's own. Of the 24 orders from the
// cover left alone, 2 solve: the front right, the back right, then the other two either way round; of the 6 orders of
// the other three with the front left dog still home, none. Mistakes cost clicks, never trap: a dog that stalls falls
// back to over, and a dog home in the wrong place comes off with a right click.
//
// Two dogs clicked close together press their corners together, as two hands
// would, and a stalled dog keeps pushing for half a second, so it goes home if another brings its nose within reach
// meanwhile.
//
// The variants move the weight to another side, and with it the dog that starts home, the low corner and the edge that
// goes home first. The coaming, the cover with its notches, springs and lips, and the dogs are the same seen from each
// side, so each variant is v0 turned round under the cover, a quarter turn for v1 and a half turn for v2, and every
// height and margin is the same in all three. v0, the weight by the front side towards the right: the front left dog
// off, the front right home, the back right, then the other two. v1, by the left side towards the front: the back left
// off, the front left, the front right, then the other two. v2, by the back towards the left: the back right off, the
// back left, the front left, then the other two. The dog that starts home, the low corner and the corner that goes home
// second are a different dog in each variant, and so is the edge dogged first. No variant's answer opens another,
// played settled or with its clicks 0 to 2 s apart: it never takes off the dog home there, and while that dog is home
// nothing gets the cover down. A player tells the
// variants apart by looking: the weight lies by one side, the dog at one end of it is home, and the cover is low along
// that side and high across from it, highest at the corner opposite the home dog. Or by trying, cheaply and undoably.
// The goal, the notes and the parts are the same in all three.
//
// How it is built. The cover floats free on springs set for its weight and the iron weight's, which is welded on, so
// its tilt comes from the springs alone. A square post on the middle of each side of the coaming stands in a notch in
// the cover's edge, at the cover's own height, so the cover can rise, fall and tip but not wander or turn, and nothing
// it touches pushes it up or down (skirts hanging over the coaming jammed when it tipped). Everything the cover touches
// is slick. Each lip is one convex piece, nose, wedge and flat, so the lug never crosses a seam. Where the lug crosses
// the nose its front face stands upright and its underside rises back from the toe, so a nose too high is pushed
// sideways, never down, and anything lower passes under the toe; the dog stalls about 12 degrees past over and leans
// there on the nose for half a second, pressing it down a few millimetres. Home, the toe rests on the flat just past
// straight below the pin, so the lip's push holds the dog against its stop. In the rigid cover the heights follow from
// the springs and the weight alone, and a linear fit gives them to half a centimetre; the cover is built where that
// fit puts it with the home dog's corner dogged. The springs stand under the lips near their noses, outboard of where
// the lugs press, so a dogged corner tips the cover further than springs under the lugs would; there the fit would
// leave these orders under 2 mm to spare. The nearest calls are the back right nose at 14.9 with the front right home,
// which must reach, and the back right at 17.6 left alone, which must not: measured, the room plays the same for any
// reach from 15.2 to 17.3 cm. The locks have more room: the back left at 17.3 as the room starts and the far side at 19
// with the weight's side pinned stay out for any reach up to 17.7 cm. The dogs are heavy because a clicked hinge holds
// with a stiffness that grows with the part's inertia: a 6 kg dog presses its corner home at an unhurried swing.

import { defineRoom, part } from '../core/builder.ts';
import type { Check, PartDef } from '../core/types.ts';
import { add, quatAxisAngle, quatFromEuler, quatMul, rotate, sub, type Quat, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D2R = Math.PI / 180;
const G = 9.81;

// The coaming: a square box whose top is the seat.
const SEAT = 0.5;
const COAM = 0.57; // half its outer width
const WALL = 0.1;
// The cover, held GAP above its seat by four springs. A guide post on the middle of each side of the coaming
// stands in a notch in the cover's edge.
const HALF = 0.6;
const T = 0.05;
const GAP = 0.13;
const COVER_Y = SEAT + GAP + T / 2;
const MASS = 25;
const NOTCH = 0.06; // the notches' depth
const POST = 0.06; // the guide posts' square section
const SIDE_GAP = 0.005; // between a post and its notch's sides
const END_GAP = 0.006; // and its end
const GUIDE_TOP = 0.76;
// Along each corner's diagonal, measured outward from the cover's corner: the lip (an ear of the cover with a
// wedge on it), the spring under it and the dog's pivot over it.
const EAR_IN = -0.1;
const EAR_W = 0.1;
const U_P = 0.08; // the dog's pivot
const R = 0.28; // pivot to the toe of the dog's lug
const PHI_U = 100; // the dog's toe, degrees out from straight below its pivot: up,
const PHI_O = 52; // over, waiting just outside the lip's nose,
const PHI_C = 42; // where it crosses the nose,
const PHI_H = -5; // and home, just past straight down
const U_N = U_P + R * trig.sin(PHI_C * D2R); // the lip's nose
const REACH = 0.162; // a nose standing higher than this above its seated height turns the lug away
const CLEAR = 0.002; // the lug, home, stands this far above the seated lip
const WEDGE = REACH - CLEAR - R * (trig.cos(PHI_H * D2R) - trig.cos(PHI_C * D2R)); // the wedge's height
const Y_P = SEAT + T + WEDGE + CLEAR + R * trig.cos(PHI_H * D2R);
const U_K = U_P + 0.02; // the wedge's thick end; a flat runs on inward of it, where the lug rests home
const U_F = U_P - 0.06;
const U_S = 0.22; // the spring, under the lip, its coil just inside the nose
const BRACKET = 0.39; // the spring bracket's top
const K = 400; // each spring, N/m
const S_Q = HALF + U_S * Math.SQRT1_2; // the springs stand at (±S_Q, ±S_Q)
// An iron weight bolted to the cover by the middle of one side, towards one end of it, tips it. Left alone, the cover
// takes the plane that drops the two springs on the weight's side by TILT_ACROSS and raises the other two by as much,
// and drops the two at the end of the cover it is towards by TILT_ALONG and raises the other two by as much. About
// each axis the springs, all four S_Q from it, hold a slope with a moment of 4 K S_Q^2 times the slope, and the slope
// is the tilt over S_Q; so the weight stands 4 K S_Q TILT / (WEIGHT G) from the middle along each.
const WEIGHT = 16;
const TILT_ACROSS = 0.058;
const TILT_ALONG = 0.016;
const WEIGHT_SIZE: Vec3 = [0.25, 0.09, 0.09];
// The dog that starts home, beside the low corner, holds the cover where it then rests, so the cover is built
// there. In the linear fit the rest plane is GAP - a x - b z over the springs at (±S_Q, ±S_Q), and the dogged lip is
// held CLEAR above its seat at (±L_Q, ±L_Q); with four equal springs the cover takes the plane through that point
// nearest the rest plane.
const L_Q = HALF + (U_P + R * trig.sin(PHI_H * D2R)) * Math.SQRT1_2;
const doggedPlane = (a: number, b: number, hx: number, hz: number): { gap: number; a: number; b: number } => {
  const drop = (CLEAR - (GAP - a * L_Q * hx - b * L_Q * hz)) / (1 + (2 * L_Q * L_Q) / (S_Q * S_Q));
  return { gap: GAP + drop, a: a - (L_Q * hx * drop) / (S_Q * S_Q), b: b - (L_Q * hz * drop) / (S_Q * S_Q) };
};
// The turn of a plane falling a per metre along x and b along z.
const planeTurn = (a: number, b: number): Quat => {
  const n: Vec3 = [a, 1, b];
  const l = trig.hypot(...n);
  return quatAxisAngle([n[2], 0, -n[0]], trig.acos(n[1] / l));
};
// Euler angles (degrees, intrinsic XYZ) of a turn.
const euler = ([x, y, z, w]: Quat): Vec3 => {
  const m11 = 1 - 2 * (y * y + z * z), m12 = 2 * (x * y - z * w), m13 = 2 * (x * z + y * w);
  const m23 = 2 * (y * z - x * w), m33 = 1 - 2 * (x * x + y * y);
  return [trig.atan2(-m23, m33) / D2R, trig.asin(Math.max(-1, Math.min(1, m13))) / D2R, trig.atan2(-m12, m11) / D2R];
};
// The lip's profile (u, y about the cover's mid-plane): the nose, the wedge rising inward, the flat.
const LIP: [number, number][] = [[U_F, -T / 2], [U_N, -T / 2], [U_N, T / 2], [U_K, T / 2 + WEDGE], [U_F, T / 2 + WEDGE]];
const IRON = '#5b6870';
const LUG = 0.06; // the lug's underside, rising back from the toe
const LUG_RAKE = 52; // degrees, where it crosses the nose: still rising back from the toe when home
const POST_W = 0.095; // the dog's post stands beside its swing, this far off the diagonal

// The corners, front (towards the player) first.
const CORNERS: { name: string; sx: number; sz: number }[] = [
  { name: 'front left dog', sx: -1, sz: 1 },
  { name: 'front right dog', sx: 1, sz: 1 },
  { name: 'back right dog', sx: 1, sz: -1 },
  { name: 'back left dog', sx: -1, sz: -1 },
];
const dogAt = (sx: number, sz: number): string => CORNERS.find((corner) => corner.sx === sx && corner.sz === sz)!.name;
// The variants: the corner the cover sits lowest at when left alone (the end of the side the weight is towards), and
// the corner beside it, at the other end of that side, whose dog starts home.
type Corner = [number, number];
type Variant = { low: Corner; home: Corner };
const VARIANTS: Variant[] = [
  { low: [1, 1], home: [-1, 1] }, // by the front, towards the right: the front left dog home
  { low: [-1, 1], home: [-1, -1] }, // by the left side, towards the front: the back left dog home
  { low: [-1, -1], home: [1, -1] }, // by the back, towards the left: the back right dog home
];
// The low corner's other neighbour, which goes home second.
const nextTo = ({ low: [lx, lz], home: [hx] }: Variant): Corner => (lx === hx ? [-lx, lz] : [lx, -lz]);
// How far the weight drops the springs along x and z, left alone (see TILT_ACROSS).
const tilts = ({ low: [lx, lz], home: [hx] }: Variant): [number, number] =>
  lx === hx ? [TILT_ACROSS * lx, TILT_ALONG * lz] : [TILT_ALONG * lx, TILT_ACROSS * lz];

export default defineRoom({
  id: 'dog-the-hatch',
  number: 115,
  title: 'Hatch on springs',
  group: 'Locks and linkages',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Press the hatch cover flat onto its frame with the four corner clamps, each swung all the way down.',
  notes: 'The steel cover rests on a coil spring under each corner, with an iron weight bolted on by one side. A dog swings up, over and home: going home, its lug comes in over the nose of the corner lip, rides down the wedge and presses that corner down. It cannot get over a lip standing too high.',
  palette: 'harbour',
  size: [7, 3, 7],
  spawn: { at: [1.2, 2.3], look: [0, 0.45, 0] },
  variants: VARIANTS,
  // The dog home at the start off, the low corner home, then its other neighbour, then the last two.
  solution: (variant) => [
    { click: dogAt(...variant.home), times: -1 },
    { click: dogAt(...variant.low), times: 2 },
    { click: dogAt(...nextTo(variant)), times: 2 },
    { click: dogAt(...variant.home), times: 1 },
    { click: dogAt(-variant.low[0], -variant.low[1]), times: 2 },
  ],
  build(r, variant) {
    const [hx, hz] = variant.home;
    const [tx, tz] = tilts(variant);
    // A point on a corner's diagonal: u outward from the cover's corner, w across, at height y.
    const at = (sx: number, sz: number, u: number, y: number, w = 0): Vec3 => {
      const s = Math.SQRT1_2;
      return [HALF * sx + u * sx * s - w * sz * s, y, HALF * sz + u * sz * s + w * sx * s];
    };
    const yaw = (sx: number, sz: number) => trig.atan2(-sz, sx) / D2R;
    const rel = (p: Vec3, o: Vec3): Vec3 => [p[0] - o[0], p[1] - o[1], p[2] - o[2]];

    // The coaming, its dark well, and a bracket at each corner for the spring.
    const coaming: PartDef[] = [];
    for (const s of [-1, 1]) {
      coaming.push(part.box([WALL, SEAT, 2 * COAM], { at: [s * (COAM - WALL / 2), SEAT / 2, 0] }));
      coaming.push(part.box([2 * COAM - 2 * WALL, SEAT, WALL], { at: [0, SEAT / 2, s * (COAM - WALL / 2)] }));
    }
    coaming.push(part.box([2 * (COAM - WALL), 0.01, 2 * (COAM - WALL)], { at: [0, SEAT - 0.12, 0], color: '#33414a', visualOnly: true }));
    const guideAt = HALF - NOTCH + END_GAP + POST / 2;
    for (const a of [-1, 1]) {
      coaming.push(part.box([POST, GUIDE_TOP, POST], { at: [a * guideAt, GUIDE_TOP / 2, 0], color: IRON }));
      coaming.push(part.box([POST, GUIDE_TOP, POST], { at: [0, GUIDE_TOP / 2, a * guideAt], color: IRON }));
    }
    for (const { sx, sz } of CORNERS) {
      const u0 = -0.07, u1 = U_S + 0.07;
      coaming.push(part.box([u1 - u0, 0.03, 0.09], { at: at(sx, sz, (u0 + u1) / 2, BRACKET - 0.015), rot: [0, yaw(sx, sz), 0] }));
      coaming.push(part.cylinder(0.045, 0.02, { at: at(sx, sz, U_S, BRACKET + 0.01), color: '#7d8a92', visualOnly: true }));
    }
    r.body({ name: 'coaming', at: [0, 0, 0], fixed: true, friction: 0, parts: coaming });

    // The cover: a plate notched in the middle of each side (a middle square, strips along the x sides out to
    // the corners, strips along the z sides between them), and a lip on an ear at each corner.
    const o: Vec3 = [0, COVER_Y, 0];
    const inner = HALF - NOTCH, nw = POST / 2 + SIDE_GAP;
    const cover: PartDef[] = [part.box([2 * inner, T, 2 * inner])];
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        cover.push(part.box([NOTCH, T, HALF - nw], { at: [a * (HALF - NOTCH / 2), 0, (b * (HALF + nw)) / 2] }));
        cover.push(part.box([inner - nw, T, NOTCH], { at: [(b * (inner + nw)) / 2, 0, a * (HALF - NOTCH / 2)] }));
      }
    }
    for (const { sx, sz } of CORNERS) {
      const rot: Vec3 = [0, yaw(sx, sz), 0];
      // The ear runs out to the lip's flat end and stops there, so the two meet face to face.
      cover.push(part.box([U_F - EAR_IN, T, EAR_W], { at: rel(at(sx, sz, (U_F + EAR_IN) / 2, COVER_Y), o), rot }));
      // The lip in one piece, so nothing along the lug's path has a seam: the nose, the wedge, the flat.
      const pts = LIP.flatMap(([u, y]) => [-1, 1].map((w): Vec3 => [u - (U_F + U_N) / 2, y, (w * EAR_W) / 2]));
      const lipAt = rel(at(sx, sz, (U_F + U_N) / 2, COVER_Y), o);
      cover.push(part.hull(pts, { at: lipAt, rot, color: 5 }));
    }
    // The cover is laid out level, and built dogged at the home dog's corner: `dogged` moves a point laid out on the
    // level cover to where it starts. The iron weight is welded on, its long side along the side it is by.
    const plane = doggedPlane(tx / S_Q, tz / S_Q, hx, hz);
    const turn = planeTurn(plane.a, plane.b);
    const o2: Vec3 = [0, SEAT + plane.gap + T / 2, 0];
    const dogged = (p: Vec3): Vec3 => add(o2, rotate(turn, sub(p, o)));
    const lid = r.body({ name: 'cover', at: o2, rot: euler(turn), mass: MASS, friction: 0, restitution: 0, color: '#6b7a85', linearDamping: 0.5, angularDamping: 1, parts: cover });
    const offsetPerTilt = (4 * K * S_Q) / (WEIGHT * G); // the weight's offset from the middle, per metre of tilt
    const along = Math.abs(tx) < Math.abs(tz) ? 0 : 90; // its long side along the side it is by
    const weight = r.body({
      at: dogged([offsetPerTilt * tx, COVER_Y + T / 2 + WEIGHT_SIZE[1] / 2, offsetPerTilt * tz]),
      rot: euler(quatMul(turn, quatFromEuler([0, along, 0]))),
      mass: WEIGHT, friction: 0, color: '#33393e', parts: [part.box(WEIGHT_SIZE)],
    });
    r.weld(lid, weight);
    for (const { sx, sz } of CORNERS) {
      const top = dogged(at(sx, sz, U_S, SEAT + GAP));
      r.spring(r.room, lid, { anchorA: at(sx, sz, U_S, BRACKET), anchorB: top, rest: SEAT + GAP - BRACKET + ((MASS + WEIGHT) * G) / 4 / K, stiffness: K, damping: 50 });
    }

    // The dogs. Each hangs from a pin on its post, built up (swung out), or home if it starts there; its parts are
    // laid out as they stand with the toe straight below the pin. The lug is shaped so that where it crosses the
    // nose its front face is upright and its underside rises back from the toe: a nose too high meets that face
    // square and holds the dog off, and anything lower passes under the toe.
    const c = trig.cos(PHI_C * D2R), s = trig.sin(PHI_C * D2R);
    const home = (x: number, y: number): [number, number] => [x * c + y * s, -x * s + y * c];
    const toe: [number, number] = [R * s, -R * c];
    const back = LUG * trig.tan(LUG_RAKE * D2R);
    const lug2 = [toe, [toe[0], toe[1] + back + 0.01], [toe[0] + LUG, toe[1] + back]].map(([x, y]) => home(x, y));
    const lugPts: Vec3[] = lug2.flatMap(([x, y]) => [[x, y, -0.03], [x, y, 0.03]] as Vec3[]);
    // The arm runs from the pin's boss down to the top of the lug; the grip sits on its outer edge.
    const arm2: [number, number][] = [[-0.022, -0.022], [-0.022, 0.022], [0.022, 0.022], [0.022, -0.022], ...lug2.slice(1).map(([x, y]): [number, number] => [x, y + 0.01])];
    const armPts: Vec3[] = arm2.flatMap(([x, y]) => [[x, y, -0.02], [x, y, 0.02]] as Vec3[]);
    const [ex, ey] = [arm2[5][0] - 0.022, arm2[5][1] + 0.022]; // along the outer edge, boss to the lug's back
    const el = trig.hypot(ex, ey);
    const grip: Vec3 = [0.022 + ex / 2 - (0.003 * ey) / el, -0.022 + ey / 2 + (0.003 * ex) / el, 0];
    const gripNormal: Vec3 = [-ey / el, ex / el, 0];
    const checks: Check[] = [];
    for (const { name, sx, sz } of CORNERS) {
      const startsHome = sx === hx && sz === hz;
      const y0 = yaw(sx, sz);
      const postH = Y_P + 0.045;
      const post = r.body({
        at: at(sx, sz, U_P, 0), rot: [0, y0, 0], fixed: true,
        parts: [
          part.box([0.05, postH, 0.05], { at: [0, postH / 2, POST_W], color: IRON }),
          part.box([0.13, 0.02, 0.13], { at: [0, 0.01, POST_W], color: IRON }),
          part.cylinder(0.013, POST_W, { at: [0, Y_P, POST_W / 2], rot: [90, 0, 0], color: '#5d6970', visualOnly: true }),
        ],
      });
      const pivot = at(sx, sz, U_P, Y_P);
      const dog = r.body({
        name, at: pivot, rot: [0, y0, startsHome ? PHI_H : PHI_U], mass: 6, role: 'worked', friction: 0, restitution: 0,
        parts: [part.cylinder(0.034, 0.06, { rot: [90, 0, 0] }), part.hull(armPts), part.hull(lugPts)],
      });
      // Turning about the diagonal's cross direction, reversed, so a left click swings the dog in and down. The
      // stops are up, over and home, counted from where the dog is built.
      const axis: Vec3 = [sz * Math.SQRT1_2, 0, -sx * Math.SQRT1_2];
      const built = startsHome ? PHI_U - PHI_H : 0;
      r.hinge(post, dog, {
        at: pivot, axis, stops: [0, PHI_U - PHI_O, PHI_U - PHI_H].map((a) => (a - built) * D2R), start: startsHome ? 2 : 0,
        stiffness: 3000, damping: 1000, maxForce: 20,
        handle: { name, at: grip, normal: gripNormal, look: 'grip' },
      });
      checks.push(r.outline(dog, { at: pivot, rot: [0, y0, PHI_H], angle: 8 }));
    }
    r.goal(r.outline(lid, { at: [0, SEAT + CLEAR + T / 2, 0], horizontal: 0.04, vertical: 0.02, angle: 2 }), ...checks);
  },
});
