//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gears between shafts that are not parallel: bevel gears, a worm and its wheel, a rack and pinion, and the universal
// joint. Each finds its partner by where it sits, as spur gears do, and adds edges to the spreading of drive in
// Sim.updateFollows, so one train can mix them with spur gears: crank, spur pair, bevel pair, worm, wheel, drum.

import { add, cross, dot, length, normalize, quatFromEuler, quatMul, rotate, scale, sub, type Quat, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import type { CardanDef, JointDef, RoomDesc, Shape } from './types.ts';

/** How far off two parts may sit and still mesh: a share of the span between their centres, as for spur gears. */
const NEAR = 0.06;
/** How far off its partner's middle plane a part may sit and still mesh (metres), as for spur gears. */
const ALONG = 0.04;
/** How far off square, or off parallel, two axes may be: the cosine of the angle between them. */
const SQUARE = 0.05;
const PARALLEL = 0.99;
/** How far two bevel gears' cone angles added may miss the angle between their axes (degrees). */
const CONE_SLACK = 3;
/** The widest angle a universal joint's shafts may meet at, in degrees from straight. */
export const CARDAN_MAX = 60;

export type GearingShape = Extract<Shape, { kind: 'bevel' | 'worm' | 'rack' }>;
type Plain = Exclude<Shape, GearingShape>;
type Toothy = Extract<Shape, { kind: 'gear' | 'bevel' | 'worm' | 'rack' }>;

export const isGearing = (s: Shape): s is GearingShape => s.kind === 'bevel' || s.kind === 'worm' || s.kind === 'rack';
const toothy = (s: Shape): s is Toothy => s.kind === 'gear' || isGearing(s);
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** How far a bevel gear's apex stands in front of its back face, on its axis. */
export const apexDistance = (s: { radius: number; cone: number }): number => s.radius / trig.tan(rad(s.cone));

/** A bevel gear's pitch radius at its front face: none, once it reaches its apex. */
export const frontRadius = (s: { radius: number; height: number; cone: number }): number =>
  Math.max(0, s.radius - s.height * trig.tan(rad(s.cone)));

/** The tooth spacing round a part's pitch circle (at a bevel gear's back), or along a worm or rack. */
const toothSize = (s: Toothy): number => (s.kind === 'gear' || s.kind === 'bevel' ? (2 * Math.PI * s.radius) / s.teeth : s.pitch);

/**
 * The solid the engine makes of a part: a bevel gear's pitch cone (a frustum, its points 15 degrees apart round),
 * a worm's pitch cylinder, a rack's bar up to its pitch line; any other part as it is.
 */
export function solidOf(s: Shape): Plain {
  switch (s.kind) {
    case 'bevel': {
      const front = frontRadius(s), points: Vec3[] = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * 2 * Math.PI;
        points.push([s.radius * trig.cos(a), -s.height / 2, s.radius * trig.sin(a)], [front * trig.cos(a), s.height / 2, front * trig.sin(a)]);
      }
      return { kind: 'hull', points };
    }
    case 'worm': return { kind: 'cylinder', radius: s.radius, height: s.length };
    case 'rack': return { kind: 'box', size: s.size };
    default: return s;
  }
}

/** A part's volume: a bevel gear's as a frustum. */
export function gearingVolume(s: GearingShape): number {
  switch (s.kind) {
    case 'bevel': { const f = frontRadius(s); return (Math.PI * s.height * (s.radius ** 2 + s.radius * f + f ** 2)) / 3; }
    case 'worm': return Math.PI * s.radius ** 2 * s.length;
    case 'rack': return s.size[0] * s.size[1] * s.size[2];
  }
}

/** An edge of the spreading of drive: `to` follows its driver at `ratio` times the driver's position, plus an offset. */
export interface MeshEdge {
  to: string;
  ratio: number;
  /** Given each step (a universal joint, whose relation is no ratio); otherwise kept from when the mesh was made. */
  offset?: number;
}

/** What the meshing reads of a room: the running room, or the room as it is built (for checkRoom). */
export interface GearingView {
  /** The carried piece, which meshes with nothing. */
  carried: string | null;
  /** The joints there are now, seats' included. */
  joints: JointDef[];
  /** A body's pose now. */
  pose(body: string): { at: Vec3; rot: Quat };
  /** The body whose engine body carries this one: itself, or the body it was welded onto when the room was built. */
  hostOf(body: string): string;
  /** A joint's axis in world coordinates now, as it was given: the way its position counts. */
  axis(joint: string): Vec3;
  position(joint: string): number;
}

/** A universal joint's relation one way: its near shaft's axis, its far shaft's, the near yoke at 0, and the sense. */
interface Hooke { near: Vec3; far: Vec3; yoke: Vec3; sense: number }

/** What a room has of these, worked out once: any toothed parts, and its universal joints both ways. */
interface Plan { parts: boolean; cardans: { def: CardanDef; sense: number; on: Hooke; back: Hooke }[] }
const plans = new WeakMap<RoomDesc, Plan>();
const NONE: readonly [string, MeshEdge][] = [];

function planOf(desc: RoomDesc): Plan {
  let plan = plans.get(desc);
  if (plan) return plan;
  const axis = (id: string) => normalize(desc.joints.find((j) => j.id === id)!.axis);
  plan = {
    parts: desc.bodies.some((b) => b.parts.some((p) => isGearing(p.shape))),
    cardans: desc.cardans.map((def) => {
      const a1 = axis(def.driver), a2 = axis(def.follower);
      const sense = Math.sign(dot(a1, a2)) || 1;
      return { def, sense, on: { near: a1, far: a2, yoke: def.yoke, sense }, back: { near: a2, far: a1, yoke: normalize(cross(a2, def.yoke)), sense } };
    }),
  };
  plans.set(desc, plan);
  return plan;
}

/**
 * Add the meshes of bevel gears, worms and racks, and the room's universal joints, to the spreading of drive: each an
 * edge from the joint that drives to the joint that follows. Meshes go both ways, but a worm only drives its wheel.
 * Returns the edges that hold their follower once drive has spread as far as it goes, though nothing turns their
 * driver: a worm holds its wheel, so a load on the wheel never turns it back, and a universal joint's driver holds
 * its follower. A room with none of these pays nothing: `view` is asked for only when there is something to mesh.
 */
export function meshGearing(desc: RoomDesc, edges: Map<string, MeshEdge[]>, view: () => GearingView): readonly [string, MeshEdge][] {
  const plan = planOf(desc);
  if (!plan.parts && !plan.cardans.length) return NONE;
  const v = view();
  const holds: [string, MeshEdge][] = [];
  const link = (from: string, edge: MeshEdge) => { (edges.get(from) ?? edges.set(from, []).get(from)!).push(edge); return edge; };
  if (plan.parts) {
    for (const m of meshes(toothed(desc, v))) {
      const edge = link(m.a.joint, { to: m.b.joint, ratio: m.ratio });
      if (m.worm) holds.push([m.a.joint, edge]);
      else link(m.b.joint, { to: m.a.joint, ratio: 1 / m.ratio });
    }
  }
  for (const c of plan.cardans) {
    // The relation is no ratio, so each edge gives the offset that puts its follower where the joint turns it now.
    const x = v.position(c.def.driver), y = v.position(c.def.follower);
    holds.push([c.def.driver, link(c.def.driver, { to: c.def.follower, ratio: c.sense, offset: hooke(c.on, x) - c.sense * x })]);
    link(c.def.follower, { to: c.def.driver, ratio: c.sense, offset: hooke(c.back, y) - c.sense * y });
  }
  return holds;
}

/**
 * Where a universal joint turns its far shaft (radians, from where the room built it) when its near shaft stands at
 * `x`. The near yoke turns with its shaft; the cross's other arm is square to it and to the far shaft, and the far
 * yoke lies along that arm. So, counted from the near yoke lying in the plane of the two shafts, tan of the far
 * angle is tan of the near one over the cosine of the angle between the shafts. Counted through whole turns with the
 * near shaft, which the far one is never a quarter turn ahead of or behind.
 */
export function hooke(h: Hooke, x: number): number {
  const u = add(scale(h.yoke, trig.cos(x)), scale(cross(h.near, h.yoke), trig.sin(x)));
  const v0 = cross(h.far, h.yoke), v = cross(h.far, u);
  const off = trig.atan2(dot(v, cross(h.far, v0)), dot(v, v0)) - h.sense * x;
  return h.sense * x + off - 2 * Math.PI * Math.round(off / (2 * Math.PI));
}

/** A universal joint's driver yoke where the room builds it: as given but square to the driver's axis, or else in the plane of the two shafts. */
export function cardanYoke(driverAxis: Vec3, followerAxis: Vec3, given?: Vec3): Vec3 {
  const a = normalize(driverAxis), w = given ?? normalize(followerAxis);
  const u = sub(w, scale(a, dot(w, a)));
  return length(u) > 1e-6 ? normalize(u) : normalize(cross(a, Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
}

// --- finding meshes ---------------------------------------------------------------------------------

/** A toothed part on a body that turns on a hinge (a rack: that slides on a slide), where it is now. */
interface Toothed {
  body: string;
  joint: string;
  /** The joint's axis: a hinge's position counts turning right-handed about it, a slide's moving along it. */
  axis: Vec3;
  shape: Toothy;
  centre: Vec3;
  rot: Quat;
}

/** Every toothed part (spur gears too, which mesh with worms and racks) on a body that turns or slides. */
function toothed(desc: RoomDesc, v: GearingView): Toothed[] {
  const out: Toothed[] = [];
  for (const def of desc.bodies) {
    if (def.id === v.carried) continue;
    let pose: { at: Vec3; rot: Quat } | undefined;
    for (const p of def.parts) {
      const shape = p.shape;
      if (!toothy(shape)) continue;
      const joint = jointOf(v, def.id, shape.kind === 'rack' ? 'slide' : 'hinge');
      if (!joint) continue;
      pose ??= v.pose(def.id);
      out.push({ body: def.id, joint, axis: normalize(v.axis(joint)), shape, centre: add(pose.at, rotate(pose.rot, p.at)), rot: quatMul(pose.rot, quatFromEuler(p.rot)) });
    }
  }
  return out;
}

/** The hinge or slide a body moves on: directly, or welded to a body that does (as spur gears find theirs). */
function jointOf(v: GearingView, body: string, kind: 'hinge' | 'slide'): string | null {
  const host = v.hostOf(body);
  for (const j of v.joints) if (j.kind === kind && v.hostOf(j.b) === host) return j.id;
  for (const j of v.joints) {
    if (j.kind !== 'weld') continue;
    const other = j.b === body ? j.a : j.a === body ? j.b : null;
    if (other) for (const f of v.joints) if (f.kind === kind && f.b === other) return f.id;
  }
  return null;
}

/** Two parts that mesh: `b`'s joint moves `ratio` times as far as `a`'s. A worm (`a`) drives its wheel one way only. */
interface Mesh { a: Toothed; b: Toothed; ratio: number; worm?: boolean }

const yOf = (t: Toothed): Vec3 => rotate(t.rot, [0, 1, 0]);
/** The part turns about its own axis: its hinge's axis lies along it. */
const onAxis = (t: Toothed): boolean => Math.abs(dot(yOf(t), t.axis)) > PARALLEL;

function meshes(ts: Toothed[]): Mesh[] {
  const out: Mesh[] = [];
  for (let i = 0; i < ts.length; i++) {
    for (let k = i + 1; k < ts.length; k++) {
      const a = ts[i], b = ts[k];
      if (a.joint === b.joint) continue;
      const m = bevels(a, b) ?? worm(a, b) ?? worm(b, a) ?? rack(a, b) ?? rack(b, a);
      if (m) out.push(m);
    }
  }
  return out;
}

/** How two bevel gears sit: how far apart their apexes are and their pitch circles from them (shares of that distance), the angle between their axes and their cone angles added (degrees). */
function bevelFit(a: Toothed, b: Toothed): { apart: number; reach: number; angle: number; cones: number } | null {
  const sa = a.shape, sb = b.shape;
  if (sa.kind !== 'bevel' || sb.kind !== 'bevel' || !onAxis(a) || !onAxis(b)) return null;
  const ya = yOf(a), yb = yOf(b);
  const apex = (t: Toothed, s: typeof sa, y: Vec3) => add(t.centre, scale(y, apexDistance(s) - s.height / 2));
  const la = sa.radius / trig.sin(rad(sa.cone)), lb = sb.radius / trig.sin(rad(sb.cone)), l = (la + lb) / 2;
  return {
    apart: length(sub(apex(a, sa, ya), apex(b, sb, yb))) / l, reach: Math.abs(la - lb) / l,
    angle: deg(trig.acos(Math.max(-1, Math.min(1, dot(ya, yb))))), cones: sa.cone + sb.cone,
  };
}

/**
 * Two bevel gears mesh when their apexes meet, their cones touch (the angle between their axes is their two cone
 * angles added) and their pitch circles are as far from the apex. They turn at the inverse ratio of their radii,
 * each way as the two cones roll on each other.
 */
function bevels(a: Toothed, b: Toothed): Mesh | null {
  const fit = bevelFit(a, b);
  if (!fit || fit.apart > NEAR || fit.reach > NEAR || Math.abs(fit.angle - fit.cones) > CONE_SLACK) return null;
  // Where the cones touch, on a line between the gears' backs as seen from the apex, both surfaces move square to
  // the plane of the two axes, and together.
  const ya = yOf(a), yb = yOf(b);
  const n = cross(ya, yb), t = scale(add(ya, yb), -1);
  if (length(n) < 1e-6) return null;
  const sense = Math.sign(dot(cross(a.axis, t), n) * dot(cross(b.axis, t), n));
  return { a, b, ratio: (sense * (a.shape as { radius: number }).radius) / (b.shape as { radius: number }).radius };
}

/**
 * A worm meshes with a spur gear, its wheel, whose axis is square to its own, when the worm's axis lies in the
 * wheel's middle plane and the wheel's pitch circle touches the worm's pitch cylinder along the thread. A turn of the
 * worm turns the wheel by starts / teeth of a turn: a right-handed thread turned one way runs back along its axis,
 * and carries the wheel's teeth with it.
 */
function worm(w: Toothed, g: Toothed): Mesh | null {
  const sw = w.shape, sg = g.shape;
  if (sw.kind !== 'worm' || sg.kind !== 'gear' || !onAxis(w) || !onAxis(g)) return null;
  const yw = yOf(w), yg = yOf(g);
  if (Math.abs(dot(yw, yg)) > SQUARE) return null;
  const d = sub(w.centre, g.centre);
  if (Math.abs(dot(d, yg)) > ALONG) return null;
  const along = dot(d, yw);
  if (Math.abs(along) > sw.length / 2) return null;
  // From the wheel's centre to the nearest point of the worm's axis, in the wheel's plane.
  let c = sub(d, scale(yw, along));
  c = sub(c, scale(yg, dot(c, yg)));
  const span = sg.radius + sw.radius;
  if (Math.abs(length(c) - span) > NEAR * span) return null;
  return { a: w, b: g, ratio: (-Math.sign(dot(cross(g.axis, c), w.axis)) * sw.starts) / sg.teeth, worm: true };
}

/**
 * A rack on a slide meshes with a spur gear, its pinion, whose axis runs across the rack square to its length, when
 * the gear's pitch circle touches the rack's pitch line (its top face) over its teeth, in the gear's middle plane.
 * The rack moves the gear's pitch radius for each radian the gear turns, and either drives the other.
 */
function rack(r: Toothed, g: Toothed): Mesh | null {
  const sr = r.shape, sg = g.shape;
  if (sr.kind !== 'rack' || sg.kind !== 'gear' || !onAxis(g)) return null;
  const x = rotate(r.rot, [1, 0, 0]), y = rotate(r.rot, [0, 1, 0]), z = rotate(r.rot, [0, 0, 1]);
  if (Math.abs(dot(x, r.axis)) < PARALLEL || Math.abs(dot(yOf(g), z)) < PARALLEL) return null;
  const d = sub(g.centre, r.centre);
  if (Math.abs(dot(d, z)) > ALONG || Math.abs(dot(d, x)) > sr.size[0] / 2) return null;
  if (Math.abs(dot(d, y) - sr.size[1] / 2 - sg.radius) > NEAR * 2 * sg.radius) return null;
  // Where they touch, the gear's teeth move as the rack does.
  return { a: g, b: r, ratio: dot(cross(g.axis, scale(y, -sg.radius)), r.axis) };
}

// --- checks -----------------------------------------------------------------------------------------

/**
 * What is wrong with a room's bevel gears, worms, racks and universal joints where it builds them: a part that
 * cannot be made, a worm's wheel that is also clicked or has two worms, meshed teeth of different sizes, a rack that
 * can slide off its pinion, bevel gears that nearly mesh, a universal joint off its shafts' axes or bent too far.
 */
export function gearingProblems(desc: RoomDesc): string[] {
  const out: string[] = [];
  for (const b of desc.bodies) {
    for (const p of b.parts) {
      const s = p.shape;
      if (s.kind === 'bevel' && !p.visualOnly && !(s.radius > 0 && s.height > 0)) out.push(`${b.id} has a bevel part with a size that is not positive`);
      else if (s.kind === 'bevel' && !(s.cone > 0 && s.cone < 90)) out.push(`${b.id} has a bevel part whose cone is not between 0 and 90 degrees`);
      else if (s.kind === 'bevel' && s.height >= apexDistance(s)) out.push(`${b.id} has a bevel part that reaches past its apex`);
      if (s.kind === 'worm' && !(Number.isInteger(s.starts) && s.starts >= 1)) out.push(`${b.id} has a worm whose starts are not a whole number`);
      if ((s.kind === 'worm' || s.kind === 'rack') && !(s.pitch > 0)) out.push(`${b.id} has a ${s.kind} whose pitch is not positive`);
    }
  }
  const joint = (id: string) => desc.joints.find((j) => j.id === id);
  if (planOf(desc).parts) {
    const bodies = new Map(desc.bodies.map((b) => [b.id, b]));
    const view: GearingView = {
      carried: null, joints: desc.joints, hostOf: (id) => id, position: () => 0, axis: (id) => joint(id)!.axis,
      pose: (id) => ({ at: bodies.get(id)!.at, rot: quatFromEuler(bodies.get(id)!.rot) }),
    };
    const ts = toothed(desc, view);
    const worms = new Map<string, number>();
    for (const m of meshes(ts)) {
      const { a, b } = m;
      if (m.worm) {
        if (joint(b.joint)?.clicked) out.push(`${b.body} is clicked round and turned by a worm: a worm holds its wheel, so nothing else may turn it`);
        worms.set(b.body, (worms.get(b.body) ?? 0) + 1);
      }
      const ta = toothSize(a.shape), tb = toothSize(b.shape);
      if (Math.abs(ta - tb) > 0.15 * Math.max(ta, tb)) out.push(`${a.body} and ${b.body} mesh but their teeth are not the same size (${ta.toFixed(3)} and ${tb.toFixed(3)} m apart)`);
      if (b.shape.kind === 'rack') {
        const j = joint(b.joint)!, x = rotate(b.rot, [1, 0, 0]);
        const at = dot(sub(a.centre, b.centre), x), along = dot(x, normalize(j.axis)), half = b.shape.size[0] / 2;
        if (!j.limits || j.limits.some((l) => Math.abs(at - l * along) > half)) out.push(`${b.body} can slide off its pinion: give its slide limits that keep its teeth under the pinion`);
      }
    }
    for (const [wheel, n] of worms) if (n > 1) out.push(`${wheel} is turned by ${n} worms`);
    // Bevel gears that nearly mesh: cones that miss, apexes that miss, or pitch circles that miss.
    for (let i = 0; i < ts.length; i++) {
      for (let k = i + 1; k < ts.length; k++) {
        const fit = ts[i].joint === ts[k].joint ? null : bevelFit(ts[i], ts[k]);
        if (!fit) continue;
        const pair = `${ts[i].body} and ${ts[k].body}`, off = Math.abs(fit.angle - fit.cones);
        if (fit.apart <= NEAR && off > CONE_SLACK && off < 15) out.push(`${pair} meet at their apexes but their cones do not touch: the cone angles add up to ${fit.cones.toFixed(1)} degrees and the shafts meet at ${fit.angle.toFixed(1)}`);
        else if (fit.apart <= NEAR && off <= CONE_SLACK && fit.reach > NEAR && fit.reach < 0.5) out.push(`${pair} meet at their apexes but their pitch circles do not: give a right-angle pair cones of atan(r1 / r2) and atan(r2 / r1)`);
        else if (fit.apart > NEAR && fit.apart < 3 * NEAR && off <= CONE_SLACK && fit.reach <= NEAR) out.push(`${pair} nearly mesh but their apexes are apart: each gear's back face stands its apex distance from the point where the shafts meet`);
      }
    }
  }
  for (const c of desc.cardans) {
    const a = joint(c.driver), b = joint(c.follower);
    if (a?.kind !== 'hinge' || b?.kind !== 'hinge') { out.push(`universal joint ${c.id} joins joints that are not both hinges`); continue; }
    const off = (j: JointDef) => { const d = sub(c.at, j.at), u = normalize(j.axis); return length(sub(d, scale(u, dot(d, u)))); };
    if (off(a) > 0.01 || off(b) > 0.01) out.push(`universal joint ${c.id} is not where its two shafts' axes meet`);
    const bend = deg(trig.acos(Math.min(1, Math.abs(dot(normalize(a.axis), normalize(b.axis))))));
    if (bend > CARDAN_MAX + 0.5) out.push(`universal joint ${c.id} bends its shafts ${bend.toFixed(0)} degrees, more than ${CARDAN_MAX}`);
  }
  return out;
}
