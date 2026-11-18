//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A player's put goes only where the player could hand the piece: along a clear line from the point the crosshair is
// on to the room the piece would fill, which glass and walls stop, and onto a face only where the piece would stand.
// These tests show puts through glass and walls and balanced on edges refused; that a put aimed at a hint's lit copy
// goes where the copy is; and that a player can still make every put of a room's solution, aimed from somewhere the
// player can walk to. Solutions and recordings put pieces through the Sim, which knows nothing of this, so nothing else
// notices a put no player can make.
//
// The solution check runs on the rooms of those puts. `PLAYER_PUTS=all`, or a list of room ids, runs it on
// those instead, `PLAYER_PUTS_SHARD=k/n` on every nth of them from the kth, and `PLAYER_PUTS_OUT=<file>` adds what it
// found for each put to the file, a line of JSON each, with how hard each put a player can make is to make by hand: the
// turns of the piece it takes, and how far off its aim may be (see turnBudget and aimBudget).

import { beforeAll, describe, expect, it } from 'vitest';
import { appendFileSync } from 'node:fs';
import { defineRoom, part, describe as build, solutionOf, variantCount, type RoomFile } from '../src/core/builder.ts';
import { SEAT_CATCH, Sim, initPhysics, type Placement } from '../src/core/sim.ts';
import {
  IDENTITY, add, deg, length, normalize, quatAngle, quatAxisAngle, quatConj, quatFromEuler, quatMul, rotate, sub, type Quat, type Vec3,
} from '../src/core/math.ts';
import { ownAxisNearest, rollAxis, seatTurn, shapeSymmetry, tiltAxis, turnBetween, turnedOff } from '../src/core/orient.ts';
import { replay, strokeEye, walkThere } from '../src/core/replay.ts';
import type { RoomDesc, SolutionStep } from '../src/core/types.ts';
import { ROOMS, roomById } from '../src/rooms/index.ts';
import { buildView, type Lit } from '../src/view/scene.ts';
import { EYE, Player, type Aim, type Drop } from '../src/play/player.ts';
import { runOn } from '../src/play/agent.ts';
import { hint, playSolution, standingOf } from '../src/play/solution.ts';
import thickGlassShaft from './fixtures/drop-off-shaft-thick-glass.ts';

beforeAll(async () => {
  await initPhysics();
});

/**
 * A player in the room, without a page: the view's meshes are what the crosshair stops on, and `sync` moves them to
 * where the room has its bodies. The player listens to the window and the document, which node has not: they are
 * stood in for while it is made and only then, since Rapier fails if they are there when it steps.
 */
function playerIn(sim: Sim): { player: Player; sync: () => void } {
  const view = buildView(sim.desc);
  const listener = { addEventListener: () => {} };
  const globals = globalThis as Record<string, unknown>;
  globals.window = listener;
  globals.document = listener;
  let player: Player;
  try {
    player = new Player(listener as unknown as HTMLCanvasElement, sim.desc, view, () => sim);
  } finally {
    delete globals.window;
    delete globals.document;
  }
  const sync = () => {
    view.update(sim, 0);
    player.update(0);
  };
  sync();
  return { player, sync };
}

/** Stand at (x, z) and look at `at`: what the crosshair is on, and where a put would go. */
function lookFrom(player: Player, x: number, z: number, at: Vec3): { aim: Aim | null; drop: Drop | null } {
  player.x = x;
  player.z = z;
  player.lookAt(at);
  const aim = player.aim();
  return { aim, drop: player.drop(aim) };
}

/**
 * A put of a solution: its step (from 1), the piece, the point the solution puts it at and where it lands there, and
 * how the piece was turned as taken, before the solution turns it for the put.
 */
interface Put { step: number; piece: string; at: Vec3 | null; pose: Placement | null; taken: Quat }

/**
 * Play a room's solution as the tests do, with a player in the room, and hand each put to `before` with the piece in
 * hand, before it is made; stop there if `before` says so. After a take the room runs on to rest, as it does for a
 * player before the next action, so the put is looked for in the room the player would see.
 */
function playWithPlayer(room: RoomFile, variant: number, before: (put: Put, sim: Sim, player: Player) => boolean | void): void {
  const sim = new Sim(build(room, variant));
  const { player, sync } = playerIn(sim);
  const steps: SolutionStep[] = solutionOf(room, variant);
  for (const [index, s] of steps.entries()) {
    if ('click' in s) {
      const handle = sim.handle(s.click);
      for (let k = 0; k < Math.abs(s.times); k++) {
        sim.click(handle.id, s.times > 0 ? 1 : -1, 1);
        sim.settle(4);
      }
    } else if ('take' in s) {
      sim.take(s.take);
      runOn(sim, () => '');
    } else if ('put' in s) {
      const taken = sim.carriedRotation();
      const turn = s.rot && turnBetween(sim.carriedRotation(), quatFromEuler(s.rot));
      if (turn && turn.radians) sim.turnCarried(turn.radians, turn.axis);
      if (s.yaw) sim.turnCarried(deg(s.yaw));
      let at: Vec3 | null;
      if ('on' in s) {
        const centre = sim.position(s.on);
        at = sim.surfaceBelow(centre[0] + (s.offset?.[0] ?? 0), centre[2] + (s.offset?.[1] ?? 0), sim.bounds(s.on).max[1] + 0.05);
      } else at = s.at;
      sync();
      if (before({ step: index + 1, piece: s.put, at, pose: at && sim.placement(at), taken }, sim, player)) return;
      if (at) sim.place(at);
      sim.settle(6);
    } else if ('nudge' in s) {
      sim.nudge(s.nudge, s.by);
      sim.settle(4);
    } else if ('jab' in s || 'hook' in s) {
      const eye = strokeEye({ sim, stand: s.stand });
      const { from, dir } = sim.tools!.line(eye, Math.atan2(eye[0] - s.at[0], eye[2] - s.at[2]), s.at);
      sim.stroke('jab' in s ? 'push' : 'pull', from, dir, s.long ?? false);
      sim.settle(6);
    } else if ('walk' in s) {
      walkThere({ sim, at: s.walk });
      sim.settle(4);
    } else sim.run(s.wait);
  }
}

/** How far apart the places a player is tried standing at are, and the grid walked to find them (metres). */
const STAND_STEP = 0.2, WALK_STEP = 0.1;
/** The furthest from where a piece goes that a player is tried standing. */
const STAND_FAR = 5;
/** For the budget, from how many of the nearest places a put can be made from its aim is measured, the best kept. */
const BUDGET_STANDS = 4;
/** The steepest a player can look up or down (radians), as the mouse and an agent's turns allow. */
const PITCH = 1.2;

/** Where a player can walk to from where the room starts them, on a grid: a step at a time, as an agent walks. */
function walkable(player: Player, desc: RoomDesc): [number, number][] {
  const [startX, startZ] = desc.spawn.at;
  const cell = (x: number, z: number) => `${Math.round((x - startX) / WALK_STEP)},${Math.round((z - startZ) / WALK_STEP)}`;
  const seen = new Set([cell(startX, startZ)]);
  const queue: [number, number][] = [[startX, startZ]];
  for (let next = 0; next < queue.length; next++) {
    const [x, z] = queue[next];
    for (const [dx, dz] of [[WALK_STEP, 0], [-WALK_STEP, 0], [0, WALK_STEP], [0, -WALK_STEP]]) {
      if (seen.has(cell(x + dx, z + dz))) continue;
      player.x = x;
      player.z = z;
      if (!player.tryMove(dx, dz) || Math.abs(player.x - (x + dx)) > 1e-9 || Math.abs(player.z - (z + dz)) > 1e-9) continue;
      seen.add(cell(x + dx, z + dz));
      queue.push([x + dx, z + dz]);
    }
  }
  return queue;
}

/**
 * Points to aim at for a put landing at `pose`: the point the solution names, and the middle, top, origin and sides of
 * the room the piece fills there.
 */
function aimPoints(sim: Sim, named: Vec3, pose: Placement): Vec3[] {
  const box = sim.carriedBounds()!;
  const inBox = (...share: Vec3) => add(pose.at, rotate(pose.rot, [0, 1, 2].map((i) => box.min[i] + (box.max[i] - box.min[i]) * share[i]) as Vec3));
  return [named, inBox(0.5, 0.5, 0.5), inBox(0.5, 1, 0.5), pose.at, inBox(0, 0.5, 0.5), inBox(1, 0.5, 0.5), inBox(0.5, 0.5, 0), inBox(0.5, 0.5, 1)];
}

/** A turn a player gives the carried piece: from how it is turned, to how it is then. */
type TurnMove = (q: Quat) => Quat;

/**
 * The turns a player gives a carried piece facing `yaw`, each way, by `degrees` (15, or with Shift 90): about the
 * vertical (Z and X), and tilted (T and G) and rolled (V and B) about its own edge nearest the level axis across and
 * along the line of sight, as Player turns it.
 */
function turnMoves({ yaw, degrees }: { yaw: number; degrees: number }): TurnMove[] {
  const angle = deg(degrees);
  return [1, -1].flatMap((way) => [
    (q: Quat) => quatMul(quatAxisAngle([0, 1, 0], way * angle), q),
    (q: Quat) => quatMul(quatAxisAngle(ownAxisNearest({ rotation: q, axis: tiltAxis(yaw) }), way * angle), q),
    (q: Quat) => quatMul(quatAxisAngle(ownAxisNearest({ rotation: q, axis: rollAxis(yaw) }), way * angle), q),
  ]);
}

/** How many turns of the piece a search looks through, and how many in a row, before it gives up. */
const TURN_SEARCH = { states: 400_000, depth: 14 };

/**
 * The fewest of `moves` that take a piece turned `from` to a turn `takes` takes (none if it takes it as it is): how
 * many, the first turn reached that it takes, and the move that reached it. Null if none within TURN_SEARCH.
 */
function fewestTurns({ from, moves, takes }: { from: Quat; moves: TurnMove[]; takes: (q: Quat) => boolean }): { turns: number; at: Quat; last: TurnMove | null } | null {
  if (takes(from)) return { turns: 0, at: from, last: null };
  // Turns within about a degree of each other are one.
  const key = (q: Quat) => { const sign = q[3] < 0 ? -1 : 1; return q.map((v) => Math.round(v * sign * 100)).join(' '); };
  const seen = new Set([key(from)]);
  let frontier = [from];
  for (let depth = 1; depth <= TURN_SEARCH.depth && frontier.length; depth++) {
    const next: Quat[] = [];
    for (const q of frontier) for (const move of moves) {
      const turned = move(q);
      if (takes(turned)) return { turns: depth, at: turned, last: move };
      const k = key(turned);
      if (seen.has(k)) continue;
      seen.add(k);
      next.push(turned);
      if (seen.size > TURN_SEARCH.states) return null;
    }
    frontier = next;
  }
  return null;
}

/** How far (degrees) a loose put's piece may be off the turn the solution puts it in and still count as made so. */
const LOOSE_TOLERANCE = 20;

/**
 * Whether a put of `piece`, landing at `pose` (in a seat, or loose turned as the solution turns it, `solutionTurn`),
 * takes it turned `q`: as the seat does (see seatTurn), from where the seat's body is now, or within LOOSE_TOLERANCE of
 * the solution's turn, its solid's symmetry allowing.
 */
function putTakes({ sim, piece, pose, solutionTurn }: { sim: Sim; piece: string; pose: Placement; solutionTurn: Quat }): (q: Quat) => boolean {
  const symmetry = shapeSymmetry(sim.desc.bodies.find((b) => b.id === piece)!);
  if (!pose.seat) return (q) => turnedOff(q, solutionTurn, symmetry) <= deg(LOOSE_TOLERANCE);
  const def = sim.desc.seats.find((s) => s.id === pose.seat)!;
  if (def.orient === 'any' || def.orient === 'keep') return () => true;
  // The seat's body as it stands now, from as it was built: a seat is given as built, in the room's frame.
  const frame = def.body === null ? IDENTITY
    : quatMul(sim.rotation(def.body), quatConj(quatFromEuler(sim.desc.bodies.find((b) => b.id === def.body)!.rot)));
  const seatRot = quatMul(frame, quatFromEuler(def.rot));
  const spin = 'shape' in def.orient && def.orient.spin ? rotate(frame, normalize(def.orient.spin)) : undefined;
  return (q) => seatTurn(def, seatRot, q, symmetry, spin) !== null;
}

/**
 * How many of a piece's turns in a row, through `at` (a turn a put takes), the put takes, both ways along one of the
 * player's three turns (`moves`, each one way then the other, see turnMoves): along `along`, the turn that brought it
 * there, if known; else along whichever keeps it taken longest, but for a turn it is taken at all the way round (about
 * a seat's free line), which neither brings it in nor takes it out.
 */
function turnWindow({ at, moves, along, takes }: { at: Quat; moves: TurnMove[]; along?: TurnMove; takes: (q: Quat) => boolean }): number {
  const run = (move: TurnMove) => {
    let taken = 0, q = at;
    while (taken < 24) {
      q = move(q);
      if (!takes(q)) break;
      taken++;
    }
    return taken;
  };
  const ways = moves.length / 2;
  const through = (k: number) => 1 + run(moves[k]) + run(moves[(k + ways) % moves.length]);
  if (along) return through(moves.indexOf(along));
  const windows = moves.slice(0, ways).map((_, k) => through(k)).filter((window) => window < 49);
  return windows.length ? Math.max(...windows) : 49;
}

/** The rings aimed at round where a put was aimed (degrees off), and how many of eight round each must land. */
const AIM_RINGS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6], AIM_LANDS = 6;

/** What the aims that missed did, at the ring a put's aim window ends at: went into another seat, loose, or nowhere. */
type AimMisses = { seat: number; loose: number; nowhere: number };

/**
 * How far off (degrees) a put aimed from `stand` at `centre` may be and still land as it should (`lands`): the widest
 * ring round it at which, and at every ring inside it, at least AIM_LANDS of eight aims land, 0 if the nearest does not;
 * and what the aims that missed did at the ring past it.
 */
function aimWindow({ player, stand, centre, lands }: {
  player: Player; stand: { x: number; z: number }; centre: Vec3; lands: (drop: Drop | null) => boolean;
}): { degrees: number; misses: AimMisses } {
  lookFrom(player, stand.x, stand.z, centre);
  const { yaw, pitch } = player;
  let widest = 0;
  for (const ring of AIM_RINGS) {
    const misses: AimMisses = { seat: 0, loose: 0, nowhere: 0 };
    for (let k = 0; k < 8; k++) {
      const round = (k * Math.PI) / 4;
      const y = yaw + (deg(ring) * Math.cos(round)) / Math.cos(pitch), p = pitch + deg(ring) * Math.sin(round);
      const ahead: Vec3 = [-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)];
      const { drop } = lookFrom(player, stand.x, stand.z, [stand.x + 3 * ahead[0], player.eye + 3 * ahead[1], stand.z + 3 * ahead[2]]);
      if (lands(drop)) continue;
      misses[!drop ? 'nowhere' : drop.pose.seat ? 'seat' : 'loose']++;
    }
    if (8 - misses.seat - misses.loose - misses.nowhere < AIM_LANDS) return { degrees: widest, misses };
    widest = ring;
  }
  return { degrees: widest, misses: { seat: 0, loose: 0, nowhere: 0 } };
}

/** How hard a put a player can make is to make by hand: see turnBudget and aimBudget. */
interface PutBudget {
  turns: { plain: number | null; shift: number | null; window: number | null; solutionTaken: boolean };
  aim: {
    degrees: number; misses: AimMisses; looseDegrees?: number; catchDegrees?: number; distance: number; worked: number; tried: number;
    /** How many places it was measured from (see BUDGET_STANDS). */
    stands?: number;
  };
}

/**
 * Whether a put lands where the solution's does (at `pose`) for how far off its aim may be: within `within` of it, in
 * its seat or in another there (a stack of seats a tooth apart), or loose if the solution's is loose.
 */
const landsNear = ({ pose, within }: { pose: Placement; within: number }) => (drop: Drop | null): boolean =>
  !!drop && ((!!pose.seat && drop.pose.seat === pose.seat) || (!!drop.pose.seat === !!pose.seat && length(sub(drop.pose.at, pose.at)) <= within));

/**
 * The turns a put a player can make from `stand` (looking at `aimed`) asks of the piece: the fewest from how it was
 * taken to a turn the put takes, plain (15 degrees) and with Shift's quarter turns as well, each counting one, turned
 * facing as the player faces there, the plain count null past TURN_SEARCH; and how many plain turns in a row the put
 * takes through the first turn it takes on the way (`window`, see turnWindow), as a swipe goes on through them.
 * Whether the put takes the solution's own turn says the reckoning agrees with the room's.
 */
function turnBudget({ sim, player, stand, aimed, piece, pose, taken }: {
  sim: Sim; player: Player; stand: { x: number; z: number }; aimed: Vec3; piece: string; pose: Placement; taken: Quat;
}): PutBudget['turns'] {
  lookFrom(player, stand.x, stand.z, aimed);
  const yaw = player.yaw, solutionTurn = sim.carriedRotation();
  const takes = putTakes({ sim, piece, pose, solutionTurn });
  const plainMoves = turnMoves({ yaw, degrees: 15 });
  const plain = fewestTurns({ from: taken, moves: plainMoves, takes });
  const shift = fewestTurns({ from: taken, moves: [...plainMoves, ...turnMoves({ yaw, degrees: 90 })], takes });
  // Through the first turn the put takes on the way there, plain; or, past the search, with Shift.
  const window = plain?.last ? turnWindow({ at: plain.at, moves: plainMoves, along: plain.last, takes })
    : shift?.turns ? turnWindow({ at: shift.at, moves: plainMoves, takes }) : null;
  return { plain: plain?.turns ?? null, shift: shift?.turns ?? null, window, solutionTaken: takes(solutionTurn) };
}

/**
 * How far off a put a player can make from `stand` may be aimed: the widest window round any of the points aimed at
 * there that land it (see aimWindow), landing within 3 cm of where the solution's does (see landsNear), with what the
 * aims just past it did (`misses`), and for a loose put within 6 cm too (`looseDegrees`), as an outline allows; for a
 * seat, the angle its catch spans from the eye (`catchDegrees`); how far the eye is from where it goes; and how many of
 * the points aimed at there landed it as the check asks (`lands`).
 */
function aimBudget({ sim, player, stand, at, pose, lands }: {
  sim: Sim; player: Player; stand: { x: number; z: number }; at: Vec3; pose: Placement; lands: (drop: Drop | null) => boolean;
}): PutBudget['aim'] {
  const distance = length(sub(pose.at, [stand.x, player.eye, stand.z]));
  const centres = aimPoints(sim, at, pose)
    .filter((target) => Math.abs(Math.atan2(target[1] - EYE, Math.hypot(target[0] - stand.x, target[2] - stand.z))) <= PITCH);
  const worked = centres.filter((target) => lands(lookFrom(player, stand.x, stand.z, target).drop));
  const seat = pose.seat && sim.desc.seats.find((s) => s.id === pose.seat)!;
  const widest = (within: number) => worked.map((centre) => aimWindow({ player, stand, centre, lands: landsNear({ pose, within }) }))
    .reduce((best, window) => (window.degrees > best.degrees ? window : best), { degrees: 0, misses: { seat: 0, loose: 0, nowhere: 8 } });
  const near = widest(0.03);
  return {
    degrees: near.degrees, misses: near.misses,
    ...(seat ? { catchDegrees: (Math.atan2(Math.min(seat.radius, SEAT_CATCH), distance) * 180) / Math.PI } : { looseDegrees: widest(0.06).degrees }),
    distance, worked: worked.length, tried: centres.length,
  };
}

/** What the solution check found for a put. */
interface PutCheck {
  room: string;
  variant: number;
  step: number;
  piece: string;
  seat?: string;
  /** Whether a player could make it, and if so from where: standing at (x, z), looking at `aim`. */
  ok: boolean;
  from?: { x: number; z: number; aim: Vec3 };
  /** If not, why not, and how near the nearest loose put a player could make came (metres). */
  why?: string;
  nearest?: number;
  /** How many aims were tried. */
  tries: number;
  /** Asked for, of a put a player can make: how hard it is to make by hand (see turnBudget and aimBudget). */
  turns?: PutBudget['turns'];
  aim?: PutBudget['aim'];
}

/**
 * Whether a player could make each put of a room's solution: standing somewhere they can walk to, nearest first, and
 * looking at a point of where the piece goes (see aimPoints), the put lands as the solution's does: in its seat, or
 * loose within 3 cm of it. With `budget`, how hard each it can make is to make by hand: its turns as from
 * the nearest place it can be made from, and its aim from whichever of the BUDGET_STANDS nearest gives it the most room.
 */
function checkPuts(room: RoomFile, variant: number, { budget = false }: { budget?: boolean } = {}): PutCheck[] {
  const checks: PutCheck[] = [];
  playWithPlayer(room, variant, ({ step, piece, at, pose, taken }, sim, player) => {
    const check: PutCheck = { room: room.id, variant, step, piece, seat: pose?.seat, ok: false, tries: 0 };
    checks.push(check);
    if (!at || !pose) {
      check.why = "the solution's own put is refused";
      return;
    }
    const lands = (drop: Drop | null) => !!drop && (pose.seat ? drop.pose.seat === pose.seat : !drop.pose.seat && length(sub(drop.pose.at, pose.at)) <= 0.03);
    const squares = new Set<string>();
    const stands = walkable(player, sim.desc)
      .map(([x, z]) => ({ x, z, far: Math.hypot(x - pose.at[0], z - pose.at[2]) }))
      .filter((stand) => stand.far <= STAND_FAR)
      .sort((a, b) => a.far - b.far)
      // One place in each STAND_STEP square.
      .filter((stand) => {
        const square = `${Math.floor(stand.x / STAND_STEP)},${Math.floor(stand.z / STAND_STEP)}`;
        if (squares.has(square)) return false;
        squares.add(square);
        return true;
      });
    let nearest = Infinity;
    // For the budget, the first few places it can be made from, nearest first, and the first aim there that makes it.
    const madeFrom: { stand: { x: number; z: number }; aimed: Vec3 }[] = [];
    search: for (const stand of stands) {
      for (const target of aimPoints(sim, at, pose)) {
        if (Math.abs(Math.atan2(target[1] - EYE, Math.hypot(target[0] - stand.x, target[2] - stand.z))) > PITCH) continue;
        check.tries++;
        const { aim, drop } = lookFrom(player, stand.x, stand.z, target);
        if (!aim || !drop) continue;
        if (lands(drop)) {
          if (!check.ok) check.from = { x: stand.x, z: stand.z, aim: target };
          check.ok = true;
          madeFrom.push({ stand, aimed: target });
          if (!budget || madeFrom.length >= BUDGET_STANDS) break search;
          continue search;
        }
        if (!pose.seat && !drop.pose.seat) nearest = Math.min(nearest, length(sub(drop.pose.at, pose.at)));
      }
    }
    if (budget && madeFrom.length) {
      // The turns as from the nearest; the aim from whichever of them gives it the most room.
      check.turns = turnBudget({ sim, player, ...madeFrom[0], piece, pose, taken });
      const aims = madeFrom.map(({ stand }) => aimBudget({ sim, player, stand, at, pose, lands }));
      const room = (aim: PutBudget['aim']) => (pose.seat ? aim.degrees : aim.looseDegrees ?? aim.degrees);
      check.aim = { ...aims.reduce((most, aim) => (room(aim) > room(most) ? aim : most)), stands: aims.length };
    }
    if (!check.ok) check.why = stands.length ? 'no aim from anywhere a player can stand puts it there' : 'nowhere to stand within reach';
    if (!check.ok && nearest < Infinity) check.nearest = nearest;
    [player.x, player.z] = sim.desc.spawn.at;
  });
  return checks;
}

describe('a put through glass or a wall', () => {
  it('in Drop-off shaft with thick front glass goes onto the deck only through the open window', () => {
    // At the top the bars go onto the deck through the window: the room's own solution, made by a player.
    expect(checkPuts(thickGlassShaft, 0).filter((c) => !c.ok)).toEqual([]);
    // Parked below the window with its shutter down. In this build the front glass is 2 cm thick and the deck stands
    // 21.5 cm behind it: a bar aimed at the glass in front of the deck going onto the deck would let the platform be
    // loaded a bar at a time and the stacking skipped. From places all round the front of the shaft, aimed all over the
    // glass round the deck, it does not.
    const sim = new Sim(build(thickGlassShaft));
    const { player, sync } = playerIn(sim);
    const open = sim.position('shutter')[1];
    for (let k = 0; k < 4; k++) {
      sim.click(sim.handle('crank').id, 1);
      sim.settle(4);
    }
    sim.take('short bar');
    runOn(sim, () => '');
    sync();
    // The shutter has come down 30 cm, onto its stops.
    expect(open - sim.position('shutter')[1]).toBeCloseTo(0.3, 2);
    const glass = new Set(sim.desc.bodies.filter((b) => b.role === 'glass').map((b) => b.id));
    const deck = sim.openSeats().find((s) => s.id === 'deck')!;
    const front = -2.06;
    let onGlass = 0;
    for (let x = -0.6; x <= 0.61; x += 0.3) for (let z = -1.6; z <= -0.59; z += 0.25) {
      for (let dx = -0.3; dx <= 0.31; dx += 0.1) for (let dy = -0.3; dy <= 0.31; dy += 0.1) {
        const { aim, drop } = lookFrom(player, x, z, [deck.at[0] + dx, deck.at[1] + dy, front]);
        if (!aim?.body || !glass.has(aim.body)) continue;
        onGlass++;
        expect(drop?.pose.seat).not.toBe('deck');
      }
    }
    expect(onGlass).toBeGreaterThan(200);
    // A click there puts nothing down.
    lookFrom(player, 0, -1.4, [0, deck.at[1], front]);
    expect(player.click(-1, false)?.ok).toBe(false);
    expect(sim.held()).toBe('short bar');
  });

  // Puts a put with no line of sight to check would make in these rooms, found by aiming from places a player can walk
  // to at a step of the room's solution, with the piece the solution has in hand there.
  const behind = [
    { room: 'hanging-cups', step: 3, stand: [0.85, 0.05], look: [0.85, 0.529, -1.91], on: 'cabinet', went: 'onto the floor behind its glass' },
    { room: 'counterweight-first', step: 2, stand: [-0.75, 0.5], look: [0.619, 0.177, -2.575], on: 'shaft', went: 'into a seat inside its glass' },
    { room: 'carry-the-one', step: 2, stand: [-0.35, -0.85], look: [-0.35, 0.578, -2.72], on: 'case', went: 'behind its front' },
    { room: 'carry-the-one', step: 2, stand: [-0.35, -0.85], look: [-0.35, 1.022, -2.72], on: 'case', went: "into funnel 2's mouth behind its front" },
    { room: 'load-the-drivers', step: 2, stand: [-1.5, 1.45], look: [-1.5, 0.788, -0.469], on: 'cart', went: 'into the rear tray under the cab roof' },
    { room: 'ball-clock', step: 2, stand: [-0.05, -0.95], look: [-0.367, 0.955, -2.441], on: 'pane', went: 'behind it' },
  ] as const;

  it.each(behind)('in $room, aimed at the $on, does not go $went', ({ room, step, stand, look, on }) => {
    let looked = false;
    playWithPlayer(roomById(room)!, 0, (put, _sim, player) => {
      if (put.step !== step) return false;
      const { aim, drop } = lookFrom(player, stand[0], stand[1], [...look]);
      expect(aim?.body).toBe(on);
      expect(drop).toBeNull();
      looked = true;
      return true;
    });
    expect(looked).toBe(true);
  });

  it('in Form board, aimed at the shut lid, does not go in through its glass', () => {
    // A piece carried to the frame with its glass lid shut and aimed at the lid's glass from in front of the bench: the
    // frame's seats lie under the glass, near the crosshair, and none of them may take the piece through it.
    const sim = new Sim(build(roomById('form-board')!, 0));
    const { player, sync } = playerIn(sim);
    sim.click(sim.handle('lid').id, 1, 3);
    sim.settle(4);
    sim.take('red piece');
    runOn(sim, () => '');
    sync();
    const lidFace = 0.837;
    let onLid = 0;
    for (let dx = -0.06; dx <= 0.061; dx += 0.02) for (let dz = -0.06; dz <= 0.061; dz += 0.02) {
      const { aim, drop } = lookFrom(player, 0.45, -0.75, [0.45 + dx, lidFace + 0.006, -1.4 + dz]);
      if (aim?.body !== 'lid') continue;
      onLid++;
      expect(drop === null || drop.pose.at[1] > lidFace).toBe(true);
    }
    expect(onLid).toBeGreaterThan(30);
  });
});

describe('a piece put on a face', () => {
  it('is not set down on a thin wall top it would only balance on, but is on the floor beside it', () => {
    const room = defineRoom({
      id: 'thin-wall', title: 'thin wall', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
      spawn: { at: [0, 2], look: [0, 0.5, 0] },
      build(r) {
        r.box({ name: 'wall', at: [0, 0.4, 0], size: [2, 0.8, 0.015], fixed: true });
        r.box({ name: 'block', at: [2, 0.05, 2], size: [0.2, 0.1, 0.2], carry: true });
      },
    });
    const sim = new Sim(build(room));
    const { player, sync } = playerIn(sim);
    sim.take('block');
    runOn(sim, () => '');
    sync();
    const top = lookFrom(player, 0, 1.2, [0, 0.8, 0]);
    expect(top.aim?.body).toBe('wall');
    expect(top.aim!.normal[1]).toBeGreaterThan(0.6);
    expect(top.drop).toBeNull();
    // The sim would set it there, balanced, so the click is refused before it is asked.
    expect(sim.placement(top.aim!.point)).not.toBeNull();
    expect(player.click(-1, false)?.ok).toBe(false);
    expect(sim.held()).toBe('block');
    expect(lookFrom(player, 0, 1.2, [0, 0, 0.5]).drop?.pose.at[1]).toBeCloseTo(0.053, 2);
  });

  // A slab carried standing, tipped part way off upright, aimed at open floor, would have balanced on an edge of its
  // foot, and was refused (Leaning pair's slab B, four times, carried turned so): it is laid down on its face there,
  // unless it must stand as carried. The slab is Leaning pair's, 7 cm thick, 60 cm wide and 1.18 m long, its origin at
  // its foot.
  const tippedSlab = ({ standsAsCarried }: { standsAsCarried: boolean }) => {
    const room = defineRoom({
      id: 'tipped-slab', title: 'tipped slab', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
      spawn: { at: [0, 2], look: [0, 0, 0] },
      build(r) {
        r.body({
          name: 'slab', at: [2, 0.035, 2], rot: [0, 90, 90], carry: true, standsAsCarried,
          parts: [part.hull([[-0.035, 0], [0.035, 0], [0.035, 1.18], [-0.035, 1.18]].flatMap(([x, y]) => [[x, y, -0.3], [x, y, 0.3]] as Vec3[]))],
        });
      },
    });
    const sim = new Sim(build(room));
    const { player, sync } = playerIn(sim);
    sim.take('slab');
    // Carried tipped part way, as a person may carry it.
    const asCarried = [0.11, 0.07, 0.26, 0.96], size = Math.hypot(...asCarried);
    const carried = asCarried.map((component) => component / size) as Quat;
    const { axis, radians } = turnBetween(sim.carriedRotation(), carried);
    sim.turnCarried(radians, axis);
    runOn(sim, () => '');
    sync();
    return { sim, player };
  };

  it('tipped part way onto its edge and aimed at open floor, is laid down on its face there', () => {
    const { sim, player } = tippedSlab({ standsAsCarried: false });
    const { aim, drop } = lookFrom(player, 0, 1.2, [0, 0, 0]);
    expect(aim?.normal[1]).toBeGreaterThan(0.6);
    expect(drop?.turn).toBeDefined();
    expect(player.click(-1, false)?.ok).toBe(true);
    expect(sim.held()).toBeNull();
    sim.run(2);
    // Its thin axis, its own x, stands upright: it lies on its broad face, within a few degrees of flat, not on its foot.
    expect(Math.abs(rotate(sim.rotation('slab'), [1, 0, 0])[1])).toBeGreaterThan(0.99);
    expect(sim.position('slab')[1]).toBeLessThan(0.06);
  });

  it('tipped part way onto its edge, one that must stand as carried is refused there, as every piece once was', () => {
    const { sim, player } = tippedSlab({ standsAsCarried: true });
    expect(lookFrom(player, 0, 1.2, [0, 0, 0]).drop).toBeNull();
    expect(player.click(-1, false)?.ok).toBe(false);
    expect(sim.held()).toBe('slab');
  });

  // Aimed at an edge, the piece goes where it stands: in from the edge, or nowhere, never with its middle over the
  // crosshair and half of it out past the edge.
  const edges = [
    { room: 'low-side', step: 2, stand: [1.2, 3.05], look: [-0.864, 0.741, 1.192], on: 'body11', was: [-0.864, 0.749, 1.192] },
    { room: 'glass-ballast', step: 2, stand: [1, 2.4], look: [1, 0.6, 0.938], on: 'shelf', was: [1, 0.703, 0.938] },
    { room: 'hanging-cups', step: 3, stand: [1.15, -0.25], look: [-1.205, 0.759, -1.61], on: 'bench', was: [-1.205, 0.802, -1.61] },
  ] as const;

  it.each(edges)('in $room, aimed at the edge of the $on, is set down clear of the edge', ({ room, step, stand, look, on, was }) => {
    let looked = false;
    playWithPlayer(roomById(room)!, 0, (put, _sim, player) => {
      if (put.step !== step) return false;
      const { aim, drop } = lookFrom(player, stand[0], stand[1], [...look]);
      expect(aim?.body).toBe(on);
      if (drop) expect(length(sub(drop.pose.at, [...was]))).toBeGreaterThan(0.01);
      looked = true;
      return true;
    });
    expect(looked).toBe(true);
  });

  it('is set down where aimed if it would fall over at once there, as Ramp and bin\'s board falls flat on the floor', () => {
    // Taken from where it leans on the wall, the board keeps its 30 degrees of tilt, so on open floor nothing holds it
    // up past its lower edge and no spot nearby lets it stand: it is let go where aimed, and lies down flat.
    let looked = false;
    playWithPlayer(roomById('ramp-and-bin')!, 0, (put, sim, player) => {
      if (put.step !== 2) return false;
      const { drop } = lookFrom(player, 0.1, 2.4, put.at!);
      expect(drop).not.toBeNull();
      expect(length(sub(drop!.pose.at, put.pose!.at))).toBeLessThan(0.03);
      expect(player.click(-1, false)?.ok).toBe(true);
      sim.settle(6);
      const [, , , w] = sim.rotation('board');
      expect(2 * Math.acos(Math.min(1, Math.abs(w)))).toBeLessThan(deg(5));
      looked = true;
      return true;
    });
    expect(looked).toBe(true);
  });
});

// A hint's lit copy is see-through, so a put aimed at it would go to whatever lies behind it: past a copy on a floor
// some way beyond it, and past a copy on a narrow top to the floor or the wall beyond, or nowhere. In Capstones the
// 20 cm beam aimed through its lit copy on the left pillar would be refused, and in Crossing trestles the tall block
// aimed at its copy on its pedestal would land on the floor behind it. Aimed at the copy, a put goes where the copy
// is; anywhere else, it goes as any put does.
describe('a put aimed at the lit copy a hint shows', () => {
  /**
   * At a step of a room's solution, with the piece in hand and the hint a person would be given there, which shows a copy
   * of it: hand the copy, and the middle of the room it fills, to `look`.
   */
  function atCopy({ room, step, look }: { room: string; step: number; look: (shown: { sim: Sim; player: Player; copy: NonNullable<Lit['put']>; middle: Vec3 }) => void }): void {
    const file = roomById(room)!;
    const solution = playSolution(build(file, 0), solutionOf(file, 0));
    let looked = false;
    playWithPlayer(file, 0, (put, sim, player) => {
      if (put.step !== step) return false;
      const shown = hint(solution, sim.desc, standingOf(sim, true));
      expect(shown.say).toBe('Put it where the lit copy is.');
      const copy = shown.lit!.put!;
      const box = sim.carriedBounds()!;
      const middle = add(copy.at, rotate(copy.rot, [0, 1, 2].map((i) => (box.min[i] + box.max[i]) / 2) as Vec3));
      look({ sim, player, copy, middle });
      player.hintCopy = null;
      looked = true;
      return true;
    });
    expect(looked).toBe(true);
  }

  // Without the copy, a put aimed at it goes by what the crosshair is on behind it (`alone: 'astray'`); in Capstones
  // the seats on a pillar's top and a beam's end take it there too (`alone: 'seated'`).
  const copies = [
    { room: 'capstones', step: 4, stand: [0.75, 2.48], piece: 'the 20 cm beam onto the left pillar', alone: 'seated' },
    { room: 'capstones', step: 6, stand: [0.75, 2.48], piece: "the left capstone onto the beam's end", alone: 'seated' },
    { room: 'crossing-trestles', step: 10, stand: [0.3, 2.3], piece: 'the tall block onto its pedestal', alone: 'astray' },
  ] as const;

  it.each(copies)('in $room, with $piece, goes where the copy is', ({ room, step, stand, alone }) => {
    atCopy({ room, step, look: ({ player, copy, middle }) => {
      // Without it, the put goes by what the crosshair is on behind the copy: nowhere, or well away from it; or, where
      // a seat takes the piece there, into the seat.
      const behind = lookFrom(player, stand[0], stand[1], middle);
      if (alone === 'seated') expect(behind.drop?.pose.seat && length(sub(behind.drop.pose.at, copy.at)) < 0.01).toBe(true);
      else expect(behind.drop === null || length(sub(behind.drop.pose.at, copy.at)) > 0.15).toBe(true);
      player.hintCopy = copy;
      const into = lookFrom(player, stand[0], stand[1], middle);
      expect(into.drop).not.toBeNull();
      expect(length(sub(into.drop!.pose.at, copy.at))).toBeLessThan(0.01);
      // And a click puts it there.
      expect(player.click(-1, false)?.ok).toBe(true);
    } });
  });

  it("in Slabs and plinths goes into the copy's socket, not the one whose point is nearer the line of sight", () => {
    atCopy({ room: 'leaning-pair', step: 2, look: ({ player, copy, middle }) => {
      expect(lookFrom(player, -1, 2, middle).drop?.pose.seat).toBe('socket 2');
      player.hintCopy = copy;
      expect(lookFrom(player, -1, 2, middle).drop?.pose.seat).toBe('socket 1');
    } });
  });

  it('goes as it did aimed anywhere but the copy, or carrying another piece', () => {
    atCopy({ room: 'capstones', step: 6, look: ({ player, copy, middle }) => {
      const without = (target: Vec3) => {
        player.hintCopy = null;
        const { drop } = lookFrom(player, 0.75, 2.48, target);
        player.hintCopy = copy;
        return drop;
      };
      // On the floor a metre from the copy.
      const floor: Vec3 = [middle[0] + 1, 0, middle[2] + 0.5];
      expect(without(floor)).not.toBeNull();
      expect(lookFrom(player, 0.75, 2.48, floor).drop).toEqual(without(floor));
      // A copy of another piece.
      player.hintCopy = { ...copy, body: 'middle capstone' };
      const other = lookFrom(player, 0.75, 2.48, middle).drop;
      expect(other).toEqual(without(middle));
    } });
  });

  // The hint says to turn the piece as the copy is turned and put it there: a put at the copy does both. A capstone
  // carried tilted, as it is taken where it had fallen, would on the beam's end stand on its edge and be refused.
  it('turns a piece carried turned otherwise as the copy is, and puts it there', () => {
    atCopy({ room: 'capstones', step: 6, look: ({ sim, player, copy, middle }) => {
      sim.turnCarried(Math.PI / 6, [1, 0, 0]);
      player.hintCopy = copy;
      const { drop } = lookFrom(player, 0.75, 2.48, middle);
      expect(drop?.turn).toEqual(copy.rot);
      expect(length(sub(drop!.pose.at, copy.at))).toBeLessThan(0.01);
      expect(player.click(-1, false)?.ok).toBe(true);
      expect(quatAngle(sim.rotation('left capstone'), copy.rot)).toBeLessThan(deg(1));
    } });
  });
});

// A put at a seat that would take the piece turned right, but not as it is turned, says so (`wrong way round`), not
// only that there is nothing to set it on there, or that it does not fit: in Sledge and winch and Thin cord hoist, a
// piece a quarter or a half turn off.
describe('a put at a seat that would take the piece turned right', () => {
  /**
   * At a put of a room's solution (`step`, from 1) on its first variant, the piece in hand turned as the solution turns
   * it, the player standing where the solution check found the put can be made from, looking where it aimed: hand the
   * room, the player, the seat and where they stand to `look`.
   */
  function atPut({ room, step, look }: { room: string; step: number; look: (at: { sim: Sim; player: Player; seat: string; from: NonNullable<PutCheck['from']> }) => void }): void {
    const file = roomById(room)!;
    const check = checkPuts(file, 0).find((found) => found.step === step)!;
    expect(check.ok).toBe(true);
    let looked = false;
    playWithPlayer(file, 0, (put, sim, player) => {
      if (put.step !== step) return false;
      look({ sim, player, seat: check.seat!, from: check.from! });
      looked = true;
      return true;
    });
    expect(looked).toBe(true);
  }

  it('in Thin cord hoist says it goes in turned another way, at every eye alike, and takes it a little off', () => {
    atPut({ room: 'thin-cord-hoist', step: 4, look: ({ sim, player, seat, from }) => {
      expect(lookFrom(player, from.x, from.z, from.aim).drop?.pose.seat).toBe(seat);
      // Lying on its side again, as it is taken.
      sim.turnCarried(Math.PI / 2, [0, 0, 1]);
      const eyes = sim.refusingSeats().filter((s) => s.id.includes('eye') && s.reason === 'wrong way round');
      expect(eyes.length).toBe(3);
      for (const eye of eyes) {
        expect(lookFrom(player, from.x, from.z, eye.at).drop).toBeNull();
        expect(player.click(-1, false)).toEqual({ ok: false, reason: 'wrong way round' });
      }
      // 30 degrees off hanging straight it goes in, set straight; 50 off it does not.
      sim.turnCarried(-deg(60), [0, 0, 1]);
      expect(lookFrom(player, from.x, from.z, from.aim).drop?.pose.seat).toBe(seat);
      sim.turnCarried(deg(20), [0, 0, 1]);
      expect(lookFrom(player, from.x, from.z, from.aim).drop).toBeNull();
    } });
  });

  it("in Thin cord hoist hangs the snap hook in the eye a hint's lit copy is in, turning it as the copy is", () => {
    // Not Sledge and winch's, whose eyes take its hook however it is turned.
    atPut({ room: 'thin-cord-hoist', step: 4, look: ({ sim, player, seat, from }) => {
      const file = roomById('thin-cord-hoist')!;
      const copy = hint(playSolution(build(file, 0), solutionOf(file, 0)), sim.desc, standingOf(sim, true)).lit!.put!;
      expect(copy.body).toBe('snap hook');
      // Lying on its side, as it is taken: the eye says so, and so does the player.
      sim.turnCarried(Math.PI / 2, [0, 0, 1]);
      const eye = sim.refusingSeats().find((s) => s.id === seat && s.reason === 'wrong way round')!;
      expect(lookFrom(player, from.x, from.z, eye.at).drop).toBeNull();
      expect(player.click(-1, false)).toEqual({ ok: false, reason: 'wrong way round' });
      // With the copy lit the put turns it and hangs it there.
      player.hintCopy = copy;
      const { drop } = lookFrom(player, from.x, from.z, copy.at);
      expect(drop?.turn).toEqual(copy.rot);
      expect(drop?.pose.seat).toBe(seat);
      expect(player.click(-1, false)?.ok).toBe(true);
      expect(sim.seated(seat)).toBe('snap hook');
    } });
  });

  // In Loading bay hoist, a hook aimed at a ring its rope falls a metre short of, or at a ring another hook is in, is
  // told so, not only that there is nothing to set it on, or that it goes only in its place, which would leave a player
  // turning the hook over and over.
  it('says when the seat is taken, or out of reach of the piece\'s cable, whatever the turn', () => {
    // Bench jack: each housing's socket is two seats at one place, one for each way round. With the first cartridge in
    // the intake housing, the seat for the other way round there is taken too, though the second cartridge is carried
    // on end, as it stood in the stand, not lying as either seat takes it.
    const benchJack = roomById('bench-jack')!;
    const bench = new Sim(build(benchJack, 0));
    replay(bench, solutionOf(benchJack, 0).slice(0, 2));
    bench.take('cartridge 2');
    const socket = bench.refusingSeats().find((s) => s.id.startsWith('intake housing') && bench.seated(s.id) === null)!;
    expect(socket.reason).toBe('taken');
    expect(bench.place(socket.at)).toEqual({ ok: false, reason: 'taken', flash: 'cartridge 2' });
    // Sledge and winch: the hook reaches the variant's eye only once the winch has paid out three clicks.
    const file = roomById('sledge-and-winch')!;
    const put = solutionOf(file, 0).find((s) => 'put' in s && s.put === 'hook') as Extract<SolutionStep, { put: string }> & { at: Vec3 };
    const sledge = new Sim(build(file, 0));
    sledge.take('hook');
    // The seat nearest where the solution puts it: the variant's eye.
    const eyeAt = () => sledge.refusingSeats().sort((a, b) => length(sub(a.at, put.at)) - length(sub(b.at, put.at)))[0];
    expect(eyeAt()?.reason).toBe('cable short');
    expect(sledge.place(eyeAt()!.at)).toEqual({ ok: false, reason: 'cable short', flash: 'hook' });
    // Turned right it is still out of reach.
    const turn = turnBetween(sledge.carriedRotation(), quatFromEuler(put.rot!));
    sledge.turnCarried(turn.radians, turn.axis);
    expect(eyeAt()?.reason).toBe('cable short');
  });

  /**
   * A socket on a bench, a rod beside it that a click runs through the socket's room, a wall behind, and two pieces: a
   * block the socket takes, and a peg that goes only into its place.
   */
  const inTheWay = defineRoom({
    id: 'in-the-way', title: 'in the way', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
    spawn: { at: [0, 1.5], look: [0, 0.8, 0] },
    build(r) {
      const bench = r.box({ name: 'bench', at: [0, 0.4, 0], size: [1.2, 0.8, 0.6], fixed: true });
      const rod = r.box({ name: 'rod', at: [0.4, 0.85, 0], size: [0.03, 0.03, 0.3], mass: 0.5 });
      r.slide(bench, rod, { at: [0.4, 0.85, 0], axis: [1, 0, 0], stops: [0, -0.4], handle: { name: 'rod', at: [0, 0, 0.16], normal: [0, 0, 1] } });
      // Kept off the bench but for its socket, so a put there goes nowhere else.
      const block = r.box({ name: 'block', at: [1.5, 0.05, 1], size: [0.1, 0.1, 0.1], mass: 0.5, carry: true, seatsOnly: true });
      r.seat({ name: 'socket', body: bench, at: [0, 0.85, 0], accepts: [block] });
      r.box({ name: 'peg', at: [-1.5, 0.05, 1], size: [0.06, 0.1, 0.06], mass: 0.2, carry: true, seatsOnly: 'strict' });
      r.box({ name: 'wall', at: [0, 1, -1.5], size: [3, 2, 0.1], fixed: true });
      r.goal(() => false);
    },
  });

  it('says when something else stands in the room the piece would fill, as a moving part of the room', () => {
    // Fire curtain: the trip rod stands in the journal's place while the curtain is off its sill, and a worm aimed there
    // is told so, not that it goes only in its place.
    const sim = new Sim(build(inTheWay));
    sim.settle(1);
    sim.take('block');
    expect(sim.openSeats().map((s) => s.id)).toContain('socket');
    sim.click(sim.handle('rod').id, 1);
    sim.settle(2);
    const socket = sim.refusingSeats().find((s) => s.id === 'socket');
    expect(socket?.reason).toBe('in the way');
    expect(sim.place(socket!.at)).toEqual(expect.objectContaining({ ok: false, reason: 'in the way' }));
    // So the player says, aimed at the socket.
    const { player, sync } = playerIn(sim);
    sync();
    lookFrom(player, 0, 1, socket!.at);
    expect(player.click(-1, false)).toEqual(expect.objectContaining({ ok: false, reason: 'in the way' }));
    expect(sim.held()).toBe('block');
  });

  it('says a piece that goes only into its place goes only there, aimed at a wall too', () => {
    // Sawpit: a boat hook aimed at a wall is told it goes only into its place, not that there is nothing to set it on.
    const sim = new Sim(build(inTheWay));
    sim.settle(1);
    sim.take('peg');
    const { player, sync } = playerIn(sim);
    sync();
    const { aim } = lookFrom(player, 0, 0.5, [0, 1.2, -1.45]);
    expect(aim?.body).toBe('wall');
    expect(player.click(-1, false)).toEqual({ ok: false, reason: 'seats only' });
    // A piece that may go down loose still says there is nothing to set it on, on a wall.
    expect(sim.place([-1.5, 0, 1]).ok).toBe(false);
    const other = new Sim(build(inTheWay));
    other.settle(1);
    other.take('block');
    const second = playerIn(other);
    second.sync();
    lookFrom(second.player, 0, 0.5, [0, 1.2, -1.45]);
    expect(second.player.click(-1, false)).toEqual({ ok: false, reason: 'no surface' });
  });

  it('says nothing is in the way of a piece a seat sets as carried, where it fits as carried', () => {
    // Sea chest: the rod carried on the chest's diagonal and tipped 30 degrees, as it goes in, put aimed just off where
    // it goes in, is not said to be in the way of the chest's walls, its red copy lying in the chest just as it goes
    // in: the walls are tried against the rod as carried, not at the seat's own turn, flat along the room's x, where no
    // put sets it.
    const sim = new Sim(build(roomById('sea-chest')!, 0));
    sim.settle(1);
    sim.take('curtain rod');
    const tipped = turnBetween(sim.carriedRotation(), quatFromEuler([0, 45, 30]));
    sim.turnCarried(tipped.radians, tipped.axis);
    expect(sim.refusingSeats().filter((seat) => seat.id === 'in the chest')).toEqual([]);
    const { player, sync } = playerIn(sim);
    sync();
    lookFrom(player, -0.32, 0.12, [0.7, 0.17, -0.87]);
    expect(player.click(-1, false)?.reason).not.toBe('in the way');
    expect(sim.held()).toBe('curtain rod');
    // Laid flat along the diagonal, the trap, its ends reach through the walls, and so the chest says.
    const flat = turnBetween(sim.carriedRotation(), quatFromEuler([0, 45, 0]));
    sim.turnCarried(flat.radians, flat.axis);
    expect(sim.refusingSeats().find((seat) => seat.id === 'in the chest')?.reason).toBe('in the way');
  });

  it('puts a piece into a free seat that takes it where it would be drawn red, aimed just off the seat', () => {
    // Sea chest: aimed at the chest's back wall, the rod carried just as it goes in is drawn red 6.8 cm from where the
    // chest takes it, turned just so; a put there goes in, as one aimed a little lower snaps in just there.
    const sim = new Sim(build(roomById('sea-chest')!, 0));
    sim.settle(1);
    sim.take('curtain rod');
    const tipped = turnBetween(sim.carriedRotation(), quatFromEuler([0, 45, 30]));
    sim.turnCarried(tipped.radians, tipped.axis);
    const { player, sync } = playerIn(sim);
    sync();
    const backWall: Vec3 = [0.33, 0.34, -1.1];
    const { aim, drop } = lookFrom(player, -0.42, 0.08, backWall);
    expect(aim?.body).toBe('chest');
    expect(drop?.pose.seat).toBe('in the chest');
    // Laid flat along the diagonal, the trap, it does not fit, and goes nowhere.
    const flat = turnBetween(sim.carriedRotation(), quatFromEuler([0, 45, 0]));
    sim.turnCarried(flat.radians, flat.axis);
    expect(lookFrom(player, -0.42, 0.08, backWall).drop).toBe(null);
  });

  it('is never said of a seat that names its own turns, where which way round can be the puzzle', () => {
    // Corner drive: which face of the gear goes on the stub is what the room asks.
    const sim = new Sim(build(roomById('corner-drive')!, 0));
    sim.take('loose gear');
    for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]) {
      sim.turnCarried(Math.PI / 2, axis);
      expect(sim.refusingSeats().filter((s) => s.reason === 'wrong way round')).toEqual([]);
    }
  });
});

// How hard a put is to make by hand, which PLAYER_PUTS_OUT reports for every put a player can make.
// Thin cord hoist's snap hook lies on its side and hangs in an eye stood up: a quarter roll, Shift and V once, or four
// rolls of 15 degrees to within the eye's 40; and on rolling it on, it hangs there for five rolls, 60 degrees. At a plain
// seat's 20 it would take five, and stay for three, which a swipe goes through in a twentieth of a second.
describe('how hard a put is to make by hand', () => {
  it("in Thin cord hoist finds the snap hook a quarter roll from how it is taken, in a window of five rolls", () => {
    const hook = checkPuts(roomById('thin-cord-hoist')!, 0, { budget: true }).find((check) => check.piece === 'snap hook')!;
    expect(hook.ok).toBe(true);
    expect(hook.turns).toEqual({ plain: 4, shift: 1, window: 5, solutionTaken: true });
    // Aimed from the nearest place it can be put from, the eye takes it a degree or less off: far less than its catch.
    expect(hook.aim!.degrees).toBeGreaterThan(0);
    expect(hook.aim!.degrees).toBeLessThan(hook.aim!.catchDegrees!);
  });
});

// The rooms core-issues.md names for these puts, unless PLAYER_PUTS says otherwise.
const NAMED = ['drop-off-shaft', 'carry-the-one', 'hanging-cups', 'counterweight-first', 'load-the-drivers', 'low-side', 'glass-ballast'];
const asked = process.env.PLAYER_PUTS;
const shard = process.env.PLAYER_PUTS_SHARD?.split('/').map(Number);
const out = process.env.PLAYER_PUTS_OUT;
const rooms = ROOMS
  .filter((r) => (asked === 'all' ? true : (asked?.split(',') ?? NAMED).includes(r.id)))
  .filter((_, i) => !shard || i % shard[1] === shard[0]);

describe('every put of the solution can be made by a player', () => {
  const versions = rooms.flatMap((r) => Array.from({ length: variantCount(r) }, (_, v) => [`${r.id} v${v}`, r, v] as const));
  it.each(versions)('%s', (_name, room, variant) => {
    const checks = checkPuts(room, variant, { budget: !!out });
    if (out) for (const c of checks) appendFileSync(out, `${JSON.stringify(c)}\n`);
    expect(checks.filter((c) => !c.ok)).toEqual([]);
  });
});
