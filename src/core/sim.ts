//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The running room: a Rapier world built from a room description, and the player's actions on it.

import RAPIER from '@dimforge/rapier3d-simd-compat';
import {
  IDENTITY, add, cross, dot, eulerOf, length, normalize, overEdges, quatAxisAngle, quatConj, quatFromEuler, quatMul, rotate,
  scale, sub, twistAngle, type Quat, type Vec3,
} from './math.ts';
import { trig } from './exact-math.ts';
import { DENSITY } from './builder.ts';
import { Breakage, weldStays } from './breaking.ts';
import { nearestOnlyTurn, onlyTurned, seatTurn, shapeSymmetry, type Symmetry } from './orient.ts';
import { meshGearing, solidOf, type MeshEdge } from './gearing.ts';
import { Circuit, type CircuitAccess } from './circuit.ts';
import { Water } from './water.ts';
import { Belts, type BeltState, type Hinge } from './belts.ts';
import { Tools, type StrokeKind } from './tools.ts';
import { Hydraulics } from './hydraulics.ts';
import { Fire } from './fire.ts';
import { Body, PLANT_POT, TOOL_GROUPS, plantSpots } from './body.ts';
import { Tipping } from './tipping.ts';
import { Shadows } from './shadows.ts';
import { boundPoints, buildBounds, wedgePoints } from './bounds.ts';
import { wallFootprints } from './walls.ts';

export { boundPoints, buildBounds, wedgePoints };
import type { BodyDef, CableDef, HandleDef, JointDef, PartDef, RoomDesc, SeatDef, Shape, SimView } from './types.ts';
import type { Reach } from './types.ts';
import { REACH_BELOW } from './body.ts';
import { apply } from './replay.ts';

let ready: Promise<void> | null = null;
/** Load the physics engine once. */
export function initPhysics(): Promise<void> {
  return (ready ??= RAPIER.init());
}

export const DT = 1 / 60;
/**
 * A span of time in whole steps. Every timer in the room counts steps, never differences of `time`: that is a sum of
 * steps, so the same span measured from two moments rounds either side of a threshold, and a room reset at one moment
 * would run a step apart from the same room reset at another.
 */
const stepsOf = (seconds: number) => Math.round(seconds / DT);
/** How far the player can reach to click, take or put down (see body.ts, and inReach for a room's own). */
export { REACH } from './body.ts';
/**
 * How far from a seat a piece set down, or a line of sight, may pass and still be caught by it (metres), whatever
 * radius the room gives the seat: a seat catches a piece put at it, never one aimed near it, so a pale copy that snaps
 * into place says where the player aimed, not where the room means the piece to go.
 */
export const SEAT_CATCH = 0.12;
/** How near level with the room's floor (y = 0) a surface point must be to be on it (metres). */
const FLOOR_TOLERANCE = 0.005;
/** How long the goal must hold before the room is solved. */
export const GOAL_HOLD = 1.0;
const GOAL_STEPS = stepsOf(GOAL_HOLD);
/**
 * How long a clicked part held back may go without getting closer before it gives up and holds the nearest stop; and
 * before a click steps on from where the part stands rather than from the stop it was heading for.
 */
const STALL_STEPS = stepsOf(0.5);
const STALL_CLICK_STEPS = stepsOf(0.3);
export const NUDGE = 0.02;
/** The fastest a cable stretched too long is drawn back in, m/s. */
const TAKE_UP = 0.8;
/** How stiff a cable is, newtons per metre of stretch: a millimetre for every hundred kilograms it holds up. */
const CABLE_STIFFNESS = 1e6;
/**
 * How the cable solve reads each body's answers to its pulls: it keeps the last HEFT_KEEP readings and goes by
 * their median, so a joint stop that lets go for a step does not count. A body held fast (by a joint, friction or
 * a stop) is taken as HEFT_MIN of a free body's answer: that many times heavier, no more.
 */
const HEFT_KEEP = 9;
const HEFT_MIN = 0.01;
/** The most joint rows the cable solve takes in, out from the bodies the cables pull on. */
const JOINT_ROWS = 72;
/** The widest span of hinge limits the engine holds (radians): it measures a hinge's angle within one turn. */
const HINGE_SPAN = 2 * Math.PI - 0.1;
/** How far a ratchet slips back before it catches (metres, or radians on a hinge). */
const RATCHET_SLIP = 0.0005;
/** How long a ratchet may keep catching soon after letting go before it narrows its slip (steps: a quarter second). */
const RATCHET_SETTLE = stepsOf(0.25);
/**
 * How near its target a clicked joint has arrived, as a share of its stops' spacing: from there on only its motion
 * keeps the room from resting, not its closing in on the target.
 */
const ARRIVED = 0.1;
/** The furthest a beam is traced in a room of today's sizes (metres); a larger room traces it across itself. */
const BEAM_REACH = 40;
/** The engine's own collision groups for a part, which every part has but a tool's in a room with a body: it meets all. */
const MEETS_ALL = 0xffff_ffff;

/**
 * What the robot reaches for, for a room's own reach (see Sim.inReach): a point; or a body, where it is, or where it
 * would be at `pose` (the carried piece set down).
 */
export type Reaching = { at: Vec3 } | { body: string; pose?: { at: Vec3; rot: Quat } };

export type Refusal = 'end of travel' | 'on its way' | 'not carryable' | 'hands full' | 'nothing held' | 'blocked' | 'no surface'
  | 'too far' | 'seats only' | 'seats or floor' | 'nothing to undo' | 'still out' | 'not that way' | SeatRefusal;
/**
 * Why a seat that would take the carried piece but for one thing refuses it (see Sim.refusingSeats); `in the way`,
 * something not seated there, a moving part of the room, standing in the room the piece would fill; `robot in the way`,
 * the robot's own body standing there, and nothing else.
 */
export type SeatRefusal = 'taken' | 'cable short' | 'wrong way round' | 'out of square' | 'in the way' | 'robot in the way';
export interface ActResult { ok: boolean; reason?: Refusal; flash?: string }
/**
 * What the room has to tell the player of itself, since last asked, rather than of an action it refused (see
 * Sim.takeNotices): a part a click sent on that gave up short of its stop, something holding it back (`held back`),
 * the part that moves (`body`); a shear pin that sheared, the part it held (`sheared`).
 */
export interface Notice { kind: 'held back' | 'sheared'; body: string }
/** Where a piece put down would rest, and the seat it would go in (and a coil's length there, squeezed into a spring seat). */
export interface Placement { at: Vec3; rot: Quat; seat?: string; length?: number }
/**
 * An action on the room, as a recording keeps it. Nothing else a player does moves the room, so these, played again
 * at the steps they came at, play the room again.
 */
export type SimCall =
  | { act: 'click'; handle: string; dir: 1 | -1; n: number }
  | { act: 'take'; body: string }
  | { act: 'place'; at: Vec3 }
  | { act: 'nudge'; body: string; by: Vec3 }
  /**
   * About the vertical, or about `axis` (world coordinates, as the player was facing): a tilt. `counted`, a step a
   * person or an agent turned it by (see turnCarried); absent for a turn made for them, and in recordings that do not
   * count turns.
   */
  | { act: 'turn'; radians: number; axis?: Vec3; counted?: true }
  /** A stroke of the carried tool along the line from the hand at `from` (see src/core/tools.ts). */
  | { act: 'stroke'; kind: StrokeKind; from: Vec3; dir: Vec3; long: boolean }
  /** In a room with a body (see body.ts): walk at this level velocity (m/s, x and z) from now on; or walk to a point. */
  | { act: 'walk'; velocity: [number, number] }
  | { act: 'walkTo'; at: [number, number] }
  | { act: 'reset' }
  /** Take back the last action the room took since the last reset (see Sim.undo). */
  | { act: 'undo' };

/**
 * An action the room does not count, and a hint does not answer: a turn of the carried piece, or, in a room with a body,
 * walking (see body.ts).
 */
export const moveOnly = (call: SimCall): boolean => call.act === 'turn' || call.act === 'walk' || call.act === 'walkTo';

interface JointEntry {
  def: JointDef;
  joint: RAPIER.ImpulseJoint;
  /** Anchors and axis in each body's frame; build-time relative rotation. */
  anchorA: Vec3;
  anchorB: Vec3;
  axisA: Vec3;
  rel0: Quat;
  /** Hinges: the angle counted through whole turns, and the last raw reading it was updated from. */
  turned: number;
  raw: number;
  /** Driven joints: where the motor is taking it (a hinge's target counts whole turns). */
  target?: number;
  /** Clicked joints: position at the last step, and how fast it is moving (units per second). */
  last: number;
  speed: number;
  /** How long a clicked part has sat still short of its stop, in seconds. */
  stalled: number;
  /**
   * Clicked joints: the closest it has come to its target since the target was set, and the step it last got closer
   * (or the joint was made); and whether it has given up to the stop it was already heading for and come no closer
   * since, pushing on held back.
   */
  best: number;
  bestAt: number;
  stuck?: boolean;
  /** The target the last click on it sent it to, until it gets there or gives up short of it (see takeNotices). */
  clickedTo?: number;
  /** Behind a shift gate: the stop a click sent it to, waiting for the other joint to come home first. */
  queued?: number;
  /**
   * Ratchets: the furthest it has gone in its free direction; and whether it has caught since it last went a whole
   * slip past that, so that only travel that far moves the hold on.
   */
  hold?: number;
  caught?: boolean;
  /**
   * Ratchets: how far back it slips before it catches; the furthest back it has been since it last settled into
   * a catch or let go; the steps it last caught and let go at; and the step it began catching again each time soon
   * after letting go.
   */
  slip?: number;
  back?: number;
  caughtAt?: number;
  freedAt?: number;
  recaught?: number;
  /** Notched joints: the notch its motor is drawing it into, unless a coupling or a held limit has the motor. */
  notch?: number;
  /** Whether its motor is currently set up to drive it (as a follower, a holding ratchet or a notch). */
  motorOn: boolean;
  /**
   * Limits the core holds, not the engine: a hinge's whose span is a full turn or more. Its targets stay inside
   * them, and a free hinge turned past one is held there until it comes back inside (`pinned`, the limit).
   */
  held?: [number, number];
  pinned?: number;
  /** While a belt drives it: the most its motor may give, the belt's grip at its rim (see belts.ts). */
  grip?: number;
}

interface PartRef { body: string; part: PartDef }

interface CableEntry {
  def: CableDef;
  /** Each point in its body's frame (or the room's). */
  local: Vec3[];
  /** Drum angles where the room built the cable. */
  start: number[];
}

/**
 * A body in the cable solve: its own inverse mass, the same as heavy as it has lately answered pulls (rl, the
 * share of a free body's answer it gave), its inverse inertia (world-aligned, the upper triangle row by row), its
 * velocity at the end of the step if nothing but gravity acted, and the impulse the solve puts in. Mass, inertia
 * and velocity are as the engine's damping at the end of the step leaves them.
 */
export interface SolveBody {
  b: RAPIER.RigidBody;
  im0: number;
  im: number;
  ii: number[];
  rl: number;
  com: Vec3;
  v0: Vec3;
  w0: Vec3;
  v: Vec3;
  w: Vec3;
  p: Vec3;
  q: Vec3;
  /** The change of velocity the joints' motors and friction give it. */
  vb: Vec3;
  wb: Vec3;
  /** A further share of its push to spread over the step: what of it holds a piston up (see Hydraulics.solved). */
  spread?: number;
  /** How it answers this step says nothing of how heavy it is: a piston at its slide's stop (see Hydraulics.solved). */
  unread?: boolean;
}

/**
 * What the cable solve has learned about how heavily a body answers its pulls: its last few answers, each as a
 * share of the speed a free body would have gained along the solve's push; and the last step's push, the velocity
 * the solve expected of it, its own inverse mass and the share it went by. Only its travel is learned, not its
 * turning: a drum held one way by a pawl or a lug turns freely the other, and taken as heavy it would be flung.
 */
interface Heft {
  answers: number[];
  /** The velocity the solve expected it to end the step with. */
  v: Vec3;
  p: Vec3;
  im: number;
  rl: number;
  pushed: boolean;
}

/**
 * The share of a free body's answer a body gives, from its last answers: 1 for a free body, less for a loaded one.
 * Taken as free until there are HEFT_KEEP answers: a body wrongly taken as heavy would be flung by the pull.
 */
function heftRatio(answers: number[] | undefined): number {
  if (!answers || answers.length < HEFT_KEEP) return 1;
  const sorted = [...answers].sort((a, b) => a - b);
  return sorted[sorted.length >> 1];
}

/** One body's share of a row: the row's direction on it, and the velocity a unit impulse along the row gives it. */
export interface SolveTerm { s: SolveBody; lin: Vec3; ang: Vec3; dv: Vec3; dw: Vec3 }

/** A row of the cable solve: a cable's length (it only pulls) or a drum's motor (up to its strength). */
export interface SolveRow {
  terms: SolveTerm[];
  k: number;
  rhs: number;
  cfm: number;
  lo: number;
  hi: number;
  /** A joint's row: it shapes how the bodies answer, but the engine enforces the joint, so it is not applied. */
  virtual?: boolean;
  /** A taut cable's stretch, which a bias pulls back. */
  stretch?: number;
  /** A cable's row: the cable, whose tension a part that snaps reads. */
  cable?: string;
}

interface SeatEntry {
  def: SeatDef;
  /** Where the body that keeps it square (see SeatDef.square) stood in the seat's body's frame as built. */
  square?: Vec3;
  /** The seat's pose in its body's frame. */
  at: Vec3;
  rot: Quat;
  axis: Vec3;
  /** The axis a plain seat lets a piece turn freely about, in its body's frame (see SeatOrient). */
  spin?: Vec3;
  /** Spring seats: where a coil bears on the body it holds up, in that body's engine frame. */
  top?: Vec3;
}

interface Follow {
  driver: string;
  ratio: number;
  offset: number;
  more?: { driver: string; ratio: number }[];
}

const toV = (v: Vec3) => ({ x: v[0], y: v[1], z: v[2] });
const toQ = (q: Quat) => ({ x: q[0], y: q[1], z: q[2], w: q[3] });
const fromV = (v: { x: number; y: number; z: number }): Vec3 => [v.x, v.y, v.z];
const fromQ = (q: { x: number; y: number; z: number; w: number }): Quat => [q.x, q.y, q.z, q.w];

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

function colliderDesc(shape: Shape): RAPIER.ColliderDesc {
  switch (shape.kind) {
    case 'box': return RAPIER.ColliderDesc.cuboid(shape.size[0] / 2, shape.size[1] / 2, shape.size[2] / 2);
    case 'ball': return RAPIER.ColliderDesc.ball(shape.radius);
    case 'cylinder': case 'gear': return RAPIER.ColliderDesc.cylinder(shape.height / 2, shape.radius);
    case 'wedge': return RAPIER.ColliderDesc.convexHull(new Float32Array(wedgePoints(shape.size).flat()))!;
    case 'hull': return RAPIER.ColliderDesc.convexHull(new Float32Array(shape.points.flat()))!;
    case 'bevel': case 'worm': case 'rack': return colliderDesc(solidOf(shape)); // a cone, a cylinder, a box
  }
}

const AXES: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

/**
 * How far apart two attitudes are (radians): the largest angle between an axis of `a` and the axis of `b` it is to
 * line up with, either way along it, by the closest of `ways`. A way names, for each axis of `a`, the axis of `b`
 * it lines up with, or -1 where it need not line up with any.
 */
function attitudeError(a: Quat, b: Quat, ways: number[][]): number {
  return Math.min(...ways.map((w) => Math.max(...w.map((j, i) =>
    j < 0 ? 0 : trig.acos(Math.min(1, Math.abs(dot(rotate(a, AXES[i]), rotate(b, AXES[j])))))))));
}

/**
 * The turns that leave a body looking as it did, for a body whose one solid part (all its ghost shows) is a plain
 * shape at its origin: the part's rotation, and the ways the part's axes may line up (as attitudeError takes them).
 * A box with two sides alike may stand a quarter turn about the third, a cube any of its 24 ways, a cylinder or
 * gear at any angle about its axis, a ball any way at all. Undefined for anything else, and for a part off the
 * origin, which a turn about its own centre would move away from where the body is judged.
 */
function shapeTurns(def: BodyDef): { rot: Quat; ways: number[][] } | undefined {
  const solid = def.parts.filter((p) => !p.visualOnly);
  if (solid.length !== 1 || length(solid[0].at) > 0.001) return undefined;
  const { shape, rot } = solid[0];
  let ways: number[][];
  if (shape.kind === 'ball') ways = [[-1, -1, -1]];
  else if (shape.kind === 'cylinder' || shape.kind === 'gear') ways = [[-1, 1, -1]];
  else if (shape.kind === 'box') {
    const alike = (i: number, j: number) => Math.abs(shape.size[i] - shape.size[j]) <= 0.001;
    ways = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].filter((w) => w.every((j, i) => alike(i, j)));
    if (ways.length === 1) return undefined;
  } else return undefined;
  return { rot: quatFromEuler(rot), ways };
}

/** A symmetric 3x3 matrix, its upper triangle row by row (Rapier's inverse inertia), times a vector. */
function sdpMul(m: number[], v: Vec3): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[1] * v[0] + m[3] * v[1] + m[4] * v[2],
    m[2] * v[0] + m[4] * v[1] + m[5] * v[2],
  ];
}

/**
 * Solve A x + b = 0 for x, each x[i] kept within [lo[i], hi[i]]: where a bound holds x[i] there, the row may
 * be left unsatisfied, but only on the side the bound pushes (A x + b >= 0 at lo, <= 0 at hi). A is symmetric
 * and positive definite, n x n row by row, and every range holds 0. This is the least of x.A.x / 2 + b.x within
 * the bounds, found by the usual active-set method: from x = 0, step towards the best x with the bounds in hand
 * held, stopping at the first bound crossed (which joins them); when nothing is crossed, let go of the held
 * bound that most wants to come off, until none does.
 */
function solveBoxed(A: Float64Array, b: Float64Array, lo: Float64Array, hi: Float64Array): Float64Array {
  const n = b.length;
  const x = new Float64Array(n);
  const held = new Int8Array(n); // 0 free, -1 at lo, 1 at hi
  const M = new Float64Array(n * n), r = new Float64Array(n), idx: number[] = [];
  const grad = (i: number) => { let s = b[i]; for (let j = 0; j < n; j++) s += A[i * n + j] * x[j]; return s; };
  for (let round = 0; round < 4 * n + 8; round++) {
    idx.length = 0;
    for (let i = 0; i < n; i++) if (!held[i]) idx.push(i);
    const m = idx.length;
    // The step on the free rows that zeroes their rows: A_FF p = -(A x + b)_F.
    for (let a = 0; a < m; a++) {
      r[a] = -grad(idx[a]);
      for (let c = 0; c < m; c++) M[a * m + c] = A[idx[a] * n + idx[c]];
    }
    gauss(M, r, m);
    let step = 1, block = -1, side = 0, size = 0;
    for (let a = 0; a < m; a++) {
      const i = idx[a], p = r[a];
      size = Math.max(size, Math.abs(p));
      if (x[i] + p < lo[i]) { const t = (lo[i] - x[i]) / p; if (t < step) { step = t; block = i; side = -1; } }
      else if (x[i] + p > hi[i]) { const t = (hi[i] - x[i]) / p; if (t < step) { step = t; block = i; side = 1; } }
    }
    if (size > 1e-12) {
      for (let a = 0; a < m; a++) x[idx[a]] += step * r[a];
      if (block >= 0) { x[block] = side < 0 ? lo[block] : hi[block]; held[block] = side; }
      if (step < 1) continue;
    }
    // At the best x for this set: let go of the held bound that most wants to come off, if any does.
    let worst = -1, most = 1e-9;
    for (let i = 0; i < n; i++) {
      if (!held[i]) continue;
      const w = grad(i) * held[i];
      if (w > most) { most = w; worst = i; }
    }
    if (worst < 0) break;
    held[worst] = 0;
  }
  return x;
}

/** Solve M x = r in place (x into r) by Gaussian elimination with partial pivoting; M is m x m row by row. */
function gauss(M: Float64Array, r: Float64Array, m: number): void {
  for (let c = 0; c < m; c++) {
    let piv = c;
    for (let a = c + 1; a < m; a++) if (Math.abs(M[a * m + c]) > Math.abs(M[piv * m + c])) piv = a;
    if (piv !== c) {
      for (let k = 0; k < m; k++) { const t = M[c * m + k]; M[c * m + k] = M[piv * m + k]; M[piv * m + k] = t; }
      const t = r[c]; r[c] = r[piv]; r[piv] = t;
    }
    const d = M[c * m + c];
    if (Math.abs(d) < 1e-12) continue;
    for (let a = c + 1; a < m; a++) {
      const f = M[a * m + c] / d;
      if (f === 0) continue;
      for (let k = c; k < m; k++) M[a * m + k] -= f * M[c * m + k];
      r[a] -= f * r[c];
    }
  }
  for (let c = m - 1; c >= 0; c--) {
    let s = r[c];
    for (let k = c + 1; k < m; k++) s -= M[c * m + k] * r[k];
    const d = M[c * m + c];
    r[c] = Math.abs(d) < 1e-12 ? 0 : s / d;
  }
}

/**
 * Solve the cable solve's rows: the joints' rows hold both ways and come out first (the rest of the rows see the
 * bodies as the joints let them move), then `adjust` may change the rest's right-hand sides knowing how heavily
 * they answer (the diagonal of the reduced A), and the bounded rows are solved by solveBoxed.
 */
function solveRows(
  A: Float64Array, b: Float64Array, lo: Float64Array, hi: Float64Array,
  adjust: (Ar: Float64Array, br: Float64Array, idx: number[]) => void,
): Float64Array {
  const n = b.length;
  const E: number[] = [], F: number[] = [];
  for (let i = 0; i < n; i++) (lo[i] === -Infinity && hi[i] === Infinity ? E : F).push(i);
  const ne = E.length, nf = F.length;
  // Cholesky of the joints' block, a little stiffened so joints that repeat each other do not make it singular.
  const L = new Float64Array(ne * ne);
  for (let i = 0; i < ne; i++) {
    for (let j = 0; j <= i; j++) {
      let s = A[E[i] * n + E[j]];
      if (i === j) s += 1e-9 + 1e-7 * s;
      for (let k = 0; k < j; k++) s -= L[i * ne + k] * L[j * ne + k];
      L[i * ne + j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j * ne + j];
    }
  }
  const solveL = (z: Float64Array) => {
    for (let i = 0; i < ne; i++) { let s = z[i]; for (let k = 0; k < i; k++) s -= L[i * ne + k] * z[k]; z[i] = s / L[i * ne + i]; }
    for (let i = ne - 1; i >= 0; i--) { let s = z[i]; for (let k = i + 1; k < ne; k++) s -= L[k * ne + i] * z[k]; z[i] = s / L[i * ne + i]; }
  };
  const y = Float64Array.from(E, (i) => b[i]);
  solveL(y);
  const X: Float64Array[] = F.map((f) => { const z = Float64Array.from(E, (i) => A[i * n + f]); solveL(z); return z; });
  const Ar = new Float64Array(nf * nf), br = new Float64Array(nf);
  for (let a = 0; a < nf; a++) {
    let s = b[F[a]];
    for (let e = 0; e < ne; e++) s -= A[F[a] * n + E[e]] * y[e];
    br[a] = s;
    for (let c = 0; c < nf; c++) {
      let t = A[F[a] * n + F[c]];
      for (let e = 0; e < ne; e++) t -= A[F[a] * n + E[e]] * X[c][e];
      Ar[a * nf + c] = t;
    }
  }
  adjust(Ar, br, F);
  const xf = solveBoxed(Ar, br, Float64Array.from(F, (i) => lo[i]), Float64Array.from(F, (i) => hi[i]));
  const x = new Float64Array(n);
  F.forEach((f, a) => { x[f] = xf[a]; });
  for (let e = 0; e < ne; e++) {
    let s = -y[e];
    for (let a = 0; a < nf; a++) s -= X[a][e] * xf[a];
    x[E[e]] = s;
  }
  return x;
}

/**
 * How much of a push something takes away from a body (0 to 1): the change of speed it gives the body along the
 * push, against what the push alone gives a free body (free = im * |p|^2, or q.I.q turning).
 */
function heldShare(taken: Vec3, push: Vec3, free: number): number {
  return free > 1e-12 ? Math.max(0, Math.min(1, -dot(taken, push) / free)) : 0;
}

/** Two unit vectors square to a unit axis and to each other. */
function perpendiculars(axis: Vec3): [Vec3, Vec3] {
  const t = normalize(cross(axis, Math.abs(axis[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
  return [t, cross(axis, t)];
}

/** The length of a path through points. */
const pathLength = (pts: Vec3[]): number => pts.slice(1).reduce((s, p, i) => s + length(sub(p, pts[i])), 0);

const nearestIndex = (stops: number[], x: number): number => {
  let k = 0;
  for (let i = 1; i < stops.length; i++) if (Math.abs(stops[i] - x) < Math.abs(stops[k] - x)) k = i;
  return k;
};

/** A clicked joint's k-th stop. One that wraps has its stops again every turn, on without end either way. */
const stopAt = (j: JointDef, k: number): number => {
  const s = j.stops!;
  if (!j.wrap) return s[k];
  const turn = Math.floor(k / s.length);
  return s[k - turn * s.length] + turn * 2 * Math.PI;
};

/** Which of a clicked joint's stops is nearest x: for one that wraps, counting the turns it has made. */
const nearestStop = (j: JointDef, x: number): number => {
  const s = j.stops!;
  if (!j.wrap) return nearestIndex(s, x);
  const turn = Math.floor((x - s[0]) / (2 * Math.PI));
  let best = turn * s.length;
  for (let k = (turn - 1) * s.length; k < (turn + 2) * s.length; k++) if (Math.abs(stopAt(j, k) - x) < Math.abs(stopAt(j, best) - x)) best = k;
  return best;
};

export class Sim implements SimView {
  readonly desc: RoomDesc;
  world!: RAPIER.World;
  /** Each body's engine body: its own, or for one welded on when the room was built, the one it rides on. */
  private bodies = new Map<string, RAPIER.RigidBody>();
  /** Bodies welded onto another when the room was built: the body they ride on, and where they sit on it. */
  private riders = new Map<string, { on: string; at: Vec3; rot: Quat }>();
  private colliders = new Map<number, PartRef>();
  private joints = new Map<string, JointEntry>();
  private roomBody!: RAPIER.RigidBody;
  private receiverBodies = new Set<string>();
  private litSet = new Set<string>();
  private carried: string | null = null;
  private carriedRot: Quat = IDENTITY;
  private readonly symmetries = new Map<string, Symmetry>();
  /** The step the goal began to hold at, while it holds. */
  private goalSince: number | null = null;
  private cables: CableEntry[] = [];
  /** Hinges that wind a cable. While a motor drives one, the cable solve drives it instead of the engine. */
  private drumJoints = new Set<string>();
  /** Bodies the cable solve pushed on this step, whose forces it clears before the next. */
  private forced = new Set<RAPIER.RigidBody>();
  private heft = new Map<RAPIER.RigidBody, Heft>();
  private idOf = new Map<RAPIER.RigidBody, string>();
  /**
   * Bodies an action has moved, taken out of the room or set back in it since the last step. The engine's scene
   * queries know where a body is, and whether it is there, only as of the last step, so until the next one they leave
   * these out, and the core tries the ones in the room by hand where they are now: a second action before the room
   * steps again (a piece set down, then another put or nudged against it) sees what the first did.
   */
  private moved = new Set<RAPIER.RigidBody>();
  /** The room's standing water, if it has any (see water.ts). */
  water: Water | null = null;
  /** Hydraulic cylinders and their lines (src/core/hydraulics.ts), solved with the cables; null in a room without. */
  hydraulics: Hydraulics | null = null;

  private seats: SeatEntry[] = [];
  private seatHolder = new Map<string, string>();
  private seatOf = new Map<string, string>();
  /**
   * Pieces welded into a seat on a tool, each part of the tool (see joinedTo): the tool it is on, and where it sits in
   * that tool's frame, as the seat's weld holds it.
   */
  private joinedAt = new Map<string, { on: string; at: Vec3; rot: Quat }>();
  /** In a room with a body, the parts it walks through: every tool's, and those of the pieces seated on a tool. */
  private passing = new Set<number>();
  /** Couplings in force this step: authored ones (unless declutched) and gears meshed by seating. */
  private follows = new Map<string, Follow>();
  private coupleOffsets: number[] = [];
  private coupleActive: boolean[] = [];
  private meshOffsets = new Map<string, number>();
  /** Belts and chains round pulleys on hinges (see belts.ts). */
  private belts!: Belts;
  /** Each body's pose at the last step, and how fast it moved over that step (m/s, rad/s). */
  private lastPose = new Map<string, { at: Vec3; rot: Quat }>();
  private motion = new Map<string, { v: number; w: number }>();
  beams: Vec3[][] = [];
  /** The room's circuits, or null in a room without any (see circuit.ts). */
  circuit: Circuit | null = null;
  /** Seconds run since the room was built, resets and all: a sum of steps, for showing. Timers count `steps`. */
  time = 0;
  /**
   * Steps run since the room was built, resets and all: when an action came, for a recording, and what every timer in
   * the room counts (see stepsOf).
   */
  steps = 0;
  /**
   * Steps run as play went, resets and all, but not those an undo runs again out of sight (see undo): the clock a
   * recording keeps each action's step by, and plays it back by, which never goes back. With no undo, `steps`.
   */
  ran = 0;
  actions = 0;
  solved = false;
  solvedAt: number | null = null;
  /** The last body an action was refused on, for the view to flash. */
  lastRefusal: { body: string; at: number } | null = null;
  /** What the room has to tell the player, since last asked (see takeNotices). */
  private notices: Notice[] = [];
  /**
   * Every action told since the last reset, or since the room was built, with the step it came at, and whether it is
   * one an undo takes back (`counts`: one the room took, not a turn of a carried piece or a walk): what an undo plays
   * again.
   */
  private sinceReset: { step: number; call: SimCall; counts: boolean }[] = [];
  /** The room's own clocks as the last reset left them, or as it was built: an undo builds it again from there. */
  private resetAt = { steps: 0, time: 0, turnedByRide: 0 };
  /** While an undo plays again the actions before the one it takes back: its steps are not `ran`, and none is told. */
  private replaying = false;
  /** Told of every action on the room, after it, with what came of it. */
  onAct?: (call: SimCall, result?: ActResult) => void;
  /** Parts that break, for a room that has any: what has broken, and the pieces that came off (see breaking.ts). */
  breakage: Breakage | null = null;
  /** The room's tools and the stroke under way (src/core/tools.ts), or null: a room without a tool has none. */
  tools: Tools | null = null;
  /** The player's body, in a room that has one (see body.ts): built where the player starts, and again by the reset. */
  body: Body | null = null;
  /** Blocks that tip and the tip under way (see tipping.ts), or null in a room without: built standing, and by the reset. */
  tipping: Tipping | null = null;
  /**
   * In a room whose view turns with what the robot rides (`turnsWithRide`): how far what it has stood on has turned it
   * about the vertical, all told, since the room was built, resets and all (radians, the way a yaw turns). The sum of
   * each step's turn (Body.turned), so it is the same however the steps are run, and the same played again. The heading
   * is the player's, not the room's: a player turns its own by how far this has gone on since it last looked (see
   * Player.turnWithRide), and the watch page adds it to the heading a recording keeps. 0 in every other room.
   */
  turnedByRide = 0;
  /** Shadows on the room's screens and cuts by its sheets of light (shadows.ts), or null in a room with neither. */
  shadows: Shadows | null = null;
  /** Sparks, parts, fuses and ropes that burn (see fire.ts), or null in a room without: built unburnt, and by the reset. */
  fire: Fire | null = null;
  /** Each outline's body's turns that leave it looking as it did, where its shape has any (shapeTurns). */
  private readonly outlineTurns: Map<string, { rot: Quat; ways: number[][] } | undefined>;

  constructor(desc: RoomDesc) {
    this.desc = desc;
    this.outlineTurns = new Map(desc.outlines.map((o) => [o.id, shapeTurns(desc.bodies.find((b) => b.id === o.body)!)]));
    this.build();
  }

  // --- building -------------------------------------------------------------------------------------

  private build(): void {
    const d = this.desc;
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
    world.timestep = DT;
    world.integrationParameters.numSolverIterations = d.physics.solverIterations;
    world.integrationParameters.numInternalPgsIterations = d.physics.pgsIterations;
    this.world = world;
    this.bodies.clear();
    this.idOf.clear();
    this.colliders.clear();
    this.joints.clear();
    this.carried = null;
    this.litSet.clear();
    this.beams = [];
    this.seatHolder.clear();
    this.seatOf.clear();
    this.joinedAt.clear();
    this.follows.clear();
    this.meshOffsets.clear();
    this.lastPose.clear();
    this.motion.clear();
    this.moved.clear();

    // The room: floor, four walls and a ceiling, all one fixed body.
    const [w, h, dep] = d.size;
    const room = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    this.roomBody = room;
    const slab = (hx: number, hy: number, hz: number, x: number, y: number, z: number) =>
      world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(0.7), room);
    slab(w / 2 + 0.2, 0.1, dep / 2 + 0.2, 0, -0.1, 0);
    slab(w / 2 + 0.2, 0.1, dep / 2 + 0.2, 0, h + 0.1, 0);
    slab(0.1, h / 2, dep / 2, -w / 2 - 0.1, h / 2, 0);
    slab(0.1, h / 2, dep / 2, w / 2 + 0.1, h / 2, 0);
    slab(w / 2, h / 2, 0.1, 0, h / 2, -dep / 2 - 0.1);
    slab(w / 2, h / 2, 0.1, 0, h / 2, dep / 2 + 0.1);

    this.riders = this.planWelds();
    for (const b of d.bodies) if (!this.riders.has(b.id)) this.addBody(b);
    for (const b of d.bodies) if (this.riders.has(b.id)) this.addBody(b);
    // Parts that break, if the room has any: brittle bodies report their knocks, and joints that break are built in
    // two. The reset builds a new one, so everything is whole again.
    this.breakage?.free();
    this.breakage = Breakage.of(d, {
      world, bodies: this.bodies, joints: this.joints, cables: () => this.cables, cableLength: (id) => this.cableLength(id),
      pose: (id) => this.enginePose(id), position: (id) => this.jointPosition(id), dt: DT,
    });
    const tools = d.bodies.filter((b) => b.tool).map((b) => ({ def: b, body: this.bodies.get(b.id)! }));
    this.tools = tools.length ? new Tools(world, room, DT, tools, { joined: (tool) => this.joinedBodies({ tool }) }) : null;
    this.drumJoints = new Set(d.cables.flatMap((c) => c.drums.map((x) => x.joint)));
    for (const j of d.joints) if (!(j.kind === 'weld' && j.a !== null && this.hostOf(j.a) === this.hostOf(j.b))) this.addJoint(j, false);
    this.receiverBodies = new Set(d.receivers.map((r) => r.body));
    this.cables = d.cables.map((c) => ({
      def: c,
      local: c.points.map((p) => this.local(p.body, p.at, false)),
      start: c.drums.map(() => 0),
    }));
    this.breakage?.pinJoints();
    this.forced.clear();
    this.heft.clear();
    this.seats = d.seats.map((s) => {
      const parent = this.buildPose(s.body);
      return {
        def: s,
        at: rotate(quatConj(parent.rot), sub(s.at, parent.at)),
        rot: quatMul(quatConj(parent.rot), quatFromEuler(s.rot)),
        axis: rotate(quatConj(parent.rot), normalize(s.axis)),
        spin: typeof s.orient === 'object' && 'shape' in s.orient && s.orient.spin ? rotate(quatConj(parent.rot), normalize(s.orient.spin)) : undefined,
        top: s.under === undefined ? undefined : this.springTop(s),
        square: s.square && rotate(quatConj(parent.rot), sub(this.buildPose(s.square.body).at, parent.at)),
      };
    });
    for (const s of this.seats) if (s.def.holding) this.seatPiece(s, s.def.holding);
    this.coupleOffsets = d.couples.map((c) => c.offset);
    this.coupleActive = d.couples.map(() => true);
    // Water, in a room that has any, as the room builds it; it reads the bodies through these.
    this.water = d.water ? new Water(d, {
      world, dt: DT, engine: (id) => this.bodies.get(id)!, partOf: (h) => this.colliders.get(h), jointPosition: (id) => this.jointPosition(id),
    }) : null;
    this.belts = new Belts(d, (id) => this.pulleyHinge(id), DT, (id) => this.stopIndex(id));
    // Fire, in a room with a flint, a part that burns, a fuse or a rope that burns: everything unlit.
    this.fire = Fire.of({
      desc: d,
      host: {
        world, pose: (id) => this.bodyPose(id), partOf: (handle) => this.colliders.get(handle), carried: () => this.carried,
        // A cable gone (snapped past its strength) runs nowhere.
        cablePath: (id) => (this.cables.some((c) => c.def.id === id) ? this.cablePath(id) : []),
        burnThrough: (id) => this.breakage?.burnThrough(id), dt: DT,
      },
    });
    // Hydraulics: built afresh, every cylinder full as built.
    this.hydraulics = d.hydraulics.pistons.length ? new Hydraulics(d, {
      jointPosition: (id) => this.jointPosition(id),
      jointAxis: (id) => this.jointAxis(this.joints.get(id)!),
      pose: (id) => this.enginePose(id),
      local: (id, p) => this.local(id, p, false),
      gravity: fromV(world.gravity),
    }) : null;
    // The player's body, in a room that has one: where they start, on the floor, and the plants' pots in its way. The
    // last one's event queue is not the world's, so it goes with it by hand.
    this.body?.events.free();
    this.body = d.body ? this.buildBody() : null;
    // Blocks that tip, in a room with any: each set square on the face it stands on, nothing on its way over.
    this.tipping = Tipping.of({
      desc: d,
      host: {
        engine: ({ id }) => this.bodies.get(id)!,
        body: this.body,
        overlaps: ({ shape, at, rot, except }) => this.overlapsAt({ shape, at, rot, except }),
        // Only what is fixed holds it up: a crate or a board under it could move away and leave it hanging.
        drop: ({ from, most }) => this.world.castRay(new RAPIER.Ray(toV(from), { x: 0, y: -1, z: 0 }), most, true, undefined, undefined, undefined, undefined,
          (collider) => collider.parent()?.isFixed() ?? true)?.timeOfImpact ?? null,
      },
    });
    // Shadows and sections, in a room with a screen or a sheet of light: what casts, read from where the bodies are. The
    // carried piece is out of the room (its engine body is disabled), and so is a body that has shattered.
    this.shadows = Shadows.of({
      desc: d,
      host: {
        pose: ({ body }) => this.bodyPose(body),
        present: ({ body }) => !this.inHand({ body }) && this.bodies.get(body)!.isEnabled(),
        feet: () => this.body?.feet() ?? null,
      },
    });
    // One step so the scene queries (aim, placement, beams) know where everything is from the start.
    world.step();
    this.body?.land();
    this.traceBeams();
    this.shadows?.update();
    // Circuits: what is lit and running from the start.
    this.circuit = Circuit.build(d, this.circuitAccess());
    this.circuit?.update();
  }

  /**
   * The player's body where the player starts (see body.ts). It walks round the plants' pots, as a person does where
   * the robot is only drawn, and through a tool out on a stroke from its hand, and what is seated on a tool with it.
   */
  private buildBody(): Body {
    const d = this.desc;
    if (d.dressing.plants) {
      for (const { x, z } of plantSpots({ size: d.size })) {
        this.world.createCollider(RAPIER.ColliderDesc.cylinder(0.5, PLANT_POT + 0.07).setTranslation(x, 0.5, z), this.roomBody);
      }
    }
    this.passing.clear();
    for (const b of d.bodies) if (b.tool || this.joinedAt.has(b.id)) this.passThrough({ piece: b.id, passes: true });
    // It leans on a block that tips rather than pushing it, for the room to tip (see tipping.ts).
    const tips = new Set(d.bodies.filter((b) => b.tips !== undefined).map((b) => this.bodies.get(b.id)!.handle));
    return new Body({
      world: this.world, at: d.spawn.at, dt: DT, passes: (collider) => this.passing.has(collider.handle),
      ...(tips.size ? { tips: (body: RAPIER.RigidBody) => tips.has(body.handle) } : {}),
    });
  }

  /**
   * In a room with a body, a tool's parts are walked through, and so are those of a piece seated on a tool, which is
   * part of it (`passes`); taken off the tool, a piece that is not a tool itself is met again, as every other part is.
   */
  private passThrough({ piece, passes }: { piece: string; passes: boolean }): void {
    if (!this.desc.body || (!passes && this.tools?.has(piece))) return;
    const engine = this.bodies.get(piece)!;
    for (let i = 0; i < engine.numColliders(); i++) {
      const collider = engine.collider(i);
      collider.setCollisionGroups(passes ? TOOL_GROUPS : MEETS_ALL);
      if (passes) this.passing.add(collider.handle);
      else this.passing.delete(collider.handle);
    }
  }

  /** What the circuits read of the room and drive in it. */
  private circuitAccess(): CircuitAccess {
    return {
      world: this.world, colliders: this.colliders, dt: DT,
      engineBody: (id) => this.bodies.get(id)!,
      pose: (id) => this.bodyPose(id),
      carried: () => this.carried,
      joint: (id) => this.joints.get(id)?.joint as RAPIER.UnitImpulseJoint | undefined,
      lit: (id) => this.litSet.has(id),
    };
  }

  private addBody(b: BodyDef): void {
    const rider = this.riders.get(b.id);
    let body: RAPIER.RigidBody;
    if (rider) {
      body = this.bodies.get(rider.on)!;
      if (b.ccd) body.enableCcd(true);
    } else {
      // A block that tips stands fixed, and is turned over only by the core (see tipping.ts): nothing else shifts it.
      const desc = (b.fixed || b.tips !== undefined ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic())
        .setTranslation(...b.at)
        .setRotation(toQ(quatFromEuler(b.rot)))
        .setLinearDamping(b.linearDamping)
        .setAngularDamping(b.angularDamping)
        .setCcdEnabled(b.ccd)
        // Nothing dozes off: a slow lever would freeze short of where it rests, and a ball left resting against
        // a part that moves away would hang in the air. The rooms are small enough to keep everything awake.
        .setCanSleep(false);
      body = this.world.createRigidBody(desc);
    }
    this.bodies.set(b.id, body);
    if (!rider) this.idOf.set(body, b.id);
    const made: RAPIER.Collider[] = [];
    for (const p of b.parts) {
      if (p.visualOnly) continue;
      const c = colliderDesc(p.shape)
        .setTranslation(...(rider ? add(rider.at, rotate(rider.rot, p.at)) : p.at))
        .setRotation(toQ(rider ? quatMul(rider.rot, quatFromEuler(p.rot)) : quatFromEuler(p.rot)))
        .setFriction(b.friction)
        .setRestitution(b.restitution)
        .setDensity(DENSITY);
      const col = this.world.createCollider(c, body);
      this.colliders.set(col.handle, { body: b.id, part: p });
      made.push(col);
    }
    // Spread the mass asked for over the parts' volumes as the engine measures them (a hull's true volume), so
    // the body weighs exactly that.
    const total = made.reduce((s, c) => s + c.volume(), 0);
    if (b.mass !== undefined && total > 0) for (const c of made) c.setDensity(b.mass / total);
  }

  /**
   * Welds made when the room is built join two bodies into one engine body: the engine holds a fixed joint only
   * softly across a mass ratio (a welded counterweight sags, a welded bob stalls a motor, a loaded weld shakes
   * apart). The welded body's parts go onto its partner's engine body, at the pose they were built in, and the
   * core keeps answering for it by name. Not for pieces the player carries, welds to the room, or bodies also
   * joined some other way.
   */
  private planWelds(): Map<string, { on: string; at: Vec3; rot: Quat }> {
    const d = this.desc;
    const def = new Map(d.bodies.map((b) => [b.id, b]));
    const up = new Map<string, string>();
    const root = (id: string): string => { while (up.has(id)) id = up.get(id)!; return id; };
    for (const j of d.joints) {
      if (j.kind !== 'weld' || j.a === null || def.get(j.a)!.carry || def.get(j.b)!.carry || weldStays(j, def.get(j.a)!, def.get(j.b)!)) continue;
      const a = root(j.a), b = root(j.b);
      if (a === b) continue;
      // A fixed body stays an engine body, so a body welded to it stays put.
      if (def.get(b)!.fixed && !def.get(a)!.fixed) up.set(a, b);
      else up.set(b, a);
    }
    // Bodies also joined some other way (a hinge, slide, spring or rope between them) stay apart.
    const apart = new Set<string>();
    for (const j of d.joints) if (j.kind !== 'weld' && j.a !== null && root(j.a) === root(j.b)) apart.add(root(j.b));
    const riders = new Map<string, { on: string; at: Vec3; rot: Quat }>();
    for (const id of up.keys()) {
      const on = root(id);
      if (apart.has(on)) continue;
      const host = this.buildPose(on), self = this.buildPose(id);
      riders.set(id, { on, at: rotate(quatConj(host.rot), sub(self.at, host.at)), rot: quatMul(quatConj(host.rot), self.rot) });
    }
    return riders;
  }

  /** The body whose engine body carries this one: itself, or the body it was welded onto. */
  private hostOf(id: string): string {
    return this.riders.get(id)?.on ?? id;
  }

  /** A body's pose where the room builds it. */
  private buildPose(id: string | null): { at: Vec3; rot: Quat } {
    if (id === null) return { at: [0, 0, 0], rot: IDENTITY };
    const def = this.desc.bodies.find((b) => b.id === id)!;
    return { at: def.at, rot: quatFromEuler(def.rot) };
  }

  /** Where the engine body carrying a body is: at its build pose, or (live) now. */
  private framePose(id: string | null, live: boolean): { at: Vec3; rot: Quat } {
    if (id === null) return { at: [0, 0, 0], rot: IDENTITY };
    return live ? this.enginePose(id) : this.buildPose(this.hostOf(id));
  }

  /** A world point in the frame of the engine body carrying a body, at its build pose or (live) where it is now. */
  private local(id: string | null, p: Vec3, live: boolean): Vec3 {
    const { at, rot } = this.framePose(id, live);
    return rotate(quatConj(rot), sub(p, at));
  }

  /** Create a joint between two bodies, measured at their build poses or (live) where they are now. */
  private addJoint(j: JointDef, live: boolean): JointEntry {
    const A = j.a === null ? this.roomBody : this.bodies.get(j.a)!;
    const B = this.bodies.get(j.b)!;
    const pa = this.framePose(j.a, live), pb = this.framePose(j.b, live);
    // Counted from the step it is made at, so a joint made by a reset stalls as one made with the room does.
    const fresh = { turned: 0, raw: 0, last: 0, speed: 0, stalled: 0, motorOn: false, best: 0, bestAt: this.steps };
    let entry: JointEntry;
    if (j.kind === 'spring' || j.kind === 'rope') {
      const la = this.local(j.a, j.anchorA!, live), lb = this.local(j.b, j.anchorB!, live);
      const data = j.kind === 'spring'
        ? RAPIER.JointData.spring(j.rest!, j.stiffness, j.damping, toV(la), toV(lb))
        : RAPIER.JointData.rope(j.length!, toV(la), toV(lb));
      const joint = this.world.createImpulseJoint(data, A, B, true);
      joint.setContactsEnabled(j.kind === 'rope' || !!j.contacts);
      entry = { def: j, joint, anchorA: la, anchorB: lb, axisA: [0, 1, 0], rel0: IDENTITY, ...fresh };
    } else if (j.kind === 'weld') {
      const at = pb.at;
      const la = this.local(j.a, at, live), lb = this.local(j.b, at, live);
      // A weld that breaks is built in two, its place held only up to its strength (see breaking.ts).
      const joint = this.breakage?.builds(j) ? this.breakage.weldJoint(j, la, lb, quatConj(pa.rot), quatConj(pb.rot), A, B)
        : this.world.createImpulseJoint(RAPIER.JointData.fixed(toV(la), toQ(quatConj(pa.rot)), toV(lb), toQ(quatConj(pb.rot))), A, B, true);
      joint.setContactsEnabled(false);
      entry = { def: j, joint, anchorA: [0, 0, 0], anchorB: [0, 0, 0], axisA: [0, 1, 0], rel0: IDENTITY, ...fresh };
    } else {
      const axis = normalize(j.axis);
      const at = j.kind === 'slide' ? this.slideLine(A, B, j.at, axis, pa, pb) : j.at;
      const la = this.local(j.a, at, live), lb = this.local(j.b, at, live);
      const axisA = rotate(quatConj(pa.rot), axis);
      const data = j.kind === 'hinge'
        ? RAPIER.JointData.revolute(toV(la), toV(lb), toV(axisA))
        : RAPIER.JointData.prismatic(toV(la), toV(lb), toV(axisA));
      // A hinge or slide that breaks is built in two, its place held only up to its strength (see breaking.ts).
      const joint = this.breakage?.builds(j) ? this.breakage.unitJoint(j, la, lb, axisA, A, B) : this.world.createImpulseJoint(data, A, B, true) as RAPIER.UnitImpulseJoint;
      const qW = between([1, 0, 0], axis);
      joint.setFrameX1(toQ(quatMul(quatConj(pa.rot), qW)));
      joint.setFrameX2(toQ(quatMul(quatConj(pb.rot), qW)));
      joint.setContactsEnabled(false);
      // The engine measures a hinge's angle within one turn, so it holds only limits less than a turn apart; the
      // core holds wider ones (see `held`), a drum's too, whose motor the cable solve runs.
      const wide = j.kind === 'hinge' && j.limits !== undefined && j.limits[1] - j.limits[0] > HINGE_SPAN;
      if (j.limits && !wide) joint.setLimits(j.limits[0], j.limits[1]);
      joint.configureMotorModel(RAPIER.MotorModel.ForceBased);
      joint.setMotorMaxForce(j.maxForce);
      entry = { def: j, joint, anchorA: la, anchorB: lb, axisA, rel0: quatMul(quatConj(pa.rot), pb.rot), ...fresh };
      if (wide) entry.held = j.limits;
      if (j.clicked) entry.target = this.inside(entry, j.stops ? stopAt(j, j.start) : 0);
      else this.release(entry);
    }
    this.joints.set(j.id, entry);
    this.drive(entry);
    return entry;
  }

  /**
   * Where to anchor a slide. It moves the same wherever its anchor sits on a line along its axis, but the engine's
   * slide motor and stops hold a body well only when that line passes through the body's centre of mass: off it,
   * every push along the axis also twists the body, and the solver loses the push. So the anchor moves across the
   * axis, staying where it was along it, onto the moving body's centre of mass, or, when both bodies move, to
   * where the push twists them least.
   */
  private slideLine(A: RAPIER.RigidBody, B: RAPIER.RigidBody, at: Vec3, axis: Vec3, pa: { at: Vec3; rot: Quat }, pb: { at: Vec3; rot: Quat }): Vec3 {
    const e1 = normalize(Math.abs(axis[0]) < 0.9 ? cross(axis, [1, 0, 0]) : cross(axis, [0, 1, 0]));
    const e2 = cross(axis, e1);
    const g1 = cross(e1, axis), g2 = cross(e2, axis);
    // Twist per unit push from an anchor at + a e1 + b e2, for each body: w0 + a g1 + b g2, weighed by its
    // inverse inertia. Find a, b with the least total.
    let m11 = 0, m12 = 0, m22 = 0, r1 = 0, r2 = 0;
    for (const [body, pose] of [[A, pa], [B, pb]] as const) {
      if (!body.isDynamic() || body.mass() <= 0) continue;
      const w0 = cross(sub(at, add(pose.at, rotate(pose.rot, fromV(body.localCom())))), axis);
      // (Read the inertia after the centre of mass, and copy it out: the engine hands both back in one buffer.)
      const m = body.effectiveWorldInvInertia();
      const I = [m.m11, m.m12, m.m13, m.m22, m.m23, m.m33];
      const Ig1 = sdpMul(I, g1), Ig2 = sdpMul(I, g2);
      m11 += dot(g1, Ig1); m12 += dot(g1, Ig2); m22 += dot(g2, Ig2);
      r1 -= dot(Ig1, w0); r2 -= dot(Ig2, w0);
    }
    const det = m11 * m22 - m12 * m12;
    if (!(det > 1e-12 * (m11 + m22) ** 2)) return at;
    const a = (r1 * m22 - r2 * m12) / det, b = (m11 * r2 - m12 * r1) / det;
    return add(at, add(scale(e1, a), scale(e2, b)));
  }

  /**
   * Where a coil in a spring seat bears on the body it holds up: the first of that body straight up the seat's local Y
   * from the seat, where the room builds them, in the frame of the engine body carrying it.
   */
  private springTop(s: SeatDef): Vec3 {
    const up = rotate(quatFromEuler(s.rot), [0, 1, 0]);
    const ray = new RAPIER.Ray(toV(s.at), toV(up));
    let near = Infinity;
    for (const [handle, ref] of this.colliders) {
      const t = ref.body === s.under ? this.world.getCollider(handle).castRay(ray, 10, true) : -1;
      if (t >= 0) near = Math.min(near, t);
    }
    if (near === Infinity) throw new Error(`${s.id}: nothing of ${s.under} stands straight above the seat`);
    return this.local(s.under!, add(s.at, scale(up, near)), false);
  }

  // --- reading state --------------------------------------------------------------------------------

  /** A body's pose now. */
  private bodyPose(id: string | null): { at: Vec3; rot: Quat } {
    const p = this.enginePose(id);
    const r = id === null ? undefined : this.riders.get(id);
    return r ? { at: add(p.at, rotate(p.rot, r.at)), rot: quatMul(p.rot, r.rot) } : p;
  }

  /** The pose now of the engine body carrying a body, which joints and cables are measured in. */
  private enginePose(id: string | null): { at: Vec3; rot: Quat } {
    if (id === null) return { at: [0, 0, 0], rot: IDENTITY };
    const b = this.bodies.get(id)!;
    return { at: fromV(b.translation()), rot: fromQ(b.rotation()) };
  }

  position(id: string): Vec3 { return this.bodyPose(id).at; }
  rotation(id: string): Quat { return this.bodyPose(id).rot; }
  held(): string | null { return this.carried; }

  /**
   * What is seated on the tool `tool`, and is part of it: each piece welded into a seat on it, and into a seat on such a
   * piece that is a tool too, with where it sits in the tool's frame (its origin's point and its turn). Taken up, the
   * tool brings these with it, out of the room with it in the hand and out on its strokes with it; set down, it leaves
   * them seated. Empty for any other body.
   */
  joinedTo({ tool }: { tool: string }): { id: string; at: Vec3; rot: Quat }[] {
    if (!this.joinedAt.size) return [];
    const found: { id: string; at: Vec3; rot: Quat }[] = [];
    const seatedOn = (on: string, frame: { at: Vec3; rot: Quat }) => {
      for (const [id, joined] of this.joinedAt) {
        if (joined.on !== on || id === tool || found.some((piece) => piece.id === id)) continue;
        const pose = { at: add(frame.at, rotate(frame.rot, joined.at)), rot: quatMul(frame.rot, joined.rot) };
        found.push({ id, ...pose });
        seatedOn(id, pose);
      }
    };
    seatedOn(tool, { at: [0, 0, 0], rot: IDENTITY });
    return found;
  }

  /** What is seated on a tool (see joinedTo), with each piece's body and engine body, for the tool's strokes (tools.ts). */
  private joinedBodies({ tool }: { tool: string }) {
    return this.joinedTo({ tool }).map((piece) => ({ ...piece, def: this.desc.bodies.find((b) => b.id === piece.id)!, body: this.bodies.get(piece.id)! }));
  }

  /** What the carried piece weighs, and what is seated on it if it is a tool (kilograms). */
  private heldMass(): number {
    return this.joinedTo({ tool: this.carried! }).reduce((sum, piece) => sum + this.bodies.get(piece.id)!.mass(), this.bodies.get(this.carried!)!.mass());
  }

  /** The body is in the hand, out of the room: the carried piece, or one seated on the carried tool (see joinedTo). */
  inHand({ body }: { body: string | null }): boolean {
    if (body === null || this.carried === null) return false;
    return body === this.carried || this.joinedTo({ tool: this.carried }).some((piece) => piece.id === body);
  }
  lit(receiver: string): boolean { return this.litSet.has(receiver); }
  glow(bulb: string): number { return this.circuit?.glow(bulb) ?? 0; }
  /** A piece can be taken: one the player can carry, unless it has broken or is alight, or a fuse on it burns (see fire.ts). */
  isCarryable(id: string): boolean {
    return (this.desc.bodies.find((b) => b.id === id)?.carry ?? false) && !this.broken(id) && !this.fire?.burningOn({ body: id });
  }
  broken(id: string): boolean { return this.breakage?.broken(id) ?? false; }
  alight(id: string): boolean { return this.fire?.alight(id) ?? false; }
  burnt(id: string): boolean { return this.fire?.burnt(id) ?? false; }

  /** A hinge's angle (radians, counting whole turns) or a slide's offset (metres) from where the room built it. */
  jointPosition(id: string): number {
    const e = this.joints.get(id);
    // A joint that has broken stays where it was when it broke.
    if (!e) return this.breakage!.frozenAt(id);
    if (e.def.kind === 'hinge') return e.turned;
    return this.slideOffset(e);
  }

  /** A hinge's angle within one turn, as the physics engine measures it. */
  private rawAngle(e: JointEntry): number {
    const A = this.enginePose(e.def.a), B = this.enginePose(e.def.b);
    const rel = quatMul(quatConj(A.rot), B.rot);
    return twistAngle(quatMul(rel, quatConj(e.rel0)), e.axisA);
  }

  private slideOffset(e: JointEntry): number {
    const A = this.enginePose(e.def.a), B = this.enginePose(e.def.b);
    const wa = add(A.at, rotate(A.rot, e.anchorA));
    const wb = add(B.at, rotate(B.rot, e.anchorB));
    return dot(sub(wb, wa), rotate(A.rot, e.axisA));
  }

  /** A joint's axis in world coordinates now. */
  private jointAxis(e: JointEntry): Vec3 {
    return rotate(this.enginePose(e.def.a).rot, e.axisA);
  }

  /**
   * The stop a clicked joint stands nearest, or with `heading` the one it is on its way to (where the clicks on it have
   * taken it), counting the turns one that wraps has made.
   */
  stop(id: string, heading = false): number {
    const e = this.joints.get(id)!;
    return e.def.stops ? nearestStop(e.def, heading ? e.target ?? this.jointPosition(id) : this.jointPosition(id)) : 0;
  }

  /** The stop a clicked joint stands nearest: for one that wraps, which of its stops in the turn. */
  private stopIndex(id: string): number {
    const e = this.joints.get(id)!;
    if (!e.def.stops) return 0;
    const k = nearestStop(e.def, this.jointPosition(id)), n = e.def.stops.length;
    return e.def.wrap ? ((k % n) + n) % n : k;
  }

  /** World positions of a spring's or rope's two ends, for drawing. */
  tetherEnds(id: string): [Vec3, Vec3] {
    const e = this.joints.get(id)!;
    const A = this.enginePose(e.def.a), B = this.enginePose(e.def.b);
    return [add(A.at, rotate(A.rot, e.anchorA)), add(B.at, rotate(B.rot, e.anchorB))];
  }

  /** A cable's path through its points now: over an `over` point only where it would otherwise run beneath it. */
  cablePath(id: string): Vec3[] {
    return this.route(this.cables.find((x) => x.def.id === id)!);
  }

  /** A cable's path through its points now, or with those `moved` gives a place moved there. */
  private route(c: CableEntry, moved?: (i: number) => Vec3 | null): Vec3[] {
    const pts = c.def.points.map((p, i) => {
      const there = moved?.(i);
      if (there) return there;
      if (p.body === null) return c.local[i];
      const { at, rot } = this.enginePose(p.body);
      return add(at, rotate(rot, c.local[i]));
    });
    return overEdges(pts, c.def.points.map((p) => p.over ?? false));
  }

  /** A belt or chain as it runs now, for drawing; null while none of its pulleys is there. */
  belt(id: string): BeltState | null {
    return this.belts.state(id);
  }

  /** A pulley's hinge now, as a belt reads it; null while it is not there (a seat's, without its piece). */
  private pulleyHinge(id: string): Hinge | null {
    const e = this.joints.get(id);
    if (!e || e.def.kind !== 'hinge') return null;
    const A = this.enginePose(e.def.a), axis = rotate(A.rot, e.axisA);
    const spin = sub(fromV(this.bodies.get(e.def.b)!.angvel()), e.def.a === null ? [0, 0, 0] : fromV(this.bodies.get(e.def.a)!.angvel()));
    return {
      at: add(A.at, rotate(A.rot, e.anchorA)), axis, position: e.turned, speed: dot(spin, axis),
      mount: e.def.a === null ? null : this.hostOf(e.def.a), stiffness: e.def.stiffness, damping: e.def.damping,
    };
  }

  /** A cable's length now: what it was given, less what its drums have wound in (as solveCables takes it). */
  cableLength(id: string): number {
    return this.currentLength(this.cables.find((x) => x.def.id === id)!);
  }

  /** A cable's length now: as built, less what its drums have wound in. */
  private currentLength(c: CableEntry): number {
    return c.def.length - c.def.drums.reduce((s, d, i) => s + d.radius * (this.jointPosition(d.joint) - c.start[i]), 0);
  }

  insideOutline(id: string): boolean {
    const o = this.desc.outlines.find((x) => x.id === id)!;
    if (this.inHand({ body: o.body })) return false;
    const { at, rot } = this.bodyPose(o.body);
    const dh = trig.hypot(at[0] - o.at[0], at[2] - o.at[2]);
    const dv = Math.abs(at[1] - o.at[1]);
    if (dh > o.horizontal || dv > o.vertical) return false;
    // Attitude error, treating a half turn about any of the body's axes as the same pose, and for a body of one
    // plain shape, any turn that leaves the shape looking as it did (taken about the part's axes, never stricter).
    const target = quatFromEuler(o.rot);
    let err = attitudeError(rot, target, [[0, 1, 2]]);
    const turns = this.outlineTurns.get(o.id);
    if (turns) err = Math.min(err, attitudeError(quatMul(rot, turns.rot), quatMul(target, turns.rot), turns.ways));
    return err <= (o.angle * Math.PI) / 180;
  }

  inZone(body: string, zone: string): boolean {
    if (this.inHand({ body })) return false;
    const z = this.desc.zones.find((x) => x.id === zone)!;
    const p = this.position(body);
    return [0, 1, 2].every((i) => Math.abs(p[i] - z.at[i]) <= z.size[i] / 2);
  }

  litres(tank: string): number { return this.water?.litres(tank) ?? 0; }

  standing(): { at: Vec3; on: string | null } | null {
    if (!this.body) return null;
    // The body whose part it stands on: one welded onto another when the room was built, not the one it rides on.
    const ground = this.body.ground;
    return { at: this.body.feet(), on: ground ? this.colliders.get(ground.collider.handle)?.body ?? null : null };
  }
  waterLevel(tank: string): number { return this.water?.level(tank) ?? 0; }

  overlap({ id }: { id: string }): { cover: number; spill: number } {
    if (!this.shadows) throw new Error(`no screen or sheet of light ${id}: the room has none`);
    return this.shadows.overlap({ id });
  }

  seated(seat: string): string | null {
    const holder = this.seatHolder.get(seat);
    if (!holder || holder === this.carried) return null;
    // A piece knocked out of a plain seat no longer counts as seated.
    const s = this.seats.find((x) => x.def.id === seat)!;
    const at = this.seatPose(s).at;
    return length(sub(this.position(holder), at)) <= Math.max(s.def.radius, 0.05) ? holder : null;
  }

  /**
   * Axis-aligned world bounds of every solid part where it is now, except what is in the hand (see inHand); of an
   * interior wall's, those of slices along it, so a wall that runs askew fills no more than the strip it stands on.
   */
  partBoxes(): { min: Vec3; max: Vec3 }[] {
    const out: { min: Vec3; max: Vec3 }[] = [];
    for (const def of this.desc.bodies) {
      if (this.inHand({ body: def.id })) continue;
      const { at, rot } = this.bodyPose(def.id);
      for (const p of def.parts) {
        if (p.visualOnly) continue;
        if (def.wall) { out.push(...wallFootprints({ part: p, at, rot })); continue; }
        const q = quatFromEuler(p.rot);
        const pts = boundPoints(p.shape).map((v) => add(at, rotate(rot, add(p.at, rotate(q, v)))));
        out.push({
          min: [0, 1, 2].map((i) => Math.min(...pts.map((v) => v[i]))) as Vec3,
          max: [0, 1, 2].map((i) => Math.max(...pts.map((v) => v[i]))) as Vec3,
        });
      }
    }
    return out;
  }

  /** Axis-aligned world bounds of a body's solid parts where it is now. */
  bounds(id: string): { min: Vec3; max: Vec3 } {
    const { at, rot } = this.bodyPose(id);
    const b = turnedBounds(this.desc.bodies.find((d) => d.id === id)!, rot);
    return { min: add(at, b.min), max: add(at, b.max) };
  }

  /**
   * Whether a body lies wholly under the surface of murky water (see TankDef.murky), every corner of its parts there,
   * drawn-only parts too, so none of it shows and the crosshair cannot reach it. Never the carried piece, nor in a room
   * with no murky water.
   */
  hiddenInWater({ body }: { body: string }): boolean {
    const water = this.water;
    if (!water || body === this.carried || !this.desc.water!.tanks.some((tank) => tank.murky)) return false;
    const { at, rot } = this.bodyPose(body);
    const parts = this.desc.bodies.find((d) => d.id === body)!.parts;
    return parts.length > 0 && parts.every((part) => {
      const turn = quatFromEuler(part.rot);
      return boundPoints(part.shape).every((corner) => water.murkyAt({ point: add(at, rotate(rot, add(part.at, rotate(turn, corner)))) }));
    });
  }

  /**
   * Whether nothing of what a handle works can be seen or aimed at for murky water (see TankDef.murky): the body it is on
   * wholly hidden in it (see hiddenInWater), and the handle's own point under it too. A person clicks any part of a body
   * it is on that shows, as the player has it.
   */
  handleHiddenInWater({ handleId }: { handleId: string }): boolean {
    const handle = this.desc.handles.find((h) => h.id === handleId)!;
    return this.hiddenInWater({ body: handle.body })
      && this.water!.murkyAt({ point: add(this.position(handle.body), rotate(this.rotation(handle.body), handle.at)) });
  }

  /**
   * Every free body has stopped moving: judged by how far it moved over the last step, not by the velocity the
   * engine reports, which can swing back and forth within a step (a load hanging on a cable) while nothing moves.
   */
  atRest(): boolean {
    if (!this.partsArrived()) return false;
    // Nor while a shard or a sheared pin is still falling (see breaking.ts), nor while sparks fly, a fuse burns or a part
    // heats in a flame (see fire.ts).
    if (this.breakage?.falling(this.steps)) return false;
    if (this.fire?.busy()) return false;
    // A tool out on a stroke is still on its way, and so is the body, walking, riding or falling.
    if (this.tools?.out) return false;
    if (this.body?.going) return false;
    // Nor while a block tips (see tipping.ts).
    if (this.tipping?.busy) return false;
    for (const [id, b] of this.bodies) {
      if (b.isFixed() || !b.isEnabled() || id === this.carried || this.riders.has(id)) continue;
      const m = this.motion.get(id);
      if (!m || m.v > 0.02 || m.w > 0.06) return false;
    }
    // Water still running is not at rest.
    return !this.water || this.water.still();
  }

  /**
   * Every clicked part has come to the stop it was sent to, or has stopped getting closer to it (see closing), with no
   * click held back behind a shift gate: what a hint waits for past its two seconds (see HINT_WAIT in src/main.ts), so
   * a crank wound twelve turns, two seconds a turn, is not taken for one wound seven. A part stalled short of its stop
   * counts as come, so this never waits for ever.
   */
  partsArrived(): boolean {
    for (const id of this.joints.keys()) if (this.arriving(id)) return false;
    return true;
  }

  /**
   * Whether a clicked part is still on its way to the stop it was sent to (see closing), or has a click held back behind
   * a shift gate: a drag's guide stays lit meanwhile (see Player.dragGuide).
   */
  arriving(id: string): boolean {
    const e = this.joints.get(id)!;
    return e.queued !== undefined || this.closing(e);
  }

  /**
   * A clicked joint still on its way to its target, however slowly: not yet arrived (ARRIVED), and getting closer as
   * the give-up rule counts it, by a fiftieth of a stop spacing in the last half second (see step). One that has
   * stopped getting closer, held back or pushing on within the give-up rule's dead zone, is not.
   */
  private closing(e: JointEntry): boolean {
    return e.def.clicked && e.target !== undefined && !e.stuck && this.steps - e.bestAt <= STALL_STEPS
      && Math.abs(this.jointPosition(e.def.id) - e.target) > ARRIVED * this.pitch(e);
  }

  private measureMotion(): void {
    for (const [id, b] of this.bodies) {
      if (b.isFixed() || this.riders.has(id)) continue;
      const now = { at: fromV(b.translation()), rot: fromQ(b.rotation()) };
      const last = this.lastPose.get(id);
      if (last) {
        const d = Math.abs(now.rot[0] * last.rot[0] + now.rot[1] * last.rot[1] + now.rot[2] * last.rot[2] + now.rot[3] * last.rot[3]);
        this.motion.set(id, { v: length(sub(now.at, last.at)) / DT, w: (2 * trig.acos(Math.min(1, d))) / DT });
      }
      this.lastPose.set(id, now);
    }
  }

  // --- motors ---------------------------------------------------------------------------------------

  /** The motor setting that takes a joint to a target. A hinge is aimed relative to where it is now. */
  private aim(e: JointEntry, target: number): number {
    return e.def.kind === 'hinge' ? e.raw + Math.max(-2.5, Math.min(2.5, target - e.turned)) : target;
  }

  /**
   * The most a joint's motor gives now: its own strength, or a notch's hold while it draws the joint into a notch; and
   * no more than a belt's grip while a belt drives it.
   */
  private strength(e: JointEntry): number {
    return Math.min(e.notch !== undefined ? e.def.notches!.hold : e.def.maxForce, e.grip ?? Infinity);
  }

  /** Point a driven joint's motor at its target. */
  private drive(e: JointEntry): void {
    if (e.target === undefined) return;
    const j = e.joint as RAPIER.UnitImpulseJoint;
    j.configureMotorPosition(this.aim(e, e.target), e.def.stiffness, e.def.damping);
    e.motorOn = true;
  }

  /** Let a joint run free, with only its friction. */
  private release(e: JointEntry): void {
    if (e.def.kind !== 'hinge' && e.def.kind !== 'slide') return;
    // The engine's velocity motor with a factor of exactly 0 is a rigid brake, so no friction gets a tiny one.
    (e.joint as RAPIER.UnitImpulseJoint).configureMotorVelocity(0, Math.max(e.def.friction, 1e-6));
    e.motorOn = false;
  }

  /**
   * Work out which joints follow which this step: authored couplings (unless their clutch is out), then gears
   * that mesh because of where they sit, spreading out from every joint whose motion is already settled.
   */
  private updateFollows(): void {
    const next = new Map<string, Follow>();
    this.desc.couples.forEach((c, i) => {
      // A seat's joint is there only while a piece is in the seat; until then a coupling on it is out.
      const there = [c.driver, c.follower, ...(c.more ?? []).map((m) => m.driver), ...(c.clutch ? [c.clutch.joint] : [])].every((j) => this.joints.has(j));
      const active = there && (!c.clutch || this.stopIndex(c.clutch.joint) === c.clutch.engaged);
      const sum = () => c.ratio * this.jointPosition(c.driver) + (c.more ?? []).reduce((s, m) => s + m.ratio * this.jointPosition(m.driver), 0);
      // On re-engaging, pick up from wherever the follower now is.
      if (active && !this.coupleActive[i]) this.coupleOffsets[i] = this.jointPosition(c.follower) - sum();
      this.coupleActive[i] = active;
      if (active) next.set(c.follower, { driver: c.driver, ratio: c.ratio, offset: this.coupleOffsets[i], more: c.more });
    });

    // Gears: each gear part on a body that turns on a hinge (directly, or welded to a body that does).
    interface Gear { joint: string; centre: Vec3; axis: Vec3; radius: number }
    const gears: Gear[] = [];
    const hingeOf = (body: string): string | null => {
      for (const e of this.joints.values()) if (e.def.kind === 'hinge' && this.hostOf(e.def.b) === this.hostOf(body)) return e.def.id;
      for (const e of this.joints.values()) {
        if (e.def.kind !== 'weld') continue;
        const other = e.def.b === body ? e.def.a : e.def.a === body ? e.def.b : null;
        if (other) for (const f of this.joints.values()) if (f.def.kind === 'hinge' && f.def.b === other) return f.def.id;
      }
      return null;
    };
    for (const def of this.desc.bodies) {
      if (this.inHand({ body: def.id })) continue;
      const gearParts = def.parts.filter((p) => p.shape.kind === 'gear');
      if (!gearParts.length) continue;
      const joint = hingeOf(def.id);
      if (!joint) continue;
      const { at, rot } = this.bodyPose(def.id);
      for (const p of gearParts) {
        const q = quatMul(rot, quatFromEuler(p.rot));
        gears.push({ joint, centre: add(at, rotate(rot, p.at)), axis: rotate(q, [0, 1, 0]), radius: (p.shape as { radius: number }).radius });
      }
    }
    const edges = new Map<string, MeshEdge[]>();
    for (let i = 0; i < gears.length; i++) {
      for (let k = i + 1; k < gears.length; k++) {
        const a = gears[i], b = gears[k];
        if (a.joint === b.joint) continue;
        const s = dot(a.axis, b.axis);
        if (Math.abs(s) < 0.99) continue;
        const d = sub(b.centre, a.centre);
        const along = dot(d, a.axis);
        if (Math.abs(along) > 0.04) continue;
        const across = length(sub(d, scale(a.axis, along)));
        if (Math.abs(across - (a.radius + b.radius)) > 0.06 * (a.radius + b.radius)) continue;
        // Meshed gears turn opposite ways, at the inverse ratio of their radii.
        const sign = s > 0 ? -1 : 1;
        (edges.get(a.joint) ?? edges.set(a.joint, []).get(a.joint)!).push({ to: b.joint, ratio: (sign * a.radius) / b.radius });
        (edges.get(b.joint) ?? edges.set(b.joint, []).get(b.joint)!).push({ to: a.joint, ratio: (sign * b.radius) / a.radius });
      }
    }
    // Bevel gears, worms, racks and universal joints mesh too (gearing.ts), and say which edges hold their follower.
    const holds = meshGearing(this.desc, edges, () => ({
      carried: this.carried, joints: [...this.joints.values()].map((e) => e.def), pose: (id) => this.bodyPose(id),
      hostOf: (id) => this.hostOf(id), axis: (id) => this.jointAxis(this.joints.get(id)!), position: (id) => this.jointPosition(id),
    }));
    // Belts and chains: a taut one joins its pulleys as meshed gears are joined, and a belt slips past its grip.
    this.belts.join(edges, this.meshOffsets);
    const settled = new Set<string>([...next.keys()]);
    for (const e of this.joints.values()) if (e.def.clicked) settled.add(e.def.id);
    // Motors turn the gears meshed with theirs, as clicked joints do.
    for (const id of this.circuit?.motorJoints ?? []) settled.add(id);
    const queue = [...settled];
    const offsets = new Map<string, number>();
    const reach = (from: string, { to, ratio, offset: given }: MeshEdge) => {
      settled.add(to);
      queue.push(to);
      const key = `${from}>${to}`;
      const offset = given ?? this.meshOffsets.get(key) ?? this.jointPosition(to) - ratio * this.jointPosition(from);
      offsets.set(key, offset);
      next.set(to, { driver: from, ratio, offset });
    };
    for (;;) {
      while (queue.length) {
        const from = queue.shift()!;
        for (const edge of edges.get(from) ?? []) if (!settled.has(edge.to)) reach(from, edge);
      }
      // Once drive has spread as far as it goes, a worm that nothing turns holds its wheel where it is (and a universal
      // joint's driver its follower), and the spreading goes on from there.
      const held = holds.find(([, edge]) => !settled.has(edge.to));
      if (!held) break;
      reach(...held);
    }
    this.meshOffsets = offsets;
    // A belt drives a pulley no harder than its grip: that is its motor's strength while the belt drives it.
    for (const [id, grip] of this.belts.strengths(next)) {
      const e = this.joints.get(id);
      if (e) { e.grip = grip; (e.joint as RAPIER.UnitImpulseJoint).setMotorMaxForce(this.strength(e)); }
    }

    // Joints that stopped following run free again.
    for (const id of this.follows.keys()) {
      if (next.has(id)) continue;
      const e = this.joints.get(id);
      if (e && !e.def.clicked) { e.target = undefined; this.release(e); }
    }
    this.follows = next;
    for (const [id, f] of next) {
      const e = this.joints.get(id)!;
      e.target = this.inside(e, f.offset + f.ratio * this.jointPosition(f.driver) + (f.more ?? []).reduce((s, m) => s + m.ratio * this.jointPosition(m.driver), 0));
      if (Math.abs(e.target - this.jointPosition(id)) > 1e-3) this.bodies.get(e.def.b)!.wakeUp();
    }
  }

  /**
   * Ratchets: free in their direction; held at the furthest point reached when pushed back, while engaged. A
   * coupling driving the joint overrides it, and the ratchet then holds wherever the coupling leaves it.
   */
  private updateRatchets(): void {
    for (const e of this.joints.values()) {
      const r = e.def.ratchet;
      if (!r) continue;
      const pos = this.jointPosition(e.def.id);
      if (this.follows.has(e.def.id)) { e.hold = pos; e.caught = false; continue; }
      // A seat's joint is there only while a piece is in the seat; until then a pawl on it is out.
      const engaged = !r.pawl || (this.joints.has(r.pawl) && this.stopIndex(r.pawl) === r.engaged);
      if (!engaged || e.hold === undefined) { e.hold = pos; e.caught = false; }
      // Once it has caught, the hold stays until it is driven a whole slip past it. The catch, drawing a loaded ratchet
      // up to its hold, overshoots it a little, and with each overshoot kept, the load would wind it on a hair a catch.
      else if (!e.caught || r.dir * (pos - e.hold) >= RATCHET_SLIP) {
        e.hold = r.dir > 0 ? Math.max(e.hold, pos) : Math.min(e.hold, pos);
        e.caught = false;
      }
      // It catches once it has slipped back a little, and lets go once it is back within that. Under a light load
      // it would catch, let go and slip back over and over, so one that keeps catching soon after letting go narrows
      // its slip each time, until the load holds it inside. Driven a whole slip forward (not counting the catch
      // taking up its slip), or with its pawl lifted, it widens again.
      if (!engaged || e.slip === undefined) { e.slip = RATCHET_SLIP; e.back = pos; e.recaught = undefined; }
      if (e.motorOn && this.steps - e.caughtAt! < RATCHET_SETTLE) e.back = pos;
      else if (r.dir * (pos - e.back!) < 0) e.back = pos;
      if (r.dir * (pos - e.back!) >= RATCHET_SLIP) { e.slip = RATCHET_SLIP; e.back = pos; e.recaught = undefined; }
      if (engaged && r.dir * (e.hold - pos) > e.slip) {
        e.caught = true;
        if (!e.motorOn) {
          e.caughtAt = this.steps;
          if (e.freedAt !== undefined && this.steps - e.freedAt <= RATCHET_SETTLE) {
            e.recaught ??= this.steps;
            if (this.steps - e.recaught > RATCHET_SETTLE) e.slip = Math.max(e.slip / 2, RATCHET_SLIP / 16);
          } else e.recaught = undefined;
        }
        (e.joint as RAPIER.UnitImpulseJoint).configureMotorPosition(this.aim(e, e.hold), e.def.stiffness, e.def.damping);
        e.motorOn = true;
      } else if (e.motorOn) {
        this.release(e);
        e.freedAt = this.steps;
      }
    }
  }

  /** A target kept inside the limits the core holds. */
  private inside(e: JointEntry, target: number): number {
    return e.held ? Math.max(e.held[0], Math.min(e.held[1], target)) : target;
  }

  /** Limits the core holds: a free hinge turned past one is held there until it comes back inside. */
  private updateLimits(): void {
    for (const e of this.joints.values()) {
      if (!e.held || e.target !== undefined) continue;
      const [lo, hi] = e.held;
      const limit = e.turned > hi ? hi : e.turned < lo ? lo : undefined;
      if (limit !== undefined) {
        (e.joint as RAPIER.UnitImpulseJoint).configureMotorPosition(this.aim(e, limit), e.def.stiffness, e.def.damping);
        e.motorOn = true;
        e.pinned = limit;
      } else if (e.pinned !== undefined) {
        e.pinned = undefined;
        this.release(e);
      }
    }
  }

  /**
   * Notches: a passive joint is drawn into the notch nearest where it stands, by its motor at its stiffness and
   * damping but never harder than the notch's hold. A weaker push only leans it; a stronger one carries it out, and
   * past halfway to the next notch that one draws it in. A coupling driving the joint, or a limit the core holds it
   * at, takes the motor (at its own strength) until it lets go.
   */
  private updateNotches(): void {
    for (const e of this.joints.values()) {
      const n = e.def.notches;
      if (!n) continue;
      const j = e.joint as RAPIER.UnitImpulseJoint;
      const notch = e.target === undefined && e.pinned === undefined ? n.at[nearestIndex(n.at, this.jointPosition(e.def.id))] : undefined;
      const was = e.notch;
      e.notch = notch;
      if ((notch === undefined) !== (was === undefined)) j.setMotorMaxForce(this.strength(e));
      if (notch === undefined) continue;
      j.configureMotorPosition(this.aim(e, notch), e.def.stiffness, e.def.damping);
      e.motorOn = true;
    }
  }

  /**
   * Cables, and the motors of the drums that wind them, solved together before the engine steps: one small
   * solve over every cable's length (it only pulls) and every driven drum's motor (up to its strength, with its
   * stiffness and damping), so a light drum winds its load as far as its strength allows, two cables on one body
   * share it, and a stalled drum is damped by the cable it holds. Each point gets pulled along the cable on
   * either side of it, so a block in a loop of cable gets twice the pull and moves half as far: mechanical
   * advantage falls out of the geometry. Drums wind length in or out. The joints around the bodies the cables
   * pull on are in the solve too (see jointRows), and each body is taken as heavy as it has lately answered a
   * pull (see Heft), so a cable holds its length whatever its load hangs on it through.
   */
  private solveCables(): void {
    for (const b of this.forced) { b.resetForces(false); b.resetTorques(false); }
    this.forced.clear();
    const pulls = this.belts.pulls();
    if (!this.cables.length && !pulls.length && !this.hydraulics) return;
    this.learnHeft();
    const bodies = new Map<RAPIER.RigidBody, SolveBody>();
    const g = fromV(this.world.gravity);
    const solveBody = (id: string | null): SolveBody | null => {
      if (id === null) return null;
      const b = this.bodies.get(id)!;
      if (b.isFixed() || !b.isEnabled()) return null;
      let s = bodies.get(b);
      if (!s) {
        // The engine hands back its inverse inertia in a buffer it reuses, so copy it out at once.
        const v = b.linvel(), w = b.angvel(), c = b.worldCom(), m = b.effectiveWorldInvInertia();
        const rl = heftRatio(this.heft.get(b)?.answers);
        // The speed gravity adds over the step counts, or each step's fall stretches the cable a little, unless
        // the body is held fast (pressed against a stop, it does not fall); and the engine damps a body's speed
        // at the end of each step, pushes and all, which would eat part of the pull.
        const dl = 1 / (1 + DT * b.linearDamping()), da = 1 / (1 + DT * b.angularDamping());
        const fall = rl > HEFT_MIN ? DT * b.gravityScale() : 0;
        const v0 = scale(add([v.x, v.y, v.z], scale(g, fall)), dl), w0 = scale([w.x, w.y, w.z], da);
        const ii = [m.m11, m.m12, m.m13, m.m22, m.m23, m.m33].map((x) => x * da);
        s = { b, im0: b.invMass() * dl, im: b.invMass() * dl * rl, ii, rl, com: [c.x, c.y, c.z], v0, w0, v: v0, w: w0, p: [0, 0, 0], q: [0, 0, 0], vb: [0, 0, 0], wb: [0, 0, 0] };
        bodies.set(b, s);
      }
      return s;
    };
    const addTerm = (terms: SolveTerm[], s: SolveBody | null, lin: Vec3, ang: Vec3) => {
      if (!s) return;
      const t = terms.find((x) => x.s === s);
      if (t) { t.lin = add(t.lin, lin); t.ang = add(t.ang, ang); } else terms.push({ s, lin, ang, dv: [0, 0, 0], dw: [0, 0, 0] });
    };
    const rows: SolveRow[] = [];
    const driven = new Set<RAPIER.RigidBody>();
    const row = (terms: SolveTerm[], o: Partial<SolveRow>): SolveRow => {
      const r: SolveRow = { terms, k: 0, rhs: 0, cfm: 0, lo: -Infinity, hi: Infinity, ...o };
      rows.push(r);
      return r;
    };

    for (const c of this.cables) {
      const pts = this.cablePath(c.def.id);
      const n = pts.length;
      const seg: Vec3[] = [];
      let S = 0;
      for (let i = 0; i + 1 < n; i++) {
        const d = sub(pts[i + 1], pts[i]);
        const l = length(d);
        S += l;
        seg.push(l > 1e-9 ? scale(d, 1 / l) : [0, 0, 0]);
      }
      const C = S - this.currentLength(c);
      if (C < -0.25) continue;
      // Each body's share: a linear part (the sum of its points' gradients) and an angular part (their moments).
      const terms: SolveTerm[] = [];
      for (let i = 0; i < n; i++) {
        const s = solveBody(c.def.points[i].body);
        if (!s) continue;
        const gr = sub(i > 0 ? seg[i - 1] : [0, 0, 0], i < n - 1 ? seg[i] : [0, 0, 0]);
        addTerm(terms, s, gr, cross(sub(pts[i], s.com), gr));
      }
      // A drum turning on its frame takes in its radius of cable a radian.
      for (const d of c.def.drums) {
        const e = this.joints.get(d.joint)!;
        const axis = scale(this.jointAxis(e), d.radius);
        addTerm(terms, solveBody(e.def.b), [0, 0, 0], axis);
        addTerm(terms, solveBody(e.def.a), [0, 0, 0], scale(axis, -1));
      }
      // Slack: allow it to close only as far as the slack. Taut: the bias that pulls the length back is added
      // once the solve knows how heavily the bodies answer (see below).
      // A cable is stiff, not rigid: two cables pulling one body opposite ways (the two tapes that make a reel roll)
      // would otherwise be free to pull against each other as hard as they liked.
      row(terms, { rhs: C > 0 ? 0 : C / DT, cfm: 1 / (DT * DT * CABLE_STIFFNESS), hi: 0, stretch: Math.max(0, C), cable: c.def.id });
    }
    // A belt or chain stretched to its length holds its pulleys' axles in, as a cable holds the points it passes over.
    for (const b of pulls) {
      const terms: SolveTerm[] = [];
      for (const q of b.points) { const s = solveBody(q.body); if (s) addTerm(terms, s, q.dir, cross(sub(q.at, s.com), q.dir)); }
      row(terms, { rhs: b.stretch > 0 ? 0 : b.stretch / DT, cfm: 1 / (DT * DT * CABLE_STIFFNESS), hi: 0, stretch: Math.max(0, b.stretch) });
    }

    // Each driven drum's motor, as the engine would run it: a spring and damper towards its target, up to its
    // strength. The engine's own motor on that joint is turned off so the two do not fight (left a trace of
    // damping: with none at all, the engine locks the joint).
    for (const id of this.drumJoints) {
      const e = this.joints.get(id);
      if (!e?.motorOn) continue;
      const goal = e.target ?? e.pinned ?? (e.def.ratchet ? e.hold : e.notch);
      const k = e.def.stiffness, damp = e.def.damping;
      if (goal === undefined || k + damp <= 0) continue;
      (e.joint as RAPIER.UnitImpulseJoint).configureMotorVelocity(0, 1e-9);
      const terms: SolveTerm[] = [];
      const axis = this.jointAxis(e);
      addTerm(terms, solveBody(e.def.b), [0, 0, 0], axis);
      addTerm(terms, solveBody(e.def.a), [0, 0, 0], scale(axis, -1));
      const err = Math.max(-2.5, Math.min(2.5, e.turned - goal));
      const max = this.strength(e) * DT;
      row(terms, { rhs: (k / (DT * k + damp)) * err, cfm: 1 / (DT * (DT * k + damp)), lo: -max, hi: max });
      driven.add(this.bodies.get(e.def.b)!);
    }
    // Drums an electric motor turns, likewise: at the motor's speed, up to its torque (see Circuit.spin).
    for (const id of this.drumJoints) {
      const e = this.joints.get(id), spin = e && this.circuit?.spin(id);
      if (!e || !spin) continue;
      (e.joint as RAPIER.UnitImpulseJoint).configureMotorVelocity(0, 1e-9);
      const terms: SolveTerm[] = [];
      const axis = this.jointAxis(e);
      addTerm(terms, solveBody(e.def.b), [0, 0, 0], axis);
      addTerm(terms, solveBody(e.def.a), [0, 0, 0], scale(axis, -1));
      row(terms, { rhs: -spin.speed, cfm: 1 / (DT * spin.grip), lo: -spin.torque * DT, hi: spin.torque * DT });
      driven.add(this.bodies.get(e.def.b)!);
    }
    // Hydraulic chambers and the flow through their lines (see Hydraulics.rows).
    this.hydraulics?.rows({ solveBody, addTerm, row }, DT);
    if (!rows.length) return;
    this.jointRows([...bodies.keys()].map((b) => this.idOf.get(b)!), solveBody, addTerm, row);

    for (const r of rows) {
      r.k = 0;
      for (const t of r.terms) {
        t.dv = scale(t.lin, t.s.im);
        t.dw = sdpMul(t.s.ii, t.ang);
        r.k += dot(t.lin, t.dv) + dot(t.ang, t.dw);
      }
    }
    const live = rows.filter((r) => r.k > 1e-9);
    // The rows meet wherever they share a body. A light drum couples its cable and its motor so tightly that an
    // iterative solve barely converges, but there are only a few dozen rows, so solve them outright.
    const n = live.length;
    const A = new Float64Array(n * n), b = new Float64Array(n), lo = new Float64Array(n), hi = new Float64Array(n);
    const on = new Map<SolveBody, { i: number; t: SolveTerm }[]>();
    live.forEach((r, i) => {
      let jv = 0;
      for (const t of r.terms) {
        jv += dot(t.lin, t.s.v) + dot(t.ang, t.s.w);
        (on.get(t.s) ?? on.set(t.s, []).get(t.s)!).push({ i, t });
      }
      A[i * n + i] = r.k + r.cfm;
      b[i] = jv + r.rhs;
      lo[i] = r.lo;
      hi[i] = r.hi;
    });
    for (const list of on.values()) {
      for (let x = 0; x < list.length; x++) {
        for (let y = x + 1; y < list.length; y++) {
          const p = list[x], q = list[y];
          const a = dot(p.t.lin, q.t.dv) + dot(p.t.ang, q.t.dw);
          A[p.i * n + q.i] += a;
          A[q.i * n + p.i] += a;
        }
      }
    }
    // Taut cables: pull the length back with a little bias, but never harder than it takes to draw the bodies in
    // at TAKE_UP were they free, so a cable that finds itself far too short (a piece set down out of its reach,
    // or caught on something) draws things in instead of flinging them. How hard a pull it takes depends on all
    // the joints, so the bias goes in once those are counted.
    const lambda = solveRows(A, b, lo, hi, (Ar, br, idx) => {
      idx.forEach((i, a) => {
        const r = live[i];
        if (!r.stretch) return;
        let k0 = 0;
        for (const t of r.terms) k0 += t.s.im0 * dot(t.lin, t.lin) + dot(t.ang, sdpMul(t.s.ii, t.ang));
        br[a] += Math.min((0.25 * r.stretch) / DT, k0 > 1e-12 ? (TAKE_UP * Ar[a * idx.length + a]) / k0 : 0);
      });
    });
    // Each cable's tension, for one that snaps when it pulls too hard.
    if (this.breakage) live.forEach((r, i) => { if (r.cable) this.breakage!.pulled(r.cable, -lambda[i] / DT); });
    live.forEach((r, i) => {
      const l = lambda[i];
      if (l === 0) return;
      // A joint's motor or friction holds only so hard, and the engine lets it hold a share of that in each of the
      // step's substeps (the room's solverIterations, eight unless it asks for more; its pgsIterations go over each
      // substep again, within the same share): what one takes of a body's push beyond that must be spread over the
      // step (below). So too a belt's grip, an electric motor's torque and a notch's hold, which are such limits.
      const strong = r.virtual && r.lo > -Infinity && r.hi < Infinity && Math.abs(l) > (r.hi - r.lo) / (2 * this.desc.physics.solverIterations);
      for (const t of r.terms) {
        const { s } = t;
        s.v = add(s.v, scale(t.dv, l));
        s.w = add(s.w, scale(t.dw, l));
        if (strong) { s.vb = add(s.vb, scale(t.dv, l)); s.wb = add(s.wb, scale(t.dw, l)); }
        if (r.virtual) continue;
        s.p = add(s.p, scale(t.lin, l));
        s.q = add(s.q, scale(t.ang, l));
      }
    });
    this.hydraulics?.solved(DT);
    // A pull goes in at once. Spread over the step, as gravity is, it would lag the bodies moving under it: a load
    // would bob on its cable, or rock on a bail high above its middle, ever wider. But the share of it that
    // something holds only so hard takes (a joint's friction or motor, past what it holds in one of the engine's
    // substeps; or a contact, for a body that answers as if heavy) goes in spread out, so the holding meets
    // it a little at a time and a body friction holds stays put instead of being kicked along a little every step.
    // A drum's motor and cable turn it spread out, as the engine's own motor would.
    for (const s of bodies.values()) {
      const { p, q } = s;
      if (p[0] === 0 && p[1] === 0 && p[2] === 0 && q[0] === 0 && q[1] === 0 && q[2] === 0) continue;
      const fl = Math.min(1, heldShare(s.vb, p, s.im0 * dot(p, p)) + 1 - s.rl + (s.spread ?? 0));
      const fa = driven.has(s.b) ? 1 : heldShare(s.wb, q, dot(q, sdpMul(s.ii, q)));
      if (fl > 0) s.b.addForce(toV(scale(p, fl / DT)), true);
      if (fl < 1) s.b.applyImpulse(toV(scale(p, 1 - fl)), true);
      if (fa > 0) s.b.addTorque(toV(scale(q, fa / DT)), true);
      if (fa < 1) s.b.applyTorqueImpulse(toV(scale(q, 1 - fa)), true);
      this.forced.add(s.b);
      // Keep what it was given and what the solve expected of it, to see after the step how it really answered.
      const h = this.heft.get(s.b) ?? this.heft.set(s.b, { answers: [], v: s.v, p, im: s.im0, rl: s.rl, pushed: true }).get(s.b)!;
      Object.assign(h, { v: s.v, p, im: s.im0, rl: s.rl, pushed: !s.unread });
    }
  }

  /**
   * The joints around the bodies the cables and drums pull on, as rows of the solve: welds, hinges and slides
   * (and their stops, motors and friction), out from those bodies through each joint in turn, up to a limit. The
   * engine enforces the joints itself, so these rows are not applied; they only tell the solve how the bodies
   * will answer, so a cable tied to a light hook welded to a heavy load, or to a carriage on a slide on a beam,
   * pulls as hard as holding them takes. (Contacts are left to the heft: the engine's contacts come and go and
   * give a little, and read as rows they set light parts rattling.)
   */
  private jointRows(
    start: string[],
    solveBody: (id: string | null) => SolveBody | null,
    addTerm: (terms: SolveTerm[], s: SolveBody | null, lin: Vec3, ang: Vec3) => void,
    row: (terms: SolveTerm[], o: Partial<SolveRow>) => SolveRow,
  ): void {
    const byBody = new Map<string, JointEntry[]>();
    for (const e of this.joints.values()) {
      if (e.def.kind !== 'hinge' && e.def.kind !== 'slide' && e.def.kind !== 'weld') continue;
      // By the body whose engine body carries each end: one welded on when the room was built goes with its partner.
      for (const id of [e.def.a, e.def.b].map((x) => (x === null ? null : this.hostOf(x)))) if (id !== null) (byBody.get(id) ?? byBody.set(id, []).get(id)!).push(e);
    }
    const queue = [...start];
    const reached = new Set(start);
    const seen = new Set<JointEntry>();
    let count = 0;
    const basis: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const reach = (id: string | null) => {
      const other = id === null ? null : this.hostOf(id);
      if (other !== null && !reached.has(other)) { reached.add(other); queue.push(other); }
    };
    while (queue.length && count < JOINT_ROWS) {
      const id = queue.shift()!;
      for (const e of byBody.get(id) ?? []) {
        if (seen.has(e)) continue;
        seen.add(e);
        const B = this.bodies.get(e.def.b)!, Aid = e.def.a;
        if (!B.isEnabled() || (Aid !== null && !this.bodies.get(Aid)!.isEnabled())) continue;
        const sa = solveBody(Aid), sb = solveBody(e.def.b);
        if (!sa && !sb) continue;
        if (sa) reach(Aid);
        if (sb) reach(e.def.b);
        const pb = this.enginePose(e.def.b);
        const at = e.def.kind === 'weld' ? pb.at : add(pb.at, rotate(pb.rot, e.anchorB));
        const axis = e.def.kind === 'weld' ? ([0, 1, 0] as Vec3) : this.jointAxis(e);
        const lin = (d: Vec3) => {
          const terms: SolveTerm[] = [];
          if (sa) addTerm(terms, sa, scale(d, -1), scale(cross(sub(at, sa.com), d), -1));
          if (sb) addTerm(terms, sb, d, cross(sub(at, sb.com), d));
          return terms;
        };
        const ang = (d: Vec3) => {
          const terms: SolveTerm[] = [];
          if (sa) addTerm(terms, sa, [0, 0, 0], scale(d, -1));
          if (sb) addTerm(terms, sb, [0, 0, 0], d);
          return terms;
        };
        const across = perpendiculars(axis);
        const held = e.def.kind === 'weld' ? { l: basis, a: basis } : e.def.kind === 'hinge' ? { l: basis, a: across } : { l: across, a: basis };
        for (const d of held.l) row(lin(d), { virtual: true });
        for (const d of held.a) row(ang(d), { virtual: true });
        count += held.l.length + held.a.length;
        if (e.def.kind === 'weld') continue;
        // Along the joint: its stops, where it stands at one; its motor, as the engine runs it; or its friction.
        const along = () => (e.def.kind === 'hinge' ? ang(axis) : lin(axis));
        const pos = this.jointPosition(e.def.id);
        const near = e.def.kind === 'hinge' ? 0.02 : 0.005;
        if (e.def.limits && !e.held) {
          const [low, high] = e.def.limits;
          if (pos - low < near) { row(along(), { virtual: true, rhs: Math.max(0, pos - low) / DT, lo: 0 }); count++; }
          if (high - pos < near) { row(along(), { virtual: true, rhs: -Math.max(0, high - pos) / DT, hi: 0 }); count++; }
        }
        // A hinge an electric motor turns: its motor, as the engine runs it (a drum's the solve runs, above).
        const spin = this.circuit?.spin(e.def.id);
        if (spin) {
          if (!this.drumJoints.has(e.def.id)) { row(along(), { virtual: true, rhs: -spin.speed, cfm: 1 / (DT * spin.grip), lo: -spin.torque * DT, hi: spin.torque * DT }); count++; }
          continue;
        }
        const goal = e.motorOn ? e.target ?? e.pinned ?? (e.def.ratchet ? e.hold : e.notch) : undefined;
        const max = this.strength(e) * DT;
        if (goal !== undefined) {
          if (this.drumJoints.has(e.def.id)) continue; // the solve drives this one for real
          const k = e.def.stiffness, damp = e.def.damping;
          if (k + damp <= 0) continue;
          const err = e.def.kind === 'hinge' ? Math.max(-2.5, Math.min(2.5, pos - goal)) : pos - goal;
          row(along(), { virtual: true, rhs: (k / (DT * k + damp)) * err, cfm: 1 / (DT * (DT * k + damp)), lo: -max, hi: max });
          count++;
        } else if (e.def.friction > 0) {
          row(along(), { virtual: true, cfm: 1 / (DT * e.def.friction), lo: -max, hi: max });
          count++;
        }
      }
    }
  }

  /**
   * After a step, compare how fast each body the cables pushed is moving with how fast it would be had it been
   * free: one that carries a load on a joint or a piece resting on it, or is held by a joint, friction or a stop,
   * answers less, and is taken as that much heavier in the next solve. One that answered more than a free one
   * would (something else helped it along, or it was resting on something) counts as free.
   */
  private learnHeft(): void {
    for (const [b, h] of this.heft) {
      if (!h.pushed) continue;
      h.pushed = false;
      if (!b.isEnabled()) continue;
      // The share it went by, less what it fell short of the solve's expectation along the push, against what a
      // free body would have gained along it (im * |p|^2). A push too small to read says nothing.
      const free = h.im * dot(h.p, h.p);
      if (free < 1e-6) continue;
      h.answers.push(Math.max(HEFT_MIN, Math.min(1, (h.rl * free + dot(sub(fromV(b.linvel()), h.v), h.p)) / free)));
      if (h.answers.length > HEFT_KEEP) h.answers.shift();
    }
  }

  /** Forget what the cables learned about a body, and (`touching`) about everything resting on it or joined to that. */
  private forgetHeft(id: string, touching: boolean): void {
    const b = this.bodies.get(id)!;
    const near = new Set<RAPIER.RigidBody>([b]);
    if (touching) {
      for (let i = 0; i < b.numColliders(); i++) {
        this.world.contactPairsWith(b.collider(i), (other) => { const p = other.parent(); if (p && !p.isFixed()) near.add(p); });
      }
      // And everything joined to those, which carried the piece's weight through its joints.
      const queue = [...near];
      while (queue.length) {
        const at = queue.pop()!;
        for (const e of this.joints.values()) {
          const A = e.def.a === null ? null : this.bodies.get(e.def.a)!, B = this.bodies.get(e.def.b)!;
          const other = A === at ? B : B === at ? A : null;
          if (other && !near.has(other)) { near.add(other); queue.push(other); }
        }
      }
    }
    for (const x of near) this.heft.delete(x);
  }

  // --- time -----------------------------------------------------------------------------------------

  step(): void {
    this.circuit?.unpush();
    this.updateFollows();
    this.updateRatchets();
    this.updateLimits();
    this.updateNotches();
    for (const e of this.joints.values()) this.drive(e);
    // The water's levels, flows and pushes, before the cables are solved, so they count its weight; but after the cables
    // have read how each body answered their last pulls (see learnHeft, which reads once a step), as its pushes would
    // cloud that.
    if (this.water) { this.learnHeft(); this.water.step(); }
    // The body's weight on what it stands on, before the cables are solved, so a cable holding that up bears it too;
    // but after the cables have read how each body answered their last pulls, as for the water.
    // It walks, rides or falls as the engine steps, and what it walks into it pushes now, so a cable holding that (a
    // capstan's drum on its pawl) answers the push in the same solve.
    if (this.body) {
      this.learnHeft();
      this.body.bear({ carried: this.carried ? this.heldMass() : 0 });
      // A block it leaned on hard enough over its last step sets off over its edge, or the one under way goes on, before
      // it moves, so that it keeps clear of where that is coming down (see tipping.ts).
      this.tipping?.step();
      this.body.move();
      // In a room that asks, the turn of what it rides adds up, for the player's heading to turn by.
      if (this.desc.turnsWithRide) this.turnedByRide += this.body.turned;
    }
    this.solveCables();
    this.tools?.step();
    this.circuit?.push();
    // Make the engine recompute every moving body's contacts each step. Otherwise a contact between two parts
    // that only slide can outlive the overlap that made it, and a bar stays blocked by an edge that has gone.
    for (const [id, b] of this.bodies) {
      if (b.isFixed() || !b.isEnabled() || this.riders.has(id)) continue;
      for (let i = 0; i < b.numColliders(); i++) {
        const c = b.collider(i);
        c.setTranslationWrtParent(c.translationWrtParent()!);
      }
    }
    this.world.step(this.breakage?.events ?? this.body?.events, this.body?.hooks);
    this.moved.clear();
    this.standSprings();
    this.measureMotion();
    for (const e of this.joints.values()) {
      if (e.def.kind !== 'hinge') continue;
      const raw = this.rawAngle(e);
      let d = raw - e.raw;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      e.turned += d;
      e.raw = raw;
    }
    // Whatever is past its strength breaks now, and a pin that shears says so.
    const shearedBefore = this.breakage?.sheared.length ?? 0;
    this.breakage?.check(this.steps);
    for (const pin of this.breakage?.sheared.slice(shearedBefore) ?? []) {
      this.notices.push({ kind: 'sheared', body: this.desc.joints.find((j) => j.id === pin.joint)!.b });
    }
    // Sparks struck where flint slides over iron, and fire spreading, as the parts now stand.
    this.fire?.step({ step: this.steps });
    this.belts.advance(this.follows);
    for (const e of this.joints.values()) {
      if (!e.def.clicked || e.target === undefined) continue;
      const now = this.jointPosition(e.def.id), before = e.last;
      e.speed = Math.abs(now - e.last) / DT;
      e.last = now;
      // A part held back short of its stop gives up after half a second without getting any closer, and holds
      // the nearest stop instead, so it does not lurch on by itself later when whatever held it moves away.
      // Progress, not speed, decides: a part buzzing against an obstacle is still stuck.
      const pitch = this.pitch(e);
      const d = Math.abs(now - e.target);
      if (d < e.best - 0.02 * pitch) { e.best = d; e.bestAt = this.steps; e.stuck = false; }
      if (d <= ARRIVED * pitch) e.clickedTo = undefined;
      // A toggle pushed away from where it is heading, past halfway to its other stop, goes on to that one and stays.
      if (e.def.toggle && d > 0.5 * pitch && d > Math.abs(before - e.target)) {
        this.send(e, nearestStop(e.def, now));
        continue;
      }
      // A gang gives up together, to the stop the held one stands nearest: a jaw stopped by the load does not leave
      // the other pushing on alone. Given up to the stop it was heading for already, it is stuck there: it pushes on,
      // no longer on its way (see closing). Giving up short of where a click sent it, it says so (see heldBack).
      if (d > pitch * 0.4 && this.steps - e.bestAt > STALL_STEPS) {
        // One that holds where it is held gives up there, every joint of its gang where it stands, short of its stop
        // whichever stop that stands nearest, so Own height's posts, closed on the robot off their middle, do not
        // spring back a stop wide.
        if (e.def.holdsWhereHeld) {
          if (e.clickedTo === e.target) this.heldBack({ body: e.def.b });
          for (const m of this.gang(e)) this.setTarget(m, this.jointPosition(m.def.id));
          continue;
        }
        const k = nearestStop(e.def, now);
        const again = this.inside(e, stopAt(e.def, k)) === e.target;
        if (!again && e.clickedTo === e.target) this.heldBack({ body: e.def.b });
        for (const m of this.gang(e)) this.setTarget(m, stopAt(m.def, k));
        e.stuck = again;
      }
    }
    // A step waiting behind a shift gate sets off once the other joint is home and still (see home), and is dropped if
    // that one has given up short of it.
    for (const e of this.joints.values()) {
      if (e.queued === undefined) continue;
      const other = this.joints.get(e.def.gate!)!;
      if (Math.abs(other.target! - stopAt(other.def, other.def.start)) > 1e-9) e.queued = undefined;
      else if (this.home(other)) {
        this.send(e, e.queued);
        e.queued = undefined;
      }
    }
    // The currents as the parts now stand, and the motors and magnets they run over the next step.
    this.circuit?.update();
    this.time += DT;
    this.steps++;
    if (!this.replaying) this.ran++;
    this.traceBeams();
    this.shadows?.update();
    if (!this.solved) {
      const holds = this.desc.checks.length > 0 && this.desc.checks.every((c) => c(this));
      if (!holds) this.goalSince = null;
      else {
        this.goalSince ??= this.steps;
        if (this.steps - this.goalSince >= GOAL_STEPS) {
          this.solved = true;
          this.solvedAt = this.time;
        }
      }
    }
  }

  run(seconds: number): void {
    const n = stepsOf(seconds);
    for (let i = 0; i < n; i++) this.step();
  }

  /** Step until everything is at rest (and a pending goal has had time to register), or `max` seconds; the seconds run. */
  settle(max = 12): number {
    const most = stepsOf(max);
    let calm = 0, n = 0;
    while (n < most) {
      this.step();
      n++;
      calm = this.atRest() && (this.goalSince === null || this.solved) ? calm + 1 : 0;
      if (calm >= 30) break;
    }
    return n * DT;
  }

  // --- actions --------------------------------------------------------------------------------------

  handle(name: string): HandleDef {
    const h = this.desc.handles.find((x) => x.name === name);
    if (!h) throw new Error(`no handle named ${name}`);
    return h;
  }

  /** Handles on a body, nearest to a point (world coordinates) first. */
  handlesOn(body: string, near?: Vec3): HandleDef[] {
    const hs = this.desc.handles.filter((h) => h.body === body);
    if (!near) return hs;
    const { at, rot } = this.bodyPose(body);
    const dist = (h: HandleDef) => length(sub(add(at, rotate(rot, h.at)), near));
    return [...hs].sort((a, b) => dist(a) - dist(b));
  }

  /**
   * Which way a spot `at` (world coordinates) on the part a handle works moves for a click by the handle's way, from
   * where the part stands now (or is on its way to): its velocity per unit of the joint's travel that way (`velocity`,
   * not of unit length), and for a hinge the axis it turns about that way (`spin`, right-handed; null for a slide).
   * The spot moves with the joint if the joint carries its body (the body it moves, or one jointed on that, as Tilt
   * maze's table rides its frame), or if a joint that carries it is coupled to this one, by gears or as authored, the way
   * the coupling turns it (Throw and rod's crank on its pinion, which drives the disc the crank's joint moves; Floor
   * jack's pump lever, which drives its plunger). With `asDragged`, as a drag takes it (see dragSpot), a piece seated
   * on a body so carried counts as carried too (Hatch and hoist's cranks, each welded onto the shaft it turns), and so
   * does a body carried by a joint that steps with this one (Drums on posts' right jaw, which the left jaw's handle
   * works). Null where it does not, or for a joint without stops. The page pushes the part at the spot clicked by it
   * (see src/play/push.ts) without `asDragged`, so a click on a seated crank or the right jaw, an agent's too, goes by
   * its button.
   */
  clickMotion({ handleId, at, asDragged = false }: { handleId: string; at: Vec3; asDragged?: boolean }): { velocity: Vec3; spin: Vec3 | null } | null {
    const h = this.desc.handles.find((x) => x.id === handleId);
    const e = h ? this.joints.get(h.joint) : undefined;
    if (!h || !e?.def.stops) return null;
    // The joint that moves the spot, and where it stands at each of this one's stops.
    const mover = this.moverFor({ e, body: h.body, asDragged });
    if (!mover) return null;
    const k = nearestStop(e.def, e.target ?? this.jointPosition(e.def.id));
    const ahead = k + h.sign, last = e.def.stops.length - 1;
    // At its end that way, the step it would come back by, turned round.
    const travel = e.def.wrap || (ahead >= 0 && ahead <= last) ? mover.at(ahead) - mover.at(k) : mover.at(k) - mover.at(k - h.sign);
    if (travel === 0) return null;
    const m = mover.entry;
    const axis = scale(this.jointAxis(m), Math.sign(travel));
    if (m.def.kind === 'slide') return { velocity: axis, spin: null };
    const A = this.enginePose(m.def.a);
    return { velocity: cross(axis, sub(at, add(A.at, rotate(A.rot, m.anchorA)))), spin: axis };
  }

  /**
   * The joint that moves a spot on `body` as the handle's joint `e` steps, and where that joint stands, in its own
   * terms, with `e` at each of its stops (`at`) and now (`now`): `e` itself, if it carries the body; a joint coupled to
   * it that carries it, by the couplings' ratios (see coupledMover); or with `asDragged`, a joint that steps with it
   * (see JointDef.with) and carries it, by its own stops, the same stop as `e`. With `asDragged`, a seated piece counts
   * as carried (see carriedBy). Null where none moves it.
   */
  private moverFor({ e, body, asDragged }: { e: JointEntry; body: string; asDragged: boolean }): { entry: JointEntry; at: (stop: number) => number; now: number } | null {
    if (this.carriedBy({ joint: e.def, body, asDragged })) return { entry: e, at: (stop) => stopAt(e.def, stop), now: this.jointPosition(e.def.id) };
    const coupled = this.coupledMover({ joint: e.def.id, body, asDragged });
    if (coupled) return { entry: coupled.entry, at: (stop) => stopAt(e.def, stop) * coupled.gain, now: this.jointPosition(e.def.id) * coupled.gain };
    const ganged = asDragged ? this.gang(e).find((member) => member !== e && this.carriedBy({ joint: member.def, body, asDragged })) : undefined;
    return ganged ? { entry: ganged, at: (stop) => stopAt(ganged.def, stop), now: this.jointPosition(ganged.def.id) } : null;
  }

  /**
   * A joint that carries `body` and is coupled to `joint` (see updateFollows), through at most three couplings either
   * way, and how far it goes as `joint` goes on (`gain`, the couplings' ratios multiplied along the way, a follower
   * going `ratio` times its driver, its sign which way); or null. With `asDragged`, as carriedBy.
   */
  private coupledMover({ joint, body, asDragged }: { joint: string; body: string; asDragged: boolean }): { entry: JointEntry; gain: number } | null {
    const links: { a: string; b: string; ratio: number }[] = [];
    for (const [follower, f] of this.follows) {
      links.push({ a: f.driver, b: follower, ratio: f.ratio });
      for (const m of f.more ?? []) links.push({ a: m.driver, b: follower, ratio: m.ratio });
    }
    const gain = new Map([[joint, 1]]);
    for (let depth = 0, frontier = [joint]; depth < 3 && frontier.length; depth++) {
      const next: string[] = [];
      for (const from of frontier) {
        for (const { a, b, ratio } of links) {
          const to = a === from ? b : b === from ? a : null;
          if (to === null || gain.has(to) || ratio === 0) continue;
          gain.set(to, gain.get(from)! * (a === from ? ratio : 1 / ratio));
          next.push(to);
          const entry = this.joints.get(to);
          if (entry && this.carriedBy({ joint: entry.def, body, asDragged })) return { entry, gain: gain.get(to)! };
        }
      }
      frontier = next;
    }
    return null;
  }

  /**
   * Where a spot `at` (world coordinates) on the part a handle works, moving with it as clickMotion says, would be
   * with the handle's joint at the stop it is on its way to, or with `way` at the next stop on from that by a click
   * that way (1, the handle's way): for a person dragging the part (see Player.dragWays). A hinge's step that would
   * turn the spot more than `furthest` radians turns it only that far, so a crank that takes a whole turn a stop still
   * shows which way it goes. It moves with the joint as clickMotion says with `asDragged`: a piece seated on a body the
   * joint carries goes with it (a crank welded onto the shaft it turns, or a jack seated on the screw it rides up), and
   * so does a body a joint stepping with it carries (Drums on posts' right jaw). Null where the spot does not move with
   * the joint, and past the end of its travel.
   */
  dragSpot({ handleId, at, way, furthest = Infinity }: { handleId: string; at: Vec3; way?: 1 | -1; furthest?: number }): Vec3 | null {
    const h = this.desc.handles.find((x) => x.id === handleId);
    const e = h ? this.joints.get(h.joint) : undefined;
    if (!h || !e?.def.stops) return null;
    const mover = this.moverFor({ e, body: h.body, asDragged: true });
    if (!mover) return null;
    const { idx, next } = this.stepFrom({ h, e, dir: way ?? 1, n: 1 });
    if (way !== undefined && next === idx) return null;
    // How far the joint that moves the spot goes: from where it is to the stop the part is on its way to, then a step on.
    const m = mover.entry;
    const toHeading = mover.at(idx) - mover.now;
    const step = way === undefined ? 0 : mover.at(next) - mover.at(idx);
    const axis = this.jointAxis(m);
    if (m.def.kind === 'slide') return add(at, scale(axis, toHeading + step));
    const A = this.enginePose(m.def.a), pivot = add(A.at, rotate(A.rot, m.anchorA));
    const turn = toHeading + Math.sign(step) * Math.min(Math.abs(step), furthest);
    return add(pivot, rotate(quatAxisAngle(axis, turn), sub(at, pivot)));
  }

  /**
   * Whether a joint carries a body: the body it moves, or one jointed on that, and so on; with `asDragged`, or a piece
   * seated on one of those, held by its seat's weld or hinge (see seatPiece).
   */
  private carriedBy({ joint, body, asDragged }: { joint: JointDef; body: string; asDragged: boolean }): boolean {
    const joints = asDragged ? [...this.desc.joints, ...this.seatJoints()] : this.desc.joints;
    const carried = new Set([joint.b]);
    for (let grew = true; grew && !carried.has(body);) {
      grew = false;
      for (const j of joints) if (j.a !== null && carried.has(j.a) && !carried.has(j.b)) { carried.add(j.b); grew = true; }
    }
    return carried.has(body);
  }

  /** The joints holding pieces in their seats: each seat's weld or hinge to the piece in it (not a coil's spring). */
  private seatJoints(): JointDef[] {
    return [...this.seatOf].flatMap(([piece, seat]) => {
      const def = this.joints.get(`seat:${seat}`)?.def;
      return def?.b === piece ? [def] : [];
    });
  }

  /**
   * In a room with a body, whether a reach of `reach` (see Reach) takes in what the robot reaches for (see Reaching) from
   * where it stands: a point within `out` of the upright through its feet, from REACH_BELOW below them to `up` above
   * them; a body, if any of its solid parts comes into that upright cylinder, where the body is or where it would be at
   * `pose` (its origin, for a body only drawn); the carried tool with what is seated on it, as it goes down as one (see
   * joinedTo). A handle's grip and a part only drawn bring a body no nearer. For a
   * builder trying a reach out, and what inReach asks with the room's own. Always in a room without a body, where
   * nothing in the room says where the player stands, and for a body the room does not have.
   */
  withinReach({ to, reach }: { to: Reaching; reach: Reach }): boolean {
    if (!this.body) return true;
    const feet = this.body.feet();
    if ('at' in to) {
      const rise = to.at[1] - feet[1];
      return trig.hypot(to.at[0] - feet[0], to.at[2] - feet[2]) <= reach.out && rise >= -REACH_BELOW && rise <= reach.up;
    }
    const engine = this.bodies.get(to.body);
    if (!engine) return true;
    const space = new RAPIER.Cylinder((reach.up + REACH_BELOW) / 2, reach.out);
    const spaceAt = toV([feet[0], feet[1] + (reach.up - REACH_BELOW) / 2, feet[2]]), upright = toQ(IDENTITY);
    // Each part where it is now (see partPose), so a piece just set down or nudged is tried where it went; or as it sits
    // on the body, with the body at `pose`.
    const bodyNow = this.bodyPose(to.body);
    let parts = 0;
    for (let index = 0; index < engine.numColliders(); index++) {
      const collider = engine.collider(index);
      // Of a body welded onto another when the room was built, only its own parts.
      if (this.colliders.get(collider.handle)?.body !== to.body) continue;
      parts++;
      let { at, rot } = this.partPose(collider);
      if (to.pose) {
        const partOnBody = rotate(quatConj(bodyNow.rot), sub(fromV(at), bodyNow.at));
        const turnOnBody = quatMul(quatConj(bodyNow.rot), fromQ(rot));
        at = toV(add(to.pose.at, rotate(to.pose.rot, partOnBody)));
        rot = toQ(quatMul(to.pose.rot, turnOnBody));
      }
      if (space.intersectsShape(spaceAt, upright, collider.shape, at, rot)) return true;
    }
    // A carried tool made of pieces goes down as one: what is seated on it counts too, where it sits on it (see joinedTo).
    const carriedAt = to.pose ?? bodyNow;
    for (const piece of to.body === this.carried ? this.joinedTo({ tool: to.body }) : []) {
      const pieceEngine = this.bodies.get(piece.id)!;
      const pieceAt = add(carriedAt.at, rotate(carriedAt.rot, piece.at)), pieceTurn = quatMul(carriedAt.rot, piece.rot);
      for (let index = 0; index < pieceEngine.numColliders(); index++) {
        const collider = pieceEngine.collider(index);
        parts++;
        const at = toV(add(pieceAt, rotate(pieceTurn, fromV(collider.translationWrtParent()!))));
        const rot = toQ(quatMul(pieceTurn, fromQ(collider.rotationWrtParent()!)));
        if (space.intersectsShape(spaceAt, upright, collider.shape, at, rot)) return true;
      }
    }
    return parts === 0 && this.withinReach({ to: { at: to.pose?.at ?? bodyNow.at }, reach });
  }

  /**
   * What the robot reaches for putting the carried piece down on the surface point `at` (see place): the piece where
   * it would rest there (see placement), or, where it would rest nowhere, the point itself.
   */
  settingDown({ at }: { at: Vec3 }): Reaching {
    const pose = this.carried ? this.placement(at) : null;
    return pose ? { body: this.carried!, pose } : { at };
  }

  /**
   * Whether the robot reaches what it reaches for from where it stands, by the room's own reach (RoomDesc.reach, see
   * withinReach), which the room holds every click, take, put and push to, so that no solution or replay
   * acts beyond it. A tool's stroke goes as far as the tool does, from the hand (see tools.ts). Always in a room without
   * a reach of its own, where only the player holds to REACH (see Player.reaches); and in a room without a body,
   * which checkRoom reports.
   */
  inReach(to: Reaching): boolean {
    const reach = this.desc.reach;
    return reach === undefined || this.withinReach({ to, reach });
  }

  /**
   * An action on what the robot does not reach (see inReach): refused as too far, and counted, as every refused
   * action is; `flash`, the body the view flashes. Null where it reaches, and in a room without a reach of its own.
   */
  private beyondReach({ to, flash }: { to: Reaching; flash?: string }): ActResult | null {
    if (this.inReach(to)) return null;
    this.actions++;
    return this.refuse('too far', flash);
  }

  /** The smallest spacing between a clicked joint's stops (round from the last to the first, for one that wraps). */
  private pitch(e: JointEntry): number {
    const stops = e.def.stops!;
    const round = e.def.wrap ? [stops[0] + 2 * Math.PI - stops[stops.length - 1]] : [];
    return Math.min(...stops.slice(1).map((v, i) => Math.abs(v - stops[i])), ...round);
  }

  /** A clicked joint and the joints that step with it (see JointDef.with), or just the joint. */
  private gang(e: JointEntry): JointEntry[] {
    const first = e.def.with ?? e.def.id;
    return [...this.joints.values()].filter((m) => m === e || (m.def.with ?? m.def.id) === first);
  }

  private setTarget(e: JointEntry, target: number): void {
    e.target = this.inside(e, target);
    e.best = Math.abs(this.jointPosition(e.def.id) - target);
    e.bestAt = this.steps;
    e.stuck = false;
    e.clickedTo = undefined;
  }

  private refuse(reason: Refusal, body?: string): ActResult {
    if (body) this.lastRefusal = { body, at: this.time };
    return { ok: false, reason, flash: body };
  }

  /**
   * Work a handle: a left click (dir +1) or right click (dir -1), `n` stops at once (Shift gives five). In a room with a
   * reach of its own, only a part the robot reaches (see inReach).
   */
  click(handleId: string, dir: 1 | -1, n = 1): ActResult {
    const body = this.desc.handles.find((x) => x.id === handleId)!.body;
    return this.acted({ act: 'click', handle: handleId, dir, n }, this.beyondReach({ to: { body }, flash: body }) ?? this.work(handleId, dir, n));
  }

  /**
   * Whether a click on a handle (`dir`, `n` stops) would go nowhere, its part at the end of its travel that way, on a
   * part that has only two stops: the player's click then works it back, as a switch goes (see Player.work). Nothing
   * is done or counted.
   */
  bounces({ handleId, dir, n }: { handleId: string; dir: 1 | -1; n: number }): boolean {
    const h = this.desc.handles.find((x) => x.id === handleId)!;
    const e = this.joints.get(h.joint);
    if (!e || e.def.wrap || e.def.gate || e.def.stops!.length !== 2) return false;
    const { idx, next } = this.stepFrom({ h, e, dir, n });
    return next === idx;
  }

  /**
   * Where a click on a handle steps its part from (`idx`, the stop it counts from) and to (`next`), without doing it:
   * the same stop when it is at the end of its travel that way.
   */
  private stepFrom({ h, e, dir, n }: { h: HandleDef; e: JointEntry; dir: 1 | -1; n: number }): { idx: number; next: number } {
    const stops = e.def.stops!;
    // Step on from the stop the part is heading for, so quick clicks add up. But a part that has stopped
    // short (something holds it back) steps from where it really is, so it never winds up a backlog.
    const cur = this.jointPosition(h.joint);
    const heading = e.queued ?? nearestStop(e.def, e.target ?? cur);
    // Stuck short of its stop: no closer for a while (a click just made always counts as on its way). A gang steps
    // on from where its stuck joint really is.
    const gang = this.gang(e);
    const stuck = e.queued === undefined ? gang.find((m) => Math.abs(this.jointPosition(m.def.id) - stopAt(m.def, heading)) > this.pitch(m) * 0.4 && this.steps - m.bestAt > STALL_CLICK_STEPS) : undefined;
    const way = h.sign * dir, start = e.def.start;
    // Holding where something held it, between two stops (see JointDef.holdsWhereHeld): a click goes on to the next
    // stop that way, counting from the one behind it, so it never skips the stop it stands nearest.
    const heldAt = (m: JointEntry) => m.target ?? this.jointPosition(m.def.id);
    const between = e.def.holdsWhereHeld && e.queued === undefined
      ? gang.find((m) => Math.abs(heldAt(m) - stopAt(m.def, nearestStop(m.def, heldAt(m)))) > this.pitch(m) * ARRIVED) : undefined;
    const behind = (m: JointEntry): number => {
      const at = heldAt(m), around = m.def.stops!;
      const k = around.findIndex((v, i) => i + 1 < around.length && at >= Math.min(v, around[i + 1]) && at <= Math.max(v, around[i + 1]));
      return k < 0 ? nearestStop(m.def, at) : way > 0 ? k : k + 1;
    };
    const idx = between ? behind(between) : stuck ? nearestStop(stuck.def, this.jointPosition(stuck.def.id)) : heading;
    // Behind a shift gate, a left click on a part standing off its start the other way goes on through the start.
    const from = e.def.gate && dir === 1 && (idx - start) * way < 0 ? start : idx;
    // One that wraps clicks on round without end; any other stops at its end stops.
    const step = from + way * n, next = e.def.wrap ? step : Math.max(0, Math.min(stops.length - 1, step));
    return { idx, next };
  }

  private work(handleId: string, dir: 1 | -1, n: number): ActResult {
    this.actions++;
    const h = this.desc.handles.find((x) => x.id === handleId)!;
    const e = this.joints.get(h.joint);
    // A joint that has broken works nothing.
    if (!e) return this.refuse('blocked', h.body);
    const { idx, next } = this.stepFrom({ h, e, dir, n });
    const start = e.def.start;
    // At the end of its travel that way; or heading there and not yet arrived, quick clicks having run on ahead of it
    // (Heave short's windlass, clicked 20 times in 3 s, turns on for 40 s, refusing each click after).
    if (next === idx) {
      const arrived = Math.abs(this.jointPosition(h.joint) - stopAt(e.def, idx)) <= this.pitch(e) * ARRIVED;
      return this.refuse(arrived || e.def.gate ? 'end of travel' : 'on its way', h.body);
    }
    if (e.def.gate) {
      // The latest click wins: one on either drops a step the other was waiting to make. Off its start only from the
      // other's: send that one home first, and step once it is back.
      const other = this.joints.get(e.def.gate)!;
      other.queued = e.queued = undefined;
      if (next !== start && !this.home(other)) {
        this.send(other, other.def.start);
        e.queued = next;
        return { ok: true };
      }
    }
    this.send(e, next);
    for (const m of this.gang(e)) m.clickedTo = m.target;
    return { ok: true };
  }

  /** Drive a clicked joint, and the joints that step with it, to stop `k`. */
  private send(e: JointEntry, k: number): void {
    for (const m of this.gang(e)) {
      this.setTarget(m, stopAt(m.def, k));
      this.drive(m);
      this.bodies.get(m.def.b)!.wakeUp();
    }
  }

  /**
   * A clicked joint sent to its start and back there, within 1% of its stops' spacing, and nearly still there, moving
   * under a tenth of that spacing a second: a shift gate lets the other by. By position alone it would let the other
   * by while this one still swings through its start, and the swing would jam the gate.
   */
  private home(e: JointEntry): boolean {
    const at = stopAt(e.def, e.def.start), pitch = this.pitch(e);
    return Math.abs(e.target! - at) < 1e-9 && Math.abs(this.jointPosition(e.def.id) - at) < 0.01 * pitch && e.speed < 0.1 * pitch;
  }

  /** Take a piece into the hand: in a room with a reach of its own, only one the robot reaches (see inReach). */
  take(id: string): ActResult {
    return this.acted({ act: 'take', body: id }, this.beyondReach({ to: { body: id }, flash: id }) ?? this.pickUp(id));
  }

  private pickUp(id: string): ActResult {
    this.actions++;
    if (!this.isCarryable(id)) return this.refuse('not carryable', id);
    if (this.carried) return this.refuse('hands full', id);
    // Not the piece the body stands on.
    if (this.body?.ground?.body === this.bodies.get(id)) return this.refuse('blocked', id);
    this.unseat(id);
    // Pieces seated on it stay where they are: a weld to a piece in the hand would fling them after it. But what is
    // seated on a tool is part of it, and goes with it (see joinedTo); and so it leaves what is seated on those.
    const joined = this.joinedTo({ tool: id }).map((piece) => piece.id);
    const leaving = new Set([id, ...joined]);
    for (const s of this.seats) {
      const holder = this.seatHolder.get(s.def.id);
      if (s.def.body !== null && leaving.has(s.def.body) && holder && !leaving.has(holder)) this.unseat(holder);
    }
    // Whatever it rested on no longer carries it: a cable-hung tray it sat in must not be hauled as if it did.
    for (const piece of leaving) this.forgetHeft(piece, true);
    const b = this.bodies.get(id)!;
    this.carried = id;
    // A piece that turns only about one axis is taken at the nearest turn it may stand at: lying as it fell, it would
    // be held off that axis for good (see BodyDef.turnsOnly).
    const only = this.desc.bodies.find((body) => body.id === id)!.turnsOnly;
    this.carriedRot = only ? nearestOnlyTurn({ rotation: fromQ(b.rotation()), only }) : fromQ(b.rotation());
    for (const piece of leaving) {
      const engine = this.bodies.get(piece)!;
      engine.setEnabled(false);
      this.moved.add(engine);
    }
    return { ok: true };
  }

  /**
   * Turn the carried piece about the vertical, or about `axis` (world coordinates): a tilt (see orient.ts). One that
   * turns only about one axis goes to the nearest turn it may stand at, or a step on the way it was turned (see
   * onlyTurned), so every key, drag and agent's turn works it, and a solution's or a hint's turn to a pose it may take
   * comes there exactly. A step a person or an agent turns it by (`counted`: a key, a wheel's step, a drag's 15 degrees,
   * an agent's token, or a quarter turn with Shift) is an action; a turn made for them, as a put fitting the piece to
   * its seat, or a solution's, is not.
   */
  turnCarried(radians: number, axis?: Vec3, { counted = false }: { counted?: boolean } = {}): void {
    if (!this.carried) return;
    const only = this.desc.bodies.find((body) => body.id === this.carried)!.turnsOnly;
    this.carriedRot = only
      ? onlyTurned({ now: this.carriedRot, radians, axis: axis ?? [0, 1, 0], only })
      : quatMul(quatAxisAngle(axis ?? [0, 1, 0], radians), this.carriedRot);
    if (counted) this.actions++;
    this.told({ act: 'turn', radians, ...(axis ? { axis } : {}), ...(counted ? { counted: true as const } : {}) });
  }

  /**
   * A click, push or pull that reached nothing in the room, or that the player refused before it got there (see
   * Recorder.input): an action, as a refused one is, so that stray clicks cost as much as any. The room never hears of
   * it otherwise, so neither an undo nor a replay plays it.
   */
  missed(): void {
    this.actions++;
  }

  carriedRotation(): Quat { return this.carriedRot; }

  /**
   * What `ask` finds of the room with the carried piece turned `rot` instead of as it is: where a put would take it
   * once turned so, say. Nothing is turned, recorded or counted.
   */
  asIfTurned<T>({ rot, ask }: { rot: Quat; ask: () => T }): T {
    const carriedRot = this.carriedRot;
    this.carriedRot = rot;
    try { return ask(); } finally { this.carriedRot = carriedRot; }
  }

  private seatPose(s: SeatEntry): { at: Vec3; rot: Quat } {
    const parent = this.bodyPose(s.def.body);
    return { at: add(parent.at, rotate(parent.rot, s.at)), rot: quatMul(parent.rot, s.rot) };
  }

  /** The seat is one the carried piece goes in, free or not, whichever way it is turned: a spring seat takes only a coil. */
  private goesIn(s: SeatEntry): boolean {
    return !this.inHand({ body: s.def.body }) && (!s.def.accepts || s.def.accepts.includes(this.carried!))
      && (s.def.attach !== 'spring' || !!this.desc.bodies.find((b) => b.id === this.carried)!.spring);
  }

  /** The seat is free and would take the carried piece: a spring seat takes only a coil. */
  private takes(s: SeatEntry): boolean {
    // A seat takes the piece only turned its way.
    return !this.seated(s.def.id) && this.goesIn(s) && !this.outOfSquare(s) && this.fitted(s) !== null;
  }

  /** A put at the surface point `at` is near enough the seat for it to catch the piece (see seatsNear). */
  private catches({ seat, at }: { seat: SeatEntry; at: Vec3 }): boolean {
    const p = this.seatPose(seat).at;
    return trig.hypot(p[0] - at[0], p[2] - at[2]) <= Math.min(seat.def.radius, SEAT_CATCH) && Math.abs(p[1] - at[1]) <= 0.6;
  }

  /** The seat's frame has racked: the body that keeps it square stands further than it allows from where it was built. */
  private outOfSquare(s: SeatEntry): boolean {
    if (!s.def.square || !s.square) return false;
    const own = this.bodyPose(s.def.body), other = this.bodyPose(s.def.square.body);
    return length(sub(rotate(quatConj(own.rot), sub(other.at, own.at)), s.square)) > s.def.square.within;
  }

  /**
   * Where the carried piece would sit in a seat: at its pose, turned as its `orient` says; null if the wrong way round.
   * The seat a piece started in takes it back however it is carried, laid as it started (at the seat's own turn, as the
   * room builds it), where its `orient` would not: a piece turned in the hand could not be put back to take another
   * (Mirror twins, Key and lock), in 86 rooms. Its `orient` still decides first, so a cell turned the other way in
   * Motor signal still goes in the other way.
   */
  private fitted(s: SeatEntry): { at: Vec3; rot: Quat } | null {
    const pose = this.seatPose(s);
    const spin = s.spin && rotate(this.bodyPose(s.def.body).rot, s.spin);
    const rot = seatTurn(s.def, pose.rot, this.carriedRot, this.symmetry(this.carried!), spin);
    if (rot) return { at: pose.at, rot };
    return s.def.holding === this.carried ? pose : null;
  }

  /** The turns a piece looks the same by (see Symmetry), worked out the first time it is carried to a seat. */
  private symmetry(id: string): Symmetry {
    // A tool made of pieces looks the same only by the turns the whole of it does (see joinedTo).
    const joined = this.joinedTo({ tool: id });
    const key = joined.length ? JSON.stringify({ id, joined }) : id;
    let sym = this.symmetries.get(key);
    if (!sym) this.symmetries.set(key, (sym = shapeSymmetry(this.joinedDef({ tool: id, joined }))));
    return sym;
  }

  /** A body as one with what is seated on it, if it is a tool: its parts, and theirs where each piece sits on it. */
  private joinedDef({ tool, joined }: { tool: string; joined: { id: string; at: Vec3; rot: Quat }[] }): BodyDef {
    const def = this.desc.bodies.find((b) => b.id === tool)!;
    if (!joined.length) return def;
    const seatedParts = joined.flatMap((piece) => this.desc.bodies.find((b) => b.id === piece.id)!.parts.map((p) => ({
      ...p, at: add(piece.at, rotate(piece.rot, p.at)), rot: eulerOf({ turn: quatMul(piece.rot, quatFromEuler(p.rot)) }),
    })));
    return { ...def, parts: [...def.parts, ...seatedParts] };
  }

  /** Free seats that would take the carried piece, with the pose it would sit in there. */
  openSeats(): { id: string; at: Vec3; rot: Quat; radius: number; body: string | null }[] {
    if (!this.carried) return [];
    return this.seats.filter((s) => this.takes(s)).map((s) => ({ id: s.def.id, ...this.fitted(s)!, radius: Math.min(s.def.radius, SEAT_CATCH), body: s.def.body }));
  }

  /**
   * Seats that would take the carried piece but for one thing, each with what (`reason`) and the pose it holds a piece
   * in: `taken`, another piece in it already; `cable short`, a cable through the piece not reaching it there; `wrong
   * way round`, the piece turned otherwise than a seat that goes by its shape (the plain seat: a hook hangs from its eye,
   * a block stands on its foot) takes it, with room for it there; `in the way`, something else standing in the room the
   * piece would fill there, such as a moving part of the room (Fire curtain's trip rod in the journal's place, rather
   * than that the piece goes only in its place); `robot in the way`, the robot's own body standing there and nothing
   * else (Sawpit's boat hook, put back from right under its pegs), rather than that something is in its way. A seat
   * that names its own turns is never said to be turned away from: which way round a piece goes in one of those can be
   * the puzzle.
   */
  refusingSeats(): { id: string; at: Vec3; rot: Quat; radius: number; body: string | null; reason: SeatRefusal }[] {
    if (!this.carried) return [];
    const body = this.bodies.get(this.carried)!;
    const found: { id: string; at: Vec3; rot: Quat; radius: number; body: string | null; reason: SeatRefusal }[] = [];
    for (const s of this.seats.filter((seat) => this.goesIn(seat))) {
      const free = !this.seated(s.def.id);
      // Tried where the piece would sit, as a put tries it (see placement): a seat that keeps the turn sets it as carried,
      // not at the seat's own turn, so Sea chest's rod, carried just as it goes in, is not said to be in the way of the
      // walls it clears. Turned a way the seat does not take, at the seat's own turn.
      const fits = this.fitted(s), pose = fits ?? this.seatPose(s);
      const plain = typeof s.def.orient === 'object' && 'shape' in s.def.orient;
      // Taken and cable short are said whatever the turn, so neither tells a seat that names its turns the right one.
      let reason: SeatRefusal | null = null;
      if (!free) reason = 'taken';
      else if (this.outOfSquare(s)) reason = 'out of square';
      // Two seats at one point (a ring that takes a hook or a block) share it: a piece in either takes both.
      else if (s.def.attach !== 'spring' && !this.clear(body, pose.at, pose.rot, s.def.body)) {
        if (this.sharedTaken({ seat: s, at: pose.at })) reason = 'taken';
        else reason = this.body && this.clear(body, pose.at, pose.rot, s.def.body, { pastRobot: true }) ? 'robot in the way' : 'in the way';
      }
      else if (!this.cableFits(pose.at, pose.rot)) reason = 'cable short';
      else if (!fits && plain) reason = 'wrong way round';
      if (reason) found.push({ id: s.def.id, ...pose, radius: Math.min(s.def.radius, SEAT_CATCH), body: s.def.body, reason });
    }
    return found;
  }

  /** Whether another seat at the seat's point `at` (within 2 cm) has a piece in it. */
  private sharedTaken({ seat, at }: { seat: SeatEntry; at: Vec3 }): boolean {
    return this.seats.some((other) => other !== seat && this.seated(other.def.id) !== null && length(sub(this.seatPose(other).at, at)) < 0.02);
  }

  /**
   * The carried piece's bounds in its own frame, or that frame turned by `turn`: the room it would fill wherever it sits,
   * with what is seated on it if it is a tool (see joinedTo).
   */
  carriedBounds(turn: Quat = IDENTITY): { min: Vec3; max: Vec3 } | null {
    if (!this.carried) return null;
    return this.heldBounds({ turn });
  }

  /** The carried piece's bounds about its origin, its frame turned by `turn`, and those of what is seated on it. */
  private heldBounds({ turn }: { turn: Quat }): { min: Vec3; max: Vec3 } {
    const own = turnedBounds(this.desc.bodies.find((b) => b.id === this.carried)!, turn);
    const joined = this.joinedTo({ tool: this.carried! });
    if (!joined.length) return own;
    const boxes = [own, ...joined.map((piece) => {
      const box = turnedBounds(this.desc.bodies.find((b) => b.id === piece.id)!, quatMul(turn, piece.rot)), at = rotate(turn, piece.at);
      return { min: add(box.min, at), max: add(box.max, at) };
    })];
    return {
      min: [0, 1, 2].map((i) => Math.min(...boxes.map((box) => box.min[i]))) as Vec3,
      max: [0, 1, 2].map((i) => Math.max(...boxes.map((box) => box.max[i]))) as Vec3,
    };
  }

  /** Free seats that would take the carried piece if it were put down at `at`, nearest the point first. */
  private seatsNear(at: Vec3): SeatEntry[] {
    const found: { s: SeatEntry; d: number }[] = [];
    for (const s of this.seats) {
      if (this.takes(s) && this.catches({ seat: s, at })) found.push({ s, d: length(sub(this.seatPose(s).at, at)) });
    }
    return found.sort((a, b) => a.d - b.d).map((x) => x.s);
  }

  /**
   * Why a seat that would take the carried piece but for one thing (see refusingSeats) refuses a put at the surface point
   * `at`, where it would catch it: the nearest such seat's; null if none is there.
   */
  private seatRefusalNear({ at }: { at: Vec3 }): SeatRefusal | null {
    const near = this.refusingSeats()
      .filter((seat) => trig.hypot(seat.at[0] - at[0], seat.at[2] - at[2]) <= seat.radius && Math.abs(seat.at[1] - at[1]) <= 0.6)
      .sort((a, b) => length(sub(a.at, at)) - length(sub(b.at, at)));
    return near[0]?.reason ?? null;
  }

  /**
   * Where the carried piece would rest if put down on the surface point `at`: in a seat if one is near,
   * otherwise its footprint centred there with its underside on the surface. Null when it would overlap something.
   * A piece that goes down only into a seat (`seatsOnly`) may still go down loose on the room's own floor, flat on it;
   * one that is `seatsOnly: 'strict'`, or on a cable, never goes down loose.
   */
  placement(at: Vec3): Placement | null {
    if (!this.carried) return null;
    const body = this.bodies.get(this.carried)!;
    for (const seat of this.seatsNear(at)) {
      const pose = this.fitted(seat)!;
      // A seated coil is a spring, not a solid, so nothing is in its way.
      if (seat.def.attach === 'spring') {
        const [foot, top] = this.springEnds(seat), free = this.desc.bodies.find((b) => b.id === this.carried)!.spring!.length;
        return { ...pose, seat: seat.def.id, length: Math.min(length(sub(top, foot)), free) };
      }
      if (this.clear(body, pose.at, pose.rot, seat.def.body) && this.cableFits(pose.at, pose.rot)) return { ...pose, seat: seat.def.id };
    }
    // Aimed at a seat whose frame has racked, it goes nowhere: the seat says why (see refusingSeats).
    if (this.seats.some((s) => s.def.square && !this.seated(s.def.id) && this.goesIn(s) && this.outOfSquare(s) && this.catches({ seat: s, at }))) return null;
    const seatsOnly = this.strictness();
    if (seatsOnly === 'strict' || (seatsOnly && !this.onFloor({ at }))) return null;
    // Flat on the floor, or else on a sloped or uneven surface lifted a little until it clears.
    return this.loosePlacement({ at, mostLift: seatsOnly ? 0 : 0.06 });
  }

  /**
   * The carried piece's footprint centred on the surface point `at`, its underside on the surface, lifted by up to
   * `mostLift` until it clears; null if it would still put it inside something, or where its cables do not reach.
   */
  private loosePlacement({ at, mostLift }: { at: Vec3; mostLift: number }): Placement | null {
    const body = this.bodies.get(this.carried!)!;
    const { at: centre, rot } = this.restingPose(at)!;
    for (let lift = 0; lift <= mostLift + 1e-9; lift += 0.005) {
      const lifted: Vec3 = [centre[0], centre[1] + lift, centre[2]];
      if (this.clear(body, lifted, rot, undefined) && this.cableFits(lifted, rot)) return { at: lifted, rot };
    }
    return null;
  }

  /**
   * How the carried piece goes down: anywhere (false), only into a seat or flat on the floor (true), or only into a
   * seat ('strict'). A seat-only piece on a cable is strict: loose on the floor, its cable would drag it about and,
   * slack, be taken up with a jerk.
   */
  private strictness(): boolean | 'strict' {
    const seatsOnly = this.desc.bodies.find((b) => b.id === this.carried)!.seatsOnly;
    if (seatsOnly !== true) return seatsOnly;
    return this.cables.some((c) => c.def.points.some((p) => p.body === this.carried)) ? 'strict' : true;
  }

  /** Whether the carried piece goes down only into a seat, never loose, not even on the floor (see placement). */
  heldGoesOnlyInSeats(): boolean {
    return this.carried !== null && this.strictness() === 'strict';
  }

  /**
   * The surface point `at` is on the room's own floor: the first thing straight below a point just above it is the
   * floor, not a part, a piece or the body of something that only stands level with the floor.
   */
  private onFloor({ at }: { at: Vec3 }): boolean {
    if (Math.abs(at[1]) > FLOOR_TOLERANCE) return false;
    const ray = new RAPIER.Ray({ x: at[0], y: FLOOR_TOLERANCE + 0.01, z: at[2] }, { x: 0, y: -1, z: 0 });
    const most = 2 * FLOOR_TOLERANCE + 0.01;
    const hit = this.world.castRay(ray, most, true, undefined, undefined, this.body?.collider, undefined, this.moved.size ? this.unmoved : undefined);
    if (!hit || hit.collider.parent()?.handle !== this.roomBody.handle) return false;
    return !this.movedParts().some((moved) => moved.col.shape.castRay(ray, moved.at, moved.rot, hit.timeOfImpact, true) >= 0);
  }

  /**
   * Why the carried piece may not go down loose at the surface point `at` though it would fit there: it goes only into
   * a seat ('seats only'), or only into a seat or onto the floor ('seats or floor'). Null if that is not why.
   */
  private seatsOnlyRefusal({ at }: { at: Vec3 }): Refusal | null {
    const seatsOnly = this.strictness();
    if (!seatsOnly || !this.loosePlacement({ at, mostLift: 0.06 })) return null;
    return seatsOnly === 'strict' ? 'seats only' : 'seats or floor';
  }

  /** Every cable through the carried piece would reach it resting on the surface point `at` (see cableFits). */
  reaches(at: Vec3): boolean {
    if (!this.carried) return false;
    const { at: p, rot } = this.restingPose(at)!;
    return this.cableFits(p, rot);
  }

  /**
   * Where the cables through the carried piece come from: the middle of their points either side of it, as they
   * stand now. Null if it is on no cable.
   */
  leashFrom(): Vec3 | null {
    if (!this.carried) return null;
    const from: Vec3[] = [];
    for (const c of this.cables) {
      c.def.points.forEach((p, i) => {
        if (p.body !== this.carried) return;
        for (const j of [i - 1, i + 1]) {
          const q = c.def.points[j];
          if (!q) continue;
          if (q.body === null) { from.push(c.local[j]); continue; }
          const { at, rot } = this.enginePose(q.body);
          from.push(add(at, rotate(rot, c.local[j])));
        }
      });
    }
    return from.length ? scale(from.reduce((s, q) => add(s, q), [0, 0, 0] as Vec3), 1 / from.length) : null;
  }

  /**
   * Every cable through the carried piece would reach it at this pose: no more than 3 cm longer than it already
   * is with the piece where it was taken, and as far again as a weight hanging free on it can rise (see hoist). A
   * cable end set down out of reach would have its cable yank the load. And every wire to it would reach (see
   * Circuit.reaches).
   */
  private cableFits(at: Vec3, rot: Quat): boolean {
    for (const c of this.cables) {
      if (!c.def.points.some((p) => p.body === this.carried)) continue;
      const L = this.cableLength(c.def.id);
      const now = this.cablePath(c.def.id);
      const there = this.route(c, (i) => (c.def.points[i].body === this.carried ? add(at, rotate(rot, c.local[i])) : null));
      const rise = this.hangers(c, this.carried!).reduce((s, h) => s + h.rise, 0);
      if (pathLength(there) - L > Math.max(0, pathLength(now) - L) + 0.03 + rise) return false;
    }
    return this.circuit?.reaches(this.carried!, at, rot) ?? true;
  }

  /**
   * The weights hanging free on a cable's ends, other than `piece` (the one being set down): a body tied to its first
   * or last point, joined to nothing and on no other cable point, hanging straight down from a point on the room or a
   * fixed body (its pulley). With the way up its cable, how far it can rise (to just under its pulley, or until it
   * meets something) and how far it can fall.
   */
  private hangers(c: CableEntry, piece: string): { body: RAPIER.RigidBody; up: Vec3; rise: number; fall: number }[] {
    const pts = this.cablePath(c.def.id);
    const out: { body: RAPIER.RigidBody; up: Vec3; rise: number; fall: number }[] = [];
    for (const [k, n] of [[0, 1], [pts.length - 1, pts.length - 2]]) {
      const id = c.def.points[k].body, from = c.def.points[n].body;
      if (id === null || id === piece || this.riders.has(id) || (from !== null && !this.bodies.get(from)!.isFixed())) continue;
      const b = this.bodies.get(id)!;
      if (!b.isDynamic() || !b.isEnabled()) continue;
      if ([...this.joints.values()].some((e) => (e.def.a !== null && this.hostOf(e.def.a) === id) || this.hostOf(e.def.b) === id)) continue;
      if (this.cables.reduce((s, x) => s + x.def.points.filter((p) => p.body !== null && this.hostOf(p.body) === id).length, 0) > 1) continue;
      const d = sub(pts[n], pts[k]), l = length(d);
      if (l < 0.02 || d[1] < 0.98 * l) continue;
      const up = scale(d, 1 / l);
      out.push({ body: b, up, rise: Math.min(l - 0.01, this.room(b, up, l)), fall: this.room(b, scale(up, -1), this.desc.size[1]) });
    }
    return out;
  }

  /** How far a body could move along `dir` (a unit vector), up to `max`, before it meets anything, less 2 mm. */
  private room(b: RAPIER.RigidBody, dir: Vec3, max: number): number {
    let free = max;
    const moved = this.movedParts(b), way = toV(dir), still = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < b.numColliders(); i++) {
      const col = b.collider(i);
      const { at, rot } = this.moved.has(b) ? this.partPose(col) : { at: col.translation(), rot: col.rotation() };
      const hit = this.world.castShape(at, rot, way, col.shape, 0, max, false, undefined, undefined, undefined, b, this.unmoved);
      if (hit) free = Math.min(free, hit.time_of_impact);
      for (const m of moved) {
        const cast = col.shape.castShape(at, rot, way, m.col.shape, m.at, m.rot, still, 0, free, false);
        if (cast) free = Math.min(free, cast.time_of_impact);
      }
    }
    return Math.max(0, free - 0.002);
  }

  /**
   * A piece just set down on a cable has taken up some of it, or paid some out, as if the cable had run through it
   * while it was carried: a weight hanging free on the cable rises or falls by as much, as far as it can, so the
   * cable is left as taut as it was (`before`, its path's length with the piece where it was taken). A slack cable
   * takes up its slack first and pays out nothing; a cable already too short is left so.
   */
  private hoist(c: CableEntry, before: number, piece: string): void {
    const L = this.currentLength(c), after = pathLength(this.cablePath(c.def.id));
    let move = after > Math.max(before, L) ? after - Math.max(before, L)
      : before > L - 0.01 && after < Math.min(before, L) ? after - Math.min(before, L) : 0;
    for (const h of this.hangers(c, piece)) {
      const d = move > 0 ? Math.min(move, h.rise) : Math.max(move, -h.fall);
      if (d === 0) continue;
      h.body.setTranslation(toV(add(fromV(h.body.translation()), scale(h.up, d))), true);
      this.moved.add(h.body);
      move -= d;
    }
  }

  /** The carried piece's footprint centred on the surface point `at`, its underside on it: whatever is in the way. */
  restingPose(at: Vec3): Placement | null {
    if (!this.carried) return null;
    const rot = this.carriedRot;
    const { min, max } = this.heldBounds({ turn: rot });
    return { at: [at[0] - (min[0] + max[0]) / 2, at[1] - min[1] + 0.003, at[2] - (min[2] + max[2]) / 2], rot };
  }

  /**
   * The piece would overlap nothing (other than `ignore`, the body a seat is on) at this pose; the carried tool, nor
   * what is seated on it, each where it sits on the tool (see joinedTo). With `pastRobot`, the robot's own body may stand
   * where the piece would be.
   */
  private clear(body: RAPIER.RigidBody, centre: Vec3, rot: Quat, ignore: string | null | undefined, { pastRobot = false }: { pastRobot?: boolean } = {}): boolean {
    const skip = ignore === undefined ? undefined : ignore === null ? this.roomBody.handle : this.bodies.get(ignore)!.handle;
    const robot = pastRobot ? this.body?.collider.handle : undefined;
    const joined = this.carried !== null && body === this.bodies.get(this.carried) ? this.joinedTo({ tool: this.carried }) : [];
    const pieces = [{ engine: body, at: centre, turn: rot }, ...joined.map((piece) => ({
      engine: this.bodies.get(piece.id)!, at: add(centre, rotate(rot, piece.at)), turn: quatMul(rot, piece.rot),
    }))];
    const own = new Set(pieces.map((piece) => piece.engine.handle));
    const moved = this.movedParts(body).filter((m) => m.col.parent()!.handle !== skip && !own.has(m.col.parent()!.handle));
    for (const { engine, at, turn } of pieces) {
      for (let i = 0; i < engine.numColliders(); i++) {
        const col = engine.collider(i);
        const p = this.colliders.get(col.handle)!.part;
        const partAt = add(add(at, rotate(turn, p.at)), [0, 0.002, 0]), partRot = quatMul(turn, quatFromEuler(p.rot));
        const pos = toV(partAt);
        const q = toQ(partRot);
        let hit = false;
        this.world.intersectionsWithShape(pos, q, col.shape, (other) => {
          const h = other.parent()?.handle;
          if ((h === undefined || !own.has(h)) && h !== skip && other.handle !== robot && this.unmoved(other)) hit = true;
          return !hit;
        });
        if (hit || moved.some((m) => m.col.shape.intersectsShape(m.at, m.rot, col.shape, pos, q))) return false;
        // Nor in the way of a block tipping over (see tipping.ts): where it has still to go until it is down.
        if (this.tipping && !this.tipping.outOfTheWay({ shape: col.shape, at: partAt, rot: partRot })) return false;
      }
    }
    return true;
  }

  /**
   * Whether any solid part but `except`'s overlaps `shape` at this pose, the robot's capsule among them, each where it is
   * now (one moved since the last step tried by hand, see moved): a block that tips, tried along its way over (see
   * tipping.ts).
   */
  private overlapsAt({ shape, at, rot, except }: { shape: RAPIER.Shape; at: Vec3; rot: Quat; except: RAPIER.RigidBody }): boolean {
    const pos = toV(at), turn = toQ(rot);
    let hit = false;
    this.world.intersectionsWithShape(pos, turn, shape, (other) => {
      if (this.unmoved(other)) hit = true;
      return !hit;
    }, undefined, undefined, undefined, except);
    return hit || this.movedParts(except).some((moved) => moved.col.shape.intersectsShape(moved.at, moved.rot, shape, pos, turn));
  }

  /**
   * A part the engine's scene queries know where to find: its body is in the room, and has not moved since the last
   * step (see moved).
   */
  private readonly unmoved = (col: RAPIER.Collider): boolean => {
    const b = col.parent();
    return !b || (b.isEnabled() && !this.moved.has(b));
  };

  /** The parts of the bodies moved since the last step (see moved), but `except`'s, each where it is now. */
  private movedParts(except?: RAPIER.RigidBody): { col: RAPIER.Collider; at: RAPIER.Vector; rot: RAPIER.Rotation }[] {
    const out: { col: RAPIER.Collider; at: RAPIER.Vector; rot: RAPIER.Rotation }[] = [];
    for (const b of this.moved) {
      if (b === except || !b.isEnabled()) continue;
      for (let i = 0; i < b.numColliders(); i++) out.push({ col: b.collider(i), ...this.partPose(b.collider(i)) });
    }
    return out;
  }

  /** Where a part is now, from where its body is: the engine moves the part itself only as it steps. */
  private partPose(col: RAPIER.Collider): { at: RAPIER.Vector; rot: RAPIER.Rotation } {
    const b = col.parent()!;
    const at = fromV(b.translation()), rot = fromQ(b.rotation());
    return { at: toV(add(at, rotate(rot, fromV(col.translationWrtParent()!)))), rot: toQ(quatMul(rot, fromQ(col.rotationWrtParent()!))) };
  }

  /** How far along a ray the first solid part is, up to `max`, or null if there is none. */
  private rayHit(ray: RAPIER.Ray, max: number): number | null {
    // The player's body is not in the way: a piece is not set down on its head, nor a line handed past it stopped.
    const hit = this.world.castRay(ray, max, true, undefined, undefined, this.body?.collider, undefined, this.moved.size ? this.unmoved : undefined);
    let toi = hit ? hit.timeOfImpact : null;
    for (const m of this.movedParts()) {
      const t = m.col.shape.castRay(ray, m.at, m.rot, toi ?? max, true);
      if (t >= 0 && (toi === null || t < toi)) toi = t;
    }
    return toi;
  }

  /** The first surface straight below a point (by default, just under the ceiling). */
  surfaceBelow(x: number, z: number, from?: number): Vec3 | null {
    const top = from ?? this.desc.size[1] - 0.05;
    const toi = this.rayHit(new RAPIER.Ray({ x, y: top, z }, { x: 0, y: -1, z: 0 }), top + 1);
    return toi === null ? null : [x, top - toi, z];
  }

  /**
   * The first body a line from `from` along `dir` (a unit vector) meets within `max` metres, passing the carried tool
   * (out on a stroke or in the hand), what is seated on it, and the robot's body: what a stroke of the tool along the
   * line reaches first. Null if it meets only the room's floor, walls and ceiling, or nothing.
   */
  firstBodyAlong({ from, dir, max }: { from: Vec3; dir: Vec3; max: number }): string | null {
    return this.firstHitAlong({ from, dir, max })?.body ?? null;
  }

  /**
   * What a line from `from` along `dir` (a unit vector) meets first within `max` metres, as firstBodyAlong finds it, and
   * how far along: the body, or null for the room's floor, walls and ceiling; null if it meets nothing.
   */
  firstHitAlong({ from, dir, max }: { from: Vec3; dir: Vec3; max: number }): { body: string | null; distance: number } | null {
    const ray = new RAPIER.Ray(toV(from), toV(dir));
    const toolId = this.tools?.out ?? (this.tools?.has(this.carried) ? this.carried : null);
    const tool = toolId ? this.bodies.get(toolId) : undefined;
    const joined = new Set(toolId ? this.joinedTo({ tool: toolId }).map((piece) => this.bodies.get(piece.id)!.handle) : []);
    const passes = joined.size ? (col: RAPIER.Collider) => !joined.has(col.parent()?.handle ?? -1) && this.unmoved(col) : this.moved.size ? this.unmoved : undefined;
    const hit = this.world.castRay(ray, max, true, undefined, undefined, this.body?.collider, tool, passes);
    let first = hit ? { toi: hit.timeOfImpact, collider: hit.collider } : null;
    for (const moved of this.movedParts(tool).filter((part) => !joined.has(part.col.parent()!.handle))) {
      const toi = moved.col.shape.castRay(ray, moved.at, moved.rot, first?.toi ?? max, true);
      if (toi >= 0 && (!first || toi < first.toi)) first = { toi, collider: moved.col };
    }
    return first ? { body: this.colliders.get(first.collider.handle)?.body ?? null, distance: first.toi } : null;
  }

  /**
   * How far from `from` along `dir` (a unit vector) the first solid part is, up to `max`: `max` if there is none, or
   * if `from` is inside one. For drawing: a slack cable sags no further than what it hangs over.
   */
  clearAlong(from: Vec3, dir: Vec3, max: number): number {
    const toi = this.rayHit(new RAPIER.Ray(toV(from), toV(dir)), max);
    return toi !== null && toi > 0 ? toi : max;
  }

  /**
   * Put the carried piece down on the surface point `at`: in a room with a reach of its own, only where the robot
   * reaches the piece resting there (see settingDown and inReach).
   */
  place(at: Vec3): ActResult {
    const tooFar = this.carried && this.desc.reach !== undefined ? this.beyondReach({ to: this.settingDown({ at }), flash: this.carried }) : null;
    return this.acted({ act: 'place', at }, tooFar ?? this.putDown(at));
  }

  private putDown(at: Vec3): ActResult {
    this.actions++;
    if (!this.carried) return this.refuse('nothing held');
    // A tool out on a stroke comes back to the hand first.
    this.tools?.stop();
    const pose = this.placement(at);
    if (!pose) return this.refuse(this.seatRefusalNear({ at }) ?? this.seatsOnlyRefusal({ at }) ?? 'blocked', this.carried);
    const id = this.carried;
    const b = this.bodies.get(id)!;
    // The cables through it, and how long their paths are with it where it was taken: a weight hanging free on one
    // rises or falls by what setting it down here changes (see hoist).
    const through = this.cables.filter((c) => c.def.points.some((p) => p.body === id)).map((c) => ({ c, before: pathLength(this.cablePath(c.def.id)) }));
    b.setTranslation(toV(pose.at), true);
    b.setRotation(toQ(pose.rot), true);
    b.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    b.setEnabled(true);
    b.wakeUp();
    this.moved.add(b);
    this.forgetHeft(id, false);
    // What is seated on a tool goes down with it, seated as it was.
    for (const piece of this.joinedTo({ tool: id })) {
      const engine = this.bodies.get(piece.id)!;
      engine.setTranslation(toV(add(pose.at, rotate(pose.rot, piece.at))), true);
      engine.setRotation(toQ(quatMul(pose.rot, piece.rot)), true);
      engine.setLinvel({ x: 0, y: 0, z: 0 }, true);
      engine.setAngvel({ x: 0, y: 0, z: 0 }, true);
      engine.setEnabled(true);
      engine.wakeUp();
      this.moved.add(engine);
      this.forgetHeft(piece.id, false);
    }
    this.carried = null;
    if (pose.seat) this.seatPiece(this.seats.find((s) => s.def.id === pose.seat)!, id);
    for (const { c, before } of through) this.hoist(c, before, id);
    return { ok: true };
  }

  /** Fix a piece just set down in a seat to the seat's body, as the seat says. */
  private seatPiece(s: SeatEntry, id: string): void {
    this.seatHolder.set(s.def.id, id);
    this.seatOf.set(id, s.def.id);
    if (s.def.attach === 'rest') return;
    const at = this.seatPose(s).at;
    if (s.def.attach === 'spring') {
      // A seated coil is a spring between the seat's body and the body above, not a solid: its own body is out of the
      // world, as a carried piece's is, and stands in the seat, springing while it reaches the body above.
      this.bodies.get(id)!.setEnabled(false);
      this.standSprings();
      return;
    }
    this.addJoint({
      id: `seat:${s.def.id}`, kind: s.def.attach === 'weld' ? 'weld' : 'hinge', a: s.def.body, b: id, at,
      axis: rotate(this.bodyPose(s.def.body).rot, s.axis), start: 0, clicked: false,
      stiffness: 400, damping: 60, maxForce: 200, friction: 0.05,
    }, true);
    // Welded into a seat on a tool, it is part of the tool (see joinedTo): where it sits on it, as the weld holds it.
    if (s.def.attach === 'weld' && this.tools?.has(s.def.body)) {
      const tool = this.enginePose(s.def.body), piece = this.enginePose(id);
      this.joinedAt.set(id, { on: s.def.body!, at: rotate(quatConj(tool.rot), sub(piece.at, tool.at)), rot: quatMul(quatConj(tool.rot), piece.rot) });
      this.passThrough({ piece: id, passes: true });
    }
  }

  /** Free a piece from its seat. */
  private unseat(id: string): void {
    const seat = this.seatOf.get(id);
    if (!seat) return;
    const e = this.joints.get(`seat:${seat}`);
    if (e) {
      this.world.removeImpulseJoint(e.joint, true);
      this.joints.delete(`seat:${seat}`);
    }
    this.follows.delete(`seat:${seat}`);
    this.seatHolder.delete(seat);
    this.seatOf.delete(id);
    if (this.joinedAt.delete(id)) this.passThrough({ piece: id, passes: false });
  }

  /**
   * Each seated coil stands in its seat, wherever the seat's body has gone (where it is drawn and taken from), and is a
   * spring against the body above while it reaches it. A coil only pushes: where the gap is longer than the coil, it
   * stands free of the body above, and its spring is gone until the gap closes again.
   */
  private standSprings(): void {
    for (const s of this.seats) {
      const id = s.def.attach === 'spring' ? this.seatHolder.get(s.def.id) : undefined;
      if (!id) continue;
      const pose = this.seatPose(s), b = this.bodies.get(id)!;
      b.setTranslation(toV(pose.at), false);
      b.setRotation(toQ(pose.rot), false);
      const spring = this.desc.bodies.find((x) => x.id === id)!.spring!;
      const key = `seat:${s.def.id}`, e = this.joints.get(key);
      const [foot, top] = this.springEnds(s);
      const reaches = length(sub(top, foot)) <= spring.length;
      if (e && !reaches) {
        this.world.removeImpulseJoint(e.joint, true);
        this.joints.delete(key);
      } else if (!e && reaches) {
        this.addJoint({
          id: key, kind: 'spring', a: s.def.body, b: s.def.under!, at: foot, axis: [0, 1, 0], start: 0, clicked: false,
          anchorA: foot, anchorB: top, rest: spring.length, stiffness: spring.stiffness, damping: spring.damping,
          maxForce: 0, friction: 0, contacts: true,
        }, true);
      }
    }
  }

  /** A spring seat's two ends now: the seat, and where a coil in it bears on the body above. */
  private springEnds(s: SeatEntry): [Vec3, Vec3] {
    const top = this.enginePose(s.def.under!);
    return [this.seatPose(s).at, add(top.at, rotate(top.rot, s.top!))];
  }

  /**
   * How long a coil is drawn: squeezed into the gap it springs across while it is in a spring seat (no longer than
   * it is, standing free under a body further up), else its own length.
   */
  springLength(id: string): number {
    const free = this.desc.bodies.find((b) => b.id === id)!.spring?.length ?? 0;
    const s = this.seats.find((x) => x.def.id === this.seatOf.get(id));
    if (s?.def.attach !== 'spring') return free;
    const [foot, top] = this.springEnds(s);
    return Math.min(length(sub(top, foot)), free);
  }

  /**
   * Slide a set-down piece sideways by `by` (horizontal), stopping just short of anything in the way; a tool with what is
   * seated on it as one (see joinedTo). In a room with a reach of its own, only one the robot reaches (see inReach).
   */
  nudge(id: string, by: Vec3): ActResult {
    return this.acted({ act: 'nudge', body: id, by }, this.beyondReach({ to: { body: id }, flash: id }) ?? this.slide(id, by));
  }

  private slide(id: string, by: Vec3): ActResult {
    this.actions++;
    if (!this.isCarryable(id) || this.carried === id) return this.refuse('not carryable', id);
    if (this.joints.has(`seat:${this.seatOf.get(id)}`)) return this.refuse('blocked', id);
    // A piece that goes down only into a seat or flat on the floor is not pushed about off them.
    if (this.desc.bodies.find((b) => b.id === id)!.seatsOnly) return this.refuse('blocked', id);
    const b = this.bodies.get(id)!;
    const dir = normalize([by[0], 0, by[2]]);
    const dist = trig.hypot(by[0], by[2]);
    let free = dist;
    let loaded = false;
    // The piece, and what is seated on it if it is a tool: each is tried where it is, and they move together.
    const pieces = [id, ...this.joinedTo({ tool: id }).map((piece) => piece.id)].map((piece) => ({ piece, engine: this.bodies.get(piece)! }));
    const own = new Set(pieces.map(({ engine }) => engine.handle));
    const moved = this.movedParts(b).filter((m) => !own.has(m.col.parent()!.handle)), way = toV(dir), still = { x: 0, y: 0, z: 0 };
    const parts = pieces.flatMap(({ engine }) => Array.from({ length: engine.numColliders() }, (_, i) => ({ engine, col: engine.collider(i) })));
    for (const { engine, col } of parts) {
      const at = fromV(engine.translation()), rot = fromQ(engine.rotation());
      const p = this.colliders.get(col.handle)!.part;
      // Cast from a few millimetres up, clear of what it stands on. What is already within 2 mm of it there is judged
      // by the contact normal, alike in every direction: a moving body above is a load resting on it, which grips it
      // where it lies; anything else stops it if the nudge goes into it, and is passed by otherwise. Parts moved since
      // the last step are tried by hand (see moved).
      const lifted = add(add(at, rotate(rot, p.at)), [0, 0.004, 0]);
      const q = quatMul(rot, quatFromEuler(p.rot));
      const from = toV(lifted), turn = toQ(q);
      const pts = boundPoints(p.shape).map((v) => add(lifted, rotate(q, v)));
      const lo = [0, 1, 2].map((k) => Math.min(...pts.map((v) => v[k]))) as Vec3;
      const hi = [0, 1, 2].map((k) => Math.max(...pts.map((v) => v[k]))) as Vec3;
      const near = new Set<number>();
      const touch = (other: RAPIER.Collider, c: RAPIER.ShapeContact | null) => {
        if (!c) return;
        const n = fromV(c.normal1);
        if (n[1] > 0.5 && !other.parent()!.isFixed()) loaded = true;
        else if (dot(n, dir) > 0.1) free = 0;
        near.add(other.handle);
      };
      this.world.collidersWithAabbIntersectingAabb(toV(scale(add(lo, hi), 0.5)), toV(add(scale(sub(hi, lo), 0.5), [0.003, 0.003, 0.003])), (other) => {
        const ob = other.parent();
        if (ob && !own.has(ob.handle) && this.unmoved(other)) touch(other, col.shape.contactShape(from, turn, other.shape, other.translation(), other.rotation(), 0.002));
        return true;
      });
      for (const m of moved) touch(m.col, col.shape.contactShape(from, turn, m.col.shape, m.at, m.rot, 0.002));
      const hit = this.world.castShape(from, turn, way, col.shape, 0, dist, false, undefined, undefined, undefined, b,
        (c) => !near.has(c.handle) && !own.has(c.parent()?.handle ?? -1) && this.unmoved(c));
      if (hit) free = Math.min(free, hit.time_of_impact);
      for (const m of moved) {
        const cast = near.has(m.col.handle) ? null : col.shape.castShape(from, turn, way, m.col.shape, m.at, m.rot, still, 0, dist, false);
        if (cast) free = Math.min(free, cast.time_of_impact);
      }
    }
    if (loaded) return this.refuse('blocked', id);
    const move = free - 0.002;
    if (move < 0.001) return this.refuse('blocked', id);
    // Nor into the way of a block tipping over (see tipping.ts): where it has still to go until it is down.
    if (this.tipping) {
      for (const { engine, col } of parts) {
        const at = fromV(engine.translation()), rot = fromQ(engine.rotation());
        const p = this.colliders.get(col.handle)!.part;
        const partAt = add(add(at, scale(dir, move)), rotate(rot, p.at)), partRot = quatMul(rot, quatFromEuler(p.rot));
        if (!this.tipping.outOfTheWay({ shape: col.shape, at: partAt, rot: partRot })) return this.refuse('blocked', id);
      }
    }
    for (const { piece, engine } of pieces) {
      engine.setTranslation(toV(add(fromV(engine.translation()), scale(dir, move))), true);
      engine.wakeUp();
      this.moved.add(engine);
      this.forgetHeft(piece, false);
    }
    return { ok: true };
  }

  /**
   * Carrying a tool, thrust it from the hand at `from` along `dir` and back (push), or reach it out, dip it and draw it
   * back (pull); `long` (Shift) goes twice as far. Refused if no tool is carried or it cannot be held along that line.
   */
  stroke(kind: StrokeKind, from: Vec3, dir: Vec3, long = false): ActResult {
    return this.acted({ act: 'stroke', kind, from, dir, long }, this.useTool(kind, from, dir, long));
  }

  private useTool(kind: StrokeKind, from: Vec3, dir: Vec3, long: boolean): ActResult {
    this.actions++;
    if (!this.tools?.has(this.carried)) return this.refuse('nothing held');
    if (!this.tools.start(this.carried!, kind, from, dir, long)) return this.refuse('blocked', this.carried!);
    // Out of the hand into the room until the stroke ends, with what is seated on it: scene queries before the next step
    // must see them (see moved).
    this.moved.add(this.bodies.get(this.carried!)!);
    for (const piece of this.joinedTo({ tool: this.carried! })) this.moved.add(this.bodies.get(piece.id)!);
    return { ok: true };
  }

  /**
   * In a room with a body, walk at this level velocity (m/s, x and z) from now on, as a person's keys or an agent's
   * step set it (see body.ts). Moving is no action: it is not counted, but it is told, so a recording keeps it.
   */
  walk({ velocity }: { velocity: [number, number] }): void {
    if (!this.body) return;
    this.body.walk({ velocity });
    this.told({ act: 'walk', velocity });
  }

  /** In a room with a body, walk straight to the point (x, z) and stand there: a solution's walk. Not counted either. */
  walkTo({ at }: { at: [number, number] }): void {
    if (!this.body) return;
    this.body.walkTo({ at });
    this.told({ act: 'walkTo', at });
  }

  /** Put every part back where it started. Time and actions keep counting; the reset is an action. */
  reset(): void {
    this.actions++;
    this.world.free();
    this.goalSince = null;
    this.notices = [];
    this.build();
    this.sinceReset = [];
    this.resetAt = { steps: this.steps, time: this.time, turnedByRide: this.turnedByRide };
    this.onAct?.({ act: 'reset' });
  }

  /**
   * Take back the last action the room took since the last reset, with whatever came after it (turns of the carried
   * piece, walks, refusals): build the room again as the reset left it, play every action told before that one again,
   * out of sight, each at the step it came, and run on to the step that one came at, so the room stands as it did just
   * before it, to the step. The room's own clocks, `steps` and `time`, go back with it, as everything in it counts by
   * them (a fire's sparks are drawn by the step); `ran` and the player's clock run on, and a recording's undo plays
   * back the same. Again and again, back to the last reset. Refused with nothing to take back, and once the room is
   * solved. An action, as the reset is: counted, and the actions counted already stay counted.
   */
  undo(): ActResult {
    let last = this.sinceReset.length - 1;
    while (last >= 0 && !this.sinceReset[last].counts) last--;
    if (last < 0 || this.solved) return { ok: false, reason: 'nothing to undo' };
    const before = this.sinceReset.slice(0, last), until = this.sinceReset[last].step;
    const { actions, onAct } = this;
    this.onAct = undefined;
    this.replaying = true;
    try {
      this.world.free();
      this.goalSince = null;
      this.build();
      ({ steps: this.steps, time: this.time, turnedByRide: this.turnedByRide } = this.resetAt);
      this.sinceReset = [];
      for (const { step, call } of before) {
        while (this.steps < step) this.step();
        apply(this, call);
      }
      while (this.steps < until) this.step();
    } finally {
      this.replaying = false;
      this.onAct = onAct;
    }
    this.actions = actions + 1;
    this.notices = [];
    this.lastRefusal = null;
    this.onAct?.({ act: 'undo' });
    return { ok: true };
  }

  /**
   * What the room has had to tell the player of itself since this was last asked (see Notice), oldest first. Only the
   * page reads it, to say it under the crosshair: nothing in the room depends on it, so a recording plays the same.
   */
  takeNotices(): Notice[] {
    const notices = this.notices;
    this.notices = [];
    return notices;
  }

  /**
   * A part a click sent on has given up short of where it was sent: says so, since a part that takes the click and then
   * does not move, or goes back, looks broken (Bench jack's pump lever, Sluice winch's crank straining at its gate, Own
   * height's posts closing on the robot). Not while the goal holds, or once the room is solved: a winch wound on past
   * what its load needs stops against the load at the top as the room is being solved, and saying something held it
   * back reads as a mistake (Gin pole, Equal pull and five more, each as its solution winds it).
   */
  private heldBack({ body }: { body: string }): void {
    if (this.solved || this.goalSince !== null) return;
    this.notices.push({ kind: 'held back', body });
  }

  private acted(call: SimCall, result: ActResult): ActResult {
    this.told(call, result);
    return result;
  }

  /** Tell of an action: keep it for an undo (see sinceReset), then tell onAct. */
  private told(call: SimCall, result?: ActResult): void {
    this.sinceReset.push({ step: this.steps, call, counts: !moveOnly(call) && result?.ok === true });
    this.onAct?.(call, result);
  }

  // --- beams ----------------------------------------------------------------------------------------

  /**
   * Trace every lamp's beam. Mirrors reflect it, splitters send it both on and aside, clear panes let it through,
   * a target lights and stops it, and anything else stops it.
   */
  private traceBeams(): void {
    this.litSet.clear();
    this.beams = [];
    let budget = 64;
    // As far as a beam can go in the room: 40 m, which no room of today's sizes comes near, or across a larger room
    // corner to corner (a 30 x 30 m hall 6 m high is 43 m), so a beam there still ends on what it meets.
    const reach = Math.max(BEAM_REACH, trig.hypot(...this.desc.size) + 1);
    const rays: { origin: Vec3; dir: Vec3; exclude?: RAPIER.Collider; skipBody?: RAPIER.RigidBody }[] = [];
    for (const em of this.desc.emitters) {
      const { at, rot } = this.bodyPose(em.body);
      rays.push({ origin: add(at, rotate(rot, em.at)), dir: normalize(rotate(rot, em.dir)), skipBody: this.bodies.get(em.body) });
    }
    while (rays.length && budget > 0) {
      let { origin, dir, exclude, skipBody } = rays.shift()!;
      const path: Vec3[] = [origin];
      for (; budget > 0; budget--) {
        const ray = new RAPIER.Ray(toV(origin), toV(dir));
        const hit = this.world.castRayAndGetNormal(ray, reach, true, undefined, undefined, exclude, skipBody);
        skipBody = undefined;
        if (!hit) { path.push(add(origin, scale(dir, reach))); break; }
        const point = add(origin, scale(dir, hit.timeOfImpact));
        const ref = this.colliders.get(hit.collider.handle);
        if (ref?.part.clear) { origin = add(point, scale(dir, 1e-4)); exclude = hit.collider; continue; }
        path.push(point);
        if (ref && this.receiverBodies.has(ref.body)) { this.litSet.add(ref.body); break; }
        if (!ref?.part.mirror && !ref?.part.splitter) break;
        let n = fromV(hit.normal);
        if (dot(n, dir) > 0) n = scale(n, -1);
        const reflected = normalize(sub(dir, scale(n, 2 * dot(dir, n))));
        if (ref.part.splitter) {
          rays.push({ origin: add(point, scale(dir, 1e-4)), dir, exclude: hit.collider });
          rays.push({ origin: add(point, scale(n, 1e-4)), dir: reflected, exclude: hit.collider });
          break;
        }
        dir = reflected;
        origin = add(point, scale(n, 1e-4));
        exclude = hit.collider;
      }
      this.beams.push(path);
    }
  }
}

/** A body's bounds about its origin with its frame turned by `rot`: the box around its solid parts. */
function turnedBounds(def: BodyDef, rot: Quat): { min: Vec3; max: Vec3 } {
  const pts = def.parts.filter((p) => !p.visualOnly).flatMap((p) => {
    const q = quatFromEuler(p.rot);
    return boundPoints(p.shape).map((v) => rotate(rot, add(p.at, rotate(q, v))));
  });
  return {
    min: [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]))) as Vec3,
    max: [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i]))) as Vec3,
  };
}





