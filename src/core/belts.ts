//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Belts and chains: a band round two or more pulleys (or sprockets), each turning on a hinge.
//
// The band runs round its pulleys in order and back to the first, along the tangents between them and the arcs it
// lies in round each, and its path is worked out afresh every step from where the pulleys' axles are. Taut (its path
// as long as it is), it turns every pulley it runs round at one surface speed, so each turns at a rate inverse to its
// radius, and which way it wraps a pulley sets which way that pulley turns. Slack, it drives nothing: a jockey pulley
// pressed into it takes up the slack and the drive engages, lifted away it lets it go. Stretched to its length by
// pulleys on parts that move, it holds them, as a cable does. A belt slips once the pulley it drives needs more than its
// grip, and the travel slipped is lost; a chain never slips.
//
// The drive spreads as meshed gears' does: a taut belt joins its pulleys' hinges in pairs, and the joining spreads out
// from clicked and coupled joints (Sim.updateFollows).

import { add, cross, dot, length, normalize, scale, sub, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import type { BeltDef, JointDef, PulleyDef, SeatDef } from './types.ts';

/** How far short of its length a belt's path may be and the belt still drive (metres). */
const TAUT = 0.003;
/** A belt's thickness: its middle runs this far out from the rim of a pulley it lies on. */
export const BELT_THICK = 0.006;
/** The pitch of a chain's links (metres). A chain's middle runs on its sprockets' pitch circles. */
export const CHAIN_PITCH = 0.025;
/** The most pull a belt passes on before it slips (newtons), unless given. */
export const GRIP = 100;
/** Arcs are drawn with a point at least every this many radians. */
const ARC_STEP = Math.PI / 30;

type V2 = [number, number];

/** A plane through a point, its normal (the first pulley's axis) and two directions in it: (e1, e2, n) right-handed. */
interface Plane { o: Vec3; n: Vec3; e1: Vec3; e2: Vec3 }

function plane(o: Vec3, normal: Vec3): Plane {
  const n = normalize(normal);
  const e1 = normalize(cross(Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], n));
  return { o, n, e1, e2: cross(n, e1) };
}
const flat = (p: Plane, v: Vec3): V2 => { const d = sub(v, p.o); return [dot(d, p.e1), dot(d, p.e2)]; };
const lift = (p: Plane, v: V2, h: number): Vec3 => add(p.o, add(add(scale(p.e1, v[0]), scale(p.e2, v[1])), scale(p.n, h)));
const out3 = (p: Plane, v: V2): Vec3 => add(scale(p.e1, v[0]), scale(p.e2, v[1]));

/** A pulley for the path: its centre where the belt runs (world), the radius the belt's middle runs at, its wrap. */
interface Wheel { centre: Vec3; radius: number; wrap: 1 | -1 }

/** A straight run of the belt from one pulley to the next: where it leaves and meets them, its direction and length. */
interface Span { from: V2; to: V2; dir: V2; run: number }

/** The belt's path round its pulleys. */
interface Path {
  /** The pulleys it runs round, by index, in order: one it passes clear of, or that is not there, is left out. */
  on: number[];
  /** spans[x] runs from pulley on[x] to on[x + 1]. */
  spans: Span[];
  /** How far round each pulley it lies (radians), by the same order. */
  laps: number[];
  /** Spans that cross another: the side each passes on (+1 or -1, along the normal), else 0. */
  crossing: number[];
  length: number;
  /**
   * Each pulley's centre in the plane and how far along its normal, which way the belt goes round it (+1 anticlockwise
   * about the normal), and the radius its middle runs at.
   */
  c: V2[];
  h: number[];
  s: number[];
  r: number[];
}

/**
 * The belt's path round its pulleys (null where one is not there), given which way the loop runs (+1 anticlockwise
 * about the plane's normal). Each span is the line touching the two pulleys it runs between on the side the belt wraps
 * each: an outside tangent between two wrapped the same way, an inside (crossing) one between two wrapped opposite
 * ways. A pulley the belt would pass clear of (a jockey lifted off it) is left out, the clearest first, keeping two.
 */
function trace(wheels: (Wheel | null)[], sense: 1 | -1, p: Plane): Path {
  const c = wheels.map((w): V2 => (w ? flat(p, w.centre) : [0, 0]));
  const h = wheels.map((w) => (w ? dot(sub(w.centre, p.o), p.n) : 0));
  const s = wheels.map((w) => sense * (w?.wrap ?? 1));
  const r = wheels.map((w) => w?.radius ?? 0);
  // The centre of a pulley the belt wraps anticlockwise lies to the belt's left, at its radius: so a span leaves
  // pulley i at c_i - s_i r_i left and meets j at c_j - s_j r_j left, and the centres differ by run along it plus
  // (s_j r_j - s_i r_i) across it.
  const tangent = (i: number, j: number): Span => {
    const dx = c[j][0] - c[i][0], dy = c[j][1] - c[i][1];
    const k = s[j] * r[j] - s[i] * r[i];
    const run = Math.sqrt(Math.max(0, dx * dx + dy * dy - k * k));
    const a = trig.atan2(dy, dx) - trig.atan2(k, run);
    const dir: V2 = [trig.cos(a), trig.sin(a)], left: V2 = [-dir[1], dir[0]];
    return {
      from: [c[i][0] - s[i] * r[i] * left[0], c[i][1] - s[i] * r[i] * left[1]],
      to: [c[j][0] - s[j] * r[j] * left[0], c[j][1] - s[j] * r[j] * left[1]],
      dir, run,
    };
  };
  const on = wheels.flatMap((w, i) => (w ? [i] : []));
  while (on.length > 2) {
    // How far each pulley stands clear of the span its neighbours would make without it, on its own side.
    let clearest = -1, most = 0;
    on.forEach((j, x) => {
      const t = tangent(on[(x + on.length - 1) % on.length], on[(x + 1) % on.length]);
      const gap = s[j] * (-t.dir[1] * (c[j][0] - t.from[0]) + t.dir[0] * (c[j][1] - t.from[1])) - r[j];
      if (gap > most) { most = gap; clearest = x; }
    });
    if (clearest < 0) break;
    on.splice(clearest, 1);
  }
  const spans = on.map((i, x) => tangent(i, on[(x + 1) % on.length]));
  const laps = on.map((j, x) => {
    const come = spans[(x + on.length - 1) % on.length].to, go = spans[x].from;
    const a = trig.atan2(come[1] - c[j][1], come[0] - c[j][0]), b = trig.atan2(go[1] - c[j][1], go[0] - c[j][0]);
    const lap = (s[j] * (b - a)) % (2 * Math.PI);
    return lap < 0 ? lap + 2 * Math.PI : lap;
  });
  const crossing = spans.map(() => 0);
  for (let x = 0; x < spans.length; x++) {
    for (let y = x + 1; y < spans.length; y++) {
      if (!crosses(spans[x], spans[y])) continue;
      if (!crossing[x]) crossing[x] = crossing[y] === 1 ? -1 : 1;
      if (!crossing[y]) crossing[y] = -crossing[x];
    }
  }
  const length = spans.reduce((t, sp) => t + sp.run, 0) + on.reduce((t, j, x) => t + r[j] * laps[x], 0);
  return { on, spans, laps, crossing, length, c, h, s, r };
}

/** Two spans cross each other (strictly, not where one only touches the other). */
function crosses(a: Span, b: Span): boolean {
  const side = (p: V2, q: V2, v: V2) => (q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0]);
  const d1 = side(a.from, a.to, b.from), d2 = side(a.from, a.to, b.to);
  const d3 = side(b.from, b.to, a.from), d4 = side(b.from, b.to, a.to);
  return d1 * d2 < -1e-12 && d3 * d4 < -1e-12;
}

/** The radius a belt's middle runs at round a pulley: out from its rim by half a belt; a chain's on the pitch circle. */
const padded = (kind: BeltDef['kind'], radius: number) => radius + (kind === 'belt' ? BELT_THICK / 2 : 0);

/** A joint's anchor and axis (world coordinates at build time): a hinge's, or a seat's for the hinge it makes. */
export function anchorOf(room: { joints: JointDef[]; seats: SeatDef[] }, joint: string): { at: Vec3; axis: Vec3; kind: string } | null {
  const j = room.joints.find((x) => x.id === joint);
  if (j) return { at: j.at, axis: normalize(j.axis), kind: j.kind };
  const seat = room.seats.find((x) => `seat:${x.id}` === joint);
  return seat ? { at: seat.at, axis: normalize(seat.axis), kind: seat.attach === 'hinge' ? 'hinge' : seat.attach } : null;
}

/** Each pulley's centre where the room builds it, where the belt runs: on its hinge's axis, `offset` along it. */
function builtWheels(room: { joints: JointDef[]; seats: SeatDef[] }, kind: BeltDef['kind'], pulleys: PulleyDef[]): { wheels: Wheel[]; axes: Vec3[] } {
  const found = pulleys.map((p) => anchorOf(room, p.joint)!);
  return {
    wheels: pulleys.map((p, i) => ({ centre: add(found[i].at, scale(found[i].axis, p.offset)), radius: padded(kind, p.radius), wrap: p.wrap })),
    axes: found.map((f) => f.axis),
  };
}

/**
 * Which way a belt's loop runs, and its path's length, where the room builds it. The loop runs the way that has its
 * spans cross each other least (none, but for a crossed belt's), then that leaves out fewest pulleys: run the wrong
 * way, the pulleys wrapped one way would have it cross itself, or pass clear of them.
 */
export function settle(room: { joints: JointDef[]; seats: SeatDef[] }, kind: BeltDef['kind'], pulleys: PulleyDef[]): { sense: 1 | -1; length: number } {
  const { wheels, axes } = builtWheels(room, kind, pulleys);
  const p = plane(wheels[0].centre, axes[0]);
  const score = (path: Path) => path.crossing.filter((x) => x).length * 100 + (wheels.length - path.on.length);
  const a = trace(wheels, 1, p), b = trace(wheels, -1, p);
  return score(b) < score(a) ? { sense: -1, length: b.length } : { sense: 1, length: a.length };
}

/** What is wrong with a belt as a room builds it. */
export function beltProblems(room: { joints: JointDef[]; seats: SeatDef[] }, b: BeltDef): string[] {
  const problems: string[] = [];
  if (b.pulleys.length < 2) return [`${b.id} runs round fewer than two pulleys`];
  if (new Set(b.pulleys.map((p) => p.joint)).size < b.pulleys.length) problems.push(`${b.id} runs round one pulley twice`);
  if (b.pulleys.some((p) => !(p.radius > 0))) problems.push(`${b.id} has a pulley whose radius is not positive`);
  if (b.kind === 'belt' && !(b.grip > 0)) problems.push(`${b.id} has a grip that is not positive`);
  const { wheels, axes } = builtWheels(room, b.kind, b.pulleys);
  if (axes.some((a) => Math.abs(dot(a, axes[0])) < 0.995)) problems.push(`the pulleys of ${b.id} turn about axes that are not parallel`);
  else if (wheels.some((w) => Math.abs(dot(sub(w.centre, wheels[0].centre), axes[0])) > 0.01)) problems.push(`the pulleys of ${b.id} are not in one plane`);
  const overlap = wheels.some((w, i) => {
    const v = wheels[(i + 1) % wheels.length];
    const d = sub(v.centre, w.centre);
    return length(sub(d, scale(axes[0], dot(d, axes[0])))) < w.radius + v.radius - (b.kind === 'belt' ? BELT_THICK : 0);
  });
  if (overlap) problems.push(`two pulleys of ${b.id} overlap`);
  const path = trace(wheels, b.sense, plane(wheels[0].centre, axes[0]));
  if (b.length < path.length - 0.002) problems.push(`${b.id} is shorter than its path round its pulleys as built`);
  if (b.fork) {
    const fork = room.joints.find((j) => j.id === b.fork!.joint);
    if (!fork?.clicked || !(b.fork.stop >= 0 && b.fork.stop < (fork.stops?.length ?? 1))) problems.push(`${b.id}'s fork is not a clicked joint with that stop`);
  }
  return problems;
}

/** What a belt reads of a pulley's hinge now. */
export interface Hinge {
  /** Its anchor and axis, world coordinates. */
  at: Vec3;
  axis: Vec3;
  /** Its angle, radians counting whole turns, and how fast it is turning (radians a second). */
  position: number;
  speed: number;
  /** The engine body it is mounted on, or null for the room. */
  mount: string | null;
  /**
   * Its motor's stiffness and damping: driven, it gives stiffness N·m for each radian it is behind where it is driven,
   * less damping N·m for each radian a second it turns.
   */
  stiffness: number;
  damping: number;
}

/** A belt where it is now. */
interface Reading {
  hinges: (Hinge | null)[];
  wheels: (Wheel | null)[];
  plane: Plane;
  path: Path;
  /** Every pulley is there and the belt is as long as its path, near enough: it drives. */
  taut: boolean;
}

interface Entry {
  def: BeltDef;
  /** Each pulley's axis where the room built it, against the first's: +1 the same way, -1 the other. */
  flips: number[];
  /** As read at the start of this step. */
  now: Reading | null;
  /** How far the belt has run round its loop (metres). */
  travel: number;
  /** Each pulley's angle at the last step. */
  last: (number | undefined)[];
}

/** A belt stretched to its length: how far past it, and where and which way it pulls each pulley's axle in. */
export interface BeltPull { stretch: number; points: { body: string | null; at: Vec3; dir: Vec3 }[] }

/**
 * The arc a belt lies in round one pulley, from where it comes on: `steps` + 1 points, at the angles `from` + `turn` k /
 * `steps` round the pulley, each at `at` of that angle's cosine and sine. The view works out the sines with the
 * engine's own: they are only drawn, and a frame would ask for hundreds of the slower exact ones (exact-math.ts).
 */
export interface BeltArc { from: number; turn: number; steps: number; at: (cosine: number, sine: number) => Vec3 }

/** A belt as it runs now, for drawing. */
export interface BeltState {
  def: BeltDef;
  /** Each pulley it lies round, in order round the loop: the arc it lies in. */
  arcs: BeltArc[];
  /** For each span, from arc x to arc x + 1: the side it passes another span it crosses on (along `normal`), else 0. */
  crossing: number[];
  /** Out of the loop, square to each span, in the plane. */
  outward: Vec3[];
  normal: Vec3;
  /** Its path's length now, as `def.length` is measured: shorter, it is slack by the difference. */
  path: number;
  taut: boolean;
  /** How far it has run round its loop, metres. */
  travel: number;
}

/**
 * A room's belts and chains, reading their pulleys' hinges through `hinge` (null: not there, as a seat's without its
 * piece) and the stops their forks stand at through `stop`, stepped `dt` seconds at a time.
 */
export class Belts {
  private list: Entry[];
  private hinge: (joint: string) => Hinge | null;
  /** The stop a clicked joint stands nearest: a belt fork's. */
  private stop: (joint: string) => number;
  private dt: number;
  /** The grip (N·m at the rim) of each belt's drive from one pulley to another this step, by `driver>follower`. */
  private grips = new Map<string, number>();
  /** The pulleys a belt drove last step, and its grip on each. */
  private gripped = new Map<string, number>();

  constructor(room: { joints: JointDef[]; seats: SeatDef[]; belts: BeltDef[] }, hinge: (joint: string) => Hinge | null, dt: number, stop: (joint: string) => number = () => 0) {
    this.hinge = hinge;
    this.stop = stop;
    this.dt = dt;
    this.list = room.belts.map((def) => {
      const axes = def.pulleys.map((p): Vec3 => anchorOf(room, p.joint)?.axis ?? [0, 0, 1]);
      return { def, flips: axes.map((a) => (dot(a, axes[0]) < 0 ? -1 : 1)), now: null, travel: 0, last: def.pulleys.map(() => undefined) };
    });
  }

  /**
   * Read a belt's pulleys where they are now, and trace its path round them. Null if none is there, or its fork stands
   * at another stop.
   */
  private read(e: Entry): Reading | null {
    const { def } = e;
    if (def.fork && this.stop(def.fork.joint) !== def.fork.stop) return null;
    const hinges = def.pulleys.map((p) => this.hinge(p.joint));
    const first = hinges.findIndex((h) => h);
    if (first < 0) return null;
    const centre = (i: number) => add(hinges[i]!.at, scale(normalize(hinges[i]!.axis), def.pulleys[i].offset));
    const p = plane(centre(first), scale(hinges[first]!.axis, e.flips[first]));
    const wheels = hinges.map((h, i): Wheel | null => (h ? { centre: centre(i), radius: padded(def.kind, def.pulleys[i].radius), wrap: def.pulleys[i].wrap } : null));
    const path = trace(wheels, def.sense, p);
    return { hinges, wheels, plane: p, path, taut: hinges.every((h) => h) && path.length > def.length - TAUT };
  }

  /**
   * How far the belt runs for each radian a pulley turns about its hinge's axis: its radius, signed by which way the
   * belt wraps it and which way its axis points. Two pulleys on one taut belt turn at the inverse ratio of these.
   */
  private rate(e: Entry, r: Reading, i: number): number {
    const p = e.def.pulleys[i];
    return e.def.sense * p.wrap * Math.sign(dot(normalize(r.hinges[i]!.axis), r.plane.n)) * p.radius;
  }

  /**
   * Read every belt at the start of a step, and join the pulleys of each taut one as meshed gears are joined: an edge
   * each way between every two it runs round, at the inverse ratio of their rates. A belt (not a chain) drives a pulley
   * no harder than its grip at that pulley's rim (see `strengths`), and one that falls behind (or runs ahead of) where
   * it is driven by more than its motor would take to pull that hard at the speed it is going has the offset it is
   * driven at moved up to it: the travel slipped is lost, not wound up to be paid back later.
   */
  join(edges: Map<string, { to: string; ratio: number }[]>, offsets: Map<string, number>): void {
    this.grips.clear();
    for (const e of this.list) {
      const r = (e.now = this.read(e));
      if (!r?.taut) continue;
      const { pulleys } = e.def;
      for (const i of r.path.on) {
        for (const j of r.path.on) {
          const a = pulleys[i].joint, b = pulleys[j].joint;
          if (a === b) continue;
          const ratio = this.rate(e, r, i) / this.rate(e, r, j);
          (edges.get(a) ?? edges.set(a, []).get(a)!).push({ to: b, ratio });
          if (e.def.kind !== 'belt') continue;
          const most = e.def.grip * pulleys[j].radius, key = `${a}>${b}`;
          this.grips.set(key, most);
          // A motor driving a pulley at speed v trails where it is driven by (k dt + c) v / k, pulling nothing; a
          // pull of F takes it F / k further behind. Further behind than its grip's pull at the speed it or the belt
          // is going, it is slipping.
          const was = offsets.get(key), { position, speed, stiffness: k, damping: c } = r.hinges[j]!;
          if (was === undefined || !(k > 0)) continue;
          const lag = ((k * this.dt + c) * Math.max(Math.abs(speed), Math.abs(ratio * r.hinges[i]!.speed)) + most) / k;
          const exact = position - ratio * r.hinges[i]!.position;
          offsets.set(key, Math.max(exact - lag, Math.min(exact + lag, was)));
        }
      }
    }
  }

  /**
   * Once the drive has spread (`follows`, each driven joint and what drives it): each pulley a belt has begun or
   * stopped driving, and the most its motor may then give (N·m, its grip at the rim), or undefined, no longer driven
   * by a belt. A chain gives a pulley all its motor has.
   */
  strengths(follows: Map<string, { driver: string }>): [string, number | undefined][] {
    if (!this.list.length) return [];
    const now = new Map<string, number>();
    for (const [id, f] of follows) {
      const most = this.grips.get(`${f.driver}>${id}`);
      if (most !== undefined) now.set(id, most);
    }
    const changed: [string, number | undefined][] = [];
    for (const [id, most] of now) if (this.gripped.get(id) !== most) changed.push([id, most]);
    for (const id of this.gripped.keys()) if (!now.has(id)) changed.push([id, undefined]);
    this.gripped = now;
    return changed;
  }

  /**
   * The belts stretched to their length (or within a little of it) whose pulleys stand on parts that can move apart,
   * as read this step: each pulls its pulleys' axles in towards their neighbours, as a cable pulls the points it
   * passes over. The cable solve holds them to their length.
   */
  pulls(): BeltPull[] {
    const out: BeltPull[] = [];
    for (const e of this.list) {
      const r = e.now;
      if (!r || r.hinges.some((h) => !h)) continue;
      const { on, spans } = r.path;
      if (new Set(on.map((j) => r.hinges[j]!.mount)).size < 2) continue;
      const stretch = r.path.length - e.def.length;
      if (stretch < -0.05) continue;
      out.push({
        stretch,
        points: on.map((j, x) => {
          const into = spans[(x + on.length - 1) % on.length].dir, away = spans[x].dir;
          const h = r.hinges[j]!;
          return { body: h.mount, at: add(h.at, scale(normalize(h.axis), e.def.pulleys[j].offset)), dir: out3(r.plane, [into[0] - away[0], into[1] - away[1]]) };
        }),
      });
    }
    return out;
  }

  /**
   * After the step: run each belt that was taut on with the pulley driving it, the one the others follow (clicked,
   * coupled, geared or turned by a motor); where it slips, it slips on the pulleys it drives. A belt that drives
   * nothing, slack or not, stays where it is.
   */
  advance(follows: Map<string, { driver: string }>): void {
    if (!this.list.length) return;
    for (const e of this.list) {
      const r = e.now;
      const { pulleys } = e.def;
      const angles = pulleys.map((p) => this.hinge(p.joint)?.position);
      if (r?.taut) {
        const by = r.path.on.find((i) => r.path.on.some((j) => follows.get(pulleys[j].joint)?.driver === pulleys[i].joint));
        if (by !== undefined && angles[by] !== undefined && e.last[by] !== undefined) e.travel += this.rate(e, r, by) * (angles[by]! - e.last[by]!);
      }
      e.last = angles;
    }
  }

  /**
   * A belt as it runs now, for drawing. With only one of its pulleys there (the others on seats without their pieces),
   * it hangs off that one in a loop as long as itself, if it stands in an upright plane; else it is not drawn.
   */
  state(id: string): BeltState | null {
    const e = this.list.find((x) => x.def.id === id)!;
    const r = this.read(e);
    if (!r) return null;
    const { plane: p } = r;
    let { path } = r;
    let sense = e.def.sense;
    if (path.on.length < 2) {
      const w = r.wheels[path.on[0]]!;
      const drop = Math.min((e.def.length - Math.PI * w.radius) / 2, w.centre[1] - 0.03);
      const down: Vec3 = [p.n[0] * p.n[1], p.n[1] * p.n[1] - 1, p.n[2] * p.n[1]];
      if (length(down) * drop < 2 * w.radius) return null;
      path = trace([{ ...w, wrap: 1 }, { centre: add(w.centre, scale(normalize(down), drop)), radius: 0, wrap: 1 }], 1, p);
      sense = 1;
    }
    const { on, spans, laps, c, h, s, r: rad } = path;
    const arcs = on.map((j, x): BeltArc => {
      const come = spans[(x + on.length - 1) % on.length].to;
      return {
        from: trig.atan2(come[1] - c[j][1], come[0] - c[j][0]), turn: s[j] * laps[x], steps: Math.max(1, Math.ceil(laps[x] / ARC_STEP)),
        at: (cosine, sine) => lift(p, [c[j][0] + rad[j] * cosine, c[j][1] + rad[j] * sine], h[j]),
      };
    });
    return {
      def: e.def, arcs, crossing: path.crossing,
      outward: spans.map((sp) => out3(p, [sense * sp.dir[1], -sense * sp.dir[0]])),
      normal: p.n, path: path.length, taut: r.taut, travel: e.travel,
    };
  }
}
