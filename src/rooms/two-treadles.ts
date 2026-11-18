//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two treadles: a strongroom door in a sunroom's back wall, barred by two iron bars, and either side of it a floor
// treadle that lifts one of them, but only while it carries the load its counterweight asks, no less and no more. Three
// iron weights lie on the floor. The robot is a body here (body: true): it weighs 60 kg on whatever it stands on.
//
// The door is riveted steel, 1.2 m wide, in a dark iron frame. Its bars are flat iron straps on edge, 9 cm deep, 2.5 cm
// thick and 2.09 m long (10 kg), painted red: the left treadle's 85 cm up, hinged on a pin 84 cm left of the middle,
// out past the left jamb, its end resting in a keeper on the right jamb; the right treadle's 1.4 m up, the mirror of it.
// Each bar's tail reaches 43 cm out past its hinge, under an iron staple and then under its treadle's crank wheel.
//
// Each treadle is an iron plate 70 cm square on an upright slide, 26 cm up when nothing is on it (a step the robot
// takes), with 12 cm of travel down to a stone base; it sits on four springs (2450 N/m together) that are slack
// halfway down. A bracket at its back carries a rod up the wall behind the bar, and the rod's rack turns a pinion
// (2.4 cm) on whose axle, in front of the bar, a crank wheel carries a brass pin 6 cm out from the axle that reaches
// back over the bar's tail. From the rod's top a cable runs up over a pulley and down to the counterweight: a hanger of
// iron discs, each 20 cm across, 4 cm thick and 10 kg, the bare hanger weighing what the plate and its rod do. The three
// weights are stacks of the same discs: one, two and three, 10, 20 and 30 kg.
//
// So with L kg on a plate whose hanger holds n discs, the plate stands 4 cm from halfway for every 10 kg that L and 10n
// differ, up while L is the less, down while it is the more, against its stops 6 cm either way (15 kg). The rack turns
// the wheel 143 degrees for the plate's 6 cm: with the plate up the pin stands up and out; with it halfway the pin
// points straight down and presses the tail 5.5 cm down, lifting the bar 8.7 degrees, its end 25 cm; with it at its
// lower stop the pin has gone round and up the other side. The bar is off the door, its underside clear of the
// keeper's lip, once it turns 5.1 degrees: while the pin is within 53 degrees of straight down, the plate within 2.2 cm
// of halfway, the load within 5.5 kg of 10n. 10 kg either way the pin stands clear of the tail (it leaves it at 9 kg)
// and the bar lies in its keeper: too little and the pin has not come round to it, too much and it has gone past.
//
// The crux: two treadles must each carry their load at once, and the robot can stand on only one. Its 60 kg is the
// load for one of them, with or without a weight in its hands, and the iron, set on the other, the load for that. The
// box is that weights go on weighing plates and the robot only works things: the iron alone (60 kg in all) lifts at
// most one bar in any variant, and the other treadle wants what only the robot's weight makes up. The trap is to pile
// on more: too much is as wrong as too little, so no load that is merely more opens anything.
//
// Variants: how many discs hang on each counterweight, left and right, and so where the robot stands and with what.
//   v0  6 and 4: the robot alone on the left treadle; the 10 and the 30 on the right.
//   v1  4 and 8: the 10 and the 30 on the left; the robot on the right carrying the 20 (or with it set down there).
//   v2  7 and 5: the 20 and the 30 on the right; the robot on the left carrying the 10 (or with it set down there).
// A player tells them apart by counting the discs on the hangers, the loose weights being stacks of the same discs; or
// by trying, since a plate's height and the wheel's pin show whether its load is short or over. No answer opens
// another: every load the robot and the weights make is a whole 10 kg, and each variant asks a pair of loads (60 and
// 40, 40 and 80, 70 and 50) that differs from each other's by 10 kg or more on a treadle, and so misses that band. Of
// the 135 ways to share the robot, what it carries and the three weights between the treadles and the floor, each
// variant is opened only by its own answer (and the same with the carried weight set down on the robot's treadle).
// The robot standing anywhere on a plate leaves it within 0.6 cm (about 1.5 kg) of where it stands with the robot in
// its middle.
//
// The discs hang on a pulley, not on each treadle's lever arm, so a disc on the hanger balances a disc on the plate and
// the count reads straight as kilograms; springs make the band, the counterweight only where it sits; and the loads
// asked (60 and 40, 40 and 80, 70 and 50) have the robot carry something different in each variant (nothing, 20, 10)
// and split the iron differently each time.
//
// Built so:
// - The crank wheel follows its plate's slide through r.couple (the rack and pinion are drawn), and a coupling drives
//   one way: the bar's weight on the pin is not felt back at the plate, so the band is the springs' and the discs' and
//   nothing else. The pulley over each rod turns the same way, for the look of it.
// - The pin meets the bar with a ball. A cylinder pressing the strap's edge would chatter: on a still crank the bar
//   would bounce 0.1 radians. The wheel weighs 15 kg: a 1 kg crank, light against the bar at its pin, would lag its
//   coupling by more than a radian.
// - The staple over the tail: Sim.place, which puts pieces for solutions and checks no support,
//   can set a 30 kg weight on the strap's 2.5 cm edge, and on the tail it would tip the bar off the door with no
//   treadle at all. The staple, 8 mm over the tail from the hinge to the wheel, and the wheel beyond it fill the room
//   above the tail, so a weight put there lies on the staple; and the bar is 10 kg, which a weight near its hinge does
//   not tip. Anything set on a bar's main part stands against the door and is refused. The stone base fills the room
//   under each plate.
// - A load past the band carries its plate through it: the pin flicks the bar up and lets it fall, up for 0.23 to 0.35
//   s (stepping on 10 to 50 kg over), under the second the goal holds for. Stepping off a matched plate, the bar is
//   down in 0.4 s.
// - Each bar stops 11.5 degrees up, a little past the 8.7 the pin holds it at. Without the stop, a robot carrying a
//   weight across both treadles could flick the low bar up 20 degrees, its end reaching the high bar, which hangs in
//   the same plane, and the two would lodge on each other, both off the door with nothing on either treadle.
// - The counterweights hang clear of the robot's head. Each rises 12 cm as its plate goes down, and comes down as it
//   rises; one hanging where the robot's head could be under it would pin the robot on a rising plate, and the pinned
//   robot would hold the plate down: hung 1.7 to 1.8 m up over the plate's back corner, the right one would pin the
//   robot standing alone on that corner in v1, the 10 and the 30 taken off onto the left treadle one by one, with the
//   right plate in its band. The left one hangs wholly below the shoulder of a robot on the floor (1.52 m), over its
//   crank wheel, so it is only ever beside the robot; the right one, over the high bar's wheel, hangs 2.33 m up and
//   higher, above the head of a robot standing on all three weights stacked on a raised plate.
// - A hanger's rod stands 15 cm above a full hanger's top disc, with a knob on its end. Standing 6 cm above eight
//   discs, its flat end would take a weight balanced on it (a put finds the top disc within reach below), which would
//   tip and fall 2 m, flicking both bars to their stops.
// - Harmless: a 30 kg weight set on the floor with its rim just under a plate's front edge props the plate as it
//   sinks, and an overloaded plate can rest on it in its band; but the prop is iron the other treadle then lacks, and it
//   opens nothing.
// - A limit of the engine: walking off a treadle's edge, the robot (core/body.ts) keeps to the plate, holding it down
//   at its lower stop, until it drops to the floor some 24 cm past the edge; standing there, 24 or 25 cm past, its
//   round foot overlaps the plate, and the plate, rising under its counterweight, comes up against the foot and is held
//   in its band. So v0 opens with all the iron on the left treadle and the robot standing 24 or 25 cm past the right
//   plate's edge.
//
// v0 asks two weights on one treadle.

import { defineRoom, part } from '../core/builder.ts';
import { HEIGHT as ROBOT_HEIGHT, RADIUS as ROBOT_RADIUS } from '../core/body.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

/** A variant: how many iron discs hang on each treadle's counterweight, the left one's and the right one's. */
interface Variant { left: number; right: number }
const VARIANTS: readonly Variant[] = [
  { left: 6, right: 4 },
  { left: 4, right: 8 },
  { left: 7, right: 5 },
];
/** Each variant's answer: the pieces set on one treadle, and the piece the robot carries onto the other, if any. */
const ANSWERS: readonly { pieceSide: 'left' | 'right'; pieces: number[]; carry?: number }[] = [
  { pieceSide: 'right', pieces: [10, 30] },
  { pieceSide: 'left', pieces: [10, 30], carry: 20 },
  { pieceSide: 'right', pieces: [20, 30], carry: 10 },
];

const SIZE: Vec3 = [6, 3.3, 5.4];
const WALL = -SIZE[2] / 2;
const G = 9.81;

/** An iron disc, the counterweights' and the weights' unit: 20 cm across and as thick as 10 kg of iron makes it, 4 cm. */
const DISC_RADIUS = 0.1, DISC = 10 / (7870 * Math.PI * DISC_RADIUS ** 2);
/** The most discs a counterweight's hanger takes. */
const HANGER_DISCS = 8;

/** The strongroom door and its iron frame. */
const DOOR_HALF = 0.6, JAMB = 0.16, DOOR_TOP = 2.0, FRAME_DEPTH = 0.1;
/** The bars: flat iron straps on edge, BAR_T thick and BAR_H deep, the left treadle's low and the right's high. */
const BAR_Z = WALL + 0.14, BAR_T = 0.025, BAR_H = 0.09, BAR_MASS = 10;
const BAR_Y = { left: 0.85, right: 1.4 };
/** Each bar's hinge, out past its jamb (|x|); its tail reaches out past the hinge, its end past the far jamb. */
const BAR_HINGE = 0.84, BAR_TAIL = 0.43, BAR_END = 0.82;
/** The keeper on the far jamb: its lip stands this far above the bar's top. */
const KEEPER_X = DOOR_HALF + JAMB / 2, LIP = 0.04;
/** The bar is off the door once its underside at the keeper is above the lip: turned this far (radians). */
const CLEAR = trig.atan((BAR_H + LIP + 0.005) / (BAR_HINGE + KEEPER_X));
/**
 * The most a bar turns up, a little past where the pin holds it at most (0.155 radians): flicked up by a pin going
 * past, the low bar's end would otherwise reach the high bar, in the same plane, and lodge on it.
 */
const BAR_LIFT = 0.2;

/** A treadle: its plate's middle, its size and its top when up, and how far it goes down to its lower stop. */
const PLATE_X = 1.3, PLATE_Z = WALL + 0.8, PLATE = 0.7, PLATE_THICK = 0.06, PLATE_TOP = 0.26, TRAVEL = 0.12;
/** Halfway down, the plate's place when its load matches its counterweight: there the pin presses the tail down most. */
const MIDDLE = -TRAVEL / 2;
/** The plate with its bracket and rod, and the counterweight's hanger without its discs, weigh the same. */
const PLATE_MASS = 12;
/** The springs under it: 10 kg more or less than its counterweight takes it 4 cm from the middle. */
const SPRING = (10 * G) / 0.04, SPRING_DAMPING = 900;
/** The stone base under the plate, its top just under the plate at its lower stop. */
const BASE_TOP = PLATE_TOP - PLATE_THICK - TRAVEL - 0.01;
/**
 * The rod up the wall behind the bar, the pinion its rack turns, and the crank wheel in front of the bar on the
 * pinion's axle, whose pin reaches back over the bar's tail: the pinion stands PINION_AT out (|x|), 35 cm past the
 * bar's hinge.
 */
const ROD_Z = WALL + 0.06, ROD = 0.03, PINION = 0.024, TEETH = 8, PINION_AT = BAR_HINGE + 0.35;
const RACK_DEPTH = 0.012, ROD_X = PINION_AT + PINION + RACK_DEPTH / 2 + ROD / 2;
const WHEEL = 0.09, WHEEL_Z = WALL + 0.185, WHEEL_T = 0.03, CRANK = 0.06, PIN = 0.015, PIN_GAP = 0.005;
/**
 * The counterweight's pulley over the rod, turning across the wall, and its hanger in front of the rod, its eye
 * EYE_BELOW under the pulley. The hanger's rod stands HANGER_FREE above a full hanger's top disc, ending in a knob, so
 * no weight is set on top of it.
 */
const PULLEY = 0.075, EYE_BELOW = 0.25, HANGER_FREE = 0.15;
const HANGER_ROD = 0.012 + HANGER_DISCS * DISC + HANGER_FREE;
/**
 * Where a hanger may hang over ground the robot can stand on: wholly below the shoulder of a robot on the floor, so
 * that it is only ever beside the robot; or above the head of a robot standing on all three weights stacked on a raised
 * plate. Between the two, a hanger coming down as its plate rises would meet the robot's head, pin it, and the pinned
 * robot would hold the plate down.
 */
const SHOULDER = ROBOT_HEIGHT - ROBOT_RADIUS, OVERHEAD = PLATE_TOP + 6 * DISC + ROBOT_HEIGHT + 0.05;

const IRON = '#4a4d52', IRON_LIGHT = '#61656c', STEEL = '#7d858c', DARK = '#33363b', STONE = '#d8d0c0', PAINT = '#b5473a', BRASS = '#c9a646';

const deg = (radians: number) => (radians * 180) / Math.PI;
/** Turns a part's local Y axis (a cylinder's) along x, or along z. */
const ALONG_X: Vec3 = [0, 0, 90], ALONG_Z: Vec3 = [90, 0, 0];

/** A stack of `count` iron discs about the local Y axis from `bottom` up, every other one a shade lighter. */
function discStack({ count, bottom }: { count: number; bottom: number }): PartDef[] {
  return Array.from({ length: count }, (_, k) => part.cylinder(DISC_RADIUS, DISC - 0.001, {
    at: [0, bottom + DISC * (k + 0.5), 0], color: k % 2 ? IRON_LIGHT : IRON,
  }));
}

export default defineRoom<Variant>({
  id: 'two-treadles',
  number: 241,
  title: 'Two treadles',
  group: 'Locks and linkages',
  abilities: ['combined-mechanisms', 'embodiment', 'quantitative-reasoning'],
  goal: 'Lift both bars off the strongroom door.',
  notes: 'Your robot is solid here and weighs 60 kg. Every iron disc, on the counterweights and in the weights, weighs 10 kg. Each treadle is held up by its counterweight and sits on springs; its rod turns a crank wheel whose pin presses its bar\'s tail down as it comes round.',
  palette: 'sunroom',
  size: SIZE,
  spawn: { at: [0, 1.6], look: [0, 1.0, WALL] },
  body: true,
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const answer = ANSWERS[VARIANTS.indexOf(v)];
    const puts = answer.pieces.flatMap((mass, k): SolutionStep[] => [
      { take: `weight ${mass}` },
      { put: `weight ${mass}`, on: `${answer.pieceSide} treadle`, offset: [answer.pieces.length > 1 ? (k - 0.5) * 0.3 : 0, 0] },
    ]);
    const carry: SolutionStep[] = answer.carry ? [{ take: `weight ${answer.carry}` }] : [];
    return [...puts, ...carry, { walk: [(answer.pieceSide === 'left' ? 1 : -1) * PLATE_X, PLATE_Z] }];
  },
  build(r, v) {
    // The strongroom door, riveted steel in a dark iron frame.
    const rivet = (x: number, y: number) => part.cylinder(0.012, 0.01, { at: [x, y, 0.065], rot: ALONG_Z, color: DARK, visualOnly: true });
    r.body({
      name: 'strongroom door', at: [0, 0, WALL], fixed: true, color: STEEL, parts: [
        part.box([2 * DOOR_HALF, DOOR_TOP, 0.06], { at: [0, DOOR_TOP / 2, 0.03] }),
        ...[-1, 1].map((s) => part.box([JAMB, DOOR_TOP + JAMB, FRAME_DEPTH], { at: [s * (DOOR_HALF + JAMB / 2), (DOOR_TOP + JAMB) / 2, FRAME_DEPTH / 2], color: DARK })),
        part.box([2 * (DOOR_HALF + JAMB), JAMB, FRAME_DEPTH], { at: [0, DOOR_TOP + JAMB / 2, FRAME_DEPTH / 2], color: DARK }),
        ...[-0.5, -0.25, 0, 0.25, 0.5].flatMap((x) => [rivet(x, 0.12), rivet(x, 1.88)]),
        ...[0.4, 0.75, 1.1, 1.45].flatMap((y) => [rivet(-0.5, y), rivet(0.5, y)]),
        // Its handwheel and keyhole plate, drawn only.
        part.cylinder(0.16, 0.02, { at: [0, 1.15, 0.09], rot: ALONG_Z, color: DARK, visualOnly: true }),
        part.cylinder(0.13, 0.022, { at: [0, 1.15, 0.09], rot: ALONG_Z, color: STEEL, visualOnly: true }),
        ...[0, 60, 120].map((a) => part.box([0.3, 0.02, 0.015], { at: [0, 1.15, 0.1], rot: [0, 0, a], color: DARK, visualOnly: true })),
        part.cylinder(0.03, 0.06, { at: [0, 1.15, 0.09], rot: ALONG_Z, color: DARK, visualOnly: true }),
        part.box([0.08, 0.14, 0.01], { at: [0, 0.8, 0.065], color: DARK, visualOnly: true }),
      ],
    });

    const bars: Check[] = [];
    for (const side of [-1, 1] as const) {
      const name = side < 0 ? 'left' : 'right';
      const discs = v[name];
      const barY = BAR_Y[name];
      const plateX = side * PLATE_X;
      const rodX = side * ROD_X;
      const pinionY = barY + BAR_H / 2 + PIN + PIN_GAP;
      const rodTop = pinionY + 0.25, rodBottom = PLATE_TOP - 0.04;
      const backEdge = PLATE_Z - PLATE / 2;

      // The treadle: an iron plate on a slide, with a bracket back to its rod, the rod's rack facing the pinion.
      const rackTeeth = Array.from({ length: 10 }, (_, k) => part.box([RACK_DEPTH, 0.009, 0.016], {
        at: [rodX - side * (ROD / 2 + RACK_DEPTH / 2) - plateX, pinionY - 0.03 + k * ((2 * Math.PI * PINION) / TEETH) - PLATE_TOP, ROD_Z - PLATE_Z], color: DARK, visualOnly: true,
      }));
      const plate = r.body({
        name: `${name} treadle`, at: [plateX, PLATE_TOP, PLATE_Z], mass: PLATE_MASS, color: IRON_LIGHT, parts: [
          part.box([PLATE, PLATE_THICK, PLATE], { at: [0, -PLATE_THICK / 2, 0] }),
          ...[-1, 1].flatMap((s) => [
            part.box([PLATE, 0.006, 0.03], { at: [0, 0.003, s * (PLATE / 2 - 0.015)], color: IRON, visualOnly: true, unlined: true }),
            part.box([0.03, 0.006, PLATE], { at: [s * (PLATE / 2 - 0.015), 0.003, 0], color: IRON, visualOnly: true, unlined: true }),
          ]),
          part.box([0.05, 0.04, backEdge - ROD_Z + ROD / 2], { at: [rodX - plateX, -0.02, (backEdge + ROD_Z - ROD / 2) / 2 - PLATE_Z] }),
          part.box([ROD, rodTop - rodBottom, ROD], { at: [rodX - plateX, (rodTop + rodBottom) / 2 - PLATE_TOP, ROD_Z - PLATE_Z] }),
          part.cylinder(0.02, 0.012, { at: [rodX - plateX, rodTop - PLATE_TOP + 0.01, ROD_Z - PLATE_Z], rot: ALONG_X, color: DARK, visualOnly: true }),
          ...rackTeeth,
        ],
      });
      const slide = r.slide(null, plate, { at: [plateX, PLATE_TOP, PLATE_Z], axis: [0, 1, 0], limits: [-TRAVEL, 0], friction: 1 });
      r.box({ name: `${name} base`, at: [plateX, BASE_TOP / 2, PLATE_Z], size: [PLATE - 0.06, BASE_TOP, PLATE - 0.06], fixed: true, color: STONE });
      // Its springs, from the base to the plate's underside, slack at the middle of its travel.
      for (const [dx, dz] of [[-0.24, 0.24], [0.24, 0.24], [-0.24, -0.24], [0.24, -0.24]]) {
        r.spring(null, plate, {
          anchorA: [plateX + dx, BASE_TOP, PLATE_Z + dz], anchorB: [plateX + dx, PLATE_TOP - PLATE_THICK, PLATE_Z + dz],
          stiffness: SPRING / 4, damping: SPRING_DAMPING / 4, rest: PLATE_TOP - PLATE_THICK - BASE_TOP + MIDDLE,
        });
      }

      // The crank wheel on the pinion's axle: the rack turns it 2.5 radians for the plate's 6 cm, so its pin, standing up
      // and out with the plate up, comes round to straight down at the middle of the plate's travel and on round beyond.
      const ratio = side / PINION;
      const restTurn = -ratio * MIDDLE;
      const pinion: Vec3 = [side * PINION_AT, pinionY, ROD_Z];
      const wheelFace = WHEEL_Z + WHEEL_T / 2 - ROD_Z, wheelBack = WHEEL_Z - WHEEL_T / 2 - ROD_Z;
      const crank = r.body({
        name: `${name} crank`, at: pinion, rot: [0, 0, deg(restTurn)], mass: 15, color: IRON_LIGHT, parts: [
          part.cylinder(WHEEL, WHEEL_T, { at: [0, 0, WHEEL_Z - ROD_Z], rot: ALONG_Z }),
          part.cylinder(WHEEL + 0.004, WHEEL_T - 0.008, { at: [0, 0, WHEEL_Z - ROD_Z], rot: ALONG_Z, color: DARK, visualOnly: true }),
          part.gear(PINION, 0.02, TEETH, { rot: ALONG_Z, color: DARK, visualOnly: true }),
          // The axle, over the bar's top, drawn only.
          part.cylinder(0.01, wheelFace, { at: [0, 0, wheelFace / 2], rot: ALONG_Z, color: DARK, visualOnly: true }),
          // The crank's arm and its pin's knob drawn on the wheel's face; the pin stands out behind it over the bar.
          part.box([0.022, CRANK, 0.006], { at: [0, -CRANK / 2, wheelFace], color: DARK, visualOnly: true }),
          part.cylinder(0.018, 0.012, { at: [0, -CRANK, wheelFace + 0.003], rot: ALONG_Z, color: BRASS, visualOnly: true }),
          part.cylinder(PIN * 0.7, wheelBack - (BAR_Z - ROD_Z), { at: [0, -CRANK, (wheelBack + BAR_Z - ROD_Z) / 2], rot: ALONG_Z, color: BRASS, visualOnly: true }),
          part.ball(PIN, { at: [0, -CRANK, BAR_Z - ROD_Z], color: BRASS }),
        ],
      });
      const crankHinge = r.hinge(null, crank, { at: pinion, axis: [0, 0, 1], stiffness: 4000, damping: 200, maxForce: 100 });
      r.couple(slide, crankHinge, ratio);
      r.body({
        name: `${name} crank's bearing`, at: [side * PINION_AT, pinionY, WALL], fixed: true, color: DARK, parts: [
          part.box([0.08, 0.08, 0.02], { at: [0, 0, 0.01] }),
          part.cylinder(0.01, ROD_Z - WALL, { at: [0, 0, (ROD_Z - WALL) / 2], rot: ALONG_Z, visualOnly: true }),
        ],
      });

      // The bar, hinged out past its jamb, resting in the keeper on the far jamb.
      const tail = side * (BAR_HINGE + BAR_TAIL), end = -side * BAR_END;
      const bar = r.body({
        name: `${name} bar`, at: [(tail + end) / 2, barY, BAR_Z], mass: BAR_MASS, color: PAINT, friction: 0.1,
        parts: [part.box([Math.abs(tail - end), BAR_H, BAR_T])],
      });
      const barHinge = r.hinge(null, bar, { at: [side * BAR_HINGE, barY, BAR_Z], axis: [0, 0, 1], friction: 5, limits: side < 0 ? [0, BAR_LIFT] : [-BAR_LIFT, 0] });
      r.body({
        name: `${name} bar's hinge`, at: [side * BAR_HINGE, barY, WALL], fixed: true, color: DARK, parts: [
          part.box([0.1, 0.16, 0.02], { at: [0, 0, 0.01] }),
          part.cylinder(0.014, 0.17, { at: [0, 0, BAR_Z - WALL], rot: ALONG_Z, visualOnly: true }),
        ],
      });
      // A staple over the tail from the hinge to the wheel, which the tail swings down from: nothing is set on the tail.
      const stapleFrom = BAR_HINGE + 0.02, stapleTo = PINION_AT - WHEEL - 0.005, stapleTop = barY + BAR_H / 2 + 0.008;
      const stapleFront = BAR_Z + BAR_T / 2 + 0.006;
      r.body({
        name: `${name} bar's staple`, at: [side * (stapleFrom + stapleTo) / 2, stapleTop, WALL], fixed: true, color: DARK, parts: [
          part.box([stapleTo - stapleFrom, 0.012, stapleFront + 0.012 - WALL], { at: [0, 0.006, (stapleFront + 0.012 - WALL) / 2] }),
          part.box([stapleTo - stapleFrom, 0.1, 0.012], { at: [0, -0.05, stapleFront + 0.006 - WALL] }),
        ],
      });
      r.body({
        name: `${name} keeper`, at: [-side * KEEPER_X, barY, BAR_Z], fixed: true, color: DARK, parts: [
          part.box([0.08, 0.012, BAR_T + 0.034], { at: [0, -BAR_H / 2 - 0.006, -0.003] }),
          part.box([0.08, BAR_H + LIP + 0.012, 0.012], { at: [0, (LIP - 0.012) / 2, BAR_T / 2 + 0.01] }),
        ],
      });
      // Lifted, the left bar turns anticlockwise as the player sees it, the right one clockwise.
      bars.push((s) => -side * s.jointPosition(barHinge.id) > CLEAR);

      // The counterweight: a hanger of iron discs on a cable from the rod's top up over a pulley and down in front. The
      // left one hangs low, just over its crank wheel and below any robot's shoulder; the right one, over the high bar's
      // wheel, hangs above any robot's head.
      const hangerBottom = side < 0 ? pinionY + WHEEL + 0.04 : OVERHEAD;
      if (side < 0 && hangerBottom + TRAVEL + 0.01 > SHOULDER) throw new Error('the left counterweight would come down over the robot');
      const eye: Vec3 = [rodX, hangerBottom + HANGER_ROD, ROD_Z + 2 * PULLEY];
      const pulley: Vec3 = [rodX, eye[1] + EYE_BELOW, ROD_Z + PULLEY];
      const hanger = r.body({
        name: `${name} counterweight`, at: eye, mass: PLATE_MASS + 10 * discs, color: IRON, parts: [
          part.cylinder(0.008, HANGER_ROD, { at: [0, -HANGER_ROD / 2, 0] }),
          part.ball(0.02, { color: DARK }),
          part.cylinder(DISC_RADIUS, 0.012, { at: [0, -HANGER_ROD + 0.006, 0], color: DARK }),
          ...discStack({ count: discs, bottom: -HANGER_ROD + 0.012 }),
        ],
      });
      r.slide(null, hanger, { at: eye, axis: [0, 1, 0], limits: [-0.01, TRAVEL + 0.01], friction: 1 });
      // The pulley turns as the cable runs over it, on an axle between two cheeks from the wall.
      const wheel = r.body({
        name: `${name} pulley`, at: pulley, mass: 1, color: DARK,
        parts: [part.pulley(PULLEY, 0.025, { rot: ALONG_X })],
      });
      r.couple(slide, r.hinge(null, wheel, { at: pulley, axis: [1, 0, 0], stiffness: 500, damping: 20, maxForce: 20 }), 1 / PULLEY);
      r.body({
        name: `${name} pulley's cheeks`, at: [rodX, pulley[1], WALL], fixed: true, color: DARK, parts: [
          ...[-1, 1].map((s) => part.box([0.008, 0.04, pulley[2] - WALL + 0.02], { at: [s * 0.022, 0, (pulley[2] - WALL + 0.02) / 2] })),
          part.cylinder(0.008, 0.052, { at: [0, 0, pulley[2] - WALL], rot: ALONG_X, visualOnly: true }),
        ],
      });
      // Over the top of the pulley, from the rod behind to the hanger in front.
      const overPulley = [0, 45, 90, 135, 180].map((degrees): [null, Vec3] => {
        const angle = (degrees * Math.PI) / 180;
        return [null, [rodX, pulley[1] + PULLEY * trig.sin(angle), pulley[2] - PULLEY * trig.cos(angle)]];
      });
      r.cable({ points: [[plate, [rodX, rodTop, ROD_Z]], ...overPulley, [hanger, eye]] });
    }

    // The three weights, stacks of one, two and three discs, on the floor in front of the door.
    [10, 20, 30].forEach((mass, k) => {
      r.body({
        name: `weight ${mass}`, at: [(k - 1) * 0.45, 0, -0.7], mass, carry: true, color: IRON,
        parts: discStack({ count: mass / 10, bottom: 0 }),
      });
    });
    r.goal(...bars);
  },
});
