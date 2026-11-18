//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Standing water. The engine has no fluids, so the core keeps them: each tank (the inner space of an open box on a body,
// or on the room) holds a volume of water. Every step, before the cables are solved, the water finds its level in each
// tank, however the tank tilts and whatever stands in it; runs over rims, through pipes and out of spouts; and pushes:
// up on what it holds up, down on the tank it weighs on, and down on what a falling stream lands on.

import RAPIER from '@dimforge/rapier3d-simd-compat';
import { add, cross, dot, length, normalize, quatConj, quatFromEuler, quatMul, rotate, scale, sub, type Quat, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import { solidOf } from './gearing.ts';
import type { PartDef, PipeDef, RoomDesc, Shape, TankDef } from './types.ts';

/** Water's density, kilograms a cubic metre: a litre weighs a kilogram. */
const RHO = 1000;
const GRAVITY = 9.81;
/**
 * Water over a rim runs out in about SPILL_TIME seconds (the excess over what the tank holds, at that rate), but no
 * faster than SPILL_MAX and no slower than SPILL_MIN cubic metres a second: a tipped bucket pours for a visible while,
 * and the last of it does not trickle for ever.
 */
const SPILL_TIME = 0.4;
const SPILL_MAX = 0.008;
const SPILL_MIN = 0.0004;
/** How far out from the inside of the rim a spill starts to fall (metres): over the wall's top. */
const LIP = 0.035;
/** Rim heights within this (metres) are level, and a full tank spills over every side. */
const LEVEL_RIM = 0.004;
/** A pipe passes this share of what a free jet through its bore would. */
const PIPE_C = 0.6;
/**
 * Below this head (metres) a pipe's flow goes over from the square root of the head to straight in proportion to it,
 * so connected levels settle instead of chattering.
 */
const HEAD_SOFT = 0.02;
/** The share of a valve's way from shut to open that is still shut. */
const VALVE_SEAT = 0.03;
/** Water runs over the rim of a container sunk in another as through a pipe of this bore (metres). */
const RIM_BORE = 0.05;
/** Water's drag on what moves through it, per second, times the mass of water it displaces: up and down, and across. */
const DRAG_UP = 8;
const DRAG_ACROSS = 3;
/** A body whose engine velocity and step's travel differ by more than this (m/s) was moved by hand. */
const TELEPORT = 0.5;
/** The water is still when nothing runs faster than this (cubic metres a second: a hundredth of a litre). */
const STILL = 1e-5;
/** The most cells along a part's longest side, sampling it for the water it displaces. */
const CELLS = 6;
/** What a sample of a solid part in a tank keeps: height, half its height, volume, x, z, and which body. */
const ITEM = 6;
/**
 * A point this near a tank's box (metres), below its level, is in its water: the corner of a piece resting on its floor,
 * but not one standing against the outside of a pane.
 */
const SKIN = 0.003;

/** What the water reads from the simulation that runs it. */
export interface WaterHost {
  world: RAPIER.World;
  dt: number;
  /** The engine body carrying a body: its own, or the one it was welded onto when the room was built. */
  engine(body: string): RAPIER.RigidBody;
  /** The body and part a collider is; nothing for the room's floor and walls. */
  partOf(collider: number): { body: string; part: PartDef } | undefined;
  jointPosition(joint: string): number;
}

/** Water falling: from a rim or a spout, from where it starts to fall, to where it lands, in cubic metres a second. */
export interface Stream {
  from: Vec3;
  start: Vec3;
  end: Vec3;
  rate: number;
  /** It runs under water, and is not seen. */
  hidden: boolean;
  /** It is the water of a murky tank (see TankDef.murky), and is drawn murky. */
  murky: boolean;
  /** The tank it falls into, whose water it lands on unless something stands in the way; none if it falls past them all. */
  into: string | null;
}

/** A pose fixed to an engine body (or the room, null), kept in that body's frame. */
interface Mount { engine: RAPIER.RigidBody | null; at: Vec3; rot: Quat }

/** Where a tank's box is this step: centre, axes and corners (index x + 2y + 4z, a bit set for the + side). */
interface Frame { centre: Vec3; axes: Vec3[]; corners: Vec3[] }

interface Tank {
  def: TankDef;
  mount: Mount;
  half: Vec3;
  /** The box's own volume (cubic metres). */
  size: number;
  volume: number;
  level: number;
  /** This step: on a piece the player carries, so out of the room; where it is; its rim's lowest point. */
  away: boolean;
  frame: Frame;
  rim: number;
  /** What it holds below the rim, less what stands in it; and its open surface's area. */
  capacity: number;
  area: number;
  /** The tank it stands in, and the tanks standing in it (a bucket in a well). */
  container: Tank | null;
  inside: Tank[];
  /** The samples of solid parts in it (see ITEM). */
  items: number[];
}

interface Pipe { def: PipeDef; from: Tank; a: Mount; to: Tank | null; b: Mount }

/** A part sampled for the water it displaces: its turn in its engine body's frame, a cell's half size, the cells' centres. */
interface SampledPart { rot: Quat; half: Vec3; points: Vec3[]; volume: number }
interface Sampled { body: RAPIER.RigidBody; parts: SampledPart[]; centre: Vec3; radius: number }

/** Water on the move this step: from a tank, into one (or lost), and the stream it falls as, if it falls. */
interface Move {
  from: Tank;
  to: Tank | null;
  q: number;
  fall?: { from: Vec3; start: Vec3; skip: RAPIER.RigidBody | null; source: Tank | null };
}

const toV = (v: Vec3) => ({ x: v[0], y: v[1], z: v[2] });
const fromV = (v: { x: number; y: number; z: number }): Vec3 => [v.x, v.y, v.z];
const fromQ = (q: { x: number; y: number; z: number; w: number }): Quat => [q.x, q.y, q.z, q.w];
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
/** A pipe's flow per unit of its full rate, at a head: the square root, going over to straight near level. */
const soft = (head: number) => head / Math.sqrt(head + HEAD_SOFT);
/** A pipe's full rate per root metre of head, for its bore. */
const rate = (bore: number) => PIPE_C * Math.PI * bore * bore * Math.sqrt(2 * GRAVITY);

function poseOf(b: RAPIER.RigidBody | null): { at: Vec3; rot: Quat } {
  return b ? { at: fromV(b.translation()), rot: fromQ(b.rotation()) } : { at: [0, 0, 0], rot: [0, 0, 0, 1] };
}

function mount(engine: RAPIER.RigidBody | null, at: Vec3, rot: Quat): Mount {
  const p = poseOf(engine);
  return { engine, at: rotate(quatConj(p.rot), sub(at, p.at)), rot: quatMul(quatConj(p.rot), rot) };
}

function placed(m: Mount): { at: Vec3; rot: Quat } {
  const p = poseOf(m.engine);
  return { at: add(p.at, rotate(p.rot, m.at)), rot: quatMul(p.rot, m.rot) };
}

/** A box's centre, axes and corners, from its pose and half size. */
function boxFrame(at: Vec3, rot: Quat, half: Vec3): Frame {
  const axes = [rotate(rot, [1, 0, 0]), rotate(rot, [0, 1, 0]), rotate(rot, [0, 0, 1])];
  const corners: Vec3[] = [];
  for (let i = 0; i < 8; i++) {
    let c = at;
    for (let k = 0; k < 3; k++) c = add(c, scale(axes[k], ((i >> k) & 1 ? 1 : -1) * half[k]));
    corners.push(c);
  }
  return { centre: at, axes, corners };
}

/** A world point in a box's own coordinates. */
const local = (f: Frame, p: Vec3): Vec3 => { const d = sub(p, f.centre); return [dot(d, f.axes[0]), dot(d, f.axes[1]), dot(d, f.axes[2])]; };
const inBox = (f: Frame, half: Vec3, p: Vec3): boolean => {
  const l = local(f, p);
  return Math.abs(l[0]) <= half[0] && Math.abs(l[1]) <= half[1] && Math.abs(l[2]) <= half[2];
};

/** The six faces of a box by corner index, each wound outwards. */
const FACES = [[1, 3, 7, 5], [0, 4, 6, 2], [2, 6, 7, 3], [0, 1, 5, 4], [4, 5, 7, 6], [0, 2, 3, 1]];
/** The top face's corners, in order round it. */
const TOP = [2, 3, 7, 6];

/**
 * The part of a box (its corners) below the height h: its volume and centre; and, when asked for, its faces, each wound
 * outwards, and the points round its top (the water's surface, in no order, each twice).
 */
export function below(corners: Vec3[], h: number, faces?: Vec3[][], cap?: Vec3[]): { volume: number; centre: Vec3 } {
  // Measured from a point on the cut, so the cut face itself adds nothing.
  const o: Vec3 = [corners[0][0], h, corners[0][2]];
  let vol = 0, cx = 0, cy = 0, cz = 0;
  for (const f of FACES) {
    const poly: Vec3[] = [];
    for (let k = 0; k < 4; k++) {
      const p = corners[f[k]], q = corners[f[(k + 1) & 3]];
      const pin = p[1] <= h, qin = q[1] <= h;
      if (pin) poly.push(p);
      if (pin !== qin) {
        const t = (h - p[1]) / (q[1] - p[1]);
        const x: Vec3 = [p[0] + t * (q[0] - p[0]), h, p[2] + t * (q[2] - p[2])];
        poly.push(x);
        cap?.push(x);
      }
    }
    if (poly.length < 3) continue;
    faces?.push(poly);
    const a = sub(poly[0], o);
    for (let k = 1; k + 1 < poly.length; k++) {
      const b = sub(poly[k], o), c = sub(poly[k + 1], o);
      const v = dot(a, cross(b, c)) / 6;
      vol += v;
      cx += (v * (a[0] + b[0] + c[0])) / 4;
      cy += (v * (a[1] + b[1] + c[1])) / 4;
      cz += (v * (a[2] + b[2] + c[2])) / 4;
    }
  }
  if (vol <= 1e-15) return { volume: 0, centre: o };
  return { volume: vol, centre: [o[0] + cx / vol, o[1] + cy / vol, o[2] + cz / vol] };
}

/** The points round a flat convex cut, once each, in order round it, wound to face up. */
function ring(points: Vec3[]): Vec3[] {
  const out: Vec3[] = [];
  for (const p of points) if (!out.some((q) => Math.abs(q[0] - p[0]) + Math.abs(q[2] - p[2]) < 1e-7)) out.push(p);
  if (out.length < 3) return out;
  const cx = out.reduce((s, p) => s + p[0], 0) / out.length, cz = out.reduce((s, p) => s + p[2], 0) / out.length;
  // Wound anticlockwise seen from above (x to the right, z towards the viewer), which faces up.
  return out.sort((p, q) => trig.atan2(q[2] - cz, q[0] - cx) - trig.atan2(p[2] - cz, p[0] - cx));
}

/** A shape's bounds about its own origin (a bevel gear, worm or rack's as the solid the engine makes of it). */
function extent(shape: Shape): { lo: Vec3; hi: Vec3 } {
  const s = solidOf(shape);
  switch (s.kind) {
    case 'box': case 'wedge': return { lo: scale(s.size, -0.5), hi: scale(s.size, 0.5) };
    case 'ball': return { lo: [-s.radius, -s.radius, -s.radius], hi: [s.radius, s.radius, s.radius] };
    case 'cylinder': case 'gear': return { lo: [-s.radius, -s.height / 2, -s.radius], hi: [s.radius, s.height / 2, s.radius] };
    case 'hull': return {
      lo: [0, 1, 2].map((k) => Math.min(...s.points.map((p) => p[k]))) as Vec3,
      hi: [0, 1, 2].map((k) => Math.max(...s.points.map((p) => p[k]))) as Vec3,
    };
  }
}

export class Water {
  private host: WaterHost;
  private tanks: Tank[];
  private byId: Map<string, Tank>;
  private pipes: Pipe[];
  private sampled: Sampled[] = [];
  /** The moving bodies the water may push, and where each was a step ago (see motion). */
  private moving: RAPIER.RigidBody[] = [];
  private last = new Map<RAPIER.RigidBody, { com: Vec3; rot: Quat; at: Vec3; local: Vec3 }>();
  /** How fast water ran anywhere in the last step (cubic metres a second). */
  private flowing = 0;
  /** Water falling now, for drawing. */
  streams: Stream[] = [];

  constructor(desc: RoomDesc, host: WaterHost) {
    this.host = host;
    const engine = (body: string | null) => (body === null ? null : host.engine(body));
    this.tanks = desc.water!.tanks.map((def) => {
      const half = scale(def.size, 0.5);
      const m = mount(engine(def.body), def.at, quatFromEuler(def.rot));
      return {
        def, mount: m, half, size: def.size[0] * def.size[1] * def.size[2], volume: def.water / 1000, level: 0,
        away: false, frame: boxFrame(def.at, quatFromEuler(def.rot), half), rim: 0, capacity: 0, area: 0,
        container: null, inside: [], items: [],
      };
    });
    this.byId = new Map(this.tanks.map((t) => [t.def.id, t]));
    this.pipes = desc.water!.pipes.map((p) => {
      const from = this.byId.get(p.from.tank)!;
      const to = 'tank' in p.to ? this.byId.get(p.to.tank)! : null;
      const bEngine = to ? to.mount.engine : engine((p.to as { body: string | null }).body);
      return { def: p, from, a: mount(from.mount.engine, p.from.at, [0, 0, 0, 1]), to, b: mount(bEngine, p.to.at, [0, 0, 0, 1]) };
    });
    this.sample();
    const moving = new Set([...this.sampled.map((s) => s.body), ...this.tanks.map((t) => t.mount.engine)]);
    this.moving = [...moving].filter((b): b is RAPIER.RigidBody => !!b && b.isDynamic());
    this.measure();
  }

  /**
   * Sample every solid part for the water it would displace: the centres of a grid of cells over it, kept where they
   * fall inside it (as the engine sees it), each standing for an equal share of its volume, in its engine body's frame.
   * Fixed parts count only near a tank, where the room builds it.
   */
  private sample(): void {
    const near = this.tanks.map((t) => {
      const cs = t.frame.corners;
      return { lo: [0, 1, 2].map((k) => Math.min(...cs.map((c) => c[k])) - 0.05), hi: [0, 1, 2].map((k) => Math.max(...cs.map((c) => c[k])) + 0.05) };
    });
    const byBody = new Map<RAPIER.RigidBody, Sampled>();
    this.host.world.forEachCollider((c) => {
      const ref = this.host.partOf(c.handle);
      const body = c.parent();
      if (!ref || !body) return;
      const { lo, hi } = extent(ref.part.shape);
      const at = fromV(c.translation()), rot = fromQ(c.rotation());
      if (!body.isDynamic()) {
        const pts = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => add(at, rotate(rot, [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]])));
        const touches = near.some((b) => [0, 1, 2].every((k) => Math.max(...pts.map((p) => p[k])) >= b.lo[k] && Math.min(...pts.map((p) => p[k])) <= b.hi[k]));
        if (!touches) return;
      }
      const size = sub(hi, lo);
      const longest = Math.max(...size);
      const n = size.map((v) => Math.max(1, Math.round((CELLS * v) / longest)));
      const cell = size.map((v, k) => v / n[k]) as Vec3;
      const e = poseOf(body);
      const toBody = (p: Vec3) => rotate(quatConj(e.rot), sub(add(at, rotate(rot, p)), e.at));
      const points: Vec3[] = [];
      for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let k = 0; k < n[2]; k++) {
        const p: Vec3 = [lo[0] + (i + 0.5) * cell[0], lo[1] + (j + 0.5) * cell[1], lo[2] + (k + 0.5) * cell[2]];
        if (c.containsPoint(toV(add(at, rotate(rot, p))))) points.push(toBody(p));
      }
      if (!points.length) points.push(toBody(scale(add(lo, hi), 0.5)));
      const s = byBody.get(body) ?? byBody.set(body, { body, parts: [], centre: [0, 0, 0], radius: 0 }).get(body)!;
      s.parts.push({ rot: quatMul(quatConj(e.rot), rot), half: scale(cell, 0.5), points, volume: c.volume() / points.length });
    });
    for (const s of byBody.values()) {
      const all = s.parts.flatMap((p) => p.points);
      s.centre = scale(all.reduce((m, p) => add(m, p), [0, 0, 0] as Vec3), 1 / all.length);
      s.radius = Math.max(...s.parts.map((p) => Math.max(...p.points.map((q) => length(sub(q, s.centre)))) + length(p.half)));
      this.sampled.push(s);
    }
  }

  // --- each step ------------------------------------------------------------------------------------

  /** Levels, flows and pushes: run before the engine steps (and before the cables are solved, so they count it). */
  step(): void {
    this.measure();
    this.push();
    this.flow();
  }

  /** Where every tank is, what stands in each, and where each one's surface stands. */
  private measure(): void {
    for (const t of this.tanks) {
      t.away = !!t.mount.engine && !t.mount.engine.isEnabled();
      t.container = null;
      t.inside.length = 0;
      t.items.length = 0;
      if (t.away) continue;
      const p = placed(t.mount);
      t.frame = boxFrame(p.at, p.rot, t.half);
      t.rim = Math.min(...TOP.map((i) => t.frame.corners[i][1]));
    }
    const live = this.tanks.filter((t) => !t.away);
    // A tank stands in the smallest larger tank whose box its middle is over, its bottom below that tank's top.
    for (const u of live) {
      for (const t of live) {
        if (t === u || t.size <= u.size || (u.container && u.container.size <= t.size)) continue;
        const l = local(t.frame, u.frame.centre);
        const reach = Math.max(...u.frame.corners.map((c) => Math.abs(dot(sub(c, u.frame.centre), t.frame.axes[1]))));
        if (Math.abs(l[0]) <= t.half[0] && Math.abs(l[2]) <= t.half[2] && l[1] > -t.half[1] && l[1] - reach < t.half[1]) u.container = t;
      }
      u.container?.inside.push(u);
    }
    // Each sample of a solid part goes to the smallest tank it is in, unless that tank is on its own body.
    this.sampled.forEach((s, index) => {
      if (!s.body.isEnabled()) return;
      const { at, rot } = poseOf(s.body);
      const mid = add(at, rotate(rot, s.centre));
      const near = live.filter((t) => {
        const l = local(t.frame, mid);
        return [0, 1, 2].every((k) => Math.abs(l[k]) <= t.half[k] + s.radius);
      });
      if (!near.length) return;
      for (const part of s.parts) {
        const up = rotate(quatConj(quatMul(rot, part.rot)), [0, 1, 0]);
        const e = Math.abs(up[0]) * part.half[0] + Math.abs(up[1]) * part.half[1] + Math.abs(up[2]) * part.half[2];
        for (const q of part.points) {
          const w = add(at, rotate(rot, q));
          let owner: Tank | null = null;
          for (const t of near) if ((!owner || t.size < owner.size) && inBox(t.frame, t.half, w)) owner = t;
          if (owner && owner.mount.engine !== s.body) owner.items.push(w[1], e, part.volume, w[0], w[2], index);
        }
      }
    });
    for (const t of live) this.findLevel(t);
  }

  /** The water's own room below the height h: the box's, less what stands in it there. */
  private free(t: Tank, h: number): number {
    let v = below(t.frame.corners, h).volume;
    const it = t.items;
    for (let i = 0; i < it.length; i += ITEM) v -= it[i + 2] * clamp((h - it[i] + it[i + 1]) / (2 * it[i + 1]), 0, 1);
    for (const u of t.inside) v -= below(u.frame.corners, h).volume;
    return v;
  }

  /**
   * The level: where the water's own room below it is as much as the water, found by halving; or, holding more than fits
   * below the rim's lowest point, the rim, the rest running out over it.
   */
  private findLevel(t: Tank): void {
    const bottom = Math.min(...t.frame.corners.map((c) => c[1]));
    t.capacity = Math.max(0, this.free(t, t.rim));
    if (t.volume > 0 && t.volume >= t.capacity) t.level = t.rim;
    else {
      let lo = bottom, hi = t.rim;
      for (let i = 0; i < 36; i++) {
        const mid = (lo + hi) / 2;
        if (this.free(t, mid) < t.volume) lo = mid; else hi = mid;
      }
      t.level = (lo + hi) / 2;
    }
    const d = 5e-4;
    t.area = Math.max(1e-4, (this.free(t, t.level + d) - this.free(t, t.level - d)) / (2 * d));
  }

  /**
   * The water's pushes, as impulses before the engine steps (so the cable solve sees them): up on each part in it by the
   * weight of the water it displaces, at the middle of what is under; drag against the water, which moves with its tank;
   * the same up on a container sunk in it, for its whole hollow below the surface; and down on each tank's body by the
   * weight of everything below its surface, water and what floats in it, at their middle.
   */
  private push(): void {
    const dt = this.host.dt;
    interface Load { lift: Vec3; liftT: Vec3; drag: Vec3; dragT: Vec3; sub: number; com: Vec3 }
    const loads = new Map<RAPIER.RigidBody, Load>();
    const motion = this.motion();
    const moving = (b: RAPIER.RigidBody) => motion.get(b)!;
    const speed = (b: RAPIER.RigidBody | null, p: Vec3): Vec3 => {
      const m = b && motion.get(b);
      return m ? add(m.v, cross(m.w, sub(p, m.com))) : [0, 0, 0];
    };
    /** Water `vol` displaced at `p` from a tank on `tank`: its lift and drag on `body`. */
    const lift = (body: RAPIER.RigidBody, tank: RAPIER.RigidBody | null, vol: number, p: Vec3) => {
      const L = loads.get(body) ?? loads.set(body, { lift: [0, 0, 0], liftT: [0, 0, 0], drag: [0, 0, 0], dragT: [0, 0, 0], sub: 0, com: moving(body).com }).get(body)!;
      const r = sub(p, L.com);
      const up: Vec3 = [0, RHO * GRAVITY * vol, 0];
      const v = sub(speed(body, p), speed(tank, p));
      const drag: Vec3 = [-RHO * vol * DRAG_ACROSS * v[0], -RHO * vol * DRAG_UP * v[1], -RHO * vol * DRAG_ACROSS * v[2]];
      L.lift = add(L.lift, up);
      L.liftT = add(L.liftT, cross(r, up));
      L.drag = add(L.drag, drag);
      L.dragT = add(L.dragT, cross(r, drag));
      L.sub += vol;
    };
    for (const t of this.tanks) {
      if (t.away) continue;
      const h = t.level, it = t.items;
      const tank = t.mount.engine;
      for (let i = 0; i < it.length; i += ITEM) {
        const y = it[i], e = it[i + 1];
        const under = clamp((h - y + e) / (2 * e), 0, 1);
        if (under <= 0) continue;
        const body = this.sampled[it[i + 5]].body;
        if (!body.isDynamic()) continue;
        lift(body, tank, it[i + 2] * under, [it[i + 3], (y - e + Math.min(h, y + e)) / 2, it[i + 4]]);
      }
      for (const u of t.inside) {
        const ub = u.mount.engine;
        if (!ub || !ub.isDynamic() || ub === tank) continue;
        const sunk = below(u.frame.corners, h);
        if (sunk.volume > 0) lift(ub, tank, sunk.volume, sunk.centre);
      }
      if (tank && tank.isDynamic()) {
        const all = below(t.frame.corners, h);
        if (all.volume > 0) tank.applyImpulseAtPoint(toV([0, -RHO * GRAVITY * all.volume * dt, 0]), toV(all.centre), true);
      }
    }
    for (const [body, L] of loads) {
      // Drag taken implicitly, so a light part held under does not have it overshoot.
      const k = 1 / (1 + (dt * DRAG_UP * RHO * L.sub) / Math.max(body.mass(), 1e-6));
      body.applyImpulse(toV(scale(add(L.lift, scale(L.drag, k)), dt)), true);
      body.applyTorqueImpulse(toV(scale(add(L.liftT, scale(L.dragT, k)), dt)), true);
    }
  }

  /**
   * How each moving body the water may push has moved over the last step: its centre of mass, and its velocity and spin
   * from where it was a step ago. Drag goes by these, not by the velocity the engine reports: a body held up by an
   * impulse at the start of each step against gravity spread over it reports a little sinking while it stands still.
   * A body carried, set down or nudged since goes by the engine's.
   */
  private motion(): Map<RAPIER.RigidBody, { v: Vec3; w: Vec3; com: Vec3 }> {
    const out = new Map<RAPIER.RigidBody, { v: Vec3; w: Vec3; com: Vec3 }>();
    const dt = this.host.dt;
    for (const b of this.moving) {
      if (!b.isEnabled()) { this.last.delete(b); continue; }
      const com = fromV(b.worldCom()), rot = fromQ(b.rotation()), at = fromV(b.translation());
      // Where the centre of mass sits in the body's own frame: it moves only as a load set on the body moves about it
      // (the robot walking on a deck, see body.ts).
      const local = rotate(quatConj(rot), sub(com, at));
      const was = this.last.get(b);
      let v = fromV(b.linvel()), w = fromV(b.angvel());
      if (was) {
        let d = quatMul(rot, quatConj(was.rot));
        if (d[3] < 0) d = [-d[0], -d[1], -d[2], -d[3]];
        const wp = scale([d[0], d[1], d[2]], 2 / dt);
        // The centre of mass moved within the body: the body moved as its frame did, not as its centre of mass.
        const shifted = length(sub(local, was.local)) > 1e-4;
        const vp = shifted ? add(scale(sub(at, was.at), 1 / dt), cross(wp, sub(com, at))) : scale(sub(com, was.com), 1 / dt);
        if (length(sub(vp, v)) < TELEPORT && length(sub(wp, w)) < 4 * TELEPORT) { v = vp; w = wp; }
      }
      this.last.set(b, { com, rot, at, local });
      out.set(b, { v, w, com });
    }
    return out;
  }

  /**
   * Water on the move: over each overfull tank's rim, over the rim of a container sunk below the surface, and through
   * each pipe from the higher head to the lower while the port it leaves by is under water. Falling water lands in
   * the tank straight below it, or is lost, and pushes down on a body it lands on above the water.
   */
  private flow(): void {
    const dt = this.host.dt;
    const moves: Move[] = [];
    for (const t of this.tanks) {
      if (t.away || t.volume <= t.capacity) continue;
      const excess = t.volume - t.capacity;
      const q = Math.min(excess / dt, clamp(excess / SPILL_TIME, SPILL_MIN, SPILL_MAX));
      for (const o of this.outlets(t)) {
        moves.push({ from: t, to: null, q: q * o.share, fall: { from: o.at, start: add(o.at, scale(o.out, LIP)), skip: t.mount.engine, source: t } });
      }
    }
    for (const u of this.tanks) {
      const t = u.container;
      if (!t || u.away) continue;
      const head = t.level - u.rim;
      if (head <= 1e-6 || u.volume >= u.capacity) continue;
      const q = Math.min(rate(RIM_BORE) * soft(head), (u.capacity - u.volume) / dt, (0.5 * head * t.area) / dt);
      moves.push({ from: t, to: u, q });
    }
    for (const p of this.pipes) this.pipeFlow(p, moves);
    // No tank gives more than it holds.
    const out = new Map<Tank, number>();
    for (const m of moves) out.set(m.from, (out.get(m.from) ?? 0) + m.q);
    for (const m of moves) {
      const total = out.get(m.from)! * dt;
      if (total > m.from.volume) m.q *= Math.max(0, m.from.volume) / total;
    }
    this.streams = [];
    for (const m of moves) {
      if (!m.fall || m.q <= 0) continue;
      const f = m.fall;
      if (m.to) {
        // From a port above the water in its own tank: straight down onto the surface.
        this.streams.push({ from: f.from, start: f.start, end: [f.start[0], Math.min(f.start[1], m.to.level), f.start[2]], rate: m.q, hidden: false, murky: !!m.from.def.murky, into: m.to.def.id });
        continue;
      }
      const landed = this.land(f.start, f.skip, f.source, m.q);
      m.to = landed.tank;
      this.streams.push({ from: f.from, start: f.start, end: landed.end, rate: m.q, hidden: landed.hidden, murky: !!m.from.def.murky, into: landed.tank?.def.id ?? null });
    }
    let flowing = 0;
    for (const m of moves) {
      if (m.q <= 0) continue;
      m.from.volume = Math.max(0, m.from.volume - m.q * dt);
      if (m.to) m.to.volume += m.q * dt;
      flowing += m.q;
    }
    this.flowing = flowing;
  }

  /**
   * What share of its flow a pipe's valve passes, 0 to 1: the square root of how far it stands from shut to open, so a
   * float closing it as the water rises shuts it off, rather than ever more slowly. The first VALVE_SEAT of the way is
   * shut, so a tap that sags a hair off its stop does not drip.
   */
  private open(p: Pipe): number {
    const v = p.def.valve;
    if (!v) return 1;
    const x = (this.host.jointPosition(v.joint) - v.shut) / (v.open - v.shut);
    return Math.sqrt(clamp((x - VALVE_SEAT) / (1 - VALVE_SEAT), 0, 1));
  }

  /** A pipe's flow this step, from the higher head to the lower, while the port it leaves by is under water. */
  private pipeFlow(p: Pipe, moves: Move[]): void {
    const dt = this.host.dt, open = this.open(p);
    const A = p.from, B = p.to;
    if (open <= 0 || A.away || B?.away || (p.b.engine && !p.b.engine.isEnabled())) return;
    const a = placed(p.a).at, b = placed(p.b).at;
    // A port's head: the surface over it, or the port itself, out of the water.
    const ea = Math.max(A.level, a[1]), eb = B ? Math.max(B.level, b[1]) : b[1];
    const wet = (t: Tank, at: Vec3) => t.volume > 0 && t.level > at[1];
    const run = (src: Tank, dst: Tank | null, to: Vec3, head: number, below: number) => {
      // No faster than brings the two heads half way together this step.
      const span = 1 / src.area + (dst && wet(dst, to) ? 1 / dst.area : 0);
      const q = Math.min(open * rate(p.def.bore) * soft(head), (0.5 * Math.max(0, src.level - below)) / span / dt);
      if (q <= 0) return;
      // Out of a spout, or out of a port above the water it runs into, it falls.
      const falls = !dst || dst.level < to[1];
      moves.push({ from: src, to: dst, q, fall: falls ? { from: to, start: to, skip: dst ? null : p.b.engine, source: null } : undefined });
    };
    if (ea > eb && wet(A, a)) run(A, B, b, ea - eb, Math.max(a[1], eb));
    else if (B && eb > ea && wet(B, b)) run(B, A, a, eb - ea, Math.max(b[1], ea));
  }

  /**
   * Where an overfull tank spills: the lowest point of its rim (a corner, drawn towards a neighbour as level with it as an
   * edge), and the way out over it, from the rim's middle and the way the opening faces; over every side when the rim
   * is level.
   */
  private outlets(t: Tank): { at: Vec3; share: number; out: Vec3 }[] {
    const rim = TOP.map((i) => t.frame.corners[i]);
    const mid = scale(rim.reduce((s, c) => add(s, c), [0, 0, 0] as Vec3), 1 / 4);
    const up = t.frame.axes[1], across = Math.max(t.half[0], t.half[2]);
    const out = (p: Vec3) => normalize([(p[0] - mid[0]) / across + up[0], 0, (p[2] - mid[2]) / across + up[2]]);
    const ys = rim.map((c) => c[1]);
    const low = Math.min(...ys);
    if (Math.max(...ys) - low < LEVEL_RIM) {
      return [0, 1, 2, 3].map((k) => { const p = scale(add(rim[k], rim[(k + 1) & 3]), 0.5); return { at: p, share: 0.25, out: out(p) }; });
    }
    const i = ys.indexOf(low);
    let at = rim[i], w = 1;
    for (const j of [(i + 1) & 3, (i + 3) & 3]) {
      const k = clamp(1 - (ys[j] - low) / (2 * LEVEL_RIM), 0, 1);
      at = add(at, scale(rim[j], k));
      w += k;
    }
    at = scale(at, 1 / w);
    return [{ at, share: 1, out: out(at) }];
  }

  /**
   * Where water falling from `start` lands: the highest tank whose open top (or box) it falls into before it meets
   * anything solid, or else the first solid thing below. A body it meets above the water gets the falling water's
   * momentum.
   */
  private land(start: Vec3, skip: RAPIER.RigidBody | null, source: Tank | null, q: number): { tank: Tank | null; end: Vec3; hidden: boolean } {
    const ray = new RAPIER.Ray(toV(start), { x: 0, y: -1, z: 0 });
    const hit = this.host.world.castRay(ray, start[1] + 1, true, undefined, undefined, undefined, skip ?? undefined);
    const hitY = hit ? start[1] - hit.timeOfImpact : 0;
    let best: Tank | null = null, bestY = -Infinity;
    for (const t of this.tanks) {
      if (t === source || t.away) continue;
      let y = start[1];
      if (!inBox(t.frame, t.half, start)) {
        const n = t.frame.axes[1];
        if (n[1] < 0.2) continue;
        const c = add(t.frame.centre, scale(n, t.half[1]));
        y = c[1] - (n[0] * (start[0] - c[0]) + n[2] * (start[2] - c[2])) / n[1];
        if (y > start[1]) continue;
        const l = local(t.frame, [start[0], y, start[2]]);
        if (Math.abs(l[0]) > t.half[0] || Math.abs(l[2]) > t.half[2]) continue;
      }
      if (y < hitY - 0.01 || y <= bestY) continue;
      best = t;
      bestY = y;
    }
    const endY = best ? Math.max(hitY, Math.min(best.level, start[1])) : hitY;
    if (hit && endY === hitY) {
      // The falling water's momentum, by how much faster than the surface it lands on it comes down: a paddle wheel
      // under a stream turns no faster than the water falls.
      const body = hit.collider.parent();
      const at = toV([start[0], hitY, start[2]]);
      const faster = body && body.isDynamic() ? Math.sqrt(2 * GRAVITY * Math.max(0, start[1] - hitY)) + body.velocityAtPoint(at).y : 0;
      if (faster > 0) body!.applyImpulseAtPoint({ x: 0, y: -RHO * q * faster * this.host.dt, z: 0 }, at, true);
    }
    return { tank: best, end: [start[0], endY, start[2]], hidden: !!best && best.level > start[1] };
  }

  // --- reading --------------------------------------------------------------------------------------

  /** Nothing ran faster than a hundredth of a litre a second in the last step. */
  still(): boolean {
    return this.flowing <= STILL;
  }

  litres(tank: string): number {
    return (this.byId.get(tank)?.volume ?? 0) * 1000;
  }

  level(tank: string): number {
    return this.byId.get(tank)?.level ?? 0;
  }

  /** Every tank's water, in litres to a hundredth of a millilitre, for a digest of the room. */
  volumes(): number[] {
    return this.tanks.map((t) => Math.round(t.volume * 1e8) / 1e5);
  }

  /**
   * A tank's water where its box is now, for drawing: its faces (each wound outwards) and its surface, in order round
   * it; null when it is empty or carried.
   */
  solid(tank: string): { faces: Vec3[][]; surface: Vec3[] } | null {
    const t = this.byId.get(tank)!;
    if (t.volume <= 1e-7 || (t.mount.engine && !t.mount.engine.isEnabled())) return null;
    const p = placed(t.mount);
    const faces: Vec3[][] = [], cap: Vec3[] = [];
    below(boxFrame(p.at, p.rot, t.half).corners, t.level, faces, cap);
    return faces.length ? { faces, surface: ring(cap) } : null;
  }

  /** Each murky tank holding water and in the room, with its box where it is now. */
  private murkyBoxes(): { tank: Tank; frame: Frame }[] {
    return this.tanks.filter((t) => t.def.murky && t.volume > 1e-7 && !(t.mount.engine && !t.mount.engine.isEnabled())).map((tank) => {
      const pose = placed(tank.mount);
      return { tank, frame: boxFrame(pose.at, pose.rot, tank.half) };
    });
  }

  /**
   * Whether `point` lies under the surface of murky water (see TankDef.murky): in a murky tank's box, or within SKIN of
   * it (a piece resting on its floor or against its side), below its level.
   */
  murkyAt({ point }: { point: Vec3 }): boolean {
    return this.murkyBoxes().some(({ tank, frame }) => point[1] < tank.level && local(frame, point).every((v, k) => Math.abs(v) <= tank.half[k] + SKIN));
  }

  /**
   * Where the line from `from` along `dir` (a unit vector) first goes into murky water within `max` metres: through its
   * surface, or through a side of its tank; null if it goes into none. `from` itself, if it is in murky water already.
   */
  intoMurk({ from, dir, max }: { from: Vec3; dir: Vec3; max: number }): Vec3 | null {
    let nearest: number | null = null;
    for (const { tank, frame } of this.murkyBoxes()) {
      // The water is the box cut by its level: how far along the line it enters and leaves each of the box's slabs, and
      // the room below the level.
      let enter = 0, leave = max;
      const start = local(frame, from), along = frame.axes.map((axis) => dot(dir, axis));
      for (let k = 0; k < 3; k++) {
        if (Math.abs(along[k]) < 1e-12) {
          if (Math.abs(start[k]) > tank.half[k]) leave = -Infinity;
          continue;
        }
        const toLow = (-tank.half[k] - start[k]) / along[k], toHigh = (tank.half[k] - start[k]) / along[k];
        enter = Math.max(enter, Math.min(toLow, toHigh));
        leave = Math.min(leave, Math.max(toLow, toHigh));
      }
      if (Math.abs(dir[1]) < 1e-12) { if (from[1] >= tank.level) leave = -Infinity; }
      else if (dir[1] < 0) enter = Math.max(enter, (tank.level - from[1]) / dir[1]);
      else leave = Math.min(leave, (tank.level - from[1]) / dir[1]);
      if (enter <= leave && (nearest === null || enter < nearest)) nearest = enter;
    }
    return nearest === null ? null : add(from, scale(dir, nearest));
  }

  /** A pipe's path now, port to port (or spout), through its bends. */
  pipePath(pipe: string): Vec3[] {
    const p = this.pipes.find((x) => x.def.id === pipe)!;
    return [placed(p.a).at, ...p.def.via, placed(p.b).at];
  }

}

/** What is wrong with a room's water: a tank that cannot be, or overfull where it is built; a port off its tank; a bad valve. */
export function checkWater(desc: RoomDesc): string[] {
  const out: string[] = [];
  if (!desc.water) return out;
  const tanks = new Map(desc.water.tanks.map((t) => [t.id, t]));
  const frameOf = (t: TankDef) => boxFrame(t.at, quatFromEuler(t.rot), scale(t.size, 0.5));
  for (const t of desc.water.tanks) {
    if (t.size.some((v) => v <= 0)) { out.push(`tank ${t.id} has a size that is not positive`); continue; }
    const f = frameOf(t);
    const room = below(f.corners, Math.min(...TOP.map((i) => f.corners[i][1]))).volume * 1000;
    if (t.water > room + 1e-6) out.push(`tank ${t.id} starts with ${t.water} litres but holds ${room.toFixed(1)} where it is built`);
    if (t.water < 0) out.push(`tank ${t.id} starts with less than no water`);
    // The box is the hollow: one mostly inside its own body's solid parts was given in the wrong place.
    const body = t.body === null ? undefined : desc.bodies.find((b) => b.id === t.body);
    if (body) {
      let inside = 0;
      const n = 4;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
        const l: Vec3 = [((i + 0.5) / n - 0.5) * t.size[0], ((j + 0.5) / n - 0.5) * t.size[1], ((k + 0.5) / n - 0.5) * t.size[2]];
        const w = add(f.centre, add(add(scale(f.axes[0], l[0]), scale(f.axes[1], l[1])), scale(f.axes[2], l[2])));
        const b = rotate(quatConj(quatFromEuler(body.rot)), sub(w, body.at));
        if (body.parts.some((p) => !p.visualOnly && solidAt(p, b))) inside++;
      }
      if (inside > (n * n * n) / 4) out.push(`tank ${t.id}'s box is mostly inside ${body.id}'s solid parts: give the hollow inside it`);
    }
  }
  for (const p of desc.water.pipes) {
    const ends = [{ tank: p.from.tank, at: p.from.at }, ...('tank' in p.to ? [{ tank: p.to.tank, at: p.to.at }] : [])];
    for (const e of ends) {
      const t = tanks.get(e.tank)!;
      const l = local(frameOf(t), e.at).map((v, k) => Math.max(0, Math.abs(v) - t.size[k] / 2));
      if (trig.hypot(...l) > 0.05) out.push(`pipe ${p.id} has a port off its tank ${t.id}`);
    }
    if (p.valve) {
      const j = desc.joints.find((x) => x.id === p.valve!.joint);
      if (!j || (j.kind !== 'hinge' && j.kind !== 'slide')) out.push(`pipe ${p.id} has a valve on something that is not a hinge or a slide`);
      if (p.valve.open === p.valve.shut) out.push(`pipe ${p.id} has a valve that opens where it shuts`);
    }
  }
  return out;
}

/** A point (in its body's frame) is inside a solid part. Hulls are taken as their bounds. */
function solidAt(p: PartDef, at: Vec3): boolean {
  const q = rotate(quatConj(quatFromEuler(p.rot)), sub(at, p.at));
  const s = solidOf(p.shape);
  switch (s.kind) {
    case 'box': return q.every((v, k) => Math.abs(v) <= s.size[k] / 2);
    case 'ball': return length(q) <= s.radius;
    case 'cylinder': case 'gear': return trig.hypot(q[0], q[2]) <= s.radius && Math.abs(q[1]) <= s.height / 2;
    case 'wedge': return q.every((v, k) => Math.abs(v) <= s.size[k] / 2) && q[1] <= s.size[1] / 2 - (s.size[1] * (q[0] + s.size[0] / 2)) / s.size[0];
    case 'hull': { const { lo, hi } = extent(s); return q.every((v, k) => v >= lo[k] && v <= hi[k]); }
  }
}
