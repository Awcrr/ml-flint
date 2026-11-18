//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bench jack: a hydraulic jack laid out along a workshop bench with its two check valves out.
//
// Along the back of the bench stand, from left to right, a glass reservoir of red oil, a pump (a plunger of bore 2 cm
// in a glass barrel, worked by a long lever, down and back up for a stroke of 10 cm) and a ram (bore 5 cm, 20 kg) in a
// glass barrel, a 40 kg iron block on its saddle and the block's outline 13 cm higher. Beside the ram's foot a release
// valve, a glass check valve passing oil only from the ram, its ball held on its seat by a screw, opens a line from the
// ram back to the reservoir along the rear of the bench; the screw starts out, the valve open. Along the front
// stand two valve housings, each an open socket lying along the bench between two iron end caps, a pipe coming into
// each cap: the intake housing on the pump's line from the reservoir, the delivery housing on its line to the ram. The
// pipes lie on the bench in plain view and can be followed from the reservoir to one end of the intake housing, from
// its other end to the pump, from the pump to one end of the delivery housing and from its other end to the ram. Which
// end each line comes in at is the variant (below). At the front right two brass check-valve cartridges stand on end in
// a wooden stand, each with a tapered brass seat at one end, where the oil goes in, and at the other, where it comes
// out, a bright steel ball in a dark iron cage, so that the two ends are told apart at a glance. A cartridge lies in
// either housing either way round, and passes oil only out of its ball end; an empty housing passes nothing.
//
// The crux is that a check valve is a one-way door, and a jack's two both point from the reservoir toward the ram: the
// pump draws oil from the reservoir through the intake valve and drives it into the ram through the delivery valve, and
// the ram holds between strokes because the delivery valve will not let its oil back. So each cartridge goes in with
// its ball toward the ram's side of its housing, which is found by following that housing's pipes, whichever way that
// is along the bench. The turn each cartridge is given is the answer: the stand holds them on end, so each must be laid
// down and turned to go in, and nothing but the pipes says which way.
//
// The trap is to set both cartridges the same way round, as they stand and come to hand (laid down by the same turn and
// tilt, both lie alike), or either way without looking, and pump. The first stroke says which housing is wrong:
// - The lever locks on the first down stroke: the plunger has nowhere to send its oil. The delivery valve is reversed,
//   or its housing empty, and the intake valve is right, or its housing empty.
// - The lever goes down but will not come back up, and the ram does not stir: the intake valve is reversed, whatever
//   is in the delivery housing and however the release stands. The down stroke sends the plunger's oil back to the
//   reservoir through it, and then the plunger can draw from nowhere: not through the intake, and not from the ram's
//   side, which a delivery valve set right keeps shut and one set reversed has no oil to give, the ram down and the
//   release valve passing none toward the ram. With both valves reversed this is what shows; turned round, the intake
//   valve then shows the delivery's fault.
// - Intake housing empty, the delivery valve right: the same, but with the release shut the first down stroke lifts
//   the ram one stroke (1.5 cm), the oil the plunger held when the room started.
// - The lever works and the ram does not stir: both valves are right and the release is open, as found, the oil going
//   round through it (its ball lifts each down stroke). It must be shut, but shut alone does nothing: with no
//   cartridges the lever is locked.
// The release valve is a check valve for the second case. Were it a plain tap, both cartridges reversed with the
// release open would let the lever work freely with the ram unmoved, the oil running round the jack backwards
// (reservoir, release, the reversed delivery valve, pump, the reversed intake valve, reservoir), just as the right pair
// does with the release open, and only shut would it show the intake's fault. Passing oil only from the ram, as a
// jack's release valve does, its ball held down by the screw, it shows that fault at once.
// One cartridge right and the other wrong lifts nothing at all, so there is no gradient to climb, only the symptoms to
// read. Taking a cartridge out, turning it end for end and setting it back is two actions.
//
// Numbers. The block and ram, 60 kg on the ram's 19.6 cm², stand on 300 kPa of oil, 94 N on the plunger, which the
// lever drives with at most 250 N. A stroke lifts the ram 1.53 cm (the plunger goes down 9.6 cm of its 10, 30 mL):
// eight strokes lift the block 12.2 cm and nine 13.7, both inside its outline (13 cm up, within 2 cm); seven leave it
// 2.3 cm short. The release line has a resistance of 1000 kPa a litre a second: open, a stroke's oil goes round through
// it without lifting the ram at all (0.00 mm in four strokes); opened under the block, it lets the ram down at about 15
// cm a second.
//
// There is no plain sleeve beside the cartridges, passing oil both ways and fitting either housing: shuttled between
// the housings as a hand valve, in the delivery housing for each down stroke and the intake housing for each up
// stroke, the housing it had left holding as an empty one does, such a sleeve would pump the jack with no cartridge at
// all, the same in every variant (in v2 the block reached its outline on the eighth stroke, the 46th action). Without
// it nothing passes oil the way the jack needs but a cartridge set that way round, so every way up (one cartridge
// shuttled so too) needs both ways round read off the pipes.
//
// Variants: which end of each housing its upstream line comes in at, and so which way round each cartridge goes.
//   v0  the reservoir's line comes into the intake housing from the left (ball to the right), the pump's into the
//       delivery housing from the right (ball to the left).
//   v1  the reservoir's line comes into the intake housing from the right (ball to the left), the pump's into the
//       delivery housing from the left (ball to the right).
//   v2  both from the right: both balls to the left.
// The fourth layout, both lines from the left and both balls to the right, is none's: there the oil runs left to right
// through both housings and no pipe crosses another, so it is what a player sets who takes the oil to run along the
// bench from the reservoir to the ram and follows no pipe. In every variant a line comes into a housing from the right
// and its pipe out hops over it, and that guess gets one housing wrong in v0 and v1 and both in v2. Both alike, as
// they come to hand, pays only in v2, and only laid down to the left.
// Each solution: the two cartridges in their housings their variant's way round, the release shut, eight strokes. The
// bench, the reservoir, the pump, the ram, the housings, the stand and the goal are the same in all three; only the
// pipes' runs change. A pipe into a housing comes forward from the back row along the middle of the bench to the cap it
// enters; the one out of the other cap goes back to the back row and along it to the pump or the ram, rising over the
// pipe in where they cross, as they do wherever a line comes in from the right. A player tells the variants apart by
// following the pipes, or by trying: a stroke shows which housing is wrong by the symptoms above, and turning a
// cartridge round is cheap. No answer opens another or lies on the way to one: each variant needs its own pair of ways
// round, and of the nine ways to fill the two housings, with the release open or shut and ten strokes, only the
// variant's own pair, shut, lifts the block more than one stroke. (v2's pair is one turn from v0's, the intake's, and
// one from v1's, the delivery's: with two turns to choose, some answer is a turn from another, and the symptoms say
// which turn to make.)
//
// How it is built. Each socket is two seats at one place, one for each way round (`orient`, 20 degrees, any turn about
// the cartridge's own axis), each on a keeper of its own: a 0.5 kg block hidden in the housing's base on a 5 mm slide,
// held up in a sprung notch (7 N, against its own 4.9 N). A cartridge set in is welded to the keeper of its way round
// and draws it down to its stop (5.0 to 5.1 mm; an empty keeper sags 0.5 mm), and that keeper's slide is the tap on a
// check line between the housing's two ports, passing oil out of that way's ball end (shut at 2 mm, open at 4.5). The
// lines run from the cap's fitting down inside the cap and under the bench top, where the core draws their glass check
// valves out of sight, so what shows is a pipe into one cap and out of the other. A cartridge carried within 15 degrees
// of square goes in squared (20 and more is refused); one set into a housing that holds the other is refused, as it
// would overlap it. The pump is a lever pump: the plunger's slide is clicked, its handle on the lever, which
// follows it by a coupling. The block is welded to the ram. The release line is a check line from the ram to the
// reservoir whose tap is the screw's hinge (shut three quarters of a turn in); the core draws its glass check valve,
// set so that the ball rests under the screw's stem. A cartridge's cage, its collar and its end ring are dark iron and
// its ball bright steel, against the brass of its body and seat: all brass, with a dark ball, the two ends would read
// alike from a step away, in the hand or in a housing.

import { defineRoom, part, type JointRef, type PortRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// --- The bench: a closed cabinet against the back wall, its top at BENCH_TOP.
const BENCH_TOP = 0.86;
const BENCH_LEFT = -1.3, BENCH_RIGHT = 1.3;
const BENCH_BACK = -1.96, BENCH_FRONT = -1.08;
const SLAB = 0.05; // the top's thickness

// --- Where things stand on the bench: the reservoir, the pump and the ram along the back row, the two valve housings
// along the front, and the pipes on the bench between them in lanes.
const BACK_ROW = -1.62;
const MIDDLE_LANE = -1.44; // the pipes that run into a housing
const FRONT_ROW = -1.25; // the housings' axis
const REAR_LANE = -1.88; // the release line, behind everything
const PIPE_Y = BENCH_TOP + 0.02; // a pipe lying on the bench
const HOP = 0.055; // how far one pipe rises to cross over another

// --- The reservoir.
const RESERVOIR_X = -0.98;
const RESERVOIR_RADIUS = 0.07, RESERVOIR_HEIGHT = 0.22;

// --- The pump: a plunger of bore 2 cm in a glass barrel, worked by a lever.
const PUMP_X = -0.2;
const PUMP_BORE = 0.01;
const PUMP_FOOT = BENCH_TOP + 0.05; // the barrel's closed end
const PUMP_FLUID = 0.115; // the oil under the plunger at the top of its stroke
const PUMP_FACE = PUMP_FOOT + PUMP_FLUID;
const STROKE = 0.1;
const PUMP_PUSH = 250; // the most the lever drives the plunger with, newtons
const LEVER_ARM = 0.2; // from the lever's pivot to the plunger
const PIVOT_Y = BENCH_TOP + 0.3;
const PIVOT_Z = BACK_ROW - LEVER_ARM;
const SWING = STROKE / LEVER_ARM; // radians a stroke
const LIFT_AT_TOP = SWING / 2; // the lever's rise above level at the top of its stroke
const LEVER_LENGTH = 0.66; // from the pivot to the handle

// --- The ram: bore 5 cm, under a 40 kg iron block.
const RAM_X = 0.72;
const RAM_BORE = 0.025;
const RAM_FOOT = BENCH_TOP + 0.05;
const RAM_FACE = RAM_FOOT + 0.04;
const RAM_TRAVEL = 0.2;
const RAM_MASS = 20;
const BLOCK_MASS = 40;
const BLOCK_SIZE: Vec3 = [0.24, 0.11, 0.2];
const SADDLE_TOP = BENCH_TOP + 0.38;
const RISE = 0.13; // the block's outline over where it starts

// --- The release valve beside the ram's foot, on the line back to the reservoir: a glass check valve (drawn by the
// core, its body 5 cm in radius and 18 cm long) passing oil only from the ram, its screw on top over the ball's seat.
const RELEASE_X = RAM_X + 0.19;
const RELEASE_Y = BENCH_TOP + 0.064; // the valve's axis, so its body clears the bench
const RELEASE_BALL = 0.033; // how far the core draws a check valve's ball, at rest, upstream of the valve's middle
const RELEASE_KNOB_Y = RELEASE_Y + 0.07; // the knob's underside
const SHUT = -1.5 * Math.PI; // three quarters of a turn in, clockwise from above

// --- The valve housings: each an open socket between two end caps, the cartridge lying in it along x.
const INTAKE_X = -0.6;
const DELIVERY_X = 0.26;
const SOCKET_Y = BENCH_TOP + 0.075;
const CARTRIDGE_LENGTH = 0.16, CARTRIDGE_RADIUS = 0.022, CARTRIDGE_MASS = 0.8;
const CAP_INNER = CARTRIDGE_LENGTH / 2 + 0.006; // the boss on a cap's inner face, out from the socket's middle
const CAP_FACE = CAP_INNER + 0.01; // the cap's inner face
const CAP_OUTER = CAP_FACE + 0.05; // its outer face
const PORT_X = CAP_OUTER + 0.016; // the fitting a pipe comes into
const RISER_X = PORT_X + 0.045; // where the pipe rises from the bench to the fitting
const VALVE_Y = BENCH_TOP - 0.11; // where the hidden check valves are drawn, inside the bench under each housing
// The keepers the sockets' seats are on, hidden in each housing's base: each held up in a sprung notch and drawn down
// 5 mm by a cartridge seated on it, which opens its line.
const KEEPER_DROP = 0.005;
const KEEPER_SIDE = 0.016;
const KEEPER_REST_Y = BENCH_TOP + 0.024;
const KEEPER_MASS = 0.5;
const KEEPER_HOLD = 7; // newtons: more than a keeper's weight (4.9 N), less than it and a cartridge (12.7 N)

// --- The stand the two cartridges stand in, on end, at the front right of the bench.
const STAND_X = 0.97;
const STAND_Z = FRONT_ROW + 0.02;
const STAND_TOP = BENCH_TOP + 0.06;
const STAND_SINK = 0.03; // how deep a piece stands in it
const STAND_PITCH = 0.075;

const IRON = '#4f555c';
const DARK = '#3a3e44';
const STEEL = '#9aa1a8';
const BRASS = '#c9a24a';
const DEEP_BRASS = '#a57d2c';
const BALL = '#c9d0d8'; // a cartridge's ball: bright steel in its dark cage
const WOOD = '#9a7550';
const BENCH_WOOD = '#b58b5e';
const GLASS = '#dfe9ee';

/** Which way round a cartridge lies along the bench: its ball end (local +y) to the right (+x) or to the left. */
const BALL_RIGHT: Vec3 = [0, 0, -90];
const BALL_LEFT: Vec3 = [0, 0, 90];

interface Variant {
  /** The reservoir's pipe comes into the intake housing at its left end (else at its right). */
  intakeFromLeft: boolean;
  /** The pump's pipe comes into the delivery housing at its left end (else at its right). */
  deliveryFromLeft: boolean;
}

const socketOf = ({ centreX }: { centreX: number }): Vec3 => [centreX, SOCKET_Y, FRONT_ROW];

const strokes = ({ count }: { count: number }): SolutionStep[] =>
  Array.from({ length: count }, () => [{ click: 'pump lever', times: 1 }, { click: 'pump lever', times: -1 }] as SolutionStep[]).flat();

export default defineRoom<Variant>({
  id: 'bench-jack',
  number: 198,
  title: 'Bench jack',
  group: 'Hydraulics',
  abilities: ['spatial-cognition'],
  goal: 'Raise the iron block into its outline on the jack.',
  notes: 'Each stroke of the lever draws oil into the pump barrel and drives it out again. A check-valve cartridge passes oil one way only, out of its ball end, and an empty housing passes nothing. The release screw, turned out, lets the ram\'s oil back to the reservoir.',
  palette: 'workshop',
  size: [4.4, 2.8, 4.2],
  spawn: { at: [0, -0.15], look: [0, 0.95, -1.45] },
  variants: [
    { intakeFromLeft: true, deliveryFromLeft: false },
    { intakeFromLeft: false, deliveryFromLeft: true },
    { intakeFromLeft: false, deliveryFromLeft: false },
  ],
  solution: (variant) => [
    { take: 'cartridge 1' },
    { put: 'cartridge 1', at: socketOf({ centreX: INTAKE_X }), rot: variant.intakeFromLeft ? BALL_RIGHT : BALL_LEFT },
    { take: 'cartridge 2' },
    { put: 'cartridge 2', at: socketOf({ centreX: DELIVERY_X }), rot: variant.deliveryFromLeft ? BALL_RIGHT : BALL_LEFT },
    { click: 'release screw', times: 1 },
    ...strokes({ count: 8 }),
  ],
  build(r, variant) {
    // --- The bench: a top, and a cabinet under it closed in front, so what is under the top is out of sight.
    const benchWidth = BENCH_RIGHT - BENCH_LEFT, benchDepth = BENCH_FRONT - BENCH_BACK;
    const benchMiddleZ = (BENCH_FRONT + BENCH_BACK) / 2;
    const cabinetHeight = BENCH_TOP - SLAB;
    r.body({
      name: 'bench', at: [0, 0, benchMiddleZ], fixed: true, color: BENCH_WOOD,
      parts: [
        part.box([benchWidth, SLAB, benchDepth], { at: [0, BENCH_TOP - SLAB / 2, 0] }),
        part.box([benchWidth - 0.06, cabinetHeight - 0.08, 0.02], { at: [0, 0.08 + (cabinetHeight - 0.08) / 2, benchDepth / 2 - 0.03], color: WOOD }),
        part.box([benchWidth - 0.06, cabinetHeight, 0.02], { at: [0, cabinetHeight / 2, -benchDepth / 2 + 0.03], color: WOOD }),
        ...[-1, 1].map((side) => part.box([0.04, cabinetHeight, benchDepth - 0.04], { at: [side * (benchWidth / 2 - 0.04), cabinetHeight / 2, 0], color: WOOD })),
        part.box([benchWidth - 0.06, 0.02, benchDepth - 0.06], { at: [0, 0.09, 0], color: WOOD }),
        // Drawer fronts and their pulls, drawn only.
        ...[-0.75, 0, 0.75].flatMap((x) => [
          part.box([0.62, 0.16, 0.012], { at: [x, BENCH_TOP - SLAB - 0.11, benchDepth / 2 - 0.014], color: BENCH_WOOD, visualOnly: true }),
          part.box([0.12, 0.02, 0.02], { at: [x, BENCH_TOP - SLAB - 0.11, benchDepth / 2 - 0.002], color: DARK, visualOnly: true }),
        ]),
      ],
    });

    // --- The reservoir, at the back left.
    const reservoir = r.reservoir({ name: 'reservoir', at: [RESERVOIR_X, BENCH_TOP + 0.03, BACK_ROW], radius: RESERVOIR_RADIUS, height: RESERVOIR_HEIGHT });

    // --- The pump: a base, a glass barrel held between two rings by tie rods, and the post the lever pivots on.
    const barrelHeight = PUMP_FLUID + 0.02;
    const pump = r.body({
      name: 'pump', at: [PUMP_X, 0, BACK_ROW], fixed: true, color: STEEL,
      parts: [
        part.box([0.12, PUMP_FOOT - BENCH_TOP, 0.12], { at: [0, (BENCH_TOP + PUMP_FOOT) / 2, 0], color: IRON }),
        part.cylinder(PUMP_BORE + 0.008, barrelHeight, { at: [0, PUMP_FOOT + barrelHeight / 2, 0], clear: true, color: GLASS, visualOnly: true }),
        part.cylinder(PUMP_BORE + 0.022, 0.02, { at: [0, PUMP_FOOT + barrelHeight + 0.01, 0], visualOnly: true }),
        ...[-1, 1].map((side) => part.cylinder(0.004, barrelHeight, { at: [side * (PUMP_BORE + 0.016), PUMP_FOOT + barrelHeight / 2, 0], color: DARK, visualOnly: true })),
        // The post behind, beside the lever, and the pin through the lever's hub.
        part.box([0.04, PIVOT_Y + 0.04 - BENCH_TOP, 0.05], { at: [0.055, (BENCH_TOP + PIVOT_Y + 0.04) / 2, PIVOT_Z - BACK_ROW], color: IRON }),
        part.box([0.1, 0.02, 0.08], { at: [0.04, BENCH_TOP + 0.01, PIVOT_Z - BACK_ROW], color: IRON }),
        part.cylinder(0.01, 0.1, { at: [0.035, PIVOT_Y, PIVOT_Z - BACK_ROW], rot: [0, 0, 90], color: DARK, visualOnly: true }),
      ],
    });
    const rodTop = PIVOT_Y + LEVER_ARM * trig.sin(LIFT_AT_TOP);
    const plunger = r.body({
      name: 'plunger', at: [PUMP_X, PUMP_FACE, BACK_ROW], mass: 0.5, color: STEEL,
      parts: [
        part.cylinder(PUMP_BORE - 0.001, 0.02, { at: [0, 0.01, 0], color: DARK }),
        part.cylinder(0.006, rodTop - PUMP_FACE - 0.02, { at: [0, (rodTop - PUMP_FACE + 0.02) / 2, 0], visualOnly: true }),
        part.box([0.025, 0.025, 0.04], { at: [0, rodTop - PUMP_FACE, 0], color: DARK, visualOnly: true }),
      ],
    });
    const plungerSlide = r.slide(pump, plunger, {
      at: [PUMP_X, PUMP_FACE, BACK_ROW], axis: [0, -1, 0], stops: [0, STROKE], limits: [-0.003, STROKE + 0.003],
      maxForce: PUMP_PUSH, stiffness: 20000, damping: 2000, handle: false,
    });
    const pumpPort = r.piston(plungerSlide, { radius: PUMP_BORE, foot: [PUMP_X, PUMP_FOOT, BACK_ROW] });
    // The lever: built at the top of its stroke, its long arm reaching forward to the handle. The short arm over the
    // plunger and its fork are drawn only, so the lever never touches its plunger: it follows it.
    const lever = r.body({
      name: 'lever', at: [PUMP_X, PIVOT_Y, PIVOT_Z], rot: [(-LIFT_AT_TOP * 180) / Math.PI, 0, 0], mass: 1.5, role: 'worked',
      parts: [
        part.cylinder(0.026, 0.045, { rot: [0, 0, 90], visualOnly: true }),
        part.box([0.03, 0.026, LEVER_ARM + 0.05], { at: [0, 0, (LEVER_ARM + 0.05) / 2], visualOnly: true }),
        part.box([0.045, 0.036, 0.045], { at: [0, -0.008, LEVER_ARM], visualOnly: true }),
        part.box([0.03, 0.026, LEVER_LENGTH - LEVER_ARM - 0.05], { at: [0, 0, (LEVER_LENGTH + LEVER_ARM + 0.05) / 2] }),
        part.cylinder(0.018, 0.06, { at: [0, 0, LEVER_LENGTH], rot: [0, 0, 90], color: DARK }),
      ],
    });
    const leverHinge = r.hinge(pump, lever, {
      at: [PUMP_X, PIVOT_Y, PIVOT_Z], axis: [1, 0, 0], limits: [-0.05, SWING + 0.05], stiffness: 3000, damping: 300, maxForce: 500,
    });
    r.couple(plungerSlide, leverHinge, 1 / LEVER_ARM);
    r.handle(lever, plungerSlide, { name: 'pump lever', sign: 1, at: [0, 0.013, LEVER_LENGTH - 0.12], normal: [0, 1, 0], along: [0, 0, 1] });

    // --- The ram: a glass barrel on a base, its piston, rod and saddle, and the iron block welded on the saddle.
    const ramGlass = RAM_TRAVEL + 0.07;
    const glandY = RAM_FOOT + ramGlass;
    const ramBarrel = r.body({
      name: 'ram barrel', at: [RAM_X, 0, BACK_ROW], fixed: true, color: STEEL,
      parts: [
        part.box([0.14, RAM_FOOT - BENCH_TOP, 0.14], { at: [0, (BENCH_TOP + RAM_FOOT) / 2, 0], color: IRON }),
        part.cylinder(RAM_BORE + 0.008, ramGlass, { at: [0, RAM_FOOT + ramGlass / 2, 0], clear: true, color: GLASS, visualOnly: true }),
        part.cylinder(RAM_BORE + 0.022, 0.022, { at: [0, glandY + 0.011, 0], visualOnly: true }),
        ...[0, 1, 2].map((index) => {
          const angle = (index * 2 * Math.PI) / 3 + Math.PI / 2;
          return part.cylinder(0.005, ramGlass, { at: [(RAM_BORE + 0.018) * trig.cos(angle), RAM_FOOT + ramGlass / 2, (RAM_BORE + 0.018) * trig.sin(angle)], color: DARK, visualOnly: true });
        }),
        // The release valve's gland, where the screw's stem goes into the top of its glass.
        part.cylinder(0.014, 0.016, { at: [RELEASE_X - RAM_X, RELEASE_Y + 0.052, 0], visualOnly: true }),
      ],
    });
    const rodBottom = RAM_FACE + 0.02, saddleBottom = SADDLE_TOP - 0.02;
    const ram = r.body({
      name: 'ram', at: [RAM_X, RAM_FACE, BACK_ROW], mass: RAM_MASS, color: STEEL,
      parts: [
        part.cylinder(RAM_BORE - 0.002, 0.02, { at: [0, 0.01, 0], color: DARK }),
        part.cylinder(0.018, saddleBottom - rodBottom, { at: [0, (rodBottom + saddleBottom) / 2 - RAM_FACE, 0] }),
        part.cylinder(0.07, 0.02, { at: [0, SADDLE_TOP - 0.01 - RAM_FACE, 0], color: DARK }),
      ],
    });
    const ramSlide = r.slide(ramBarrel, ram, { at: [RAM_X, RAM_FACE, BACK_ROW], axis: [0, 1, 0], limits: [0, RAM_TRAVEL], friction: 1 });
    const ramPort = r.piston(ramSlide, { radius: RAM_BORE, foot: [RAM_X, RAM_FOOT, BACK_ROW] });
    const blockY = SADDLE_TOP + BLOCK_SIZE[1] / 2;
    const block = r.body({
      name: 'iron block', at: [RAM_X, blockY, BACK_ROW], mass: BLOCK_MASS, color: IRON, role: 'cargo',
      parts: [
        part.box(BLOCK_SIZE),
        part.box([BLOCK_SIZE[0] + 0.01, 0.012, BLOCK_SIZE[2] + 0.01], { at: [0, BLOCK_SIZE[1] / 2 - 0.006, 0], color: DARK, visualOnly: true }),
      ],
    });
    r.weld(ram, block);

    // --- The release screw: a knurled knob on the release valve, its stem down through a gland (on the ram's barrel)
    // into the glass over the ball. Out (as found) it lets the ram's oil lift the ball and run back to the reservoir; a
    // click turns it in.
    const stemBottom = RELEASE_Y + 0.04;
    const knob = r.body({
      name: 'release screw', at: [RELEASE_X, RELEASE_KNOB_Y, BACK_ROW], mass: 0.2, role: 'worked',
      parts: [
        part.cylinder(0.035, 0.03, { at: [0, 0.015, 0] }),
        ...Array.from({ length: 14 }, (_, index) => {
          const angle = (index * Math.PI) / 7;
          return part.box([0.006, 0.03, 0.006], { at: [0.035 * trig.cos(angle), 0.015, 0.035 * trig.sin(angle)], rot: [0, (-angle * 180) / Math.PI, 0], visualOnly: true });
        }),
        part.cylinder(0.006, RELEASE_KNOB_Y - stemBottom, { at: [0, (stemBottom - RELEASE_KNOB_Y) / 2, 0], color: STEEL, visualOnly: true }),
      ],
    });
    const release = r.hinge(ramBarrel, knob, {
      at: [RELEASE_X, RELEASE_KNOB_Y, BACK_ROW], axis: [0, 1, 0], stops: [0, SHUT], stiffness: 60, damping: 8, maxForce: 30,
      handle: { name: 'release screw', at: [0, 0.03, 0], normal: [0, 1, 0] },
    });

    // --- The two check-valve cartridges, standing on end in a wooden stand.
    const cartridgeParts = (): PartDef[] => {
      const half = CARTRIDGE_LENGTH / 2;
      const noseLength = 0.026, cageLength = 0.04, bodyTop = half - cageLength - 0.008;
      const circle = ({ radius, y }: { radius: number; y: number }): Vec3[] => Array.from({ length: 16 }, (_, index) => {
        const angle = (index * Math.PI) / 8;
        return [radius * trig.cos(angle), y, radius * trig.sin(angle)];
      });
      return [
        // The tapered seat end, where the oil goes in.
        part.hull([...circle({ radius: 0.011, y: -half }), ...circle({ radius: CARTRIDGE_RADIUS - 0.002, y: -half + noseLength })], { color: DEEP_BRASS }),
        part.cylinder(0.006, 0.004, { at: [0, -half - 0.001, 0], color: DARK, visualOnly: true }),
        // The body, and a dark collar where the cage begins.
        part.cylinder(CARTRIDGE_RADIUS, bodyTop - (-half + noseLength), { at: [0, (bodyTop - half + noseLength) / 2, 0] }),
        part.cylinder(CARTRIDGE_RADIUS + 0.002, 0.008, { at: [0, bodyTop + 0.004, 0], color: DARK }),
        // The cage: four dark iron bars and a ring at the end, the bright steel ball inside, where the oil comes out. The
        // ball end is dark and the seat end brass, so which end is which shows in the hand and in a housing.
        ...[0, 1, 2, 3].map((index) => {
          const angle = (index * Math.PI) / 2 + Math.PI / 4;
          return part.box([0.005, cageLength - 0.006, 0.005], { at: [0.017 * trig.cos(angle), half - cageLength / 2 - 0.003, 0.017 * trig.sin(angle)], rot: [0, (-angle * 180) / Math.PI, 0], color: DARK });
        }),
        part.cylinder(CARTRIDGE_RADIUS - 0.001, 0.006, { at: [0, half - 0.003, 0], color: DARK }),
        part.ball(0.0135, { at: [0, half - cageLength / 2 - 0.004, 0], color: BALL }),
      ];
    };
    const standSpot = ({ index }: { index: number }): Vec3 => [STAND_X + (index - 0.5) * STAND_PITCH, STAND_TOP - STAND_SINK + CARTRIDGE_LENGTH / 2, STAND_Z];
    const cartridges = [0, 1].map((index) => r.body({
      name: `cartridge ${index + 1}`, at: standSpot({ index }), mass: CARTRIDGE_MASS, color: BRASS, carry: true, seatsOnly: true, parts: cartridgeParts(),
    }));
    const stand = r.body({
      name: 'stand', at: [STAND_X, BENCH_TOP, STAND_Z], fixed: true, color: WOOD,
      parts: [
        part.box([2 * STAND_PITCH + 0.03, STAND_TOP - BENCH_TOP, 0.09], { at: [0, (STAND_TOP - BENCH_TOP) / 2, 0] }),
        ...[0, 1].map((index) => part.cylinder(CARTRIDGE_RADIUS + 0.006, 0.004, { at: [(index - 0.5) * STAND_PITCH, STAND_TOP - BENCH_TOP + 0.001, 0], color: DARK, visualOnly: true })),
      ],
    });
    // Each hole takes either cartridge on end, either end up.
    cartridges.forEach((piece, index) => r.seat({
      name: `stand hole ${index + 1}`, body: stand, at: standSpot({ index }), accepts: cartridges, attach: 'weld', holding: piece,
      orient: { tolerance: 20, symmetry: [[0, 15, 0], [180, 0, 0]] },
    }));

    // --- The housings. Each: a base on the bench, an end cap at either end with a boss on its inner face and a
    // fitting on its outer one, and the socket between them, open in front, where a cartridge lies along the bench. In
    // the base two keepers hang in sprung notches, one for each way round a cartridge can lie in the socket: its ball to
    // the right, or to the left. A cartridge set in the socket is welded to that way's keeper and draws it down 5 mm,
    // which opens that keeper's line between the housing's two pipes: a check line passing oil out of the ball's end.
    const housing = ({ name, centreX, upstream, downstream, upstreamFromLeft, upstreamRoute, downstreamRoute }: {
      name: string; centreX: number; upstream: PortRef; downstream: PortRef; upstreamFromLeft: boolean;
      upstreamRoute: (route: { capX: number }) => Vec3[]; downstreamRoute: (route: { capX: number; crossing: boolean }) => Vec3[];
    }): void => {
      const baseTop = BENCH_TOP + 0.04;
      const capHeight = SOCKET_Y + 0.045 - BENCH_TOP;
      const capMiddle = (CAP_FACE + CAP_OUTER) / 2;
      r.body({
        name, at: [centreX, 0, FRONT_ROW], fixed: true, color: IRON,
        parts: [
          part.box([2 * CAP_OUTER, 0.006, 0.09], { at: [0, BENCH_TOP + 0.003, 0] }),
          part.box([2 * CAP_FACE, 0.006, 0.09], { at: [0, baseTop - 0.003, 0], color: DARK }),
          ...[-1, 1].map((side) => part.box([2 * CAP_FACE, baseTop - BENCH_TOP - 0.012, 0.006], { at: [0, (baseTop + BENCH_TOP) / 2, side * 0.042] })),
          ...[-1, 1].flatMap((side) => [
            part.box([CAP_OUTER - CAP_FACE, capHeight, 0.09], { at: [side * capMiddle, BENCH_TOP + capHeight / 2, 0] }),
            part.cylinder(0.026, CAP_FACE - CAP_INNER, { at: [side * (CAP_FACE + CAP_INNER) / 2, SOCKET_Y, 0], rot: [0, 0, 90], color: BRASS }),
            part.cylinder(0.018, PORT_X - CAP_OUTER, { at: [side * (PORT_X + CAP_OUTER) / 2, SOCKET_Y, 0], rot: [0, 0, 90], color: BRASS }),
          ]),
        ],
      });
      const keeper = ({ index }: { index: number }) => {
        const at: Vec3 = [centreX + (index - 0.5) * 0.06, KEEPER_REST_Y, FRONT_ROW];
        const body = r.box({ name: `${name} keeper ${index + 1}`, at, size: [KEEPER_SIDE, KEEPER_SIDE, KEEPER_SIDE], mass: KEEPER_MASS, color: DARK });
        const slide = r.slide(r.room, body, { at, axis: [0, -1, 0], limits: [0, KEEPER_DROP], notches: { at: [0], hold: KEEPER_HOLD }, stiffness: 10000, damping: 200 });
        return { body, slide };
      };
      const [ballRight, ballLeft] = [0, 1].map((index) => keeper({ index }));
      const socket = socketOf({ centreX });
      const round: Vec3[] = [[0, 15, 0]];
      r.seat({ name: `${name} ball right`, body: ballRight.body, at: socket, rot: BALL_RIGHT, accepts: cartridges, attach: 'weld', orient: { tolerance: 20, symmetry: round } });
      r.seat({ name: `${name} ball left`, body: ballLeft.body, at: socket, rot: BALL_LEFT, accepts: cartridges, attach: 'weld', orient: { tolerance: 20, symmetry: round } });

      // The pipes: the upstream one comes into one end, the downstream one leaves from the other; between them the
      // line runs down inside the caps and under the bench top, where its valves are drawn, out of sight.
      const leftPort = upstreamFromLeft ? upstream : downstream;
      const rightPort = upstreamFromLeft ? downstream : upstream;
      const capIn = ({ side }: { side: number }): Vec3[] => [
        [centreX + side * PORT_X, SOCKET_Y, FRONT_ROW],
        [centreX + side * capMiddle, SOCKET_Y, FRONT_ROW],
        [centreX + side * capMiddle, VALVE_Y, FRONT_ROW],
      ];
      const leftCap = centreX - RISER_X, rightCap = centreX + RISER_X;
      const leftOutside = upstreamFromLeft ? upstreamRoute({ capX: leftCap }) : [...downstreamRoute({ capX: leftCap, crossing: true })].reverse();
      const rightOutside = upstreamFromLeft ? [...downstreamRoute({ capX: rightCap, crossing: false })].reverse() : upstreamRoute({ capX: rightCap });
      const leftToRight: Vec3[] = [...leftOutside, ...capIn({ side: -1 }), ...[...capIn({ side: 1 })].reverse(), ...[...rightOutside].reverse()];
      const valveAt: Vec3 = [centreX, VALVE_Y, FRONT_ROW];
      const opens = ({ slide }: { slide: JointRef }) => ({ joint: slide, shut: 0.002, open: 0.0045 });
      r.line(leftPort, rightPort, { name: `${name} ball right line`, check: true, valve: opens({ slide: ballRight.slide }), path: leftToRight, at: valveAt });
      r.line(rightPort, leftPort, { name: `${name} ball left line`, check: true, valve: opens({ slide: ballLeft.slide }), path: [...leftToRight].reverse(), at: valveAt });
    };

    // A pipe from an element on the back row into a housing comes forward along the middle lane to the cap's riser;
    // one out of a housing goes back from the cap's riser to the back row and along it to the next element, rising over
    // the middle lane where the pipe in runs past.
    const riser = ({ capX }: { capX: number }): Vec3[] => [[capX, PIPE_Y, FRONT_ROW], [capX, SOCKET_Y, FRONT_ROW]];
    const into = ({ from }: { from: Vec3[] }) => ({ capX }: { capX: number }): Vec3[] => [...from, [capX, PIPE_Y, MIDDLE_LANE], ...riser({ capX })];
    const outTo = ({ elementX }: { elementX: number }) => ({ capX, crossing }: { capX: number; crossing: boolean }): Vec3[] => [
      ...[...riser({ capX })].reverse(),
      ...(crossing ? [
        [capX, PIPE_Y, MIDDLE_LANE + 0.06], [capX, PIPE_Y + HOP, MIDDLE_LANE + 0.03],
        [capX, PIPE_Y + HOP, MIDDLE_LANE - 0.03], [capX, PIPE_Y, MIDDLE_LANE - 0.06],
      ] as Vec3[] : []),
      [capX, PIPE_Y, BACK_ROW], [elementX, PIPE_Y, BACK_ROW],
    ];
    housing({
      name: 'intake housing', centreX: INTAKE_X, upstream: reservoir, downstream: pumpPort, upstreamFromLeft: variant.intakeFromLeft,
      upstreamRoute: into({ from: [[RESERVOIR_X, PIPE_Y, BACK_ROW], [RESERVOIR_X, PIPE_Y, MIDDLE_LANE]] }),
      downstreamRoute: outTo({ elementX: PUMP_X }),
    });
    housing({
      name: 'delivery housing', centreX: DELIVERY_X, upstream: pumpPort, downstream: ramPort, upstreamFromLeft: variant.deliveryFromLeft,
      upstreamRoute: into({ from: [[PUMP_X, PIPE_Y, BACK_ROW], [PUMP_X, PIPE_Y, MIDDLE_LANE]] }),
      downstreamRoute: outTo({ elementX: RAM_X }),
    });

    // --- The release line: from the ram's foot through the release valve, then back along the rear of the bench to
    // the reservoir. Its valve is a check valve held shut by the screw: oil goes only from the ram, so the pump can
    // never draw back through it. Its resistance lets the ram down gently.
    const releaseValveX = RELEASE_X + RELEASE_BALL; // so the ball rests under the screw
    const releaseOutX = releaseValveX + 0.12;
    r.line(ramPort, reservoir, {
      name: 'release', check: true, valve: { joint: release, shut: SHUT, open: 0 }, resistance: 1000, at: [releaseValveX, RELEASE_Y, BACK_ROW],
      path: [
        [RAM_X, PIPE_Y, BACK_ROW], [RAM_X + 0.08, PIPE_Y, BACK_ROW], [RAM_X + 0.1, RELEASE_Y, BACK_ROW],
        [releaseOutX, RELEASE_Y, BACK_ROW], [releaseOutX + 0.03, PIPE_Y, BACK_ROW], [releaseOutX + 0.03, PIPE_Y, REAR_LANE],
        [RESERVOIR_X, PIPE_Y, REAR_LANE], [RESERVOIR_X, PIPE_Y, BACK_ROW],
      ],
    });

    r.goal(r.outline(block, { at: [RAM_X, blockY + RISE, BACK_ROW], vertical: 0.02 }));
  },
});
