//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The player's body, in a room that has one (`body: true` in its file): the robot a person sees in mirrors, and its ball
// below the eye looking down, made solid. Elsewhere it is only drawn, and nothing in the room feels it.
//
// It stands on whatever is under it and presses on it with its weight, and the weight of the piece it carries; it rides
// whatever it stands on as that moves (a lift, a tipping board, a cart); it steps up onto an edge up to STEP high and
// walks up a slope up to CLIMB; it pushes a body it walks into with up to PUSH, and leans on a block that tips, which
// the room turns over (see tipping.ts); and it stops a beam as any solid does.
// Whatever moves into it cannot shift it: a ball rolls up against it and stops, a gate swinging shut stalls on it, and a
// lift coming down stops on its head. It is the same in every room, so a person learns it once: it weighs MASS and is a
// capsule HEIGHT tall and RADIUS round, the size of the robot drawn.
//
// It moves only as the room steps: walking at the velocity it was last told (a person's keys, an agent's steps), or
// toward a point until it gets there (a solution's `walk`). Both are actions the recording keeps, so a room with a body
// plays again exactly; neither counts as one, as walking never has.
//
// It has no heading of its own, being round: which way the player faces is the player's. But it keeps how far what it
// rides turns about the vertical each step (`turned`), so that in a room that asks (`turnsWithRide`) the player's
// heading turns with a turntable it stands on, as the room steps, and so alike for everyone who plays the room again.

import RAPIER from '@dimforge/rapier3d-simd-compat';
import { add, cross, dot, length, quatConj, quatMul, rotate, scale, sub, twistAngle, type Quat, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';

/** What it weighs (kg), how tall it stands and how round it is (metres): the robot as drawn, its head 1.78 m up. */
export const MASS = 60, HEIGHT = 1.78, RADIUS = 0.26;
/** How fast it walks (m/s), as a person's keys walk, and how much faster with Shift. */
export const WALK = 3.1, FAST = 1.8;
/** The highest edge it steps up onto (metres), and the steepest slope it walks up (radians). */
export const STEP = 0.3, CLIMB = (40 * Math.PI) / 180;
/** The most it pushes a body it walks into (newtons). */
export const PUSH = 150;
/**
 * How far it reaches to click, take, put down or push a piece, from its eye (metres): in every room, with a body or
 * without, the player holds to it (see Player.reaches). A room with a body may give it a reach of its own (RoomFile.reach,
 * `out` and `up`, each at most this), which the room holds every such action to, from where the body stands (see
 * Sim.inReach).
 */
export const REACH = 8;
/**
 * In a room with a reach of its own, how far below its feet it reaches (metres): enough for a thin piece lying on what it
 * stands on (a ring 2 cm thick, a plate), whatever gap the controller keeps under its feet, and for a shallow seat; not
 * for what lies on the floor beside a crate it stands on, nor down in a pit, which it must step down to.
 */
export const REACH_BELOW = 0.05;
/** How close a walk toward a point comes before it stops there (metres). */
export const ARRIVE = 0.02;
/** The gap the controller keeps between it and everything else, and how far down it keeps to the ground (metres). */
const GAP = 0.01, SNAP = 0.1;
/**
 * How far above where it would be it looks down from for what it stands on, so that it comes back up out of a lift
 * that has come up a little into it (metres).
 */
const LIFT = 0.05;
/** Slower than this (m/s) it is standing still, for whether the room is at rest. */
const STILL = 0.06;
/**
 * A part that moves, met further than this from straight under its feet (radians), it does not stand on: a ball rolled
 * up against its legs or under its round foot, which would carry it off. A crate it is stepping up onto or walking off
 * it keeps to wherever its round foot meets the crate's edge (see support); walked on past one, it comes off.
 */
const SIDELONG = CLIMB;
/**
 * A fixed part, met further than this from straight under its feet (radians), it does not stand on either: a wall's
 * face it is pressed against, which it would otherwise climb a little each step. A step's edge it rests its round foot
 * on it meets nearer straight under.
 */
const EDGE = (78 * Math.PI) / 180;
/** Stepping up, how far inside the edge it walked into it looks for the top it would stand on (metres). */
const INSIDE = 0.05;
/** The least it goes on, stepping up, onto the step: less, and there is no room on it to stand (metres). */
const ONWARD = 0.02;
/** How far past the edge a moving part's top must run on flat for it to step onto it: a foot's length (metres). */
const FOOT = 0.15;
/** How many steps it spares a body it has stepped off, or walked out of (see Body.sparing): a sixth of a second. */
const SPARE = 10;
/** How far a moving part must have come into it for it to be caught in it, and walk out of it (metres). */
const CAUGHT = 0.01;
/** Half the length of the capsule's straight part: its two round ends make up the rest of its height. */
const HALF = (HEIGHT - 2 * RADIUS) / 2;
/**
 * The groups its capsule belongs to and meets, so that a tool out on a stroke from its hand passes through it rather
 * than being held back by the arm that holds it (see tools.ts).
 */
export const BODY_GROUP = 0x0002, TOOL_GROUP = 0x0004;
const groups = (member: number, meets: number) => ((member & 0xffff) << 16) | (meets & 0xffff);
export const BODY_GROUPS = groups(BODY_GROUP, 0xffff & ~TOOL_GROUP), TOOL_GROUPS = groups(TOOL_GROUP, 0xffff & ~BODY_GROUP);

/** What it stands on: the engine body, the part, and the point where it touches. */
export interface Ground { body: RAPIER.RigidBody; collider: RAPIER.Collider; at: Vec3 }

const fromVector = (v: RAPIER.Vector): Vec3 => [v.x, v.y, v.z];
const toVector = (v: Vec3) => ({ x: v[0], y: v[1], z: v[2] });
const toRotation = (q: Quat) => ({ x: q[0], y: q[1], z: q[2], w: q[3] });

/** The velocity of a body's point `at`, from how fast it moves and turns. */
function pointVelocity({ body, at }: { body: RAPIER.RigidBody; at: Vec3 }): Vec3 {
  const lever = sub(at, fromVector(body.worldCom()));
  return add(fromVector(body.linvel()), cross(fromVector(body.angvel()), lever));
}

/** A point given in a body's frame, where it is in the world now. */
function worldPoint({ body, local }: { body: RAPIER.RigidBody; local: Vec3 }): Vec3 {
  const turn = body.rotation();
  return add(fromVector(body.translation()), rotate([turn.x, turn.y, turn.z, turn.w], local));
}

/** A point in the world, in a body's frame as it stands now. */
function localPoint({ body, at }: { body: RAPIER.RigidBody; at: Vec3 }): Vec3 {
  const turn = body.rotation();
  return rotate([-turn.x, -turn.y, -turn.z, turn.w], sub(at, fromVector(body.translation())));
}

/** How a body is turned now, as a quaternion (x, y, z, w). */
function turnOf({ body }: { body: RAPIER.RigidBody }): Quat {
  const turn = body.rotation();
  return [turn.x, turn.y, turn.z, turn.w];
}

/**
 * How far a body turned about the vertical going from being turned `from` to being turned `to` (radians, the way a
 * yaw turns: anticlockwise seen from above): the twist about the room's up of the turn between them, so a turntable's
 * turn counts in full and a board tipping or a wheel rolling about a level axis counts nothing.
 */
export function turnAboutUp({ from, to }: { from: Quat; to: Quat }): number {
  return twistAngle(quatMul(to, quatConj(from)), [0, 1, 0]);
}

/** How much a body's point `at` gives along the unit direction `along` to an impulse there: its inverse mass at that point. */
function yielding({ body, at, along }: { body: RAPIER.RigidBody; at: Vec3; along: Vec3 }): number {
  const twist = cross(sub(at, fromVector(body.worldCom())), along);
  // Read the inertia after the centre of mass, and copy it out: the engine hands both back in one buffer.
  const inertia = body.effectiveWorldInvInertia();
  const [m11, m12, m13, m22, m23, m33] = [inertia.m11, inertia.m12, inertia.m13, inertia.m22, inertia.m23, inertia.m33];
  const turned: Vec3 = [m11 * twist[0] + m12 * twist[1] + m13 * twist[2], m12 * twist[0] + m22 * twist[1] + m23 * twist[2], m13 * twist[0] + m23 * twist[1] + m33 * twist[2]];
  return body.invMass() + dot(twist, turned);
}

/**
 * The impulse that brings a body's point `at` up to `speed` along the level unit direction `along`, as far as `most`
 * allows: none if it already goes that fast.
 */
function pushImpulse({ body, at, along, speed, most }: { body: RAPIER.RigidBody; at: Vec3; along: Vec3; speed: number; most: number }): number {
  const short = speed - dot(pointVelocity({ body, at }), along);
  if (short <= 0) return 0;
  const gives = yielding({ body, at, along });
  return gives > 0 ? Math.min(most, short / gives) : 0;
}

export class Body {
  readonly rigid: RAPIER.RigidBody;
  readonly collider: RAPIER.Collider;
  private readonly controller: RAPIER.KinematicCharacterController;
  private readonly world: RAPIER.World;
  private readonly dt: number;
  private readonly passes: (collider: RAPIER.Collider) => boolean;
  private readonly tips: (body: RAPIER.RigidBody) => boolean;
  /** Whether the room has a block that tips at all: only then does it look under where it walks for one (see overTipping). */
  private readonly anyTips: boolean;
  /** The level velocity it walks at (m/s, x and z), until told otherwise. */
  walking: [number, number] = [0, 0];
  /** Where a solution's walk is taking it (x, z), until it gets there; while it is set, `walking` is not used. */
  heading: [number, number] | null = null;
  /** What it stands on, found as it moves; null in the air. */
  ground: Ground | null = null;
  /**
   * Whether something above stops it rising with what it stands on: then that presses on it as on anything else, and a
   * lift coming up under it stalls rather than passing through its feet.
   */
  pinned = false;
  /** How fast it moves up (m/s): with what it stands on, or falling free. */
  private rising = 0;
  /** The body its weight is on (see bear), the point it is on in that body's frame, and how much. */
  private loaded: { body: RAPIER.RigidBody; at: Vec3; mass: number } | null = null;
  /**
   * Where its feet stood on what it stands on, in that body's frame, as they were last put there: it rides along by
   * following that point as the body moves, so it never creeps off a body that shakes a little where it stands. And how
   * that body was turned then, for how far it has turned since (see turned).
   */
  private anchor: { body: RAPIER.RigidBody; local: Vec3; turn: Quat } | null = null;
  /** How far it went over the last step (metres). */
  moved = 0;
  /**
   * How far what it rides turned about the vertical over the last step, as it was carried along (radians, the way a
   * yaw turns): a step behind the body it stands on, as its riding along is. 0 on the floor or anything fixed, on its
   * first step on a body, and on a board that only tips or a wheel that only rolls. Nothing here turns, as its capsule
   * is round: a room whose view turns with what the robot rides adds it up (see Sim.turnedByRide), and the player's
   * heading turns by that.
   */
  turned = 0;
  /**
   * The bodies it is walking into this step, which it pushes with up to PUSH by hand (see push) and the engine does not
   * push at all: nothing moves the body, so a contact the engine solved with it would shove them as hard as it took.
   */
  private readonly pushing = new Set<number>();
  /**
   * The blocks that tip it walked into this step (see tipping.ts), each once: the level way it pushed (into the block,
   * along the contact's normal, as it pushes anything) and the level velocity it walked at. It does not push them: the
   * room reads this on its next step, and tips a block it leaned on hard enough. None in any other room.
   */
  readonly leaning: { body: RAPIER.RigidBody; along: Vec3; stride: Vec3 }[] = [];
  /**
   * Where it does not walk this step: where a block that tips is coming down and all above it (see tipping.ts), each a
   * shape where it is to stand. The room sets it before it moves; none in any other room.
   */
  keepingClear: { shape: RAPIER.Shape; at: Vec3; rot: Quat }[] = [];
  /**
   * Moving bodies the engine leaves out of its contacts with the body for a few more steps (handle → the last such
   * step): one it has just stepped off, or one it has just walked out of having been caught in it. Its foot still a
   * hair into a board it left, the engine, which nothing moves the body for, would shove the board away as hard as it
   * took.
   */
  private readonly sparing = new Map<number, number>();
  /** Steps it has moved, for how long it spares a body (see sparing). */
  private steps = 0;
  /**
   * What the engine asks before it solves a contact: none between the body and what it stands on, which it rides as it
   * moves and presses on with its weight by hand (see bear), unless it is pinned; none with what it walks into this
   * step, which it pushes by hand; and none with what it is sparing.
   */
  readonly hooks: RAPIER.PhysicsHooks;
  /** The engine calls the hooks only on a step that is given somewhere to put what it reports: here, cleared each step. */
  readonly events = new RAPIER.EventQueue(true);

  constructor({ world, at, dt, passes, tips }: {
    world: RAPIER.World;
    /** Where its feet stand, x and z: on the floor. */
    at: [number, number];
    dt: number;
    /** Parts it walks through: none but a tool out on a stroke. */
    passes: (collider: RAPIER.Collider) => boolean;
    /** Bodies it leans on rather than pushes, for the room to tip (see leaning): none but a block that tips. */
    tips?: (body: RAPIER.RigidBody) => boolean;
  }) {
    this.world = world;
    this.dt = dt;
    this.passes = passes;
    this.tips = tips ?? (() => false);
    this.anyTips = tips !== undefined;
    this.rigid = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(at[0], HEIGHT / 2 + GAP, at[1]));
    this.collider = world.createCollider(RAPIER.ColliderDesc.capsule(HALF, RADIUS).setFriction(0.5).setCollisionGroups(BODY_GROUPS)
      .setActiveHooks(RAPIER.ActiveHooks.FILTER_CONTACT_PAIRS), this.rigid);
    // The engine's controller only slides it along what is in the way as it walks: it steps up, keeps to the ground and
    // falls by hand, alike on fixed parts and moving ones.
    const controller = world.createCharacterController(GAP);
    controller.setUp({ x: 0, y: 1, z: 0 });
    controller.setSlideEnabled(true);
    controller.setMaxSlopeClimbAngle(CLIMB);
    controller.setMinSlopeSlideAngle(CLIMB + 0.1);
    controller.disableAutostep();
    controller.disableSnapToGround();
    controller.setApplyImpulsesToDynamicBodies(false);
    this.controller = controller;
    const own = this.collider.handle;
    this.hooks = {
      filterContactPair: (first, second, firstBody, secondBody) => {
        const other = first === own ? secondBody : second === own ? firstBody : null;
        const underfoot = other !== null && other === this.ground?.body.handle && !this.pinned;
        const spared = other !== null && (this.sparing.get(other) ?? -1) >= this.steps;
        return underfoot || spared || (other !== null && this.pushing.has(other)) ? RAPIER.SolverFlags.EMPTY : RAPIER.SolverFlags.COMPUTE_IMPULSE;
      },
      filterIntersectionPair: () => true,
    };
  }

  /** Where its feet are: the bottom of the capsule. */
  feet(): Vec3 {
    const at = this.rigid.translation();
    return [at.x, at.y - HEIGHT / 2, at.z];
  }

  /**
   * Whether it is on its way anywhere: walking, heading for a point, falling, or carried along faster than STILL (its
   * footing settling on a tilted deck by a fraction of a millimetre a step is not going anywhere).
   */
  get going(): boolean {
    return this.heading !== null || this.walking[0] !== 0 || this.walking[1] !== 0 || this.ground === null || this.moved > STILL * this.dt;
  }

  /** The level velocity it walks at this step: toward the point it heads for, slowing to arrive there, or as told. */
  private stride(): Vec3 {
    if (!this.heading) return [this.walking[0], 0, this.walking[1]];
    const feet = this.feet();
    const to: Vec3 = [this.heading[0] - feet[0], 0, this.heading[1] - feet[2]];
    const distance = length(to);
    if (distance < ARRIVE) { this.heading = null; return [0, 0, 0]; }
    return scale(to, Math.min(WALK, distance / this.dt) / distance);
  }

  /** The parts it meets: everything but itself and what it walks through. */
  private readonly meets = (collider: RAPIER.Collider): boolean => collider.handle !== this.collider.handle && !this.passes(collider);

  /** The first part its capsule meets moving from `from` along the unit direction `way`, up to `most` metres. */
  private cast({ from, way, most, skip }: { from: Vec3; way: Vec3; most: number; skip?: Set<number> }): RAPIER.ColliderShapeCastHit | null {
    return this.world.castShape(toVector(from), this.rigid.rotation(), toVector(way), this.collider.shape, 0, most, false,
      RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, undefined, undefined, this.rigid, (collider) => this.meets(collider) && !skip?.has(collider.handle));
  }

  /**
   * What it would stand on, its capsule moved down from `from` up to `most`: the first part met that it could stand on.
   * A part that moves, met at its side (a ball rolled up against its legs, a crate slid into it), it does not stand on,
   * and looks past, unless it is what it already stands on (`stood`), which it keeps to until it is clear of it, as on a
   * board's edge it walks off; a fixed part it rests on wherever it meets it short of side on, as its round foot rests on
   * a step's edge, but not a wall's face it is pressed against (EDGE).
   * A part it is already in from the start (it walked into a kerb, never trapped) it looks past too, or it would climb
   * out up it.
   */
  private support({ from, most, only, stood }: { from: Vec3; most: number; only?: RAPIER.RigidBody; stood?: RAPIER.RigidBody }): RAPIER.ColliderShapeCastHit | null {
    // Parts it starts inside, and moving bodies met sidelong, looked past: a body of many parts (a treadwheel's treads)
    // at once, so the search never runs out before the floor under it.
    const skipParts = new Set<number>(), skipBodies = new Set<number>();
    for (let tries = 0; tries < 8; tries++) {
      const hit = this.world.castShape(toVector(from), this.rigid.rotation(), { x: 0, y: -1, z: 0 }, this.collider.shape, 0, most, false,
        RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, undefined, undefined, this.rigid,
        (collider) => this.meets(collider) && !skipParts.has(collider.handle) && !skipBodies.has(collider.parent()?.handle ?? -1)
          && (!only || collider.parent() === only));
      const body = hit?.collider.parent();
      if (!hit || !body) return hit;
      if (hit.time_of_impact < 1e-4) skipParts.add(hit.collider.handle);
      else if (body === stood || hit.normal1.y >= trig.cos(SIDELONG) || (body.isFixed() && hit.normal1.y >= trig.cos(EDGE))) return hit;
      else if (body.isFixed()) skipParts.add(hit.collider.handle);
      else skipBodies.add(body.handle);
    }
    return null;
  }

  /**
   * Put its weight on what it stands on, for this step: its mass, and the mass of what it carries (`carried`, kg), added
   * to that body at the point it touches, as a weight set down there would be. The engine then weighs, swings and holds
   * it as part of that body, through every joint, stop, cable and float, so it balances a board as a weight of its mass
   * would and a lift carries it as a load. Off it, it is taken off again. Before the cables are solved, so a cable
   * holding up what it stands on bears it too.
   */
  bear({ carried }: { carried: number }): void {
    const ground = this.ground;
    const under = ground && ground.body.isDynamic() && ground.body.isEnabled() ? ground.body : null;
    if (this.loaded && this.loaded.body !== under) {
      this.loaded.body.setAdditionalMass(0, true);
      this.loaded.body.recomputeMassPropertiesFromColliders();
      this.loaded = null;
    }
    if (!under) return;
    const mass = MASS + carried;
    const turn = under.rotation(), at = under.translation();
    const local = rotate([-turn.x, -turn.y, -turn.z, turn.w], sub(ground!.at, [at.x, at.y, at.z]));
    // Moved on less than a centimetre with the same load, it stays where it was put: the body's centre of mass need not
    // shift each step it stands still.
    if (this.loaded && this.loaded.mass === mass && length(sub(this.loaded.at, local)) < 0.01) return;
    const spread = mass * 0.01;
    under.setAdditionalMassProperties(mass, toVector(local), { x: spread, y: spread, z: spread }, { x: 0, y: 0, z: 0, w: 1 }, true);
    under.recomputeMassPropertiesFromColliders();
    this.loaded = { body: under, at: local, mass };
  }

  /**
   * Move it for this step: walking, carried along by what it stands on, or falling; sliding along what is in the way,
   * stepping up onto a top up to STEP high, and pushing a body it walks into with up to PUSH. Set before the engine
   * steps, which moves it there.
   */
  move(): void {
    this.steps++;
    const stride = this.stride();
    const ground = this.ground;
    const riding = ground && !ground.body.isFixed() && ground.body.isEnabled();
    const carried = riding ? pointVelocity({ body: ground.body, at: ground.at }) : [0, 0, 0] as Vec3;
    const from = fromVector(this.rigid.translation());
    // Carried along level by what it stands on: as far as the point it stood on has gone since (at most a step's
    // worth), a step behind it, which never adds up. Turned round with it too, as far as it has turned about the
    // vertical since, for a view that turns with it (see turned).
    let along: Vec3 = [0, 0, 0];
    this.turned = 0;
    if (riding && this.anchor?.body === ground.body) {
      const there = sub(worldPoint({ body: ground.body, local: this.anchor.local }), add(from, [0, -HEIGHT / 2, 0]));
      const reach = trig.hypot(there[0], there[2]), most = 0.2;
      along = reach > most ? [there[0] * most / reach, 0, there[2] * most / reach] : [there[0], 0, there[2]];
      this.turned = turnAboutUp({ from: this.anchor.turn, to: turnOf({ body: ground.body }) });
    }
    // Level: walking, and carried along, sliding along what is in the way. Standing still it does not move at all: the
    // engine's controller would move it out of whatever has come into it, and nothing moves the body.
    const level: Vec3 = [stride[0] * this.dt + along[0], 0, stride[2] * this.dt + along[2]];
    const still = level[0] === 0 && level[2] === 0;
    if (!still) this.controller.computeColliderMovement(this.collider, toVector(level), RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, undefined, this.meets);
    let movement: Vec3 = still ? [0, 0, 0] : this.guarded({ from, movement: fromVector(this.controller.computedMovement()) });
    const want = trig.hypot(level[0], level[2]), went = trig.hypot(movement[0], movement[2]);
    const walking = trig.hypot(stride[0], stride[2]) > 1e-6;
    // Held back walking: up onto what is in the way, if it is low enough and flat enough on top; else never trapped by a
    // part that has come into it (a body pushed against it by a motor), which does not hold it there.
    let stepped: RAPIER.RigidBody | null = null;
    if (walking && went < want - 1e-4) {
      const up = this.stepUp({ from, level });
      if (up) { movement = up.movement; stepped = up.onto; }
      else if (went < 0.05 * want) {
        // Caught in parts that have come into it: it walks out of them, as if they were not there, but not through
        // anything else (a wall beside them).
        const caught = this.caughtIn({ at: from, besides: ground?.body });
        if (caught.size) {
          this.controller.computeColliderMovement(this.collider, toVector(level), RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, undefined,
            (collider) => this.meets(collider) && !caught.has(collider.handle));
          movement = this.guarded({ from, movement: fromVector(this.controller.computedMovement()), passing: caught });
          this.spareCaught({ at: from, besides: ground?.body });
        }
      }
    }
    // Not into where a block that tips is coming down, nor over it (see keepingClear): it stands where it is until the
    // block is down. And never to where a block that tips is under it, so it never stands on one (see overTipping).
    if (this.keepingClear.length && this.intrudes({ at: add(from, movement) })) { movement = [0, 0, 0]; stepped = null; }
    if (this.anyTips && (movement[0] !== 0 || movement[2] !== 0) && this.overTipping({ at: add(from, movement) })) { movement = [0, 0, 0]; stepped = null; }
    // What it walked into: pushed on along the way it walks, up to PUSH, at the point it touches; and a block that tips,
    // leaned on.
    this.pushing.clear();
    this.leaning.length = 0;
    if (walking && !stepped) { this.push({ stride }); this.lean({ stride }); }
    // Down: kept just clear of what it stands on where that will be once the engine has stepped, rising and falling
    // with it; or falling free.
    const level2 = add(from, [movement[0], 0, movement[2]]);
    const lift = LIFT + Math.max(0, carried[1] * this.dt, this.rising * this.dt) + Math.max(0, movement[1]);
    const reach = lift + GAP + SNAP + Math.max(0, -carried[1] * this.dt, -this.rising * this.dt) + -this.world.gravity.y * this.dt * this.dt;
    // Stepped up, it keeps to what it stepped onto, as to what it stood on.
    const stood = stepped ?? ground?.body;
    let support = this.support({ from: add(level2, [0, lift, 0]), most: reach, stood });
    // Its round foot on two tops at once, a hair apart (a fixed step's edge and a floating deck), it keeps to the one it
    // stood on: taken by turns, the deck's load would come on and off and set it bobbing.
    if (support && stood && support.collider.parent() !== stood) {
      const same = this.support({ from: add(level2, [0, lift, 0]), most: reach, only: stood, stood });
      if (same && same.time_of_impact <= support.time_of_impact + GAP) support = same;
    }
    let y: number;
    if (support) {
      // Where what it stands on will be once the engine has stepped: it rises and falls with it. Held back from being
      // carried along with it (walking against the treads of a turning wheel), it is not carried down with it either:
      // the point under its feet goes on without it, and the floor under it there is found again next step.
      const body = support.collider.parent()!, at = fromVector(support.witness1);
      this.rising = !body.isFixed() && body.isEnabled() ? pointVelocity({ body, at })[1] : 0;
      if (!stepped && went < want - 1e-4) this.rising = Math.max(0, this.rising);
      y = level2[1] + lift - support.time_of_impact + GAP + this.rising * this.dt;
      this.ground = { body, collider: support.collider, at };
    } else {
      if (ground) this.rising = Math.min(0, this.rising);
      this.rising -= -this.world.gravity.y * this.dt;
      y = level2[1] + this.rising * this.dt;
      this.ground = null;
    }
    // Up only as far as there is room overhead: held down, it is pinned under whatever holds it. Looked for from as high
    // as it has already gone this step (up a step, which it found room for), not from inside the step.
    this.pinned = false;
    const base = from[1] + Math.max(0, movement[1]);
    if (y > base + 1e-6) {
      const overhead = this.cast({ from: [level2[0], base, level2[2]], way: [0, 1, 0], most: y - base + GAP });
      if (overhead) { y = Math.min(y, base + Math.max(0, overhead.time_of_impact - GAP)); this.pinned = true; }
    }
    let to: Vec3 = [level2[0], y, level2[2]];
    // Nor falling, rising or carried into where a block that tips is coming down: there, it stays where it was.
    if (this.keepingClear.length && this.intrudes({ at: to })) {
      to = from;
      this.ground = ground;
      this.rising = 0;
    }
    this.rigid.setNextKinematicTranslation(toVector(to));
    this.moved = length(sub(to, from));
    // Stepped off a body that moves: spared for a few steps, its foot perhaps still a hair into it.
    if (ground && ground.body !== this.ground?.body && !ground.body.isFixed()) this.sparing.set(ground.body.handle, this.steps + SPARE);
    const under = this.ground?.body;
    // Its feet, where they touch what it stands on: a point near its middle would follow a turning floor (a treadwheel, a
    // turntable) far less than its feet are carried.
    this.anchor = under && !under.isFixed() && under.isEnabled()
      ? { body: under, local: localPoint({ body: under, at: add(to, [0, -HEIGHT / 2, 0]) }), turn: turnOf({ body: under }) } : null;
  }

  /**
   * The level part of a movement the engine's controller gave from `from` (its middle), cut short of anything its capsule
   * would meet on the way (but what it is `passing` out of): the controller now and then lets a stride straight into a
   * round part it stands against, a plinth or a post.
   */
  private guarded({ from, movement, passing }: { from: Vec3; movement: Vec3; passing?: Set<number> }): Vec3 {
    // Along the movement itself, up a slope as the controller climbs it, so a ramp walked up is not met.
    const span = length(movement);
    if (trig.hypot(movement[0], movement[2]) < 1e-6) return movement;
    const way = scale(movement, 1 / span);
    const hit = this.world.castShape(toVector(from), this.rigid.rotation(), toVector(way), this.collider.shape, 0, span, false,
      RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, undefined, undefined, this.rigid, (collider) => this.meets(collider) && !passing?.has(collider.handle));
    if (!hit || hit.time_of_impact >= span - 1e-4) return movement;
    return scale(way, Math.max(0, hit.time_of_impact - GAP));
  }

  /**
   * Up onto what holds it back walking by `level` from `from` (its middle): if just inside the edge it walked into there
   * is a top no higher than STEP and flat enough to stand on (a crate, a board's end, a stair; not a ball, which it
   * pushes), and room overhead to rise onto it and ahead up there, the movement that puts it there: up, and on as far
   * as it walks this step. Its round foot then comes down on the edge as far over it as it has come (see move), and
   * rolls up over it in the next few steps, the edge holding it back each until it is over.
   */
  private stepUp({ from, level }: { from: Vec3; level: Vec3 }): { movement: Vec3; onto: RAPIER.RigidBody } | null {
    const along = trig.hypot(level[0], level[2]);
    const way: Vec3 = [level[0] / along, 0, level[2] / along];
    const feet = from[1] - HEIGHT / 2;
    // The edge it walked into: of what the controller met, the part most square to the way it walks, by the level way it
    // faces. Not by its normal itself, which tips up as its round foot rolls up over the edge: walking aslant, that
    // would stop facing it short of where the controller climbs on.
    let edge: Vec3 | null = null, square = 0.5;
    for (let index = 0; index < this.controller.numComputedCollisions(); index++) {
      const hit = this.controller.computedCollision(index);
      if (!hit?.collider) continue;
      const across = trig.hypot(hit.normal1.x, hit.normal1.z);
      if (across < 0.5) continue;
      const facing = -(hit.normal1.x * way[0] + hit.normal1.z * way[2]) / across;
      if (facing > square) { square = facing; edge = fromVector(hit.witness1); }
    }
    if (!edge) return null;
    // Straight down just inside it, from a step above its feet; and right at the edge, where a thin wall higher than a
    // step (a trough's side) shows, which the top beyond it would hide.
    const atEdge = add(edge, scale(way, 0.01));
    const edgeTop = this.world.castRay(new RAPIER.Ray({ x: atEdge[0], y: feet + STEP + 0.02, z: atEdge[2] }, { x: 0, y: -1, z: 0 }), STEP + 0.06, true,
      RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, undefined, undefined, this.rigid, this.meets);
    if (edgeTop && edgeTop.timeOfImpact < 1e-4) return null;
    const inside = add(edge, scale(way, INSIDE));
    const ray = new RAPIER.Ray({ x: inside[0], y: feet + STEP + 0.02, z: inside[2] }, { x: 0, y: -1, z: 0 });
    const top = this.world.castRayAndGetNormal(ray, STEP + 0.06, true, RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, undefined, undefined, this.rigid, this.meets);
    if (!top || top.timeOfImpact < 1e-4 || top.normal.y < trig.cos(CLIMB)) return null;
    const rise = STEP + 0.02 - top.timeOfImpact + GAP;
    if (rise < 0.005 || rise > STEP + GAP + 0.001) return null;
    // A part that moves it steps onto only where the same part is still under it a foot's length past the edge, flat
    // enough to stand on (a crate, a board's end, a deck, a treadwheel's treads past its rim), not a ball, which a foot
    // further on has fallen away or ended, and which it would ride off on: a ball it pushes.
    const onto = top.collider.parent();
    if (!onto) return null;
    // Nor onto a block that tips, which it leans on (see tipping.ts): as it goes over, the face it was pushed on turns up
    // into a top it might step onto.
    if (this.tips(onto)) return null;
    if (!onto.isFixed()) {
      const further = add(inside, scale(way, FOOT));
      const beyond = this.world.castRayAndGetNormal(new RAPIER.Ray({ x: further[0], y: feet + STEP + 0.02, z: further[2] }, { x: 0, y: -1, z: 0 }), STEP + 0.06, true,
        RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, undefined, undefined, this.rigid, this.meets);
      if (!beyond || beyond.collider.parent() !== onto || beyond.normal.y < trig.cos(CLIMB)) return null;
    }
    if (this.cast({ from, way: [0, 1, 0], most: rise + GAP })) return null;
    // On up there only as far as it walks this step, so that it climbs a stair at its walking pace; and short of what
    // stands on the step (the next riser): a step it cannot go on onto at all it does not take.
    const ahead = this.cast({ from: add(from, [0, rise, 0]), way, most: along + GAP });
    const onward = ahead ? ahead.time_of_impact - GAP : along;
    if (onward < ONWARD) return null;
    // And it must come down onto what it stepped up to there, not past its edge to the floor beside it.
    const there = add(from, [way[0] * onward, 0, way[2] * onward]);
    const landing = this.support({ from: add(there, [0, LIFT + rise, 0]), most: LIFT + rise + GAP + SNAP, stood: onto });
    if (!landing || landing.collider.parent() !== onto) return null;
    return { movement: [way[0] * onward, rise, way[2] * onward], onto };
  }

  /**
   * Push on each body the controller found it walking into, along the way it walks, up to PUSH, at the point it touches;
   * and only so, this step (see pushing).
   */
  private push({ stride }: { stride: Vec3 }): void {
    const pushed = this.pushing;
    for (let index = 0; index < this.controller.numComputedCollisions(); index++) {
      const hit = this.controller.computedCollision(index);
      const body = hit?.collider?.parent();
      // Not what it stands on: it walks on a deck, it does not shove it along under itself.
      if (!hit || !body || !body.isDynamic() || pushed.has(body.handle) || body.handle === this.ground?.body.handle) continue;
      const pressed = this.pressing({ hit, stride });
      if (!pressed) continue;
      const at = fromVector(hit.witness1);
      const impulse = pushImpulse({ body, at, along: pressed.along, speed: pressed.into, most: PUSH * this.dt });
      if (impulse > 0) body.applyImpulseAtPoint(toVector(scale(pressed.along, impulse)), toVector(at), true);
      pushed.add(body.handle);
    }
  }

  /** Lean on each block that tips the controller found it walking into (see leaning), once each, but what it stands on. */
  private lean({ stride }: { stride: Vec3 }): void {
    for (let index = 0; index < this.controller.numComputedCollisions(); index++) {
      const hit = this.controller.computedCollision(index);
      const body = hit?.collider?.parent();
      if (!hit || !body || !this.tips(body) || body.handle === this.ground?.body.handle || this.leaning.some((lean) => lean.body.handle === body.handle)) continue;
      const pressed = this.pressing({ hit, stride });
      if (pressed) this.leaning.push({ body, along: pressed.along, stride });
    }
  }

  /**
   * The level way it presses on what the controller met at `hit` (into it, along the contact's normal) and how fast it
   * walks that way at `stride`: null for a part met from above or below, or one it walks no way into.
   */
  private pressing({ hit, stride }: { hit: RAPIER.CharacterCollision; stride: Vec3 }): { along: Vec3; into: number } | null {
    const normal = fromVector(hit.normal1);
    const across = trig.hypot(normal[0], normal[2]);
    if (across < 0.5) return null;
    const along: Vec3 = [-normal[0] / across, 0, -normal[2] / across];
    const into = dot(stride, along);
    return into > 0 ? { along, into } : null;
  }

  /** Whether its capsule, its middle at `at`, would be in a place it keeps clear of this step (see keepingClear). */
  private intrudes({ at }: { at: Vec3 }): boolean {
    return this.keepingClear.some((place) => this.collider.shape.intersectsShape(toVector(at), this.rigid.rotation(), place.shape, toVector(place.at), toRotation(place.rot)));
  }

  /**
   * Whether a block that tips is the first thing under its capsule, its middle at `at`, looking past what it is already
   * touching there: it never walks to where one is under it, so it never stands on one, walked onto from a ledge as high
   * as its top or dropped onto from one higher (see tipping.ts).
   */
  private overTipping({ at }: { at: Vec3 }): boolean {
    const touching = new Set<number>();
    for (let tries = 0; tries < 4; tries++) {
      const hit = this.cast({ from: at, way: [0, -1, 0], most: at[1] + 1, skip: touching });
      const body = hit?.collider.parent();
      if (!hit || !body) return false;
      if (hit.time_of_impact >= 1e-4) return this.tips(body);
      touching.add(hit.collider.handle);
    }
    return false;
  }

  /**
   * Spare (see sparing) each body that moves its capsule is caught in, standing at `at`, `besides` what it stands on:
   * it walks out of them, and they are not shoved aside by its walking out.
   */
  private spareCaught({ at, besides }: { at: Vec3; besides?: RAPIER.RigidBody }): void {
    this.world.intersectionsWithShape(toVector(at), this.rigid.rotation(), this.collider.shape, (other) => {
      const body = other.parent();
      if (this.meets(other) && body && body !== besides && !body.isFixed()) this.sparing.set(body.handle, this.steps + SPARE);
      return true;
    }, undefined, undefined, undefined, this.rigid);
  }

  /**
   * The parts it meets that its capsule overlaps, standing at `at` (its middle), `besides` what it stands on: its foot
   * settling a hair into a step under it is not being caught in anything.
   */
  private caughtIn({ at, besides }: { at: Vec3; besides?: RAPIER.RigidBody }): Set<number> {
    // Only a part that moves, and well into it: a fixed part never comes into it, and touching is not being caught.
    const caught = new Set<number>();
    this.world.intersectionsWithShape(toVector(at), this.rigid.rotation(), this.collider.shape, (other) => {
      const body = other.parent();
      if (!this.meets(other) || !body || body === besides || body.isFixed()) return true;
      const contact = this.collider.contactCollider(other, 0);
      if (contact && contact.distance < -CAUGHT) caught.add(other.handle);
      return true;
    }, undefined, undefined, undefined, this.rigid);
    return caught;
  }

  /** Find what it stands on where it is: when it is first built, before it has moved. */
  land(): void {
    const from = fromVector(this.rigid.translation());
    const hit = this.support({ from: add(from, [0, LIFT, 0]), most: LIFT + GAP + SNAP });
    this.ground = hit ? { body: hit.collider.parent()!, collider: hit.collider, at: fromVector(hit.witness1) } : null;
  }

  /** Walk at this level velocity (m/s, x and z) from now on, no longer heading for a point. */
  walk({ velocity }: { velocity: [number, number] }): void {
    this.walking = velocity;
    this.heading = null;
  }

  /** Head for this point (x, z), walking straight there, and stop when there or held back for good. */
  walkTo({ at }: { at: [number, number] }): void {
    this.heading = at;
    this.walking = [0, 0];
  }

  /** Put its feet here at once (x, z), standing still on the floor: for a screenshot, never a person. */
  teleport({ at }: { at: [number, number] }): void {
    this.rigid.setTranslation({ x: at[0], y: HEIGHT / 2 + GAP, z: at[1] }, true);
    this.rigid.setNextKinematicTranslation({ x: at[0], y: HEIGHT / 2 + GAP, z: at[1] });
    this.walking = [0, 0];
    this.heading = null;
    this.ground = null;
  }
}

/** The dressing's two plants stand in the front corners, in pots of this radius at the rim. */
export const PLANT_POT = 0.15;
export const plantSpots = ({ size }: { size: Vec3 }) => [-1, 1].map((side) => ({ x: side * (size[0] / 2 - 0.38), z: size[2] / 2 - 0.38 }));
