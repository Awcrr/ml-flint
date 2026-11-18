//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hydraulics: fluid-filled cylinders joined by lines. A cylinder is a slide (its piston) with a bore. Cylinders
// joined by plain lines share one chamber of fluid, which does not compress: the pistons move only as the fluid lets
// them, and the pressure is shared, so each pushes with it times its area, on its piston and back on its barrel. A
// check valve passes fluid one way, a tap as far as a joint opens it, and a reservoir takes and gives fluid at no
// pressure. The pressures are solved with the cables before each engine step (see `rows`).

import { add, cross, dot, length, normalize, quatFromEuler, rotate, scale, sub, type Quat, type Vec3 } from './math.ts';
import type { JointDef, RoomDesc } from './types.ts';
import type { SolveBody, SolveRow, SolveTerm } from './sim.ts';

/** A slide that is a hydraulic cylinder: its parent (or the room) carries the barrel, its child the piston. */
export interface PistonDef {
  id: string;
  joint: string;
  /** The bore's radius, metres. */
  radius: number;
  /** The barrel's closed end and the piston's face, on the bore's axis, in world coordinates at build time. */
  foot: Vec3;
  face: Vec3;
}

/** A vessel of fluid at no pressure, with fluid to spare: a fixed glass body the builder makes. */
export interface ReservoirDef {
  id: string;
  body: string;
  /** The middle of its floor inside, in world coordinates; its inside radius and height, metres. */
  at: Vec3;
  radius: number;
  height: number;
  /** How full it starts, 0 to 1. */
  level: number;
}

/** A line between two ports (a cylinder or a reservoir), drawn as a pipe. */
export interface LineDef {
  id: string;
  from: string;
  to: string;
  /** Points the pipe is drawn through between its two ends, in the room. */
  path: Vec3[];
  /** A check valve: fluid passes only from `from` to `to`. */
  check: boolean;
  /** A tap: shut while this joint stands at `shut`, open at `open`, and part open between (see `share`). */
  valve?: { joint: string; shut: number; open: number };
  /** Pascals for each cubic metre a second through it; 0 for none. */
  resistance: number;
  /** Where its valve is drawn, if it has one. */
  at: Vec3;
}

export interface HydraulicsDef {
  pistons: PistonDef[];
  reservoirs: ReservoirDef[];
  lines: LineDef[];
}

export const noHydraulics = (): HydraulicsDef => ({ pistons: [], reservoirs: [], lines: [] });

/** What the hydraulics read of the running room. */
export interface FluidHost {
  jointPosition(id: string): number;
  /** A joint's axis in world coordinates now. */
  jointAxis(id: string): Vec3;
  /** The pose now of the engine body carrying a body, or the room's for null. */
  pose(id: string | null): { at: Vec3; rot: Quat };
  /** A world point where the room builds it, in the frame of the engine body carrying a body. */
  local(id: string | null, p: Vec3): Vec3;
  /** The world's gravity. */
  gravity: Vec3;
}

/** The cable solve's own helpers, which the hydraulics add their rows through. */
export interface SolveHelpers {
  solveBody(id: string | null): SolveBody | null;
  addTerm(terms: SolveTerm[], s: SolveBody | null, lin: Vec3, ang: Vec3): void;
  row(terms: SolveTerm[], o: Partial<SolveRow>): SolveRow;
}

/**
 * How freely fluid passes a line that does not slow it, as the speed of the circuit's largest piston per unit of
 * impulse across it: far more freely than any body answers, so it costs next to no pressure.
 */
const FREE_FLOW = 1e3;
/** How much of a chamber's error in volume (fluid it gained or lost in the engine's step) is made good in the next: all. */
const RESTORE = 1;
/** The fastest a chamber's error is made good, in metres a second of the circuit's largest piston. */
const RESTORE_SPEED = 0.5;
/** The hardest a circuit's largest piston is pushed (newtons), so a chamber jammed every way cannot fling it. */
const MAX_PUSH = 5e4;
/** Fluid too little to count when the lines' flows are squared with what the pistons did (cubic metres). */
const TRACE = 1e-12;
/** How near its slide's limit a piston stands at its stop: where the cable solve takes the stop in (see Sim.jointRows). */
const AT_STOP = 0.005;
/** The slowest a piston is taken to be moving off its stop, metres a second. */
const OFF_STOP = 1e-4;
/** The share of a tap's way from shut to open that is still shut, as for water's valves. */
const VALVE_SEAT = 0.03;
/**
 * How far a check valve's drawn ball goes each step towards open or shut, and the flow that lifts it, in metres a second
 * of the circuit's smallest piston.
 */
const LIFT_RATE = 0.3;
const LIFT_FLOW = 0.002;

interface Cylinder {
  def: PistonDef;
  /** The barrel's body and the piston's. */
  a: string | null;
  b: string;
  area: number;
  /** +1 if the piston moving along the slide's axis draws fluid in, -1 if it pushes it out. */
  sign: number;
  /** The fluid column's length where the room builds it. */
  length: number;
  /** The slide's limits, which the engine holds the piston between, give or take a hair. */
  lo: number;
  hi: number;
  /** The foot in the barrel's frame, the face in the piston's. */
  foot: Vec3;
  face: Vec3;
  circuit: number;
}

/**
 * A line the solve carries fluid through this step: its flow is a body of the solve with one way to move, at the speed
 * of its circuit's largest piston (`aref`, its area).
 */
interface Edge { line: number; body: SolveBody; from: number; to: number; aref: number }

export class Hydraulics {
  private readonly cyls: Cylinder[];
  /** Pistons first, then reservoirs: every port by id. */
  private readonly node = new Map<string, number>();
  /** Each node's circuit (ports joined by any lines), its largest and smallest piston area. */
  private readonly circuit: number[];
  private readonly aref: number[] = [];
  private readonly amin: number[] = [];
  /** The fluid each cylinder holds, as the solve has carried it (cubic metres). */
  private readonly content: number[];
  /** Each line's flow from the last solve (cubic metres a second), and how far its check valve's ball stands open. */
  private readonly flows: number[];
  private readonly lifts: number[];
  private edges: Edge[] = [];
  private chambers = new Map<number, number[]>();
  private volumes: number[] = [];
  /** The bodies of the solve the chambers pushed on this step, and each such cylinder's barrel and piston among them. */
  private pushed = new Set<SolveBody>();
  private ends = new Map<number, [SolveBody | null, SolveBody | null]>();
  private readonly desc: RoomDesc;
  private readonly host: FluidHost;

  constructor(desc: RoomDesc, host: FluidHost) {
    this.desc = desc;
    this.host = host;
    const h = desc.hydraulics;
    const joints = new Map<string, JointDef>(desc.joints.map((j) => [j.id, j]));
    h.pistons.forEach((p, i) => this.node.set(p.id, i));
    h.reservoirs.forEach((r, i) => this.node.set(r.id, h.pistons.length + i));
    // Circuits: everything joined by a line, open or shut.
    const n = h.pistons.length + h.reservoirs.length;
    const up = Array.from({ length: n }, (_, i) => i);
    const find = (i: number): number => (up[i] === i ? i : (up[i] = find(up[i])));
    for (const l of h.lines) up[find(this.node.get(l.from)!)] = find(this.node.get(l.to)!);
    const roots = [...new Set(up.map((_, i) => find(i)))];
    this.circuit = up.map((_, i) => roots.indexOf(find(i)));
    this.cyls = h.pistons.map((p, i) => {
      const j = joints.get(p.joint)!;
      const along = sub(p.face, p.foot);
      const [lo, hi] = j.limits ?? [-Infinity, Infinity];
      return {
        def: p, a: j.a, b: j.b, area: Math.PI * p.radius * p.radius,
        sign: dot(along, j.axis) >= 0 ? 1 : -1, length: length(along), lo, hi,
        foot: host.local(j.a, p.foot), face: host.local(j.b, p.face), circuit: this.circuit[i],
      };
    });
    for (let k = 0; k < roots.length; k++) {
      const areas = this.cyls.filter((c) => c.circuit === k).map((c) => c.area);
      this.aref[k] = areas.length ? Math.max(...areas) : 1;
      this.amin[k] = areas.length ? Math.min(...areas) : 1;
    }
    this.content = this.cyls.map((c) => c.area * c.length);
    this.flows = h.lines.map(() => 0);
    this.lifts = h.lines.map(() => 0);
  }

  /** The fluid in a cylinder now, cubic metres. */
  private volume(c: Cylinder): number {
    return c.area * (c.length + c.sign * this.host.jointPosition(c.def.joint));
  }

  /**
   * The fluid in a cylinder now, its piston taken where it stands within its slide's limits: the engine lets a piston
   * pressed onto a stop go a hair past it, which is the stop's give, not fluid gained or lost.
   */
  private held(c: Cylinder): number {
    return c.area * (c.length + c.sign * Math.max(c.lo, Math.min(c.hi, this.host.jointPosition(c.def.joint))));
  }

  /** Add fluid to a chamber's record, shared among its cylinders by area. */
  private credit(members: number[], fluid: number): void {
    let area = 0;
    for (const i of members) area += this.cyls[i].area;
    for (const i of members) this.content[i] += (fluid * this.cyls[i].area) / area;
  }

  /**
   * What share of its flow a line's tap passes, 0 to 1, as water's valves do: the square root of how far it stands from
   * shut to open, the first VALVE_SEAT of the way still shut. A line with no tap passes it all.
   */
  private share(k: number): number {
    const v = this.desc.hydraulics.lines[k].valve;
    if (!v) return 1;
    const x = (this.host.jointPosition(v.joint) - v.shut) / (v.open - v.shut);
    return Math.sqrt(Math.max(0, Math.min(1, (x - VALVE_SEAT) / (1 - VALVE_SEAT))));
  }

  /**
   * The hydraulics as rows of the cable solve. Ports joined by open lines that neither check nor slow the flow are one
   * chamber; a chamber with a reservoir in it stands at no pressure and needs nothing. Every other chamber is a row:
   * its pistons' change of volume, each weighted by its area along its slide (on the piston, and back on its barrel),
   * less what flows in, is held at nothing, and the row's impulse is the chamber's pressure. It is two-sided and
   * applied: the engine knows nothing of it. Each line between chambers is a body of the solve that moves along one
   * line only, its flow, and answers the difference of pressure across it: freely (FREE_FLOW), or as its resistance
   * lets it. A check valve is a row on that flow that only pushes, so the flow never runs backwards and the valve holds
   * whatever difference closes it. So valves in a loop (a jack's release beside its pump) solve like anything else.
   *
   * Why the cable solve and not a solve of its own: a piston answers the pressure through everything joined to it,
   * which that solve already takes in (the joints round its bodies, their stops, motors and friction, and the heft a
   * load resting on a piston gives it), and a cable and a cylinder pulling on one body share it. The rows are bounded
   * only far out (MAX_PUSH), so a chamber jammed every way cannot fling its pistons.
   *
   * Each cylinder keeps the fluid it should hold. What the engine's step does not keep of the solve's answer (a load
   * arriving by contact, a motor's give) shows up as fluid gained or lost. Fluid a line carried that the pistons at its
   * ends did not take up never passed, and goes back first (see `squareFlows`); whatever is left is made good in the
   * next step, so a held load neither creeps nor bobs. A piston is read where it stands within its slide's limits (see
   * `held`), so the give of a stop is not made good, which would drive the piston into the stop. The share of a push
   * that holds a piston up goes in through the step (see `solved`).
   */
  rows(o: SolveHelpers, dt: number): void {
    const h = this.desc.hydraulics;
    const P = this.cyls.length;
    this.squareFlows(dt);
    // A check valve's ball follows the flow that passed.
    h.lines.forEach((l, k) => {
      const lift = this.flows[k] > LIFT_FLOW * this.amin[this.circuit[this.node.get(l.from)!]] ? 1 : 0;
      this.lifts[k] += (lift - this.lifts[k]) * LIFT_RATE;
    });
    this.flows.fill(0);

    const up = Array.from({ length: P + h.reservoirs.length }, (_, i) => i);
    const find = (i: number): number => (up[i] === i ? i : (up[i] = find(up[i])));
    const open = h.lines.map((_, k) => this.share(k));
    h.lines.forEach((l, k) => {
      if (open[k] === 1 && !l.check && l.resistance === 0) up[find(this.node.get(l.from)!)] = find(this.node.get(l.to)!);
    });
    const ground = new Set(h.reservoirs.map((_, i) => find(P + i)));
    this.volumes = this.cyls.map((c) => this.held(c));
    this.chambers = new Map();
    this.cyls.forEach((c, i) => {
      const root = find(i);
      if (ground.has(root)) { this.content[i] = this.volumes[i]; return; }
      (this.chambers.get(root) ?? this.chambers.set(root, []).get(root)!).push(i);
    });

    this.edges = [];
    this.pushed.clear();
    this.ends.clear();
    h.lines.forEach((l, k) => {
      const from = find(this.node.get(l.from)!), to = find(this.node.get(l.to)!);
      if (open[k] === 0 || from === to || (ground.has(from) && ground.has(to))) return;
      const aref = this.aref[this.circuit[this.node.get(l.from)!]];
      const ease = (l.resistance > 0 ? 1 / (l.resistance * aref * aref * dt) : FREE_FLOW) * open[k];
      const body = flowBody(ease);
      this.edges.push({ line: k, body, from, to, aref });
      if (l.check) {
        const terms: SolveTerm[] = [];
        o.addTerm(terms, body, [1, 0, 0], [0, 0, 0]);
        o.row(terms, { lo: 0 });
      }
    });

    for (const [root, members] of this.chambers) {
      const k = this.cyls[members[0]].circuit;
      const aref = this.aref[k];
      const terms: SolveTerm[] = [];
      let error = 0;
      for (const i of members) {
        error += this.volumes[i] - this.content[i];
        const c = this.cyls[i];
        const d = scale(this.host.jointAxis(c.def.joint), (c.sign * c.area) / aref);
        const at = this.point(c.b, c.face);
        const sb = o.solveBody(c.b), sa = o.solveBody(c.a);
        this.ends.set(i, [sa, sb]);
        if (sb) { o.addTerm(terms, sb, d, cross(sub(at, sb.com), d)); this.pushed.add(sb); }
        if (sa) { o.addTerm(terms, sa, scale(d, -1), cross(sub(at, sa.com), scale(d, -1))); this.pushed.add(sa); }
      }
      for (const e of this.edges) {
        if (e.from === root) o.addTerm(terms, e.body, [1, 0, 0], [0, 0, 0]);
        if (e.to === root) o.addTerm(terms, e.body, [-1, 0, 0], [0, 0, 0]);
      }
      const restore = Math.max(-RESTORE_SPEED, Math.min(RESTORE_SPEED, (RESTORE * error) / (aref * dt)));
      const max = MAX_PUSH * dt;
      o.row(terms, { rhs: restore, lo: -max, hi: max });
    }
  }

  /**
   * Square the last step's flows with what the pistons did in the engine's step. The solve moves fluid through a line
   * on the understanding that the pistons at its ends move as it expects. Where the engine's step did not carry that
   * out (a load met by contact, or a stop, that the solve did not see; a plunger held back), a chamber ends the step
   * holding more fluid than its pistons made room for, or less than they gave up. That fluid never passed: what came in
   * goes back where it came from, and what went out comes back, as far as each line carried it, and so on along the
   * lines before. A chamber short of room passes the shortfall back towards the plunger that drove it, which the next
   * step pushes back out, and one with room to spare passes it on towards the piston that ran ahead, which the next
   * step draws back; a reservoir takes or gives any. Made good where it was found instead, the fluid would be forced
   * into a ram as hard as MAX_PUSH, whatever the plunger behind it could push, or drawn from the reservoir to fill
   * room that a piston never really made.
   */
  private squareFlows(dt: number): void {
    const error = new Map<number, number>();
    for (const [root, members] of this.chambers) {
      let e = 0;
      for (const i of members) e += this.held(this.cyls[i]) - this.content[i];
      error.set(root, e);
    }
    const before = new Map(error);
    const moved = this.edges.map((e) => this.flows[e.line] * dt);
    for (let pass = 0; pass <= this.edges.length; pass++) {
      let changed = false;
      for (const [root, e] of error) {
        if (Math.abs(e) < TRACE) continue;
        // Short of room (e < 0): the lines that brought fluid in. Room to spare: the lines that took it out.
        const lines: number[] = [];
        let total = 0;
        this.edges.forEach((x, n) => {
          const src = moved[n] > 0 ? x.from : x.to, dst = moved[n] > 0 ? x.to : x.from;
          if (Math.abs(moved[n]) > 0 && (e < 0 ? dst : src) === root) { lines.push(n); total += Math.abs(moved[n]); }
        });
        if (total < TRACE) continue;
        const share = Math.min(1, Math.abs(e) / total);
        for (const n of lines) {
          const back = Math.abs(moved[n]) * share;
          const x = this.edges[n];
          const far = (moved[n] > 0) === (e < 0) ? x.from : x.to;
          moved[n] -= Math.sign(moved[n]) * back;
          error.set(root, error.get(root)! + (e < 0 ? back : -back));
          if (error.has(far)) error.set(far, error.get(far)! + (e < 0 ? -back : back));
        }
        changed = true;
      }
      if (!changed) break;
    }
    for (const [root, members] of this.chambers) this.credit(members, before.get(root)! - error.get(root)!);
    this.edges.forEach((x, n) => { this.flows[x.line] = moved[n] / dt; });
  }

  /**
   * After the solve: each line's flow, and the fluid each chamber now holds, which flowed in or out through its
   * lines and nowhere else. A chamber's fluid is shared among its cylinders by area.
   */
  solved(dt: number): void {
    for (const e of this.edges) this.flows[e.line] = e.body.v[0] * e.aref;
    for (const [root, members] of this.chambers) {
      let fluid = 0, volume = 0, area = 0;
      for (const i of members) { fluid += this.content[i]; volume += this.volumes[i]; area += this.cyls[i].area; }
      for (const e of this.edges) {
        if (e.to === root) fluid += this.flows[e.line] * dt;
        if (e.from === root) fluid -= this.flows[e.line] * dt;
      }
      for (const i of members) this.content[i] = this.volumes[i] + ((fluid - volume) * this.cyls[i].area) / area;
    }
    // The share of a push upwards that holds the piston up, with whatever it carries, goes in through the step, as
    // gravity does: put in at the step's start, it would lift the piston a little within every step, and kick one
    // that a stop holds part of off it. Only what speeds the piston up goes in at once. Holding takes as much as
    // gravity would take off it over the step, speeding up as much as it gains, so the solve's own speeds say how
    // much of the push is which.
    const g = length(this.host.gravity), up = scale(this.host.gravity, -1 / g);
    for (const s of this.pushed) {
      if (dot(s.p, up) <= 0) continue;
      const gained = dot(sub(s.v, s.v0), up) - g * dt;
      s.spread = gained <= 0 ? 1 : (g * dt) / (g * dt + gained);
    }
    // A piston at a stop of its slide, held there or arriving at it, answers the push as the stop lets it, which the
    // solve takes in already (the stop's own row). Read as its heft too, the stop would count twice: a ram that reaches
    // the top of its travel within a step and stops there, or is shaken on that stop by its load, would be taken as ever
    // heavier, and the pushes sized for that would at last fling it and its load. A push that should move it off the
    // stop still says how heavy it is.
    for (const [i, [sa, sb]] of this.ends) {
      const c = this.cyls[i];
      const at = this.host.jointPosition(c.def.joint);
      const axis = this.host.jointAxis(c.def.joint);
      const off = dot(sub(sb?.v ?? [0, 0, 0], sa?.v ?? [0, 0, 0]), axis);
      if ((c.hi - at < AT_STOP && off > -OFF_STOP) || (at - c.lo < AT_STOP && off < OFF_STOP)) {
        if (sa) sa.unread = true;
        if (sb) sb.unread = true;
      }
    }
  }

  /** A point fixed on a body (in its engine body's frame), in the world now. */
  private point(id: string | null, local: Vec3): Vec3 {
    const { at, rot } = this.host.pose(id);
    return add(at, rotate(rot, local));
  }

  // --- for drawing ---------------------------------------------------------------------------------

  /** A cylinder's fluid now: from the barrel's foot to the piston's face, world coordinates. */
  column(piston: string): [Vec3, Vec3] {
    const c = this.cyls[this.node.get(piston)!];
    const foot = this.point(c.a, c.foot);
    const dir = normalize(scale(this.host.jointAxis(c.def.joint), c.sign));
    return [foot, add(foot, scale(dir, Math.max(0, this.volume(c) / c.area)))];
  }

  /**
   * How deep the fluid stands in a reservoir now, metres: as it started, less what the cylinders of its circuit have
   * drawn from it (the fluid in the circuit is all there ever is).
   */
  level(reservoir: string): number {
    const r = this.desc.hydraulics.reservoirs.find((x) => x.id === reservoir)!;
    const k = this.circuit[this.node.get(reservoir)!];
    let drawn = 0;
    for (const c of this.cyls) if (c.circuit === k) drawn += this.volume(c) - c.area * c.length;
    return Math.max(0, Math.min(r.height, r.level * r.height - drawn / (Math.PI * r.radius * r.radius)));
  }

  /** Where a port's line joins it now: a cylinder's foot, or a reservoir's floor. */
  port(id: string): Vec3 {
    const i = this.node.get(id)!;
    if (i < this.cyls.length) return this.point(this.cyls[i].a, this.cyls[i].foot);
    return add(this.desc.hydraulics.reservoirs[i - this.cyls.length].at, [0, 0.03, 0]);
  }

  /** How far a line's check valve stands open, 0 shut to 1 open. */
  lift(line: string): number {
    return this.lifts[this.desc.hydraulics.lines.findIndex((l) => l.id === line)];
  }

  /** A line's flow from `from` to `to` in the last step, cubic metres a second. */
  flow(line: string): number {
    return this.flows[this.desc.hydraulics.lines.findIndex((l) => l.id === line)];
  }
}

/**
 * A line's flow as a body of the solve: it moves only along x, answering each unit of impulse with `ease` of speed,
 * and has nothing in the engine, so the solve never applies to it (it applies only to the bodies of the engine).
 */
function flowBody(ease: number): SolveBody {
  const zero: Vec3 = [0, 0, 0];
  return {
    b: null, im0: ease, im: ease, ii: [0, 0, 0, 0, 0, 0], rl: 1, com: zero, v0: zero, w0: zero, v: zero, w: zero,
    p: zero, q: zero, vb: zero, wb: zero,
  } as unknown as SolveBody;
}

/**
 * What is wrong with a room's hydraulics: a bore off its slide's axis or its piston, a piston without limits or that can
 * reach past its foot, a piston joined to nothing or worked through a loop of joints from a clicked lever, a line to
 * itself, a valve that is not on a hinge or slide or opens where it shuts, a circuit with two reservoirs, a reservoir
 * its cylinders could empty or overfill.
 */
export function checkHydraulics(desc: RoomDesc): string[] {
  const h = desc.hydraulics;
  const problems: string[] = [];
  const joints = new Map(desc.joints.map((j) => [j.id, j]));
  const range = (j: JointDef): [number, number] | null => j.limits ?? (j.stops ? [Math.min(...j.stops), Math.max(...j.stops)] : null);
  for (const p of h.pistons) {
    const j = joints.get(p.joint)!;
    const along = sub(p.face, p.foot);
    const axis = normalize(j.axis);
    if (length(sub(along, scale(axis, dot(along, axis)))) > 0.005) problems.push(`${p.id}'s bore does not run along its slide`);
    // The piston body, or one of its parts, stands on the bore's axis.
    const piston = desc.bodies.find((b) => b.id === j.b)!;
    const across = (q: Vec3) => { const off = sub(q, p.foot); return length(sub(off, scale(axis, dot(off, axis)))); };
    const turn = quatFromEuler(piston.rot);
    const centres = [piston.at, ...piston.parts.map((part) => add(piston.at, rotate(turn, part.at)))];
    if (centres.every((q) => across(q) > p.radius)) problems.push(`${p.id}'s piston stands off its bore`);
    const lim = range(j);
    const sign = dot(along, axis) >= 0 ? 1 : -1;
    if (!lim) problems.push(`${p.id}'s slide has no limits, so its piston can leave its barrel`);
    else if (length(along) + sign * (sign > 0 ? lim[0] : lim[1]) < 0) problems.push(`${p.id}'s piston can reach past its foot`);
    if (!h.lines.some((l) => l.from === p.id || l.to === p.id)) problems.push(`${p.id} is joined to nothing`);
    if (workedThroughLoop(desc, j)) problems.push(`${p.id}'s piston is worked through a loop of joints with a clicked one in it (a lever and a link), which the solve does not hold steady: click its own slide, from a handle on a lever that follows it by r.couple, or press it by contact`);
  }
  for (const l of h.lines) {
    if (l.from === l.to) problems.push(`${l.id} joins ${l.from} to itself`);
    const j = l.valve && joints.get(l.valve.joint);
    if (j && j.kind !== 'hinge' && j.kind !== 'slide') problems.push(`${l.id} has a valve on something that is not a hinge or a slide`);
    if (l.valve && l.valve.open === l.valve.shut) problems.push(`${l.id} has a valve that opens where it shuts`);
  }
  // A reservoir's circuit: every port joined to it by lines, open or shut.
  for (const r of h.reservoirs) {
    const seen = new Set([r.id]);
    const queue = [r.id];
    while (queue.length) {
      const at = queue.pop()!;
      for (const l of h.lines) {
        const other = l.from === at ? l.to : l.to === at ? l.from : null;
        if (other && !seen.has(other)) { seen.add(other); queue.push(other); }
      }
    }
    if (h.reservoirs.some((x) => x !== r && seen.has(x.id))) problems.push(`${r.id} shares a circuit with another reservoir`);
    let most = 0, least = 0;
    for (const p of h.pistons) {
      if (!seen.has(p.id)) continue;
      const j = joints.get(p.joint)!;
      const lim = range(j);
      if (!lim) continue;
      const area = Math.PI * p.radius * p.radius;
      const sign = dot(sub(p.face, p.foot), j.axis) >= 0 ? 1 : -1;
      most += area * Math.max(sign * lim[0], sign * lim[1]);
      least += area * Math.min(sign * lim[0], sign * lim[1]);
    }
    const tank = Math.PI * r.radius * r.radius;
    if (r.level * r.height * tank < most - 1e-9) problems.push(`${r.id} holds too little for its cylinders to draw`);
    if ((1 - r.level) * r.height * tank < -least - 1e-9) problems.push(`${r.id} has too little room for what its cylinders can return`);
  }
  return problems;
}

/**
 * A piston's slide closes a loop of joints (hinges, slides, welds; fixed bodies count as the room) that has a clicked
 * joint in it: a pump's plunger worked from a clicked lever through a link. The engine passes the pressure round
 * such a loop to the lever's motor more slowly than the solve allows for, and the plunger chatters, which check
 * valves then turn into pumping. A loop of passive joints (a ram that lifts a hinged arm) holds steady, and so does a
 * lever that follows a clicked plunger by a coupling, which is no joint.
 */
function workedThroughLoop(desc: RoomDesc, slide: JointDef): boolean {
  const fixed = new Set(desc.bodies.filter((b) => b.fixed).map((b) => b.id));
  const node = (id: string | null) => (id === null || fixed.has(id) ? 'room' : id);
  const others = desc.joints.filter((j) => j !== slide && (j.kind === 'hinge' || j.kind === 'slide' || j.kind === 'weld'));
  // Everything joined to a body, out to the room but not on through it, and whether a clicked joint is among them.
  const reach = (from: string) => {
    const seen = new Set([from]);
    const queue = from === 'room' ? [] : [from];
    let clicked = false;
    while (queue.length) {
      const at = queue.pop()!;
      for (const j of others) {
        const ends = [node(j.a), node(j.b)];
        if (!ends.includes(at)) continue;
        clicked ||= j.clicked;
        for (const e of ends) if (!seen.has(e)) { seen.add(e); if (e !== 'room') queue.push(e); }
      }
    }
    return { seen, clicked };
  };
  const b = reach(node(slide.b)), a = reach(node(slide.a));
  const loop = b.seen.has(node(slide.a)) || (b.seen.has('room') && a.seen.has('room'));
  return loop && (a.clicked || b.clicked);
}
