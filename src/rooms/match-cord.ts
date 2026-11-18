//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Match cord: two iron weights hang from the arms of two gallows, each on a short rope that burns, over the two ends of
// a plank balanced on a fulcrum, a ball resting in a shallow cradle at the plank's middle. One slow-match cord joins
// the two ropes' knots: along each arm, down each post, onto a low board in front, and across it in a zigzag of eight
// legs of 30 cm, each crossing the line of a rail under the striker, a tuft of tinder lying on the cord at each
// crossing. Where it comes onto the board at each end, at its front edge, the cord may hang over the edge in a loop of
// extra cord, round a brass peg. The striker is a flint lock on a carriage: the carriage clicks along the rail from
// crossing to crossing, starting over the first, and a click on the cock strikes the flint down the frizzen, whose
// sparks fall through the pan's open bottom onto the tuft below. The goal: drop both weights onto the plank, with the
// ball still in its cradle.
//
// The crux is the ropes that burn: fire lit anywhere on a cord burns both ways from there at one
// speed, so it reaches both ends at once only if it is lit at the middle of the cord's length. A weight that comes
// down first tips the plank to its stop and the ball rolls off; only both at once leave it level. And the middle of the
// cord is not the middle of the board: the loops hang more cord on one side, and the middle moves towards it by half
// the difference. The cord is drawn in bands of 15 cm, light and dark, two to a leg, so its length can be counted: in
// v0 the left loop is 8 bands and the right 2, so the middle is 3 bands, a leg and a half, left of the board's
// middle, at the third crossing.
//
// The box: halfway between the weights is halfway along the cord. The trap is the board's middle, between the fourth
// and fifth crossings, where there is no tuft: struck at either neighbour, the fire reaches one rope 0.6 s before the
// other (twice 30 cm at 1 m/s), and that weight tips the plank and rolls the ball out of its cradle. The first try,
// where the carriage starts, shows how the fire runs: both ways at once, the near end long before the far one.
//
// Variants: how much cord the loops hang on each side, and so which crossing is the middle.
//     v0  left loop 1.2 m (8 bands), right 0.3 m (2): the third crossing, two clicks of the carriage
//     v1  left 0.3 m, right 1.2 m: the sixth crossing, five clicks
//     v2  left 1.5 m (10 bands), no right loop: the second crossing, one click
// Each answer is the carriage clicked to its crossing and the cock clicked once. The left loop's length is solved for
// (leftLoop, by halving) so that the answer's crossing is the cord's middle to the micrometre: both fronts reach their
// knots on the same step, both ropes part on the same step, and the plank stays within 0.7 degrees of level. Struck
// at any other crossing, one rope parts 0.6 s before the other for each crossing off; the plank is past the cradle's 6
// degrees 0.38 s after the first rope parts and on its 12 degree stop at 0.53 s, and the ball has rolled out of its
// cradle to the low end, where the tray's lip stops it, before the second weight lands (0.88 s). A player tells
// the versions apart by looking (the loops' lengths, in bands) or by trying: which weight comes down first says which
// way the middle lies. No answer opens another: each lights its own crossing, the others 0.6 s or more off.
//
// How it is built:
// - The tufts catch from a spark; the cord does not, and catches only from a flame. So a stray spark lights nothing
//   but the tuft it lands on, and the tuft, centred on its crossing, lights the cord in a stretch centred there: the
//   two fronts set off equally far from it, whatever spot the first spark struck.
// - The lock has a cock 2000 stiff, damped 3, pushing at most 8 N·m, and a frizzen that is a toggle held by
//   0.3 N·m. On the carriage its pan has no floor, so the sparks fall through onto the tuft
//   below. A strike throws 62 to 73 sparks and knocks the frizzen open; struck open, it throws none. A strike at any
//   crossing of any version lights that crossing's tuft and no other.
// - The answer is one stop of eight, and a person who knows the trick still has to find this version's middle.
// - The goal's outlines are where each weight rests on its tray with the plank level; the ball's, its cradle.

import { defineRoom, level, part, type BodyRef, type Builder } from '../core/builder.ts';
import { length, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { SolutionStep } from '../core/types.ts';

/** The board the cord zigzags across: its top, its front edge, the line the striker's rail runs along, and its ends. */
const BOARD = 0.85;
const BOARD_FRONT = -0.85, BOARD_BACK = -1.75;
const RAIL_Z = -1.2;
const BOARD_X = 1.15;
/** The cord's zigzag: eight legs, each 18 cm along and 24 cm across, so 30 cm long, crossing the rail at its middle. */
const LEGS = 8, LEG_ALONG = 0.18, LEG_ACROSS = 0.24;
/** Where each leg crosses the rail: the places the striker stops over, left to right. */
const CROSSINGS = Array.from({ length: LEGS }, (_, index) => (index + 0.5 - LEGS / 2) * LEG_ALONG);
/** The cord lies on the board, and a tuft of tinder lies on it at each crossing. */
const CORD_Y = BOARD + 0.005;
const TUFT: Vec3 = [0.05, 0.014, 0.05];
/** The gallows: a post beside each back corner of the board, an arm from its top back over an end of the plank. */
const POST_X = 1.25, POST_Z = -1.65, ARM_Y = 2.4;
const PLANK_Z = -2.15, LOAD_X = 1.05;
/** The plank's pivot, its length and how far it tips; each weight, its mass and how far it hangs below its arm. */
const PIVOT_Y = 1.2, PLANK_LENGTH = 2.5;
const TIP = (12 * Math.PI) / 180;
const WEIGHT = 0.14, WEIGHT_MASS = 3, HANGER = 0.6;
/** The ball, and the cradle it rests in at the plank's middle: two ramps sloping in at CRADLE_SLOPE degrees. */
const BALL = 0.05, CRADLE_SLOPE = 6;
/**
 * Where the cord comes onto the board at each end, at its front edge, and the loop of extra cord that may hang over the
 * edge there, its two runs this far apart. And where the cord comes down each post, on its front face.
 */
const EDGE_X = 1.1, LOOP_GAP = 0.06, POST_FACE = POST_Z + 0.04;
/** How the cord is drawn: in bands half a leg long. How fast fire runs along it. */
const BANDS = 0.15, SPEED = 1.0;
/** The striker: its lock rides on a carriage, its pan over the crossing below; the carriage starts over the first. */
const BASE = BOARD + 0.05, PAN_AT = 0.08;
/** The lock, as tuned: the cock's pivot and lean, its stop as fired; the frizzen's pivot and its stop open. */
const COCK_PIVOT: Vec3 = [-0.23, 0.19, 0];
const COCK_LEAN = 20, COCK_FIRED = -(81 * Math.PI) / 180;
const FRIZZEN_PIVOT: Vec3 = [0.14, 0.125, 0];
const FRIZZEN_OPEN = -(80 * Math.PI) / 180;
const PAN_X: [number, number] = [0.04, 0.12], PAN_DEPTH = 0.08, PAN_RIM = 0.125;

/**
 * A version: which crossing is the middle of the cord (counted from the left, the first 0), and how much extra cord
 * hangs in the right-hand loop (metres).
 */
interface Version { answer: number; rightLoop: number }

/** How far down a loop of `extra` metres of cord hangs below the board's edge: its two runs, less its three short ones. */
const loopDrop = ({ extra }: { extra: number }) => Math.max(0, (extra - 3 * LOOP_GAP) / 2);

/**
 * The cord's path from the left knot to the right one: along each arm, down each post's front face, along the board's
 * end to its front edge, over the edge in a loop of extra cord `left` or `right` metres long (none for 0), and in the
 * zigzag across the middle.
 */
function cordPath({ left, right }: { left: number; right: number }): Vec3[] {
  const side = ({ sign, extra }: { sign: 1 | -1; extra: number }): Vec3[] => {
    const knot: Vec3 = [sign * LOAD_X, ARM_Y, PLANK_Z], top: Vec3 = [sign * POST_X, ARM_Y, POST_FACE];
    const foot: Vec3 = [sign * POST_X, CORD_Y, POST_FACE], end: Vec3 = [sign * EDGE_X, CORD_Y, POST_FACE];
    const out: Vec3 = [sign * EDGE_X, CORD_Y, BOARD_FRONT - 0.05], back: Vec3 = [sign * (EDGE_X - LOOP_GAP), CORD_Y, BOARD_FRONT - 0.05];
    // The loop: over the front edge, down, round a peg, and back up beside itself.
    const drop = loopDrop({ extra });
    const over = (x: number): Vec3 => [sign * x, CORD_Y, BOARD_FRONT + 0.01];
    const loop: Vec3[] = extra > 0
      ? [over(EDGE_X), [sign * EDGE_X, CORD_Y - drop, BOARD_FRONT + 0.01], [sign * (EDGE_X - LOOP_GAP), CORD_Y - drop, BOARD_FRONT + 0.01], over(EDGE_X - LOOP_GAP)]
      : [];
    return [knot, top, foot, end, out, ...loop, back];
  };
  // The zigzag: from a corner in front of the rail to one behind and back, eight legs, beginning and ending in front.
  const corners: Vec3[] = Array.from({ length: LEGS + 1 }, (_, index) =>
    [(index - LEGS / 2) * LEG_ALONG, CORD_Y, RAIL_Z + (index % 2 === 0 ? LEG_ACROSS / 2 : -LEG_ACROSS / 2)]);
  return [...side({ sign: -1, extra: left }), ...corners, ...side({ sign: 1, extra: right }).reverse()];
}

const pathLength = (path: Vec3[]) => path.slice(1).reduce((sum, point, index) => sum + length(sub(point, path[index])), 0);

/** How far along the cord from its left end (metres) its leg `leg` of the zigzag crosses the rail: halfway along that leg. */
function crossingAlong({ path, leg, left }: { path: Vec3[]; leg: number; left: number }): number {
  // The zigzag's first corner comes after the six points down the left side, and the loop's four if it has one.
  const firstCorner = left > 0 ? 10 : 6;
  return pathLength(path.slice(0, firstCorner + leg + 1)) + length([LEG_ALONG, 0, LEG_ACROSS]) / 2;
}

/** The left loop's length for a version: what makes its crossing the middle of the cord exactly, found by halving. */
function leftLoop({ answer, rightLoop }: Version): number {
  let low = 0, high = 3;
  for (let step = 0; step < 60; step++) {
    const middle = (low + high) / 2;
    const path = cordPath({ left: middle, right: rightLoop });
    // More cord on the left moves the middle of the cord left, towards the answer.
    if (crossingAlong({ path, leg: answer, left: middle }) > pathLength(path) / 2) high = middle;
    else low = middle;
  }
  return (low + high) / 2;
}

function build(r: Builder, version: Version): void {
  const left = leftLoop(version);
  const cord = cordPath({ left, right: version.rightLoop });

  // The board, and the rail the carriage rides along, on a post at each end.
  r.body({
    name: 'board', at: [0, 0, RAIL_Z], fixed: true, color: '#8a6a4a',
    parts: [
      part.box([2 * BOARD_X, 0.05, BOARD_FRONT - BOARD_BACK], { at: [0, BOARD - 0.025, (BOARD_FRONT + BOARD_BACK) / 2 - RAIL_Z], color: '#c9a77a' }),
      ...[-1, 1].flatMap((sign) => [BOARD_BACK + 0.06, BOARD_FRONT - 0.06].map((z) => part.box([0.06, BOARD - 0.05, 0.06], { at: [sign * (BOARD_X - 0.06), (BOARD - 0.05) / 2, z - RAIL_Z] }))),
      part.box([2 * BOARD_X - 0.1, 0.012, 0.016], { at: [0, BASE - 0.011, -0.11], metal: 'iron' }),
      ...[-1, 1].map((sign) => part.box([0.02, BASE - BOARD - 0.017, 0.02], { at: [sign * (BOARD_X - 0.06), (BOARD + BASE - 0.017) / 2, -0.11], metal: 'iron' })),
    ],
  });
  // A tuft of tinder lying on the cord at each crossing.
  CROSSINGS.forEach((x, index) => {
    r.body({
      name: `tuft ${index + 1}`, at: [x, BOARD + TUFT[1] / 2, RAIL_Z], fixed: true, color: '#d8b25c',
      parts: [part.box(TUFT)], burns: { catches: 'spark', lasts: 4, flame: 0.07 },
    });
  });

  // The gallows, and a weight hung from each arm on a rope that burns.
  const weights: BodyRef[] = [];
  for (const sign of [-1, 1] as const) {
    const top: Vec3 = [sign * POST_X, ARM_Y, POST_Z], knot: Vec3 = [sign * LOAD_X, ARM_Y, PLANK_Z];
    // The pegs the cord turns round: at the bottom of a loop over the board's front edge.
    const drop = loopDrop({ extra: sign < 0 ? left : version.rightLoop });
    if (drop > 0) {
      r.body({
        name: sign < 0 ? 'left peg' : 'right peg', at: [sign * (EDGE_X - LOOP_GAP / 2), CORD_Y - drop - 0.01, BOARD_FRONT + 0.01], fixed: true, metal: 'brass',
        parts: [part.cylinder(0.008, LOOP_GAP + 0.02, { rot: [0, 0, 90], visualOnly: true }), part.box([0.02, 0.02, 0.02], { at: [0, 0, -0.012], visualOnly: true })],
      });
    }
    const run = sub(knot, top), armLength = length(run);
    const turn = (trig.atan2(-run[2], run[0]) * 180) / Math.PI;
    const gallows = r.body({
      name: sign < 0 ? 'left gallows' : 'right gallows', at: [sign * POST_X, 0, POST_Z], fixed: true, color: '#7a5a3c',
      parts: [
        part.box([0.07, ARM_Y + 0.05, 0.07], { at: [0, (ARM_Y + 0.05) / 2, 0] }),
        part.box([armLength + 0.07, 0.06, 0.06], { at: [run[0] / 2, ARM_Y + 0.05, run[2] / 2], rot: [0, turn, 0] }),
        part.cylinder(0.012, 0.03, { at: [run[0], ARM_Y - 0.015, run[2]], metal: 'iron' }),
      ],
    });
    const weight = r.body({
      name: sign < 0 ? 'left weight' : 'right weight', at: [knot[0], ARM_Y - 0.03 - HANGER - WEIGHT / 2, PLANK_Z], mass: WEIGHT_MASS, metal: 'iron',
      parts: [part.box([WEIGHT, WEIGHT, WEIGHT]), part.cylinder(0.02, 0.03, { at: [0, WEIGHT / 2 + 0.015, 0], visualOnly: true })],
    });
    weights.push(weight);
    r.cable({ name: sign < 0 ? 'left rope' : 'right rope', points: [[gallows, [knot[0], ARM_Y - 0.03, PLANK_Z]], [weight, [knot[0], ARM_Y - 0.03 - HANGER, PLANK_Z]]], burns: true });
  }

  // The match cord, from the left knot down the left post, across the board in its zigzag, and up to the right knot.
  r.fuse({ name: 'match cord', points: cord.map((point) => [r.room, point]), speed: SPEED, bands: BANDS });

  // The plank on its fulcrum, a tray at each end where a weight comes down, and the ball in its cradle at the middle.
  r.box({ name: 'fulcrum', at: [0, (PIVOT_Y - 0.03) / 2, PLANK_Z], size: [0.16, PIVOT_Y - 0.03, 0.3], fixed: true, color: '#7a5a3c' });
  const rise = trig.tan((CRADLE_SLOPE * Math.PI) / 180) * 0.12;
  const plank = r.body({
    name: 'plank', at: [0, PIVOT_Y + 0.025, PLANK_Z], mass: 6, color: '#9a7650',
    parts: [
      part.box([PLANK_LENGTH, 0.05, 0.32]),
      ...[-1, 1].flatMap((sign) => [LOAD_X - 0.12, LOAD_X + 0.12].map((x) => part.box([0.02, 0.04, 0.32], { at: [sign * x, 0.045, 0] }))),
      // The cradle: a ramp each side of the middle, rising away from it.
      ...[-1, 1].map((sign) => part.hull([
        [sign * 0.005, 0.025, -0.06], [sign * 0.005, 0.025, 0.06], [sign * 0.125, 0.025, -0.06], [sign * 0.125, 0.025, 0.06],
        [sign * 0.125, 0.025 + rise, -0.06], [sign * 0.125, 0.025 + rise, 0.06],
      ])),
    ],
  });
  r.hinge(r.room, plank, { at: [0, PIVOT_Y, PLANK_Z], axis: [0, 0, 1], limits: [-TIP, TIP], friction: 60, maxForce: 3000 });
  const ball = r.ball({ name: 'ball', at: [0, PIVOT_Y + 0.05 + BALL, PLANK_Z], radius: BALL, mass: 0.3, color: 2 });

  // The striker: the lock, on a carriage over the rail, its pan open below, over the first crossing.
  const panWall = 0.01, panMiddle = (PAN_X[0] + PAN_X[1]) / 2, panWidth = PAN_X[1] - PAN_X[0];
  const startX = CROSSINGS[0] - PAN_AT;
  const carriage = r.body({
    name: 'carriage', at: [startX, BASE, RAIL_Z], mass: 6,
    parts: [
      part.box([0.35, 0.08, 0.2], { at: [-0.145, 0.04, -0.03], color: '#6b4b32' }),
      part.box([0.12, 0.08, 0.2], { at: [0.19, 0.04, -0.03], color: '#6b4b32' }),
      part.box([0.6, 0.22, 0.02], { at: [-0.03, 0.19, -0.06], metal: 'iron' }),
      // The pan: four walls round an open bottom, so what falls in it falls through onto the board.
      part.box([panWall, PAN_RIM, PAN_DEPTH + 2 * panWall], { at: [PAN_X[0] - panWall / 2, PAN_RIM / 2, 0], metal: 'iron' }),
      part.box([panWall, PAN_RIM, PAN_DEPTH + 2 * panWall], { at: [PAN_X[1] + panWall / 2, PAN_RIM / 2, 0], metal: 'iron' }),
      part.box([panWidth, PAN_RIM, panWall], { at: [panMiddle, PAN_RIM / 2, PAN_DEPTH / 2 + panWall / 2], metal: 'iron' }),
      part.box([panWidth, PAN_RIM, panWall], { at: [panMiddle, PAN_RIM / 2, -PAN_DEPTH / 2 - panWall / 2], metal: 'iron' }),
      part.cylinder(0.035, 0.03, { at: [COCK_PIVOT[0], COCK_PIVOT[1], -0.055], rot: [90, 0, 0], metal: 'iron', visualOnly: true }),
      part.cylinder(0.02, 0.03, { at: [FRIZZEN_PIVOT[0], FRIZZEN_PIVOT[1], -0.055], rot: [90, 0, 0], metal: 'iron', visualOnly: true }),
    ],
  });
  r.slide(r.room, carriage, {
    at: [startX, BASE, RAIL_Z], axis: [1, 0, 0], stops: CROSSINGS.map((x) => x - CROSSINGS[0]),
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
      // The flint, knapped to an edge along its front.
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

  // Both weights down in their trays on the plank, the plank level, and the ball still in its cradle.
  const resting = PIVOT_Y + 0.05 + WEIGHT / 2;
  r.goal(
    ...weights.map((weight, index) => r.outline(weight, { at: [(index === 0 ? -1 : 1) * LOAD_X, resting, PLANK_Z], horizontal: 0.08, vertical: 0.04, angle: 8 })),
    r.outline(ball, { at: [0, PIVOT_Y + 0.05 + BALL, PLANK_Z], horizontal: 0.04, vertical: 0.03, angle: 180 }),
    level(plank, 3),
  );
}

const VERSIONS: Version[] = [
  { answer: 2, rightLoop: 0.3 },
  { answer: 5, rightLoop: 1.2 },
  { answer: 1, rightLoop: 0 },
];

/** Move the carriage from the first crossing to the version's answer, and strike. */
const solution = ({ answer }: Version): SolutionStep[] => [
  ...(answer > 0 ? [{ click: 'carriage', times: answer }] : []),
  { click: 'cock', times: 1 },
];

export default defineRoom<Version>({
  id: 'match-cord', number: 269, title: 'Match cord', group: 'Fire',
  abilities: ['quantitative-reasoning'],
  goal: 'Drop both weights onto the plank, with the ball still in its cradle.',
  palette: 'twilight',
  size: [4.4, 3, 5],
  spawn: { at: [0, 0.95], look: [0, 1.3, -1.5] },
  variants: VERSIONS,
  solution,
  build,
});
