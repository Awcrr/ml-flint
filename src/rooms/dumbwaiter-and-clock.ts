//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pantry dumbwaiter: a dumbwaiter whose counterweight box hangs empty, and a tall case clock beside it with its door
// open.
//
// Against the back wall stands a glazed dumbwaiter shaft. Its car, an open-fronted wooden box with a stack of plates on
// the tray on its floor, stands on its bottom stop at the lower hatch, hung from a rope that runs up over a wheel and
// down the run beside the shaft to a counterweight box: a deep, open iron box, 1.5 kg, empty, the rope tied to its back
// rim. Under the box its foot fills the run, going down through the floor as the box comes down, and from the foot an
// arm reaches into a glass case beside the run, over a coil spring (82 N/m, 44 cm long) in plain view there: low in its
// run the box's arm comes down onto the spring. The car must come level with the upper hatch, 0.70 m up, where its
// ghost is drawn; its top stop is 12 cm past that, where the arm comes down onto two posts beside the spring. On the
// floor to the right stand a crate of iron weights (2, 2 and 4 kg, each its size in iron) and a sandbag (3 kg). To the
// left, against the same wall, a tall case clock stands with its trunk door open: three brass driving weights of 3.25,
// 4.5 and 5.75 kg, one diameter and three lengths, hang on its chains from hooks, in front of the pendulum. They lift
// off.
//
// The box and the car balance through the rope, so the box must outweigh the car to lift it at all. With any excess the
// car rises freely until the box's arm meets the spring, 24 cm below the hatch; from there each kilogram more in the box
// squeezes the spring 12 cm further and lifts the car 12 cm higher, until the arm meets its posts. The hatch is 2 kg
// of excess. The car with its empty tray weighs 0.75 kg more than the box, and each plate a quarter kilogram, so the
// hatch wants 2.75 kg and a quarter kilogram a plate: 3.25 kg with 2 plates, 4.5 with 7, 5.75 with 12.
//
// Crux: the odd quarter. Every load the crate and the sandbag can make is whole kilograms, so the car steps past the
// hatch, 12 cm a kilogram, and never stops in it. The only pieces that are not whole kilograms are the clock's weights,
// each over by its own quarter (a quarter, a half, three quarters), and one of them is exactly the counterweight the
// car lacks. Take it off its hook and set it in the box.
//
// The box (the assumption): the clock is a clock, and counterweights come from the crate.
// The trap: combining loose weights. They are the obvious counterweights, laid out by the dumbwaiter, and they nearly
// work. Each load lands the car at a height the eye reads against the ghost: in v0 15 and 3 cm short and 9 cm over, in
// v1 18 and 6 cm short and 6 cm over, in v2 21 and 9 cm short and 3 cm over, and more carries it to its top stop.
// Swapping them about only finds the same heights again; nothing among them makes the quarter.
// Distractors, each failing for a reason the player sees:
//   - near-miss weights: the crate's loads are a gradient, each visibly nearer, all stepping past the ghost (above);
//   - the sandbag: plainly meant as ballast, but sand is light; alone it is too light in every variant (3 cm short in
//     v0, 18 cm short in v1, and in v2 the car never leaves its stop), and with the iron it makes whole kilograms like
//     the rest;
//   - the key piece in use: the right weight hangs in the clock, driving it, across the room from the crate, between
//     two like it;
//   - the false insight: the other clock weights. Once the clock is seen as a store of weights, the wrong one is 1.25
//     or 2.5 kg off, so it leaves the car 15 cm short or on its bottom stop, or carries it to its top stop. Loose
//     weights added to it never make up the difference, for it is over by the wrong quarter: the car steps past the
//     ghost again (in v1 the small weight with a 2 kg one 9 cm over; in v2 the small with a 2 kg one 6 cm short, with
//     the sandbag 6 cm over, the middle with a 2 kg one 9 cm over).
// Of the 127 sets of the seven pieces, in each variant just one makes the hatch's load: that variant's clock weight
// alone. Every other set is a quarter of a kilogram off or more (half a kilogram in v1), 3 cm from the ghost or
// further.
//
// Variants: the tray's load changes, so a different clock weight balances it. The car, the box, the spring, the clock,
// the crate, the sandbag, the goal and the notes are the same in all three.
//   v0  2 plates, the car 2.75 kg   the small clock weight (3.25 kg); the middle and the large carry it to its top stop
//   v1  7 plates, 4 kg              the middle (4.5 kg); the small leaves it 15 cm short, the large carries it to its
//                                   top stop
//   v2  12 plates, 5.25 kg          the large (5.75 kg); the middle leaves it 15 cm short, the small on its bottom stop
// Each answer is two actions: take the weight, put it in the box. No variant's answer opens another, and no plan from
// one carries over: each answer is one clock weight, 1.25 or 2.5 kg off in each other variant, and since each is over
// by its own quarter, no whole kilograms from the crate added to it, or to any other clock weight, make another
// variant's answer. The crate's near misses are 3 and 4 kg in v0, 4 and 5 kg in v1, 5 and 6 kg in v2. A player tells
// the variants apart by looking, at the stack of plates on the tray (2, 7 or 12), or by trying, cheaply and undoably:
// any load in the box shows where the car settles, the crate's near misses show which whole kilograms the answer lies
// between, and how far the car steps past the ghost on either side shows the quarter (3 cm short and 9 over, 6 and 6, 9
// short and 3 over).
//
// Why it is built so. Plain counterweighting has no balance band: anything heavier than the car pulls it to its top
// stop, so heavy enough would always win and the clock would not be needed. The spring under the box's arm makes the
// car's height follow the box's load, 12 cm a kilogram, as a buffer spring under a lift's counterweight does, and in
// plain view: the arm sits on it, squeezed further the more the box holds. The clock's weights are over by three
// different quarters so that no two answers, nor an answer and any clock weight, differ by whole kilograms: with
// weights of 3.5, 5.5 and 7.5 kg (each half a kilogram over, 2 kg apart) the small one and then crate weights added
// until the car reached the ghost would open all three variants, and one 2 kg weight would make up a wrong clock
// weight 2 kg short. The ghost holds the car to 4 mm, and the crate has no 1 kg weight. Both are so that a near miss
// cannot be held in the ghost by hand. The car, the box and their load answer slowly, so a 1 kg weight clicked in and
// out of the box at a steady rhythm would average the two near misses. With the smallest loose weight 2 kg the two
// loads either side of the answer differ by two weights, and toggling one loose piece needs a fast and uneven rhythm
// to centre.
// Nothing can be stood anywhere behind the glass but in the box. A piece put by a pane is set down at the nearest
// spot that will take it, glass or no glass, so behind thin glass every space would be open to it: aimed at the foot
// of the run's glass, a clock weight would stand on the spring's base under the box, and the middle one, upright,
// would prop the box at the hatch under any heavy load, in all three variants; pieces aimed at the car's glass would
// go into the car and onto its roof, where they are taken off the box's load and make other variants' answers (the
// small and the large in the box and the middle on the roof open v0 and then v1). So the car's shaft and the spring's
// case are glass right through, front to back and base to head, and under the box its own foot fills the run down
// past the floor. The car and the box are on slides in the shaft, so they pass through its parts, glass and all, as
// the loose pieces cannot; tied to the room as well by a spring that pulls on nothing (drawn under the floor), the
// box passes through the room's floor too. The spring is under the box, not over the car: the car is the rope's
// lighter end whenever a spring or a stop holds it, and a spring pressing on its roof would shake it a millimetre
// every other step, lurching 1 to 3 cm every few seconds; under the box, the heavier end then, the spring holds
// still. The box fills its run to a millimetre all round, so nothing catches in the slot round it. The box is open
// and deeper than any piece is long, its rim bevelled inward, its rope tied to its back rim and run with the wheel
// just in front of the back board: nothing in it stands above its rim, nothing spans its mouth for a piece to catch
// under, and nothing stays on its rim, so no piece on the box leans or wedges against the run's walls to hold the box
// by friction. A bail's bar over a shallow box would wedge a long clock weight against the back board or the glass,
// holding the car anywhere from 63 to 79 cm up; a bar across this box's mouth would let a weight hook under it and
// lean on the glass; in a shallow box a long weight would stand leaning on the walls and hold the car 1 to 3 cm off;
// a 1.2 cm slot round the box would catch an iron weight's edge; and a weight stood on a flat rim's corner, rubbing
// both walls, would hold the car 4 to 6 cm off. The loose pieces have continuous collision detection: without it, an
// iron weight dropped from high over the box falls through its floor and lies under it, where it can prop it. The box
// has none: given it as well, clock weights dropped from 1.5 m over it go down through its floor into its foot. At the
// top the box's arm comes down onto its posts, the car stopping 2 mm short of two blocks over its roof. Stopped by its
// slide's own limit, the car would jerk the box back up at 5 to 8 m/s, past what it holds, which is left under it to
// prop it; stopped by the blocks, the car would shake a millimetre every other step. The box, the heavier end, takes
// its posts as it takes its spring, steadily. The car outweighs the empty box by 1.25 kg or more and rests on its stop
// with half a kilogram to spare under any load too light to lift it (with 0.85 kg the hanging box shakes), and no load
// balances it exactly, so none leaves it floating, creeping.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const G = 9.81;
const WALL = -3;

// The dumbwaiter: the car's shaft on the left, the counterweight box's run on the right, one wheel over both.
const XC = -0.2; // the car's middle
const CAR_W = 0.5, CAR_D = 0.42, CAR_H = 0.46;
const GAP = 0.012; // between the car and the walls and glass round it
// Between the box and its run's walls and glass: its slide keeps it from ever touching them, and nothing fits so narrow
// a slot, so nothing can catch in one.
const BOX_GAP = 0.001;
const BACK = WALL + 0.04; // the back board's face
const ZC = BACK + GAP + CAR_D / 2; // the plane the car and the box ride in
const FRONT = ZC + CAR_D / 2 + GAP; // the glass's inner face
const Y0 = 0.74; // the car's floor on its bottom stop, level with the lower hatch
const H = 0.7; // from the lower hatch up to the upper
const OVER = 0.12; // past the upper hatch to the car's top stop
const PER_KG = 0.12; // how far each kilogram more in the box lifts the car once the box's arm sits on its spring
const EXCESS = 2; // kilograms more on the box's side than the car's, with the car at the upper hatch
const K_SPRING = G / PER_KG;
const MEET = H - EXCESS * PER_KG; // how far the car has risen when the box's arm comes down onto its spring
const WHEEL_R = 0.26, WHEEL_Y = 2.5;
const TOP = WHEEL_Y + WHEEL_R + 0.06; // the head's underside
const XB = XC + 2 * WHEEL_R; // the counterweight box's middle
// The box is open and deeper than any piece is long, its rim bevelled inward and its rope tied to its back rim: nothing
// set in it stands above its rim or stays on it, and nothing spans its mouth for a piece to catch under, so nothing on
// the box reaches the run's walls to wedge there.
const BOX_T = 0.015, BOX_IX = 0.26, BOX_IZ = CAR_D + 2 * (GAP - BOX_GAP - BOX_T), BOX_FLOOR = 0.02, BOX_WALLS = 0.32;
const BOX_HALF = BOX_IX / 2 + BOX_T; // out to the box's sides
const ZR = BACK + BOX_GAP + BOX_T / 2; // the plane the rope and the wheel are in: over the box's back wall
const COIL_FOOT = 0.05, COIL_R = 0.085;
const COIL_L = EXCESS * PER_KG + OVER + 0.08; // squeezed to 8 cm with the car on its top stop
const BOX_Y = COIL_FOOT + COIL_L + MEET; // the foot of the box's walls and the underside of its arm, at the start
const LOWEST = BOX_Y - H - OVER; // the same with the car on its top stop
// The box's foot: under its floor, as big round as the box, from its floor down past the room's floor with the box at
// the start, so there is no room under the box at all.
const FOOT_L = BOX_Y + 0.04;
// The spring stands in a case of its own on the right of the run, and an arm from the box reaches over it.
const CASE_W = 0.22, CASE_TOP = BOX_Y + 0.07, ARM_T = 0.025, ARM_D = 0.32;
const CAR_Y = Y0 + CAR_H / 2; // the car's middle on its bottom stop
const ROOF_Y = CAR_Y + CAR_H / 2; // the car's roof on its bottom stop
const SETTLE = 0.0016; // how far above the statics' height the car settles, the rope and the solver as they are

// The car with its empty tray is 0.75 kg heavier than the box and each plate is a quarter kilogram: the hatch wants
// 2.75 kg and a quarter kilogram a plate in the box, 3.25, 4.5 and 5.75 kg for 2, 7 and 12 plates. No load of the
// pieces balances the car exactly (the car less the box is 1.25, 2.5 or 3.75 kg), so none leaves it floating, creeping.
const CAR_MASS = 2.25, PLATE_MASS = 0.25, BOX_MASS = 1.5;
const IRON = [2, 2, 4]; // the crate's weights: no 1 kg weight, which could be clicked in and out to average two loads
const SAND = 3;
// The clock's weights, the only pieces that are not whole kilograms, each with its own quarter: no two of them, nor any
// of them with the crate's and the sandbag's whole kilograms, differ by whole kilograms.
const CLOCK = [3.25, 4.5, 5.75];

// The clock: a longcase against the back wall on the left.
const XK = -2.3, ZK = WALL + 0.24;
const HOOK_Y = 1.52; // the hooks the clock's weights hang from
const HOOK_X = [-0.13, 0, 0.13];
const CLOCK_R = 0.034;
const BRASS_DENSITY = 7400; // a brass case filled with lead and iron

const WOOD = '#8a6242', DARK = '#5b3f2a', IRONC = '#55525a', BRASS = '#d4a640', SANDC = '#c9b183';

// The variants: how many plates are on the tray, and so which clock weight balances the car at the hatch.
type Variant = { plates: number };
const VARIANTS: readonly Variant[] = [{ plates: 2 }, { plates: 7 }, { plates: 12 }];
const ANSWER = ['small clock weight', 'middle clock weight', 'large clock weight'];

export default defineRoom<Variant>({
  id: 'dumbwaiter-and-clock',
  number: 189,
  title: 'Pantry dumbwaiter',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'out-of-the-box', 'experimentation', 'quantitative-reasoning'],
  goal: "Bring the dumbwaiter's car level with the upper hatch.",
  notes: 'The car and the counterweight box hang from one rope over the wheel. Low in its run an arm on the box comes down onto a spring, which gives more the more the box holds. Weights lift off their hooks.',
  palette: 'sunroom',
  size: [7, 3, 6],
  spawn: { at: [0.1, 0.5], look: [-0.5, 1.3, WALL] },
  variants: VARIANTS,
  solution: (v) => {
    const w = ANSWER[VARIANTS.indexOf(v)];
    // At the back of the box's floor: from anywhere a player can stand, outside the run's glass, the box's front wall
    // hides the middle of its floor, so no put a player can make lands there.
    return [{ take: w }, { put: w, at: [XB, BOX_Y + BOX_FLOOR, ZC - 0.14] }];
  },
  build(r, v) {
    const xl = XC - CAR_W / 2 - GAP, xm = XC + CAR_W / 2 + GAP; // the car's shaft
    const xn = XB - BOX_HALF - BOX_GAP, xr = XB + BOX_HALF + BOX_GAP; // the box's run
    const xs = xr + 0.04, xt = xs + CASE_W, XS = (xs + xt) / 2; // the spring's case, and the spring's middle
    const deep = FRONT - BACK, zMid = (FRONT + BACK) / 2;
    // The shaft: a back board, side walls and a partition, a head over the wheel, the spring's case on the right, and
    // glass in front.
    const shaft = r.body({
      name: 'shaft', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        part.box([xr - xl + 0.08, TOP + 0.06, 0.04], { at: [(xl + xr) / 2, (TOP + 0.06) / 2, WALL + 0.02] }),
        part.box([0.04, TOP, deep], { at: [xl - 0.02, TOP / 2, zMid] }),
        part.box([xn - xm, WHEEL_Y - 0.32, deep], { at: [(xm + xn) / 2, (WHEEL_Y - 0.32) / 2, zMid] }),
        part.box([0.04, TOP, deep], { at: [xr + 0.02, TOP / 2, zMid] }),
        part.box([xr - xl + 0.08, 0.06, deep + 0.02], { at: [(xl + xr) / 2, TOP + 0.03, zMid + 0.01] }),
        // the wheel, on an axle from the back board, in the rope's plane
        part.cylinder(WHEEL_R, 0.016, { at: [(XC + XB) / 2, WHEEL_Y, ZR], rot: [90, 0, 0], color: IRONC }),
        part.cylinder(0.03, 0.016, { at: [(XC + XB) / 2, WHEEL_Y, ZR], rot: [90, 0, 0], color: DARK }),
        part.cylinder(0.02, ZR - BACK, { at: [(XC + XB) / 2, WHEEL_Y, (ZR + BACK) / 2], rot: [90, 0, 0], color: IRONC }),
        // the spring's case: a back, a right wall, a cap, and an iron base the spring stands on
        part.box([CASE_W + 0.04, CASE_TOP + 0.04, 0.04], { at: [xs + (CASE_W + 0.04) / 2, (CASE_TOP + 0.04) / 2, WALL + 0.02] }),
        part.box([0.04, CASE_TOP, deep], { at: [xt + 0.02, CASE_TOP / 2, zMid] }),
        part.box([CASE_W + 0.04, 0.04, deep + 0.02], { at: [xs + (CASE_W + 0.04) / 2, CASE_TOP + 0.02, zMid + 0.01] }),
        part.box([CASE_W, COIL_FOOT, deep], { at: [XS, COIL_FOOT / 2, zMid], color: IRONC }),
        // the glass. The car's shaft and the spring's case are glass right through, from front to back and from their
        // bases up to the head and the cap, the edges sunk in the walls round them so only the front shows: the car
        // and the box's arm slide in the shaft, so they pass through it, but nothing else can go anywhere in there,
        // into the car, onto its roof or under it, or under the arm. The box's run is glazed in front from the floor
        // up to the box's floor at the start.
        part.box([xm - xl + 0.02, TOP - Y0 + 0.02, deep + 0.02], { at: [XC, (TOP + Y0) / 2, zMid], clear: true }),
        part.box([CASE_W + 0.02, CASE_TOP + 0.01, deep + 0.02], { at: [XS, (CASE_TOP + 0.01) / 2, zMid], clear: true }),
        part.box([xr - xn, BOX_Y - 0.01, 0.01], { at: [XB, (BOX_Y - 0.01) / 2, FRONT + 0.005], clear: true }),
        // the hatches' frames on the glass
        ...[0, H].flatMap((h) => [
          part.box([CAR_W + 0.1, 0.04, 0.02], { at: [XC, Y0 + h - 0.02, FRONT + 0.02], color: DARK }),
          part.box([CAR_W + 0.1, 0.04, 0.02], { at: [XC, Y0 + h + CAR_H + 0.02, FRONT + 0.02], color: DARK }),
          part.box([0.03, CAR_H + 0.08, 0.02], { at: [XC - CAR_W / 2 - 0.035, Y0 + h + CAR_H / 2, FRONT + 0.02], color: DARK }),
          part.box([0.03, CAR_H + 0.08, 0.02], { at: [XC + CAR_W / 2 + 0.035, Y0 + h + CAR_H / 2, FRONT + 0.02], color: DARK }),
        ]),
      ],
    });

    // The stops, apart from the shaft the car and the box slide in so that they meet them: the base the car stands on
    // at the lower hatch, two posts beside the spring that the box's arm comes down onto with the car past the upper,
    // and two blocks just over the car's roof there.
    const stops = r.body({
      name: 'stops', at: [0, 0, 0], fixed: true, color: DARK,
      parts: [
        part.box([xm - xl, Y0, deep], { at: [XC, Y0 / 2, zMid] }),
        ...[-1, 1].map((s) => part.box([0.04, LOWEST - COIL_FOOT, 0.04], { at: [XS, (LOWEST + COIL_FOOT) / 2, ZC + s * (ARM_D / 2 - 0.025)] })),
        ...[-1, 1].map((s) => part.box([0.06, 0.06, 0.1], { at: [XC + s * (CAR_W / 2 - 0.03), ROOF_Y + H + OVER + 0.003 + 0.03, ZC - 0.12] })),
      ],
    });

    // The car: an open-fronted wooden box with a tray of plates on its floor.
    const plates: PartDef[] = [];
    for (let i = 0; i < v.plates; i++) plates.push(part.cylinder(0.11, 0.017, { at: [0.02, -CAR_H / 2 + 0.035 + 0.0085 + i * 0.018, 0.03], color: '#f4efe4' }));
    const car = r.body({
      name: 'car', at: [XC, CAR_Y, ZC], mass: CAR_MASS + v.plates * PLATE_MASS, role: 'cargo',
      parts: [
        part.box([CAR_W, 0.02, CAR_D], { at: [0, -CAR_H / 2 + 0.01, 0] }),
        part.box([CAR_W, 0.02, CAR_D], { at: [0, CAR_H / 2 - 0.01, 0] }),
        part.box([0.02, CAR_H, CAR_D], { at: [-CAR_W / 2 + 0.01, 0, 0] }),
        part.box([0.02, CAR_H, CAR_D], { at: [CAR_W / 2 - 0.01, 0, 0] }),
        part.box([CAR_W, CAR_H, 0.02], { at: [0, 0, -CAR_D / 2 + 0.01] }),
        part.box([0.36, 0.015, 0.3], { at: [0.02, -CAR_H / 2 + 0.0275, 0.03], color: '#b08a5a' }),
        part.box([0.05, 0.04, 0.016], { at: [0, CAR_H / 2 + 0.02, ZR - ZC], color: IRONC }),
        ...plates,
      ],
    });
    r.slide(shaft, car, { at: [XC, CAR_Y, ZC], axis: [0, 1, 0], limits: [-0.01, H + OVER + 0.01], friction: 15 });

    // The counterweight box: a deep, open iron box riding its run, filling it to BOX_GAP all round, the rope tied to an
    // eye on its back rim. Its rim is bevelled inward, so nothing stands on it: whatever is set there slides in. Under
    // it, its foot fills the run down past the floor, and from the foot an arm reaches through the run's wall into the
    // spring's case, over the spring.
    const WALL_H = BOX_WALLS - BOX_T, RIM_Y = BOX_WALLS - BOX_T / 2, ARM_X = XS + 0.1 - XB;
    const box = r.body({
      name: 'counterweight box', at: [XB, BOX_Y, ZC], mass: BOX_MASS, role: 'worked', color: IRONC,
      parts: [
        // the floor, as drawn: what holds the load is the top of the foot
        part.box([BOX_IX, 0.01, BOX_IZ], { at: [0, BOX_FLOOR - 0.0045, 0], visualOnly: true }),
        part.box([BOX_T, WALL_H, BOX_IZ + 2 * BOX_T], { at: [-(BOX_IX + BOX_T) / 2, WALL_H / 2, 0] }),
        part.box([BOX_T, WALL_H, BOX_IZ + 2 * BOX_T], { at: [(BOX_IX + BOX_T) / 2, WALL_H / 2, 0] }),
        part.box([BOX_IX, WALL_H, BOX_T], { at: [0, WALL_H / 2, -(BOX_IZ + BOX_T) / 2] }),
        part.box([BOX_IX, WALL_H, BOX_T], { at: [0, WALL_H / 2, (BOX_IZ + BOX_T) / 2] }),
        // the rim, bevelled down into the box at 45 degrees from each wall's outer face
        part.wedge([BOX_T, BOX_T, BOX_IZ + 2 * BOX_T], { at: [-(BOX_IX + BOX_T) / 2, RIM_Y, 0] }),
        part.wedge([BOX_T, BOX_T, BOX_IZ + 2 * BOX_T], { at: [(BOX_IX + BOX_T) / 2, RIM_Y, 0], rot: [0, 180, 0] }),
        part.wedge([BOX_T, BOX_T, BOX_IX + 2 * BOX_T], { at: [0, RIM_Y, -(BOX_IZ + BOX_T) / 2], rot: [0, -90, 0] }),
        part.wedge([BOX_T, BOX_T, BOX_IX + 2 * BOX_T], { at: [0, RIM_Y, (BOX_IZ + BOX_T) / 2], rot: [0, 90, 0] }),
        part.cylinder(0.014, 0.008, { at: [0, BOX_WALLS + 0.012, ZR - ZC], rot: [90, 0, 0], visualOnly: true }),
        // the foot, one solid from the top of the box's floor down past the room's floor, so a piece ever forced into it
        // is pushed back out of its top, not down into the foot; and the arm
        part.box([2 * BOX_HALF, FOOT_L + BOX_FLOOR, BOX_IZ + 2 * BOX_T], { at: [0, (BOX_FLOOR - FOOT_L) / 2, 0], color: DARK }),
        part.box([ARM_X - BOX_HALF, ARM_T, ARM_D], { at: [(ARM_X + BOX_HALF) / 2, ARM_T / 2, 0], color: DARK }),
      ],
    });
    r.slide(shaft, box, { at: [XB, BOX_Y, ZC], axis: [0, 1, 0], limits: [-(H + OVER + 0.1), 0.02], friction: 15 });
    // A slack spring to the room, pulling on next to nothing, and drawn under the floor: joined to the room, the box no
    // longer meets its floor, so the foot goes down through it into a well under the run. (With no stiffness at all
    // the engine held the box fast.)
    r.spring(r.room, box, { anchorA: [XB, -2, ZC], anchorB: [XB, -0.2, ZC], stiffness: 1e-6, damping: 1e-6, contacts: false });

    // The buffer spring in its case: free until the box's arm comes down onto it, then 12 cm a kilogram.
    const coil = r.coil({ name: 'buffer spring', at: [XS, COIL_FOOT, ZC], radius: COIL_R, length: COIL_L, stiffness: K_SPRING, mass: 2, carry: false });
    r.seat({ name: 'buffer', body: shaft, at: [XS, COIL_FOOT, ZC], attach: 'spring', under: box, holding: coil });

    // The rope: from the car's roof up over the wheel and down to the box's back rim, all in the plane ZR.
    r.cable({
      name: 'rope',
      points: [
        [car, [XC, CAR_Y + CAR_H / 2 + 0.04, ZR]],
        [shaft, [XC, WHEEL_Y, ZR]],
        [shaft, [XB, WHEEL_Y, ZR]],
        [box, [XB, BOX_Y + BOX_WALLS + 0.02, ZR]],
      ],
    });

    // The loose iron weights in a crate on the floor to the right, and the sandbag.
    const XW = 1.25, ZW = WALL + 0.45;
    r.body({
      name: 'weights crate', at: [XW, 0, ZW], fixed: true, color: WOOD,
      parts: [
        part.box([0.62, 0.02, 0.26], { at: [0, 0.01, 0] }),
        part.box([0.62, 0.08, 0.02], { at: [0, 0.04, -0.12] }),
        part.box([0.62, 0.08, 0.02], { at: [0, 0.04, 0.12] }),
        part.box([0.02, 0.08, 0.26], { at: [-0.3, 0.04, 0] }),
        part.box([0.02, 0.08, 0.26], { at: [0.3, 0.04, 0] }),
      ],
    });
    const ironR = (m: number) => 0.0345 * trig.cbrt(m);
    let x = XW - 0.25;
    IRON.forEach((m, i) => {
      const rr = ironR(m), hh = m / (7870 * Math.PI * rr * rr);
      x += rr;
      r.body({
        name: `iron weight ${i + 1}`, at: [x, 0.02, ZW], mass: m, carry: true, ccd: true, role: 'loose', color: IRONC,
        parts: [
          part.cylinder(rr, hh, { at: [0, hh / 2, 0] }),
          part.cylinder(rr * 0.35, 0.02, { at: [0, hh + 0.01, 0] }),
        ],
      });
      x += rr + 0.025;
    });
    r.body({
      name: 'sandbag', at: [XW - 0.6, 0, WALL + 0.95], rot: [0, 25, 0], mass: SAND, carry: true, ccd: true, role: 'loose', color: SANDC,
      parts: [
        part.box([0.2, 0.1, 0.14], { at: [0, 0.05, 0] }),
        part.box([0.04, 0.05, 0.05], { at: [0.11, 0.05, 0] }),
      ],
    });

    // The clock: a case, its trunk open, three brass weights on chains.
    const clock = r.body({
      name: 'clock', at: [XK, 0, ZK], fixed: true, color: WOOD,
      parts: [
        part.box([0.62, 0.42, 0.42], { at: [0, 0.21, 0] }),
        part.box([0.52, 1.18, 0.03], { at: [0, 1.01, -0.185] }),
        part.box([0.03, 1.18, 0.4], { at: [-0.245, 1.01, 0] }),
        part.box([0.03, 1.18, 0.4], { at: [0.245, 1.01, 0] }),
        part.box([0.6, 0.55, 0.44], { at: [0, 1.875, 0] }),
        part.cylinder(0.2, 0.01, { at: [0, 1.9, 0.225], rot: [90, 0, 0], color: '#f3ead2', visualOnly: true }),
        part.box([0.012, 0.15, 0.006], { at: [0, 1.96, 0.232], color: '#2c2622', visualOnly: true }),
        part.box([0.012, 0.11, 0.006], { at: [0.04, 1.88, 0.232], rot: [0, 0, 60], color: '#2c2622', visualOnly: true }),
        // the open door, swung back
        part.box([0.44, 1.1, 0.02], { at: [-0.26 - 0.2 * trig.cos(1.75), 1.0, 0.2 + 0.2 * trig.sin(1.75)], rot: [0, 100, 0], color: DARK }),
        // the pendulum behind the weights
        part.box([0.01, 0.75, 0.01], { at: [0, 1.22, -0.15], color: BRASS, visualOnly: true }),
        part.cylinder(0.07, 0.02, { at: [0, 0.82, -0.15], rot: [90, 0, 0], color: BRASS, visualOnly: true }),
        // the chains down to the hooks
        ...HOOK_X.map((dx) => part.box([0.008, 1.6 - HOOK_Y, 0.008], { at: [dx, (1.6 + HOOK_Y) / 2, 0.02], color: '#8a8a8a', visualOnly: true })),
      ],
    });
    // The clock's weights: brass, one diameter, each as long as its mass makes it. Each body's origin is at its ring, so
    // any of them hangs on any hook.
    const weights: BodyRef[] = CLOCK.map((m, i) => {
      const len = m / (BRASS_DENSITY * Math.PI * CLOCK_R * CLOCK_R);
      return r.body({
        name: ANSWER[i], at: [XK + HOOK_X[i], HOOK_Y, ZK + 0.02], mass: m, carry: true, ccd: true, role: 'loose', color: BRASS,
        parts: [
          part.box([0.03, 0.03, 0.006], { at: [0, -0.015, 0] }),
          part.cylinder(CLOCK_R, len, { at: [0, -0.03 - len / 2, 0] }),
        ],
      });
    });
    weights.forEach((w, i) => r.seat({ name: `hook ${i + 1}`, body: clock, at: [XK + HOOK_X[i], HOOK_Y, ZK + 0.02], attach: 'weld', accepts: weights, holding: w }));

    r.goal(r.outline(car, { at: [XC, CAR_Y + H + SETTLE, ZC], vertical: 0.004 }));
  },
});
