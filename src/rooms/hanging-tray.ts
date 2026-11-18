//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hanging tray: an 80 cm square tray hangs 1.05 m up by three ropes that burn, a ball resting in its middle and an iron
// bob on a rod under it. Its rim, 7 cm high, is open at one corner, where a short spout leads out over a tin cup on the
// floor. Each rope is tied to an iron eye on the rim, runs straight up to a pulley in the ceiling, across to the top of
// the back wall, down it and along the bench there to a cleat, where a tuft of tinder lies on it. A flint lock rides a
// rail along the bench (Match cord's, as tuned): the carriage clicks from where it rests to the three cleats in turn,
// and a click on the cock strikes sparks onto the tuft below, which burns the rope through. The goal: get the ball into
// the cup.
//
// The crux is how a tray hung from two ropes hangs. Burn one, and the tray leans over about the line through the two
// ties that still hold it, and goes on down until its weight is under that line: the corner farthest from the line
// drops lowest, and the ball rolls to it, against the rim, and stays there unless that corner is the open one. Which
// corner that is depends on how the line through the other two ties runs, not on where the burnt rope was tied. In v0
// the ties are on the front edge 10 cm from its right corner, on the left edge 15 cm from its back corner, and at the
// middle of the right edge, and the gap is at the front-left corner. Burnt, the front rope leaves the tray hung from
// the left and right ties, whose line runs from the left edge near the back to the right edge's middle, slanting
// forward to the right: the front-left corner is the farthest from it, so it is the front rope, tied near the
// front-right corner, that drops the front-left corner. The ball rolls to the front edge, along it to the gap and over
// the spout into the cup.
//
// The box: the tray tips toward the rope that burns. The trap is the rope on the gap's side: the left rope, tied on the
// left edge 65 cm from the gap's corner (the front rope's eye is 70 cm from it). Burnt, it leaves the tray hung from
// the front and right ties, a line near the right side, and the back-left corner drops, 49 degrees, the ball trapped
// there. The right rope drops the back-right corner (16 degrees). The front rope drops the front-left, and the tray
// comes to rest at 18 degrees.
//
// Variants: the same tray and ties, turned, so the gap is at another corner and its rope at another cleat.
//     v0  the gap front-left; the front rope (eye near the front-right corner), on the middle cleat: two clicks of the
//         carriage, then the cock
//     v1  mirrored: the gap front-right; the front rope (eye near the front-left), on the first cleat: one click
//     v2  turned a half turn: the gap back-right; the back rope (eye near the back-left), on the last cleat:
//         three clicks
// Each answer is the carriage clicked to its cleat and the cock clicked once. A player tells the versions apart by
// looking: where the gap is, where each rope is tied and which cleat it comes down to. No answer opens another: each
// strikes at a cleat whose rope, in the other versions, is one that leaves the ball in the tray.
//
// How it is built:
// - The bob: a 6 kg iron ball on a 42 cm rod, welded under the tray's middle (as a body of its own, so that it weighs
//   what it should: a body's mass is spread over its parts by their volumes, and a bob in the tray's own body would get
//   almost none). Hung from two ropes, a flat tray swings on over until it hangs near upright, past it and back, and
//   flings the ball out of every corner; with its weight held low it leans over to a rest, 16 to 49 degrees, and the
//   ball rolls into the low corner and stays. The tray's angular damping (4) and linear damping (1) keep the lean from
//   overshooting.
// - On every version, each rope burnt alone, only the answer's puts the ball in the cup; each of the others leaves it
//   in a corner of the tray. Every pair of burns, a wrong rope and then either other (the lock cocked and its frizzen
//   closed between), leaves the ball out of the cup.
// - The cups stand where the ball comes down off the spout, and the goal is the ball within 13 cm of the cup's middle
//   (its inner radius). The ball is down in the cup 1.8 s after its rope parts.
// - The ropes run round two pulleys each, drawn: one in the ceiling above its eye and one at the top of the back wall
//   above its cleat. Two of them cross in the ceiling in v2; following each from its eye to its cleat is part of
//   reading the room.
// - The carriage rests at the bench's left end, over no tuft, so that no version's answer is where it starts.
// - The answer is one cleat of three, so trying each in turn, a reset between, finds it; the room is meant to be read
//   first, each wrong strike spending a reset.

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { SolutionStep } from '../core/types.ts';

/** The bench along the back wall: its top, the line the striker's rail runs along, and where its ropes are tied. */
const BENCH = 0.85;
const BACK_WALL = -2.4;
const RAIL_Z = -2.0;
/** Where each rope is tied on the bench, left to right, a tuft of tinder lying on it there; and where the striker rests. */
const CLEATS = [-1.35, -1.0, -0.65];
const PARK_X = -1.7;
/** The bench's middle and half its length (x). */
const BENCH_X = -0.65, BENCH_HALF = 1.35;
const CORD_Y = BENCH + 0.005;
const TUFT: Vec3 = [0.05, 0.014, 0.05];
/** The tray: its middle, half its width, its floor, its rim, and the gap in the rim at one corner. */
const TRAY: Vec3 = [0.3, 1.05, -0.75];
const HALF = 0.4, FLOOR = 0.03, RIM = 0.07, RIM_WALL = 0.02, GAP = 0.13;
/** How far below the tray its ballast hangs, and how heavy it is. */
const BALLAST_DROP = 0.42, BALLAST_MASS = 6;
/** The pulleys the ropes run over: at the ceiling above each tie, and at the top of the back wall above each cleat. */
const PULLEY_Y = 2.75, WALL_RUN = BACK_WALL + 0.06;
/** The ball. */
const BALL = 0.04;
/** The striker, as tuned for Match cord: its lock rides on a carriage, its pan over the place below. */
const BASE = BENCH + 0.05, PAN_AT = 0.08;
const COCK_PIVOT: Vec3 = [-0.23, 0.19, 0];
const COCK_LEAN = 20, COCK_FIRED = -(81 * Math.PI) / 180;
const FRIZZEN_PIVOT: Vec3 = [0.14, 0.125, 0];
const FRIZZEN_OPEN = -(80 * Math.PI) / 180;
const PAN_X: [number, number] = [0.04, 0.12], PAN_DEPTH = 0.08, PAN_RIM = 0.125;

/** Where a rope is tied on the tray's rim, from its middle ([x, z], metres), and which cleat on the bench holds it. */
interface Tie { at: [number, number]; cleat: number }
/**
 * A version: the three ties, the corner of the rim with the gap ([x, z] signs), where the cup stands ([x, z]), and the
 * cleat whose rope is the answer (counted from the left, the first 0).
 */
interface Version { ties: Tie[]; gap: [1 | -1, 1 | -1]; cup: [number, number]; answer: number }

function build(r: Builder, version: Version): void {
  // The bench and the rail the carriage rides along.
  r.body({
    name: 'bench', at: [0, 0, RAIL_Z], fixed: true, color: '#8a6a4a',
    parts: [
      part.box([2 * BENCH_HALF, 0.05, 0.62], { at: [BENCH_X, BENCH - 0.025, BACK_WALL + 0.31 - RAIL_Z], color: '#c9a77a' }),
      ...[-1, 1].flatMap((sign) => [BACK_WALL + 0.06 - RAIL_Z, BACK_WALL + 0.56 - RAIL_Z].map((z) => part.box([0.06, BENCH - 0.05, 0.06], { at: [BENCH_X + sign * (BENCH_HALF - 0.06), (BENCH - 0.05) / 2, z] }))),
      part.box([2 * BENCH_HALF - 0.2, 0.012, 0.016], { at: [BENCH_X, BASE - 0.011, -0.11], metal: 'iron' }),
      ...[-1, 1].map((sign) => part.box([0.02, BASE - BENCH - 0.017, 0.02], { at: [BENCH_X + sign * (BENCH_HALF - 0.11), (BENCH + BASE - 0.017) / 2, -0.11], metal: 'iron' })),
    ],
  });

  // The tray, its rim open at one corner, and the ball resting in its middle.
  const [gapX, gapZ] = version.gap;
  const rimTop = FLOOR / 2 + RIM;
  const wall = (along: 'x' | 'z', side: 1 | -1, open: boolean) => {
    // A wall the length of an edge, less the gap at the open corner when that corner is on this edge.
    const full = 2 * HALF, length = open ? full - GAP : full;
    const shift = open ? -(along === 'x' ? gapX : gapZ) * GAP / 2 : 0;
    return along === 'x'
      ? part.box([length, RIM, RIM_WALL], { at: [shift, FLOOR / 2 + RIM / 2, side * (HALF - RIM_WALL / 2)] })
      : part.box([RIM_WALL, RIM, length], { at: [side * (HALF - RIM_WALL / 2), FLOOR / 2 + RIM / 2, shift] });
  };
  const tray = r.body({
    name: 'tray', at: TRAY, mass: 3, color: '#9a7650', angularDamping: 4, linearDamping: 1,
    parts: [
      part.box([2 * HALF, FLOOR, 2 * HALF]),
      wall('x', 1, gapZ === 1), wall('x', -1, gapZ === -1), wall('z', 1, gapX === 1), wall('z', -1, gapX === -1),
      // A short spout out of the open corner, sloping a little down, so the gap shows and what goes through it falls
      // clear.
      part.box([0.14, 0.012, 0.1], { at: [gapX * (HALF + 0.035), -FLOOR / 2 + 0.006, gapZ * (HALF + 0.035)], rot: [0, gapX * gapZ * -45, 0], color: '#7a5434' }),
      // An iron eye where each rope is tied on the rim.
      ...version.ties.map((tie) => part.cylinder(0.016, 0.012, { at: [tie.at[0], rimTop + 0.006, tie.at[1]], metal: 'iron', visualOnly: true })),
    ],
  });
  // The ballast: an iron bob on a rod under the tray's middle, welded on, so that hung from two ropes the tray leans
  // over to a rest rather than swinging over.
  const ballast = r.body({
    name: 'ballast', at: [TRAY[0], TRAY[1] - FLOOR / 2 - BALLAST_DROP, TRAY[2]], mass: BALLAST_MASS, metal: 'iron',
    parts: [part.ball(0.08), part.cylinder(0.012, BALLAST_DROP, { at: [0, BALLAST_DROP / 2, 0] })],
  });
  r.weld(tray, ballast);
  const ball = r.ball({ name: 'ball', at: [TRAY[0], TRAY[1] + FLOOR / 2 + BALL, TRAY[2]], radius: BALL, mass: 0.2, color: 2 });

  // The ropes: from each cleat on the bench, back under the striker to the wall, up it, across the ceiling, and down to
  // its tie on the tray's rim. A tuft of tinder lies on each at its cleat.
  const pulleys: Vec3[] = [];
  version.ties.forEach((tie, index) => {
    const cleatX = CLEATS[tie.cleat];
    const tieAt: Vec3 = [TRAY[0] + tie.at[0], TRAY[1] + rimTop, TRAY[2] + tie.at[1]];
    pulleys.push([cleatX, PULLEY_Y, WALL_RUN], [tieAt[0], PULLEY_Y, tieAt[2]]);
    r.cable({
      name: `rope ${index + 1}`, burns: true,
      points: [
        [r.room, [cleatX, CORD_Y, RAIL_Z]], [r.room, [cleatX, CORD_Y, WALL_RUN]], [r.room, [cleatX, PULLEY_Y, WALL_RUN]],
        [r.room, [tieAt[0], PULLEY_Y, tieAt[2]]], [tray, tieAt],
      ],
    });
  });
  // The pulleys the ropes turn over, drawn: each a wheel in a block hung from the ceiling.
  r.body({
    name: 'pulleys', at: [0, 0, 0], fixed: true, metal: 'iron',
    parts: pulleys.flatMap((at) => [
      part.cylinder(0.035, 0.025, { at: [at[0], at[1], at[2]], rot: [90, 0, 0], visualOnly: true }),
      part.box([0.012, 3 - at[1], 0.012], { at: [at[0], (3 + at[1]) / 2, at[2]], visualOnly: true }),
    ]),
  });
  CLEATS.forEach((x, index) => {
    r.body({ name: `tuft ${index + 1}`, at: [x, BENCH + TUFT[1] / 2, RAIL_Z], fixed: true, color: '#d8b25c', parts: [part.box(TUFT)], burns: { catches: 'spark', lasts: 4, flame: 0.07 } });
  });

  // The cup on the floor, where the ball comes out of the gap.
  r.body({
    name: 'cup', at: [version.cup[0], 0, version.cup[1]], fixed: true, metal: 'tin',
    parts: [
      part.cylinder(0.16, 0.012, { at: [0, 0.006, 0] }),
      ...Array.from({ length: 16 }, (_, index) => {
        const around = (index / 16) * 2 * Math.PI;
        return part.box([0.025, 0.12, 0.065], { at: [0.15 * trig.cos(around), 0.06, 0.15 * trig.sin(around)], rot: [0, (-around * 180) / Math.PI, 0] });
      }),
    ],
  });

  // The striker: the lock, on a carriage over the rail, its pan open below.
  const panWall = 0.01, panMiddle = (PAN_X[0] + PAN_X[1]) / 2, panWidth = PAN_X[1] - PAN_X[0];
  const startX = PARK_X - PAN_AT;
  const carriage = r.body({
    name: 'carriage', at: [startX, BASE, RAIL_Z], mass: 6,
    parts: [
      part.box([0.35, 0.08, 0.2], { at: [-0.145, 0.04, -0.03], color: '#6b4b32' }),
      part.box([0.12, 0.08, 0.2], { at: [0.19, 0.04, -0.03], color: '#6b4b32' }),
      part.box([0.6, 0.22, 0.02], { at: [-0.03, 0.19, -0.06], metal: 'iron' }),
      part.box([panWall, PAN_RIM, PAN_DEPTH + 2 * panWall], { at: [PAN_X[0] - panWall / 2, PAN_RIM / 2, 0], metal: 'iron' }),
      part.box([panWall, PAN_RIM, PAN_DEPTH + 2 * panWall], { at: [PAN_X[1] + panWall / 2, PAN_RIM / 2, 0], metal: 'iron' }),
      part.box([panWidth, PAN_RIM, panWall], { at: [panMiddle, PAN_RIM / 2, PAN_DEPTH / 2 + panWall / 2], metal: 'iron' }),
      part.box([panWidth, PAN_RIM, panWall], { at: [panMiddle, PAN_RIM / 2, -PAN_DEPTH / 2 - panWall / 2], metal: 'iron' }),
      part.cylinder(0.035, 0.03, { at: [COCK_PIVOT[0], COCK_PIVOT[1], -0.055], rot: [90, 0, 0], metal: 'iron', visualOnly: true }),
      part.cylinder(0.02, 0.03, { at: [FRIZZEN_PIVOT[0], FRIZZEN_PIVOT[1], -0.055], rot: [90, 0, 0], metal: 'iron', visualOnly: true }),
    ],
  });
  r.slide(r.room, carriage, {
    at: [startX, BASE, RAIL_Z], axis: [1, 0, 0], stops: [PARK_X, ...CLEATS].map((x) => x - PARK_X),
    handle: { name: 'carriage', at: [0.19, 0.04, 0.07], normal: [0, 0, 1], along: [1, 0, 0], look: 'slide' },
  });
  const at = (offset: Vec3): Vec3 => [startX + offset[0], BASE + offset[1], RAIL_Z + offset[2]];
  const cock = r.body({
    name: 'cock', at: at(COCK_PIVOT), rot: [0, 0, COCK_LEAN], mass: 1.2, metal: 'iron', ccd: true,
    parts: [
      part.cylinder(0.03, 0.05, { rot: [90, 0, 0] }),
      part.box([0.04, 0.25, 0.035], { at: [0, 0.135, 0] }),
      part.box([0.085, 0.018, 0.05], { at: [0.03, 0.255, 0] }),
      part.box([0.085, 0.018, 0.05], { at: [0.03, 0.305, 0] }),
      part.cylinder(0.008, 0.08, { at: [0.0, 0.3, 0], visualOnly: true }),
      part.box([0.05, 0.02, 0.03], { at: [-0.04, 0.27, 0] }),
      part.hull([[0.035, 0.264, -0.028], [0.035, 0.296, -0.028], [0.035, 0.264, 0.028], [0.035, 0.296, 0.028], [0.11, 0.276, -0.024], [0.11, 0.284, -0.024], [0.11, 0.276, 0.024], [0.11, 0.284, 0.024]], { flint: true }),
    ],
  });
  r.hinge(carriage, cock, {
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
  r.hinge(carriage, frizzen, {
    at: at(FRIZZEN_PIVOT), axis: [0, 0, 1], stops: [0, FRIZZEN_OPEN], toggle: true, stiffness: 10, damping: 0.5, maxForce: 0.3,
    handle: { name: 'frizzen', at: [-0.0825, 0.207, 0], normal: [0, 1, 0], along: [0, 0, 1], look: 'lift' },
  });

  r.goal(r.outline(ball, { at: [version.cup[0], 0.012 + BALL, version.cup[1]], horizontal: 0.13, vertical: 0.05, angle: 180 }));
}

// The ties as laid out for the first version, and the same turned for the others.
const VERSIONS: Version[] = [
  { ties: [{ at: [0.3, HALF], cleat: 1 }, { at: [-HALF, -0.25], cleat: 0 }, { at: [HALF, 0], cleat: 2 }], gap: [-1, 1], cup: [-0.42, -0.13], answer: 1 },
  { ties: [{ at: [-0.3, HALF], cleat: 0 }, { at: [HALF, -0.25], cleat: 2 }, { at: [-HALF, 0], cleat: 1 }], gap: [1, 1], cup: [1.02, -0.13], answer: 0 },
  { ties: [{ at: [-0.3, -HALF], cleat: 2 }, { at: [HALF, 0.25], cleat: 1 }, { at: [-HALF, 0], cleat: 0 }], gap: [1, -1], cup: [1.02, -1.37], answer: 2 },
];

/** Move the carriage from where it rests to the version's cleat, and strike. */
const solution = ({ answer }: Version): SolutionStep[] => [
  { click: 'carriage', times: answer + 1 },
  { click: 'cock', times: 1 },
];

export default defineRoom<Version>({
  id: 'hanging-tray', number: 273, title: 'Hanging tray', group: 'Fire',
  abilities: ['spatial-cognition'],
  goal: 'Get the ball into the cup.',
  palette: 'twilight',
  size: [4.4, 3, 4.8],
  spawn: { at: [1.7, 1.8], look: [-0.25, 1.2, -0.9] },
  variants: VERSIONS,
  solution,
  build,
});
