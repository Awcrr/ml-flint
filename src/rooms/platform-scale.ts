//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Platform scale: a workshop's platform scale, an iron platform at the foot of a column with the scale's beam in a
// glazed case on top, and four canvas sacks of grain on the floor. Float the beam at the middle of its slot.
//
// The scale. The platform is an iron deck a metre square, its top 22 cm up, on a guide that keeps it level and lets it
// rise and fall 1.5 cm either way; a steelyard rod hangs it from a lug behind its back edge up the column to the beam's
// short arm, so what stands on it weighs on the beam wherever on the deck it stands. The beam sits on a knife edge
// 1.45 m up, in the case: the rod's loop 6 cm out on the short arm, beyond it a brass balance ball that tares the empty
// platform, and along the long arm a check spring from the case floor, a tick every 7 kg of load, a brass poise of 9 kg
// locked in the red notch, and at 95 cm the tip, which swings in a slot between an iron stop above and one below, ±2.9
// degrees (±4.7 cm), past a cream plate with a red band at its middle. The spring stiffens the beam, so that it floats
// clear of its stops within 3 kg of the load the poise balances, a degree for each kilogram, and rests on a stop beyond.
// The goal wants it within 1.4 degrees of level, the tip in the red band (1.5 kg either way), for a second. The sacks,
// of 7, 14, 21 and 42 kg, each as big as its grain, are carried; nothing is clicked.
//
// The crux: the robot is the one weight in the room a player knows, 60 kg, and what it carries counts. The four sacks
// together weigh 84 kg, 11 short of the lightest load the poise balances, so no pile of sacks floats the beam on any
// variant; the robot and the right two sacks do, one carried and one set on the deck, or both set down. The trap is
// piling on: every sack and the robot (144 kg) drive the beam hard onto its upper stop, and the robot alone (60 kg)
// leaves it on its lower stop. A player weighs their way there: whatever they stand there with, the beam goes up, down
// or floats, and the sacks' sizes say which is heavier.
//
// Variants: the poise's notch, and so the load it balances and the two sacks that make it up with the robot.
//   v0  poise 63 cm out, 95 kg: the robot, the 14 and the 21
//   v1  poise 73 cm out, 109 kg: the robot, the 7 and the 42
//   v2  poise 77 cm out, 116 kg: the robot, the 14 and the 42
// The sacks are a 7 kg unit and its double, triple and sextuple, so every load on the deck with the robot is 60 kg and
// a whole number of 7s, from 60 to 144, and each variant's load is made by one set of sacks only: every other set, with
// the robot or without, lands 7 kg or more from it, on a stop by 4 kg or more. So no variant's answer opens another:
// played on the others it lands 7, 14 or 21 kg off, on a stop. A player tells them apart by where the poise sits
// (further out, heavier) or by trying: whatever they stand there with, the beam rises past the slot, stays down, or
// floats. The scale, the sacks, the goal and the notes are the same in all three.
//
// Design choices, and why. Sacks of uneven weights cannot be kept apart: with sacks of 10, 18, 27 and 40 kg and loads
// of 78, 87 and 100, 10, 27 and 40 without the robot make 77 against 78, the robot with 10 and 18 makes 88 against 87,
// and with 10 and 27 makes 97 against 100. No four sacks under 50 kg keep three one-sack answers more than 5 kg from
// every other load. Each answer
// is the robot and two sacks. The platform hangs from a guide and
// a rod, not a lever under it, which reads the same; the beam is behind glass.
//
// Built so. The rod is a rope joint, not a cable. Hung by the engine's cable from a beam on a lever, the platform does
// not weigh what it holds: in a bare rig, a beam balanced at 68 kg on its rod and floating within 3 kg settled at
// +1.8 degrees with 60 kg on the platform, -1.1 (inside such a goal) with 62 and +2.5 with 66, where the sums put all
// three on the lower stop; and here the robot alone would settle inside the goal. On a rope joint every load settles
// where the sums put it, within 0.05 degrees. The rope meets the short arm at the knife edge's height, so the load does
// not change how stiff the beam is; the poise and the ball sit on the bar's line, so neither does gravity; and the
// spring is at its rest length with the beam level. The guide lets the deck travel further than the beam's stops do
// (3 mm up or down), so the stops always end the beam's swing and the rod stays taut. The beam is damped to come into
// the band within a second of the right load and rest there with one small overshoot (0.1 degrees); a load 7 kg either
// side carries it through the band in a third of a second. The case keeps the robot off the beam (a push on the poise
// from the side would tip it), and the glass keeps the sacks off it and out of the case, where one on the case floor
// would prop the long arm; the bar and the poise are too narrow for anything to stand on. The deck's underside is 10 cm
// above the floor, lower than the smallest sack, so nothing goes under it; its base is only drawn. The robot weighs all
// or nothing: it stands on the deck, or on a sack on the deck, or not.
//
// Known, and left: other ways in that still take the robot's weight. A sack resting partly on the deck and partly on
// something beside it weighs on the deck in part, and can make up a load with the robot. And the robot stepping on and
// off the deck's edge over and over, in a strict rhythm, holds the beam in the band on the average of the two loads: in
// v0, with the 7, 14 and 21 on the deck (42 kg off it, 102 on), a rhythm off the deck for 0.05 to 0.1 s each time,
// kept to the frame, opens it.

import { defineRoom, level, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const SIZE: Vec3 = [6, 3, 5];
const G = 9.81;

// The beam.
/** Its knife edge: where it pivots, and the plane it swings in, just in front of the back wall. */
const PIVOT_X = -0.82, PIVOT_Y = 1.45, BEAM_Z = -2.25;
/** How far from the knife edge the steelyard rod hangs from the short arm, down to the platform. */
const SHORT = 0.06;
const ROD_X = PIVOT_X - SHORT;
/** The bar, from its short end to its tip (out from the knife edge), its mass, and how thick and deep it is. */
const BAR_FROM = -0.21, BAR_TO = 0.95, BAR_KG = 4, BAR_H = 0.03, BAR_D = 0.025;
/** The poise, locked in its notch, and the balance ball on the short arm, which tares the empty platform. */
const POISE_KG = 9, POISE: Vec3 = [0.06, 0.07, 0.05], BALL_X = -0.16;
/** How far the beam swings either way to its stops in the slot, and how near level the goal wants it (radians). */
const SWING = 0.05, BAND = 0.025;
/** Within FLOAT kg of the poise's load the beam floats clear of its stops, and the check spring's stiffness gives it. */
const FLOAT = 3;
/** The check spring: how far out along the long arm it holds the bar (inside the ticks), and its stiffness. */
const SPRING_X = 0.3;
const SPRING_K = (FLOAT * G * SHORT) / SWING / (SPRING_X * SPRING_X);
/** Where the tip stands, in the slot. */
const TIP = BAR_TO - 0.015;

// The platform and its column.
/** Its deck: how wide, how high its top stands, how thick, and what it weighs. */
const DECK = 1.0, DECK_TOP = 0.22, DECK_THICK = 0.12, PLATFORM_KG = 12;
/** Its back edge stands just in front of the column, and the rod hangs from a lug behind it. */
const COLUMN = 0.14;
const DECK_Z = BEAM_Z + COLUMN / 2 + 0.02 + DECK / 2;
/** How far it can move on its guide either way: further than the beam's stops let it. */
const GUIDE = 0.015;
/** The beam case on top of the column: its floor, its top, its ends (out from the knife edge) and its depth. */
const CASE_FLOOR = 1.2, CASE_TOP = 1.78, CASE_FROM = -0.3, CASE_TO = 1.06, CASE_D = 0.24;

const IRON = '#4a4d55', DARK = '#33363c', BRASS = '#c99a45', RED = '#c8463a', CREAM = '#efe8d8', WOOD = '#8a6440';
const CANVAS = '#cdb68c', TWINE = '#8a7350';

/** A sack of grain: its name, its mass, where it lies and how it is turned (degrees). */
interface Sack { name: string; kg: number; at: [number, number]; turn: number }
const SACKS: Sack[] = [
  { name: 'small sack', kg: 7, at: [0.75, -1.3], turn: 20 },
  { name: 'medium sack', kg: 14, at: [1.4, -1.85], turn: -10 },
  { name: 'large sack', kg: 21, at: [2.15, -1.45], turn: 35 },
  { name: 'heavy sack', kg: 42, at: [1.5, -0.65], turn: 80 },
];
/** A sack's size, lying flat: grain at 750 kg a cubic metre, about 1 long to 0.42 high and 0.68 wide. */
const sackSize = ({ kg }: { kg: number }): Vec3 => {
  const long = trig.cbrt(kg / 750 / (0.42 * 0.68));
  return [long, 0.42 * long, 0.68 * long];
};

/** A variant: the load the poise balances on the platform (kg), and the two sacks that make it up with the robot. */
interface Variant { load: number; sacks: [string, string] }
const VARIANTS: Variant[] = [
  { load: 95, sacks: ['medium sack', 'large sack'] },
  { load: 109, sacks: ['small sack', 'heavy sack'] },
  { load: 116, sacks: ['medium sack', 'heavy sack'] },
];
/** Where the poise sits on the long arm for a load: it balances the load on the rod, the balance ball the platform. */
const notch = ({ load }: { load: number }) => (load * SHORT) / POISE_KG;

export default defineRoom<Variant>({
  id: 'platform-scale',
  number: 237,
  title: 'Platform scale',
  group: 'Levers and weights',
  abilities: ['embodiment', 'experimentation', 'quantitative-reasoning'],
  goal: "Float the scale's beam at the middle of its slot.",
  notes: 'Your robot is solid here and weighs 60 kg, and what it carries counts. The platform hangs from the beam\'s short arm by the rod; the poise is locked in its notch. The beam floats clear of its stops only over a narrow band of loads.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [1.8, 1.9], look: [-0.2, 0.7, -1.4] },
  body: true,
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    { take: variant.sacks[0] }, { put: variant.sacks[0], at: [ROD_X - 0.25, DECK_TOP, DECK_Z - 0.2] },
    { take: variant.sacks[1] }, { walk: [ROD_X + 0.2, DECK_Z + 0.25] },
  ],
  build(r, variant) {
    // The column behind the platform, carrying the beam case, and a slim leg under the case's far end.
    r.body({
      name: 'column', at: [ROD_X, 0, BEAM_Z], fixed: true, color: IRON,
      parts: [
        part.box([COLUMN, CASE_FLOOR, COLUMN], { at: [0, CASE_FLOOR / 2, 0] }),
        part.box([COLUMN + 0.08, 0.05, COLUMN + 0.06], { at: [0, 0.025, -0.03] }),
        part.box([COLUMN + 0.04, 0.04, COLUMN + 0.04], { at: [0, CASE_FLOOR - 0.02, 0], visualOnly: true }),
        // The slot the platform's lug goes into.
        part.box([0.07, 0.07, 0.005], { at: [0, DECK_TOP - 0.03, COLUMN / 2 + 0.001], color: DARK, visualOnly: true, unlined: true }),
      ],
    });
    r.body({
      name: 'leg', at: [PIVOT_X + CASE_TO - 0.05, 0, BEAM_Z - 0.06], fixed: true, color: IRON,
      parts: [part.box([0.05, CASE_FLOOR, 0.05], { at: [0, CASE_FLOOR / 2, 0] }), part.box([0.12, 0.03, 0.12], { at: [0, 0.015, 0] })],
    });

    // The beam case: a floor, a top, a back and two ends of wood, glazed in front; behind the beam a cream panel, the
    // knife edge's stand, and at the tip the slot: a plate with a red band at its middle, and an iron stop above and below.
    const caseMiddle = (CASE_FROM + CASE_TO) / 2, caseWidth = CASE_TO - CASE_FROM, caseHeight = CASE_TOP - CASE_FLOOR - 0.06;
    const caseCentreY = (CASE_FLOOR + CASE_TOP) / 2;
    const stopOffset = SWING * TIP + BAR_H / 2;
    const beamCase = r.body({
      name: 'beam case', at: [PIVOT_X, 0, BEAM_Z], fixed: true, color: WOOD,
      parts: [
        part.box([caseWidth, 0.03, CASE_D], { at: [caseMiddle, CASE_FLOOR + 0.015, 0] }),
        part.box([caseWidth + 0.03, 0.03, CASE_D + 0.02], { at: [caseMiddle, CASE_TOP - 0.015, 0] }),
        part.box([caseWidth, caseHeight, 0.02], { at: [caseMiddle, caseCentreY, -CASE_D / 2 + 0.01] }),
        ...[CASE_FROM + 0.015, CASE_TO - 0.015].map((end) => part.box([0.03, caseHeight, CASE_D], { at: [end, caseCentreY, 0] })),
        part.box([caseWidth - 0.06, caseHeight, 0.006], { at: [caseMiddle, caseCentreY, CASE_D / 2 - 0.004], clear: true }),
        part.box([caseWidth - 0.06, caseHeight - 0.02, 0.004], { at: [caseMiddle, caseCentreY, -CASE_D / 2 + 0.022], color: CREAM, visualOnly: true, unlined: true }),
        part.box([0.04, PIVOT_Y - CASE_FLOOR - 0.04, 0.04], { at: [0, (PIVOT_Y + CASE_FLOOR) / 2 - 0.005, -0.045], color: IRON, visualOnly: true }),
        part.wedge([0.04, 0.03, 0.05], { at: [0, PIVOT_Y - 0.03, -0.02], rot: [0, 0, 90], color: IRON, visualOnly: true }),
        part.box([0.09, 2 * (stopOffset + 0.02), 0.004], { at: [TIP, PIVOT_Y, -0.06], color: CREAM, visualOnly: true }),
        part.box([0.09, 2 * BAND * TIP, 0.004], { at: [TIP, PIVOT_Y, -0.057], color: RED, visualOnly: true, unlined: true }),
        ...[-1, 1].map((side) => part.box([0.07, 0.012, 0.07], { at: [TIP, PIVOT_Y + side * (stopOffset + 0.006), -0.025], color: IRON, visualOnly: true })),
        // The check spring's bracket on the case floor.
        part.box([0.05, 0.02, 0.05], { at: [SPRING_X, CASE_FLOOR + 0.04, 0], color: IRON, visualOnly: true }),
      ],
    });

    // The beam: a bar on the knife edge, ticked along its long arm, with the red notch the poise is locked in, and the
    // loop the rod hangs from on its short arm.
    const ticks: PartDef[] = Array.from({ length: 10 }, (_, index) => notch({ load: 60 + 7 * index })).map((along) =>
      part.box([0.003, BAR_H * 0.6, 0.002], { at: [along, 0, BAR_D / 2 + 0.001], color: DARK, visualOnly: true, unlined: true }));
    const poiseAt = notch({ load: variant.load });
    const beam = r.body({
      name: 'beam', at: [PIVOT_X, PIVOT_Y, BEAM_Z], mass: BAR_KG, color: IRON, angularDamping: 6,
      parts: [
        part.box([BAR_TO - BAR_FROM, BAR_H, BAR_D], { at: [(BAR_FROM + BAR_TO) / 2, 0, 0] }),
        ...ticks,
        part.box([0.01, BAR_H + 0.004, BAR_D + 0.004], { at: [poiseAt - POISE[0] / 2 - 0.008, 0, 0], color: RED, visualOnly: true }),
        part.box([0.03, 0.006, 0.006], { at: [BAR_TO + 0.012, 0, 0], color: RED, visualOnly: true }),
        part.box([0.03, 0.04, BAR_D + 0.01], { at: [-SHORT, -0.005, 0], color: DARK, visualOnly: true }),
      ],
    });
    r.hinge(beamCase, beam, { at: [PIVOT_X, PIVOT_Y, BEAM_Z], axis: [0, 0, 1], limits: [-SWING, SWING], friction: 2 });
    const poise = r.body({
      name: 'poise', at: [PIVOT_X + poiseAt, PIVOT_Y, BEAM_Z], mass: POISE_KG, color: BRASS,
      parts: [part.box(POISE), part.cylinder(0.008, 0.02, { at: [0, POISE[1] / 2 + 0.01, 0], color: DARK, visualOnly: true })],
    });
    r.weld(beam, poise);
    // The balance ball, its mass whatever balances the empty platform on the rod against the bar's long arm.
    const tare = BAR_KG * (BAR_FROM + BAR_TO) / 2 - PLATFORM_KG * SHORT;
    if (tare <= 0) throw new Error('the balance ball would have to go on the long arm');
    const ballKg = tare / -BALL_X;
    const ball = r.body({
      name: 'balance ball', at: [PIVOT_X + BALL_X, PIVOT_Y, BEAM_Z], mass: ballKg, color: BRASS,
      parts: [part.ball(trig.cbrt((3 * ballKg) / (4 * Math.PI * 8500)))],
    });
    r.weld(beam, ball);
    r.spring(beamCase, beam, { anchorA: [PIVOT_X + SPRING_X, CASE_FLOOR + 0.05, BEAM_Z], anchorB: [PIVOT_X + SPRING_X, PIVOT_Y - BAR_H / 2, BEAM_Z], stiffness: SPRING_K });

    // The platform: an iron deck with a raised rim, on a guide that keeps it level, hung from the short arm by the
    // steelyard rod from a lug behind its back edge; a dark base under it.
    const rim = ({ size, at }: { size: Vec3; at: Vec3 }) => part.box(size, { at, color: DARK, visualOnly: true });
    const topFace = DECK_THICK / 2, lugFrom = -DECK / 2, lugTo = BEAM_Z - DECK_Z - 0.03;
    const platform = r.body({
      name: 'platform', at: [ROD_X, DECK_TOP - topFace, DECK_Z], mass: PLATFORM_KG, color: IRON,
      parts: [
        part.box([DECK, DECK_THICK, DECK]),
        ...[-1, 1].map((side) => rim({ size: [DECK, 0.006, 0.04], at: [0, topFace + 0.003, side * (DECK / 2 - 0.02)] })),
        ...[-1, 1].map((side) => rim({ size: [0.04, 0.006, DECK - 0.08], at: [side * (DECK / 2 - 0.02), topFace + 0.003, 0] })),
        ...[-0.25, 0, 0.25].map((across) => rim({ size: [0.012, 0.004, DECK - 0.1], at: [across, topFace + 0.002, 0] })),
        part.box([0.06, 0.04, lugFrom - lugTo], { at: [0, topFace - 0.03, (lugFrom + lugTo) / 2], color: DARK, visualOnly: true }),
      ],
    });
    r.slide(r.room, platform, { at: [ROD_X, DECK_TOP - topFace, DECK_Z], axis: [0, 1, 0], limits: [-GUIDE, GUIDE], friction: 1 });
    r.rope(beam, platform, { anchorA: [ROD_X, PIVOT_Y, BEAM_Z], anchorB: [ROD_X, DECK_TOP - 0.03, BEAM_Z] });
    r.body({
      name: 'platform base', at: [ROD_X, 0, DECK_Z], fixed: true, color: DARK,
      parts: [part.box([DECK - 0.1, DECK_TOP - DECK_THICK - 0.03, DECK - 0.1], { at: [0, (DECK_TOP - DECK_THICK - 0.03) / 2, 0], visualOnly: true })],
    });

    // The sacks, lying on the floor, each as big as its grain: tied at both ends.
    for (const sack of SACKS) {
      const [long, high, wide] = sackSize({ kg: sack.kg });
      r.body({
        name: sack.name, at: [sack.at[0], high / 2, sack.at[1]], rot: [0, sack.turn, 0], mass: sack.kg, carry: true, color: CANVAS,
        parts: [
          part.box([long, high, wide]),
          ...[-1, 1].map((end) => part.cylinder(high * 0.18, 0.05, { at: [end * (long / 2 + 0.02), high * 0.1, 0], rot: [0, 0, 90], color: TWINE, visualOnly: true })),
          ...[-1, 1].map((end) => part.box([0.01, high * 1.02, wide * 1.02], { at: [end * (long / 2 - 0.05), 0, 0], color: TWINE, visualOnly: true, unlined: true })),
        ],
      });
    }

    r.goal(level(beam, (BAND * 180) / Math.PI));
  },
});
