//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Carried tools: a pole that pokes, a hook that drags.
//
// A tool is a piece the player carries, out of the world while carried like any other. A push or a pull with it is a
// stroke: it comes into the world at the hand, pointing at what the crosshair is on, a real body that collides with
// everything, and is driven out along that line with at most its force, then back (a pull dips it first, so a hook
// drops behind what it is to catch); then it goes out of the world again, back in the hand. It moves things only by
// touching them: it stops at what it cannot shift and at walls, and a hook drags only what its own shape catches. The
// room runs on through a stroke in steps, as it does after any action.
//
// A tool may be made of pieces: what is welded into a seat on it (a pole's end in another's ferrule) is part of it,
// out of the world with it in the hand and out on its strokes with it, held where it sits on the tool by the seat's
// weld, and the tool's tip is the furthest of its parts and of theirs (see Sim.joinedTo).

import RAPIER from '@dimforge/rapier3d-simd-compat';
import { IDENTITY, add, cross, dot, length, normalize, quatConj, quatMul, rotate, scale, sub, type Quat, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import { joinedReachOf, reachOf } from './builder.ts';
import { TOOL_GROUPS } from './body.ts';
import type { BodyDef, ToolDef } from './types.ts';

export type StrokeKind = 'push' | 'pull';

/** Where a player holds a tool: right of, below and ahead of the eye (metres), as they face. */
export const HAND: Vec3 = [0.2, -0.32, 0.48];
/**
 * The player's eye height, as the controls have it: a solution's strokes are made from this high over the floor, or in a
 * room with a body over the robot's feet (see strokeEye in replay.ts).
 */
export const EYE = 1.6;
/** How fast a tool moves along a stroke (m/s), and how long before the end of a leg it starts to slow (seconds). */
const SPEED = 1.5, EASE = 0.08;
/**
 * A leg of a stroke ends this close to its end (metres); or when it has come no closer by STALL_BY over STALL seconds,
 * held back by something it cannot shift; or after LEG seconds.
 */
const NEAR = 0.005, STALL_BY = 0.003, STALL = 0.25, LEG = 3;
/** Held back on its way out this long (seconds), well within STALL, a stroke has come as far in as it goes. */
const FAR_END = 0.1;
/**
 * How stiffly the drive holds a tool to its speed along a leg, and still across it, in newton-seconds per metre for
 * each newton of its force. Across, it gives way at the tool's force and does not spring back: something that pushes
 * it aside harder than that (a hatch swinging open on its hook) takes it along, as it would a hand.
 */
const GRIP = 10;
/**
 * What the scene queries for a tool meet: what the tool itself meets out on a stroke (see body.ts), everything but the
 * robot's body in a room with one, so a tool held in the hand reaching back through the robot is not in its way. In a
 * room without a body every part meets it.
 */
const MEETS = TOOL_GROUPS;
/** The joint's slides: along the leg, and the two across it. */
const ALONG = RAPIER.JointAxis.LinX, ACROSS = [RAPIER.JointAxis.LinY, RAPIER.JointAxis.LinZ];
/** The engine's motors on each slide of a generic joint, which its own typed joints offer only one of. */
interface AxisMotors {
  jointConfigureMotorModel(joint: number, axis: number, model: number): void;
  jointSetMotorMaxForce(joint: number, axis: number, max: number): void;
  jointConfigureMotorVelocity(joint: number, axis: number, speed: number, factor: number): void;
}

interface Tool { def: BodyDef; tool: ToolDef; body: RAPIER.RigidBody; tip: number }

/** A piece seated on a tool, and part of it (see Sim.joinedTo): its body and engine body, and where it sits in the tool's frame. */
export interface Joined { id: string; def: BodyDef; body: RAPIER.RigidBody; at: Vec3; rot: Quat }

/** A solid part of a tool, or of a piece seated on it: its engine part, and where it sits in the tool's frame. */
interface ToolPart { collider: RAPIER.Collider; at: Vec3; rot: Quat }

/** Out along the line, straight down, back along the line, and back level toward the player. */
type Leg = 'out' | 'dip' | 'back' | 'drag';

interface Stroke {
  t: Tool;
  /** What is seated on the tool, out on the stroke with it. */
  joined: Joined[];
  /** The hand and the line out from it. */
  from: Vec3;
  dir: Vec3;
  /** How far along the line from the hand its origin started, and how far it goes out to. */
  s0: number;
  s1: number;
  legs: Leg[];
  leg: number;
  /** The leg under way: the joint that drives it, where it began, which way it goes and how far. */
  joint: RAPIER.ImpulseJoint | null;
  start: Vec3;
  axis: Vec3;
  goal: number;
  /** Steps into the leg; the nearest it has come to the leg's end, and the step it last came nearer. */
  steps: number;
  best: number;
  bestAt: number;
}

const toV = (v: Vec3) => ({ x: v[0], y: v[1], z: v[2] });
const toQ = (q: Quat) => ({ x: q[0], y: q[1], z: q[2], w: q[3] });
const fromV = (v: { x: number; y: number; z: number }): Vec3 => [v.x, v.y, v.z];
const fromQ = (q: { x: number; y: number; z: number; w: number }): Quat => [q.x, q.y, q.z, q.w];

/** How a tool is turned, held along `dir`: its x axis along it, its y axis as near straight up as that allows. */
export function heldRotation(dir: Vec3): Quat {
  const x = normalize(dir);
  let y = sub([0, 1, 0], scale(x, x[1]));
  if (length(y) < 1e-6) y = sub([1, 0, 0], scale(x, x[0]));
  y = normalize(y);
  const z = cross(x, y);
  // The rotation whose columns are x, y and z.
  const [m00, m10, m20] = x, [m01, m11, m21] = y, [m02, m12, m22] = z;
  const tr = m00 + m11 + m22;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; }
  if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
  return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
}

/** The room's tools, and the stroke under way. A room without a tool has none of this. */
export class Tools {
  private world: RAPIER.World;
  private room: RAPIER.RigidBody;
  private dt: number;
  private tools = new Map<string, Tool>();
  private stroke: Stroke | null = null;
  /** What is seated on a tool, now (see Sim.joinedTo). */
  private joined: (tool: string) => Joined[];

  constructor(world: RAPIER.World, room: RAPIER.RigidBody, dt: number, tools: { def: BodyDef; body: RAPIER.RigidBody }[],
    { joined }: { joined: (tool: string) => Joined[] }) {
    this.world = world;
    this.room = room;
    this.dt = dt;
    this.joined = joined;
    for (const { def, body } of tools) this.tools.set(def.id, { def, tool: def.tool!, body, tip: reachOf(def) });
  }

  /** How far ahead of where it is held a tool's solid parts reach: its own, or with what is seated on it (see joinedReachOf). */
  private tipOf({ tool }: { tool: Tool }): number {
    const seated = this.joined(tool.def.id);
    return seated.length ? joinedReachOf({ tool: tool.def, seated }) : tool.tip;
  }

  /** The tool's solid parts and those of what is seated on it, each where it sits in the tool's frame. */
  private partsOf({ tool }: { tool: Tool }): ToolPart[] {
    const parts: ToolPart[] = [];
    for (const { body, at, rot } of [{ body: tool.body, at: [0, 0, 0] as Vec3, rot: IDENTITY }, ...this.joined(tool.def.id)]) {
      for (let i = 0; i < body.numColliders(); i++) {
        const collider = body.collider(i);
        parts.push({ collider, at: add(at, rotate(rot, fromV(collider.translationWrtParent()!))), rot: quatMul(rot, fromQ(collider.rotationWrtParent()!)) });
      }
    }
    return parts;
  }

  /**
   * A scene query's filter that passes what is seated on the tool, as the query passes the tool itself (by its engine
   * body): undefined while nothing is.
   */
  private passesJoined({ tool }: { tool: Tool }): ((collider: RAPIER.Collider) => boolean) | undefined {
    const seated = this.joined(tool.def.id);
    if (!seated.length) return undefined;
    const handles = new Set(seated.map((piece) => piece.body.handle));
    return (collider) => !handles.has(collider.parent()?.handle ?? -1);
  }

  /** Whether a body is a tool. */
  has(id: string | null): boolean {
    return id !== null && this.tools.has(id);
  }

  /** The tool out in the world on a stroke, or null. */
  get out(): string | null {
    return this.stroke?.t.def.id ?? null;
  }

  /**
   * Whether the stroke under way has come as far in as it goes: past its way out, or still on it but come no closer to
   * its end for FAR_END seconds, held back by what it met (it turns back after STALL).
   */
  get atFarEnd(): boolean {
    const k = this.stroke;
    return !!k && (k.legs[k.leg] !== 'out' || (k.steps - k.bestAt) * this.dt >= FAR_END);
  }

  /**
   * The line a player whose eye is at `eye`, facing `yaw`, holds a tool along: from the hand (HAND) towards `target`,
   * the point the crosshair is on. The hand comes no further out than whatever stands between it and the eye.
   */
  line(eye: Vec3, yaw: number, target: Vec3): { from: Vec3; dir: Vec3 } {
    const forward: Vec3 = [-trig.sin(yaw), 0, -trig.cos(yaw)], right: Vec3 = [trig.cos(yaw), 0, -trig.sin(yaw)];
    const reach = add(add(scale(right, HAND[0]), [0, HAND[1], 0]), scale(forward, HAND[2]));
    const far = length(reach);
    const out = this.stroke?.t;
    const hit = this.world.castRay(new RAPIER.Ray(toV(eye), toV(scale(reach, 1 / far))), far + 0.05, true, undefined, MEETS, undefined, out?.body, out && this.passesJoined({ tool: out }));
    const from = add(eye, scale(reach, hit ? Math.max(0, hit.timeOfImpact - 0.05) / far : 1));
    // A target no further out than the hand is aimed at along the line of sight instead.
    let d = sub(target, from);
    if (length(d) < 0.2 || dot(d, sub(target, eye)) <= 0) d = sub(target, eye);
    return { from, dir: normalize(d) };
  }

  /**
   * Where a tool would start a stroke along the line from `from`: pointing along it, its origin at the hand, or drawn
   * back along the line (as far as its tip coming back to the hand) to stop short of whatever it would reach into.
   * `free` if nothing is in the way of it there: otherwise it cannot be used from here. A tool made of pieces is drawn
   * back no further than there is room for it behind the hand (see roomBehind).
   */
  pose(id: string, from: Vec3, dir: Vec3): { at: Vec3; rot: Quat; s: number; free: boolean } {
    const t = this.tools.get(id)!;
    const rot = heldRotation(dir);
    const tip = Math.max(0, this.tipOf({ tool: t }));
    const parts = this.partsOf({ tool: t }), passes = this.passesJoined({ tool: t });
    const back = passes ? this.roomBehind({ parts, from, dir, rot, most: tip, tool: t, passes }) : tip;
    // Brought forward from where its tip is at the hand (or as far back as there is room for), it stops just short of
    // the first thing it would meet.
    let s = 0;
    const behind = sub(from, scale(dir, back));
    for (const part of back > 0 ? parts : []) {
      const hit = this.world.castShape(toV(add(behind, rotate(rot, part.at))), toQ(quatMul(rot, part.rot)),
        toV(dir), part.collider.shape, 0.003, back, false, undefined, MEETS, undefined, t.body, passes);
      if (hit) s = Math.min(s, hit.time_of_impact - back);
    }
    const at = add(from, scale(dir, s));
    return { at, rot, s, free: this.clear(t, at, rot) };
  }

  /**
   * How far a tool held along the line from `from`, its origin at the hand, could be drawn back toward the player before
   * any of its `parts` met what is behind (up to `most`): a long tool drawn back its whole length from there would reach
   * through the player into a wall behind, and meet it from its far side. What it already reaches into there, nearest
   * the hand ahead of it (the rail or the part it is aimed at, nearer than the tool is long), is what it is drawn back
   * short of, not what it meets behind, so it is passed here: a part inside it would meet it at once, and leave no room.
   */
  private roomBehind({ parts, from, dir, rot, most, tool, passes }: {
    parts: ToolPart[]; from: Vec3; dir: Vec3; rot: Quat; most: number; tool: Tool; passes: ((collider: RAPIER.Collider) => boolean) | undefined;
  }): number {
    const ahead = new Set<number>();
    const reachedAhead = (collider: RAPIER.Collider) => {
      const nearest = collider.projectPoint(toV(from), true);
      if (nearest && dot(sub(fromV(nearest.point), from), dir) > 0) ahead.add(collider.handle);
      return true;
    };
    for (const part of most > 0 ? parts : []) {
      this.world.intersectionsWithShape(toV(add(from, rotate(rot, part.at))), toQ(quatMul(rot, part.rot)), part.collider.shape,
        reachedAhead, undefined, MEETS, undefined, tool.body, passes);
    }
    const passesAhead = (collider: RAPIER.Collider) => !ahead.has(collider.handle) && (passes?.(collider) ?? true);
    let room = most;
    for (const part of most > 0 ? parts : []) {
      const hit = this.world.castShape(toV(add(from, rotate(rot, part.at))), toQ(quatMul(rot, part.rot)),
        toV(scale(dir, -1)), part.collider.shape, 0.003, most, false, undefined, MEETS, undefined, tool.body, passesAhead);
      if (hit) room = Math.min(room, hit.time_of_impact);
    }
    return room;
  }

  /** Nothing but the tool itself, and what is seated on it, is in the way of it at this pose. */
  private clear(t: Tool, at: Vec3, rot: Quat): boolean {
    const passes = this.passesJoined({ tool: t });
    for (const part of this.partsOf({ tool: t })) {
      let hit = false;
      this.world.intersectionsWithShape(toV(add(at, rotate(rot, part.at))), toQ(quatMul(rot, part.rot)), part.collider.shape,
        () => { hit = true; return false; }, undefined, MEETS, undefined, t.body, passes);
      if (hit) return false;
    }
    return true;
  }

  /**
   * How far out along its line from the hand a stroke of the tool `id` takes its tip: as far as the stroke goes (twice
   * with `long`, see start) and the tool's length ahead of where it is held, with what is seated on it.
   */
  tipReach({ id, long }: { id: string; long: boolean }): number {
    const t = this.tools.get(id)!;
    return t.tool.stroke * (long ? 2 : 1) + Math.max(0, this.tipOf({ tool: t }));
  }

  /**
   * Whether a stroke of the tool `id` along the line from `from` would meet anything on its way out: its solid parts
   * swept from where it would start (see pose) as far as the stroke goes. A pull's dip and draw back are not looked at.
   */
  meets({ id, from, dir, long }: { id: string; from: Vec3; dir: Vec3; long: boolean }): boolean {
    const t = this.tools.get(id)!;
    const line = normalize(dir);
    const { at, rot, s } = this.pose(id, from, line);
    const way = t.tool.stroke * (long ? 2 : 1) - s;
    const passes = this.passesJoined({ tool: t });
    for (const part of this.partsOf({ tool: t })) {
      const hit = this.world.castShape(toV(add(at, rotate(rot, part.at))), toQ(quatMul(rot, part.rot)),
        toV(line), part.collider.shape, 0.003, way, false, undefined, MEETS, undefined, t.body, passes);
      if (hit) return true;
    }
    return false;
  }

  /**
   * Begin a stroke of the carried tool `id` along the line from `from`: out `stroke` metres from the hand (twice with
   * `long`) and back (push); or out, straight down by `drop`, and back level toward the player (pull). False, and
   * nothing happens, if the tool cannot be held along that line here. A stroke under way ends first.
   */
  start(id: string, kind: StrokeKind, from: Vec3, dir: Vec3, long: boolean): boolean {
    this.stop();
    const t = this.tools.get(id)!;
    dir = normalize(dir);
    if (length(dir) === 0) return false;
    const p = this.pose(id, from, dir);
    if (!p.free) return false;
    // What is seated on it comes out with it, where it sits on it.
    const joined = this.joined(id);
    for (const { body, at, rot } of [{ body: t.body, at: p.at, rot: p.rot }, ...joined.map((piece) => ({
      body: piece.body, at: add(p.at, rotate(p.rot, piece.at)), rot: quatMul(p.rot, piece.rot),
    }))]) {
      body.setTranslation(toV(at), false);
      body.setRotation(toQ(rot), false);
      body.setLinvel({ x: 0, y: 0, z: 0 }, false);
      body.setAngvel({ x: 0, y: 0, z: 0 }, false);
      // Held up in the hand, it does not sag; and quick and thin, it does not pass through a thin part.
      body.setGravityScale(0, false);
      body.enableCcd(true);
      body.setEnabled(true);
      body.wakeUp();
    }
    const k: Stroke = {
      t, joined, from, dir, s0: p.s, s1: t.tool.stroke * (long ? 2 : 1),
      legs: kind === 'push' ? ['out', 'back'] : ['out', 'dip', 'drag'], leg: -1,
      joint: null, start: p.at, axis: dir, goal: 0, steps: 0, best: 0, bestAt: 0,
    };
    this.stroke = k;
    this.nextLeg(k);
    return true;
  }

  /** Before each step of the world: drive the tool along its leg, and on to the next once it is there or can go no further. */
  step(): void {
    const k = this.stroke;
    if (!k) return;
    const left = k.goal - dot(sub(fromV(k.t.body.translation()), k.start), k.axis);
    if (Math.abs(left) < k.best - STALL_BY) { k.best = Math.abs(left); k.bestAt = k.steps; }
    const stalled = (k.steps - k.bestAt) * this.dt > STALL;
    if (Math.abs(left) < NEAR || stalled || k.steps * this.dt > LEG) { this.nextLeg(k); return; }
    this.drive(k, left);
    k.steps++;
  }

  /** Set the drive to take the tool on along its leg, `left` metres from its end. */
  private drive(k: Stroke, left: number): void {
    const speed = Math.max(-SPEED, Math.min(SPEED, left / EASE));
    (this.world.impulseJoints.raw as unknown as AxisMotors).jointConfigureMotorVelocity(k.joint!.handle, ALONG, speed, GRIP * k.t.tool.maxForce);
  }

  /**
   * Start the stroke's next leg from wherever the tool now is, on a joint to the room that holds how it is turned and
   * whose motors drive it along the leg's way and hold it to the leg's line, each with at most the tool's force. False
   * once there is no leg left.
   */
  private nextLeg(k: Stroke): boolean {
    if (k.joint) this.world.removeImpulseJoint(k.joint, true);
    k.joint = null;
    const b = k.t.body;
    const at = fromV(b.translation()), rot = fromQ(b.rotation());
    const along = dot(sub(at, k.from), k.dir);
    // Level toward the player, as a hook is dragged: back to where it started, and at least a stroke's length (it may
    // have started close to what it is to catch). Aimed straight down, there is no level way back: back up the line.
    const level = normalize([k.dir[0], 0, k.dir[2]]);
    while (++k.leg < k.legs.length) {
      const leg = k.legs[k.leg] === 'drag' && length(level) === 0 ? 'back' : k.legs[k.leg];
      const [axis, goal]: [Vec3, number] = leg === 'out' ? [k.dir, k.s1 - along] : leg === 'dip' ? [[0, -1, 0], k.t.tool.drop]
        : leg === 'back' ? [scale(k.dir, -1), along - k.s0]
        : [scale(level, -1), Math.max(dot(sub(at, k.from), level) - k.s0 * dot(k.dir, level), k.s1 * dot(k.dir, level))];
      if (goal < NEAR) continue;
      const frame = heldRotation(axis);
      const turns = RAPIER.JointAxesMask.AngX | RAPIER.JointAxesMask.AngY | RAPIER.JointAxesMask.AngZ;
      const j = this.world.createImpulseJoint(RAPIER.JointData.generic(toV(at), { x: 0, y: 0, z: 0 }, toV(axis), turns), this.room, b, true);
      j.setFrameX1(toQ(frame));
      j.setFrameX2(toQ(quatMul(quatConj(rot), frame)));
      // It meets the room's floor and walls like anything else.
      j.setContactsEnabled(true);
      const max = k.t.tool.maxForce, motors = this.world.impulseJoints.raw as unknown as AxisMotors;
      for (const slide of [ALONG, ...ACROSS]) {
        motors.jointConfigureMotorModel(j.handle, slide, RAPIER.MotorModel.ForceBased);
        motors.jointSetMotorMaxForce(j.handle, slide, max);
      }
      for (const slide of ACROSS) motors.jointConfigureMotorVelocity(j.handle, slide, 0, GRIP * max);
      Object.assign(k, { joint: j, start: at, axis, goal, steps: 0, best: goal, bestAt: 0 });
      this.drive(k, goal);
      return true;
    }
    this.stop();
    return false;
  }

  /** End the stroke under way, if any: the tool goes out of the world, back into the hand. */
  stop(): void {
    const k = this.stroke;
    if (!k) return;
    if (k.joint) this.world.removeImpulseJoint(k.joint, true);
    for (const { body, def } of [k.t, ...k.joined]) {
      body.setEnabled(false);
      body.setGravityScale(1, false);
      body.enableCcd(def.ccd);
    }
    this.stroke = null;
  }
}
