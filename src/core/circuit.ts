//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Electric circuits, built from parts the player can see: metal parts conduct where they touch, wires join two metal
// parts, and devices with two terminals (cells, bulbs, motors, electromagnets, light cells) sit between them. Each step the core
// finds which metal touches what, joins it into nets, and solves the nets by nodal analysis; then a bulb glows by the
// power in it, a motor turns its hinge at a speed set by its voltage, and an electromagnet pulls iron near its pole.
// Nothing acts at a distance: a current flows only along metal and wires, and a magnet reaches a few centimetres.
//
// The first half builds the devices' bodies for the room-file API (builder.ts); the second runs them (sim.ts).

import type RAPIER from '@dimforge/rapier3d-simd-compat';
import { add, cross, dot, length, normalize, quatConj, quatFromEuler, quatMul, rotate, scale, sub, type Quat, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import type { BodyOpts, BodyRef, JointRef } from './builder.ts';
import { solidOf } from './gearing.ts';
import type { BodyDef, Check, DeviceDef, JointDef, Metal, PartDef, ReceiverLook, RoomDesc, Shape, WireDef, WireEnd } from './types.ts';

/**
 * Metal parts this close (metres) begin to conduct, and go on conducting until they are this far apart, so a part at
 * rest on another never flickers.
 */
const TOUCH = 0.003, PART = 0.006;
/** A wire end this close to a metal part is on it. */
const ON_METAL = 0.01;
/** How stiffly a running motor holds its speed (N·m per radian a second): stiffer than any load, up to its torque. */
const MOTOR_GRIP = 1000;
/** A motor with less than this share of its volts across it is off, and its hinge runs free. */
const MOTOR_OFF = 0.02;
/** Every net leaks this much to ground (siemens), so a net joined to nothing has a voltage: none. */
const LEAK = 1e-9;
/** The widest span of hinge limits a motor's hinge may have (radians): the core holds wider ones with the hinge's motor. */
const HINGE_SPAN = 2 * Math.PI - 0.1;

/** A cell's voltage and internal resistance. Bulbs, motors and electromagnets are rated at a cell's volts. */
const CELL_VOLTS = 1.5, CELL_OHMS = 0.1;
const BULB_OHMS = 3, MOTOR_OHMS = 2, MAGNET_OHMS = 3;
/** A light cell's resistance lit by a beam, and dark: as near open as makes no difference. */
const LIGHT_OHMS = 0.5, DARK_OHMS = 1e7;
/** Colours of devices' parts that are not metal. */
const JACKET = '#e9e1cc', PLUS = '#cf3a2f', PORCELAIN = '#f3efe6', GLASS = '#e4ecef', ENAMEL = '#8c3b24', BOBBIN = '#3a3530';
const CAN = '#46617a', CAP = '#3b3f45', STEEL = '#aeb5bd', MARK = '#f0c04a';
/** Wire insulation, in turn: red, black, yellow, blue, green, white. */
const WIRE_COLOURS = ['#c8322b', '#2a2b30', '#e2b23a', '#2f6fbd', '#3c9a4f', '#ece7dc'];

// --- building ---------------------------------------------------------------------------------------

/** A point a wire can be tied to: a body, and a point on it in world coordinates where the room builds it. */
export type WirePoint = [BodyRef, Vec3];
/** A device's body, and its two terminals as points to tie wires to. Current is counted from a to b. */
export interface DeviceRef extends BodyRef { readonly a: WirePoint; readonly b: WirePoint }
export interface CellRef extends BodyRef { readonly plus: WirePoint; readonly minus: WirePoint }
export interface BulbRef extends DeviceRef {
  /** It glows at least `litAt` of full. */
  readonly lit: Check;
}
export interface MagnetRef extends DeviceRef {
  /** The middle of its pole's face, in world coordinates where the room builds it. */
  readonly pole: Vec3;
}

/** Where a device goes and how it is held, as for any body. Fixed unless `carry`. */
export interface DeviceOpts {
  name?: string;
  at: Vec3;
  rot?: Vec3;
  fixed?: boolean;
  carry?: boolean;
  mass?: number;
  color?: number | string;
}
export interface CellOpts extends DeviceOpts { volts?: number; ohms?: number; length?: number; radius?: number }
/** `goal`: a goal wants it lit, so it is drawn with a ring round its glass in the goal's colour (see DeviceDef). */
export interface BulbOpts extends DeviceOpts { volts?: number; ohms?: number; litAt?: number; goal?: boolean }
export interface MagnetOpts extends DeviceOpts { volts?: number; ohms?: number; pull?: number; reach?: number }
/** `look`: how its window shows it lit, as a target's disc does (see ReceiverLook). */
export interface PhotocellOpts extends DeviceOpts { ohms?: number; look?: ReceiverLook }
export interface MotorOpts {
  name?: string;
  joint: JointRef;
  at: Vec3;
  volts?: number;
  ohms?: number;
  speed?: number;
  torque?: number;
  radius?: number;
  length?: number;
  mass?: number;
  color?: number | string;
}

/** A device's body for the builder to make, its def (less its id, the body's), and its terminals' points. */
export interface DeviceMade {
  body: BodyOpts & { parts: PartDef[] };
  device: Omit<DeviceDef, 'id'>;
  ends: [Vec3, Vec3];
}

/** `metal: true` is brass. */
export const metalOf = (m: boolean | Metal | undefined): Metal | undefined => (m === true ? 'brass' : m || undefined);

const piece = (shape: Shape, at: Vec3, o: Partial<PartDef> = {}): PartDef => ({ shape, at, rot: [0, 0, 0], ...o });
const cyl = (radius: number, height: number): Shape => ({ kind: 'cylinder', radius, height });
const box = (size: Vec3): Shape => ({ kind: 'box', size });

function made(o: DeviceOpts, parts: PartDef[], device: Omit<DeviceDef, 'id'>, ends: [Vec3, Vec3], mass: number): DeviceMade {
  const q = quatFromEuler(o.rot);
  return {
    body: { name: o.name, at: o.at, rot: o.rot, fixed: o.fixed ?? !o.carry, carry: o.carry, mass: o.mass ?? mass, parts },
    device,
    ends: ends.map((e) => add(o.at, rotate(q, e))) as [Vec3, Vec3],
  };
}

/** A cell lying along its local X, centred on `at`: + a raised brass cap by a red band, - a flat tin plate. */
export function cellParts(o: CellOpts): DeviceMade {
  const L = o.length ?? 0.2, R = o.radius ?? 0.045, along: Vec3 = [0, 0, 90];
  const parts = [
    piece(cyl(R, L - 0.02), [0, 0, 0], { rot: along, color: o.color ?? JACKET }),
    piece(cyl(R * 0.3, 0.01), [L / 2 - 0.005, 0, 0], { rot: along, metal: 'brass' }),
    piece(cyl(R * 0.85, 0.01), [-L / 2 + 0.005, 0, 0], { rot: along, metal: 'tin' }),
    // The band stops a hair short of the jacket's end, or the two ends would fight over which is drawn.
    piece(cyl(R + 0.002, 0.0385), [L / 2 - 0.03075, 0, 0], { rot: along, color: PLUS, visualOnly: true }),
  ];
  const device = { kind: 'cell' as const, terminals: [1, 2] as [number, number], volts: o.volts ?? CELL_VOLTS, ohms: o.ohms ?? CELL_OHMS };
  return made(o, parts, device, [[L / 2, 0, 0], [-L / 2, 0, 0]], 0.3);
}

/** A bulb in a holder standing on `at`: a brass terminal post each side (along local X), the glass on a socket between. */
export function bulbParts(o: BulbOpts): DeviceMade {
  const post = (x: number) => piece(cyl(0.011, 0.045), [x, 0.0225, 0], { metal: 'brass' });
  const parts = [
    piece(box([0.16, 0.03, 0.09]), [0, 0.015, 0], { color: o.color }),
    post(-0.058),
    post(0.058),
    piece(cyl(0.02, 0.04), [0, 0.05, 0], { color: PORCELAIN }),
    piece({ kind: 'ball', radius: 0.042 }, [0, 0.108, 0], { color: GLASS }),
  ];
  const device = {
    kind: 'bulb' as const, terminals: [1, 2] as [number, number], volts: o.volts ?? CELL_VOLTS, ohms: o.ohms ?? BULB_OHMS, glass: 4, litAt: o.litAt ?? 0.5,
    ...(o.goal ? { goal: true } : {}),
  };
  return made(o, parts, device, [[-0.058, 0.045, 0], [0.058, 0.045, 0]], 0.25);
}

/** An electromagnet standing on `at`: a coil on a base, its iron pole up (local +Y), a brass terminal post each side. */
export function magnetParts(o: MagnetOpts): DeviceMade & { pole: Vec3 } {
  const post = (x: number) => piece(cyl(0.009, 0.04), [x, 0.02, 0.03], { metal: 'brass' });
  const parts = [
    piece(box([0.15, 0.025, 0.1]), [0, 0.0125, 0], { color: o.color }),
    post(-0.058),
    post(0.058),
    piece(cyl(0.032, 0.07), [0, 0.06, -0.008], { color: ENAMEL }),
    piece(cyl(0.016, 0.012), [0, 0.101, -0.008], { metal: 'iron' }),
    piece(cyl(0.039, 0.006), [0, 0.028, -0.008], { color: BOBBIN, visualOnly: true }),
    piece(cyl(0.039, 0.006), [0, 0.092, -0.008], { color: BOBBIN, visualOnly: true }),
  ];
  const device = {
    kind: 'magnet' as const, terminals: [1, 2] as [number, number], volts: o.volts ?? CELL_VOLTS, ohms: o.ohms ?? MAGNET_OHMS,
    pole: 4, pull: o.pull ?? 30, reach: o.reach ?? 0.04,
  };
  const m = made(o, parts, device, [[-0.058, 0.04, 0.03], [0.058, 0.04, 0.03]], 0.6);
  return { ...m, pole: add(o.at, rotate(quatFromEuler(o.rot), [0, 0.107, -0.008])) };
}

/**
 * A light cell standing on `at`: a squat box, its round glass window facing along local +Z (first, so it shows lit as a
 * target's face does, in the goal's colour unless its `look` says otherwise), a brass terminal post each side (along
 * local X). A beam on any of it lights it; lit, it conducts with `ohms` (0.5), and dark hardly at all.
 */
export function photocellParts(o: PhotocellOpts): DeviceMade {
  const post = (x: number) => piece(cyl(0.009, 0.04), [x, 0.02, 0], { metal: 'brass' });
  const parts = [
    piece(cyl(0.045, 0.012), [0, 0.09, 0.031], { rot: [90, 0, 0], color: GLASS }),
    post(-0.085),
    post(0.085),
    piece(box([0.13, 0.16, 0.05]), [0, 0.08, 0], { color: o.color ?? CAN }),
    piece(cyl(0.052, 0.006), [0, 0.09, 0.027], { rot: [90, 0, 0], color: CAP, visualOnly: true }),
  ];
  const device = { kind: 'photocell' as const, terminals: [1, 2] as [number, number], volts: CELL_VOLTS, ohms: o.ohms ?? LIGHT_OHMS };
  return made(o, parts, device, [[-0.085, 0.04, 0], [0.085, 0.04, 0]], 0.4);
}

/**
 * A motor: a can centred on `at`, on the hinge's axis, its shaft towards the hinge's anchor and its two brass terminal
 * tabs at the back. It rides on the hinge's parent body (welded on), or is fixed for a hinge to the room or to a fixed
 * body. Its shaft, collar and a mark on the collar are drawn on the driven body, so they turn with it.
 */
export function motorParts(o: MotorOpts, joint: JointDef, parent: BodyDef | null, driven: BodyDef): DeviceMade & { shaft: PartDef[] } {
  const R = o.radius ?? 0.06, L = o.length ?? 0.14;
  const axis = normalize(joint.axis);
  const ahead = dot(sub(joint.at, o.at), axis);
  const dir = ahead < 0 ? scale(axis, -1) : axis;
  const q = between([0, 1, 0], dir);
  const back = -L / 2 - 0.014;
  const tab = (x: number) => piece(box([0.012, 0.022, 0.026]), [x, back - 0.011, 0], { metal: 'brass' });
  const parts = [
    piece(cyl(R, L), [0, 0, 0], { color: o.color ?? CAN }),
    piece(cyl(R * 0.35, 0.014), [0, L / 2 + 0.007, 0], { color: CAP }),
    piece(cyl(R * 0.92, 0.014), [0, -L / 2 - 0.007, 0], { color: CAP }),
    tab(R * 0.5),
    tab(-R * 0.5),
    piece(cyl(R + 0.002, 0.01), [0, L * 0.28, 0], { color: CAP, visualOnly: true }),
    piece(cyl(R + 0.002, 0.01), [0, -L * 0.28, 0], { color: CAP, visualOnly: true }),
  ];
  const device = {
    kind: 'motor' as const, terminals: [3, 4] as [number, number], volts: o.volts ?? CELL_VOLTS, ohms: o.ohms ?? MOTOR_OHMS,
    joint: joint.id, speed: o.speed ?? 6, torque: o.torque ?? 2,
  };
  const fixed = parent === null || parent.fixed;
  const m = made({ name: o.name, at: o.at, rot: eulerDegrees(q), fixed, mass: o.mass ?? 0.5 }, parts, device, [[R * 0.5, back - 0.022, 0], [-R * 0.5, back - 0.022, 0]], 0.5);
  // The shaft runs from the can's nose to the hinge's anchor, in the driven body's frame.
  const nose = add(o.at, scale(dir, L / 2 + 0.014));
  const run = Math.abs(ahead) - L / 2 - 0.014;
  const shaft: PartDef[] = [];
  if (run > 0.005) {
    const qd = quatFromEuler(driven.rot), inv = quatConj(qd);
    const there = (p: Vec3) => rotate(inv, sub(p, driven.at));
    const rot = eulerDegrees(quatMul(inv, q));
    const collar = add(nose, scale(dir, Math.min(0.012, run / 2)));
    const side = perpendicular(dir);
    shaft.push(
      piece(cyl(0.007, run), there(add(nose, scale(dir, run / 2))), { rot, color: STEEL, visualOnly: true }),
      piece(cyl(0.017, 0.014), there(collar), { rot, color: CAP, visualOnly: true }),
      piece(box([0.012, 0.012, 0.012]), there(add(collar, scale(side, 0.021))), { rot, color: MARK, visualOnly: true }),
    );
  }
  return { ...m, shaft };
}

/** Shortest rotation taking unit vector u onto v. */
function between(u: Vec3, v: Vec3): Quat {
  const d = dot(u, v);
  if (d < -0.999999) {
    const o = perpendicular(u);
    return [o[0], o[1], o[2], 0];
  }
  const c = cross(u, v);
  const n = trig.hypot(c[0], c[1], c[2], 1 + d);
  return [c[0] / n, c[1] / n, c[2] / n, (1 + d) / n];
}

const perpendicular = (u: Vec3): Vec3 => normalize(cross(u, Math.abs(u[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));

/** Euler angles in degrees (X, then Y, then Z, as quatFromEuler takes them) for a rotation. */
function eulerDegrees(q: Quat): Vec3 {
  const [x, y, z, w] = q;
  const m11 = 1 - 2 * (y * y + z * z), m12 = 2 * (x * y - z * w), m13 = 2 * (x * z + y * w);
  const m22 = 1 - 2 * (x * x + z * z), m23 = 2 * (y * z - x * w), m32 = 2 * (y * z + x * w), m33 = 1 - 2 * (x * x + y * y);
  const ey = trig.asin(Math.max(-1, Math.min(1, m13)));
  const [ex, ez] = Math.abs(m13) < 0.9999999 ? [trig.atan2(-m23, m33), trig.atan2(-m12, m11)] : [trig.atan2(m32, m22), 0];
  return [ex, ey, ez].map((a) => (a * 180) / Math.PI) as Vec3;
}

/** A wire's description: each end on the metal part of its body nearest its point. */
export function wireDef(index: number, o: { from: WirePoint; to: WirePoint; length?: number; color?: string }, find: (b: BodyRef) => BodyDef): WireDef {
  const end = ([b, at]: WirePoint): WireEnd => ({ body: b.id, at, part: nearestMetal(find(b), at).part });
  return {
    id: `wire${index + 1}`, from: end(o.from), to: end(o.to),
    length: o.length ?? length(sub(o.to[1], o.from[1])) * 1.15 + 0.06,
    color: o.color ?? WIRE_COLOURS[index % WIRE_COLOURS.length],
  };
}

/** The metal part of a body nearest a point (world coordinates at its build pose), and how far it is from it. */
export function nearestMetal(body: BodyDef, at: Vec3): { part: number; distance: number } {
  const local = rotate(quatConj(quatFromEuler(body.rot)), sub(at, body.at));
  let best = { part: -1, distance: Infinity };
  body.parts.forEach((p, i) => {
    if (!p.metal || p.visualOnly) return;
    const d = distanceTo(p, local);
    if (d < best.distance) best = { part: i, distance: d };
  });
  return best;
}

/** How far a point (body coordinates) is outside a part, or (negative) how deep inside. A hull is taken as its box. */
function distanceTo(p: PartDef, local: Vec3): number {
  const v = rotate(quatConj(quatFromEuler(p.rot)), sub(local, p.at));
  const out = (e: number[]) => { const d = trig.hypot(...e.map((x) => Math.max(x, 0))); return d > 0 ? d : Math.max(...e); };
  const s = solidOf(p.shape);
  switch (s.kind) {
    case 'ball': return length(v) - s.radius;
    case 'cylinder': case 'gear': return out([trig.hypot(v[0], v[2]) - s.radius, Math.abs(v[1]) - s.height / 2]);
    case 'box': case 'wedge': return out(v.map((x, k) => Math.abs(x) - s.size[k] / 2));
    case 'hull': return out([0, 1, 2].map((k) => {
      const lo = Math.min(...s.points.map((q) => q[k])), hi = Math.max(...s.points.map((q) => q[k]));
      return Math.max(lo - v[k], v[k] - hi);
    }));
  }
}

/** Mistakes in a room's circuits: a wire end off metal, a motor on the wrong kind of hinge or off its axis, a magnet with no iron. */
export function circuitProblems(desc: RoomDesc): string[] {
  const problems: string[] = [];
  const body = (id: string) => desc.bodies.find((b) => b.id === id)!;
  for (const w of desc.electric.wires) {
    for (const e of [w.from, w.to]) if (nearestMetal(body(e.body), e.at).distance > ON_METAL) problems.push(`${w.id} has an end on ${e.body} away from any metal part`);
  }
  for (const d of desc.electric.devices) {
    if (d.kind === 'motor') {
      const j = desc.joints.find((x) => x.id === d.joint)!;
      if (j.kind !== 'hinge' || j.clicked || j.ratchet) problems.push(`${d.id} drives ${j.id}, which is not a passive hinge without a ratchet`);
      if (desc.couples.some((c) => c.follower === j.id)) problems.push(`${d.id} drives ${j.id}, which a coupling drives too`);
      if (j.limits && j.limits[1] - j.limits[0] > HINGE_SPAN) problems.push(`${d.id} drives ${j.id}, whose limits are a turn or more apart`);
      const off = sub(body(d.id).at, j.at);
      if (length(sub(off, scale(normalize(j.axis), dot(off, normalize(j.axis))))) > 0.01) problems.push(`${d.id} is not on the axis of ${j.id}`);
    }
    if (d.kind === 'magnet' && !desc.bodies.some((b) => b.id !== d.id && b.parts.some((p) => p.metal === 'iron' && !p.visualOnly))) {
      problems.push(`${d.id} has no iron to pull`);
    }
  }
  return problems;
}

// --- running ----------------------------------------------------------------------------------------

/** What the circuit reads of the room, and drives in it. */
export interface CircuitAccess {
  world: RAPIER.World;
  /** The collider made for each solid part, by its handle. */
  colliders: Map<number, { body: string; part: PartDef }>;
  /** The engine body carrying a body. */
  engineBody(body: string): RAPIER.RigidBody;
  /** A body's pose now. */
  pose(body: string): { at: Vec3; rot: Quat };
  carried(): string | null;
  joint(id: string): RAPIER.UnitImpulseJoint | undefined;
  /** Whether a beam lights a body: a light cell conducts only while it does. */
  lit(body: string): boolean;
  dt: number;
}

/** A solid metal part: its collider, the engine body carrying it, and the node it is part of. */
interface Conductor {
  body: string;
  col: RAPIER.Collider;
  host: RAPIER.RigidBody;
  node: number;
  /** A ball round the part's origin that holds it, for a quick look before measuring. */
  radius: number;
  iron: boolean;
}

/** Two metal parts on different bodies that move apart, and whether they touched at the last step. */
interface Pair { i: Conductor; j: Conductor; touching: boolean }

interface Device {
  def: DeviceDef;
  /** Its terminals' nodes. */
  a: number;
  b: number;
  /** The voltage across it (a less b), and the current through it from a to b (out of a cell's +). */
  volts: number;
  amps: number;
  /** An electromagnet's pole. */
  pole?: Conductor;
}

interface Wire { def: WireDef; a: number; b: number; local: [Vec3, Vec3] }

/** The radius of a ball round a shape's origin that holds it. */
function reach(shape: Shape): number {
  const s = solidOf(shape);
  switch (s.kind) {
    case 'ball': return s.radius;
    case 'cylinder': case 'gear': return trig.hypot(s.radius, s.height / 2);
    case 'box': case 'wedge': return length(s.size) / 2;
    case 'hull': return Math.max(...s.points.map(length));
  }
}

/**
 * The room's circuits as it runs. Nodes are the bodies' metal: all the metal of a body is one node, but each terminal
 * of a device is a node of its own. Metal parts on different bodies that touch join their nodes, as do wires, and the
 * nets that come of it are solved by nodal analysis, a cell standing as a current source of volts / ohms across its
 * internal resistance. A cell shorted out drives its current round the short, and nothing across the short sees a
 * voltage. Built afresh with the room, so the reset puts every bit of it back.
 */
export class Circuit {
  private conductors: Conductor[] = [];
  private pairs: Pair[] = [];
  /** Nodes joined for good: metal parts that touch on bodies that never move apart (fixed, or welded into one). */
  private joined: [number, number][] = [];
  private wires: Wire[] = [];
  private devices: Device[] = [];
  private byId = new Map<string, Device>();
  /** The hinges running motors turn this step, with the speed and torque they turn them at. */
  private spinning = new Map<string, { speed: number; torque: number; grip: number }>();
  private nodeCount: number;
  /** The magnets' pulls for the next step, and the bodies they were last put on. */
  private pushes: { host: RAPIER.RigidBody; force: { x: number; y: number; z: number }; at: { x: number; y: number; z: number } }[] = [];
  private pushed = new Set<RAPIER.RigidBody>();
  private desc: RoomDesc;
  private access: CircuitAccess;

  /** A room's circuits, or null for a room with no wires or devices, which then pays nothing for them. */
  static build(desc: RoomDesc, access: CircuitAccess): Circuit | null {
    return desc.electric.devices.length || desc.electric.wires.length ? new Circuit(desc, access) : null;
  }

  private constructor(desc: RoomDesc, access: CircuitAccess) {
    this.desc = desc;
    this.access = access;
    const nodes = new Map<string, number>();
    const terminals = new Set(desc.electric.devices.flatMap((d) => d.terminals.map((t) => `${d.id}#${t}`)));
    const nodeOf = (body: string, part: number): number => {
      const key = terminals.has(`${body}#${part}`) ? `${body}#${part}` : body;
      if (!nodes.has(key)) nodes.set(key, nodes.size);
      return nodes.get(key)!;
    };
    const colliderOf = new Map<PartDef, RAPIER.Collider>();
    for (const [handle, ref] of access.colliders) colliderOf.set(ref.part, access.world.getCollider(handle));
    const conductorOf = new Map<PartDef, Conductor>();
    for (const b of desc.bodies) {
      b.parts.forEach((p, i) => {
        const col = colliderOf.get(p);
        if (!p.metal || !col) return;
        const c = { body: b.id, col, host: access.engineBody(b.id), node: nodeOf(b.id, i), radius: reach(p.shape), iron: p.metal === 'iron' };
        this.conductors.push(c);
        conductorOf.set(p, c);
      });
    }
    // Metal on bodies that never move apart is measured once; the rest every step.
    const cs = this.conductors;
    for (let i = 0; i < cs.length; i++) {
      for (let k = i + 1; k < cs.length; k++) {
        if (cs[i].body === cs[k].body) continue;
        if (cs[i].host === cs[k].host || (cs[i].host.isFixed() && cs[k].host.isFixed())) {
          if (cs[i].col.contactCollider(cs[k].col, TOUCH)) this.joined.push([cs[i].node, cs[k].node]);
        } else this.pairs.push({ i: cs[i], j: cs[k], touching: false });
      }
    }
    const pose = (id: string) => desc.bodies.find((b) => b.id === id)!;
    const local = (e: WireEnd): Vec3 => rotate(quatConj(quatFromEuler(pose(e.body).rot)), sub(e.at, pose(e.body).at));
    this.wires = desc.electric.wires.map((w) => ({ def: w, a: nodeOf(w.from.body, w.from.part), b: nodeOf(w.to.body, w.to.part), local: [local(w.from), local(w.to)] }));
    for (const d of desc.electric.devices) {
      const dev: Device = { def: d, a: nodeOf(d.id, d.terminals[0]), b: nodeOf(d.id, d.terminals[1]), volts: 0, amps: 0 };
      if (d.kind === 'magnet') dev.pole = conductorOf.get(pose(d.id).parts[d.pole!]);
      this.devices.push(dev);
      this.byId.set(d.id, dev);
    }
    this.nodeCount = nodes.size;
  }

  /** How brightly a bulb glows: the power in it as a share of its rated power. */
  glow(id: string): number {
    const d = this.byId.get(id);
    return d && d.def.kind === 'bulb' ? (d.volts / d.def.volts) ** 2 : 0;
  }

  /** The voltage across a device (terminal a less terminal b; a cell's + less its -). */
  voltage(id: string): number { return this.byId.get(id)?.volts ?? 0; }

  /** The current through a device from terminal a to b, or out of a cell's +. */
  current(id: string): number { return this.byId.get(id)?.amps ?? 0; }

  /**
   * How a running motor turns its hinge this step: its speed (radians a second), its torque (N·m) and how stiffly it
   * holds the speed. The cable solve runs a drum's motor from this; nothing for a hinge no motor is running.
   */
  spin(joint: string): { speed: number; torque: number; grip: number } | undefined {
    return this.spinning.get(joint);
  }

  /** The hinges motors turn. */
  get motorJoints(): string[] {
    return this.devices.filter((d) => d.def.kind === 'motor').map((d) => d.def.joint!);
  }

  /** Where a wire's two ends are now. */
  wireEnds(id: string): [Vec3, Vec3] {
    const w = this.wires.find((x) => x.def.id === id)!;
    return [w.def.from.body, w.def.to.body].map((b, i) => {
      const p = this.access.pose(b);
      return add(p.at, rotate(p.rot, w.local[i]));
    }) as [Vec3, Vec3];
  }

  /**
   * Every wire to a piece would reach it at this pose: its ends no further apart than its length, or no further than
   * they are now.
   */
  reaches(body: string, at: Vec3, rot: Quat): boolean {
    for (const w of this.wires) {
      const ends = [w.def.from.body, w.def.to.body];
      if (!ends.includes(body) || ends[0] === ends[1]) continue;
      const now = this.wireEnds(w.def.id);
      const there = ends.map((b, i) => (b === body ? add(at, rotate(rot, w.local[i])) : now[i]));
      const span = length(sub(there[1], there[0]));
      if (span > w.def.length + 0.03 && span > length(sub(now[1], now[0])) + 1e-6) return false;
    }
    return true;
  }

  /** Take the magnets' pulls of the last step off the bodies they were on: before anything else pushes them this step. */
  unpush(): void {
    for (const b of this.pushed) { b.resetForces(false); b.resetTorques(false); }
    this.pushed.clear();
  }

  /**
   * Put the magnets' pulls on, as forces over the coming step, as gravity is. Given all at once, as an impulse, a pull
   * that presses a light part hard against what it pulls kicks it sideways a little every step, and it walks.
   */
  push(): void {
    for (const p of this.pushes) { p.host.addForceAtPoint(p.force, p.at, true); this.pushed.add(p.host); }
  }

  /** Find what touches what, solve the nets, and set the motors and magnets going for the next step. */
  update(): void {
    const carried = this.access.carried();
    for (const p of this.pairs) {
      if (p.i.body === carried || p.j.body === carried) { p.touching = false; continue; }
      // Once touching, they part only further apart than they met.
      const far = p.touching ? PART : TOUCH;
      const a = p.i.col.translation(), b = p.j.col.translation();
      if (trig.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > p.i.radius + p.j.radius + far) { p.touching = false; continue; }
      p.touching = p.i.col.contactCollider(p.j.col, far) !== null;
    }
    const up = Int32Array.from({ length: this.nodeCount }, (_, i) => i);
    const find = (x: number): number => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; };
    const join = (a: number, b: number) => { a = find(a); b = find(b); if (a !== b) up[Math.max(a, b)] = Math.min(a, b); };
    for (const [a, b] of this.joined) join(a, b);
    for (const p of this.pairs) if (p.touching) join(p.i.node, p.j.node);
    for (const w of this.wires) join(w.a, w.b);
    this.solve(find);
    this.drive(carried);
  }

  /** Nodal analysis: each net's voltage, from the conductances between nets and the currents the cells drive in. */
  private solve(find: (x: number) => number): void {
    const row = new Map<number, number>();
    const rowOf = (node: number) => { const r = find(node); if (!row.has(r)) row.set(r, row.size); return row.get(r)!; };
    const ends = this.devices.map((d) => [rowOf(d.a), rowOf(d.b)]);
    const n = row.size;
    const G = new Float64Array(n * n), I = new Float64Array(n);
    for (let i = 0; i < n; i++) G[i * n + i] = LEAK;
    this.devices.forEach((d, k) => {
      const [a, b] = ends[k], g = 1 / this.ohms(d);
      G[a * n + a] += g; G[b * n + b] += g; G[a * n + b] -= g; G[b * n + a] -= g;
      if (d.def.kind === 'cell') { I[a] += d.def.volts * g; I[b] -= d.def.volts * g; }
    });
    const v = solveLinear(G, I, n);
    this.devices.forEach((d, k) => {
      // The leak leaves a device on an open circuit a few nanovolts: none.
      const across = v[ends[k][0]] - v[ends[k][1]];
      d.volts = Math.abs(across) < 1e-6 * d.def.volts ? 0 : across;
      d.amps = d.def.kind === 'cell' ? (d.def.volts - d.volts) / d.def.ohms : d.volts / this.ohms(d);
    });
  }

  /** A device's resistance now: a light cell's as a beam lights it or not, as the beams last stood. */
  private ohms(d: Device): number {
    return d.def.kind === 'photocell' && !this.access.lit(d.def.id) ? DARK_OHMS : d.def.ohms;
  }

  /**
   * Motors: a velocity motor on the hinge, at the motor's speed in proportion to the voltage across it (its sign the
   * way round), and strong up to its torque in proportion too; off, the hinge runs free with its friction.
   * Electromagnets: a pull on each iron part within reach of the pole, growing as the gap closes, (1 - gap / reach)²,
   * and with the square of the current.
   */
  private drive(carried: string | null): void {
    this.spinning.clear();
    this.pushes = [];
    for (const d of this.devices) {
      const share = d.volts / d.def.volts;
      if (d.def.kind === 'motor') {
        const j = this.access.joint(d.def.joint!);
        if (!j) continue;
        if (Math.abs(share) > MOTOR_OFF) {
          const spin = { speed: d.def.speed! * share, torque: d.def.torque! * Math.min(Math.abs(share), 2), grip: MOTOR_GRIP };
          j.configureMotorVelocity(spin.speed, spin.grip);
          j.setMotorMaxForce(spin.torque);
          this.spinning.set(d.def.joint!, spin);
        } else {
          const def = this.desc.joints.find((x) => x.id === d.def.joint)!;
          j.configureMotorVelocity(0, Math.max(def.friction, 1e-6));
          j.setMotorMaxForce(def.maxForce);
        }
      } else if (d.def.kind === 'magnet' && d.pole) {
        const pull = d.def.pull! * Math.min(share * share, 2.25);
        if (pull < 1e-3) continue;
        const pole = d.pole, r = d.def.reach!;
        const at = pole.col.translation();
        for (const c of this.conductors) {
          if (!c.iron || c.body === carried || c.host === pole.host || !c.host.isDynamic()) continue;
          const b = c.col.translation();
          if (trig.hypot(at.x - b.x, at.y - b.y, at.z - b.z) > pole.radius + c.radius + r) continue;
          const k = pole.col.contactCollider(c.col, r);
          if (!k) continue;
          // Towards the pole, across the gap from the pole's middle: the nearest points of a flat pole on a flat face are
          // anywhere across it, and a pull on the rim would twist both.
          const f = pull * (1 - Math.max(0, k.distance) / r) ** 2;
          const n: Vec3 = [k.normal2.x, k.normal2.y, k.normal2.z];
          const off = sub([at.x, at.y, at.z], [k.point1.x, k.point1.y, k.point1.z]);
          const side = sub(off, scale(n, dot(off, n)));
          const on = (p: { x: number; y: number; z: number }) => { const q = add([p.x, p.y, p.z], side); return { x: q[0], y: q[1], z: q[2] }; };
          this.pushes.push({ host: c.host, force: { x: n[0] * f, y: n[1] * f, z: n[2] * f }, at: on(k.point2) });
          if (pole.host.isDynamic()) this.pushes.push({ host: pole.host, force: { x: -n[0] * f, y: -n[1] * f, z: -n[2] * f }, at: on(k.point1) });
        }
      }
    }
  }
}

/** Solve G v = I (n x n, row by row) by Gaussian elimination with partial pivoting. */
function solveLinear(G: Float64Array, I: Float64Array, n: number): Float64Array {
  const M = Float64Array.from(G), v = Float64Array.from(I);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r * n + c]) > Math.abs(M[p * n + c])) p = r;
    if (p !== c) {
      for (let k = 0; k < n; k++) { const t = M[c * n + k]; M[c * n + k] = M[p * n + k]; M[p * n + k] = t; }
      const t = v[c]; v[c] = v[p]; v[p] = t;
    }
    const d = M[c * n + c];
    for (let r = c + 1; r < n; r++) {
      const f = M[r * n + c] / d;
      if (f === 0) continue;
      for (let k = c; k < n; k++) M[r * n + k] -= f * M[c * n + k];
      v[r] -= f * v[c];
    }
  }
  for (let c = n - 1; c >= 0; c--) {
    let s = v[c];
    for (let k = c + 1; k < n; k++) s -= M[c * n + k] * v[k];
    v[c] = s / M[c * n + c];
  }
  return v;
}
