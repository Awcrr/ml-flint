//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fire curtain: a small theatre's iron safety curtain, a 40 kg sheet 1.8 m wide and 60 cm tall, rests on its sill
// between two glass guide panes, hung free from a chain at a lug on each end of its top edge. Each chain falls from
// the left side of a drum on the fly rail behind the curtain's head, and each drum is overhung on the shaft of a worm
// wheel of 20 teeth. One line shaft runs along the rail under both wheels, turned by a hand wheel at its left end a
// quarter turn a click. The left worm, of three threads, is cut on the shaft and runs in capped bearings; the right
// worm lies in open bearings at the shaft's end and turns with it through a dog. As found it has three threads too,
// the left one's twin. On a rack by the stage lie three more, of one, two and four threads, beside an empty cradle;
// any of them lies in the right bearings. The left drum is 4 cm in radius; the right drum's radius is the variant. The
// goal is the curtain's outline, 40 cm up and level within 1.5 degrees.
//
// Crux: a worm turns its wheel a tooth for each of its threads every turn (a single-thread worm advances
// its wheel one tooth a turn, a double thread two), and a drum winds its circumference every turn of its
// wheel, so each end of the curtain rises threads times drum radius, over the wheel's teeth, for each turn of the line
// shaft. Two ends driven from one shaft rise together only when that product is the same at both: identical worms on
// unequal drums lift unequally, and the bigger drum needs the slower worm. The left end's is 3 x 4 cm, so the right
// worm's threads must be 12 cm over the right drum's radius; with it in, every click lifts both ends 0.94 cm, and 43
// clicks bring the curtain level into its outline (41 to 44 open it).
//
// The box: two winches on one shaft keep together when they are built alike. The trap is cranking with the worms as
// found, alike, hoping the low end catches up, and it fails visibly within a few clicks: in v0 the right end runs up
// three times as fast as the left (22 against 8 cm after eight clicks, cocked 5 degrees), in v1 half as fast again,
// and in v2 it lags at three quarters. The rack's other two worms in each variant are the distractors, each cocking the
// curtain the same way as the worm found there or the other way. Each lug stops under the head rail 75 cm up, and the
// hand wheel's 48 clicks take the slower end no higher than 45 cm, so cranking on never brings the low end up to meet a
// high one stopped there.
//
// One shortcut is a race: wind both ends up, lift the fast end's worm out so that end drops to the sill, set the worm
// back and wind on, the dropped end now starting late and catching the slow one at the outline, with no worm changed.
// It is shut by the sill. The sill is a steel bar on a short slide, sprung up with three quarters of the curtain's
// weight (and its own): the whole curtain on it presses it down, but with either end even a click up on its chain it
// springs up under the rest. A trip rod rises from it to the right worm's outer bearing and stands up three times as
// far as the sill rises, into the journal's place: with a worm in the bearings the rod's head rests under its journal;
// with them empty it fills them, and no worm goes in. So a worm goes into the right bearings only with the curtain all
// the way down, and since the left worm is never out of the shaft, that is only with the hand wheel at its start, both
// drums at their stops. Every lift then starts both ends together, and no taking out, cranking with the bearings empty
// or winding back sets them out of step. A worm can still be lifted out with the curtain up, which drops its end (the
// rod does not hold the journal down), but not set back until the curtain is wound down.
//
// Variants: the right drum's radius, and so which worm lifts its end with the left: v0 12 cm, three times the left
// drum, the one-thread worm; v1 6 cm, one and a half times, the two-thread worm; v2 3 cm, three quarters, the
// four-thread worm. Each answer is one worm swapped (the found one into the empty cradle, the answer into the
// bearings) and 43 clicks. A player tells the variants apart by looking: the right drum beside the left, with its
// chain on it, and the threads on the worms, steeper the more there are (they lie on the rack in reach); or by trying:
// a few clicks show which end runs ahead and how far, the hand wheel winds back, and the worm is changed. No answer
// opens another or lies on the way to one: each is a different worm, and at 43 clicks on the other variants it leaves
// the curtain cocked 6.7 to 11.9 degrees (v0's on v1 and v2: 6.8 and 10.0; v1's on v0 and v2: 11.9 and 6.7; v2's on
// v0 and v1: 11.9 and 11.5, the fast end at its stop). The nearest wrong worm in each variant cocks it 11.9 degrees
// (v0, any of the other three), 4.8 (v1, the three-thread found there) and 3.3 (v2, likewise). Nor does dropping a
// fast end through level open it: taken out with the curtain up, its worm lets that end fall through the outline in
// three steps at most, and the goal must hold for a second.
//
// How it is built:
// - The left worm is cut on the line shaft, not carried. With both worms carried, a sill trip does not shut the race:
//   with both bearings empty and the curtain down the hand wheel turns freely, so a worm set in, wound back with its
//   drum at its stop (the core keeps the worm's mesh where it was made, so the wheel stays behind until wound forward
//   as far again) and then the other set in starts the two ends apart again.
// - The line shaft is solid only to 1.5 cm short of the dog, and both dogs' claws are drawn only: the put check
//   (world.intersectionsWithShape) would count the worm's claws 2 mm from the shaft's end as touching it and refuse the
//   worm. The rod's head stands 1.5 cm under the journal while the sill is down, for the same reason, and the rod rises
//   through 4 cm at most, stopping short of the journal's top.
// - The sill is a slide with one notch at its top, a return spring that gives way at its hold. A curtain level on it
//   with one end hanging a click up on its chain stays level, the sill bearing most of it, and rises only 7 mm; the rod
//   rises three times that, 2 cm, into the journal's place. Pressed, the sill stands within a millimetre of its stop.
// - The rod follows the sill through a coupling with 12 N at most, just over its weight, so a journal in the bearings
//   holds it down; both are frictionless and the room rests with it pressing there. The worms are frictionless, so
//   the rod's head never turns them.
// - Each drum has hinge limits at its built place and 75 cm of chain on: wider than a turn, they are held by its
//   motor, and a worm driving past them only stops the wheel. So a dropped end's drum stops at the stop, not past it,
//   and a free drum whose end has come down on the raised sill, still wound, is drawn back to its stop by its chain
//   when the curtain comes all the way down. The drums' friction is low, so a freed end falls.
// - The curtain is frictionless and damped (2 and 4); the panes stand 5 mm clear of its faces, with nothing at its
//   sides, since guides with play there level a cocked curtain by force. It stays within 2 mm of the panes' middle.
// - The hand wheel's motor is stiff (1500, damping 300): each click comes to rest within 2.2 s.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const GRAVITY = 9.81;

// --- The curtain, hung free between two glass guide panes, resting on the sill.
const CURTAIN_Z = -1.0;
const CURTAIN: Vec3 = [1.8, 0.6, 0.03];
const CURTAIN_MASS = 40;
const PANE_GAP = 0.005; // between each face of the curtain and its pane
const PANE_THICK = 0.012;
const PANE_BOTTOM = 0.12, PANE_TOP = 1.45, PANE_HALF = 1.45;
const PANE_Z = CURTAIN[2] / 2 + PANE_GAP + PANE_THICK / 2; // each pane's middle, either side of the curtain's plane

// --- The sill: a steel bar under the curtain on a short slide, sprung up with SILL_HOLD. The whole curtain on it
// presses it down; with one end hanging on its chain, it springs up under the other.
const SILL_DOWN = 0.06; // the sill's top, pressed down
const SILL_TRAVEL = 0.03;
const SILL_MASS = 8;
const SILL_HOLD = SILL_MASS * GRAVITY + 0.75 * CURTAIN_MASS * GRAVITY;
const CURTAIN_Y = SILL_DOWN + CURTAIN[1] / 2;
const EYE_Y = SILL_DOWN + CURTAIN[1] + 0.02; // where each chain is shackled, on a lug on the top edge

// --- The fly rail behind the curtain: the worms on one line along x, a worm wheel over each, and on each wheel's
// shaft a drum overhung in front, over the curtain's plane.
const SHAFT_Y = 1.68; // the wheels' and drums' axes, along z
const WHEEL_RADIUS = 0.12, WHEEL_TEETH = 20;
const THREAD_PITCH = (2 * Math.PI * WHEEL_RADIUS) / WHEEL_TEETH;
const WORM_RADIUS = 0.03, WORM_THREAD = 0.16, WORM_SHAFT = 0.3, WORM_MASS = 3;
const WORM_Y = SHAFT_Y - WHEEL_RADIUS - WORM_RADIUS;
const WHEEL_Z = CURTAIN_Z - 0.17; // the wheels and worms behind the back pane
const RAIL_TOP = WORM_Y - 0.07;
const BEARING_X = 0.115; // each worm's two bearings, either side of its wheel
const LEFT_X = -0.82, RIGHT_X = 0.92; // the two wheels and drums
const LEFT_DRUM = 0.04, LEFT_THREADS = 3;
const LEFT_EYE = LEFT_X - LEFT_DRUM;
const CRANK_X = -1.66;
const DOG_X = RIGHT_X - WORM_SHAFT / 2; // the line shaft ends where the right worm's shaft starts
const CLICK = Math.PI / 2;
const CLICKS = 48;
const LIFT = 0.75; // how far each drum can wind its chain in: its lug then stands under the head rail
const HEAD_Y = SILL_DOWN + CURTAIN[1] + LIFT + 0.075; // the head rail's middle, just over the lugs at their top
const ROD_X = RIGHT_X + BEARING_X; // the trip rod, under the right worm's outer journal
const ROD_CLEAR = 0.015; // its head under the journal, the sill pressed down
const ROD_RISE = 3; // how far it rises for each metre the sill rises
const ROD_TRAVEL = 0.04; // up to 2.5 cm into the journal's place

const IRON = '#5d5a66', DARK = '#3d3a44', STEEL = '#9aa0a8', TIMBER = '#8a6446', OAK = '#a57d55', BRASS = '#c9a24a';
const CURTAIN_PAINT = '#8f4b52', GLASS = '#cfe3ee';

interface Variant { drum: number; answer: string }
const VARIANTS: readonly Variant[] = [
  { drum: 0.12, answer: 'worm 1' },
  { drum: 0.06, answer: 'worm 2' },
  { drum: 0.03, answer: 'worm 4' },
];
const OUTLINE_RISE = 0.4;
const ANSWER_CLICKS = 43;
const SEAT_AT: Vec3 = [RIGHT_X, WORM_Y, WHEEL_Z];
const BENCH_X = 1.8, BENCH_Z = -0.15, BENCH_TOP = 0.85;
const RACK_Z = [-0.36, -0.12, 0.12, 0.36];
/** Where a cradle on the rack holds a worm, `along` the bench from its middle. */
const rackAt = ({ along }: { along: number }): Vec3 => [BENCH_X, BENCH_TOP + 0.045, BENCH_Z + along];

interface Look { color?: number | string; visualOnly?: boolean; clear?: boolean }
const box = ({ size, at, ...look }: { size: Vec3; at: Vec3 } & Look): PartDef => part.box(size, { at, ...look });
/** A rod or disc along x, or along z. */
const rodX = ({ radius, length, at, ...look }: { radius: number; length: number; at?: Vec3 } & Look): PartDef =>
  part.cylinder(radius, length, { rot: [0, 0, 90], at, ...look });
const rodZ = ({ radius, length, at, ...look }: { radius: number; length: number; at?: Vec3 } & Look): PartDef =>
  part.cylinder(radius, length, { rot: [90, 0, 0], at, ...look });

export default defineRoom<Variant>({
  id: 'fire-curtain',
  number: 223,
  title: 'Fire curtain',
  group: 'Gears and cranks',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Raise the iron curtain level into its outline.',
  notes: 'The hand wheel turns the line shaft a quarter turn a click. The left worm is cut on the shaft; the right one lies in open bearings at its end and turns with it through a dog. Each worm turns the wheel over it, and the drum on that wheel\'s shaft winds a chain to the curtain. A worm turns its wheel a tooth for each of its threads every turn, and the wheel cannot turn the worm. The right worm lifts out, and the worms on the rack fit its bearings; taken out, it frees its wheel, and that end of the curtain drops. The sill springs up unless the whole curtain rests on it, and its trip rod then stands up in the right bearings, so a worm goes into them only with the curtain down.',
  palette: 'twilight',
  size: [6, 3.0, 5],
  spawn: { at: [0.3, 1.5], look: [0.2, 1.05, -1.0] },
  variants: VARIANTS,
  solution: (variant) => [
    { take: 'worm 3' },
    { put: 'worm 3', at: rackAt({ along: RACK_Z[3] }) },
    { take: variant.answer },
    { put: variant.answer, at: SEAT_AT },
    { click: 'crank', times: ANSWER_CLICKS },
  ],
  build(builder, variant) {
    // --- The frame: the guide panes and their posts, the fly rail behind them with its bearings and standards. The
    // sill and the trip rod slide on it, so neither collides with it.
    const railLeft = CRANK_X + 0.04, railRight = ROD_X + 0.1;
    // The head rail's slots: one round each chain's line, narrower than a lug.
    const rightEye = RIGHT_X - variant.drum;
    const headEnd = PANE_HALF + 0.06, slotHalf = 0.013;
    const headCuts = [-headEnd, LEFT_EYE - slotHalf, LEFT_EYE + slotHalf, rightEye - slotHalf, rightEye + slotHalf, headEnd];
    const frame = builder.body({
      name: 'frame', at: [0, 0, 0], fixed: true, color: IRON, friction: 0,
      parts: [
        // The guide panes, front and back of the curtain, and the posts at their ends.
        ...[-1, 1].map((side) => box({ size: [2 * PANE_HALF, PANE_TOP - PANE_BOTTOM, PANE_THICK], at: [0, (PANE_TOP + PANE_BOTTOM) / 2, CURTAIN_Z + side * PANE_Z], clear: true, color: GLASS })),
        ...[-1, 1].map((side) => box({ size: [0.06, PANE_TOP + 0.02, 2 * PANE_Z + 0.03], at: [side * (PANE_HALF + 0.03), (PANE_TOP + 0.02) / 2, CURTAIN_Z] })),
        // The head rail over the panes, slotted for the chains, where each lug comes to its top stop.
        ...[0, 2, 4].map((cut) => box({ size: [headCuts[cut + 1] - headCuts[cut], 0.02, 2 * PANE_Z + 0.03], at: [(headCuts[cut] + headCuts[cut + 1]) / 2, HEAD_Y, CURTAIN_Z] })),
        // The sill's channel in the stage, either side of it.
        ...[-1, 1].map((side) => box({ size: [2.1, 0.012, 0.03], at: [0.05, 0.006, CURTAIN_Z + side * 0.045], color: DARK })),
        // The fly rail and its two legs.
        box({ size: [railRight - railLeft, 0.05, 0.2], at: [(railLeft + railRight) / 2, RAIL_TOP - 0.025, WHEEL_Z - 0.03], color: TIMBER }),
        ...[railLeft + 0.05, railRight - 0.05].map((legX) => box({ size: [0.06, RAIL_TOP - 0.05, 0.06], at: [legX, (RAIL_TOP - 0.05) / 2, WHEEL_Z - 0.08], color: TIMBER })),
        // The left worm's two bearings, capped: it is cut on the line shaft.
        ...[-1, 1].flatMap((side) => [
          box({ size: [0.05, WORM_Y - RAIL_TOP, 0.08], at: [LEFT_X + side * BEARING_X, (WORM_Y + RAIL_TOP) / 2, WHEEL_Z] }),
          box({ size: [0.05, 0.03, 0.08], at: [LEFT_X + side * BEARING_X, WORM_Y + 0.03, WHEEL_Z], color: DARK }),
        ]),
        // The line shaft's bearing by the hand wheel.
        box({ size: [0.05, WORM_Y - RAIL_TOP, 0.08], at: [CRANK_X + 0.09, (WORM_Y + RAIL_TOP) / 2, WHEEL_Z] }),
        box({ size: [0.05, 0.03, 0.08], at: [CRANK_X + 0.09, WORM_Y + 0.03, WHEEL_Z], color: DARK }),
        // The right worm's two open bearings, a cheek either side of each journal.
        ...[-1, 1].flatMap((side) => [
          box({ size: [0.05, WORM_Y - 0.014 - RAIL_TOP, 0.07], at: [RIGHT_X + side * BEARING_X, (WORM_Y - 0.014 + RAIL_TOP) / 2, WHEEL_Z] }),
          ...[-1, 1].map((face) => box({ size: [0.05, 0.04, 0.012], at: [RIGHT_X + side * BEARING_X, WORM_Y - 0.01, WHEEL_Z + face * 0.029], color: DARK })),
        ]),
        // The wheels' standards, behind them, each with a boss for its shaft.
        ...[LEFT_X, RIGHT_X].flatMap((wheelX) => [
          box({ size: [0.06, SHAFT_Y - RAIL_TOP + 0.03, 0.04], at: [wheelX, (SHAFT_Y + RAIL_TOP) / 2 + 0.015, WHEEL_Z - 0.09] }),
          rodZ({ radius: 0.035, length: 0.05, at: [wheelX, SHAFT_Y, WHEEL_Z - 0.09], color: DARK }),
        ]),
      ],
    });

    // --- The sill: a steel bar under the curtain, and a bracket back under the back pane to the trip rod's foot.
    const sillY = SILL_DOWN - 0.02;
    const sill = builder.body({
      name: 'sill', at: [0, sillY, CURTAIN_Z], mass: SILL_MASS, color: STEEL, friction: 0.6,
      parts: [
        box({ size: [1.98, 0.04, 0.05], at: [0.06, 0, 0] }),
        box({ size: [0.05, 0.025, CURTAIN_Z - WHEEL_Z + 0.03], at: [ROD_X, -0.005, (WHEEL_Z - CURTAIN_Z) / 2], color: IRON }),
      ],
    });
    const sillSlide = builder.slide(frame, sill, {
      at: [0, sillY, CURTAIN_Z], axis: [0, 1, 0], limits: [0, SILL_TRAVEL], friction: 1,
      notches: { at: [SILL_TRAVEL], hold: SILL_HOLD }, stiffness: 30000, damping: 800,
    });

    // --- The trip rod: from the sill's bracket up to the right worm's outer bearing, where its head stands under the
    // journal while the sill is pressed down, and rises into the journal's place while it is not.
    const rodBottom = SILL_DOWN - 0.005, rodTop = WORM_Y - 0.014 - ROD_CLEAR;
    const rodMiddle = (rodBottom + rodTop) / 2;
    const rod = builder.body({
      name: 'trip rod', at: [ROD_X, rodMiddle, WHEEL_Z], mass: 0.6, color: STEEL, friction: 0,
      parts: [
        part.cylinder(0.008, rodTop - rodBottom - 0.02),
        box({ size: [0.024, 0.02, 0.024], at: [0, (rodTop - rodBottom) / 2 - 0.01, 0], color: BRASS }),
      ],
    });
    const rodSlide = builder.slide(frame, rod, { at: [ROD_X, rodMiddle, WHEEL_Z], axis: [0, 1, 0], limits: [0, ROD_TRAVEL], stiffness: 2000, damping: 60, maxForce: 12 });
    builder.couple(sillSlide, rodSlide, ROD_RISE);

    // --- The curtain, with a lug for each chain on its top edge.
    const curtain = builder.body({
      name: 'curtain', at: [0, CURTAIN_Y, CURTAIN_Z], mass: CURTAIN_MASS, color: CURTAIN_PAINT, friction: 0, linearDamping: 2, angularDamping: 4,
      parts: [
        part.box(CURTAIN),
        box({ size: [0.04, 0.03, 0.012], at: [LEFT_EYE, CURTAIN[1] / 2 + 0.01, 0], color: DARK }),
        box({ size: [0.04, 0.03, 0.012], at: [rightEye, CURTAIN[1] / 2 + 0.01, 0], color: DARK }),
      ],
    });
    builder.goal(builder.outline(curtain, { at: [0, CURTAIN_Y + OUTLINE_RISE, CURTAIN_Z], vertical: 0.02, angle: 1.5 }));

    // --- The two winches: a worm wheel, and in front of it on the same shaft a drum, its chain falling from its left
    // side to a lug.
    const winch = ({ name, wheelX, drumRadius, eyeX }: { name: string; wheelX: number; drumRadius: number; eyeX: number }) => {
      const body = builder.body({
        name, at: [wheelX, SHAFT_Y, WHEEL_Z], mass: 0.6, color: STEEL,
        parts: [
          part.gear(WHEEL_RADIUS, 0.03, WHEEL_TEETH, { rot: [90, 0, 0], visualOnly: true }),
          rodZ({ radius: 0.03, length: 0.05 }),
          rodZ({ radius: 0.016, length: CURTAIN_Z - WHEEL_Z + 0.18, at: [0, 0, (CURTAIN_Z - WHEEL_Z) / 2 - 0.02], visualOnly: true, color: IRON }),
          rodZ({ radius: drumRadius, length: 0.08, at: [0, 0, CURTAIN_Z - WHEEL_Z], color: OAK }),
          ...[-1, 1].map((side) => rodZ({ radius: drumRadius + 0.02, length: 0.008, at: [0, 0, CURTAIN_Z - WHEEL_Z + side * 0.045], visualOnly: true, color: IRON })),
        ],
      });
      const shaft = builder.hinge(frame, body, {
        name: `${name} shaft`, at: [wheelX, SHAFT_Y, WHEEL_Z], axis: [0, 0, 1], friction: 0.05, stiffness: 3000, damping: 300, maxForce: 120,
        limits: [-LIFT / drumRadius, 0],
      });
      const from: Vec3 = [wheelX - drumRadius, SHAFT_Y, CURTAIN_Z], to: Vec3 = [eyeX, EYE_Y, CURTAIN_Z];
      builder.cable({ name: `${name} chain`, points: [[builder.room, from], [curtain, to]], length: from[1] - to[1] + 0.003, drum: { joint: shaft, radius: -drumRadius } });
    };
    winch({ name: 'left drum', wheelX: LEFT_X, drumRadius: LEFT_DRUM, eyeX: LEFT_EYE });
    winch({ name: 'right drum', wheelX: RIGHT_X, drumRadius: variant.drum, eyeX: rightEye });

    // --- The crank, a hand wheel at the left end of the line shaft; the left worm is cut on the shaft, which ends in
    // the dog at the right bearings.
    const shaftLength = DOG_X - CRANK_X;
    const crank = builder.body({
      name: 'crank', at: [CRANK_X, WORM_Y, WHEEL_Z], mass: 5, role: 'worked',
      parts: [
        rodX({ radius: 0.1, length: 0.025, color: IRON }),
        // Solid only to 1.5 cm short of the dog, so a worm set into the bearings never touches it.
        rodX({ radius: 0.014, length: shaftLength - 0.015, at: [(shaftLength - 0.015) / 2, 0, 0], color: STEEL }),
        rodX({ radius: 0.014, length: 0.015, at: [shaftLength - 0.0075, 0, 0], color: STEEL, visualOnly: true }),
        part.worm(WORM_RADIUS, WORM_THREAD, LEFT_THREADS, { pitch: THREAD_PITCH, at: [LEFT_X - CRANK_X, 0, 0], rot: [0, 0, 90], color: STEEL }),
        ...[-1, 1].map((side) => box({ size: [0.024, 0.012, 0.022], at: [shaftLength - 0.014, 0, side * 0.012], color: DARK, visualOnly: true })),
      ],
    });
    const crankJoint = builder.hinge(frame, crank, {
      at: [CRANK_X, WORM_Y, WHEEL_Z], axis: [1, 0, 0],
      stops: Array.from({ length: CLICKS + 1 }, (_, click) => click * CLICK), start: 0,
      stiffness: 1500, damping: 300, maxForce: 60,
      handle: { name: 'crank', at: [-0.014, 0, 0], normal: [-1, 0, 0] },
    });

    // --- The worms: the one in the right bearings (three threads, like the left one), and the spares on the rack.
    const wormParts = ({ threads }: { threads: number }): PartDef[] => [
      part.worm(WORM_RADIUS, WORM_THREAD, threads, { pitch: THREAD_PITCH }),
      part.cylinder(0.014, WORM_SHAFT, { color: STEEL }),
      ...[-1, 1].map((side) => box({ size: [0.012, 0.022, 0.024], at: [side * 0.012, WORM_SHAFT / 2 - 0.012, 0], color: DARK, visualOnly: true })),
    ];
    const wormRot: Vec3 = [0, 0, 90];
    const rack = builder.body({
      name: 'rack', at: [BENCH_X, 0, BENCH_Z], fixed: true, color: TIMBER,
      parts: [
        box({ size: [0.45, 0.05, 0.95], at: [0, BENCH_TOP - 0.025, 0], color: OAK }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => box({ size: [0.05, BENCH_TOP - 0.05, 0.05], at: [sideX * 0.18, (BENCH_TOP - 0.05) / 2, sideZ * 0.42] }))),
        ...RACK_Z.flatMap((along) => [-1, 1].map((sideX) => box({ size: [0.02, 0.05, 0.07], at: [sideX * 0.11, BENCH_TOP + 0.025, along], color: IRON }))),
      ],
    });
    // The worms are strict (`seatsOnly: 'strict'`), not even set down on the floor, where other seat-only pieces may go:
    // round and frictionless, one laid loose on the floor rolls to and fro and does not come to rest
    // (tests/floor-rest.test.ts). Each has its cradle in the rack to go back to.
    const wormBody = ({ threads, at }: { threads: number; at: Vec3 }): BodyRef =>
      builder.body({ name: `worm ${threads}`, at, rot: wormRot, mass: WORM_MASS, color: STEEL, friction: 0, carry: true, seatsOnly: 'strict', parts: wormParts({ threads }) });
    const found = wormBody({ threads: 3, at: SEAT_AT });
    const spares = [1, 2, 4].map((threads, cradle) => wormBody({ threads, at: rackAt({ along: RACK_Z[cradle] }) }));
    const worms = [found, ...spares];
    builder.seat({ name: 'bearings', body: frame, at: SEAT_AT, rot: wormRot, attach: 'hinge', axis: [1, 0, 0], accepts: worms, holding: found });
    RACK_Z.forEach((along, cradle) => builder.seat({ name: `rack ${cradle + 1}`, body: rack, at: rackAt({ along }), rot: wormRot, attach: 'weld', accepts: worms, holding: spares[cradle] }));
    // The dog: the line shaft turns whichever worm lies in the right bearings.
    builder.couple(crankJoint, { id: 'seat:bearings', body: found.id }, 1);
  },
});
