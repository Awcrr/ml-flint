//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fuse and trolley: a long shed. Along its back wall a straight run falls gently leftward to a lip over a pit at the
// shed's left end, a ball held at its top by a gate. Under the lip a trolley waits on a short rail that falls toward
// the wall, a cup on an arm over the line the ball comes down, tied back by a rope; let go, it runs back under the lip
// to a buffer, the cup passing under the lip for less than half a second. At the shed's right, Match cord's flint lock
// stands on the floor, its pan floored, a tuft of tinder in it, and its cock is the one lever: clicked, it falls on the
// frizzen and strikes sparks into the pan. The gate is drawn up by a weight on a cord over a pulley above it, and held
// down by a thread from a lug on its front, run under the run and over to the lock and down into its pan beside the
// tuft: the tuft alight burns the thread through and lets the gate go, as it lights the lock's cord. From the pan the
// lock's cord runs down and left along the floor, 2.2 m, then up onto the clock. In front of it, 24 cm away, the
// trolley's cord runs along the floor from the same left end to a cleat just left of the lock, where the trolley's rope
// is tied (the rope runs up a post by the cleat and along the shed at knee height to a post in front of the trolley).
// Both are one cord, burning at 0.6 m/s, drawn in bands of 5 cm, light and dark. A stick 28 cm long, a length of the
// same cord along its foot and up a peg at each end, lies on the floor at the cords' left end, and goes down only on
// the floor: laid square across the two cords anywhere along them, it carries the fire from the lock's cord to the
// trolley's there, and the further from the lock it lies, the longer the fire takes, out along one cord and back along
// the other, to burn the rope. The clock is a row of 22 drums low on a frame of its own, left of the cords and clear of
// everything in front of it, every other drum fixed and the rest on one axle. A chain turns that axle from the trip at
// the pit, high under the lip: a short axle in line with the clock's, its arm reaching back to a pad under the lip and
// its finger standing in the trolley's way. The lock's cord lies in lengths of 10 cm along the drums' front shoulders,
// one on each, the fire leaping the 4.8 cm from each length to the next, leftward. The ball coming down onto the pad,
// or the trolley's skid knocking the finger as its cup comes under the lip, turns the trip 60 degrees, and the chain
// the clock's axle with it: the turning drums carry their lengths up and over, the cord comes apart at every drum, and
// the fire stops on the drum it had reached, which stays charred to there until the reset. The goal: catch the ball in
// the trolley's cup.
//
// The crux is an interception worked out, not reacted to: the cup must come under the lip as the ball comes down, not
// before and not after, and the one strike starts both, at a fixed interval, and nothing else can: the ball goes 1.07 s
// after the lock's cord lights, every time the tuft catches, and never otherwise; so the stick must be laid where the
// fire reaches the rope exactly as long before the ball comes down as the trolley takes to get there. Both times are
// measured with the room's own clock, by trying, and the stick is set by arithmetic. The clock is read by counting
// every charred drum from the right, where the cord comes on, the first drum included:
//   1. Strike with no stick. The trolley stays; the ball comes down onto the pad and stops the clock: in v0, with 9
//      drums charred.
//   2. Lay the stick near the lock, but not at it, and strike. The cup comes first and its skid stops the clock early:
//      in every version, with the stick 60 cm from the cleat, at 4 drums. A cup that passes before the fire has reached
//      the drums (the stick within about 50 cm of the cleat) leaves only the first drum, or none, charred: lay it
//      further along.
//   3. A drum's length is 10 cm of cord, and the fire covers the stick's distance from the cleat twice, out and back:
//      move the stick away from the lock one band (5 cm) for each drum. In v0, five bands, and the cup stops the clock
//      on the ball's drum and catches it. Played so (each step as a player would read it), every version is caught on
//      the third try, from a second try's stick anywhere 55 to 70 cm from the cleat. A cup whose skid stops the clock
//      on the ball's drum always catches it; one drum either side, it mostly does (the clock reads in sixths of a
//      second; the window is about 0.4 s).
// A person can watch it instead, the fire's front on the drums as the ball drops and as the cup passes. An agent
// cannot: its frames come 0.3, 0.8, 1.5, 2.5, 3.9, 5.8, 8.3 and 11.8 s after the strike, and the ball comes down at
// 6.77, 7.53 and 8.25 s in the three versions, between frames. The clock keeps the reading for it: after the try the
// drums show their lengths charred up to the one where the fire stopped and banded beyond, and nothing stands between
// them and the floor in front. Read it standing at the clock, within about half a metre of its front, looking down:
// there every drum's length shows, the fixed drums' on their front shoulders and the turned drums' carried over their
// tops. From the spawn the turned drums' lengths lie over the tops, away from the eye, and only the fixed drums' show:
// the reading there is good only to a pair of drums (v1, seven charred fixed drums: 13 or 14). The cup arrives early
// with the stick near the lock, and its skid's reading says by how much; it arrives late with the stick far along, when
// the ball stops the clock first (on its own reading, which says only "late"), or the ball, just late, strikes the
// cup's coming rim and falls aside, and the cup stops the clock a drum or two after the ball's reading (a cup a little
// late can meet the ball as it falls, the trip half-turning and springing back, and the clock runs on to the cup's
// time: still telling the player which way and how far). With no stick the cup never comes.
//
// The box: the stick laid nearest the lock, the shortest way to the rope, must be best. The trap: there the cup has
// crossed and stands at the buffer long before the ball comes down, almost 3 s early in v0 and over 4 s in v2.
//
// Variants: the run's length, so the ball's time and the answer; the lock, cords, stick, clock and trolley the same.
// Measured from the cleat (the right end of the two cords), d is where the stick catches the ball:
//     v0  run 3.35 m: the ball at the cup's rim 6.77 s after the strike; it stops the clock at 9 drums;
//         d 0.80-0.90 m (x 1.70-1.80)
//     v1  run 3.95 m: 7.53 s; 14 drums; d 1.025-1.15 m (x 1.45-1.575)
//     v2  run 4.53 m: 8.25 s; 18 drums (of 22); d 1.25-1.35 m (x 1.25-1.35)
// A player tells them apart by looking, at the run's length, or by trying, the reading. Each window is 10 to 12.5 cm of
// stick (it also catches v0 at 1.675 and v2 at 1.375, the ball bouncing in off the rim), the windows 22.5 cm apart, so
// no version's stick catches another's ball, nor does a lay 5 or 10 cm off it: the gaps between windows are 10 to 12.5
// cm (15 cm off reaches the next window). Laid pegs-down or on its side, the stick's windows shift by up to 7.5 cm but
// stay apart. Each solution is the stick taken, laid square across the two cords at the middle of its window, and the
// cock clicked.
//
// How it is built:
// - The clock's lengths have gaps: a fuse's end flares 5 cm round (fire.ts), and a flame lights at once whatever cord
//   lies inside it, so lengths laid end to end would lose 5 cm at every junction and the clock would run at twice the
//   cord's speed. With 10 cm lengths 4.8 cm apart, the flare lights only the next length's first 2 mm, and each length
//   takes as long as 10 cm of plain cord: a drum on the clock is a band pair on the floor.
// - The same flare is why the stick's cord runs up a peg at each end: a stick whose cord ended a few centimetres past a
//   floor cord would light 5 cm of that cord at once, and the clock would read half a drum high whenever a stick had
//   been laid. With the ends 7 cm up, the flares stand clear, and the clock reads the same with a stick laid late as
//   with none.
// - The cord on the drums' front shoulder, 45 degrees up: turned 60 degrees up and back, a turning drum's length moves
//   9.7 cm across the line, out of the flare's 5 cm, and the cord has come apart by 33 degrees. Turned, the lengths sit
//   just past the drums' tops, still in view from in front and above.
// - The trip weighs 0.3 kg, balanced (a counterweight in front of its axle against the pad) and held by a notch of
//   0.1 N m, so the ball's fall or the skid's knock turns it at once; the clock's axle follows it by the chain (a
//   coupling, ratio 1, the clock's hinge driven stiffly: with a hinge's default damping it lags a fifth of a second),
//   so a cup's reading and a ball's are taken within a few hundredths of a second of the trip, both. The clock stands
//   low, apart from the trip, because the cords lie on the floor: at a bench's height, the lock's cord would climb 0.9
//   m to it, and the clock would read 1.5 s later.
// - The trolley is 10 kg on a slide with friction 15.2 (velocity damping), so it runs back at a steady 0.45 m/s and its
//   skid pushes the finger through without stalling (at 4 kg it stops dead for a fifth of a second, widening the
//   window). Its rails are set 1 cm under its level frame's high end: resting on the rails, the frame would jitter and
//   the room never come to rest.
// - The skid's place: it trails the cup by the trip's reach behind the axle and 3 cm more, so it knocks the finger when
//   the cup's middle is 7-8 cm past the lip's line, when a ball falling into the cup would have reached the pad, and a
//   cup stopping the clock on the ball's drum is the middle of the window.
// - The ball: linear damping 1.0 and spin damping 0.5, so it rolls down the 5.6 degree run at a steady 0.7-0.8 m/s and
//   leaves the lip at one speed in every version, landing on the same spot, and stops spinning in the bin (with the
//   default spin damping it spins there for two minutes, and the room is not at rest).
// - The gate goes only when the thread burns, and only the tuft's flame reaches the thread (it runs nowhere near any
//   cord, high over the cords and down into the pan), so neither the cock's travel nor any click lets the ball go: only
//   the strike that lights the tuft, which lights the lock's cord in the same step. A rope that burns catches 0.3 s
//   after a flame reaches it and parts 0.6 s later (fire.ts), and the weight draws the gate up in another 0.17 s, so
//   the ball goes a fixed 64 steps (1.07 s) after the fuse lights. Fire moves nothing faster: the frizzen, thrown open
//   by the blow, would lift the gate within steps, but a cock pulled back as it meets the frizzen strikes enough sparks
//   to light the tuft without throwing the frizzen open, and the ball would then wait for a later strike.
// - The frizzen has no handle: closed again after a strike, it would let the cock strike a second time, after the ball
//   had gone, at a moment timed by hand.
// - The stick is seat-only with no seat, so it goes down loose only on the room's own floor, where the cords lie: never
//   on any part. A try takes about ten seconds from the strike until the ball lies still.
//
// Struck 0.8 s or 14 s after the room starts, the ball reaches the rim at the same time; the room plays by the step
// from a reset, so release to release the ball's time varies by less than a step (1/60 s), against a window of 0.4 s.
// Whatever the click spacing, the ball goes exactly 64 steps after the lock's cord lights, or neither starts. A stick
// laid late leaves the clock's reading as it is with none. The stick on the floor opens and jams nothing.
//
// Other ways in. No click pattern times the ball by hand: the ball goes only when the thread burns, and only the strike
// that lights the tuft burns it (a gate that one click could hold and a later click let go would let the interception
// be timed by hand, and one stick open every version). The thread holds against every click pattern, and nothing else
// lights or breaks it. The stick cannot hold the ball: laid across the trough below the gate it would stop
// the ball, and let it roll on whenever it was taken, so it goes down only on the floor, where the cords and the clock
// lie. Left open: a stick turned and laid along the lock's cord makes the clock read 11 drums for the ball's 9 in v0
// (two cords side by side within 2 cm light each other ahead, fire.ts), the player's own placement, undone by the
// reset; a lay across the cord's climb onto the drums is refused (the climb stands off the floor), and the stick cannot
// be dropped on the pad. The ball and the gate show the version from the spawn, so a player who knows the three answers
// needs one look and three actions.
//
// Why it is built so: two cords and a stick laid anywhere along them, not three fuses of set lengths with one gap each.
// With three, the answer is one choice of three. The clock stops
// itself: how far the fuses have burnt when the ball drops is an instant no agent's frame catches, and a person must
// watch two places at once for it. The run is straight, not a zigzag: turns scatter the ball's time and its speed at
// the lip. The cock is the lever, and the tuft it lights burns the gate's thread. The window is 0.4 s, so that the
// clock's resolution (a sixth of a second) always lands a reading-matched stick inside it. Its abilities: prediction (a
// try spoils the room until the reset, and the stick's place is worked out from two tries' readings), quantitative
// reasoning (half the clock's difference, in bands) and experimentation (the times are found by trying).

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { SolutionStep } from '../core/types.ts';

const DEG = Math.PI / 180;

/** Where the ball comes down from the lip, and the trolley's line across the pit beside it, at the shed's left end. */
const DROP_X = -3.2;
const TROLLEY_X = DROP_X - 0.38;
/** The ball run along the back wall: its line, its lip, how steeply it rises from the lip, and its trough. */
const RUN_Z = -2.3;
const LIP_X = DROP_X + 0.155, LIP_Y = 1.45;
const RUN_SLOPE = 5.6;
const TROUGH_WIDTH = 0.1, TROUGH_FLOOR = 0.02, TROUGH_WALL = 0.05;
/** The ball: its size and weight, and the damping that keeps it rolling at one pace down the run. */
const BALL = 0.04, BALL_MASS = 0.3, BALL_DAMPING = 1.0, BALL_SPIN_DAMPING = 0.5;
/** The gate across the run in front of the ball, and how far its weight lifts it once the thread holding it burns. */
const GATE = 0.012, GATE_LIFT = 0.1;

/**
 * The lock's cord and, in front of it, the trolley's cord, along the floor 24 cm apart: the ladder the stick goes on.
 * The stick goes down only on the floor, so nothing carried ever lies in the ball's way, the trolley's or the cup.
 */
const OUT_Z = -1.68, CORD_Z = -1.44;
const ON_FLOOR = 0.005;
/** The stick: 28 cm long, so it reaches across both cords only when laid square to them and between them. */
const STICK = 0.28;
/** The height the trolley's rope runs at, from its cleat by the lock to the trolley. */
const ROPE_Y = 0.45;
/**
 * The clock: a row of drums on one line, low behind the cords' left end, on a frame of its own, every other one fixed
 * and the rest on one axle, the cord laid along them on their front shoulder in lengths of 10 cm, one on each drum,
 * the fire leaping the 4.8 cm from each to the next, leftward. Turned on its axle, the roller carries its lengths up
 * and back, and the cord comes apart at every drum.
 */
const ROLLER_Y = 0.16, ROLLER_Z = -1.92, ROLLER_R = 0.1;
/**
 * The trip at the pit, high under the lip: a short axle in line with the clock's, its arm reaching back to the pad
 * under the lip, its finger standing in the trolley's way, and a chain from its sprocket down to the clock's, which
 * turns the clock's axle with it.
 */
const TRIP_Y = 0.83, TRIP_X = DROP_X + 0.23, SPROCKET = 0.05;
const LENGTH = 0.1, PITCH = 0.148, DRUMS = 22;
/** The first drum, a fixed one, where the lock's cord comes onto the clock at its right end. */
const CLOCK_X0 = 0.28;
const SHOULDER = 45 * DEG;
const CLOCK_Y = ROLLER_Y + (ROLLER_R + 0.004) * trig.sin(SHOULDER), CLOCK_Z = ROLLER_Z + (ROLLER_R + 0.004) * trig.cos(SHOULDER);
/** How far the trip turns when knocked, its weight, the notch that holds it, the pad under the lip, the finger. */
const TRIPPED = -60 * DEG;
const TRIP_MASS = 0.3, ROLLER_MASS = 1, NOTCH_HOLD = 0.1, PAD = 0.16, PAD_Y = 1.04, FINGER = 0.2;
/** Where the lock's cord leaves the floor for the first drum. */
const TURN_X = CLOCK_X0 + LENGTH / 2;
/** The ladder's ends: the trolley's cord runs beside the lock's from LADDER_X[0] to the cleat at LADDER_X[1]. */
const LADDER_X: [number, number] = [TURN_X + 0.07, 2.6];

/** The lock, on the floor at the ladder's right end, as Fuse board's. */
const LOCK_X = 3.0, LOCK_Y = 0, LOCK_Z = -1.53;
const COCK_PIVOT: Vec3 = [-0.23, 0.19, 0];
const COCK_LEAN = 20, COCK_FIRED = -(81 * Math.PI) / 180;
const FRIZZEN_PIVOT: Vec3 = [0.14, 0.125, 0];
const FRIZZEN_OPEN = -(80 * Math.PI) / 180;
const PAN_X: [number, number] = [0.04, 0.12], PAN_DEPTH = 0.08, PAN_FLOOR = 0.095, PAN_RIM = 0.125;

/** The trolley's rail: how it falls toward the back, where the cup starts and where the buffer stops it. */
const RAIL_SLOPE = 4;
const CUP_START_Z = -1.9, CUP_STOP_Z = -2.5;
const TROLLEY_MASS = 10, TROLLEY_FRICTION = 15.2;
const CUP_R = 0.095, CUP_DEPTH = 0.16, CUP_FLOOR_Y = 1.12;
/** How far behind the cup the skid trails past the finger: it knocks it as a ball falling into the cup would reach the pad. */
const SKID_LAG = 0.03;

/** A version: how long the run is from the gate to the lip (metres), and where along the ladder its stick goes. */
interface Version { run: number; stick: number }

function build(r: Builder, version: Version): void {
  const sin = trig.sin(RUN_SLOPE * DEG), cos = trig.cos(RUN_SLOPE * DEG);
  // A point along the run's floor, `u` metres up it from the lip, and `up` above the floor, square to it.
  const onRun = (u: number, up = 0): Vec3 => [LIP_X + u * cos - up * sin, LIP_Y + u * sin + up * cos, RUN_Z];
  const gateU = version.run, ballU = gateU + GATE / 2 + BALL + 0.003, endU = ballU + BALL + 0.02;

  // The run: a trough from the lip up to its closed upper end, on posts.
  const mid = onRun(endU / 2, -TROUGH_FLOOR / 2);
  r.body({
    name: 'run', at: mid, rot: [0, 0, RUN_SLOPE], fixed: true, color: '#9a7650', friction: 0.6,
    parts: [
      part.box([endU, TROUGH_FLOOR, TROUGH_WIDTH + 0.024]),
      ...[-1, 1].map((side) => part.box([endU, TROUGH_WALL, 0.012], { at: [0, TROUGH_WALL / 2, side * (TROUGH_WIDTH / 2 + 0.006)] })),
      part.box([0.012, TROUGH_WALL, TROUGH_WIDTH], { at: [endU / 2 - 0.006, TROUGH_WALL / 2, 0] }),
    ],
  });
  for (const u of [0.15, endU - 0.1]) {
    const foot = onRun(u, -TROUGH_FLOOR);
    r.box({ at: [foot[0], foot[1] / 2, RUN_Z - 0.09], size: [0.05, foot[1], 0.05], fixed: true, color: '#7a5a3c' });
  }
  const ball = r.ball({ name: 'ball', at: onRun(ballU, BALL + 0.001), radius: BALL, mass: BALL_MASS, color: 2, linearDamping: BALL_DAMPING, angularDamping: BALL_SPIN_DAMPING, restitution: 0.1 });

  // The gate across the run in front of the ball: a plate on a slide straight up in a guide, drawn up by a weight on a
  // cord over a pulley above it and held down by a thread from a lug on its front, which runs under the run and over
  // to the lock and down into its pan, through the tuft's flame. Only the tuft alight burns the thread, and the tuft
  // also lights the lock's cord: so the ball goes 0.9 s after the fuse lights, every time, and never without it.
  const floorAt = onRun(gateU, 0);
  const gateAt: Vec3 = [floorAt[0], floorAt[1] + 0.04, RUN_Z];
  const lugZ = TROUGH_WIDTH / 2 + 0.03;
  const gate = r.body({
    name: 'gate', at: gateAt, mass: 0.2, metal: 'iron',
    parts: [part.box([GATE, 0.07, TROUGH_WIDTH - 0.004]), part.box([0.03, 0.012, 0.05], { at: [0, 0.025, lugZ] })],
  });
  r.slide(r.room, gate, { at: gateAt, axis: [0, 1, 0], limits: [0, GATE_LIFT], friction: 0.5 });
  // The weight that draws the gate up, hanging behind the run from a pulley above the gate.
  const pulleyUp: Vec3 = [gateAt[0], floorAt[1] + 0.45, RUN_Z], weightAt: Vec3 = [gateAt[0], floorAt[1] + 0.12, RUN_Z - 0.17];
  r.body({
    name: 'gate pulley', at: pulleyUp, fixed: true, color: '#7a5a3c',
    parts: [
      part.cylinder(0.03, 0.02, { at: [0, 0, -0.085], rot: [90, 0, 0], metal: 'iron', visualOnly: true }),
      part.box([0.03, 0.03, 0.2], { at: [0, 0.035, -0.12] }),
      part.box([0.03, pulleyUp[1] + 0.05, 0.03], { at: [0, -(pulleyUp[1] + 0.05) / 2 + 0.05, -0.23] }),
    ],
  });
  const gateWeight = r.body({ name: 'gate weight', at: weightAt, mass: 1, metal: 'iron', parts: [part.box([0.06, 0.08, 0.06])] });
  r.slide(r.room, gateWeight, { at: weightAt, axis: [0, 1, 0], limits: [-GATE_LIFT - 0.05, 0.02], friction: 0.5 });
  r.cable({
    name: 'gate cord', points: [
      [gate, [gateAt[0], gateAt[1] + 0.035, RUN_Z]], [r.room, [pulleyUp[0], pulleyUp[1], RUN_Z]], [r.room, [pulleyUp[0], pulleyUp[1], weightAt[2]]],
      [gateWeight, [weightAt[0], weightAt[1] + 0.04, weightAt[2]]],
    ],
  });
  // The guide behind the trough the gate rides in.
  r.body({
    name: 'guide', at: [gateAt[0], floorAt[1] + 0.1, RUN_Z - TROUGH_WIDTH / 2 - 0.03], fixed: true, color: '#7a5a3c',
    parts: [
      part.box([0.05, 0.2, 0.02], { at: [0, 0, -0.01] }),
    ],
  });

  // The clock's frame on the floor: its fixed drums, a rail under the drums on legs, a bracket under each fixed drum.
  const drumXs = Array.from({ length: DRUMS }, (_, k) => CLOCK_X0 - k * PITCH);
  const fixedXs = drumXs.filter((_, k) => k % 2 === 0), turningXs = drumXs.filter((_, k) => k % 2 === 1);
  const rollerEnds: [number, number] = [drumXs[DRUMS - 1] - PITCH / 2, CLOCK_X0 + PITCH / 2];
  const drum = (x: number, at: (x: number, y: number, z: number) => Vec3) => part.cylinder(ROLLER_R, PITCH - 0.006, { at: at(x, ROLLER_Y, ROLLER_Z), rot: [0, 0, 90] });
  const frameMidX = (rollerEnds[0] + rollerEnds[1]) / 2;
  const onFrame = (x: number, y: number, z: number): Vec3 => [x - frameMidX, y, z - ROLLER_Z];
  const railY = ROLLER_Y - ROLLER_R - 0.03;
  const frame = r.body({
    name: 'clock frame', at: [frameMidX, 0, ROLLER_Z], fixed: true, color: '#7a5a3c',
    parts: [
      ...fixedXs.map((x) => ({ ...drum(x, onFrame), color: '#c9a77a' })),
      part.box([rollerEnds[1] - rollerEnds[0], 0.02, 0.08], { at: onFrame(frameMidX, railY, ROLLER_Z) }),
      ...fixedXs.map((x) => part.box([0.04, ROLLER_Y - ROLLER_R - railY, 0.04], { at: onFrame(x, (ROLLER_Y - ROLLER_R + railY) / 2, ROLLER_Z) })),
      ...[rollerEnds[0] + 0.1, frameMidX, rollerEnds[1] - 0.1].map((x) => part.box([0.05, railY, 0.05], { at: onFrame(x, railY / 2, ROLLER_Z) })),
      // The trip's bearing post at the pit, and the chain's guard.
      part.box([0.05, TRIP_Y - 0.02, 0.05], { at: onFrame(TRIP_X + 0.04, (TRIP_Y - 0.02) / 2, ROLLER_Z - 0.06) }),
    ],
  });

  // The clock's roller: the turning drums on one axle, a sprocket at its left end under the trip's.
  const clockAxle: [number, number] = [TRIP_X - 0.02, rollerEnds[1]];
  const rollerMid = (clockAxle[0] + clockAxle[1]) / 2;
  const rel = (x: number, y: number, z: number): Vec3 => [x - rollerMid, y - ROLLER_Y, z - ROLLER_Z];
  const roller = r.body({
    name: 'roller', at: [rollerMid, ROLLER_Y, ROLLER_Z], mass: ROLLER_MASS, color: '#b0885a',
    parts: [
      ...turningXs.map((x) => drum(x, rel)),
      part.cylinder(0.015, clockAxle[1] - clockAxle[0], { at: rel(rollerMid, ROLLER_Y, ROLLER_Z), rot: [0, 0, 90], visualOnly: true, metal: 'iron' }),
      part.sprocket(SPROCKET, 0.015, { at: rel(TRIP_X, ROLLER_Y, ROLLER_Z), rot: [0, 0, 90], visualOnly: true, metal: 'iron' }),
    ],
  });
  const clockHinge = r.hinge(frame, roller, { at: [rollerMid, ROLLER_Y, ROLLER_Z], axis: [1, 0, 0], limits: [TRIPPED - 0.05, 0.05], stiffness: 3000, damping: 30, maxForce: 50 });

  // The trip: its arm reaches back under the lip to a pad, a finger stands up in the trolley's way, and a sprocket over
  // the clock's. The pad's pull about the axle is balanced by a counterweight in front: the trip stands balanced, held
  // only by its notch, so the least knock turns it, and the chain turns the clock with it.
  const tripAxle: [number, number] = [TROLLEY_X - 0.03, TRIP_X + 0.02];
  const tripMid = (tripAxle[0] + tripAxle[1]) / 2;
  const onTrip = (x: number, y: number, z: number): Vec3 => [x - tripMid, y - TRIP_Y, z - ROLLER_Z];
  const pad: Vec3 = [PAD, 0.008, PAD], padReach = ROLLER_Z - RUN_Z, padRise = PAD_Y - TRIP_Y;
  const weightReach = 0.15, weightSide = trig.cbrt((pad[0] * pad[1] * pad[2] * padReach) / weightReach);
  const trip = r.body({
    name: 'trip', at: [tripMid, TRIP_Y, ROLLER_Z], mass: TRIP_MASS, color: '#b0885a',
    parts: [
      part.cylinder(0.015, tripAxle[1] - tripAxle[0], { at: onTrip(tripMid, TRIP_Y, ROLLER_Z), rot: [0, 0, 90], visualOnly: true, metal: 'iron' }),
      part.sprocket(SPROCKET, 0.015, { at: onTrip(TRIP_X, TRIP_Y, ROLLER_Z), rot: [0, 0, 90], visualOnly: true, metal: 'iron' }),
      part.box([0.03, 0.02, trig.hypot(padReach, padRise)], { at: onTrip(DROP_X, TRIP_Y + padRise / 2, ROLLER_Z - padReach / 2), rot: [(trig.atan2(padRise, padReach) * 180) / Math.PI, 0, 0], visualOnly: true }),
      part.box(pad, { at: onTrip(DROP_X, PAD_Y, RUN_Z) }),
      part.box([0.03, FINGER, 0.025], { at: onTrip(TROLLEY_X, TRIP_Y + FINGER / 2, ROLLER_Z) }),
      part.box([weightSide, weightSide, weightSide], { at: onTrip(DROP_X, TRIP_Y, ROLLER_Z + weightReach), metal: 'iron' }),
    ],
  });
  const tripHinge = r.hinge(frame, trip, { at: [tripMid, TRIP_Y, ROLLER_Z], axis: [1, 0, 0], limits: [TRIPPED, 0], notches: { at: [0, TRIPPED], hold: NOTCH_HOLD }, stiffness: 20, damping: 0.1 });
  r.couple(tripHinge, clockHinge, 1);
  // The chain between the two sprockets, its two strands.
  for (const side of [-1, 1]) {
    r.cable({ name: `chain ${side < 0 ? 'back' : 'front'}`, straight: true, length: TRIP_Y - ROLLER_Y + 0.2, points: [[trip, [TRIP_X, TRIP_Y, ROLLER_Z + side * SPROCKET]], [roller, [TRIP_X, ROLLER_Y, ROLLER_Z + side * SPROCKET]]] });
  }

  // The lock on the floor at the ladder's right end: a block, its plate, the pan on its face, the tuft in the pan.
  const panWall = 0.01, panMiddle = (PAN_X[0] + PAN_X[1]) / 2, panWidth = PAN_X[1] - PAN_X[0];
  const lock = r.body({
    name: 'lock', at: [LOCK_X, LOCK_Y, LOCK_Z], fixed: true,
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
    name: 'tuft', at: [LOCK_X + panMiddle, LOCK_Y + PAN_FLOOR + 0.011, LOCK_Z], fixed: true, color: '#d8b25c',
    parts: [part.box([0.06, 0.022, 0.05])], burns: { catches: 'spark', lasts: 5, flame: 0.08 },
  });
  const at = (offset: Vec3): Vec3 => [LOCK_X + offset[0], LOCK_Y + offset[1], LOCK_Z + offset[2]];
  const panX = LOCK_X + 0.08, panY = LOCK_Y + PAN_FLOOR + 0.003;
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
    handle: false,
  });

  // The cock is the one lever: a click lets it fall on the frizzen and strike sparks into the pan.
  r.hinge(lock, cock, {
    at: at(COCK_PIVOT), axis: [0, 0, 1], stops: [0, COCK_FIRED], stiffness: 2000, damping: 3, maxForce: 8,
    handle: { name: 'cock', at: [-0.04, 0.285, 0], normal: [-0.45, 0.89, 0], along: [0, 0, 1], look: 'lift' },
  });
  // The thread that holds the gate down: from under the gate's lug down to a pulley, along under the run to the lock's
  // end, forward over the lock and down into the pan beside the tuft, where it is tied.
  const threadZ = RUN_Z + lugZ, underY = floorAt[1] - 0.3, lowRun = LIP_Y - 0.25;
  const threadPoints: Vec3[] = [
    [gateAt[0], gateAt[1] + 0.019, threadZ], [gateAt[0], underY, threadZ], [panX + 0.25, lowRun, threadZ],
    [panX + 0.25, 1.4, LOCK_Z], [panX + 0.02, 1.4, LOCK_Z], [panX + 0.02, LOCK_Y + PAN_FLOOR + 0.03, LOCK_Z],
  ];
  r.body({
    name: 'thread pulleys', at: [gateAt[0], underY, threadZ], fixed: true, color: '#7a5a3c',
    parts: [
      ...threadPoints.slice(1, 5).map((point) => part.cylinder(0.02, 0.015, { at: [point[0] - gateAt[0], point[1] - underY, point[2] - threadZ], rot: [90, 0, 0], metal: 'iron', visualOnly: true })),
      part.box([0.03, underY + 0.02, 0.03], { at: [0, -underY / 2, 0.02] }),
      part.box([0.04, 1.4, 0.04], { at: [panX + 0.25 - gateAt[0], 0.7 - underY, LOCK_Z - threadZ + 0.03] }),
    ],
  });
  r.cable({ name: 'gate thread', burns: true, points: threadPoints.map((point, k) => [k === 0 ? gate : r.room, point]) });

  // The cord from the lock: from the pan, back through the lock, down and along the floor to the ladder's left end, up
  // onto the first drum's shoulder, and on along the drums in lengths, every other one on a turning drum.
  r.fuse({
    name: 'lock cord', bands: 0.05, points: [
      [panX, panY, LOCK_Z], [panX, panY, OUT_Z], [panX, ON_FLOOR, OUT_Z], [TURN_X, ON_FLOOR, OUT_Z],
      [TURN_X, CLOCK_Y, CLOCK_Z], [CLOCK_X0 - LENGTH / 2, CLOCK_Y, CLOCK_Z],
    ].map((p) => [r.room, p as Vec3]),
  });
  drumXs.forEach((x, k) => {
    if (k === 0) return;
    const on = k % 2 === 1 ? roller : r.room;
    r.fuse({ name: `clock ${k}`, bands: 0.05, points: [[on, [x + LENGTH / 2, CLOCK_Y, CLOCK_Z]], [on, [x - LENGTH / 2, CLOCK_Y, CLOCK_Z]]] });
  });

  // The trolley's cord: beside the lock's from the left end of the ladder to its right, where the rope is tied.
  r.fuse({ name: 'trolley cord', bands: 0.05, points: [[r.room, [LADDER_X[0], ON_FLOOR, CORD_Z]], [r.room, [LADDER_X[1], ON_FLOOR, CORD_Z]]] });

  // The trolley: a frame on a rail that falls toward the back wall, the cup on an arm over the line the ball comes
  // down, a skid under the frame that knocks the trip's finger as the cup comes under the lip.
  const railSin = trig.sin(RAIL_SLOPE * DEG), railCos = trig.cos(RAIL_SLOPE * DEG);
  const deckY = CUP_FLOOR_Y - 0.02;
  const skidZ = CUP_START_Z + (ROLLER_Z - RUN_Z) + SKID_LAG;
  const frameZ: [number, number] = [CUP_START_Z - 0.08, skidZ + 0.1];
  const frameMid = (frameZ[0] + frameZ[1]) / 2;
  const staves = 12, cupX = DROP_X - TROLLEY_X;
  const trolley = r.body({
    name: 'trolley', at: [TROLLEY_X, deckY, frameMid], mass: TROLLEY_MASS, color: 3,
    parts: [
      part.box([0.12, 0.03, frameZ[1] - frameZ[0]]),
      part.box([Math.abs(cupX) + 0.05, 0.02, 0.06], { at: [cupX / 2, 0.005, CUP_START_Z - frameMid] }),
      // The cup: a floor and a ring of staves.
      part.cylinder(CUP_R + 0.01, 0.015, { at: [cupX, CUP_FLOOR_Y - deckY - 0.0075, CUP_START_Z - frameMid] }),
      ...Array.from({ length: staves }, (_, k) => {
        const angle = (2 * Math.PI * k) / staves;
        return part.box([0.012, CUP_DEPTH, 2 * (CUP_R + 0.01) * trig.tan(Math.PI / staves) + 0.004], {
          at: [cupX + (CUP_R + 0.006) * trig.cos(angle), CUP_FLOOR_Y - deckY + CUP_DEPTH / 2, CUP_START_Z - frameMid + (CUP_R + 0.006) * trig.sin(angle)],
          rot: [0, (-angle * 180) / Math.PI, 0],
        });
      }),
      // The skid, hanging under the frame.
      part.box([0.03, 0.08, 0.02], { at: [0, -0.055, skidZ - frameMid] }),
    ],
  });
  r.slide(r.room, trolley, {
    at: [TROLLEY_X, deckY, frameMid], axis: [0, -railSin, -railCos], limits: [0, (CUP_START_Z - CUP_STOP_Z) / railCos], friction: TROLLEY_FRICTION,
  });
  // The rope that holds the trolley: tied to a cleat on the floor at the trolley cord's end, up a post beside it,
  // forward and along the shed at knee height, in front of the clock and below the line it is read along, to a pulley
  // low on a post in front of the trolley, up it and over a pulley at its top, back to the frame.
  const cleatX = LADDER_X[1] + 0.03, pulleyZ = -1.08;
  r.body({
    name: 'cleat', at: [cleatX + 0.015, 0, CORD_Z], fixed: true, color: '#7a5a3c',
    parts: [
      part.box([0.03, 0.02, 0.05], { at: [0, 0.01, 0], metal: 'iron' }),
      part.box([0.03, ROPE_Y + 0.02, 0.03], { at: [0.03, (ROPE_Y + 0.02) / 2, 0] }),
      part.box([0.03, 0.03, CORD_Z - pulleyZ].map(Math.abs) as Vec3, { at: [0.03, ROPE_Y + 0.035, (pulleyZ - CORD_Z) / 2] }),
      ...[CORD_Z, pulleyZ].map((z) => part.cylinder(0.02, 0.015, { at: [-0.015, ROPE_Y, z - CORD_Z], rot: [0, 0, 90], metal: 'iron', visualOnly: true })),
    ],
  });
  const post = r.body({
    name: 'post', at: [TROLLEY_X, 0, pulleyZ + 0.03], fixed: true, color: '#7a5a3c',
    parts: [
      part.box([0.06, deckY + 0.05, 0.05], { at: [0, (deckY + 0.05) / 2, 0] }),
      ...[deckY + 0.02, ROPE_Y].map((y) => part.cylinder(0.03, 0.07, { at: [0, y, -0.03], rot: [0, 0, 90], metal: 'iron', visualOnly: true })),
    ],
  });
  r.cable({
    name: 'trolley rope', burns: true, points: [
      [r.room, [cleatX, 0.015, CORD_Z]], [r.room, [cleatX, ROPE_Y, CORD_Z]], [r.room, [cleatX, ROPE_Y, pulleyZ]],
      [post, [TROLLEY_X + 0.035, ROPE_Y, pulleyZ]], [post, [TROLLEY_X + 0.035, deckY + 0.02, pulleyZ]], [trolley, [TROLLEY_X, deckY + 0.02, frameZ[1]]],
    ],
  });
  // The rails under the frame's two edges, falling with it, on legs, and the buffer at their far end.
  const railAt = (z: number): Vec3 => [TROLLEY_X, deckY - 0.015 - 0.01 - 0.015 + (z - frameZ[1]) * trig.tan(RAIL_SLOPE * DEG), z];
  const railEnds: [number, number] = [pulleyZ - 0.12, CUP_STOP_Z - 0.2];
  const railMid = railAt((railEnds[0] + railEnds[1]) / 2), railLength = (railEnds[0] - railEnds[1]) / railCos;
  r.body({
    name: 'rails', at: railMid, fixed: true, color: '#7a5a3c',
    parts: [
      ...[-1, 1].map((side) => part.box([0.02, 0.03, railLength], { at: [side * 0.05, 0, 0], rot: [-RAIL_SLOPE, 0, 0] })),
      ...railEnds.flatMap((z) => [-1, 1].map((side) => {
        const top = railAt(z)[1] - 0.015;
        return part.box([0.03, top, 0.03], { at: [side * 0.05, top / 2 - railMid[1] - 0.015, z - railMid[2] + Math.sign(railMid[2] - z) * 0.03] });
      })),
      // The buffer the frame comes up against.
      part.box([0.14, 0.06, 0.04], { at: [0, railAt(CUP_STOP_Z - 0.1)[1] - railMid[1] + 0.045, CUP_STOP_Z - 0.1 - railMid[2] - 0.002], color: '#8a7f70' }),
    ],
  });

  // The pit under the lip: a bin the ball falls into, behind the roller's axle.
  const binZ: [number, number] = [ROLLER_Z - 0.14, -2.7], binX: [number, number] = [DROP_X - 0.22, DROP_X + 0.22];
  const binW = binX[1] - binX[0], binD = binZ[0] - binZ[1];
  r.body({
    name: 'bin', at: [(binX[0] + binX[1]) / 2, 0, (binZ[0] + binZ[1]) / 2], fixed: true, color: '#8a7f70',
    parts: [
      part.box([binW, 0.04, binD], { at: [0, 0.15, 0] }),
      ...[-1, 1].map((s) => part.box([0.02, 0.3, binD], { at: [s * (binW / 2 - 0.01), 0.3, 0] })),
      ...[-1, 1].map((s) => part.box([binW, 0.3, 0.02], { at: [0, 0.3, s * (binD / 2 - 0.01)] })),
    ],
  });

  // The stick with a length of cord along it, lying on the floor at the ladder's left end. It goes down only on the
  // floor: never on the run, the gate, the trolley, its rails or the cup, where it could hold the ball or the cup back
  // and let either go when the player liked. The cord runs along its foot and up a peg at each end, so the flare at
  // each end of it stands clear of the floor's cords: a flare there would light 5 cm of the cord it lay beside at once
  // and run the clock ahead.
  const stickAt: Vec3 = [LADDER_X[0] - 0.1, 0.01, CORD_Z + STICK / 2 + 0.1];
  const peg = 0.07;
  const stick = r.body({
    name: 'stick', at: stickAt, mass: 0.1, carry: true, seatsOnly: true, color: '#c9a77a',
    parts: [part.box([0.02, 0.02, STICK]), ...[-1, 1].map((end) => part.box([0.02, peg, 0.02], { at: [0, peg / 2, end * (STICK / 2 - 0.01)] }))],
  });
  const cordX = stickAt[0] + 0.012, footY = stickAt[1] - 0.005, topY = stickAt[1] + peg;
  r.fuse({
    name: 'stick cord', bands: 0.05, points: [
      [cordX, topY, stickAt[2] - STICK / 2 + 0.01], [cordX, footY, stickAt[2] - STICK / 2 + 0.01],
      [cordX, footY, stickAt[2] + STICK / 2 - 0.01], [cordX, topY, stickAt[2] + STICK / 2 - 0.01],
    ].map((p) => [stick, p as Vec3]),
  });

  // The ball in the cup, the trolley against its buffer.
  r.goal(r.outline(ball, { at: [DROP_X, CUP_FLOOR_Y + BALL - (CUP_START_Z - CUP_STOP_Z) * trig.tan(RAIL_SLOPE * DEG), CUP_STOP_Z], horizontal: 0.1, vertical: 0.05, angle: 180 }));
}

const VERSIONS: Version[] = [{ run: 3.35, stick: 1.75 }, { run: 3.95, stick: 1.5 }, { run: 4.53, stick: 1.3 }];

/** Lay the stick across the two cords where it holds the trolley back as long as this run needs, and strike. */
const solution = ({ stick }: Version): SolutionStep[] => [
  { take: 'stick' },
  { put: 'stick', at: [stick, 0, (OUT_Z + CORD_Z) / 2] },
  { click: 'cock', times: 1 },
];

export default defineRoom<Version>({
  id: 'fuse-and-trolley', number: 291, title: 'Fuse and trolley', group: 'Fire',
  abilities: ['prediction', 'quantitative-reasoning', 'experimentation'],
  goal: 'Catch the ball in the trolley\'s cup.',
  palette: 'twilight',
  size: [9, 3.2, 5.6],
  spawn: { at: [-0.4, 0.6], look: [-0.7, 0.5, -1.9] },
  variants: VERSIONS,
  solution,
  build,
});
