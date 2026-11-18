//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Blocks that tip, in a room with a body (see body.ts): a box given `tips` (newtons) stands on one of its faces, and the
// robot walking into one of its upright faces hard enough turns it over, a quarter turn about the bottom edge on that
// face's far side, onto the next place along, as a heavy die is tipped over its edge: never slid, and never turned on a
// corner. The core turns it, not the engine's contacts: it is a fixed body, which nothing pushes, and the core puts it at
// each pose of its quarter turn in turn, over TIP_STEPS steps, as a clicked joint is driven to its stop. It lands exactly
// one face down and exactly a quarter turn round: where it stands is worked out afresh from how it lies (which whole axis
// of its yard each of its own axes points along) and how many of its own half sizes it has gone along the yard each way,
// never from where the engine last had it, so a tip and the tip back put it exactly where it was, and a long run of tips
// never drifts.
//
// Which face: of its upright faces, the one whose normal is nearest the way the robot pushes it (the contact's normal,
// level, as body.ts pushes anything). How hard: the robot's push against anything that does not give (PUSH, 150 N) times
// how squarely it walks into that face, so walking straight in pushes 150 N and brushing past along the face hardly
// any. At least `tips` (at most MOST_TIPS, so that a person can aim it), the block tips, from the next step.
//
// It does not tip into anything. Before it sets off its quarter turn is tried, every 3 degrees of it and all it sweeps
// between (see sweep): where the block would meet a part on the way (a wall, a planter, another block, a piece set down
// on it or against its far side) or the robot, where the robot stands over where it would come down, or where it would
// come down over nothing fixed as high as where it stands, it stays where it is. While it turns, nothing is put down in
// its way, and the robot does not walk into or over where it is coming down; and as the block turns away from the face it
// was pushed on, nothing of it comes back at the robot behind it, which follows it on and is never caught in it. The
// robot never stands on one (see Body.overTipping). One tip at a time: until a block is down, walking into any block that
// tips does nothing, and walking on into the face the block has turned toward the robot tips it again.
//
// Everything follows from where the robot walks and the step it came at, so a recording plays it again exactly, and the
// reset builds every block back where it stood.

import RAPIER from '@dimforge/rapier3d-simd-compat';
import { IDENTITY, add, cross, dot, length, quatAxisAngle, quatConj, quatFromEuler, quatMul, rotate, scale, sub, type Quat, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import { PUSH, STEP, type Body } from './body.ts';
import { buildBounds } from './bounds.ts';
import type { BodyDef, RoomDesc } from './types.ts';

/** How many steps a tip takes: half a second, from the step it sets off to the step it is down. */
export const TIP_STEPS = 30;
/**
 * The most a block's `tips` may be (newtons): a walk within 21° of square into a face pushes that much. More, and only a
 * walk square to a hair would tip it, which no person can aim.
 */
export const MOST_TIPS = 140;
/**
 * How many poses along its quarter turn a block is tried at, before it sets off, for what is in its way: one every 3°,
 * and between each two all that it sweeps through (see sweep).
 */
const TRIES = 30;
/**
 * How far inside its faces a block is tried for parts in its way (metres): what only touches it, the flag it stands on
 * and the flags beside it, is not in its way.
 */
const HAIR = 0.005;
/**
 * The most a block may come down above what is fixed under where it lands (metres): any further, it would hang there,
 * and what is not fixed (a crate, a board) could move away from under it.
 */
const LANDING = 0.01;
/** How far off upright (radians) a block may be built and still stand on a face: it is set square on that face. */
const UPRIGHT = (0.5 * Math.PI) / 180;
/** How high over where a block is coming down the robot is kept out (metres): to above any room's ceiling. */
const OVERHEAD = 20;
/** The yard's up, and the world's middle, where a sweep's corners are given from. */
const UP: Vec3 = [0, 1, 0];
const ORIGIN = { x: 0, y: 0, z: 0 };

const toVector = (v: Vec3) => ({ x: v[0], y: v[1], z: v[2] });
const toRotation = (q: Quat) => ({ x: q[0], y: q[1], z: q[2], w: q[3] });

/** Where a block stands and how it is turned. */
interface Pose { at: Vec3; rot: Quat }

/**
 * How a block lies in its yard: where each of its own axes x, y and z points, each a whole axis of the yard (the columns
 * of a turn by quarter turns); and how far it stands from where it was built along the yard's x and along its z, each as
 * a count of half of each of its own sizes (their sum, each count times its half size, is the distance).
 */
interface Lie { axes: [Vec3, Vec3, Vec3]; halves: [Vec3, Vec3] }

/** A block that tips, as the room has it. */
interface Block {
  id: string;
  engine: RAPIER.RigidBody;
  /** Its box's size along its own axes. */
  size: Vec3;
  /** How hard (newtons) a walk into one of its upright faces must push to tip it. */
  force: number;
  /** Its yard: the turn about the vertical its tips go along the x and z of, as it was built. */
  yaw: Quat;
  /** The point on the ground under its middle where it was built. */
  origin: Vec3;
  lie: Lie;
  /** Its box a HAIR smaller each way (see HAIR). */
  inside: RAPIER.Cuboid;
}

/** A tip under way: the block, where it set off from, the edge it turns about, and how it lies and stands once down. */
interface Tip {
  block: Block;
  from: Pose;
  /** A point on the edge it turns about, and that edge's direction, the way it turns about it. */
  pivot: Vec3;
  axis: Vec3;
  to: Lie;
  landing: Pose;
  /** Where it comes down and all above it, which the robot keeps out of while it turns (see Body.keepingClear). */
  overLanding: { shape: RAPIER.Shape; at: Vec3; rot: Quat };
  /** How many steps it has been under way. */
  step: number;
}

/** What tipping reads of the room. */
export interface TippingHost {
  /** The engine body of a body, by name. */
  engine: ({ id }: { id: string }) => RAPIER.RigidBody;
  /** The robot's body: a room with a block that tips has one. */
  body: Body | null;
  /** Whether any solid part but `except`'s (the robot's capsule among them) overlaps `shape` at this pose, where every part is now. */
  overlaps: ({ shape, at, rot, except }: { shape: RAPIER.Shape; at: Vec3; rot: Quat; except: RAPIER.RigidBody }) => boolean;
  /** How far straight down from `from` the first fixed part is, up to `most` metres; null if none. */
  drop: ({ from, most }: { from: Vec3; most: number }) => number | null;
}

/** A turn by quarter turns, from where it takes each axis (its columns, whole numbers), as a quaternion. */
function quatOfColumns({ columns }: { columns: [Vec3, Vec3, Vec3] }): Quat {
  // Row and column of the turn's matrix; worked from the largest of the quaternion's parts, four times which is `fourfold`.
  const [[m00, m10, m20], [m01, m11, m21], [m02, m12, m22]] = columns;
  const trace = m00 + m11 + m22;
  if (trace > 0) {
    const fourfold = 2 * Math.sqrt(1 + trace);
    return [(m21 - m12) / fourfold, (m02 - m20) / fourfold, (m10 - m01) / fourfold, fourfold / 4];
  }
  if (m00 >= m11 && m00 >= m22) {
    const fourfold = 2 * Math.sqrt(1 + m00 - m11 - m22);
    return [fourfold / 4, (m01 + m10) / fourfold, (m02 + m20) / fourfold, (m21 - m12) / fourfold];
  }
  if (m11 >= m22) {
    const fourfold = 2 * Math.sqrt(1 + m11 - m00 - m22);
    return [(m01 + m10) / fourfold, fourfold / 4, (m12 + m21) / fourfold, (m02 - m20) / fourfold];
  }
  const fourfold = 2 * Math.sqrt(1 + m22 - m00 - m11);
  return [(m02 + m20) / fourfold, (m12 + m21) / fourfold, fourfold / 4, (m10 - m01) / fourfold];
}

/** Which of a block's own axes points along the yard's axis `yardAxis` (0, 1 or 2) as it lies. */
const ownAxisAlong = ({ lie, yardAxis }: { lie: Lie; yardAxis: number }): number => lie.axes.findIndex((axis) => axis[yardAxis] !== 0);

/** Where a block lying so stands, and how it is turned. */
function poseOf({ block, lie }: { block: Pick<Block, 'size' | 'yaw' | 'origin'>; lie: Lie }): Pose {
  const height = block.size[ownAxisAlong({ lie, yardAxis: 1 })];
  const level = rotate(block.yaw, [dot(lie.halves[0], block.size) / 2, 0, dot(lie.halves[1], block.size) / 2]);
  return {
    at: [block.origin[0] + level[0], block.origin[1] + height / 2, block.origin[2] + level[2]],
    rot: quatMul(block.yaw, quatOfColumns({ columns: lie.axes })),
  };
}

/**
 * How a block lies once tipped over `toward` (a whole level axis of its yard, the way it goes): turned a quarter turn about
 * the level line across that way, its top going that way; and on by half its size that way and half its height.
 */
function tipped({ lie, toward }: { lie: Lie; toward: Vec3 }): Lie {
  const across = cross(UP, toward);
  // A quarter turn about `across`: each axis to its part along it, and on round it. All whole numbers, so exact.
  const turn = (axis: Vec3): Vec3 => add(scale(across, dot(across, axis)), cross(across, axis)).map((value) => value || 0) as Vec3;
  const yardAxis = toward[0] !== 0 ? 0 : 2, way = toward[yardAxis];
  const halves: [Vec3, Vec3] = [[...lie.halves[0]], [...lie.halves[1]]];
  // The counts along the way it goes: along the yard's x, or its z.
  const halvesThatWay = yardAxis === 0 ? halves[0] : halves[1];
  halvesThatWay[ownAxisAlong({ lie, yardAxis })] += way;
  halvesThatWay[ownAxisAlong({ lie, yardAxis: 1 })] += way;
  return { axes: lie.axes.map(turn) as [Vec3, Vec3, Vec3], halves };
}

/** Where the corners of a block's box are at a pose, `inset` inside its faces. */
function cornersAt({ size, pose, inset }: { size: Vec3; pose: Pose; inset: number }): Vec3[] {
  const corners: Vec3[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    corners.push(add(pose.at, rotate(pose.rot, [x * (size[0] / 2 - inset), y * (size[1] / 2 - inset), z * (size[2] / 2 - inset)])));
  }
  return corners;
}

/**
 * All a block's box (`inset` inside its faces) sweeps through turning from one pose to the next about its edge: the convex
 * hull of its corners at both, given where they are in the room (its pose the room's middle, unturned). Its corners go
 * round arcs, which bow out past the hull's edges by under a quarter of a millimetre at 3° apart; tried only at the poses,
 * the box would miss a thin part its corner passes through between them by up to half the 3.7 cm a 50 cm die's corner
 * goes.
 */
function sweep({ size, from, to, inset }: { size: Vec3; from: Pose; to: Pose; inset: number }): RAPIER.ConvexPolyhedron {
  return new RAPIER.ConvexPolyhedron(new Float32Array([...cornersAt({ size, pose: from, inset }), ...cornersAt({ size, pose: to, inset })].flat()), null);
}

/**
 * How a block built turned `rot` stands: its yard, the turn about the vertical that takes the yard's x to the first of its
 * own level axes; and how it lies in that yard, each of its axes taken to the whole axis of the yard it is nearest. Null
 * if none of its axes is within UPRIGHT of upright: it does not stand on a face.
 */
function standing({ rot }: { rot: Quat }): { yaw: Quat; axes: [Vec3, Vec3, Vec3] } | null {
  const images = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((axis) => rotate(rot, axis));
  const upright = images.findIndex((image) => Math.abs(image[1]) > trig.cos(UPRIGHT));
  if (upright < 0) return null;
  const level = images[upright === 0 ? 1 : 0];
  const yaw = quatAxisAngle(UP, trig.atan2(-level[2], level[0]));
  const axes = images.map((image) => rotate(quatConj(yaw), image).map((value) => Math.round(value) || 0)) as [Vec3, Vec3, Vec3];
  return { yaw, axes };
}

export class Tipping {
  private readonly host: TippingHost;
  private readonly blocks: Block[];
  /** The tip under way, until the step after the block is down; null while every block stands still. */
  private tip: Tip | null = null;

  /** Tipping for a room with a block that tips; null in any other room. */
  static of({ desc, host }: { desc: RoomDesc; host: TippingHost }): Tipping | null {
    return desc.bodies.some((def) => def.tips !== undefined) ? new Tipping({ desc, host }) : null;
  }

  private constructor({ desc, host }: { desc: RoomDesc; host: TippingHost }) {
    this.host = host;
    this.blocks = desc.bodies.filter((def) => def.tips !== undefined).map((def) => {
      const size = boxOf({ def }), stands = standing({ rot: quatFromEuler(def.rot) });
      if (!size || !stands) throw new Error(`${def.id} tips but is not one solid box about its origin standing on a face (see tippingProblems)`);
      const lie: Lie = { axes: stands.axes, halves: [[0, 0, 0], [0, 0, 0]] };
      const height = size[ownAxisAlong({ lie, yardAxis: 1 })];
      const block: Block = {
        id: def.id, engine: host.engine({ id: def.id }), size, force: def.tips!, yaw: stands.yaw,
        origin: [def.at[0], def.at[1] - height / 2, def.at[2]], lie,
        inside: new RAPIER.Cuboid(size[0] / 2 - HAIR, size[1] / 2 - HAIR, size[2] / 2 - HAIR),
      };
      // Set square on its face where it was built, as it stands from now on.
      this.put({ block, pose: poseOf({ block, lie }) });
      return block;
    });
  }

  /** Whether a block is on its way over: from the step it sets off until the step after it is down. */
  get busy(): boolean {
    return this.tip !== null;
  }

  /**
   * Whether a shape at this pose (a piece about to be set down or nudged there) is clear of the block under way, all it
   * has still to sweep through until it is down: nothing is put in its way as it turns. Clear when no block tips.
   */
  outOfTheWay({ shape, at, rot }: { shape: RAPIER.Shape; at: Vec3; rot: Quat }): boolean {
    const tip = this.tip;
    if (!tip || tip.step >= TIP_STEPS) return true;
    const poses = this.wayOver({ tip, from: turnedAt({ step: tip.step }) });
    return poses.slice(1).every((pose, index) =>
      !sweep({ size: tip.block.size, from: poses[index], to: pose, inset: HAIR }).intersectsShape(ORIGIN, toRotation(IDENTITY), shape, toVector(at), toRotation(rot)));
  }

  /**
   * One step, before the robot moves: the tip under way goes on (or, the step after it came down, is over); else a block
   * the robot walked into hard enough over its last step, whose way over is clear, sets off. And the robot keeps out of
   * where the block under way is coming down, and all above it.
   */
  step(): void {
    const body = this.host.body;
    if (this.tip) {
      // Down since the last step: a walk into it counts from now on.
      if (this.tip.step === TIP_STEPS) this.tip = null;
      else this.drive({ tip: this.tip });
    } else if (body) {
      for (const lean of body.leaning) {
        const tip = this.setOff({ lean });
        if (!tip) continue;
        this.tip = tip;
        this.drive({ tip });
        break;
      }
    }
    if (body) body.keepingClear = this.tip ? [this.tip.overLanding] : [];
  }

  /** The tip under way, a step on: turned that much further about its edge, and on its last step, down exactly. */
  private drive({ tip }: { tip: Tip }): void {
    tip.step++;
    if (tip.step < TIP_STEPS) {
      this.put({ block: tip.block, pose: this.turnedBy({ tip, radians: turnedAt({ step: tip.step }) }) });
      return;
    }
    tip.block.lie = tip.to;
    this.put({ block: tip.block, pose: tip.landing });
  }

  /** Where a block on its way over is, turned `radians` about its edge from where it set off. */
  private turnedBy({ tip, radians }: { tip: Pick<Tip, 'from' | 'pivot' | 'axis'>; radians: number }): Pose {
    const turn = quatAxisAngle(tip.axis, radians);
    return { at: add(tip.pivot, rotate(turn, sub(tip.from.at, tip.pivot))), rot: quatMul(turn, tip.from.rot) };
  }

  /**
   * The poses a tip goes through from `from` radians round (0 where it set off) to where it is down: there, every 3°
   * past it, and down, the last exactly as it lands.
   */
  private wayOver({ tip, from }: { tip: Tip; from: number }): Pose[] {
    const poses = [from === 0 ? tip.from : this.turnedBy({ tip, radians: from })];
    for (let index = 1; index < TRIES; index++) {
      const radians = (Math.PI / 2) * (index / TRIES);
      if (radians > from) poses.push(this.turnedBy({ tip, radians }));
    }
    poses.push(tip.landing);
    return poses;
  }

  /**
   * Put a block at a pose, where the engine has it from its next step on: a fixed body, it is moved only so.
   */
  private put({ block, pose }: { block: Block; pose: Pose }): void {
    block.engine.setTranslation(toVector(pose.at), false);
    block.engine.setRotation(toRotation(pose.rot), false);
  }

  /**
   * The tip a lean on a block sets off, if it leaned hard enough and the block's way over is clear: over the edge on the
   * far side of the upright face nearest the way it pushed. Null if not.
   */
  private setOff({ lean }: { lean: Body['leaning'][number] }): Tip | null {
    const block = this.blocks.find((each) => each.engine.handle === lean.body.handle);
    if (!block) return null;
    // The face: the yard's level axis nearest the way it pushed, in the block's yard; it goes over that way.
    const pushed = rotate(quatConj(block.yaw), lean.along);
    const toward: Vec3 = Math.abs(pushed[0]) >= Math.abs(pushed[2]) ? [Math.sign(pushed[0]), 0, 0] : [0, 0, Math.sign(pushed[2])];
    const inward = rotate(block.yaw, toward);
    const walking = trig.hypot(lean.stride[0], lean.stride[2]);
    if (!(walking > 0) || PUSH * (dot(lean.stride, inward) / walking) < block.force - 1e-6) return null;
    const from = poseOf({ block, lie: block.lie });
    const yardAxis = toward[0] !== 0 ? 0 : 2;
    const reach = block.size[ownAxisAlong({ lie: block.lie, yardAxis })] / 2;
    const height = block.size[ownAxisAlong({ lie: block.lie, yardAxis: 1 })];
    const to = tipped({ lie: block.lie, toward });
    const landing = poseOf({ block, lie: to });
    // Where it comes down and all above it: its footprint there, along its yard's x and z, from its foot up.
    const [acrossX, high, acrossZ] = [0, 1, 2].map((each) => block.size[ownAxisAlong({ lie: to, yardAxis: each })]);
    const overLanding = {
      shape: new RAPIER.Cuboid(acrossX / 2, OVERHEAD / 2, acrossZ / 2),
      at: [landing.at[0], landing.at[1] - high / 2 + OVERHEAD / 2, landing.at[2]] as Vec3, rot: block.yaw,
    };
    const tip: Tip = {
      block, from, to, landing, overLanding, step: 0,
      pivot: [from.at[0] + inward[0] * reach, from.at[1] - height / 2, from.at[2] + inward[2] * reach],
      axis: rotate(block.yaw, cross(UP, toward)),
    };
    return this.clearWay({ tip }) ? tip : null;
  }

  /**
   * Whether a tip's way over is clear: where it comes down first, a hair inside its faces, as most ways over are blocked
   * there; the robot not over where it comes down; and then all the block sweeps through every 3° (see sweep), a hair
   * inside its faces, in the way of no part, the robot among them; and something fixed under where it comes down, no
   * further below it than LANDING.
   */
  private clearWay({ tip }: { tip: Tip }): boolean {
    const { block } = tip;
    if (this.host.overlaps({ shape: block.inside, at: tip.landing.at, rot: tip.landing.rot, except: block.engine })) return false;
    const robot = this.host.body, over = tip.overLanding;
    if (robot && over.shape.intersectsShape(toVector(over.at), toRotation(over.rot), robot.collider.shape, robot.rigid.translation(), robot.rigid.rotation())) return false;
    const poses = this.wayOver({ tip, from: 0 });
    for (let index = 1; index < poses.length; index++) {
      const swept = sweep({ size: block.size, from: poses[index - 1], to: poses[index], inset: HAIR });
      if (this.host.overlaps({ shape: swept, at: [0, 0, 0], rot: IDENTITY, except: block.engine })) return false;
    }
    const height = block.size[ownAxisAlong({ lie: tip.to, yardAxis: 1 })];
    const below = this.host.drop({ from: tip.landing.at, most: height / 2 + LANDING });
    return below !== null;
  }
}

/** How far round a tip has turned (radians) after `step` of its steps: eased in and out, as a block heaved up onto its edge goes over and settles. */
function turnedAt({ step }: { step: number }): number {
  const share = step / TIP_STEPS;
  return (Math.PI / 2) * share * share * (3 - 2 * share);
}

/**
 * What would stop a block that tips working: a room without a body to walk into it; a force not above 0, or more than
 * MOST_TIPS; a block fixed, carried, or joined, tied or seated to anything; not one solid box about its origin, square to
 * it; not standing on a face; a face no higher than a step, which the robot would climb rather than tip it; or not
 * standing on something fixed (the floor, or a fixed part's top under its middle, within LANDING below its foot), sunk
 * into it or hanging over it.
 */
export function tippingProblems({ desc }: { desc: RoomDesc }): string[] {
  const problems: string[] = [];
  for (const def of desc.bodies) {
    if (def.tips === undefined) continue;
    const name = `${def.id} tips`;
    if (!desc.body) problems.push(`${name} in a room without a body (body: true) to walk into it`);
    if (!(def.tips > 0) || def.tips > MOST_TIPS) {
      problems.push(`${name} at ${def.tips} N: give it more than 0 and no more than ${MOST_TIPS} N, what a walk within 21° of square into a face pushes`);
    }
    if (def.fixed || def.carry) problems.push(`${name} but is ${def.fixed ? 'fixed' : 'carried'}`);
    const tied = desc.joints.some((joint) => joint.a === def.id || joint.b === def.id) || desc.cables.some((cable) => cable.points.some((point) => point.body === def.id))
      || desc.seats.some((seat) => seat.body === def.id || seat.holding === def.id);
    if (tied) problems.push(`${name} with something joined, tied or seated to it`);
    const size = boxOf({ def }), stands = standing({ rot: quatFromEuler(def.rot) });
    if (!size) problems.push(`${name} but is not one solid box about its origin, square to it (parts only drawn may be more)`);
    else if (!stands) problems.push(`${name} but does not stand on a face: turn it by quarter turns but about the vertical`);
    else if (Math.min(...size) <= STEP) problems.push(`${name} but is ${Math.min(...size)} m across a face, no higher than the robot steps up (${STEP} m), so it would climb it`);
    else problems.push(...footingProblems({ desc, def, name, height: size[stands.axes.findIndex((axis) => axis[1] !== 0)] }));
  }
  return problems;
}

/**
 * What is wrong with what a block that tips, `height` high, stands on where it is built: it must stand on the floor or on
 * a fixed part's top under its middle (a flag, a dais), within LANDING below its foot, not sunk into either; a part that
 * moves (a loose board) holds nothing up, as where it lands (see clearWay).
 */
function footingProblems({ desc, def, name, height }: { desc: RoomDesc; def: BodyDef; name: string; height: number }): string[] {
  const foot = def.at[1] - height / 2;
  // The tops of the floor and of each fixed part under its middle.
  const tops = [0];
  for (const other of desc.bodies) {
    if (!other.fixed || other.id === def.id) continue;
    for (const otherPart of other.parts) {
      if (otherPart.visualOnly) continue;
      const { min, max } = buildBounds({ ...other, parts: [otherPart] });
      if (min[0] <= def.at[0] && def.at[0] <= max[0] && min[2] <= def.at[2] && def.at[2] <= max[2] && min[1] < foot + height) tops.push(max[1]);
    }
  }
  if (tops.some((top) => top > foot + HAIR)) return [`${name} but is sunk into what is under it: stand its foot (${foot.toFixed(3)} m up) on the floor or a fixed part's top`];
  if (!tops.some((top) => top >= foot - LANDING)) return [`${name} but stands on nothing fixed: its foot is ${foot.toFixed(3)} m up, over nothing fixed within ${LANDING} m`];
  return [];
}

/** The size of a block's one solid part, a box at its origin square to it; null if it has other solid parts, or none. */
function boxOf({ def }: { def: BodyDef }): Vec3 | null {
  const solid = def.parts.filter((bodyPart) => !bodyPart.visualOnly);
  if (solid.length !== 1 || solid[0].shape.kind !== 'box') return null;
  const square = length(solid[0].at) === 0 && solid[0].rot.every((angle) => angle === 0);
  return square ? solid[0].shape.size : null;
}
