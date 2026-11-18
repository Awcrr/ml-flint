//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Which way round a carried piece is: tilting and rolling it about its own edges nearest a level axis and the line of
// sight as well as turning it about the vertical, and seats that take a piece only the way round it would fit (any of
// the ways its solid looks the same), only one way round, any way round, or in whatever turn it was carried.

import {
  IDENTITY, cross, deg, dot, length, normalize, quatAngle, quatAxisAngle, quatConj, quatFromEuler, quatMul, rotate, scale,
  sub, type Quat, type Vec3,
} from './math.ts';
import { trig } from './exact-math.ts';
import { solidOf } from './gearing.ts';
import type { BodyDef, SeatDef, SeatOrient } from './types.ts';

/** The step a player turns and tilts a carried piece by, and how finely the axis it tilts about follows the sight. */
const STEP = Math.PI / 12;
/** The most turns a seat's symmetry may come to (a round peg in 5 degree steps); more, and they never close up. */
const MOST_TURNS = 72;

/**
 * The 24 square turns, as a body's rot: every way a piece can be turned square to the room, each once, as the first of
 * x, then y, then z (each 0, 90, 180 or 270 degrees) that gives it.
 */
export const SQUARE_TURNS: readonly Vec3[] = (() => {
  const turns: { euler: Vec3; quat: Quat }[] = [];
  for (const x of [0, 90, 180, 270]) for (const y of [0, 90, 180, 270]) for (const z of [0, 90, 180, 270]) {
    const quat = quatFromEuler([x, y, z]);
    if (!turns.some((turn) => quatAngle(turn.quat, quat) < 1e-6)) turns.push({ euler: [x, y, z], quat });
  }
  return turns.map((turn) => turn.euler);
})();

/**
 * The level axis a carried piece tilts forward about (its top away from the player, a positive turn): square to the
 * line of sight of a player facing `yaw`, to the nearest 15 degrees round. So a piece turned and tilted in 15 degree
 * steps comes to the same turns wherever the player stands, among them every turn a room gives in such steps.
 */
export function tiltAxis(yaw: number): Vec3 {
  const a = Math.round(yaw / STEP) * STEP;
  // Exactly along the room's walls when it is: a recording keeps the axis, and reads better with 0 and 1 in it.
  const clean = (v: number) => Math.round(v * 1e12) / 1e12 + 0;
  return [clean(-trig.cos(a)), 0, clean(trig.sin(a))];
}

/**
 * The axis a carried piece rolls left about (its top to the player's left, a positive turn): the level line of sight
 * of a player facing `yaw`, pointing back at them, to the nearest 15 degrees round, as the tilt axis is.
 */
export function rollAxis(yaw: number): Vec3 {
  const a = Math.round(yaw / STEP) * STEP;
  const clean = (v: number) => Math.round(v * 1e12) / 1e12 + 0;
  return [clean(trig.sin(a)), 0, clean(trig.cos(a))];
}

/**
 * The one of a piece's own axes, it turned `rotation`, nearest `axis` (world coordinates), pointing the same way: what
 * a player tilts or rolls a carried piece about, `axis` being the tilt or roll axis. About the view's own axis, a piece
 * square to the room would come off square at a quarter tilt unless the player faced within 7.5 degrees of a wall (21
 * degrees off at 8, past the 20 a plain seat takes it within). About its own edge, a quarter tilt, roll or turn leaves
 * a piece as far off square as it was, from wherever the player stands.
 */
export function ownAxisNearest({ rotation, axis }: { rotation: Quat; axis: Vec3 }): Vec3 {
  const clean = (v: number) => Math.round(v * 1e12) / 1e12 + 0;
  let nearest = axis, most = -Infinity;
  for (const own of [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]) {
    const turned = rotate(rotation, own), along = dot(turned, axis);
    if (Math.abs(along) > most + 1e-9) { most = Math.abs(along); nearest = scale(turned, along < 0 ? -1 : 1); }
  }
  return nearest.map(clean) as Vec3;
}

/**
 * The quarter turn, in a piece's own frame, that takes its own Y to the axis of its box nearest the vertical when it
 * is turned `rot`: the identity unless it is tipped onto another face. Its box so turned has the face that is down as
 * its underside.
 */
export function upright(rot: Quat): Quat {
  const faces: [Vec3, Quat][] = [
    [[0, 1, 0], IDENTITY], [[0, -1, 0], quatFromEuler([180, 0, 0])],
    [[1, 0, 0], quatFromEuler([0, 0, -90])], [[-1, 0, 0], quatFromEuler([0, 0, 90])],
    [[0, 0, 1], quatFromEuler([90, 0, 0])], [[0, 0, -1], quatFromEuler([-90, 0, 0])],
  ];
  let [best] = faces, most = rotate(rot, best[0])[1];
  for (const f of faces.slice(1)) {
    const up = rotate(rot, f[0])[1];
    if (up > most + 1e-9) { best = f; most = up; }
  }
  return best[1];
}

/**
 * Every turn of a seat's symmetry: the identity, the turns it names (each brings the piece onto itself, in its own
 * frame) and all their combinations. Null if they never close up: a turn that is not a whole fraction of a turn.
 */
export function symmetryTurns(symmetry: Vec3[]): Quat[] | null {
  const named = symmetry.map((e) => quatFromEuler(e));
  const out: Quat[] = [IDENTITY];
  for (let i = 0; i < out.length; i++) {
    for (const g of named) {
      const q = quatMul(out[i], g);
      if (out.some((p) => quatAngle(p, q) < 1e-4)) continue;
      if (out.length >= MOST_TURNS) return null;
      out.push(q);
    }
  }
  return out;
}

/** Each seat's symmetry turns, worked out once. */
const groups = new WeakMap<object, Quat[]>();
const turnsOf = (o: { symmetry: Vec3[] }): Quat[] => {
  let g = groups.get(o);
  if (!g) groups.set(o, (g = symmetryTurns(o.symmetry) ?? [IDENTITY]));
  return g;
};

/**
 * The turns that leave a piece's solid looking as it did, about its middle. `turns`, in its own frame, each bring every
 * solid part onto a part just like it, the identity among them: a box's half turns, a square bar's quarter turns about
 * its length, an L block's none but the identity. `axis`, in its own frame, is a line through its middle it may be
 * turned about by any angle (a peg, a wheel, a bevel gear, balls in a row), or 'any' for a ball, which looks the same
 * however it is turned. Only the solid counts: a gear's teeth or a mark painted on a face are seen, not felt.
 */
export interface Symmetry { turns: Quat[]; axis?: Vec3 | 'any' }

/** A solid part where it is in its body: what it is and how big, its middle, how it is turned, its line if round. */
interface Solid { key: string; kind: string; size: number[]; middle: Vec3; rot: Quat; line?: Vec3; corners?: Vec3[]; grid?: Set<string> }

/** A millimetre: parts this near are in the same place. */
const NEAR = 1e-3;
const AXES: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const parallel = (a: Vec3, b: Vec3): boolean => Math.abs(dot(a, b)) > 1 - 1e-6;
/** The angle between two directions, either way along each counted apart. */
const apart = (a: Vec3, b: Vec3): number => trig.acos(Math.max(-1, Math.min(1, dot(normalize(a), normalize(b)))));
/** The 24 turns of a cube onto itself. */
const CUBE = symmetryTurns([[90, 0, 0], [0, 90, 0]])!;

function solidsOf(def: BodyDef): Solid[] {
  return def.parts.filter((p) => !p.visualOnly).map((p) => {
    const rot = quatFromEuler(p.rot);
    const mm = (v: number) => Math.round(v * 1000);
    const round = { middle: p.at, rot, line: rotate(rot, [0, 1, 0]) };
    const s = p.shape;
    switch (s.kind) {
      case 'box': case 'rack': return { key: `box ${[...s.size].map(mm).sort((a, b) => a - b)}`, kind: 'box', size: s.size, middle: p.at, rot };
      case 'ball': return { key: `ball ${mm(s.radius)}`, kind: 'ball', size: [s.radius], middle: p.at, rot };
      case 'cylinder': case 'gear': return { key: `cylinder ${mm(s.radius)} ${mm(s.height)}`, kind: 'cylinder', size: [], ...round };
      case 'worm': return { key: `cylinder ${mm(s.radius)} ${mm(s.length)}`, kind: 'cylinder', size: [], ...round };
      case 'wedge': return { key: `wedge ${s.size.map(mm)}`, kind: 'wedge', size: s.size, middle: p.at, rot };
      default: {
        // A hull, or a bevel gear as the hull the engine makes of it: a cone, round for this as it is drawn.
        const solid = solidOf(s);
        const points = solid.kind === 'hull' ? solid.points : [];
        const corners = points.map((v) => [0, 1, 2].map((i) => p.at[i] + rotate(rot, v)[i]) as Vec3);
        const middle = [0, 1, 2].map((i) => corners.reduce((t, c) => t + c[i], 0) / Math.max(1, corners.length)) as Vec3;
        const grid = new Set(corners.map(cell));
        return { key: `hull ${corners.length}`, kind: 'hull', size: [], middle, rot, corners, grid, ...(s.kind === 'bevel' && { line: round.line }) };
      }
    }
  });
}

/** The millimetre a point is in. */
const cell = (v: Vec3): string => v.map((x) => Math.round(x / NEAR)).join(' ');

/** A point lies within about a millimetre of one of a hull's corners: in its cell or the next one along any axis. */
function cornerAt(grid: Set<string>, v: Vec3): boolean {
  const [x, y, z] = v.map((t) => Math.round(t / NEAR));
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if (grid.has(`${x + i} ${y + j} ${z + k}`)) return true;
  return false;
}

/** Part `a`, turned by `turn` about `c`, lies where part `b` does and looks as it does. */
function onto(a: Solid, b: Solid, turn: Quat, c: Vec3): boolean {
  if (a.key !== b.key) return false;
  const moved = (v: Vec3) => [0, 1, 2].map((i) => c[i] + rotate(turn, sub(v, c))[i]) as Vec3;
  if (length(sub(moved(a.middle), b.middle)) > NEAR) return false;
  switch (a.kind) {
    case 'ball': return true;
    case 'cylinder': return parallel(rotate(turn, a.line!), b.line!);
    case 'box': return AXES.every((e, i) => {
      const along = rotate(turn, rotate(a.rot, e));
      return AXES.some((f, j) => Math.abs(a.size[i] - b.size[j]) <= NEAR && parallel(along, rotate(b.rot, f)));
    });
    case 'wedge': return quatAngle(quatMul(turn, a.rot), b.rot) < 1e-4;
    default: return a.corners!.every((v) => cornerAt(b.grid!, moved(v)));
  }
}

/** The turns that leave a piece's solid looking as it did (see Symmetry). */
export function shapeSymmetry(def: BodyDef): Symmetry {
  const solids = solidsOf(def);
  if (!solids.length) return { turns: [IDENTITY], axis: 'any' };
  const c = [0, 1, 2].map((i) => solids.reduce((t, x) => t + x.middle[i], 0) / solids.length) as Vec3;
  // The turns of a cube, square to the body or to any of its parts.
  const tries: Quat[] = [];
  for (const frame of [IDENTITY, ...solids.map((x) => x.rot)]) {
    for (const g of CUBE) {
      const q = quatMul(quatMul(frame, g), quatConj(frame));
      if (!tries.some((t) => quatAngle(t, q) < 1e-6)) tries.push(q);
    }
  }
  const fits = (q: Quat) => solids.every((a) => solids.some((b) => onto(a, b, q, c)));
  const wheels = wheelTurns(solids, c).filter((w) => fits(w.turn));
  // A wheel of 24 or more alike, 15 degrees apart or less, is round about its line: a cone of many facets.
  const fine = wheels.find((w) => w.k >= 24);
  const turns = closed([...tries.filter(fits), ...wheels.filter((w) => w !== fine).map((w) => w.turn)]);
  if (fine) return { turns, axis: fine.line };
  // Round about one line through its middle: balls on it, and round parts along it.
  const lines = solids.filter((x) => x.kind !== 'ball').map((x) => x.line);
  if (lines.some((l) => !l)) return { turns };
  const off = solids.map((x) => sub(x.middle, c)).filter((v) => length(v) > NEAR);
  const line = (lines[0] ?? off[0]) as Vec3 | undefined;
  if (!line) return { turns, axis: 'any' };
  const round = lines.every((l) => parallel(l!, line)) && off.every((v) => length(cross(v, normalize(line))) <= NEAR);
  return round ? { turns, axis: normalize(line) } : { turns };
}

/**
 * The turns that might bring a piece built round a line onto itself a step at a time, not square: a gear's teeth, a
 * cone's facets, spokes. For each line through its middle along an axis of the body or of a part, the most parts of a
 * kind, or corners of a hull on the line, that lie alike round it, at one height and distance, by whose number every
 * such count divides: a turn of that fraction of a turn.
 */
function wheelTurns(solids: Solid[], c: Vec3): { line: Vec3; k: number; turn: Quat }[] {
  const out: { line: Vec3; k: number; turn: Quat }[] = [];
  const lines: Vec3[] = [];
  for (const q of [IDENTITY, ...solids.map((x) => x.rot)]) {
    for (const e of AXES) {
      const a = rotate(q, e);
      if (!lines.some((l) => parallel(l, a))) lines.push(a);
    }
  }
  for (const a of lines) {
    const rings = new Map<string, number>();
    const count = (key: string, v: Vec3) => {
      const d = sub(v, c), r = length(cross(d, a));
      const ring = `${key} ${Math.round(dot(d, a) * 1000)} ${Math.round(r * 1000)}`;
      if (r > NEAR) rings.set(ring, (rings.get(ring) ?? 0) + 1);
    };
    solids.forEach((x, i) => {
      count(x.key, x.middle);
      // A hull's own corners, where it is round about the line itself: a cone.
      if (length(cross(sub(x.middle, c), a)) <= NEAR) for (const v of x.corners ?? []) count(`corners ${i}`, v);
    });
    if (!rings.size) continue;
    const counts = [...rings.values()];
    let k = Math.min(...counts);
    while (k >= 3 && !counts.every((n) => n % k === 0)) k--;
    if (k >= 3) out.push({ line: a, k, turn: quatAxisAngle(a, (2 * Math.PI) / k) });
  }
  return out;
}

/** Every combination of some turns, the identity among them (as many as 288: a cube's 24 by a wheel of 12 teeth). */
function closed(turns: Quat[]): Quat[] {
  const out: Quat[] = [IDENTITY];
  for (let i = 0; i < out.length && out.length < 288; i++) {
    for (const g of turns) {
      const q = quatMul(out[i], g);
      if (!out.some((p) => quatAngle(p, q) < 1e-4)) out.push(q);
    }
  }
  return out;
}

/**
 * How far (radians) a piece turned `carried` is from looking as it would turned `seat`, up to the turns its solid
 * looks the same by (see Symmetry), and any turn about `spin` (world coordinates), where the seat lets it turn freely:
 * an axle, a round hole.
 */
export function turnedOff(carried: Quat, seat: Quat, piece: Symmetry, spin?: Vec3): number {
  if (piece.axis === 'any') return 0;
  const { axis, turns } = piece;
  if (axis) {
    // Round about its axis: only where the axis points counts, so far as the seat's spin does not take it round.
    const along = rotate(carried, axis);
    const ways = spin && !parallel(rotate(seat, axis), spin) ? Array.from({ length: 72 }, (_, k) => quatAxisAngle(spin, deg(5 * k))) : [IDENTITY];
    return Math.min(...ways.flatMap((w) => turns.map((g) => apart(along, rotate(quatMul(quatMul(w, seat), g), axis)))));
  }
  // Free about the seat's spin: the line the piece holds along it must come back along it.
  if (spin) return Math.min(...turns.map((g) => apart(spin, rotate(quatMul(seat, g), rotate(quatConj(carried), spin)))));
  return Math.min(...turns.map((g) => quatAngle(carried, quatMul(seat, g))));
}

/**
 * The turn the carried piece (turned `carried`) would sit in, in a seat turned `seat`, or null if it is the wrong way
 * round for it. A seat that goes by the piece's shape (the plain seat) takes it within its tolerance of looking as it
 * would there, its solid's symmetry (`piece`) and the seat's spin (world coordinates) allowing, and sets it at the
 * seat's turn. One that names its symmetry sets it at the seat's turn as that symmetry makes it nearest the carried
 * turn, if within the tolerance. One that keeps the turn sets it as carried, and one for any way round, at its own.
 */
export function seatTurn(def: SeatDef, seat: Quat, carried: Quat, piece: Symmetry, spin?: Vec3): Quat | null {
  const o = def.orient;
  if (o === 'any') return seat;
  if (o === 'keep') return carried;
  if ('shape' in o) return turnedOff(carried, seat, piece, spin) <= deg(o.tolerance) ? seat : null;
  let best: Quat | null = null, within = deg(o.tolerance);
  for (const s of turnsOf(o)) {
    // The piece turned by s in its own frame looks as it did, so sitting at seat * s^-1 it looks as it would at seat.
    const q = quatMul(seat, quatConj(s));
    const a = quatAngle(q, carried);
    if (a <= within) { best = q; within = a; }
  }
  return best;
}

/**
 * How near (radians) turns, tilts and rolls in 15 degree steps bring a piece taken turned `from` to sitting as a seat
 * turned `seat` would take it (see seatTurn), its solid's symmetry `piece` and the seat's spin (world coordinates)
 * allowing.
 */
export function seatLineUp(from: Quat, seat: Quat, orient: Exclude<SeatOrient, 'keep' | 'any'>, piece: Symmetry, spin?: Vec3): number {
  if (!('shape' in orient)) {
    const targets = turnsOf(orient).map((s) => quatMul(seat, quatConj(s)));
    return lineUp(from, targets, (q) => Math.min(...targets.map((t) => quatAngle(q, t))));
  }
  // Every way it looks the same, the round ways in steps of 15 degrees.
  const steps = (axis: Vec3 | undefined) => axis ? Array.from({ length: 24 }, (_, k) => quatAxisAngle(axis, k * STEP)) : [IDENTITY];
  const targets = steps(spin).flatMap((w) => piece.turns.flatMap((g) => steps(piece.axis === 'any' ? undefined : piece.axis)
    .map((r) => quatMul(quatMul(quatMul(w, seat), g), r))));
  return lineUp(from, targets, (q) => turnedOff(q, seat, piece, spin));
}

/** The one turn taking a piece turned `from` to `to`: its axis (world coordinates) and angle. */
export function turnBetween(from: Quat, to: Quat): { axis: Vec3; radians: number } {
  let d = quatMul(to, quatConj(from));
  if (d[3] < 0) d = [-d[0], -d[1], -d[2], -d[3]];
  const s = trig.hypot(d[0], d[1], d[2]);
  if (s < 1e-12) return { axis: [0, 1, 0], radians: 0 };
  return { axis: [d[0] / s, d[1] / s, d[2] / s], radians: 2 * trig.atan2(s, d[3]) };
}

/** A piece that turns only about one axis (see BodyDef.turnsOnly): about what, how far a step, and from what turn. */
type TurnsOnly = NonNullable<BodyDef['turnsOnly']>;

/**
 * How far a piece turned `rotation` stands turned about `axis` (world coordinates) from turned `from`, between minus
 * and plus half a turn: the twist of the turn between, with what it turns otherwise (its swing) left out.
 */
function twistAbout({ rotation, from, axis }: { rotation: Quat; from: Quat; axis: Vec3 }): number {
  const off = quatMul(rotation, quatConj(from)), [ax, ay, az] = normalize(axis);
  const twist = 2 * trig.atan2(off[0] * ax + off[1] * ay + off[2] * az, off[3]);
  return trig.atan2(trig.sin(twist), trig.cos(twist));
}

/** The turn nearest `rotation` that a piece turning only so (see TurnsOnly) may stand at: `from` turned whole steps. */
export function nearestOnlyTurn({ rotation, only }: { rotation: Quat; only: TurnsOnly }): Quat {
  const from = quatFromEuler(only.from), step = deg(only.step);
  const steps = Math.round(twistAbout({ rotation, from, axis: only.about }) / step);
  return quatMul(quatAxisAngle(only.about, steps * step), from);
}

/**
 * A piece turning only so (see TurnsOnly), standing at `now`, turned `radians` about `axis` (world coordinates): to the
 * nearest turn it may stand at after the turn, or a step on from `now` the way the turn went if that is `now` again, so
 * a key, a wheel's notch or a drag that turns any piece a little turns this one a step. A turn about an axis square to
 * its own goes the way its sign says.
 */
export function onlyTurned({ now, radians, axis, only }: { now: Quat; radians: number; axis: Vec3; only: TurnsOnly }): Quat {
  const step = deg(only.step);
  const twist = twistAbout({ rotation: quatMul(quatAxisAngle(axis, radians), now), from: now, axis: only.about });
  let steps = Math.round(twist / step);
  if (steps === 0 && radians !== 0) steps = Math.sign(Math.abs(twist) > 1e-6 ? twist : radians);
  return quatMul(quatAxisAngle(only.about, steps * step), now);
}

/**
 * How near (by `off`, radians) a few turns and tilts in 15 degree steps bring a piece taken turned `from` to sitting
 * well, trying for each of `targets`, the turns it would sit well in. Each try writes the turn between as three steps
 * about the room's axes, each rounded to 15 degrees: about X, Y and Z (as a body's `rot`), or about Y, X and Y again (a
 * turn, a tilt and a turn).
 */
function lineUp(from: Quat, targets: Quat[], off: (q: Quat) => number): number {
  const about = (axis: Vec3, a: number) => quatAxisAngle(axis, Math.round(a / STEP) * STEP);
  const X: Vec3 = [1, 0, 0], Y: Vec3 = [0, 1, 0], Z: Vec3 = [0, 0, 1];
  let best = Infinity;
  for (const to of targets) {
    const q = quatMul(to, quatConj(from));
    const [x, y, z, w] = q;
    const m11 = 1 - 2 * (y * y + z * z), m12 = 2 * (x * y - z * w), m13 = 2 * (x * z + y * w);
    const m21 = 2 * (x * y + z * w), m22 = 1 - 2 * (x * x + z * z), m23 = 2 * (y * z - x * w);
    const m32 = 2 * (y * z + x * w), m33 = 1 - 2 * (x * x + y * y);
    // X, then Y, then Z, in a body's frame (as quatFromEuler takes them).
    const b = trig.asin(Math.max(-1, Math.min(1, m13)));
    const [a, c] = Math.abs(m13) < 0.9999999 ? [trig.atan2(-m23, m33), trig.atan2(-m12, m11)] : [trig.atan2(m32, m22), 0];
    const xyz = quatMul(quatMul(about(X, a), about(Y, b)), about(Z, c));
    // Y, X, Y.
    const t = trig.acos(Math.max(-1, Math.min(1, m22)));
    const [u, v] = trig.sin(t) > 1e-7 ? [trig.atan2(m12, m32), trig.atan2(m21, -m23)] : [trig.atan2(m22 > 0 ? m13 : -m13, m11), 0];
    const yxy = quatMul(quatMul(about(Y, u), about(X, t)), about(Y, v));
    best = Math.min(best, off(quatMul(xyz, from)), off(quatMul(yxy, from)));
  }
  return best;
}
