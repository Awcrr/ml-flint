//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fire, in a room that has any: sparks struck from iron by flint, parts that catch from a spark or a flame and burn,
// fuses that carry fire along their length, and ropes that burn through. The simulation keeps one of these for a room
// with a flint, a part that burns, a fuse or a rope that burns; src/view/fire.ts draws it.
//
// A flint part sliding over an iron part on another body, faster than STRIKE_SPEED where they touch, strikes sparks
// there: flecks of the iron, thrown on the way the flint goes there and spread a little, which fly under gravity for a
// short life and are met by ray casts against the room's solids. They are not bodies and push nothing, and they pass
// through the flint and the iron they were struck from, whose faces they leave from (and a struck steel is on its way
// out of their path). One that lands on a part that catches from a spark lights it; any other bounces, slower, and soon
// goes out. A part alight burns for its `lasts` and is then burnt out. Its flame stands over it: its box, grown
// FLAME_SIDE to each side, up to `flame` over its top. A part that burns, inside a flame other than its own, heats, and
// catches once it has stood in one for CATCH seconds (SPARK_CATCH for one that catches from a spark too), cooling as
// fast out of it. A fuse lights wherever a flame reaches it and burns both ways from there at its speed, so lit at its
// middle it burns to both ends at once. Each burning end carries a small flame along it, and each end of the fuse it
// reaches flares for FLARE seconds, lighting what is there. A rope or cable that burns catches once it has stood in a
// flame for ROPE_CATCH seconds, where the flame first reached it, and ROPE_BURN seconds later has burnt through: it
// snaps, as one past its strength does (see breaking.ts). A fuse may lie on a piece the player carries (a length of it
// on a stick, laid across a gap between two others). A carried piece touches nothing: it neither heats nor lights
// anything, nor is a fuse on it lit, and it is drawn without its fuses; the simulation lets no piece be taken that is
// alight or has a fuse on it burning. Everything follows from the physics and the step it came at (a spark's spread and
// life are a hash of the step, the contact and the spark), so a recorded attempt burns the same way again, and the
// reset builds everything unburnt.

import RAPIER from '@dimforge/rapier3d-simd-compat';
import { IDENTITY, add, cross, dot, length, normalize, quatConj, quatFromEuler, rotate, scale, sub, type Quat, type Vec3 } from './math.ts';
import { boundPoints } from './bounds.ts';
import type { BurnDef, FuseDef, PartDef, RoomDesc } from './types.ts';

/** Flint slid over iron faster than this where they touch (m/s) strikes sparks. */
const STRIKE_SPEED = 0.8;
/** How many sparks a flint strikes for each metre it slides over iron, and the most in flight at once. */
const SPARKS_PER_METRE = 500;
export const MOST_SPARKS = 240;
/** How long a spark lives (seconds): each between these, by a hash of its own. */
const SPARK_LIFE: [number, number] = [0.35, 0.8];
/**
 * How fast a spark leaves, as a share of the flint's speed; and how far it spreads from the flint's way, as a share of
 * how fast the flint slides.
 */
const SPARK_SPEED: [number, number] = [0.6, 1.0];
const SPARK_SPREAD = 0.35;
/** What share of its speed a spark keeps when it bounces; it goes out at its BOUNCES-th bounce. */
const SPARK_BOUNCE = 0.3;
const BOUNCES = 2;
/** How long (seconds) a part that burns must stand in a flame to catch; one that catches from a spark, this long. */
const CATCH = 0.6;
const SPARK_CATCH = 0.2;
/** How far a flame reaches past its part's sides (metres). */
const FLAME_SIDE = 0.03;
/** A fuse's burning end carries a flame this far round it and this tall (metres). */
const FRONT_REACH = 0.02, FRONT_FLAME = 0.04;
/** An end of a fuse the fire reaches flares this long (seconds), this far round it and this tall (metres). */
const FLARE = 1.5, FLARE_REACH = 0.05, FLARE_FLAME = 0.1;
/** How long (seconds) a rope that burns must stand in a flame to catch, and then burns before it parts. */
export const ROPE_CATCH = 0.3, ROPE_BURN = 0.6;
const GRAVITY = 9.81;
/** How near (metres) a burning end must come to an end of its fuse to have reached it. */
const END_HAIR = 1e-6;

const toV = (v: Vec3) => ({ x: v[0], y: v[1], z: v[2] });
const fromV = (v: { x: number; y: number; z: number }): Vec3 => [v.x, v.y, v.z];

/** A spark in flight. */
export interface Spark {
  at: Vec3;
  velocity: Vec3;
  /** The step it was struck at, and the step it goes out at unless it lands first. */
  struck: number;
  dies: number;
  bounces: number;
  /** The handles of the engine bodies it was struck from, which it passes through. */
  from: [number, number];
}

/** A part that burns, and how far it is through its burning. */
export interface Burner {
  body: string;
  /** Its index among its body's parts. */
  part: number;
  def: BurnDef;
  /** The step it caught at, or null while it is unlit. */
  caught: number | null;
  /** How many steps it has stood in a flame, less as many as it has stood out of one since. */
  heat: number;
  /** The corners of the box round its solid, in its body's frame. */
  corners: Vec3[];
}

/** Where a burner is in its burning. */
export type BurnState = 'unlit' | 'alight' | 'burnt';

/** A box a flame reaches, in world coordinates, and what it is the flame of: a burner's key or a fuse's id. */
export interface Flame { min: Vec3; max: Vec3; source: string }

/** A fuse as it stands now, for drawing: its path, and the stretches of it burnt and burning. */
export interface FuseView {
  /** Its points where they are now, in world coordinates, and its whole length along them. */
  path: Vec3[];
  length: number;
  /** The stretches burnt so far, as distances along it from its first point (metres), in order. */
  burnt: [number, number][];
  /** Where it is burning now: the distances along it of its burning ends. */
  fronts: number[];
  /** Its ends that flare now: 0 for its first, 1 for its last. */
  flaring: (0 | 1)[];
}

/** A rope or cable that burns, and how far it is through its burning. */
export interface RopeState {
  id: string;
  /** How many steps it has stood in a flame, less as many as it has stood out of one since. */
  heat: number;
  /** The step it caught at, and where (world coordinates), or null while it is unlit. */
  caught: number | null;
  at: Vec3 | null;
  /** It has burnt through and snapped. */
  parted: boolean;
}

interface FuseState {
  def: FuseDef;
  /** Its points in the frames of the bodies they are on, where the room builds them. */
  local: Vec3[];
  length: number;
  burnt: [number, number][];
  /** The step each end flares until, or null until the fire reaches it. */
  flaresUntil: [number | null, number | null];
}

/** What fire reads of the simulation. */
export interface FireHost {
  world: RAPIER.World;
  /** Where a body is now, by name; the room's own frame for null. */
  pose(id: string | null): { at: Vec3; rot: Quat };
  /** The body and part a collider is, by its handle. */
  partOf(handle: number): { body: string; part: PartDef } | undefined;
  /** The piece the player carries, if any. */
  carried(): string | null;
  /** A cable's path through its points now; and snap it, burnt through (see breaking.ts). */
  cablePath(id: string): Vec3[];
  burnThrough(id: string): void;
  dt: number;
}

/** A number in [0, 1), the same every time for the same whole numbers: a spark's spread and life. */
function hashOf({ step, pair, contact, spark, draw }: { step: number; pair: number; contact: number; spark: number; draw: number }): number {
  let hash = 0x811c9dc5;
  for (const value of [step, pair, contact, spark, draw]) hash = Math.imul(hash ^ (value | 0), 0x01000193);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x2c1b3c6d);
  hash ^= hash >>> 12;
  return (hash >>> 0) / 4294967296;
}

const overlaps = ({ flame, box }: { flame: { min: Vec3; max: Vec3 }; box: { min: Vec3; max: Vec3 } }) =>
  [0, 1, 2].every((axis) => flame.min[axis] <= box.max[axis] && box.min[axis] <= flame.max[axis]);

const keyOf = (burner: Burner) => `${burner.body}#${burner.part}`;

export class Fire {
  /** The sparks in flight. */
  readonly sparks: Spark[] = [];
  /** Every part that burns, in the order of the room's bodies and their parts. */
  readonly burners: Burner[] = [];
  private readonly burnerOfPart = new Map<PartDef, Burner>();
  private readonly fuses: FuseState[];
  /** Every rope and cable that burns. */
  readonly ropes: RopeState[];
  /** Each iron collider and flint collider on another body: where sparks can be struck. */
  private readonly strikers: { iron: RAPIER.Collider; flint: RAPIER.Collider }[] = [];
  private readonly host: FireHost;
  /** The step the fire was last stepped at. */
  private now = 0;

  /** The fire for a room with a flint, a part that burns, a fuse or a rope that burns; null for any other. */
  static of({ desc, host }: { desc: RoomDesc; host: FireHost }): Fire | null {
    const any = desc.fuses.length > 0 || desc.cables.some((cable) => cable.burns)
      || desc.bodies.some((body) => body.parts.some((bodyPart) => bodyPart.flint || bodyPart.burns));
    return any ? new Fire({ desc, host }) : null;
  }

  private constructor({ desc, host }: { desc: RoomDesc; host: FireHost }) {
    this.host = host;
    for (const body of desc.bodies) {
      body.parts.forEach((bodyPart, index) => {
        if (!bodyPart.burns) return;
        const turn = quatFromEuler(bodyPart.rot);
        const corners = boundPoints(bodyPart.shape).map((corner) => add(bodyPart.at, rotate(turn, corner)));
        const burner: Burner = { body: body.id, part: index, def: bodyPart.burns, caught: null, heat: 0, corners };
        this.burners.push(burner);
        this.burnerOfPart.set(bodyPart, burner);
      });
    }
    const irons: RAPIER.Collider[] = [], flints: RAPIER.Collider[] = [];
    host.world.forEachCollider((collider) => {
      const found = host.partOf(collider.handle);
      if (found?.part.metal === 'iron') irons.push(collider);
      if (found?.part.flint) flints.push(collider);
    });
    for (const iron of irons) {
      for (const flint of flints) if (iron.parent()!.handle !== flint.parent()!.handle) this.strikers.push({ iron, flint });
    }
    const builtPose = (id: string | null) => {
      const body = id === null ? undefined : desc.bodies.find((candidate) => candidate.id === id)!;
      return body ? { at: body.at, rot: quatFromEuler(body.rot) } : { at: [0, 0, 0] as Vec3, rot: IDENTITY };
    };
    this.fuses = desc.fuses.map((def) => {
      const local = def.points.map((point) => {
        const { at, rot } = builtPose(point.body);
        return rotate(quatConj(rot), sub(point.at, at));
      });
      const built = def.points.map((point) => point.at);
      const total = built.slice(1).reduce((sum, point, index) => sum + length(sub(point, built[index])), 0);
      return { def, local, length: total, burnt: [], flaresUntil: [null, null] };
    });
    this.ropes = desc.cables.filter((cable) => cable.burns).map((cable) => ({ id: cable.id, heat: 0, caught: null, at: null, parted: false }));
  }

  /** Strike, fly and burn for one step, after the engine has stepped: `step` is the simulation's count of steps. */
  step({ step }: { step: number }): void {
    this.now = step;
    this.strike();
    this.fly();
    for (const fuse of this.fuses) this.burnAlong({ fuse });
    this.spread();
    // A rope that has burnt long enough parts.
    for (const rope of this.ropes) {
      if (rope.caught === null || rope.parted || this.now - rope.caught < this.stepsOf(ROPE_BURN)) continue;
      rope.parted = true;
      this.host.burnThrough(rope.id);
    }
  }

  /** Where a burner is in its burning now. */
  stateOf(burner: Burner): BurnState {
    if (burner.caught === null) return 'unlit';
    return this.now - burner.caught < this.stepsOf(burner.def.lasts) ? 'alight' : 'burnt';
  }

  /** How far a burner alight is through its burning, from 0 as it catches to 1 as it goes out. */
  burnedShare(burner: Burner): number {
    return burner.caught === null ? 0 : Math.min(1, (this.now - burner.caught) / this.stepsOf(burner.def.lasts));
  }

  /** A body has a part alight, a fuse is burning or flaring at an end, or a rope is burning, not yet through. */
  alight(id: string): boolean {
    const fuse = this.fuses.find((candidate) => candidate.def.id === id);
    if (fuse) return this.frontsOf(fuse).length > 0 || this.flaringOf(fuse).length > 0;
    const rope = this.ropes.find((candidate) => candidate.id === id);
    if (rope) return rope.caught !== null && !rope.parted;
    return this.burners.some((burner) => burner.body === id && this.stateOf(burner) === 'alight');
  }

  /**
   * Every part of a body that burns has burnt out, a fuse has burnt its whole length and stopped flaring, or a rope has
   * burnt through.
   */
  burnt(id: string): boolean {
    const fuse = this.fuses.find((candidate) => candidate.def.id === id);
    if (fuse) return fuse.burnt.length === 1 && fuse.burnt[0][0] <= 0 && fuse.burnt[0][1] >= fuse.length && !this.alight(id);
    const rope = this.ropes.find((candidate) => candidate.id === id);
    if (rope) return rope.parted;
    const own = this.burners.filter((burner) => burner.body === id);
    return own.length > 0 && own.every((burner) => this.stateOf(burner) === 'burnt');
  }

  /** The bodies, fuses and ropes that have caught, by name: what only the reset puts back. */
  caughtIds(): string[] {
    const bodies = new Set(this.burners.filter((burner) => burner.caught !== null).map((burner) => burner.body));
    return [
      ...bodies, ...this.fuses.filter((fuse) => fuse.burnt.length > 0).map((fuse) => fuse.def.id),
      ...this.ropes.filter((rope) => rope.caught !== null).map((rope) => rope.id),
    ];
  }

  /**
   * Still on its way: sparks in flight, a fuse burning, a rope heating or burning through, or a part heating in a flame
   * (it catches soon, or cools). A part burning steadily is at rest.
   */
  busy(): boolean {
    if (this.sparks.length) return true;
    if (this.fuses.some((fuse) => this.alight(fuse.def.id))) return true;
    if (this.ropes.some((rope) => !rope.parted && (rope.heat > 0 || rope.caught !== null))) return true;
    return this.burners.some((burner) => burner.caught === null && burner.heat > 0);
  }

  /** What has caught and how far each fuse has burnt, for a digest of the room: whole numbers. */
  digest(): number[] {
    const out: number[] = [];
    for (const burner of this.burners) out.push(burner.caught ?? -1);
    for (const fuse of this.fuses) for (const [from, to] of fuse.burnt) out.push(Math.round(from * 1000), Math.round(to * 1000));
    for (const rope of this.ropes) out.push(rope.caught ?? -1);
    return out;
  }

  /** A body has a part alight, or a fuse on it burns: a piece that may not be taken. */
  burningOn({ body }: { body: string }): boolean {
    return this.alight(body) || this.fuses.some((fuse) => this.isOn({ fuse, body }) && this.alight(fuse.def.id));
  }

  /** Each fuse as it stands now, for drawing: but one on the carried piece, which is out of the room with it. */
  fuseViews(): { id: string; view: FuseView }[] {
    const carried = this.host.carried();
    return this.fuses.filter((fuse) => !carried || !this.isOn({ fuse, body: carried })).map((fuse) => ({
      id: fuse.def.id,
      view: { path: this.pathOf(fuse), length: fuse.length, burnt: fuse.burnt.map(([from, to]) => [from, to]), fronts: this.frontsOf(fuse), flaring: this.flaringOf(fuse) },
    }));
  }

  /** The box round a burner's solid where it is now, in world coordinates. */
  boxOf(burner: Burner): { min: Vec3; max: Vec3 } {
    const { at, rot } = this.host.pose(burner.body);
    const corners = burner.corners.map((corner) => add(at, rotate(rot, corner)));
    return {
      min: [0, 1, 2].map((axis) => Math.min(...corners.map((corner) => corner[axis]))) as Vec3,
      max: [0, 1, 2].map((axis) => Math.max(...corners.map((corner) => corner[axis]))) as Vec3,
    };
  }

  /**
   * Every flame now: each burner alight, each fuse's burning ends and each end that flares; none on the carried piece,
   * which is out of the room with it.
   */
  flames(): Flame[] {
    const out: Flame[] = [];
    const carried = this.host.carried();
    for (const burner of this.burners) {
      if (burner.body === carried || this.stateOf(burner) !== 'alight') continue;
      const { min, max } = this.boxOf(burner);
      out.push({
        min: [min[0] - FLAME_SIDE, min[1], min[2] - FLAME_SIDE],
        max: [max[0] + FLAME_SIDE, max[1] + burner.def.flame, max[2] + FLAME_SIDE],
        source: keyOf(burner),
      });
    }
    const around = ({ at, reach, tall, source }: { at: Vec3; reach: number; tall: number; source: string }): Flame =>
      ({ min: [at[0] - reach, at[1] - reach, at[2] - reach], max: [at[0] + reach, at[1] + tall, at[2] + reach], source });
    for (const fuse of this.fuses) {
      if (carried && this.isOn({ fuse, body: carried })) continue;
      const path = this.pathOf(fuse);
      for (const front of this.frontsOf(fuse)) {
        out.push(around({ at: pointAlong({ path, distance: front }), reach: FRONT_REACH, tall: FRONT_FLAME, source: fuse.def.id }));
      }
      for (const end of this.flaringOf(fuse)) {
        out.push(around({ at: path[end === 0 ? 0 : path.length - 1], reach: FLARE_REACH, tall: FLARE_FLAME, source: fuse.def.id }));
      }
    }
    return out;
  }

  // --- striking and flying ----------------------------------------------------------------------------

  private stepsOf(seconds: number): number {
    return Math.round(seconds / this.host.dt);
  }

  /**
   * Strike sparks wherever flint presses on iron and slides over it fast now: as many as the way it slid this step
   * holds at SPARKS_PER_METRE, from the middle of where they touch, each thrown on the way the flint goes there.
   */
  private strike(): void {
    this.strikers.forEach(({ iron, flint }, pair) => {
      const ironBody = iron.parent()!, flintBody = flint.parent()!;
      if (!ironBody.isEnabled() || !flintBody.isEnabled()) return;
      let contact = 0;
      this.host.world.contactPair(iron, flint, (manifold, flipped) => {
        contact++;
        // Pressed, not only about to touch: the solver pushed them apart this step.
        let pushed = 0;
        for (let index = 0; index < manifold.numContacts(); index++) pushed += manifold.contactImpulse(index);
        if (!(pushed > 1e-5) || !manifold.numSolverContacts()) return;
        let at: Vec3 = [0, 0, 0];
        for (let index = 0; index < manifold.numSolverContacts(); index++) at = add(at, fromV(manifold.solverContactPoint(index)!));
        at = scale(at, 1 / manifold.numSolverContacts());
        // The normal runs from the manifold's first collider to its second: out of the iron, unless they are flipped.
        const normal = fromV(manifold.normal());
        const outward = flipped ? scale(normal, -1) : normal;
        const flintVelocity = fromV(flintBody.velocityAtPoint(toV(at)));
        const relative = sub(flintVelocity, fromV(ironBody.velocityAtPoint(toV(at))));
        const sliding = sub(relative, scale(outward, dot(relative, outward)));
        const speed = length(sliding);
        if (speed < STRIKE_SPEED) return;
        const aside = normalize(cross(scale(sliding, 1 / speed), outward));
        const draw = (spark: number, which: number) => hashOf({ step: this.now, pair, contact, spark, draw: which });
        // A share of a spark for what is left over, by the hash, so a slow scrape still strikes a few.
        const owed = SPARKS_PER_METRE * speed * this.host.dt;
        const count = Math.floor(owed) + (draw(-1, 0) < owed - Math.floor(owed) ? 1 : 0);
        for (let spark = 0; spark < count && this.sparks.length < MOST_SPARKS; spark++) {
          const share = SPARK_SPEED[0] + (SPARK_SPEED[1] - SPARK_SPEED[0]) * draw(spark, 0);
          const sideways = speed * SPARK_SPREAD * (2 * draw(spark, 1) - 1);
          const off = speed * SPARK_SPREAD * draw(spark, 2);
          const velocity = add(scale(flintVelocity, share), add(scale(aside, sideways), scale(outward, off)));
          const life = SPARK_LIFE[0] + (SPARK_LIFE[1] - SPARK_LIFE[0]) * draw(spark, 3);
          this.sparks.push({
            at: add(at, scale(outward, 0.002)), velocity, struck: this.now, dies: this.now + this.stepsOf(life), bounces: 0,
            from: [ironBody.handle, flintBody.handle],
          });
        }
      });
    });
  }

  /** Move every spark on a step: it falls, lights what catches from a spark where it lands, or bounces and goes out. */
  private fly(): void {
    const dt = this.host.dt;
    const kept: Spark[] = [];
    for (const spark of this.sparks) {
      if (this.now >= spark.dies) continue;
      spark.velocity = [spark.velocity[0], spark.velocity[1] - GRAVITY * dt, spark.velocity[2]];
      const move = scale(spark.velocity, dt), distance = length(move);
      if (distance < 1e-7) { kept.push(spark); continue; }
      const direction = scale(move, 1 / distance);
      const ray = new RAPIER.Ray(toV(spark.at), toV(direction));
      const passes = (collider: RAPIER.Collider) => {
        const handle = collider.parent()?.handle;
        return handle !== spark.from[0] && handle !== spark.from[1];
      };
      const hit = this.host.world.castRayAndGetNormal(ray, distance, true, undefined, undefined, undefined, undefined, passes);
      if (!hit) { spark.at = add(spark.at, move); kept.push(spark); continue; }
      const landed = add(spark.at, scale(direction, hit.timeOfImpact));
      const found = this.host.partOf(hit.collider.handle);
      const burner = found ? this.burnerOfPart.get(found.part) : undefined;
      if (burner && burner.def.catches === 'spark' && burner.caught === null) { burner.caught = this.now; continue; }
      let normal = fromV(hit.normal);
      if (dot(normal, direction) > 0) normal = scale(normal, -1);
      if (++spark.bounces >= BOUNCES) continue;
      const reflected = sub(spark.velocity, scale(normal, 2 * dot(spark.velocity, normal)));
      spark.velocity = scale(reflected, SPARK_BOUNCE);
      spark.at = add(landed, scale(normal, 0.001));
      kept.push(spark);
    }
    this.sparks.length = 0;
    this.sparks.push(...kept);
  }

  // --- burning ---------------------------------------------------------------------------------------

  /** Burn a lit fuse on along its length, both ways from each stretch burnt, and flare at each end it reaches. */
  private burnAlong({ fuse }: { fuse: FuseState }): void {
    if (!fuse.burnt.length) return;
    const reach = fuse.def.speed * this.host.dt;
    for (const stretch of fuse.burnt) {
      // An end within a hair of the fuse's own end is there: two fronts lit alike reach their ends on the same step,
      // whatever the last bits of their sums.
      stretch[0] = stretch[0] - reach < END_HAIR ? 0 : stretch[0] - reach;
      stretch[1] = stretch[1] + reach > fuse.length - END_HAIR ? fuse.length : stretch[1] + reach;
    }
    fuse.burnt = merged({ stretches: fuse.burnt });
    if (fuse.burnt[0][0] <= 0 && fuse.flaresUntil[0] === null) fuse.flaresUntil[0] = this.now + this.stepsOf(FLARE);
    if (fuse.burnt[fuse.burnt.length - 1][1] >= fuse.length && fuse.flaresUntil[1] === null) fuse.flaresUntil[1] = this.now + this.stepsOf(FLARE);
  }

  /** Heat what stands in a flame, light it once it has stood there long enough, and light fuses wherever a flame reaches them. */
  private spread(): void {
    const flames = this.flames();
    const carried = this.host.carried();
    for (const burner of this.burners) {
      if (burner.caught !== null || burner.body === carried) continue;
      const box = this.boxOf(burner), key = keyOf(burner);
      const inFlame = flames.some((flame) => flame.source !== key && overlaps({ flame, box }));
      burner.heat = inFlame ? burner.heat + 1 : Math.max(0, burner.heat - 1);
      if (burner.heat >= this.stepsOf(burner.def.catches === 'spark' ? SPARK_CATCH : CATCH)) burner.caught = this.now;
    }
    for (const fuse of this.fuses) {
      // A fuse on the carried piece is out of the room with it: nothing lights it.
      if (carried && this.isOn({ fuse, body: carried })) continue;
      const path = this.pathOf(fuse);
      for (const flame of flames) {
        if (flame.source === fuse.def.id) continue;
        for (const [from, to] of stretchesInside({ path, box: flame })) fuse.burnt.push([from, to]);
      }
      if (fuse.burnt.length) fuse.burnt = merged({ stretches: fuse.burnt });
    }
    for (const rope of this.ropes) {
      if (rope.caught !== null || rope.parted) continue;
      const path = this.host.cablePath(rope.id);
      const reached = flames.flatMap((flame) => stretchesInside({ path, box: flame }))[0];
      rope.heat = reached ? rope.heat + 1 : Math.max(0, rope.heat - 1);
      if (reached && rope.heat >= this.stepsOf(ROPE_CATCH)) {
        rope.caught = this.now;
        rope.at = pointAlong({ path, distance: (reached[0] + reached[1]) / 2 });
      }
    }
  }

  /** A fuse lies, at one of its points or more, on this body. */
  private isOn({ fuse, body }: { fuse: FuseState; body: string }): boolean {
    return fuse.def.points.some((point) => point.body === body);
  }

  private pathOf(fuse: FuseState): Vec3[] {
    return fuse.def.points.map((point, index) => {
      const { at, rot } = this.host.pose(point.body);
      return add(at, rotate(rot, fuse.local[index]));
    });
  }

  /** The distances along a fuse of its burning ends: each end of a stretch burnt that is not an end of the fuse. */
  private frontsOf(fuse: FuseState): number[] {
    return fuse.burnt.flatMap(([from, to]) => [...(from > 0 ? [from] : []), ...(to < fuse.length ? [to] : [])]);
  }

  private flaringOf(fuse: FuseState): (0 | 1)[] {
    return ([0, 1] as const).filter((end) => fuse.flaresUntil[end] !== null && this.now < fuse.flaresUntil[end]!);
  }
}

/** Stretches along a line, sorted, with those that overlap or touch made one. */
function merged({ stretches }: { stretches: [number, number][] }): [number, number][] {
  const sorted = [...stretches].sort((first, second) => first[0] - second[0]);
  const out: [number, number][] = [];
  for (const [from, to] of sorted) {
    const last = out[out.length - 1];
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else out.push([from, to]);
  }
  return out;
}

/** The point a distance along a path of straight runs. */
export function pointAlong({ path, distance }: { path: Vec3[]; distance: number }): Vec3 {
  let left = distance;
  for (let index = 1; index < path.length; index++) {
    const run = sub(path[index], path[index - 1]), runLength = length(run);
    if (left <= runLength || index === path.length - 1) return add(path[index - 1], scale(run, runLength > 0 ? Math.min(1, left / runLength) : 0));
    left -= runLength;
  }
  return path[0];
}

/** The stretches of a path of straight runs inside a box, as distances along the path (metres). */
function stretchesInside({ path, box }: { path: Vec3[]; box: { min: Vec3; max: Vec3 } }): [number, number][] {
  const out: [number, number][] = [];
  let walked = 0;
  for (let index = 1; index < path.length; index++) {
    const start = path[index - 1], run = sub(path[index], start), runLength = length(run);
    // Where the run enters and leaves the box, as shares of the run: clipped against each pair of faces in turn.
    let enter = 0, leave = 1;
    for (let axis = 0; axis < 3 && enter <= leave; axis++) {
      if (Math.abs(run[axis]) < 1e-12) {
        if (start[axis] < box.min[axis] || start[axis] > box.max[axis]) leave = -1;
        continue;
      }
      const first = (box.min[axis] - start[axis]) / run[axis], second = (box.max[axis] - start[axis]) / run[axis];
      enter = Math.max(enter, Math.min(first, second));
      leave = Math.min(leave, Math.max(first, second));
    }
    if (enter <= leave) out.push([walked + enter * runLength, walked + leave * runLength]);
    walked += runLength;
  }
  return out;
}
