//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Parts that break: hinges, slides and welds with a strength, ropes and cables that snap, shear pins, and brittle
// bodies that shatter. The simulation keeps one of these for a room that has any; src/view/breaking.ts draws it.
//
// The engine does not say what force a joint carries, and how far a joint gives under its load does not say it either:
// the engine's solver settles joints and contacts one after another, so a soft joint's give depends on what else holds
// the body. What it does keep exact is a motor's limit. So a joint that breaks is built in two: a joint that holds its
// turning (and works its free direction, as a plain hinge or slide does), and one whose stiff motor holds its place,
// pulling with up to the joint's strength and no more. Under its strength the joint stays put (it gives half a
// millimetre at most); past it, it is pulled apart, and a joint pulled SLIP apart has come apart. A pin holds its
// joint's free direction the same way with the joint's own motor, and shears once the joint has slipped. A cable's
// tension is the cable solve's own answer. A brittle body reads the contact forces the engine reports on it, added up
// for each body touching it. A joint, pin or cable breaks once it has stayed slipped or past its strength for
// BREAK_STEPS steps in a row, so one jolt does not count but a load that stays does (and a knock that pulls a joint
// apart, or jerks a cable as hard, does); a brittle body shatters the step a contact force on it passes its strength,
// since a knock is over in a step. Everything follows from the physics and
// from each body's name (its shards), so a recorded attempt breaks the same way again, and the reset builds every part
// whole.

import RAPIER from '@dimforge/rapier3d-simd-compat';
import { add, cross, dot, length, normalize, overEdges, quatAxisAngle, quatConj, quatFromEuler, quatMul, rotate, scale, sub, type Quat, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import { pinnable, volume } from './builder.ts';
import { solidOf } from './gearing.ts';
import type { BodyDef, CableDef, JointDef, PinDef, RoomDesc, Shape } from './types.ts';

/** How many steps in a row a load must stay past a part's strength to break it (a tenth of a second). */
const BREAK_STEPS = 6;
/**
 * How far a joint is pulled apart, or a pinned joint slips (along a slide; SLIP_TURN radians about a hinge), when it
 * has given way. Under its strength it gives a twentieth of that or less.
 */
const SLIP = 0.01;
const SLIP_TURN = 0.04;
/** Where a shattered body is put: under the floor, out of every query, still and disabled. */
const PARK: Vec3 = [0, -50, 0];
/** How many shards a body shatters into, and how fast they fly apart (m/s). */
const SHARDS = 8;
const BURST = 0.8;
const GRAVITY = 9.81;

const toV = (v: Vec3) => ({ x: v[0], y: v[1], z: v[2] });
const toQ = (q: Quat) => ({ x: q[0], y: q[1], z: q[2], w: q[3] });
const fromV = (v: { x: number; y: number; z: number }): Vec3 => [v.x, v.y, v.z];
const fromQ = (q: { x: number; y: number; z: number; w: number }): Quat => [q.x, q.y, q.z, q.w];

/**
 * What the breakage reads of a joint the simulation built, and of a cable. A pinned joint's motor is the pin's: it is
 * `motorOn`, holding at `pinned`, with the pin's stiffness and strength in place of its own (`def`), so the cable solve
 * counts the pin too, and drives it for a drum.
 */
interface Held { def: JointDef; joint: RAPIER.ImpulseJoint; motorOn: boolean; pinned?: number }
interface Strung { def: CableDef; local: Vec3[] }

/** The parts of the simulation the breakage reads and changes. */
export interface BreakHost {
  world: RAPIER.World;
  /** Each body's engine body, by name. */
  bodies: Map<string, RAPIER.RigidBody>;
  /** The joints in force, by name; a joint that breaks is taken out of it. */
  joints: Map<string, Held>;
  /** The cables in force; a cable that snaps is taken out of them. */
  cables(): Strung[];
  /** A cable's length now: as built, less what its drums have wound in. */
  cableLength(id: string): number;
  /** The pose now of the engine body carrying a body (the room's, for null). */
  pose(id: string | null): { at: Vec3; rot: Quat };
  /** A joint's position: a hinge's angle or a slide's offset from where the room built it. */
  position(joint: string): number;
  /** The room's step (seconds). */
  dt: number;
}

/** A joint that breaks: the joint whose motor holds its place, its anchors in each engine body's frame, and its axis in the first's. */
interface Hold { place: RAPIER.ImpulseJoint; la: Vec3; lb: Vec3; axisA: Vec3 }

/**
 * A pin: how far its joint may slip, where it sits in the frame of the engine body carrying its joint's moving part, and
 * the joint as the room describes it, to give back when the pin shears.
 */
interface Pin { def: PinDef; slip: number; at: Vec3; axis: Vec3; joint: JointDef }

/**
 * Something that has come off and falls to the first fixed surface below it, where it lies: a shard of a brittle body
 * (`body`, `part`, its corner points in its own frame) or a pin that sheared (`pin`). It sets off at step `t0` from
 * `from` with velocity `v`, and lands at `rest.at`, turned to `rest.rot`, after `fall` seconds.
 */
export interface Piece {
  body?: string;
  part?: number;
  points?: Vec3[];
  pin?: PinDef;
  /** The step it set off at: the room's count of steps, as every timer counts (see stepsOf in sim.ts). */
  t0: number;
  from: Vec3;
  v: Vec3;
  fall: number;
  rest: { at: Vec3; rot: Quat };
  /** The turn from its resting pose back to where it set off, about `axis`, plus whole turns of tumbling. */
  axis: Vec3;
  turn: number;
}

/**
 * A snapped cable: the span it parted in, the length hanging past each side, and for each edge it was passed over only
 * while it ran beneath it (see overEdges), where it bent over it when it snapped, or null where it ran clear of it.
 */
interface Snap { cable: Strung; span: number; tail: [number, number]; edges: (Vec3 | null)[] }

/** A cable's two loose ends after it snaps: each the points it still runs through from where it is tied, and the length hanging past the last. */
export interface LooseEnd { points: Vec3[]; bodies: (string | null)[]; tail: number }

/** A weld made when the room is built stays a joint, not one body, if it breaks or holds a brittle body. */
export function weldStays(j: JointDef, a: BodyDef, b: BodyDef): boolean {
  return j.breaks !== undefined || a.brittle !== undefined || b.brittle !== undefined;
}

export class Breakage {
  /** Collects the contact forces on brittle bodies over the engine's step; none when nothing is brittle. */
  readonly events?: RAPIER.EventQueue;
  /** Shards and pins that have come off, in the order they did. */
  readonly pieces: Piece[] = [];
  /** The pins that have sheared, in the order they did: not one that dropped out of a joint that broke. */
  readonly sheared: PinDef[] = [];
  private readonly desc: RoomDesc;
  private readonly host: BreakHost;
  private broke = new Set<string>();
  private holds = new Map<string, Hold>();
  private pins: Pin[] = [];
  /** Each cable's tension over the last step, from the cable solve. */
  private tensions = new Map<string, number>();
  /** How many steps in a row each part's load has been past its strength, and for a cable, by how much all told (N·s). */
  private over = new Map<string, number>();
  private jerk = new Map<string, number>();
  private brittleOf = new Map<number, string>();
  /** Where joints stood when they broke, which checks still read. */
  private frozen = new Map<string, number>();
  private snaps = new Map<string, Snap>();
  /** The step being checked, which a piece coming off sets off at. */
  private step = 0;

  /** The breakage for a room, or null when nothing in it breaks: such a room is built and stepped without it. */
  static of(desc: RoomDesc, host: BreakHost): Breakage | null {
    const any = desc.pins.length > 0 || desc.bodies.some((b) => b.brittle !== undefined)
      || desc.joints.some((j) => j.breaks !== undefined) || desc.cables.some((c) => c.breaks !== undefined || c.burns);
    return any ? new Breakage(desc, host) : null;
  }

  private constructor(desc: RoomDesc, host: BreakHost) {
    this.desc = desc;
    this.host = host;
    const brittle = desc.bodies.filter((b) => b.brittle !== undefined && !b.fixed);
    if (brittle.length) this.events = new RAPIER.EventQueue(true);
    // A brittle body is never welded into another's engine body (see weldStays), so its colliders are its own.
    for (const b of brittle) {
      const body = host.bodies.get(b.id)!;
      for (let i = 0; i < body.numColliders(); i++) {
        const c = body.collider(i);
        c.setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS);
        this.brittleOf.set(c.handle, b.id);
      }
    }
  }

  /** Release what the engine holds for it. */
  free(): void {
    this.events?.free();
  }

  broken(id: string): boolean {
    return this.broke.has(id);
  }

  /** Where a broken joint stood when it broke. */
  frozenAt(id: string): number {
    const at = this.frozen.get(id);
    if (at === undefined) throw new Error(`no joint ${id}`);
    return at;
  }

  // --- building -------------------------------------------------------------------------------------

  /** This hinge, slide or weld breaks, so it is built in two (see the top of this file). A drum's hinge never breaks. */
  builds(j: JointDef): boolean {
    return j.breaks !== undefined && (j.kind === 'hinge' || j.kind === 'slide' || j.kind === 'weld')
      && !this.desc.cables.some((c) => c.drums.some((d) => d.joint === j.id));
  }

  /**
   * A hinge or slide that breaks: a joint free across the directions it holds, which answers to the simulation as a
   * plain hinge or slide does (its motor works the free direction), and the motor holding its place.
   */
  unitJoint(j: JointDef, la: Vec3, lb: Vec3, axisA: Vec3, A: RAPIER.RigidBody, B: RAPIER.RigidBody): RAPIER.UnitImpulseJoint {
    const M = RAPIER.JointAxesMask;
    const hinge = j.kind === 'hinge';
    this.place(j, la, lb, axisA, A, B);
    const made = this.host.world.createImpulseJoint(RAPIER.JointData.generic(toV(la), toV(lb), toV(axisA), hinge ? M.AngY | M.AngZ : M.AngX | M.AngY | M.AngZ), A, B, true);
    // The engine's joints are all of one kind underneath: a hinge's or slide's handle on this one works its free axis.
    const { raw } = this.host.world.impulseJoints, bodies = this.host.world.bodies;
    return hinge ? new RAPIER.RevoluteImpulseJoint(raw, bodies, made.handle) : new RAPIER.PrismaticImpulseJoint(raw, bodies, made.handle);
  }

  /** A weld that breaks: a joint that locks its turning, and the motor holding its place. `frameA` and `frameB` are as for a fixed joint. */
  weldJoint(j: JointDef, la: Vec3, lb: Vec3, frameA: Quat, frameB: Quat, A: RAPIER.RigidBody, B: RAPIER.RigidBody): RAPIER.ImpulseJoint {
    const M = RAPIER.JointAxesMask;
    this.place(j, la, lb, [1, 0, 0], A, B);
    const made = this.host.world.createImpulseJoint(RAPIER.JointData.generic(toV(la), toV(lb), toV([1, 0, 0]), M.AngX | M.AngY | M.AngZ), A, B, true);
    made.setFrameX1(toQ(frameA));
    made.setFrameX2(toQ(frameB));
    return made;
  }

  /**
   * The joint whose motor holds a joint's place: for a hinge or weld, a rope's, pulling its two anchors together along
   * whatever line they part on; for a slide, one each way across it. Each pulls with up to the joint's strength,
   * stiffly (it gives SLIP / 20 at the strength), critically damped for the two bodies. It is made before the joint it
   * serves, which keeps its give smaller when that joint carries a turn (the engine settles a body's joints last made
   * first). The engine's per-axis motor calls are on its ball joint's type, and take any axis.
   */
  private place(j: JointDef, la: Vec3, lb: Vec3, axisA: Vec3, A: RAPIER.RigidBody, B: RAPIER.RigidBody): void {
    const X = RAPIER.JointAxis, w = this.host.world;
    const slide = j.kind === 'slide';
    // A rope far longer than the room never goes taut: only its motor holds.
    const made = slide ? w.createImpulseJoint(RAPIER.JointData.generic(toV(la), toV(lb), toV(axisA), 0 as RAPIER.JointAxesMask), A, B, true)
      : w.createImpulseJoint(RAPIER.JointData.rope(1000, toV(la), toV(lb)), A, B, true);
    if (slide) {
      const ra = fromQ(A.rotation()), rb = fromQ(B.rotation()), along = between([1, 0, 0], rotate(ra, normalize(axisA)));
      made.setFrameX1(toQ(quatMul(quatConj(ra), along)));
      made.setFrameX2(toQ(quatMul(quatConj(rb), along)));
    }
    made.setContactsEnabled(false);
    const k = (20 * j.breaks!) / SLIP;
    const mass = (b: RAPIER.RigidBody) => (b.isDynamic() ? b.mass() : Infinity);
    const m = 1 / (1 / mass(A) + 1 / mass(B));
    const damping = Number.isFinite(m) ? 2 * Math.sqrt(k * m) : k * 0.01;
    const motors = new RAPIER.SphericalImpulseJoint(w.impulseJoints.raw, w.bodies, made.handle);
    for (const a of slide ? [X.LinY, X.LinZ] : [X.LinX]) {
      motors.configureMotorModel(a, RAPIER.MotorModel.ForceBased);
      motors.setMotorMaxForce(a, j.breaks!);
      motors.configureMotorPosition(a, 0, k, damping);
    }
    this.holds.set(j.id, { place: made, la, lb, axisA });
  }

  /**
   * Once the joints are built: each pin holds its joint where it stands, with the joint's own motor, a stiff spring
   * critically damped that pushes back up to the pin's strength and no more. The joint takes the pin's stiffness and
   * strength as its own while the pin holds, so the cable solve reckons with the pin, and winds a drum pinned to its
   * shaft through it. A pin on a joint that something else drives, or whose limits a turn apart the core holds, holds
   * nothing (checkRoom says so).
   */
  pinJoints(): void {
    for (const def of this.desc.pins) {
      const e = this.host.joints.get(def.joint);
      const j = e?.def;
      if (!e || !j || (j.kind !== 'hinge' && j.kind !== 'slide') || !pinnable(j, this.desc)) continue;
      const hinge = j.kind === 'hinge', slip = hinge ? SLIP_TURN : SLIP;
      const k = (20 * def.breaks) / slip;
      const A = j.a === null ? undefined : this.host.bodies.get(j.a), B = this.host.bodies.get(j.b)!;
      const axis = normalize(j.axis);
      const heft = (b: RAPIER.RigidBody | undefined) => (!b || !b.isDynamic() ? Infinity : hinge ? turning(b, j.at, axis) : b.mass());
      const m = 1 / (1 / heft(A) + 1 / heft(B));
      const damping = Number.isFinite(m) ? 2 * Math.sqrt(k * m) : k * 0.01;
      e.def = { ...j, stiffness: k, damping, maxForce: def.breaks };
      e.motorOn = true;
      e.pinned = 0;
      const u = e.joint as RAPIER.UnitImpulseJoint;
      u.setMotorMaxForce(def.breaks);
      u.configureMotorPosition(0, k, damping);
      const { at, rot } = this.host.pose(j.b);
      this.pins.push({ def, slip, at: rotate(quatConj(rot), sub(def.at, at)), axis: rotate(quatConj(rot), def.axis), joint: j });
    }
  }

  /** A cable that burns has burnt through (see fire.ts): it snaps now, as one past its strength does. */
  burnThrough(cable: string): void {
    const strung = this.host.cables().find((c) => c.def.id === cable);
    if (strung && !this.broke.has(cable)) this.snap(strung);
  }

  /** The cable solve's answer for a cable over this step: how hard it pulls (N). */
  pulled(cable: string, tension: number): void {
    this.tensions.set(cable, tension);
  }

  // --- each step ------------------------------------------------------------------------------------

  /** After the engine's step: shatter, break, shear and snap whatever is past its strength. */
  check(step: number): void {
    this.step = step;
    if (this.events) this.knocks();
    const enabled = (id: string | null) => id === null || this.host.bodies.get(id)!.isEnabled();
    for (const [id, h] of this.holds) {
      const e = this.host.joints.get(id);
      // A joint to the piece in the player's hands carries nothing.
      if (!e || this.broke.has(id) || !enabled(e.def.a) || !enabled(e.def.b)) continue;
      const A = this.host.pose(e.def.a), B = this.host.pose(e.def.b);
      let d = sub(add(B.at, rotate(B.rot, h.lb)), add(A.at, rotate(A.rot, h.la)));
      if (e.def.kind === 'slide') { const axis = rotate(A.rot, h.axisA); d = sub(d, scale(axis, dot(d, axis))); }
      if (this.past(id, length(d) > SLIP)) this.breakJoint(id);
    }
    for (const p of this.pins) {
      if (this.broke.has(p.def.id)) continue;
      if (!this.host.joints.has(p.def.joint)) { this.drop(p); continue; }
      if (this.past(p.def.id, Math.abs(this.host.position(p.def.joint)) > p.slip)) this.shear(p);
    }
    // A cord also snaps at a jerk: a load falling onto it is caught in a step or two, so it snaps once its pull past its
    // strength, all told, is more than twice its strength held for BREAK_STEPS steps would give.
    for (const c of [...this.host.cables()]) {
      const strength = c.def.breaks;
      if (strength === undefined) continue;
      const t = this.tensions.get(c.def.id) ?? 0;
      const jerk = t > strength ? (this.jerk.get(c.def.id) ?? 0) + (t - strength) * this.host.dt : 0;
      this.jerk.set(c.def.id, jerk);
      if (this.past(c.def.id, t > strength) || jerk > strength * BREAK_STEPS * this.host.dt) this.snap(c);
    }
    this.tensions.clear();
  }

  /** Count another step of a part's load past its strength (or start again); true once it has stayed there long enough. */
  private past(id: string, over: boolean): boolean {
    const n = over ? (this.over.get(id) ?? 0) + 1 : 0;
    this.over.set(id, n);
    return n >= BREAK_STEPS;
  }

  /** The contact forces on brittle bodies over the step, added up for each body touching them; shatter any past its strength. */
  private knocks(): void {
    const force = new Map<string, Map<number, number>>();
    this.events!.drainContactForceEvents((ev) => {
      const pair = [ev.collider1(), ev.collider2()];
      for (let i = 0; i < 2; i++) {
        const id = this.brittleOf.get(pair[i]);
        if (!id) continue;
        const other = this.host.world.getCollider(pair[1 - i])?.parent()?.handle ?? -1;
        const on = force.get(id) ?? force.set(id, new Map()).get(id)!;
        on.set(other, (on.get(other) ?? 0) + ev.totalForceMagnitude());
      }
    });
    // In the room's order, so a recording plays back the same.
    for (const b of this.desc.bodies) {
      const on = force.get(b.id);
      if (on && !this.broke.has(b.id) && Math.max(...on.values()) > b.brittle!) this.shatter(b);
    }
  }

  // --- breaking -------------------------------------------------------------------------------------

  /** Take a joint out of the world for good (until the reset), remembering where it stood. */
  private breakJoint(id: string): void {
    const e = this.host.joints.get(id)!;
    this.frozen.set(id, this.host.position(id));
    this.host.world.removeImpulseJoint(e.joint, true);
    const place = this.holds.get(id)?.place;
    if (place) this.host.world.removeImpulseJoint(place, true);
    this.host.joints.delete(id);
    this.broke.add(id);
  }

  /** A pin gives: its joint runs free, with only its friction, and the pin drops out. */
  private shear(p: Pin): void {
    const e = this.host.joints.get(p.def.joint)!;
    e.def = p.joint;
    e.motorOn = false;
    e.pinned = undefined;
    const u = e.joint as RAPIER.UnitImpulseJoint;
    u.setMotorMaxForce(e.def.maxForce);
    u.configureMotorVelocity(0, Math.max(e.def.friction, 1e-6));
    this.sheared.push(p.def);
    this.drop(p);
  }

  /** A pin comes out where it is and falls, tipping out along its length. */
  private drop(p: Pin): void {
    this.broke.add(p.def.id);
    const j = this.desc.joints.find((x) => x.id === p.def.joint)!;
    const { at, rot } = this.host.pose(j.b);
    const from = add(at, rotate(rot, p.at)), axis = rotate(rot, p.axis);
    const body = this.host.bodies.get(j.b)!;
    const v = add(body.isEnabled() ? pointVelocity(body, from) : [0, 0, 0], add(scale(axis, 0.4), [0, 0.3, 0]));
    // The pin is a cylinder along its own Y: it comes to lie on its side, its head clear of the floor.
    const rot0 = quatMul(rot, between([0, 1, 0], p.axis));
    const yaw = trig.atan2(axis[0], axis[2]);
    const restRot = quatMul(quatAxisAngle([0, 1, 0], yaw), quatAxisAngle([1, 0, 0], Math.PI / 2));
    this.pieces.push(this.fly({ pin: p.def }, from, v, rot0, restRot, p.def.radius * 1.8, 1));
  }

  /**
   * A cable or rope parts in the middle of its longest span, and stops pulling. An edge it runs clear of (see overEdges)
   * is no point of it: it runs straight past, and its loose ends hang only over the edges it was bent over as it snapped.
   */
  private snap(c: Strung): void {
    const pts = this.path(c), raw = this.path(c, false);
    // Bent over an edge, the cable lies at the edge's height there.
    const edges = c.def.points.map((p, i) => (p.over && pts[i][1] === raw[i][1] ? pts[i] : null));
    const on = pts.map((_, i) => i).filter((i) => !c.def.points[i].over || edges[i]);
    const spans = on.slice(1).map((i, k) => length(sub(pts[i], pts[on[k]])));
    let k = 0;
    spans.forEach((l, j) => { if (l > spans[k]) k = j; });
    const total = spans.reduce((t, l) => t + l, 0);
    // Its slack is what it is long now, less its path: a drum that has wound some in has shortened it.
    const half = (spans[k] + Math.max(0, this.host.cableLength(c.def.id) - total)) / 2;
    this.snaps.set(c.def.id, { cable: c, span: on[k], tail: [half, half], edges });
    const cables = this.host.cables();
    cables.splice(cables.indexOf(c), 1);
    this.broke.add(c.def.id);
  }

  /**
   * A brittle body shatters: it is gone from the room (parked under the floor, disabled), a few shards fall from where
   * it was, the joints on it break, the cables tied to it or over it snap, and whatever it held or carried is free.
   */
  private shatter(b: BodyDef): void {
    const body = this.host.bodies.get(b.id)!;
    const { at, rot } = this.host.pose(b.id);
    const v = fromV(body.linvel()), centre = fromV(body.worldCom());
    this.pieces.push(...this.shards(b, at, rot, v, centre));
    for (const [id, e] of this.host.joints) if (e.def.a === b.id || e.def.b === b.id) this.breakJoint(id);
    for (const c of [...this.host.cables()]) {
      if (c.def.points.some((p) => p.body === b.id) || c.def.drums.some((d) => !this.host.joints.has(d.joint))) this.snap(c);
    }
    for (const p of this.pins) if (!this.broke.has(p.def.id) && !this.host.joints.has(p.def.joint)) this.drop(p);
    body.setLinvel({ x: 0, y: 0, z: 0 }, false);
    body.setAngvel({ x: 0, y: 0, z: 0 }, false);
    body.setTranslation(toV(PARK), false);
    body.setEnabled(false);
    this.broke.add(b.id);
  }

  /**
   * The shards of a body: SHARDS flat chips, shared among its solid parts by volume, each from a point inside its part,
   * flying out from the middle. Where each starts, how it flies and how it lies come from the body's name, not chance.
   */
  private shards(b: BodyDef, at: Vec3, rot: Quat, v: Vec3, centre: Vec3): Piece[] {
    const random = seeded(b.id);
    const solid = b.parts.map((p, i) => ({ p, i })).filter(({ p }) => !p.visualOnly);
    const vols = solid.map(({ p }) => volume(p.shape));
    const total = vols.reduce((s, x) => s + x, 0);
    // Sized by the room the body takes up, not its volume, so a hollow jar breaks into pieces of a jar.
    const box = bodyBox(b);
    const size = Math.max(0.025, Math.min(0.09, trig.cbrt((box[0] * box[1] * box[2]) / SHARDS) * 0.75));
    const out: Piece[] = [];
    for (let k = 0; k < SHARDS; k++) {
      // Stratified by volume: the k-th shard comes from the part holding that share of the body.
      let share = ((k + 0.5) / SHARDS) * total, n = 0;
      while (n < solid.length - 1 && share > vols[n]) share -= vols[n++];
      const { p, i } = solid[n];
      const half = extent(p.shape);
      const local: Vec3 = [(random() * 2 - 1) * half.size[0] + half.mid[0], (random() * 2 - 1) * half.size[1] + half.mid[1], (random() * 2 - 1) * half.size[2] + half.mid[2]];
      const from = add(at, rotate(rot, add(p.at, rotate(quatFromEuler(p.rot), local))));
      const s = size * (0.6 + 0.6 * random()), t = s * 0.18;
      // A chip: an uneven five-sided slab, flat on its own Y.
      const points: Vec3[] = [];
      for (let c = 0; c < 5; c++) {
        const a = ((c + random() * 0.6) / 5) * 2 * Math.PI, r = (s / 2) * (0.55 + 0.45 * random());
        points.push([trig.cos(a) * r, t, trig.sin(a) * r], [trig.cos(a) * r * 0.85, -t, trig.sin(a) * r * 0.85]);
      }
      let out1 = sub(from, centre);
      out1 = length(out1) > 1e-3 ? normalize([out1[0], 0, out1[2]]) : [trig.cos(k), 0, trig.sin(k)];
      const fly = add(v, add(scale(out1, BURST * (0.6 + 0.6 * random())), [0, 0.6 + 0.6 * random(), 0]));
      const restRot = quatAxisAngle([0, 1, 0], random() * 2 * Math.PI);
      const rot0 = quatMul(restRot, quatAxisAngle(normalize([random() - 0.5, random() - 0.5, random() - 0.5]), (random() * 2 - 1) * Math.PI));
      out.push(this.fly({ body: b.id, part: i, points }, from, fly, rot0, restRot, t, 1 + Math.floor(random() * 2)));
    }
    return out;
  }

  /**
   * Something flies from `from` at `v`, under gravity alone, through every moving part, to the first fixed surface below
   * where it lands (a table, a shelf, the floor), staying inside the walls; it lies there `lift` above the surface,
   * turned to `restRot`, having tumbled `turns` whole turns on the way down from `rot0`.
   */
  private fly(what: Pick<Piece, 'body' | 'part' | 'points' | 'pin'>, from: Vec3, v: Vec3, rot0: Quat, restRot: Quat, lift: number, turns: number): Piece {
    const [w, , d] = this.desc.size;
    const fallTo = (y: number) => (v[1] + Math.sqrt(Math.max(0, v[1] * v[1] + 2 * GRAVITY * (from[1] - y)))) / GRAVITY;
    const within = (x: number, half: number) => Math.max(-half + 0.05, Math.min(half - 0.05, x));
    const apex = from[1] + Math.max(0, v[1]) ** 2 / (2 * GRAVITY);
    let y = lift, fall = fallTo(y);
    for (let pass = 0; pass < 2; pass++) {
      const x = within(from[0] + v[0] * fall, w / 2), z = within(from[2] + v[2] * fall, d / 2);
      const hit = this.host.world.castRay(new RAPIER.Ray({ x, y: apex + 0.01, z }, { x: 0, y: -1, z: 0 }), apex + 1, true, RAPIER.QueryFilterFlags.EXCLUDE_DYNAMIC);
      y = (hit ? apex + 0.01 - hit.timeOfImpact : 0) + lift;
      fall = Math.max(fallTo(y), 1e-3);
    }
    // Aim it at where it lands, inside the walls.
    const land: Vec3 = [within(from[0] + v[0] * fall, w / 2), y, within(from[2] + v[2] * fall, d / 2)];
    const vel: Vec3 = [(land[0] - from[0]) / fall, v[1], (land[2] - from[2]) / fall];
    // The turn from resting back to where it set off, as an axis and an angle, plus whole turns.
    let q = quatMul(quatConj(restRot), rot0);
    if (q[3] < 0) q = [-q[0], -q[1], -q[2], -q[3]];
    const angle = 2 * trig.acos(Math.min(1, q[3]));
    const axis: Vec3 = angle > 1e-6 ? normalize([q[0], q[1], q[2]]) : [1, 0, 0];
    return { ...what, t0: this.step, from, v: vel, fall, rest: { at: land, rot: restRot }, axis, turn: angle + 2 * Math.PI * turns };
  }

  // --- for drawing ----------------------------------------------------------------------------------

  /** Something that came off is still falling: the room is not at rest until it lands. */
  falling(step: number): boolean {
    return this.pieces.some((p) => (step - p.t0) * this.host.dt < p.fall);
  }

  /** Where a piece that came off is at a step (the simulation's `steps`). */
  piecePose(p: Piece, step: number): { at: Vec3; rot: Quat } {
    const t = Math.max(0, Math.min((step - p.t0) * this.host.dt, p.fall));
    if (t >= p.fall) return p.rest;
    const at: Vec3 = [p.from[0] + p.v[0] * t, p.from[1] + p.v[1] * t - 0.5 * GRAVITY * t * t, p.from[2] + p.v[2] * t];
    return { at, rot: quatMul(p.rest.rot, quatAxisAngle(p.axis, p.turn * (1 - t / p.fall))) };
  }

  /** Where a pin that holds is now: its middle, and its turn from standing along Y. */
  pinPose(pin: string): { at: Vec3; rot: Quat } | null {
    const p = this.pins.find((x) => x.def.id === pin);
    if (!p) return null;
    const j = this.desc.joints.find((x) => x.id === p.def.joint)!;
    const { at, rot } = this.host.pose(j.b);
    return { at: add(at, rotate(rot, p.at)), rot: quatMul(rot, between([0, 1, 0], p.axis)) };
  }

  /**
   * A snapped cable's two loose ends: from each end where it is tied, through the points it still runs over, up to the
   * break, each with the length left hanging past its last point. An end tied to a body that has shattered is gone.
   */
  looseEnds(cable: string): LooseEnd[] {
    const s = this.snaps.get(cable);
    if (!s) return [];
    // An edge it was passed over only while it ran beneath it holds an end where the cable bent over it as it snapped,
    // and none if it ran clear of it then.
    const raw = this.path(s.cable, false), owners = s.cable.def.points.map((p) => p.body);
    const pts = raw.map((p, i) => (s.cable.def.points[i].over ? s.edges[i] : p));
    const end = (order: number[], tail: number): LooseEnd | null => {
      const keep = [];
      for (const i of order) { if (owners[i] !== null && this.broke.has(owners[i]!)) break; if (pts[i]) keep.push(i); }
      return keep.length ? { points: keep.map((i) => pts[i]!), bodies: keep.map((i) => owners[i]), tail } : null;
    };
    const n = pts.length;
    return [
      end(Array.from({ length: s.span + 1 }, (_, i) => i), s.tail[0]),
      end(Array.from({ length: n - s.span - 1 }, (_, i) => n - 1 - i), s.tail[1]),
    ].filter((x): x is LooseEnd => x !== null);
  }

  /** A cable's path through its points in the world now, as the sim takes it: over an edge only where it bends over it. */
  private path(c: Strung, edges = true): Vec3[] {
    const pts = c.def.points.map((p, i): Vec3 => {
      if (p.body === null) return c.local[i];
      const { at, rot } = this.host.pose(p.body);
      return add(at, rotate(rot, c.local[i]));
    });
    return edges ? overEdges(pts, c.def.points.map((p) => p.over ?? false)) : pts;
  }
}

/** A body's moment of inertia about a line through `at` along unit `axis` (its own about its centre, plus m d²). */
function turning(b: RAPIER.RigidBody, at: Vec3, axis: Vec3): number {
  const com = fromV(b.worldCom());
  const m = b.effectiveWorldInvInertia();
  const I = [m.m11, m.m12, m.m13, m.m22, m.m23, m.m33];
  const Ia: Vec3 = [I[0] * axis[0] + I[1] * axis[1] + I[2] * axis[2], I[1] * axis[0] + I[3] * axis[1] + I[4] * axis[2], I[2] * axis[0] + I[4] * axis[1] + I[5] * axis[2]];
  const inv = dot(axis, Ia);
  const r = sub(com, at), off = sub(r, scale(axis, dot(r, axis)));
  return (inv > 1e-12 ? 1 / inv : Infinity) + b.mass() * dot(off, off);
}

/** The velocity of a point fixed to a body. */
function pointVelocity(b: RAPIER.RigidBody, at: Vec3): Vec3 {
  return add(fromV(b.linvel()), cross(fromV(b.angvel()), sub(at, fromV(b.worldCom()))));
}

/** Shortest rotation taking unit vector u onto v. */
function between(u: Vec3, v: Vec3): Quat {
  const d = dot(u, v);
  if (d < -0.999999) {
    const ortho = Math.abs(u[0]) < 0.9 ? normalize(cross(u, [1, 0, 0])) : normalize(cross(u, [0, 1, 0]));
    return [ortho[0], ortho[1], ortho[2], 0];
  }
  const c = cross(u, v);
  const n = trig.hypot(c[0], c[1], c[2], 1 + d);
  return [c[0] / n, c[1] / n, c[2] / n, (1 + d) / n];
}

/** The size of the box around a body's solid parts, in its own frame. */
function bodyBox(b: BodyDef): Vec3 {
  const lo: Vec3 = [Infinity, Infinity, Infinity], hi: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const p of b.parts) {
    if (p.visualOnly) continue;
    const { size, mid } = extent(p.shape), q = quatFromEuler(p.rot);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const c = add(p.at, rotate(q, [mid[0] + sx * size[0], mid[1] + sy * size[1], mid[2] + sz * size[2]]));
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
    }
  }
  return [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
}

/** A shape's half size and middle in its own frame (a geared part's, as the engine has it): the box shards are taken from. */
function extent(shape: Shape): { size: Vec3; mid: Vec3 } {
  const s = solidOf(shape);
  switch (s.kind) {
    case 'box': case 'wedge': return { size: scale(s.size, 0.5), mid: [0, 0, 0] };
    case 'ball': return { size: [s.radius * 0.7, s.radius * 0.7, s.radius * 0.7], mid: [0, 0, 0] };
    case 'cylinder': case 'gear': return { size: [s.radius * 0.7, s.height / 2, s.radius * 0.7], mid: [0, 0, 0] };
    case 'hull': {
      const lo = [0, 1, 2].map((k) => Math.min(...s.points.map((p) => p[k]))), hi = [0, 1, 2].map((k) => Math.max(...s.points.map((p) => p[k])));
      return { size: [0, 1, 2].map((k) => (hi[k] - lo[k]) / 2) as Vec3, mid: [0, 1, 2].map((k) => (hi[k] + lo[k]) / 2) as Vec3 };
    }
  }
}

/** Numbers in [0, 1) that depend only on a name: a hash of it, stepped on. */
function seeded(name: string): () => number {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193);
  return () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h / 4294967296;
  };
}
