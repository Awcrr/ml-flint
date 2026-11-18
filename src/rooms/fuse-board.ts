//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fuse board: an upright board of light wood, three fuses of one cord running across it from a flint lock on a shelf at
// its foot to three arms over its top, each arm holding a weight on a short rope that burns: brass, iron and copper, in
// an order the variant sets, over three pans on a ledge in front of the board. The fuses start together in the lock's
// pan, under a tuft of tinder, come out from behind the lock's plate side by side, and wander the board in level and
// upright runs: the left one out left and up, then the whole way across to the right-hand arm; the middle one across
// and up and back to the left-hand arm; the right one along the bottom and straight up the middle to the middle arm.
// They cross four times, the right fuse's long upright run crossed by the other two three times, and at each crossing
// one arches 5 cm out over the other. Each fuse is broken at two gaps, 16 cm across between two brass clips; two
// bridges, sticks with 20 cm of the same cord along their faces, lie on a rack by the board's right edge, and either
// goes into any gap. The goal: drop the brass weight into its pan, and leave the other two hanging.
//
// The crux is following one cord through a tangle of cords alike: the brass weight's fuse is the one to bridge, and
// only by tracing it from its arm back across its crossings does a player find which two of the six gaps are its own.
// Struck, the lock lights all three fuses at once, and each burns as far as its first open gap; with the brass fuse's
// two gaps bridged its fire runs on to its rope, which parts, and the weight drops 1.3 m into its pan. Bridging a gap
// of another fuse spends a bridge and lights nothing more: every fuse has two gaps and there are two bridges, so the
// only state that drops any weight is both of one fuse's gaps bridged, and only the brass fuse's drops the brass
// weight.
//
// The box: a cord runs where it looks as if it runs, so the gaps nearest the brass weight's arm, or on the run under
// it, are its own. The trap: the middle fuse's last run comes up to the left-hand arm from across the middle of the
// board, over the right fuse's upright, and the right fuse reaches the middle arm from a run along the board's foot; a
// gap looked up from an arm, not traced, is as likely another fuse's.
//
// Variants: which arm the brass weight hangs from, and so which fuse is to be bridged; the iron and copper weights hang
// from the other two, left to right.
//     v0  brass on the left-hand arm (the middle fuse): gaps 2 and 4, the rope parting 6.3 s after the strike
//     v1  brass on the middle arm (the right fuse): gaps 1 and 6, 5.0 s
//     v2  brass on the right-hand arm (the left fuse): gaps 3 and 5, 6.5 s
// Each answer is a bridge taken from the rack and put in each of the two gaps, and the cock clicked; the room opens
// 1.5 s after the rope parts. A player tells the versions apart by looking, at the brass weight's arm. Of every way of
// bridging two gaps (15 of them, and none), on every version, each of the three pairs that are one fuse's gaps drops
// that fuse's weight and burns no other rope, and every other pair, and none, drops nothing, the fires stopping at the
// gaps. So no answer opens another: on another version it drops the iron or the copper weight.
//
// How it is built:
// - The fuses are one cord each between gaps (`left fuse 1` to `3` and so on), laid 12 mm in front of the board's face.
//   The fuse that goes over at a crossing rises over 7 cm either side of it to 62 mm out, so the two are 5 cm apart in
//   depth there, more than a burning end's 2 cm reach. Elsewhere runs keep 10 cm apart (but the three side by side
//   behind the lock's plate, which burn together from the start), and away from the gaps' ends, which flare 5 cm round
//   and 10 cm up when the fire reaches them. The gaps are 16 cm, so a flare never jumps one: with no bridge in, a
//   strike burns each fuse to its first gap and no further, on every version.
// - A bridge's cord lies 1 cm in front of the board's when it is in a gap and runs 2 cm past each of the gap's ends:
//   the flaring end lights it, and its own burning end lights the run beyond. While a bridge is carried its cord is out
//   of the room with it (see fire.ts), and once its cord burns it cannot be taken out again.
// - The lock is Match cord's, on a fixed block, its pan floored: a strike throws its sparks onto the tuft in the pan,
//   and the three fuses start under the tuft, in its flame.
// - One way in fifteen of setting the two bridges opens it.

import { defineRoom, not, burnt, part, type BodyRef, type Builder } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

/** The board: its face (it faces the player, along +z), its edges, and the two depths a fuse runs at on it. */
const FACE_Z = -1.48;
const BOARD_X = 1.1, BOARD_BOTTOM = 0.95, BOARD_TOP = 2.3;
/** A fuse lies just in front of the face, and arches out this far in front of it where it crosses over another. */
const ON_FACE = FACE_Z + 0.012, OVER = FACE_Z + 0.062;
/** How far either side of a crossing the fuse that goes over rises to arch over the other, and stands out there. */
const RAMP = 0.07, ARCH = 0.035;
/** Each gap in a fuse, and the bridge that spans it: a gap this wide, a bridge this long, lying along the run. */
const GAP = 0.16, BRIDGE = 0.2, STICK = 0.018;
/** The lock: on a shelf at the board's foot, its plate flush on the board's face, its pan holding a tuft of tinder. */
const SHELF = 0.86, LOCK_X = -0.7, LOCK_Z = FACE_Z + 0.07;
const COCK_PIVOT: Vec3 = [-0.23, 0.19, 0];
const COCK_LEAN = 20, COCK_FIRED = -(81 * Math.PI) / 180;
const FRIZZEN_PIVOT: Vec3 = [0.14, 0.125, 0];
const FRIZZEN_OPEN = -(80 * Math.PI) / 180;
const PAN_X: [number, number] = [0.04, 0.12], PAN_DEPTH = 0.08, PAN_FLOOR = 0.095, PAN_RIM = 0.125;
/** Where the fuses start, side by side on the pan's floor under the tuft, and come out from behind the lock's plate. */
const STARTS = [0.055, 0.08, 0.105], OUT_OF_PLATE = 1.2;
/** The header beam over the board, an arm from it at each fuse's end, and the rope, weight and pan under each arm. */
const HEADER_Y = 2.5, ARM_OUT = 0.3, HANGER = 0.12, WEIGHT = 0.1, WEIGHT_MASS = 2;
/** The ledge in front of the board the pans stand on: its top, and its ends. */
const LEDGE = 0.95, LEDGE_X: [number, number] = [-0.45, 1.0];
/** The rack the bridges start on, beside the board's right edge. */
const RACK: Vec3 = [1.32, 1.1, FACE_Z + 0.15];

type Point2 = [number, number];
/** A fuse's way across the board: its corners [x, y] from where it comes out from behind the plate to the board's top. */
interface Route { name: string; corners: Point2[] }

/**
 * The three fuses, left to right where they come out, and where each ends at the board's top: the left one runs out
 * left and up and across to the right-hand arm, the middle one across and up and back to the left-hand arm, the right
 * one across and straight up the middle, past the other two three times, to the middle arm.
 */
const ROUTES: Route[] = [
  { name: 'left fuse', corners: [[-0.645, OUT_OF_PLATE], [-0.645, 1.24], [-0.85, 1.24], [-0.85, 1.6], [0.45, 1.6], [0.45, 2.0], [0.75, 2.0], [0.75, 2.2]] },
  { name: 'middle fuse', corners: [[-0.62, OUT_OF_PLATE], [-0.62, 1.42], [0.35, 1.42], [0.35, 1.8], [-0.3, 1.8], [-0.3, 2.2]] },
  { name: 'right fuse', corners: [[-0.595, OUT_OF_PLATE], [0.05, OUT_OF_PLATE], [0.05, 2.05], [0.3, 2.05], [0.3, 2.2]] },
];
/** Where the fuses cross, and which goes over the other there. */
const CROSSINGS: { at: Point2; over: string }[] = [
  { at: [0.05, 1.42], over: 'middle fuse' },
  { at: [0.05, 1.6], over: 'right fuse' },
  { at: [0.05, 1.8], over: 'middle fuse' },
  { at: [0.35, 1.6], over: 'left fuse' },
];
/** The gaps: two in each fuse, each its middle on a level run, named by its seat. */
const GAPS: { seat: string; fuse: string; at: Point2 }[] = [
  { seat: 'gap 1', fuse: 'right fuse', at: [-0.32, OUT_OF_PLATE] },
  { seat: 'gap 2', fuse: 'middle fuse', at: [-0.37, 1.42] },
  { seat: 'gap 3', fuse: 'left fuse', at: [-0.62, 1.6] },
  { seat: 'gap 4', fuse: 'middle fuse', at: [-0.17, 1.8] },
  { seat: 'gap 5', fuse: 'left fuse', at: [0.6, 2.0] },
  { seat: 'gap 6', fuse: 'right fuse', at: [0.17, 2.05] },
];

/** A version: which fuse's arm the brass weight hangs from, the iron and the copper on the other two, left to right. */
interface Version { brass: string }

const armXOf = (route: Route) => route.corners[route.corners.length - 1][0];

/**
 * A fuse's way as runs of cord: from the lock's pan, behind its plate, across the board by its corners, arching out over
 * the fuses it crosses over, broken at its gaps, and up over the board's top and out along its arm to the knot.
 */
function cordRuns({ route, start }: { route: Route; start: number }): Vec3[][] {
  const panX = LOCK_X + start, panY = SHELF + PAN_FLOOR + 0.003;
  const corners: Vec3[] = route.corners.map(([x, y]) => [x, y, ON_FACE]);
  const arm = armXOf(route);
  const runs: Vec3[][] = [[[panX, panY, LOCK_Z], [panX, panY, ON_FACE]]];
  const along = (from: Vec3, to: Vec3, distance: number): Vec3 => {
    const run = trig.hypot(to[0] - from[0], to[1] - from[1]);
    return [from[0] + ((to[0] - from[0]) * distance) / run, from[1] + ((to[1] - from[1]) * distance) / run, ON_FACE];
  };
  corners.forEach((corner, index) => {
    const current = runs[runs.length - 1];
    if (index === 0) { current.push(corner); return; }
    const from = corners[index - 1], length = trig.hypot(corner[0] - from[0], corner[1] - from[1]);
    // Where along this run a crossing it goes over, or one of its gaps, lies.
    const onRun = (point: Point2) => {
      const distance = trig.hypot(point[0] - from[0], point[1] - from[1]);
      const across = Math.abs((corner[0] - from[0]) * (point[1] - from[1]) - (corner[1] - from[1]) * (point[0] - from[0])) / length;
      return across < 1e-6 && distance > 0 && distance < length ? distance : null;
    };
    const events = [
      ...CROSSINGS.filter((crossing) => crossing.over === route.name).map((crossing) => ({ kind: 'over' as const, distance: onRun(crossing.at) })),
      ...GAPS.filter((gap) => gap.fuse === route.name).map((gap) => ({ kind: 'gap' as const, distance: onRun(gap.at) })),
    ].filter((event): event is { kind: 'over' | 'gap'; distance: number } => event.distance !== null).sort((first, second) => first.distance - second.distance);
    for (const event of events) {
      const run = runs[runs.length - 1];
      if (event.kind === 'over') {
        const lift = (offset: number, depth: number): Vec3 => { const point = along(from, corner, event.distance + offset); return [point[0], point[1], depth]; };
        run.push(lift(-RAMP, ON_FACE), lift(-ARCH, OVER), lift(ARCH, OVER), lift(RAMP, ON_FACE));
      } else {
        run.push(along(from, corner, event.distance - GAP / 2));
        runs.push([along(from, corner, event.distance + GAP / 2)]);
      }
    }
    runs[runs.length - 1].push(corner);
  });
  // Up over the board's top to the header, and out along the arm to the knot.
  runs[runs.length - 1].push([arm, HEADER_Y - 0.04, ON_FACE], [arm, HEADER_Y - 0.04, FACE_Z + ARM_OUT]);
  return runs;
}

/** Where a knot is: at the tip of a fuse's arm, under it. */
const knotOf = (route: Route): Vec3 => [armXOf(route), HEADER_Y - 0.04, FACE_Z + ARM_OUT];

function build(r: Builder, version: Version): void {
  // The board on its two legs, and the header over it on two posts.
  const board = r.body({
    name: 'board', at: [0, 0, FACE_Z - 0.02], fixed: true, color: '#d8c8a8',
    parts: [
      part.box([2 * BOARD_X, BOARD_TOP - BOARD_BOTTOM, 0.04], { at: [0, (BOARD_TOP + BOARD_BOTTOM) / 2, 0] }),
      ...[-1, 1].map((side) => part.box([0.08, HEADER_Y + 0.04, 0.08], { at: [side * (BOARD_X + 0.04), (HEADER_Y + 0.04) / 2, -0.02], color: '#7a5a3c' })),
      part.box([2 * BOARD_X + 0.16, 0.08, 0.08], { at: [0, HEADER_Y, -0.02], color: '#7a5a3c' }),
    ],
  });

  // The fuses, each in its runs, its gaps between them, and a brass clip either side of each gap that holds a bridge.
  ROUTES.forEach((route, index) => {
    cordRuns({ route, start: STARTS[index] }).forEach((run, runIndex) => {
      r.fuse({ name: `${route.name} ${runIndex + 1}`, points: run.map((point) => [r.room, point]), speed: 0.6 });
    });
  });
  const bridges = [0, 1].map((index) => r.body({
    name: `bridge ${index + 1}`, at: [RACK[0], RACK[1] + index * 0.12, RACK[2]], mass: 0.1, carry: true, seatsOnly: 'strict',
    parts: [part.box([BRIDGE, STICK, STICK])],
  }));
  bridges.forEach((bridge, index) => {
    const at: Vec3 = [RACK[0], RACK[1] + index * 0.12, RACK[2]];
    // Along the stick's front face: set in a gap, it lies a centimetre in front of the fuses on the board, and catches
    // from and lights them as they meet it.
    const front = at[2] + STICK / 2 + 0.004;
    r.fuse({ name: `bridge ${index + 1} fuse`, points: [[bridge, [at[0] - BRIDGE / 2, at[1], front]], [bridge, [at[0] + BRIDGE / 2, at[1], front]]], speed: 0.6 });
  });
  for (const gap of GAPS) {
    const at: Vec3 = [gap.at[0], gap.at[1], FACE_Z + STICK / 2];
    r.body({
      name: `${gap.seat} clips`, at, fixed: true, metal: 'brass',
      parts: [-1, 1].map((side) => part.box([0.012, 0.03, 0.016], { at: [side * (GAP / 2 + 0.006), 0, 0.002], visualOnly: true })),
    });
    r.seat({ name: gap.seat, body: board, at, attach: 'weld', accepts: bridges, orient: 'any', radius: 0.1 });
  }
  // The rack the bridges start on.
  const rack = r.body({
    name: 'rack', at: [RACK[0], RACK[1] - 0.02, RACK[2]], fixed: true, color: '#7a5a3c',
    parts: [part.box([0.26, 0.02, 0.08]), part.box([0.26, 0.02, 0.08], { at: [0, 0.12, 0] }), part.box([0.04, RACK[1] - 0.02, 0.04], { at: [0, -(RACK[1] - 0.02) / 2, -0.03] })],
  });
  bridges.forEach((bridge, index) => {
    r.seat({ name: `rack ${index + 1}`, body: rack, at: [RACK[0], RACK[1] + index * 0.12, RACK[2]], attach: 'weld', accepts: bridges, orient: 'any', holding: bridge });
  });

  // An arm from the header at each fuse's end, a rope that burns from its tip, and a weight on it over a pan on the
  // ledge.
  r.box({
    name: 'ledge', at: [(LEDGE_X[0] + LEDGE_X[1]) / 2, LEDGE - 0.02, FACE_Z + ARM_OUT], size: [LEDGE_X[1] - LEDGE_X[0], 0.04, 0.32], fixed: true, color: '#7a5a3c',
  });
  for (const x of LEDGE_X) r.box({ at: [x + (x < 0 ? 0.04 : -0.04), (LEDGE - 0.04) / 2, FACE_Z + ARM_OUT], size: [0.05, LEDGE - 0.04, 0.05], fixed: true, color: '#7a5a3c' });
  const others = ROUTES.filter((route) => route.name !== version.brass);
  const metals: Record<string, 'brass' | 'iron' | 'copper'> = { [version.brass]: 'brass', [others[0].name]: 'iron', [others[1].name]: 'copper' };
  const ropes: Record<string, { id: string }> = {};
  let brass: BodyRef | null = null;
  for (const route of ROUTES) {
    const knot = knotOf(route), metal = metals[route.name];
    const arm = r.body({
      name: `${route.name} arm`, at: [knot[0], HEADER_Y, FACE_Z + ARM_OUT / 2], fixed: true, color: '#7a5a3c',
      parts: [part.box([0.05, 0.05, ARM_OUT + 0.02]), part.cylinder(0.01, 0.03, { at: [0, -0.03, ARM_OUT / 2], metal: 'iron' })],
    });
    const weight = r.body({
      name: `${metal} weight`, at: [knot[0], knot[1] - HANGER - WEIGHT / 2, knot[2]], mass: WEIGHT_MASS, metal,
      parts: [part.box([WEIGHT, WEIGHT, WEIGHT]), part.cylinder(0.015, 0.02, { at: [0, WEIGHT / 2 + 0.01, 0], visualOnly: true })],
    });
    ropes[route.name] = r.cable({ name: `${metal} rope`, points: [[arm, knot], [weight, [knot[0], knot[1] - HANGER, knot[2]]]], burns: true });
    // A pan: a tray with a low rim all round.
    r.body({
      name: `${metal} pan`, at: [knot[0], LEDGE + 0.01, knot[2]], fixed: true, color: '#9a8f80',
      parts: [
        part.box([0.24, 0.02, 0.24]),
        ...[-1, 1].flatMap((side) => [part.box([0.24, 0.04, 0.02], { at: [0, 0.02, side * 0.11] }), part.box([0.02, 0.04, 0.24], { at: [side * 0.11, 0.02, 0] })]),
      ],
    });
    if (metal === 'brass') brass = weight;
  }

  // The lock on its shelf: a block, its plate flush on the board, the pan on its face, the tuft in the pan.
  r.box({ name: 'shelf', at: [LOCK_X, (SHELF - 0.01) / 2, LOCK_Z - 0.03], size: [0.7, SHELF - 0.01, 0.28], fixed: true, color: '#7a5a3c' });
  const panWall = 0.01, panMiddle = (PAN_X[0] + PAN_X[1]) / 2, panWidth = PAN_X[1] - PAN_X[0];
  const lock = r.body({
    name: 'lock', at: [LOCK_X, SHELF, LOCK_Z], fixed: true,
    parts: [
      part.box([0.6, 0.08, 0.2], { at: [-0.03, 0.04, -0.03], color: '#6b4b32' }),
      part.box([0.6, 0.22, 0.02], { at: [-0.03, 0.19, -0.06], metal: 'iron' }),
      part.box([panWidth + 2 * panWall, PAN_FLOOR - 0.08, PAN_DEPTH + 2 * panWall], { at: [panMiddle, 0.08 + (PAN_FLOOR - 0.08) / 2, 0], metal: 'iron' }),
      part.box([panWall, PAN_RIM - PAN_FLOOR, PAN_DEPTH + 2 * panWall], { at: [PAN_X[0] - panWall / 2, (PAN_FLOOR + PAN_RIM) / 2, 0], metal: 'iron' }),
      part.box([panWall, PAN_RIM - PAN_FLOOR, PAN_DEPTH + 2 * panWall], { at: [PAN_X[1] + panWall / 2, (PAN_FLOOR + PAN_RIM) / 2, 0], metal: 'iron' }),
      part.box([panWidth, PAN_RIM - PAN_FLOOR, panWall], { at: [panMiddle, (PAN_FLOOR + PAN_RIM) / 2, PAN_DEPTH / 2 + panWall / 2], metal: 'iron' }),
      part.box([panWidth, PAN_RIM - PAN_FLOOR, panWall], { at: [panMiddle, (PAN_FLOOR + PAN_RIM) / 2, -PAN_DEPTH / 2 - panWall / 2], metal: 'iron' }),
      part.cylinder(0.035, 0.03, { at: [COCK_PIVOT[0], COCK_PIVOT[1], -0.055], rot: [90, 0, 0], metal: 'iron', visualOnly: true }),
      part.cylinder(0.02, 0.03, { at: [FRIZZEN_PIVOT[0], FRIZZEN_PIVOT[1], -0.055], rot: [90, 0, 0], metal: 'iron', visualOnly: true }),
    ],
  });
  r.body({
    name: 'tuft', at: [LOCK_X + panMiddle, SHELF + PAN_FLOOR + 0.011, LOCK_Z], fixed: true, color: '#d8b25c',
    parts: [part.box([0.06, 0.022, 0.05])], burns: { catches: 'spark', lasts: 5, flame: 0.08 },
  });
  const at = (offset: Vec3): Vec3 => [LOCK_X + offset[0], SHELF + offset[1], LOCK_Z + offset[2]];
  const cock = r.body({
    name: 'cock', at: at(COCK_PIVOT), rot: [0, 0, COCK_LEAN], mass: 1.2, metal: 'iron', ccd: true,
    parts: [
      part.cylinder(0.03, 0.05, { rot: [90, 0, 0] }),
      part.box([0.04, 0.25, 0.035], { at: [0, 0.135, 0] }),
      part.box([0.085, 0.018, 0.05], { at: [0.03, 0.255, 0] }),
      part.box([0.085, 0.018, 0.05], { at: [0.03, 0.305, 0] }),
      part.cylinder(0.008, 0.08, { at: [0.0, 0.3, 0], visualOnly: true }),
      part.box([0.05, 0.02, 0.03], { at: [-0.04, 0.27, 0] }),
      // The flint, knapped to an edge along its front.
      part.hull([[0.035, 0.264, -0.028], [0.035, 0.296, -0.028], [0.035, 0.264, 0.028], [0.035, 0.296, 0.028], [0.11, 0.276, -0.024], [0.11, 0.284, -0.024], [0.11, 0.276, 0.024], [0.11, 0.284, 0.024]], { flint: true }),
    ],
  });
  r.hinge(lock, cock, {
    at: at(COCK_PIVOT), axis: [0, 0, 1], stops: [0, COCK_FIRED], stiffness: 2000, damping: 3, maxForce: 8,
    handle: { name: 'cock', at: [-0.04, 0.285, 0], normal: [-0.45, 0.89, 0], along: [0, 0, 1], look: 'lift' },
  });
  const frizzen = r.body({
    name: 'frizzen', at: at(FRIZZEN_PIVOT), mass: 0.35, metal: 'iron',
    parts: [
      part.cylinder(0.012, 0.06, { rot: [90, 0, 0], visualOnly: true }),
      part.box([0.11, 0.012, PAN_DEPTH + 0.01], { at: [-0.05, 0.006, 0] }),
      part.box([0.015, 0.195, PAN_DEPTH + 0.01], { at: [-0.0825, 0.012 + 0.0975, 0] }),
    ],
  });
  r.hinge(lock, frizzen, {
    at: at(FRIZZEN_PIVOT), axis: [0, 0, 1], stops: [0, FRIZZEN_OPEN], toggle: true, stiffness: 10, damping: 0.5, maxForce: 0.3,
    handle: { name: 'frizzen', at: [-0.0825, 0.207, 0], normal: [0, 1, 0], along: [0, 0, 1], look: 'lift' },
  });

  // The brass weight down in its pan, and the other two still hanging: their ropes unburnt.
  const brassKnot = knotOf(ROUTES.find((route) => route.name === version.brass)!);
  r.goal(
    r.outline(brass!, { at: [brassKnot[0], LEDGE + 0.02 + WEIGHT / 2, brassKnot[2]], horizontal: 0.08, vertical: 0.03, angle: 10 }),
    ...others.map((route) => not(burnt(ropes[route.name]))),
  );
}

const VERSIONS: Version[] = [{ brass: 'middle fuse' }, { brass: 'right fuse' }, { brass: 'left fuse' }];

/** Bridge both gaps in the brass weight's fuse, and strike. */
const solution = ({ brass }: Version): SolutionStep[] => GAPS.filter((gap) => gap.fuse === brass).flatMap((gap, index) => [
  { take: `bridge ${index + 1}` },
  { put: `bridge ${index + 1}`, at: [gap.at[0], gap.at[1], FACE_Z] as Vec3 },
] as SolutionStep[]).concat([{ click: 'cock', times: 1 }]);

export default defineRoom<Version>({
  id: 'fuse-board', number: 272, title: 'Fuse board', group: 'Fire',
  abilities: ['spatial-cognition'],
  goal: 'Drop the brass weight into its pan, and leave the other two hanging.',
  palette: 'twilight',
  size: [4.4, 3, 5],
  spawn: { at: [0, 0.9], look: [0, 1.65, -1.48] },
  variants: VERSIONS,
  solution,
  build,
});
