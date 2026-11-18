//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The room's own solution, for a person who asks for help (`&hints`) and for anyone watching (?watch). It is played
// once, out of sight, on a room of its own, as the tests play it but from the room at rest, keeping each action at the
// step it came, what it acted on and where the room stood just before it. A hint finds where the person's room stands
// among those and lights what comes next, or what to put right first. Watching plays those actions again at their
// steps, seen from above the room, each part lit as it is about to be worked.

import * as THREE from 'three';
import { apply, fingerprint, replay, strokeEye } from '../core/replay.ts';
import { DT, Sim, moveOnly, type Reaching, type SimCall } from '../core/sim.ts';
import { shapeSymmetry, turnedOff } from '../core/orient.ts';
import type { BodyDef, PartDef, RoomDesc, SimView, SolutionStep } from '../core/types.ts';
import { add, dot, normalize, quatConj, quatFromEuler, quatMul, rotate, sub, type Quat, type Vec3 } from '../core/math.ts';
import { buildView, type Lit, type View } from '../view/scene.ts';

/**
 * A pause before each step of the solution (seconds), so each part is seen lit before it is worked and each piece
 * carried to where it goes; and a moment to look at the room at rest before the first.
 */
const PACE = 0.75, FIRST = 1;
/**
 * A body within this of where the solution has it is where it has it (metres): a ball rolls to rest a little apart.
 * One the person cannot take further off than FAR has gone another way. A room can give a body less (its `astray`).
 */
const NEAR = 0.15, FAR = 0.5;
/**
 * A piece in a seat is where the solution has it only in the same seat, or one that sets it within this of there
 * (metres), and likewise one the solution has in a seat and this one not, or the other way: in a frame of places 10 cm
 * apart (Three views) or a tray of cups 11 cm apart (Doll's eye), a piece a place off is elsewhere, though within NEAR.
 */
const SEATED_NEAR = 0.02;
/** A body that moves turned further than this from how the solution has it is turned elsewhere (radians). */
const TURNED = 0.17;
/** A piece lying turned less than this from how the solution has it is not turned at all (radians): the engine's rounding. */
const SAME_TURN = 0.01;
/**
 * A tank holding further than WATER_NEAR litres from what the solution has in it, or WATER_SHARE of the more if that
 * is more, holds other water, which no click or carry puts back; and each litre out counts as far out as a body moved
 * OFF_PER_LITRE (metres), so that of two points in the solution the one whose water stands nearer is chosen.
 */
const WATER_NEAR = 0.5, WATER_SHARE = 0.05, OFF_PER_LITRE = 0.05;
/**
 * A part this many stops from where the solution has it counts as far out as a body moved this far (metres) for each:
 * of two points in the solution as near, the one a click away is chosen over the one four clicks away.
 */
const OFF_PER_STOP = 0.1;
/** A piece carried turned further than this from its lit copy, as its shape shows, is to be turned before it is put. */
const UNTURNED = (20 * Math.PI) / 180;
/** More things to put right than this, and a hint says to put the room back. */
const LOST = 3;
/**
 * The room as the solution leaves it counts as nearer than the last point before it only by this much (metres out) or
 * more: a solution's last clicks that move nothing (Gin pole's winch, stalled at its stop) leave points the end matches
 * but for the engine's rounding.
 */
const END_NEARER = 0.005;
/**
 * Given the point the last hint was found at, a point at or after it counts as the nearest if it is as near as the
 * nearest within this (metres out): two points the solution stood alike at, but for a crate settled a few millimetres
 * otherwise (see nearestPoint).
 */
const LATER_NEAR = 0.05;
/**
 * In a room with a body, standing further than this from where the solution walked it last (metres, level) is standing
 * elsewhere: what it stands on, or in the way of, may matter.
 */
const STAND_NEAR = 0.3;
/** Watching, how long before an action what it acts on is lit, and how long after (steps). */
const LEAD = 45, AFTER = 40;
/**
 * Watching, a run of clicks on one part the same way plays as quickly as each click takes this many steps (a quarter of
 * a second), and the whole run at most this many (two seconds), however many clicks it has.
 */
const REPEAT = 15, RUN_MOST = 120;
/** The overview looks down this far (radians), and leaves this share of the view round what it frames. */
const DOWN = 0.8, MARGIN = 0.92;

/**
 * Where the room stands: each clicked joint's stop, each piece a person can take carried (turned as it is carried) or
 * where it lies, how it is turned and the seat it is in, and where every other body that moves has gone (a block slid
 * down a table, a trolley run up its rails), but for the bodies the stops alone put in place (see placedByStops).
 */
export interface Standing {
  stops: Record<string, number>;
  /**
   * Each piece: carried, or where it is; and `hidden` while it lies wholly under murky water (see Sim.hiddenInWater).
   * `joined`: seated on a tool, and part of it (see Sim.joinedTo): the outermost tool it is part of and where it sits on
   * it, in that tool's frame. Such a piece is where it should be if it sits where it should on that tool, wherever the
   * tool is, in the hand or set down: the tool is judged on its own. A piece in a seat that lets it turn freely about a
   * line (a wheel on an axle, a plain seat's `spin`) has that line, `spin` (world coordinates): how far round it it has
   * turned does not matter.
   */
  pieces: Record<string, { carried: boolean; joined?: { tool: string; at: Vec3 }; at: Vec3; rot: Quat; seat?: string; spin?: Vec3; hidden?: true }>;
  /**
   * How a body that is one ball or roller is turned does not matter: it is left out. Nor does how far a body round
   * about its own up axis, on no joint, has turned about that axis (see roundAboutUp): only where the axis points, `up`.
   */
  loose: Record<string, { at: Vec3; rot?: Quat; up?: Vec3 }>;
  /** In a room with a body, where its feet are. */
  body?: Vec3;
  /**
   * In a room with a body, what it stands on, if that moves (a cart, a lift, a turntable), and where its feet are on it,
   * in that body's frame: riding it, it stands where it stood on it, however far it has been carried.
   */
  on?: { body: string; at: Vec3 };
  /**
   * In a room with fire, the bodies, fuses and ropes that have caught (see fire.ts), which only the reset puts back,
   * and whether the fire is still on its way: sparks in flight, a fuse or rope burning, a part heating in a flame (see
   * Fire.busy), but not a part burning steadily with nothing left to light.
   */
  caught?: string[];
  burning?: boolean;
  /**
   * In a room with water, the litres in each tank (see water.ts), and whether any is still running: no click or carry
   * puts water back where it was, so a tank holding other than the solution has, the water at rest, is a thing only the
   * reset puts right (see differences).
   */
  water?: Record<string, number>;
  flowing?: boolean;
  /**
   * Each body (a piece or another that moves) inside a zone the goal wants it in (see RoomDesc.goalZones), and the
   * zone: in it here and in the solution, it is where the solution has it, wherever in the zone.
   */
  zones?: Record<string, string>;
  /** Whether anything in the room still moves (see Sim.atRest): a hint never says to start again while it does. */
  moving?: boolean;
  /**
   * Where each seat on a body that moves stands, as a piece in it would: a copy of a piece to go in it is shown there,
   * as the seat stands here, not as it stood in the solution (see following).
   */
  seatsAt?: Record<string, { at: Vec3; rot: Quat }>;
  /**
   * In the solution, where it walked the body last before this point, if it has: from there to its next walk, where the
   * body stands is part of where the room stands (it may weigh on something, or stand in a beam's way). Before its first
   * walk, it does not matter.
   */
  stand?: Vec3 | null;
  /**
   * In a room with a reach of its own, as a person's room stands now (standingOf with `heading`, as a hint reads it):
   * whether the robot reaches what an action acts on from where it stands (see Sim.inReach). Absent from the solution's
   * own standings, and in every other room.
   */
  reaches?: (to: Reaching) => boolean;
}

/** An action of the solution: when it came, what the room said, where every body was after it, what it acted on. */
export interface Played {
  step: number;
  call: SimCall;
  ok?: boolean;
  reason?: string;
  print: string;
  lit: Lit | null;
  /**
   * For a stroke of a tool, where the solution stood to make it: on the floor, or in a room with a body where the robot
   * stood, on a deck or a crate. A hint lights it as a ring round the feet there, as watching the solution does (see
   * watchedLit).
   */
  stand?: Vec3;
  /** For a stroke of a tool, the point the solution aimed it at, where the crosshair goes: a hint lights it as a mark. */
  aim?: Vec3;
  /** For a stroke of a tool, the body its line meets first, if any, lit or not (see lit). */
  reaches?: string;
  /** Where the room stood just before it. */
  before: Standing;
}

export interface Solution {
  /** The step the room had come to rest at, a moment before the first action. */
  start: number;
  played: Played[];
  /** Where the room stood once every action was done. */
  after: Standing;
  /** The step the goal was met at, or null; and why not, if not. */
  solved: number | null;
  problem: string;
  /** Whether it was played with a pause before each step. */
  paced: boolean;
  /** Where every body was at the start: what watching it frames. */
  bounds: { min: Vec3; max: Vec3 };
  /**
   * Each clicked part that carried the robot in the solution and that the room will not let go all the way back from
   * where the solution leaves it (a catch behind a cart): the stop it is held at, a click at a time back toward where it
   * started, and which way the solution took it (1 toward higher stops).
   */
  heldBack: Record<string, { stop: number; way: 1 | -1 }>;
  /**
   * The pieces that are alike, each group of two or more: one stands for another wherever the solution has it (see
   * alikePieces). A hint matches them to the solution's by where each stands (see assignAlike).
   */
  alike: string[][];
}

/**
 * Each piece seated on a tool (see Sim.joinedTo): the outermost tool it is part of, one seated on no other, and where it
 * sits in that tool's frame. Empty in a room without a seat on a tool.
 */
function joinedOf({ sim }: { sim: Sim }): Map<string, { tool: string; at: Vec3 }> {
  const found = new Map<string, { tool: string; at: Vec3 }>();
  const tools = sim.desc.bodies.filter((b) => b.tool).map((b) => b.id);
  const seatedOnOne = new Set(tools.flatMap((tool) => sim.joinedTo({ tool }).map((piece) => piece.id)));
  for (const tool of tools) {
    if (seatedOnOne.has(tool)) continue;
    for (const piece of sim.joinedTo({ tool })) found.set(piece.id, { tool, at: piece.at });
  }
  return found;
}

/**
 * Where the room stands now: each part at the stop it stands nearest, or with `heading` the one it is on its way to,
 * as a person's clicks have sent it, and then, in a room with a reach of its own, what the robot reaches (`reaches`).
 */
export function standingOf(sim: Sim, heading = false): Standing {
  const stops: Standing['stops'] = {};
  for (const h of sim.desc.handles) stops[h.joint] ??= sim.stop(h.joint, heading);
  const pieces: Standing['pieces'] = {}, loose: Standing['loose'] = {};
  const placed = placedByStops({ desc: sim.desc });
  const jointed = new Set(sim.desc.joints.flatMap((joint) => [joint.a, joint.b]));
  const seated = seatsHolding({ sim });
  const joined = joinedOf({ sim });
  for (const b of sim.desc.bodies) {
    if (b.carry) {
      const carried = sim.held() === b.id;
      pieces[b.id] = {
        carried, at: sim.position(b.id), rot: carried ? sim.carriedRotation() : sim.rotation(b.id),
        ...(sim.hiddenInWater({ body: b.id }) ? { hidden: true as const } : {}), ...seated.get(b.id),
      };
      if (joined.has(b.id)) pieces[b.id].joined = joined.get(b.id);
    }
    else if (!b.fixed && !placed.has(b.id)) {
      const at = sim.position(b.id), rot = sim.rotation(b.id);
      const round = b.parts.length === 1 && (b.parts[0].shape.kind === 'ball' || b.parts[0].shape.kind === 'cylinder');
      loose[b.id] = round ? { at } : !jointed.has(b.id) && roundAboutUp({ body: b }) ? { at, up: rotate(rot, [0, 1, 0]) } : { at, rot };
    }
  }
  const fire = sim.fire;
  // Still on its way: something heating that is yet to catch, a fuse or rope burning, sparks in flight. A fire burning
  // steadily with nothing left to reach (a beacon lit for good) is not.
  const burning = fire ? { caught: fire.caughtIds(), burning: fire.busy() } : {};
  const inGoal = (sim.desc.goalZones ?? []).filter(({ zone, body }) => sim.held() !== body && sim.inZone(body, zone));
  const zones = inGoal.length ? { zones: Object.fromEntries(inGoal.map(({ zone, body }) => [body, zone])) } : {};
  const tanks = sim.desc.water?.tanks ?? [];
  const water = tanks.length ? { water: Object.fromEntries(tanks.map((tank) => [tank.id, sim.litres(tank.id)])), flowing: !sim.water!.still() } : {};
  const seatsAt = seatsOnMovingBodies({ sim });
  const reaching = heading && sim.desc.reach ? { reaches: (to: Reaching) => sim.inReach(to) } : {};
  return {
    stops, pieces, loose, ...(sim.body ? { body: sim.body.feet(), ...ridden({ sim }) } : {}), ...burning, ...water, ...zones,
    ...(seatsAt ? { seatsAt } : {}), ...(sim.atRest() ? {} : { moving: true }), ...reaching,
  };
}

/** Where each seat on a body that moves stands now (see Standing.seatsAt): turned and carried as its body has been. */
function seatsOnMovingBodies({ sim }: { sim: Sim }): Standing['seatsAt'] {
  const poses: NonNullable<Standing['seatsAt']> = {};
  for (const seat of sim.desc.seats) {
    const body = seat.body === null ? undefined : sim.desc.bodies.find((b) => b.id === seat.body);
    if (!body || body.fixed) continue;
    const turned = quatMul(sim.rotation(body.id), quatConj(quatFromEuler(body.rot)));
    poses[seat.id] = { at: add(sim.position(body.id), rotate(turned, sub(seat.at, body.at))), rot: quatMul(turned, quatFromEuler(seat.rot)) };
  }
  return Object.keys(poses).length ? poses : undefined;
}

/**
 * The seat each piece in one is in, and the line it lets the piece turn freely about, if it does: a hinge seat's axis
 * (a wheel on an axle), a plain seat's `spin` (a round hole), each turned as the seat's body has turned since built.
 */
function seatsHolding({ sim }: { sim: Sim }): Map<string, { seat: string; spin?: Vec3 }> {
  const held = new Map<string, { seat: string; spin?: Vec3 }>();
  for (const seat of sim.desc.seats) {
    const piece = sim.seated(seat.id);
    if (!piece) continue;
    const free = seat.attach === 'hinge' ? seat.axis : typeof seat.orient === 'object' && 'shape' in seat.orient ? seat.orient.spin : undefined;
    const body = seat.body === null ? undefined : sim.desc.bodies.find((b) => b.id === seat.body);
    const turned = body ? quatMul(sim.rotation(body.id), quatConj(quatFromEuler(body.rot))) : undefined;
    held.set(piece, { seat: seat.id, ...(free ? { spin: normalize(turned ? rotate(turned, free) : free) } : {}) });
  }
  return held;
}

/** What the robot stands on, if it is a body that moves, and its feet in that body's frame (see Standing.on). */
function ridden({ sim }: { sim: Sim }): { on?: Standing['on'] } {
  const under = sim.standing()?.on;
  if (!under || sim.desc.bodies.find((b) => b.id === under)?.fixed !== false) return {};
  return { on: { body: under, at: rotate(quatConj(sim.rotation(under)), sub(sim.body!.feet(), sim.position(under))) } };
}

/**
 * Whether a body is round about its own up axis, as a drum is: a solid cylinder stands on that axis, and every other
 * solid part lies within its radius. Slick jaws let a drum turn about its axis as they swing, one way for clicks made
 * quickly and another for the solution's, settled, and how far it has turned does not matter, only where the axis
 * points.
 */
function roundAboutUp({ body }: { body: BodyDef }): boolean {
  const solidParts = body.parts.filter((bodyPart) => !bodyPart.visualOnly);
  const onAxis = (bodyPart: PartDef) => bodyPart.shape.kind === 'cylinder' && Math.hypot(bodyPart.at[0], bodyPart.at[2]) < 1e-9 && bodyPart.rot.every((degrees) => degrees === 0);
  const radius = Math.max(0, ...solidParts.map((bodyPart) => (onAxis(bodyPart) && bodyPart.shape.kind === 'cylinder' ? bodyPart.shape.radius : 0)));
  // How far out from the axis a part reaches: a box, wedge or hull by its corners; any other shape off the axis is
  // taken to reach outside the cylinder.
  const reach = (bodyPart: PartDef): number => {
    const shape = bodyPart.shape;
    if (onAxis(bodyPart) && shape.kind === 'cylinder') return shape.radius;
    if (shape.kind === 'ball') return Math.hypot(bodyPart.at[0], bodyPart.at[2]) + shape.radius;
    const half = shape.kind === 'box' || shape.kind === 'wedge' ? shape.size.map((size) => size / 2) : null;
    const corners: Vec3[] | null = half
      ? [0, 1, 2, 3, 4, 5, 6, 7].map((corner) => [corner & 1 ? half[0] : -half[0], corner & 2 ? half[1] : -half[1], corner & 4 ? half[2] : -half[2]])
      : shape.kind === 'hull' ? shape.points : null;
    if (!corners) return Infinity;
    const turn = quatFromEuler(bodyPart.rot);
    return Math.max(...corners.map((corner) => {
      const offset = rotate(turn, corner);
      return Math.hypot(bodyPart.at[0] + offset[0], bodyPart.at[2] + offset[2]);
    }));
  };
  return radius > 0 && solidParts.every((bodyPart) => reach(bodyPart) <= radius + 1e-6);
}

/**
 * The bodies the stops alone put in place: each on a clicked hinge or slide that cannot break (or one a coupling drives
 * from such joints), from the room, a fixed body or another of these, neither brittle nor given `astray` (whose place
 * the room watches). Where one stands follows from the stops, so it is left out: else one click too many on a crane's
 * jib would count the jib, its trolley, crosspiece and two jaws as well, six things out of place, against one for a
 * drum lifted elsewhere, and a hint would choose a point in the solution where the drum is already lifted and the
 * crane stands as it does now, and say to close the jaws on nothing, then to start again. How far the stops stand out
 * counts instead (OFF_PER_STOP).
 */
function placedByStops({ desc }: { desc: RoomDesc }): Set<string> {
  // A handle works its joint's gang: the clicked joints of a handled gang are driven to their stops.
  const handledGangs = new Set(desc.handles.map((handle) => desc.joints.find((joint) => joint.id === handle.joint)?.with ?? handle.joint));
  const driven = new Set(desc.joints.filter((joint) => joint.clicked && joint.stops && joint.breaks === undefined && handledGangs.has(joint.with ?? joint.id)).map((joint) => joint.id));
  const fixed = new Set(desc.bodies.filter((body) => body.fixed).map((body) => body.id));
  const watched = new Set(desc.bodies.filter((body) => body.brittle !== undefined || body.astray !== undefined).map((body) => body.id));
  const placed = new Set<string>();
  for (let grew = true; grew;) {
    grew = false;
    for (const couple of desc.couples) {
      const drivers = [couple.driver, ...(couple.more ?? []).map((more) => more.driver)];
      if (!couple.clutch && !driven.has(couple.follower) && drivers.every((driver) => driven.has(driver))) { driven.add(couple.follower); grew = true; }
    }
    for (const joint of desc.joints) {
      const fromPlace = joint.a === null || fixed.has(joint.a) || placed.has(joint.a);
      if ((joint.kind === 'hinge' || joint.kind === 'slide') && driven.has(joint.id) && fromPlace && !watched.has(joint.b) && !placed.has(joint.b)) { placed.add(joint.b); grew = true; }
    }
  }
  return placed;
}

/** Play a room's solution out of sight: with a pause before each step to watch it by, or without, if they undo it. */
export function playSolution(desc: RoomDesc, steps: SolutionStep[]): Solution {
  // A step after a wait is timed against the room moving, and gets no pause.
  const paced = steps.flatMap((s, i) => ('wait' in s || (i > 0 && 'wait' in steps[i - 1]) ? [s] : [{ wait: PACE }, s]));
  const watched = play(desc, paced, true);
  // In Ridge and trolleys (steep-side.ts), the iron ball must go in while a trolley still runs: a pause lets it go by.
  return watched.solved !== null ? watched : play(desc, steps, false);
}

function play(desc: RoomDesc, steps: SolutionStep[], paced: boolean): Solution {
  const sim = new Sim(desc);
  // From the room at rest, as a person and an agent first see it.
  sim.settle(12);
  const start = sim.steps;
  const boxes = desc.bodies.map((b) => sim.bounds(b.id));
  const bounds = {
    min: [0, 1, 2].map((i) => Math.min(...boxes.map((b) => b.min[i]))) as Vec3,
    max: [0, 1, 2].map((i) => Math.max(...boxes.map((b) => b.max[i]))) as Vec3,
  };
  sim.run(FIRST);
  const played: Played[] = [];
  let carried: string | null = null;
  // Each stroke is made by the next of the solution's jabs and hooks, standing where it says and aimed at its point.
  const strokeSteps = steps.flatMap((s) => ('jab' in s || 'hook' in s ? [{ stand: s.stand, at: s.at }] : []));
  let strokes = 0;
  const across = Math.hypot(...desc.size);
  // Where the room stood once the last action was done: a piece taken was in its seat (and its goal zone) just before,
  // though it is not now.
  let last = standingOf(sim);
  // What was seated on a tool before the next action: as the last left it (see Standing.pieces).
  let joinedBefore = joinedOf({ sim });
  sim.onAct = (call, r) => {
    // Where the room stood just before: as it stands now, the parts not yet moved, but for what the action did at once,
    // a piece taken or put, and a piece put into a seat on a tool or taken off one.
    const before = standingOf(sim);
    const now = { ...before, pieces: { ...before.pieces }, zones: { ...before.zones } };
    const joinedAfter = joinedOf({ sim });
    for (const [body, piece] of Object.entries(before.pieces)) {
      if (joinedBefore.has(body)) piece.joined = joinedBefore.get(body);
      else delete piece.joined;
    }
    joinedBefore = joinedAfter;
    const ok = r?.ok ?? true;
    let lit: Lit | null = null;
    let stand: Vec3 | undefined, aim: Vec3 | undefined, reaches: string | undefined;
    if (call.act === 'click') lit = { handle: call.handle };
    else if (call.act === 'take' || call.act === 'nudge') lit = { body: call.body };
    else if (call.act === 'place' && carried) lit = { put: { body: carried, at: sim.position(carried), rot: sim.rotation(carried) } };
    else if (call.act === 'stroke') {
      // What the stroke's line reaches first: what it works.
      const hit = sim.firstHitAlong({ from: call.from, dir: call.dir, max: across });
      reaches = hit?.body ?? undefined;
      // Where it was made from (see strokeEye): on the floor there, or in a room with a body round the robot's feet; and
      // where it was aimed. Lit with what it works, so a person sees where to stand and where to aim: lit alone, what
      // a stroke reaches may be out of sight (a valve behind sacking), or a jam to aim at (a ball, through glass).
      const step = strokeSteps[strokes++];
      if (step) {
        stand = sim.body ? sim.body.feet() : [step.stand[0], 0, step.stand[1]];
        aim = step.at;
      }
      if (reaches || stand) lit = { ...(reaches ? { body: reaches } : {}), ...(stand ? { stand } : {}), ...(aim ? { aim } : {}) };
      // Into murky water before it meets anything, what it meets is not seen: the hint lights where to stand, and where
      // the stroke goes into the water, instead.
      const intoWater = sim.water?.intoMurk({ from: call.from, dir: call.dir, max: hit?.distance ?? across }) ?? null;
      if (intoWater) lit = { intoWater, ...(stand ? { stand } : {}) };
    }
    if (ok && call.act === 'take') {
      const { seat, spin } = last.pieces[call.body], zone = last.zones?.[call.body];
      before.pieces[call.body] = { ...before.pieces[call.body], carried: false, ...(seat ? { seat } : {}), ...(spin ? { spin } : {}) };
      if (zone) before.zones = { ...before.zones, [call.body]: zone };
      carried = call.body;
    }
    if (ok && call.act === 'place' && carried) {
      const { seat: _seat, spin: _spin, ...put } = before.pieces[carried];
      before.pieces[carried] = { ...put, carried: true };
      carried = null;
    }
    if (call.act === 'reset') carried = null;
    last = now;
    played.push({ step: sim.steps, call, ok: r?.ok, reason: r?.reason, print: fingerprint(sim), lit, ...(stand ? { stand } : {}), ...(aim ? { aim } : {}), ...(reaches ? { reaches } : {}), before });
  };
  let problem = '';
  try {
    replay(sim, steps);
  } catch (e) {
    problem = e instanceof Error ? e.message : String(e);
  }
  sim.onAct = undefined;
  const solved = sim.solved ? sim.steps - Math.round((sim.time - (sim.solvedAt ?? sim.time)) / DT) : null;
  if (solved === null && !problem) problem = steps.length ? 'the goal is not met at the end' : 'the room has no solution';
  const after = standingOf(sim);
  // In a room with a body: where each walk took it, which it lights as a ring round its feet there, and from each walk
  // to the next, where the room stands has the body standing there.
  let stand: Vec3 | null = null;
  played.forEach((p, i) => {
    p.before.stand = stand;
    if (p.call.act === 'reset') stand = null;
    if (p.call.act !== 'walkTo') return;
    const feet = played.slice(i + 1).find((later) => !moveOnly(later.call))?.before.body ?? after.body;
    stand = [p.call.at[0], feet?.[1] ?? 0, p.call.at[1]];
    p.lit = { stand };
  });
  after.stand = stand;
  const alike = solved === null ? [] : alikePieces({ sim });
  return { start, played, after, solved, problem, paced, bounds, heldBack: heldBackOf({ sim, played, after }), alike };
}

/**
 * The room's alike pieces, from the room left solved: those built alike in every way but their names and where they
 * start (shape, colour, mass, friction and all), which nothing else in the room names (no joint, cable, tank or seat
 * on one, no seat taking one and not the other), and which the goal does not tell apart: met here, it is met with
 * any two of them changed round (see swappedView). Three views' ten cubes are alike; Doll's eye's beads, each its own
 * colour, are not, nor Lamp and two targets' mirror and splitter, the same frame round different glass.
 */
function alikePieces({ sim }: { sim: Sim }): string[][] {
  const desc = sim.desc;
  const kinds = new Map<string, string[]>();
  for (const body of desc.bodies.filter((b) => b.carry)) {
    const { id: _id, at: _at, rot: _rot, ...made } = body;
    const kind = JSON.stringify(made);
    kinds.set(kind, [...(kinds.get(kind) ?? []), body.id]);
  }
  // The room without its pieces, the seats' first holders (where a piece starts) and what each seat takes: a piece
  // named anywhere in what is left is unlike the rest.
  const rest = JSON.stringify({
    ...desc, bodies: desc.bodies.filter((b) => !b.carry), seats: desc.seats.map(({ holding: _holding, accepts: _accepts, ...seat }) => seat),
  });
  const named = (id: string) => rest.includes(JSON.stringify(id));
  const groups: string[][] = [];
  for (const members of kinds.values()) {
    const [first, ...others] = members.filter((id) => !named(id));
    if (first === undefined) continue;
    const takenAlike = (other: string) => desc.seats.every((seat) => !seat.accepts || seat.accepts.includes(first) === seat.accepts.includes(other));
    const group = [first, ...others.filter((other) => takenAlike(other) && desc.checks.every((check) => check(swappedView({ sim, a: first, b: other }))))];
    if (group.length > 1) groups.push(group);
  }
  return groups;
}

/** What the goal reads of the room, with pieces `a` and `b` changed round: each where the other is. */
function swappedView({ sim, a, b }: { sim: Sim; a: string; b: string }): SimView {
  const swap = <T extends string | null>(id: T): T => (id === a ? b : id === b ? a : id) as T;
  return {
    position: (body) => sim.position(swap(body)),
    rotation: (body) => sim.rotation(swap(body)),
    jointPosition: (joint) => sim.jointPosition(joint),
    lit: (receiver) => sim.lit(receiver),
    held: () => swap(sim.held()),
    insideOutline: (outline) => sim.insideOutline(outline),
    inZone: (body, zone) => sim.inZone(swap(body), zone),
    seated: (seat) => swap(sim.seated(seat)),
    broken: (id) => sim.broken(swap(id)),
    glow: (bulb) => sim.glow(bulb),
    alight: (id) => sim.alight(swap(id)),
    burnt: (id) => sim.burnt(swap(id)),
    litres: (tank) => sim.litres(tank),
    waterLevel: (tank) => sim.waterLevel(tank),
    standing: () => { const standing = sim.standing(); return standing && { at: standing.at, on: swap(standing.on) }; },
    overlap: (shape) => sim.overlap(shape),
  };
}

/**
 * After the solution, each clicked part the robot rode (a cart wound along under it), clicked back a stop at a time
 * toward where the solution started it, until the room holds it back (a catch springs up behind the cart) or it is back
 * there: where it was held, for a hint not to ask for a part sent back past it (see Solution.heldBack).
 */
function heldBackOf({ sim, played, after }: { sim: Sim; played: Played[]; after: Standing }): Solution['heldBack'] {
  const rode = new Set([...played.map((p) => p.before.on?.body), after.on?.body].filter((body): body is string => !!body));
  const held: Solution['heldBack'] = {};
  const handleOf = (p: Played) => (p.call.act === 'click' ? sim.desc.handles.find((h) => h.id === (p.call as { handle: string }).handle) : undefined);
  for (const joint of sim.desc.joints) {
    // The first click the solution makes on it, and the handle it makes it by.
    const used = played.find((p) => handleOf(p)?.joint === joint.id), handle = used && handleOf(used);
    if (!joint.clicked || !joint.stops || !rode.has(joint.b) || !used || !handle) continue;
    const first = used.before.stops[joint.id], last = after.stops[joint.id];
    if (first === undefined || last === undefined || first === last) continue;
    const way = Math.sign(last - first) as 1 | -1;
    for (let at = last; at !== first; at -= way) {
      if (!sim.click(handle.id, (-way * handle.sign) as 1 | -1, 1).ok) break;
      sim.settle(4);
      if (sim.stop(joint.id) !== at - way) { held[joint.id] = { stop: sim.stop(joint.id), way }; break; }
    }
  }
  return held;
}

// --- hints -----------------------------------------------------------------------------------------

/** What a hint lights, and what it says. */
/**
 * What a hint shows and says; and, for clicks on the part it lights, which way and how many (`clicks`, `way` as Sim.click
 * takes it), so that the page can light the spot to click and say which button there (see Player.pushSpot): `say` gives
 * the button by the handle's way, as a click goes where no spot in sight says which way.
 */
export interface Hint { lit: Lit | null; say: string; clicks?: { way: 1 | -1; times: number } }

/** What a hint says when only the reset puts the room right; and when that may be so, but the room may yet come right. */
const RESET = 'Hold R to start the room again.';
const WAIT_OR_RESET = 'Wait a moment; if nothing more happens, hold R to start the room again.';

/**
 * Something out of place: a part at another stop, a piece carried or lying elsewhere than the solution has it, or
 * another body gone elsewhere, which only the parts can put right, or, further than the room lets it (`astray`), only
 * the reset.
 */
type Wrong =
  | { joint: string; have: number; want: number }
  /** Caught fire where the solution has it unlit: burnt, or burning, which only the reset puts back. */
  | { caught: string }
  | { stand: Vec3; off: number }
  | { body: string; carried: boolean; want: Standing['pieces'][string] }
  | { loose: string; off: number; astray: boolean }
  /** A tank holding other water than the solution has in it, all of it at rest: only the reset puts it back. */
  | { water: string };

/**
 * What a person who asks for a hint is shown, from where their room stands now, at rest: what the solution does next
 * from there, or, off its way, what to put right first.
 */
export function hint(sol: Solution, desc: RoomDesc, now: Standing, options: { fits?: PutFits; since?: number } = {}): Hint {
  return hintAndPoint({ sol, desc, now, ...options }).told;
}

/**
 * A hint (see hint), and the point in the solution it was found at, the end being the number of the solution's actions:
 * the page keeps it, to give as `since` with the next hint (see nearestPoint).
 */
export function hintAndPoint({ sol, desc, now, fits, since }: { sol: Solution; desc: RoomDesc; now: Standing; fits?: PutFits; since?: number }): { told: Hint; point: number } {
  if (!sol.played.length) return { told: { lit: null, say: 'No hint for this room.' }, point: 0 };
  const { at, best } = nearestPoint({ sol, desc, now, since });
  // Never the reset while anything still moves (the page's two seconds can run out on a free swing): Low side's jib,
  // swung by the hoist, still swings two seconds after the click, where the solution waits twelve seconds for it, and
  // the room would be taken for gone another way.
  const told = verdict({ sol, desc, now, fits, at, best });
  return { told: told.say === RESET && now.moving ? { lit: null, say: WAIT_OR_RESET } : told, point: at };
}

/** What differences() finds of a point in the solution, against the room as it stands. */
type PointFound = ReturnType<typeof differences>;

/**
 * The point in the solution where the room stood nearest how it stands now: fewest things out of place, then least far
 * out, then the later of two as near. The end, where the solution leaves the room, only if it is nearer still: a room
 * still to be solved has something left to do, if only the last click that inches a load into place. Without it, a
 * room whose last put moves something else on (Spring line's last cylinder, set on its spring, presses it down) would
 * match the point before that put best, and a hint would say to take the piece and put it back, over and over.
 *
 * And, given `since` (the point the last hint was found at), a point at or after it that the room stands as (nothing
 * out of place) as near as the nearest, within LATER_NEAR, over one before it: a solution may come back to where it
 * stood (Weigh-house weighs a crate on the balance and puts it back on the rack), and a hint from the earlier of two
 * such points would say to do it all again, for good. Not where something is out of place at both: a table turned too
 * far may be out of place before the robot first steps out of a beam and once it is back in it, and the hint is to
 * step out again, not to click a gate on the wrong cup.
 */
function nearestPoint({ sol, desc, now, since }: { sol: Solution; desc: RoomDesc; now: Standing; since?: number }): { at: number; best: PointFound } {
  const states = sol.played.map((p) => p.before);
  const room = factsOf({ desc });
  const puts = upcomingPuts({ sol });
  const found: PointFound[] = states.map((state, i) => differences({
    now, want: state, room, alike: sol.alike, next: nextTarget({ desc, played: sol.played, from: i }), upcoming: puts.filter((put) => put.index >= i),
  }));
  // With things to put right there, only after a solution whose last action is a put: what a last click set going (a
  // ball let run down a chute into its cup) does not come again for anything put right after it.
  const end = differences({ now, want: sol.after, room, alike: sol.alike, next: null, upcoming: [] });
  const endFixable = sol.played[sol.played.length - 1].call.act === 'place' || end.wrong.every((w) => 'loose' in w || 'caught' in w || 'water' in w);
  const nearest = ({ from }: { from: number }) => {
    let at = -1;
    for (let i = from; i < states.length; i++) {
      const d = found[i], best = found[at];
      if (at < 0 || d.wrong.length < best.wrong.length || (d.wrong.length === best.wrong.length && d.off <= best.off + 1e-6)) at = i;
    }
    const best = found[at];
    if (endFixable && (at < 0 || end.wrong.length < best.wrong.length || (end.wrong.length === best.wrong.length && end.off < best.off - END_NEARER))) return states.length;
    return at;
  };
  const all = nearest({ from: 0 }), pick = (at: number) => (at === states.length ? end : found[at]);
  if (since === undefined || since <= all || since > states.length) return { at: all, best: pick(all) };
  const later = nearest({ from: since });
  if (later >= 0 && !pick(later).wrong.length && !pick(all).wrong.length && pick(later).off <= pick(all).off + LATER_NEAR) return { at: later, best: pick(later) };
  return { at: all, best: pick(all) };
}

/** Each put of the solution: its point, the piece, and where it went (the copy a hint shows of it). */
function upcomingPuts({ sol }: { sol: Solution }): { index: number; body: string; at: Vec3 }[] {
  return sol.played.flatMap((played, index) => (played.call.act === 'place' && played.lit?.put ? [{ index, body: played.lit.put.body, at: played.lit.put.at }] : []));
}

/**
 * Whether the room would take the carried piece where a copy of it stands (see putFits); true for a piece not carried,
 * which only a put once it is taken can tell.
 */
export type PutFits = (put: { body: string; at: Vec3; rot: Quat }) => boolean;

/**
 * Whether the room would take the carried piece where a hint's copy of it stands, asked as a put aimed at the copy asks
 * it (see Player.intoCopy), but nothing done: turned as the copy is, into the free seat at the copy, else down on the
 * point under the copy's middle, level with its underside. A hint off the solution's way asks it before saying to put
 * the piece there, so that for Loading bay hoist's hook, its ring carried off on a crate that fell, a hint does not ask
 * again and again for a put its cable does not reach.
 */
export function putFits({ sim }: { sim: Sim }): PutFits {
  return (put) => sim.held() !== put.body || sim.asIfTurned({ rot: put.rot, ask: () => {
    const seat = sim.openSeats().find((open) => distance(open.at, put.at) < 0.02);
    const bounds = sim.carriedBounds(put.rot)!;
    const under: Vec3 = seat ? seat.at : [put.at[0] + (bounds.min[0] + bounds.max[0]) / 2, put.at[1] + bounds.min[1] - 0.003, put.at[2] + (bounds.min[2] + bounds.max[2]) / 2];
    const pose = sim.placement(under);
    return !!pose && (!seat || pose.seat === seat.id);
  } });
}

/** What a hint says, the room's moving aside (see hint). */
/** What a hint says from point `at` of the solution, found nearest the room as it stands (see nearestPoint). */
function verdict({ sol, desc, now, fits, at, best }: { sol: Solution; desc: RoomDesc; now: Standing; fits?: PutFits; at: number; best: PointFound }): Hint {
  const states = sol.played.map((p) => p.before);
  // Something caught that the solution has unlit, which only the reset puts out: while it still burns, what it lights
  // may yet be the goal.
  if (best.wrong.some((w) => 'caught' in w)) return { lit: null, say: now.burning ? 'Wait while it burns.' : RESET };
  // A body gone further from there than the room lets it, which only the reset puts back (a gate racked out of square):
  // nothing else put right would help.
  if (best.wrong.some((w) => 'loose' in w && w.astray)) return { lit: null, say: RESET };
  // Water gone elsewhere than the solution has it (a tank run out down a drain, a basin filled from the wrong tank),
  // which no click or carry puts back; while it runs, where it comes to rest may yet be the solution's.
  if (best.wrong.some((w) => 'water' in w)) return { lit: null, say: RESET };
  if (best.running) return { lit: null, say: 'Wait while the water runs.' };
  const fix = best.wrong.filter((w) => !('loose' in w) && !('caught' in w) && !('water' in w));
  // As the solution leaves it, and nothing a person can put right out of place, but not solved: the goal may yet come
  // (a goal is met only once it has held a second, a ball may still be on its way to its cup, a bathyscaphe still rising
  // too slowly to count as moving), or something a hint does not see is wrong, which only the reset puts right. Gone
  // back to the point before the last action, a hint would say to undo it, as in Light sheet with its casting turned
  // otherwise on the plate, clicking the lamp back and forth.
  if (at === states.length && !fix.length) {
    return { lit: null, say: now.burning ? 'Wait while it burns.' : WAIT_OR_RESET };
  }
  // Nothing a person can put right is out of place, and nothing else far: on from there.
  if (!fix.length && best.wrong.every((w) => 'loose' in w && w.off <= FAR)) {
    // A turn of the carried piece is shown by the copy of it where it goes; walking at a velocity is a person's keys.
    const i = Math.max(0, sol.played.findIndex((p, j) => j >= at && p.call.act !== 'turn' && p.call.act !== 'walk'));
    const p = sol.played[i], c = p.call;
    if (c.act === 'stroke') return strokeHint({ played: p });
    // The piece the solution works there, or the alike piece that stands for it here.
    const alike = renamed({ lit: p.lit, standsFor: best.standsFor });
    // A put into a seat on a body that moves, its copy where that seat stands here (see following).
    const into = c.act === 'place' && p.lit?.put ? (sol.played[i + 1]?.before ?? sol.after).pieces[p.lit.put.body]?.seat : undefined;
    const moved = alike?.put && into ? following({ pose: alike.put, then: p.before.seatsAt?.[into], now: settledSeat({ now, seat: into }) }) : undefined;
    const lit = alike?.put && moved && moved !== alike.put ? { ...alike, put: { ...alike.put, ...moved } } : alike;
    const say = c.act === 'take' ? 'Take the lit piece.' : c.act === 'place' ? putting(desc, now, lit)
      : c.act === 'walkTo' ? 'Walk to the lit ring.' : 'Push or pull the lit piece.';
    if (c.act !== 'click') return { lit, say };
    // The clicks in a row on the part, one way.
    let n = 1;
    while (sol.played[i + n]?.call.act === 'click' && JSON.stringify(sol.played[i + n].call) === JSON.stringify(c)) n++;
    return { lit: p.lit, say: clicks(c.dir, n), clicks: { way: c.dir > 0 ? 1 : -1, times: n } };
  }
  if (!fix.length || fix.length > LOST) return { lit: null, say: RESET };
  // A part the room holds back (a cart behind its catch), to be sent back past where it holds it: only the reset can.
  const pastHold = (f: Wrong) => {
    const held = 'joint' in f ? sol.heldBack[f.joint] : undefined;
    return !!held && 'joint' in f && (f.have - held.stop) * held.way >= 0 && (f.want - held.stop) * held.way < 0;
  };
  if (fix.some(pastHold)) return { lit: null, say: RESET };
  const w = fix[0];
  if ('stand' in w) return { lit: { stand: w.stand }, say: 'Walk to the lit ring.' };
  if ('joint' in w) {
    // The handle the solution works it by, if it works it; a left click steps a joint the handle's way.
    const used = new Set(sol.played.map((p) => (p.call.act === 'click' ? p.call.handle : '')));
    const on = desc.handles.filter((h) => h.joint === w.joint);
    const h = on.find((x) => used.has(x.id)) ?? on[0];
    const way = Math.sign(w.want - w.have) * h.sign > 0 ? 1 : -1, times = Math.abs(w.want - w.have);
    return { lit: { handle: h.id }, say: clicks(way, times), clicks: { way, times } };
  }
  if ('loose' in w || 'caught' in w || 'water' in w) throw new Error('unreachable');
  if (!w.carried && now.pieces[w.body].hidden) return hiddenPieceHint({ sol, desc, now, body: w.body });
  // A put into a seat another piece is in is refused as taken, and one onto another piece goes elsewhere: a hint never
  // asks for one. The solution's name for each piece here (see assignAlike); the piece in the way of a spot (in the
  // seat it sets a piece in, or within SEATED_NEAR of it; or one itself out of place lying within NEAR of it, a block
  // left on a pillar where a capstone goes), other than `piece`; and somewhere free for a piece, where the solution had
  // it lying, the latest up to the point matched first, then on from there, not at `not`.
  const named: Record<string, string> = Object.fromEntries(Object.entries(best.standsFor).map(([wanted, piece]) => [piece, wanted]));
  const misplaced = new Set(fix.flatMap((f) => ('body' in f && !f.carried ? [f.body] : [])));
  const inTheWay = ({ spot, piece }: { spot: Standing['pieces'][string]; piece: string }) => Object.keys(now.pieces).find((other) => {
    const lying = now.pieces[other], apart = distance(lying.at, spot.at);
    if (other === piece || lying.carried) return false;
    return (spot.seat ? lying.seat === spot.seat : apart <= SEATED_NEAR) || (misplaced.has(other) && apart <= NEAR);
  });
  // A spot found, the point in the solution it is from, and its copy as it stands here (see following).
  type Found = { spot: Standing['pieces'][string]; state: Standing };
  const copyOf = ({ piece, found }: { piece: string; found: Found }) => {
    const seat = found.spot.seat;
    const { at: where, rot } = following({ pose: found.spot, then: seat ? found.state.seatsAt?.[seat] : undefined, now: seat ? settledSeat({ now, seat }) : undefined });
    return { body: piece, at: where, rot };
  };
  // A copy the room would refuse the carried piece at (its cable short, say) is no place for it (see putFits).
  const refused = ({ piece, found }: { piece: string; found: Found }) => !!fits && !fits(copyOf({ piece, found }));
  const freeSpot = ({ piece, not }: { piece: string; not?: Standing['pieces'][string] }): Found | undefined => [...states.slice(0, at + 1).reverse(), ...states.slice(at + 1), sol.after]
    .map((state) => ({ state, spot: state.pieces[named[piece] ?? piece] }))
    .find((found) => !found.spot.carried && !(not && (found.spot.seat ? found.spot.seat === not.seat : distance(found.spot.at, not.at) <= SEATED_NEAR))
      && !inTheWay({ spot: found.spot, piece }) && !refused({ piece, found }));
  const putDown = ({ piece, found }: { piece: string; found: Found | undefined }): Hint => {
    if (!found) return { lit: null, say: RESET };
    const lit = { put: copyOf({ piece, found }) };
    return { lit, say: putting(desc, now, lit) };
  };
  const matched = at < states.length ? states[at] : sol.after;
  const held = Object.keys(now.pieces).find((b) => now.pieces[b].carried);
  // Another piece to take while carrying one: first put that down where it lay before, or anywhere else free.
  if (held && held !== w.body) {
    const state = states.slice(0, at + 1).reverse().find((before) => !before.pieces[named[held] ?? held].carried);
    const lay = state && { state, spot: state.pieces[named[held] ?? held] };
    return putDown({ piece: held, found: lay && !inTheWay({ spot: lay.spot, piece: held }) && !refused({ piece: held, found: lay }) ? lay : freeSpot({ piece: held }) });
  }
  if (w.want.carried) return { lit: { body: w.body }, say: 'Take the lit piece.' };
  // Where it goes, another piece is in the way: carried, it goes down somewhere free for now; else the other is moved
  // first, to where it goes, or somewhere free if that is taken too (two beads each in the other's cup).
  const blocking = inTheWay({ spot: w.want, piece: w.body });
  if (blocking && w.carried) return putDown({ piece: w.body, found: freeSpot({ piece: w.body, not: w.want }) });
  if (blocking) {
    const other = fix.find((f): f is Extract<Wrong, { body: string }> => 'body' in f && f.body === blocking);
    if (!other) return { lit: null, say: RESET };
    const found = inTheWay({ spot: other.want, piece: blocking }) ? freeSpot({ piece: blocking, not: other.want }) : { spot: other.want, state: matched };
    if (!found) return { lit: null, say: RESET };
    return { lit: { body: blocking, put: copyOf({ piece: blocking, found }) }, say: 'Move the lit piece to the lit copy.' };
  }
  const put = copyOf({ piece: w.body, found: { spot: w.want, state: matched } });
  if (w.carried && fits && !fits(put)) return { lit: null, say: RESET };
  if (w.carried) return { lit: { put }, say: putting(desc, now, { put }) };
  return { lit: { body: w.body, put }, say: 'Move the lit piece to the lit copy.' };
}

/**
 * Where a seat on a body that moves stands here, for a copy to follow it (see following); none while the room still
 * moves, as a seat on a body still swinging is elsewhere by the time a put is aimed at it: Drop door's hook, its ring
 * swinging on its cord after a click of the winch, would have its copy shown where the ring swings through, and puts
 * there would go to the floor. Shown as the solution had it, the copy is where the ring comes to rest.
 */
function settledSeat({ now, seat }: { now: Standing; seat: string }): { at: Vec3; rot: Quat } | undefined {
  return now.moving ? undefined : now.seatsAt?.[seat];
}

/**
 * A copy of a piece in a seat on a body that moves, as the solution had it (`pose`) with the seat standing at `then`,
 * moved with the seat to where it stands here (`now`): a hook on a ladder leant otherwise than in the solution (Foot the
 * ladder), a ring on a crate the hoist has carried on (Loading bay hoist). Left where the seat stood, the copy would
 * have every put at it refused. Within a centimetre and a degree of where it stood, the copy is as it was.
 */
function following({ pose, then, now }: { pose: { at: Vec3; rot: Quat }; then?: { at: Vec3; rot: Quat }; now?: { at: Vec3; rot: Quat } }): { at: Vec3; rot: Quat } {
  if (!then || !now || (distance(then.at, now.at) <= 0.01 && angle(then.rot, now.rot) <= Math.PI / 180)) return pose;
  const turn = quatMul(now.rot, quatConj(then.rot));
  return { at: add(now.at, rotate(turn, sub(pose.at, then.at))), rot: quatMul(turn, pose.rot) };
}

/** A solution's light, each piece it names the alike piece that stands for it here (see assignAlike). */
function renamed({ lit, standsFor }: { lit: Lit | null; standsFor: Record<string, string> }): Lit | null {
  const body = lit?.body && standsFor[lit.body], put = lit?.put && standsFor[lit.put.body];
  if (!lit || ((!body || body === lit.body) && (!put || put === lit.put!.body))) return lit;
  return { ...lit, ...(body ? { body } : {}), ...(put ? { put: { ...lit.put!, body: put } } : {}) };
}

/**
 * What a hint says for a stroke of a carried tool: a click (out and back) or a right click (out, down and drawn back),
 * Shift with it for the long stroke, standing in the lit ring with the crosshair on the lit mark; or, the stroke going
 * into murky water before it meets anything, from the lit ring on the floor into the water where a small ring on it is
 * lit.
 */
function strokeHint({ played }: { played: Played }): Hint {
  const call = played.call as Extract<SimCall, { act: 'stroke' }>, lit = played.lit;
  const click = `${call.long ? 'shift-' : ''}${call.kind === 'push' ? 'click' : 'right-click'}`;
  const does = call.kind === 'push' ? 'thrust what you carry' : 'hook with what you carry';
  if (lit?.intoWater && lit.stand) return { lit, say: `Stand in the lit ring on the floor and ${click} to ${does} into the water where it is lit.` };
  if (lit?.aim && lit.stand) return { lit, say: `Stand in the lit ring, put the crosshair on the lit mark and ${click} to ${does}.` };
  const words = `${click} to ${does}${lit?.body ? ' at the lit part' : ''}.`;
  return { lit, say: `${words[0].toUpperCase()}${words.slice(1)}` };
}

/**
 * A piece out of the solution's way and hidden in murky water (a probe shoved it) is neither seen nor taken, so no
 * hint says to move it by hand: the solution's stroke that reaches it, if that stroke's line still passes within NEAR of
 * where it lies, made with the tool the solution made it with (taken first, what else is carried put back first); else
 * the reset.
 */
function hiddenPieceHint({ sol, desc, now, body }: { sol: Solution; desc: RoomDesc; now: Standing; body: string }): Hint {
  const lies = now.pieces[body].at;
  const passesNear = ({ call }: { call: Extract<SimCall, { act: 'stroke' }> }) => {
    const toPiece = sub(lies, call.from), along = dot(toPiece, call.dir);
    return along > 0 && Math.hypot(...sub(toPiece, [call.dir[0] * along, call.dir[1] * along, call.dir[2] * along])) <= NEAR;
  };
  const stroke = sol.played.find((played) => played.call.act === 'stroke' && played.reaches === body && passesNear({ call: played.call }));
  if (!stroke) return { lit: null, say: RESET };
  const carriedIn = ({ standing }: { standing: Standing }) => Object.keys(standing.pieces).find((id) => standing.pieces[id].carried);
  const tool = carriedIn({ standing: stroke.before }), held = carriedIn({ standing: now });
  if (held === tool) return strokeHint({ played: stroke });
  if (held) {
    const lay = stroke.before.pieces[held];
    const lit = { put: { body: held, at: lay.at, rot: lay.rot } };
    return { lit, say: putting(desc, now, lit) };
  }
  return { lit: { body: tool! }, say: 'Take the lit piece.' };
}

/**
 * In a room with a reach of its own, what the solution's next action from point `from` acts on, which the robot must
 * reach to make it (see Sim.inReach): the part clicked, the piece taken or pushed, or the piece where it was put. Null
 * for a walk, a stroke or a reset, and in every other room.
 */
function nextTarget({ desc, played, from }: { desc: RoomDesc; played: Played[]; from: number }): Reaching | null {
  if (!desc.reach) return null;
  const next = played.slice(from).find((p) => p.call.act !== 'turn' && p.call.act !== 'walk');
  const call = next?.call;
  if (call?.act === 'click') {
    const body = desc.handles.find((h) => h.id === call.handle)?.body;
    return body === undefined ? null : { body };
  }
  if (call?.act === 'take' || call?.act === 'nudge') return { body: call.body };
  const put = call?.act === 'place' ? next!.lit?.put : undefined;
  return put ? { body: put.body, pose: { at: put.at, rot: put.rot } } : null;
}

/** What to say to put the carried piece where the lit copy is: turned as the copy is first, if it is not. */
function putting(desc: RoomDesc, now: Standing, lit: Lit | null): string {
  const put = lit?.put;
  const piece = put && now.pieces[put.body];
  const def = put && desc.bodies.find((b) => b.id === put.body);
  const turned = piece?.carried && def && turnedOff(piece.rot, put.rot, shapeSymmetry(def)) > UNTURNED;
  return turned ? 'Turn it as the lit copy is turned, and put it there.' : 'Put it where the lit copy is.';
}

const clicks = (dir: number, n: number) => `${dir > 0 ? 'Click' : 'Right-click'} the lit part${n > 1 ? ` ${n} times` : ''}.`;

/**
 * What a hint to click a part says once the page has found the spot to click it at (see Player.pushSpot): which
 * button there, and how many times.
 */
export const clicksAtSpot = ({ button, times }: { button: 1 | -1; times: number }) =>
  `${button > 0 ? 'Click' : 'Right-click'} the lit spot${times > 1 ? ` ${times} times` : ''}.`;

/**
 * What a hint to work a dragged part says once the page has found the spot to drag it from (see Player.dragFrom), its
 * hand showing the way: how many stops.
 */
export const dragsFromSpot = ({ times }: { times: number }) =>
  `Drag the lit spot the way the hand goes${times > 1 ? `, ${times} steps` : ''}.`;

const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The angle between two turns, either way round. The engine keeps them in single precision, not quite unit length. */
const angle = (a: Quat, b: Quat) => 2 * Math.acos(Math.min(1, Math.abs(a.reduce((t, v, i) => t + v * b[i], 0)) / (Math.hypot(...a) * Math.hypot(...b))));

/**
 * Whether a hint lit before an action stays lit once it is done, now that a hint from where the room stands lights
 * `now`: it lights the same thing (a part with clicks still to make), or it said to move a piece, which has been taken,
 * and it now says to put it where its copy is, the copy where it was (within a centimetre and a degree). The page keeps
 * that copy lit, so a put can be aimed at it (see Player.intoCopy).
 */
export function stillLit({ shown, now }: { shown: Lit | null; now: Lit | null }): boolean {
  if (JSON.stringify(now) === JSON.stringify(shown)) return true;
  if (!shown?.body || !shown.put || !now?.put || now.body || now.handle) return false;
  return now.put.body === shown.body && distance(now.put.at, shown.put.at) <= 0.01 && angle(now.put.rot, shown.put.rot) <= Math.PI / 180;
}

/**
 * What a hint needs of the room besides where it stands, worked out once a room: how far each body given `astray` may
 * stand out, and the turns each piece looks the same by (see shapeSymmetry).
 */
interface RoomFacts { allowed: Record<string, number>; symmetry: Record<string, ReturnType<typeof shapeSymmetry>> }
const facts = new WeakMap<RoomDesc, RoomFacts>();
function factsOf({ desc }: { desc: RoomDesc }): RoomFacts {
  let known = facts.get(desc);
  if (!known) {
    known = {
      allowed: Object.fromEntries(desc.bodies.flatMap((b) => (b.astray === undefined ? [] : [[b.id, b.astray]]))),
      symmetry: Object.fromEntries(desc.bodies.filter((b) => b.carry).map((b) => [b.id, shapeSymmetry(b)])),
    };
    facts.set(desc, known);
  }
  return known;
}

/**
 * Whether a piece lying where `now` has it is where the solution has it (`want`): in a seat (or the solution's in
 * one), only in the same seat or one setting it within SEATED_NEAR; else within NEAR. And, in a seat here and in the
 * solution, how far round it is turned from there as its shape shows (radians), about the line its seat lets it turn
 * about if both are in that seat. A piece lying in no seat may hang swinging on a cable (Loading bay hoist's hooks) or
 * have come down as it fell, and how it is turned is left out.
 */
function pieceOff({ now, want, symmetry }: { now: Standing['pieces'][string]; want: Standing['pieces'][string]; symmetry: RoomFacts['symmetry'][string] }): { there: boolean; turned: number } {
  const apart = distance(now.at, want.at);
  const there = now.seat || want.seat ? now.seat === want.seat || apart <= SEATED_NEAR : apart <= NEAR;
  if (!now.seat || !want.seat) return { there, turned: 0 };
  const turned = turnedOff(now.rot, want.rot, symmetry, now.seat === want.seat ? want.spin : undefined);
  return { there, turned: turned < SAME_TURN ? 0 : turned };
}

/**
 * What is out of place, in the order to put it right (a piece carried that should not be first, since nothing else can
 * be taken while it is; then a piece that should be carried; then the parts; then the pieces lying elsewhere or turned
 * otherwise; then the rest), how far out all the bodies are, and whether water runs where the solution's stood still.
 * `next` is what the solution's next action from there acts on, in a room with a reach of its own (see nextTarget).
 */
function differences({ now, want, room, alike, next, upcoming }: {
  now: Standing; want: Standing; room: RoomFacts; alike: string[][]; next: Reaching | null; upcoming: { body: string; at: Vec3 }[];
}): {
  wrong: Wrong[]; off: number; running: boolean; standsFor: Record<string, string>;
} {
  const wrong: Wrong[] = [];
  let off = 0;
  const standsFor = assignAlike({ now, want, room, alike });
  for (const [joint, stop] of Object.entries(want.stops)) {
    if (now.stops[joint] === stop) continue;
    wrong.push({ joint, have: now.stops[joint], want: stop });
    off += OFF_PER_STOP * Math.abs(now.stops[joint] - stop);
  }
  // In a zone the goal wants it in, here and in the solution: there, wherever in the zone (a ball rolled along a tray), but
  // for lying where the solution puts another piece later (`upcoming`), which the room would then refuse: Sorter's
  // bench's crate piece, nudged along its crate onto the place of a piece still to go in, passed for in place, and every
  // put of that piece there was refused.
  const inGoal = (body: string) => !!now.zones?.[body] && now.zones[body] === want.zones?.[body]
    && !upcoming.some((put) => put.body !== body && distance(put.at, (now.pieces[body] ?? now.loose[body]).at) <= NEAR);
  for (const [wanted, w] of Object.entries(want.pieces)) {
    const body = standsFor[wanted] ?? wanted, h = now.pieces[body];
    if (h.carried || w.carried) {
      if (h.carried !== w.carried) wrong.push({ body, carried: h.carried, want: w });
      continue;
    }
    if (inGoal(body)) continue;
    // A piece seated on a tool is judged by where it sits on the tool (see Standing.pieces): on the same tool, in the same
    // seat or one setting it within SEATED_NEAR of there.
    const onTool = h.joined?.tool ?? null, wantTool = w.joined?.tool ?? null;
    if (onTool !== null || wantTool !== null) {
      const apart = onTool === wantTool ? distance(h.joined!.at, w.joined!.at) : distance(h.at, w.at);
      off += apart;
      if (onTool !== wantTool || (h.seat !== w.seat && apart > SEATED_NEAR)) wrong.push({ body, carried: false, want: w });
      continue;
    }
    // A piece in a seat turned otherwise counts as far out as a wheel turned on its axle, and more than 20 degrees round
    // (as a carried piece is to be turned before it is put) as out of place: Light sheet's casting on its plate at the
    // wrong turn stood where the solution has it, and a hint clicked the lamp back and forth for good.
    const { there, turned } = pieceOff({ now: h, want: w, symmetry: room.symmetry[body] });
    off += distance(h.at, w.at) + 0.1 * turned;
    if (!there || turned > UNTURNED) wrong.push({ body, carried: false, want: w });
  }
  for (const [body, w] of Object.entries(want.loose)) {
    if (inGoal(body)) continue;
    const h = now.loose[body], d = distance(h.at, w.at);
    // A wheel turned a stop round counts as far out as a body moved a few centimetres.
    const turned = w.rot && h.rot ? angle(w.rot, h.rot) : w.up && h.up ? Math.acos(Math.max(-1, Math.min(1, dot(w.up, h.up)))) : 0;
    off += d + 0.1 * turned;
    const astray = d > (room.allowed[body] ?? Infinity);
    if (d > NEAR || turned > TURNED || astray) wrong.push({ loose: body, off: d, astray });
  }
  // Caught fire where the solution has it unlit: only the reset puts it out.
  const caughtThere = new Set(want.caught ?? []);
  for (const caught of now.caught ?? []) if (!caughtThere.has(caught)) wrong.push({ caught });
  // Water elsewhere than the solution has it. Still running, here or in the solution there, it is only further out:
  // the solution may have acted while a lock filled, and a person waits for the room to come to rest. Running here
  // where the solution's stood still, it is to be waited for.
  let running = false;
  for (const [tank, litres] of Object.entries(want.water ?? {})) {
    const have = now.water?.[tank] ?? 0, apart = Math.abs(have - litres);
    off += OFF_PER_LITRE * apart;
    if (want.flowing || apart <= Math.max(WATER_NEAR, WATER_SHARE * Math.max(have, litres))) continue;
    if (now.flowing) running = true;
    else wrong.push({ water: tank });
  }
  // In a room with a body, standing elsewhere than the solution last walked it to; or, where the solution's robot rides
  // something that moves (a cart), elsewhere on it than the solution stands on it, or off it, away from where the
  // solution's robot is carried to by then. In a room with a reach of its own, standing however near where the robot
  // does not reach what the next action acts on is standing elsewhere too: its click would be refused as too far.
  const outOfReach = next !== null && now.reaches !== undefined && !now.reaches(next);
  if ((want.stand || outOfReach) && now.body) {
    const there = want.on && want.body ? want.body : want.stand ?? want.body;
    const d = want.on && now.on?.body === want.on.body ? distance(now.on.at, want.on.at) : there ? Math.hypot(now.body[0] - there[0], now.body[2] - there[2]) : 0;
    if (there && (d > STAND_NEAR || outOfReach)) { wrong.push({ stand: there, off: d }); off += d; }
  }
  // And how far its feet are from where the solution's were there, nearer or further than STAND_NEAR and before the
  // first walk too: else a walk ending within 30 cm of the last would leave two points alike, and the hint would light
  // the walk after it.
  if (now.body && want.body) off += Math.hypot(now.body[0] - want.body[0], now.body[2] - want.body[2]);
  const rank = (w: Wrong) => ('loose' in w || 'caught' in w || 'water' in w ? 4 : 'stand' in w ? 1.5 : 'joint' in w ? 2 : w.carried ? 0 : w.want.carried ? 1 : 3);
  return { wrong: wrong.sort((a, b) => rank(a) - rank(b)), off, running, standsFor };
}

/**
 * Which of the alike pieces stands for which of the solution's (the solution's name to the piece's): the nearest
 * first, a piece carried for one carried, one in its place for that place before one elsewhere, each as itself if
 * that is as near. Three views' cube 2 put where the solution puts cube 1 is cube 1 there, and cube 1 goes where the
 * solution puts cube 2.
 */
function assignAlike({ now, want, room, alike }: { now: Standing; want: Standing; room: RoomFacts; alike: string[][] }): Record<string, string> {
  const standsFor: Record<string, string> = {};
  for (const group of alike) {
    const cost = (piece: string, wanted: string) => {
      const h = now.pieces[piece], w = want.pieces[wanted];
      if (h.carried || w.carried) return h.carried === w.carried ? 0 : 100;
      const { there, turned } = pieceOff({ now: h, want: w, symmetry: room.symmetry[piece] });
      return (there && turned <= UNTURNED ? 0 : 10) + distance(h.at, w.at) + 0.1 * turned - (piece === wanted ? 1e-6 : 0);
    };
    const pairs = group.flatMap((piece) => group.map((wanted) => ({ piece, wanted, cost: cost(piece, wanted) }))).sort((x, y) => x.cost - y.cost);
    const matched = new Set<string>();
    for (const { piece, wanted } of pairs) {
      if (matched.has(piece) || standsFor[wanted] !== undefined) continue;
      standsFor[wanted] = piece;
      matched.add(piece);
    }
  }
  return standsFor;
}

// --- watching --------------------------------------------------------------------------------------

/**
 * What watching the solution lights for an action: what it acts on, and for a stroke where the solution stood to make
 * it, as a ring round the feet there. Null for an action that lights nothing.
 */
export function watchedLit({ played }: { played: Played }): Lit | null {
  return played.stand ? { ...played.lit, stand: played.stand } : played.lit;
}

/** Where watching the solution ends: a moment after the goal is met, or after the last action. */
export function endOf({ sol }: { sol: Solution }): number {
  return (sol.solved ?? sol.played[sol.played.length - 1]?.step ?? sol.start) + 150;
}

/** What is lit at a step, watching the solution: what the next action acts on, as it comes, or the last, just after. */
export function litAt(sol: Solution, step: number): Lit | null {
  const acts = sol.played.filter((played) => watchedLit({ played }));
  const next = acts.find((p) => p.step >= step);
  if (next && next.step - step <= LEAD) return watchedLit({ played: next });
  const last = [...acts].reverse().find((p) => p.step < step);
  // A piece just put down is there: no copy of it.
  return last && step - last.step <= AFTER && !last.lit?.put ? watchedLit({ played: last }) : null;
}

/**
 * The stroke of a tool watching the solution shows at a step, as litAt lights it: the next, as it comes, or the last,
 * just after. Its robot is drawn standing there, the tool in its hand (see SolutionViewer).
 */
export function strokeAt({ sol, step }: { sol: Solution; step: number }): Played | null {
  const strokes = sol.played.filter((played) => played.call.act === 'stroke' && played.stand && played.aim);
  const next = strokes.find((played) => played.step >= step);
  if (next && next.step - step <= LEAD) return next;
  const last = [...strokes].reverse().find((played) => played.step < step);
  return last && step - last.step <= AFTER ? last : null;
}

/**
 * Stand a camera back where it sees everything in the room: above and behind where a person starts, looking down at
 * DOWN, as near as it can with every body inside the view, clear of the edges of the window the page's panels `cover`
 * (pixels). It stands out past walls, and above the ceiling, which the view cuts away.
 */
export function overview(camera: THREE.PerspectiveCamera, sol: Solution, desc: RoomDesc, cover: { right?: number; top?: number; bottom?: number } = {}): void {
  const W = window.innerWidth, H = window.innerHeight, { right = 0, top = 0, bottom = 0 } = cover;
  camera.aspect = W / H;
  // The middle of the view moved to the middle of what the panels leave.
  camera.setViewOffset(W, H, right / 2, (bottom - top) / 2, W, H);
  camera.updateProjectionMatrix();
  const lo = new THREE.Vector3(...sol.bounds.min), hi = new THREE.Vector3(...sol.bounds.max);
  const mid = lo.clone().add(hi).multiplyScalar(0.5);
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? hi.x : lo.x, i & 2 ? hi.y : lo.y, i & 4 ? hi.z : lo.z));
  const { at, look } = desc.spawn;
  const ahead = new THREE.Vector2(look[0] - at[0], look[2] - at[1]).normalize();
  const out = new THREE.Vector3(-ahead.x * Math.cos(DOWN), Math.sin(DOWN), -ahead.y * Math.cos(DOWN));
  // The middle and half the size of what the panels leave, as the view measures it (-1 to 1 across and up).
  const cx = -right / W, cy = (bottom - top) / H, fx = (MARGIN * (W - right)) / W, fy = (MARGIN * (H - top - bottom)) / H;
  const fits = (d: number) => {
    camera.position.copy(mid).addScaledVector(out, d);
    camera.lookAt(mid);
    camera.updateMatrixWorld();
    return corners.every((c) => {
      const p = c.clone().project(camera);
      return p.z < 1 && Math.abs(p.x - cx) <= fx && Math.abs(p.y - cy) <= fy;
    });
  };
  let near = 0.5, far = 80;
  for (let i = 0; i < 30; i++) {
    const d = (near + far) / 2;
    if (fits(d)) far = d;
    else near = d;
  }
  fits(far);
}

/**
 * The solution played in the room's page, from its actions at their steps, on a room and a view of their own, seen
 * from above: the page steps it and draws it in place of the room while a person watches.
 */
export class Show {
  readonly view: View;
  readonly camera = new THREE.PerspectiveCamera(62, 1, 0.05, 100);
  playing = true;
  /**
   * Where a person stepping through it stops: the room as it starts, then just before each step, its part lit (a few
   * steps at once, if they come together, and a run of clicks on one part as one), then the end. An action at or past
   * the end, the goal met and held a while before it, is no step: it never plays.
   */
  readonly stops: number[];
  private readonly desc: RoomDesc;
  private readonly sol: Solution;
  private readonly cover: { right?: number; top?: number; bottom?: number };
  /** Clicks on one part the same way, one after another: what they light, the handle, and the step of each click. */
  private readonly runs: { lit: Lit; handle: string; clicks: number[] }[];
  private sim: Sim;
  private next = 0;
  private acc = 0;
  /** A stop being gone to: played on to, a step forward, or run to as fast as the page can, going back. */
  private target: { step: number; fast: boolean } | null = null;
  /**
   * In a room with a body, where the robot was last drawn and which way it faces; and, in a room whose view turns with
   * what the robot rides, how far the room's count of that had gone when it was last drawn (see faceTheWayItGoes).
   */
  private facing: { at: Vec3 | null; yaw: number; rideSeen: number } = { at: null, yaw: 0, rideSeen: 0 };

  constructor(desc: RoomDesc, sol: Solution, cover: { right?: number; top?: number; bottom?: number }) {
    this.desc = desc;
    this.sol = sol;
    this.cover = cover;
    this.view = buildView(desc);
    this.sim = new Sim(desc);
    if (desc.turnsWithRide) this.facing.yaw = spawnYaw({ desc });
    // Its steps: each action before the end that lights something, but a click on the same part the same way as the one
    // before goes with it, a run of them being one step. Capstan's solution walks its laps on past the goal, and its
    // last three walks come after the end, which would leave the viewer at "Step 15 of 17", never saying it was done.
    const groups: Played[][] = [];
    for (const played of sol.played) {
      if (!watchedLit({ played }) || played.step >= this.end) continue;
      const group = groups[groups.length - 1], last = group?.[group.length - 1].call;
      if (last?.act === 'click' && played.call.act === 'click' && played.call.handle === last.handle && played.call.dir === last.dir) group.push(played);
      else groups.push([played]);
    }
    this.runs = groups.filter((group) => group.length > 1).map((group) => ({
      lit: group[0].lit!, handle: (group[0].call as { handle: string }).handle, clicks: group.map((p) => p.step),
    }));
    const stops = [sol.start];
    for (const [p] of groups) {
      const stop = Math.max(stops[stops.length - 1] + 1, p.step - LEAD);
      if (stop <= p.step) stops.push(stop);
    }
    if (this.end > stops[stops.length - 1]) stops.push(this.end);
    this.stops = stops;
    this.frame();
  }

  /** Where it ends: a moment after the goal is met, or after the last action (see endOf). */
  get end(): number { return endOf({ sol: this.sol }); }
  get done(): boolean { return this.sim.steps >= this.end; }
  get solved(): boolean { return this.sim.solved; }
  /** Whether it is at the room as it starts, with no stop to go back to. */
  get atStart(): boolean { return this.sim.steps <= this.stops[0] && !this.target; }
  /**
   * Which step it is at, for a person stepping through: 0 before the first, then 1 to `of`, and `of` + 1 once done; and
   * whether it is still going back there.
   */
  get place(): { step: number; of: number; going: boolean } {
    return { step: this.stops.filter((stop) => stop <= this.at).length - 1, of: this.stops.length - 2, going: !!this.target?.fast };
  }

  /** The step it is at, or going back to; no further than the end, which it plays a little past. */
  private get at(): number {
    return Math.min(this.end, this.target?.fast ? this.target.step : this.sim.steps);
  }

  /** From the room at rest again, a moment before the first action. */
  restart(): void {
    this.rewind();
    this.playing = true;
  }

  /** Play on to the next stop, and wait there; going back, go on past where it was going instead. */
  forward(): void {
    this.playing = false;
    const stop = this.stops.find((s) => s > this.at);
    if (stop !== undefined) this.target = { step: stop, fast: !!this.target?.fast };
  }

  /**
   * Back to the stop before, and wait there: the room cannot run backwards, so from the start again, run on to it as fast
   * as the page can (at once, for most rooms).
   */
  backward(): void {
    this.playing = false;
    const stop = [...this.stops].reverse().find((s) => s < this.at);
    if (stop === undefined) return;
    this.rewind();
    this.target = { step: stop, fast: true };
  }

  private rewind(): void {
    this.sim = new Sim(this.desc);
    this.next = 0;
    this.target = null;
    this.facing.at = null;
    // A room whose view turns with what the robot rides starts it facing as a person starts, each time it is played, so
    // the turns its rides give it come out the same.
    if (this.desc.turnsWithRide) this.facing = { at: null, yaw: spawnYaw({ desc: this.desc }), rideSeen: 0 };
    while (this.sim.steps < this.sol.start) this.sim.step();
  }

  /**
   * One step of the room, with the solution's actions due at it. In a room whose view turns with what the robot rides,
   * the robot drawn is faced at every step, not every frame: run to a stop at once (going back), it then faces as when
   * played through, each walk and each ride in turn, however many steps a frame ran.
   */
  private advance(): void {
    while (this.next < this.sol.played.length && this.sol.played[this.next].step <= this.sim.steps) apply(this.sim, this.sol.played[this.next++].call);
    this.sim.step();
    if (this.desc.turnsWithRide) this.faceOnward();
  }

  /** Where the robot drawn stands now, and which way it faces (see faceTheWayItGoes). */
  private faceOnward(): void {
    const body = this.sim.body;
    if (!body) return;
    this.facing = faceTheWayItGoes({ facing: this.facing, feet: body.feet(), body, turnedByRide: this.sim.turnedByRide, turnsWithRide: this.desc.turnsWithRide });
  }

  /** Fit the camera to the window. */
  frame(): void {
    overview(this.camera, this.sol, this.desc, this.cover);
    this.view.cutAway(this.camera.position);
  }

  /** The run of clicks lit at step `step`: from a moment before its first click to a moment after its last. */
  private runAt(step: number) {
    return this.runs.find((run) => step >= run.clicks[0] - LEAD && step <= run.clicks[run.clicks.length - 1] + AFTER);
  }

  /**
   * How many times over to play at step `step`: from the first click of a run to its last as quickly as each click takes
   * REPEAT steps and the whole run RUN_MOST; else as it went. The room runs the same steps either way.
   */
  private speedAt(step: number): number {
    const run = this.runs.find((r) => step >= r.clicks[0] && step < r.clicks[r.clicks.length - 1]);
    if (!run) return 1;
    const span = run.clicks[run.clicks.length - 1] - run.clicks[0];
    return Math.max(1, span / (run.clicks.length - 1) / REPEAT, span / RUN_MOST);
  }

  /**
   * Over a run of clicks, what to say beside its handle (×5 before the first, then how many are done) and where that is
   * in the window (pixels); else null.
   */
  badge(): { text: string; x: number; y: number } | null {
    const step = this.sim.steps, run = this.runAt(step);
    if (!run || this.target?.fast) return null;
    const done = run.clicks.filter((click) => click < step).length;
    const handle = this.desc.handles.find((h) => h.id === run.handle)!;
    const at = new THREE.Vector3(...add(this.sim.position(handle.body), rotate(this.sim.rotation(handle.body), handle.at))).project(this.camera);
    if (at.z > 1) return null;
    return {
      text: done === 0 ? `×${run.clicks.length}` : `${done} of ${run.clicks.length}`,
      x: ((at.x + 1) / 2) * window.innerWidth, y: ((1 - at.y) / 2) * window.innerHeight,
    };
  }

  update(dt: number): void {
    if (this.target?.fast) {
      // Going back: run on to the stop in slices of most of a frame, so a room slow to run never stops the page.
      const began = performance.now();
      while (this.sim.steps < this.target.step && performance.now() - began < 50) this.advance();
      if (this.sim.steps >= this.target.step) this.target = null;
      this.acc = 0;
    } else if ((this.playing || this.target) && !this.done) {
      // Sped up over a run, as many steps as it can in most of a frame, so a room slow to run plays it as fast as it can.
      const speed = this.speedAt(this.sim.steps), began = performance.now();
      let n = 0;
      const room = () => (speed > 1 ? performance.now() - began < 40 : n < 6);
      this.acc += dt * speed;
      while (this.acc >= DT && room() && !(this.target && this.sim.steps >= this.target.step)) {
        this.advance();
        this.acc -= DT;
        n++;
      }
      if (!room()) this.acc = 0;
      if (this.target && this.sim.steps >= this.target.step) { this.target = null; this.acc = 0; }
    } else this.acc = 0;
    if (this.playing) this.target = null;
    if (this.done) { this.playing = false; this.target = null; }
    // A run's handle stays lit from before its first click to after its last, though the room rests between them.
    this.view.setHint(this.runAt(this.sim.steps)?.lit ?? litAt(this.sol, this.sim.steps));
    // In a room with a body, the robot where the solution walks it, facing the way it last walked: faced here, each frame,
    // or in a room whose view turns with what the robot rides at each step (see advance). Making a stroke of a tool, in
    // any room, the robot stands where the solution made it, facing where it aimed, the tool in its hand along the
    // stroke's line, or its hand on the tool while it is out: drawn without one, the tool would come from nowhere, and
    // in a room without a body nothing would show where it was made from.
    const body = this.sim.body;
    const stroke = strokeAt({ sol: this.sol, step: this.sim.steps });
    const tools = this.sim.tools, held = this.sim.held();
    if (stroke && tools?.has(held)) {
      const call = stroke.call as Extract<SimCall, { act: 'stroke' }>;
      const at = body ? body.feet() : stroke.stand!, eye = strokeEye({ sim: this.sim, stand: [at[0], at[2]] });
      const aim = stroke.aim!, level = Math.hypot(aim[0] - eye[0], aim[2] - eye[2]);
      const tool = tools.pose(held!, call.from, call.dir);
      this.view.setTool(tool);
      this.view.setFigure({
        x: at[0], y: at[1], z: at[2], yaw: Math.atan2(eye[0] - aim[0], eye[2] - aim[2]), pitch: Math.atan2(aim[1] - eye[1], level),
        carrying: false, grip: tools.out ? this.sim.position(tools.out) : tool.at,
      });
    } else if (body) {
      this.view.setTool(null);
      if (!this.desc.turnsWithRide) this.faceOnward();
      const feet = body.feet();
      this.view.setFigure({ x: feet[0], y: feet[1], z: feet[2], yaw: this.facing.yaw, pitch: 0, carrying: this.sim.held() !== null });
    } else {
      this.view.setTool(null);
      this.view.setFigure(null);
    }
    this.view.update(this.sim, dt);
  }
}

/** Which way a person faces where the room starts them (a yaw, as the player's): toward the point the spawn looks at. */
const spawnYaw = ({ desc }: { desc: RoomDesc }): number =>
  Math.atan2(desc.spawn.at[0] - desc.spawn.look[0], desc.spawn.at[1] - desc.spawn.look[2]);

/**
 * Which way the robot drawn in the solution from above faces, now its feet are at `feet`: the way it went, once it has
 * gone more than a centimetre since it was last faced. In a room whose view turns with what the robot rides
 * (`turnsWithRide`), the way it went only while it walks, and otherwise turned by as much as the room's count of that has
 * gone on since it was last faced (`turnedByRide` against `rideSeen`, see Sim.turnedByRide), as a player's heading is:
 * carried round on a turntable, it turns with it, rather than facing along the way it is carried.
 */
export function faceTheWayItGoes({ facing, feet, body, turnedByRide, turnsWithRide }: {
  facing: { at: Vec3 | null; yaw: number; rideSeen: number }; feet: Vec3; body: { heading: [number, number] | null; walking: [number, number] };
  turnedByRide: number; turnsWithRide: boolean;
}): { at: Vec3; yaw: number; rideSeen: number } {
  const walking = body.heading !== null || body.walking[0] !== 0 || body.walking[1] !== 0;
  const went = facing.at !== null && (walking || !turnsWithRide) && Math.hypot(feet[0] - facing.at[0], feet[2] - facing.at[2]) > 0.01;
  const yaw = went ? Math.atan2(facing.at![0] - feet[0], facing.at![2] - feet[2]) : facing.yaw + (turnsWithRide ? turnedByRide - facing.rideSeen : 0);
  return { at: feet, yaw, rideSeen: turnedByRide };
}
