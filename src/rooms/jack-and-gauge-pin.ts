//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Jack and gauge pin: a hydraulic jack in an engine house, an iron casting on its ram, and on the jack's line a relief
// valve tied shut and a gauge piston held down by a shear pin. Raise the casting into its outline with the pin whole.
//
// The jack's ram (a 10 cm bore, 12 cm of travel, 20 kg) stands in a glass barrel in the middle of the room, an iron
// casting welded on its saddle; the casting's outline hangs at the top of the ram's stroke. To the right is the pump: a
// plunger 3 cm across in a glass barrel, worked down and up by a lever (each down and up is a stroke; the lever drives
// the plunger with at most 700 N), drawing oil from a glass reservoir through one check valve and driving it into the
// ram through another, 9 mm of lift a stroke. A release screw on the pump's base, turned out as found, lets the ram's
// oil back to the reservoir. To the left, on a manifold on an iron pedestal, two glass cylinders stand on the ram's
// line, piped up the pedestal's front from the ram's foot. The left one is the relief valve: a brass piston 16 mm
// across whose stem rises through a bonnet (two posts and a top plate) to a knob over the plate, a brass spring plate
// on the stem inside the bonnet. Lifted 3 mm, it starts to let oil back to the reservoir along a pipe down the
// pedestal's back and across the floor behind the pump, which rises beside the reservoir through a glass check valve,
// its ball lifting while oil passes. Under the bonnet's top plate is a seat that takes a coil hanging down onto the
// spring plate, pressing the relief shut; as found it is empty, and a latch, a lever pinned on the bonnet's top, lies
// across the knob, tying the relief shut. The right one is the gauge: a brass piston 2 cm across, 1 kg, its stem up
// through a guide to a red cap, held down by a steel pin through the guide and the stem, the pin's thickness the
// variant's. If the pin shears, the piston jumps up its guide, opens a dump to the reservoir past 3.5 cm, and the ram
// and casting come down to the bottom; the reset mends the pin. On a bench to the left stand three coils, 30 cm long,
// each squeezed to 22 cm in the bonnet: thin wire on a wide coil (191 N/m), middling (506), and thick wire on a narrow
// one (1134). In the bonnet, with the relief's own weight, they hold it shut until the oil stands at 125, 250 and 500
// kPa.
//
// The crux is Pascal's: the oil's pressure is the same in the ram, the relief and the gauge, each feeling it times its
// own area, and a relief valve caps it at its spring's push over its area. While the casting rises the oil stands only
// at what the casting needs, and the pin is safe; the stroke that drives the ram against its stop puts the pump's whole
// push into the oil, and that is the stroke that tests the pin. Sprung right, the relief gives first: lift the latch,
// fit the coil that holds the casting's pressure but gives below the pin's, shut the release, and pump fourteen
// strokes.
//
// The box is that the jack lifts, that the pin breaks only if it is overdone, and that the relief is a leak, best left
// tied shut. The trap is pumping with the latch down: the casting rides up sweetly for thirteen strokes, and on the
// fourteenth, when the ram meets its stop halfway down the stroke, the oil goes to 990 kPa, the pin shears, the red cap
// jumps 3 to 4 cm, the pin drops to the floor and the casting sinks to the bottom. The distractors: a coil too soft for
// the casting, whose relief lifts a centimetre or two at every stroke and lets the oil round while the ram never stirs
// (as a release left open would, but the relief's knob is seen to jump, and the ball in the return's glass beside the
// reservoir lifts at every stroke); a coil too stiff for the pin, which lifts the casting all the way and gives too
// late, so the pin shears at the top as with the latch down; the release screw, open as found, which must be shut to
// pump and is how a try is let down; and gentle pumping, which cannot help, since the outline is at the stop. The ram
// rises 9.0 mm a stroke from the bottom whatever the load, the thirteenth leaves it at 117 mm, 4.5 mm short of the top
// (the outline takes the casting within 3 mm), and the fourteenth meets the stop with half its stroke still to go, in
// every variant. Lifting the latch before a coil is in, or taking the coil out, lets the ram down through the relief.
//
// Variants: the casting and the pin, and so which coil.
//   v0  a small casting (50 kg; with the ram, 87 kPa) and a thin pin (6 mm across, 52 N): the thin coil (125 kPa)
//   v1  a middling casting (120 kg; 175 kPa) and a middling pin (9 mm, 112 N): the middling coil (250 kPa)
//   v2  a big casting (260 kg; 350 kPa) and a thick pin (13 mm, 224 N): the thick coil (500 kPa)
// Each solution: the latch up, the variant's coil in the bonnet, the release shut, fourteen strokes, the last a single
// click down. The casting is the same iron pump body in each, its size the cube root of its mass (26, 35 and 45 cm
// long). The pin holds the gauge's piston, which the oil presses on its 2 cm bore, up to the pin's strength and the
// piston's own 9.8 N. A pin survives pumping to the top and three strokes more from 36 N with the thin coil,
// 80 N with the middling and 165 N with the thick, and from 307 N with the latch down; on the fourteenth stroke the
// middling coil shears a pin of up to 75 N, the thick one 158 N and the latch down 305 N. So each variant's pin is 1.36
// to 1.45 times what its own coil needs, and the next coil stiffer (or the latch down, in v2) shears on the fourteenth
// stroke a pin 1.36 to 1.44 times as strong. Each coil lifts a casting, with the ram, of up to about 1.43 times its own
// variant's (80, 180 and 370 kg). No answer opens another: the thin coil cannot lift v1's or v2's casting; the middling
// coil shears v0's pin and cannot lift v2's casting; the thick coil shears v0's and v1's pins. A player tells them
// apart by looking, at the casting's size and the pin's thickness (and the coils' wire); or by trying, cheaply: with
// the latch up and a coil in, one stroke shows whether that coil lifts the casting (one too soft leaves the ram still,
// the knob jumping and the return's ball lifting beside the pump), the release or the reset undoes it, and the softest
// coil that lifts is the one, while the stiffer ones only shear the pin at the top. The goal, the notes, the three
// coils, the latch, the pump and where everything stands are the same in all three.
//
// How it is built:
// - The relief is a 1 kg piston on a slide of 3 cm with a seal's drag (friction 20), its valve on the line back to the
//   reservoir opening from 3 to 8 mm of lift, through a resistance of 400 (with none, a line that opens fully joins the
//   chamber to the reservoir). Light (0.2 kg) it would vent crisply at the top but not rest: pressed onto its slide's
//   stop by the middling coil (and, with more drag, by the thick) it would bounce a millimetre below it every few
//   steps, and under a coil too soft for the casting it would trade oil with the ram on its stop for ever. Heavy, it
//   overshoots at the top, and the return line's resistance of 400 keeps what an overshoot lets out small (through 100
//   it would let the ram 3 to 5 mm down out of the outline). So a stroke comes to rest within 3 s (letting the casting
//   down from near the top through the relief, the latch lifted with no coil or the coil taken out, takes up to 5 s,
//   the ram draining just faster than the rest threshold), and pumped to the top with its own coil
//   each variant opens on the fourteenth stroke. At the top the relief lifts 6 to 11 mm and the gauge slips 3 to 6 mm
//   and comes back.
// - The relief's return is a check line as well as the relief's tap, so the core draws a glass check valve on it, set
//   on a riser beside the reservoir in sight of the pump lever: its ball stays down while the casting rises, lifts half
//   to all the way at the stroke that meets the stop under the variant's own coil, and most of the way at every stroke
//   under a coil too soft. Drawn as a tap's barrel behind the pedestal, 2 m from the lever, the venting would show only
//   as the knob's jump of 7 mm, out of sight from the pump, and a stroke on a coil too soft would tell a player
//   nothing. The oil in the ram's line never stands below the reservoir's, so the check holds nothing back.
// - The coil seat is turned over under the bonnet's plate; its ray down finds the spring plate, since the stem through
//   the coil is drawn only.
// - The latch ties the relief through a coupling of ratio 0 that is clutched in while the latch stands down: it holds
//   the relief slide on its seat as a joint the hydraulics see. The latch's arm is drawn only, resting on the knob.
//   Tied by contact, the oil's push would drive a light relief through the latch for the steps before the solve learned
//   of it (4 mm and the latch lifted 4 degrees in the first step), and the relief would leak: v2's casting would never
//   rise with the latch down. A ratchet on the relief, the latch its pawl, would catch only after the relief had flown
//   17 to 30 mm.
// - The plunger's targets stand past its slide's limits, so each stroke ends on a stop: 9.0 mm of lift whatever the
//   load and however long one waits, where a plunger aimed at its stop falls short by its load over its stiffness, and
//   a slow one comes to rest up to 8 mm short. The bottom target is 2 cm past, so it pushes the oil home with its whole
//   force; the top only 3 mm, since pressed onto its top stop with its whole force the plunger would chatter there and
//   the check valves pump the chatter into the ram. It is slow (stiffness 40000, damping 16000, a stroke in about 1.2
//   s): quick (0.8 m/s), the relief would slam from shut to its limit and back every step at the top, the gauge take
//   the spikes, and the thin coil's pin shear.
// - Once the ram is on its stop the gauge is the only other give, so a pin weaker than what the relief holds lets the
//   gauge take the oil until it has slipped a centimetre. A pin needs 12 to 21% more than the relief's spring and
//   weight alone would let the oil reach, the relief passing the plunger's flow through its line.
// - The dump opens only past 3.5 cm, beyond the pin's centimetre of slip, through a resistance of 100; even v0's 87 kPa
//   holds the gauge's 1 kg piston up while the ram drains. After a shear the gauge stays up at 3.4 cm and vents
//   whatever is pumped, so the jack is dead until the reset.
// - The coils go only into the bonnet's seat and the bench's three, so none lies loose on anything.

import { defineRoom, intact, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// --- The jack: a ram in a glass barrel, the casting welded on its saddle.
const JACK_X = 0, JACK_Z = -1.3;
const RAM_BORE = 0.05; // the bore: 10 cm
const RAM_FOOT = 0.05; // the barrel's closed end
const RAM_FACE = RAM_FOOT + 0.03; // the piston's face, the ram down
const RAM_DISC = 0.03;
// The ram's travel: thirteen and a half strokes (9 mm each), so the fourteenth meets the stop halfway down.
const TRAVEL = 0.1215;
const RAM_MASS = 20;
const SADDLE_RADIUS = 0.09, SADDLE_THICK = 0.03;
const SADDLE_TOP = 0.42;

// --- The pump: a plunger 3 cm across worked down 10 cm a stroke by a lever, at most 700 N.
const PUMP_X = 0.95, PUMP_Z = -1.2;
const BASE_THICK = 0.1;
const PLUNGER_BORE = 0.015;
const PLUNGER_FOOT = BASE_THICK + 0.02;
const PLUNGER_FLUID = 0.16;
const PLUNGER_FACE = PLUNGER_FOOT + PLUNGER_FLUID;
const STROKE = 0.1;
// The plunger's targets stand past its slide's limits, so each stroke ends on a hard stop: 2 cm past the bottom, where
// it must push the oil home, and only 3 mm past the top, where pressed hard it would chatter on its stop and the check
// valves would pump the chatter into the ram.
const PAST_BOTTOM = 0.02, PAST_TOP = 0.003;
const PUMP_PUSH = 700;
const LEVER_ARM = 0.2;
const PIVOT_Y = 0.56;
const PIVOT_Z = PUMP_Z - LEVER_ARM;
const LEVER_SWING = STROKE / LEVER_ARM;
const LEVER_RISE = LEVER_SWING / 2;
const LEVER_LENGTH = 0.8;
const RESERVOIR_AT: Vec3 = [PUMP_X + 0.23, BASE_THICK, PUMP_Z - 0.15];
// The relief's return comes up a riser just right of the pump's base, beside the reservoir, and over into its top.
const RETURN_RISER_X = RESERVOIR_AT[0] + 0.16;
const RETURN_TOP = RESERVOIR_AT[1] + 0.38;
const RELEASE_X = PUMP_X - 0.2, RELEASE_Z = PUMP_Z + 0.12;
const SCREW_TRAVEL = 0.025;
const SCREW_SHUT = -1.5 * Math.PI;

// --- The relief valve and the gauge, on a manifold on a pedestal.
const STAND_X = -0.9, STAND_Z = -1.35;
const MANIFOLD_TOP = 0.92; // the manifold's top
const RELIEF_X = STAND_X - 0.15, GAUGE_X = STAND_X + 0.17;
const RELIEF_BORE = 0.008; // the relief's bore
const GAUGE_BORE = 0.01; // the gauge's bore
const BORE_FOOT = MANIFOLD_TOP + 0.005, PISTON_FACE = MANIFOLD_TOP + 0.035;
const SPRING_PLATE = MANIFOLD_TOP + 0.1; // the relief's spring plate, its underside
const SPRING_PLATE_THICK = 0.012, SPRING_PLATE_RADIUS = 0.058;
const COIL_GAP = 0.22; // from the spring plate's top to the bonnet's top plate
const TOP_PLATE_UNDER = SPRING_PLATE + SPRING_PLATE_THICK + COIL_GAP;
const TOP_PLATE_THICK = 0.022;
const KNOB_BOTTOM = TOP_PLATE_UNDER + TOP_PLATE_THICK + 0.008, KNOB_HEIGHT = 0.02;
const KNOB_TOP = KNOB_BOTTOM + KNOB_HEIGHT;
const BONNET_POST_X = 0.09;
const RELIEF_LIFT = 0.03;
const RELIEF_VALVE: [number, number] = [0.003, 0.008];
const GUIDE_Y = MANIFOLD_TOP + 0.16;
const GAUGE_MASS = 1;
const RELIEF_MASS = 1;
const LATCH_X = RELIEF_X - 0.085, LATCH_Y = KNOB_TOP + 0.011;

// --- The coils: 30 cm long free and squeezed 8 cm in the bonnet, the stiffer the thicker its wire and the narrower.
// Pressing on the relief's 16 mm bore, with the relief's own weight, they hold it shut to 125, 250 and 500 kPa.
const COIL_LENGTH = 0.3;
// Each coil's stiffness is what holds the relief shut, with the relief's own weight, to its pressure (kPa): 191, 506
// and 1134 N/m.
const coilStiffness = ({ kilopascals }: { kilopascals: number }) =>
  (kilopascals * 1000 * Math.PI * RELIEF_BORE * RELIEF_BORE - RELIEF_MASS * 9.81) / (COIL_LENGTH - COIL_GAP);
const COILS = [
  { name: 'thin coil', stiffness: coilStiffness({ kilopascals: 125 }), radius: 0.046, mass: 0.4 },
  { name: 'middling coil', stiffness: coilStiffness({ kilopascals: 250 }), radius: 0.041, mass: 0.6 },
  { name: 'thick coil', stiffness: coilStiffness({ kilopascals: 500 }), radius: 0.037, mass: 0.8 },
];
const RACK_Y = 0.6;
const rackPlace = ({ index }: { index: number }): Vec3 => [-2.05 + 0.2 * index, RACK_Y, -1.05];

// The variants: the casting (kg) and the gauge pin (its strength in N, and its radius), and so which coil answers.
interface Variant { casting: number; pin: number; pinRadius: number; coil: number }
const VARIANTS: Variant[] = [
  { casting: 50, pin: 52, pinRadius: 0.003, coil: 0 },
  { casting: 120, pin: 112, pinRadius: 0.0045, coil: 1 },
  { casting: 260, pin: 224, pinRadius: 0.0065, coil: 2 },
];

const IRON = '#4f5560';
const STEEL = '#9aa1a8';
const DARK = '#3a3f47';
const GLASS = '#dfe9ee';
const BRASS = '#c9a24b';
const RED = '#c8463a';

const SEAT_AT: Vec3 = [RELIEF_X, TOP_PLATE_UNDER, STAND_Z];
const STROKES = 14;

const strokes = ({ count }: { count: number }): SolutionStep[] =>
  Array.from({ length: count }, () => [{ click: 'pump lever', times: 1 }, { click: 'pump lever', times: -1 }] as SolutionStep[]).flat();

export default defineRoom<Variant>({
  id: 'jack-and-gauge-pin',
  number: 207,
  title: 'Jack and gauge pin',
  group: 'Hydraulics',
  abilities: ['combined-mechanisms', 'experimentation'],
  goal: 'Raise the casting into its outline with the gauge pin whole.',
  notes: 'Each stroke of the pump lever draws oil from the reservoir through a check valve and drives it into the ram through another; the ram holds between strokes. The release screw, turned out, lets the ram\'s oil back to the reservoir. The relief valve and the gauge stand on the ram\'s line, in one body of oil with it. The relief\'s piston lets oil back to the reservoir once the oil lifts it against what holds it down: the latch laid across its knob, or a coil in the seat under its bonnet\'s top, which presses the harder the stiffer it is. The gauge\'s piston is held down by the pin through its guide; pushed harder than the pin can take, the pin shears, and the piston jumps and opens a dump to the reservoir.',
  palette: 'twilight',
  size: [6, 3, 5],
  spawn: { at: [0.1, 0.75], look: [-0.35, 0.7, -1.3] },
  variants: VARIANTS,
  solution: (variant) => [
    { click: 'latch', times: 1 },
    { take: COILS[variant.coil].name },
    { put: COILS[variant.coil].name, at: SEAT_AT },
    { click: 'release screw', times: 1 },
    ...strokes({ count: STROKES - 1 }),
    { click: 'pump lever', times: 1 },
  ],
  build(r, variant) {
    // --- The jack: a glass barrel between a steel foot and a gland ring, held by three tie rods.
    const glassHeight = RAM_FACE + RAM_DISC + TRAVEL + 0.015 - RAM_FOOT;
    const glandY = RAM_FOOT + glassHeight;
    const ramBarrel = r.body({
      name: 'ram barrel', at: [JACK_X, 0, JACK_Z], fixed: true, color: STEEL,
      parts: [
        part.cylinder(0.13, RAM_FOOT, { at: [0, RAM_FOOT / 2, 0] }),
        part.cylinder(RAM_BORE + 0.012, glassHeight, { at: [0, RAM_FOOT + glassHeight / 2, 0], clear: true, color: GLASS, visualOnly: true }),
        part.cylinder(RAM_BORE + 0.03, 0.025, { at: [0, glandY + 0.0125, 0], visualOnly: true }),
        ...[0, 1, 2].map((rod) => {
          const angle = (rod * 2 * Math.PI) / 3 + Math.PI / 2;
          return part.cylinder(0.006, glassHeight, { at: [(RAM_BORE + 0.024) * trig.cos(angle), RAM_FOOT + glassHeight / 2, (RAM_BORE + 0.024) * trig.sin(angle)], color: DARK, visualOnly: true });
        }),
      ],
    });
    const rodBottom = RAM_FACE + RAM_DISC, saddleBottom = SADDLE_TOP - SADDLE_THICK;
    const ram = r.body({
      name: 'ram', at: [JACK_X, RAM_FACE, JACK_Z], mass: RAM_MASS, color: STEEL,
      parts: [
        part.cylinder(RAM_BORE - 0.002, RAM_DISC, { at: [0, RAM_DISC / 2, 0], color: DARK }),
        part.cylinder(0.035, saddleBottom - rodBottom, { at: [0, (rodBottom + saddleBottom) / 2 - RAM_FACE, 0] }),
        part.cylinder(SADDLE_RADIUS, SADDLE_THICK, { at: [0, SADDLE_TOP - SADDLE_THICK / 2 - RAM_FACE, 0], color: DARK }),
      ],
    });
    const ramSlide = r.slide(ramBarrel, ram, { at: [JACK_X, RAM_FACE, JACK_Z], axis: [0, 1, 0], limits: [0, TRAVEL], friction: 1 });
    const ramPort = r.piston(ramSlide, { radius: RAM_BORE, foot: [JACK_X, RAM_FOOT, JACK_Z] });

    // The casting: a pump body, a flanged barrel on a foot, its size the cube root of its mass. Its origin is its
    // underside, on the saddle.
    const castingScale = trig.cbrt(variant.casting / 50);
    const footWidth = 0.26 * castingScale, footHeight = 0.08 * castingScale, footDepth = 0.18 * castingScale, barrelRadius = 0.07 * castingScale, barrelLength = 0.22 * castingScale;
    const barrelHeight = footHeight + barrelRadius * 0.75;
    const casting = r.body({
      name: 'casting', at: [JACK_X, SADDLE_TOP, JACK_Z], mass: variant.casting, color: IRON,
      parts: [
        part.box([footWidth, footHeight, footDepth], { at: [0, footHeight / 2, 0] }),
        part.cylinder(barrelRadius, barrelLength, { at: [0, barrelHeight, 0], rot: [0, 0, 90] }),
        ...[-1, 1].map((side) => part.cylinder(barrelRadius * 1.25, 0.022 * castingScale, { at: [side * (barrelLength / 2 + 0.011 * castingScale), barrelHeight, 0], rot: [0, 0, 90], visualOnly: true })),
        part.cylinder(barrelRadius * 0.5, barrelRadius * 0.7, { at: [0, barrelHeight + barrelRadius * 0.9, 0], visualOnly: true }),
        part.cylinder(barrelRadius * 0.65, 0.016 * castingScale, { at: [0, barrelHeight + barrelRadius * 1.25 + 0.008 * castingScale, 0], visualOnly: true }),
      ],
    });
    r.weld(ram, casting);

    // --- The pump: a base, a glass barrel, the lever on a post behind it, and the glass reservoir.
    const pump = r.body({
      name: 'pump', at: [0, 0, 0], fixed: true, color: STEEL,
      parts: [
        part.box([0.62, BASE_THICK, 0.5], { at: [PUMP_X + 0.02, BASE_THICK / 2, PUMP_Z - 0.08] }),
        part.cylinder(PLUNGER_BORE + 0.03, 0.02, { at: [PUMP_X, BASE_THICK + 0.01, PUMP_Z], visualOnly: true }),
        part.cylinder(PLUNGER_BORE + 0.008, PLUNGER_FLUID + 0.04, { at: [PUMP_X, PLUNGER_FOOT + (PLUNGER_FLUID + 0.04) / 2, PUMP_Z], clear: true, color: GLASS, visualOnly: true }),
        part.cylinder(PLUNGER_BORE + 0.022, 0.025, { at: [PUMP_X, PLUNGER_FOOT + PLUNGER_FLUID + 0.04 + 0.0125, PUMP_Z], visualOnly: true }),
        part.box([0.05, PIVOT_Y - BASE_THICK + 0.04, 0.06], { at: [PUMP_X + 0.075, (BASE_THICK + PIVOT_Y + 0.04) / 2, PIVOT_Z], visualOnly: true }),
        part.cylinder(0.012, 0.11, { at: [PUMP_X + 0.04, PIVOT_Y, PIVOT_Z], rot: [0, 0, 90], color: DARK, visualOnly: true }),
      ],
    });
    const reservoir = r.reservoir({ name: 'reservoir', at: RESERVOIR_AT, radius: 0.07, height: 0.3 });
    const rodTop = PIVOT_Y + LEVER_ARM * trig.sin(LEVER_RISE) + PAST_TOP;
    const plunger = r.body({
      name: 'plunger', at: [PUMP_X, PLUNGER_FACE, PUMP_Z], mass: 1, color: STEEL,
      parts: [
        part.cylinder(PLUNGER_BORE - 0.001, 0.025, { at: [0, 0.0125, 0], color: DARK }),
        part.cylinder(0.008, rodTop - PLUNGER_FACE - 0.025, { at: [0, (rodTop - PLUNGER_FACE + 0.025) / 2, 0], visualOnly: true }),
        part.box([0.03, 0.03, 0.05], { at: [0, rodTop - PLUNGER_FACE, 0], color: DARK, visualOnly: true }),
      ],
    });
    const plungerSlide = r.slide(pump, plunger, {
      at: [PUMP_X, PLUNGER_FACE, PUMP_Z], axis: [0, -1, 0], stops: [0, PAST_TOP + STROKE + PAST_BOTTOM], limits: [PAST_TOP, PAST_TOP + STROKE],
      maxForce: PUMP_PUSH, stiffness: 40000, damping: 16000, handle: false,
    });
    const pumpPort = r.piston(plungerSlide, { radius: PLUNGER_BORE, foot: [PUMP_X, PLUNGER_FOOT, PUMP_Z] });
    const lever = r.body({
      name: 'lever', at: [PUMP_X, PIVOT_Y, PIVOT_Z], rot: [(-(LEVER_RISE + PAST_TOP / LEVER_ARM) * 180) / Math.PI, 0, 0], mass: 1.5, role: 'worked',
      parts: [
        part.cylinder(0.03, 0.05, { rot: [0, 0, 90], visualOnly: true }),
        part.box([0.035, 0.03, LEVER_ARM + 0.06], { at: [0, 0, (LEVER_ARM + 0.06) / 2], visualOnly: true }),
        part.box([0.035, 0.03, LEVER_LENGTH - LEVER_ARM - 0.06], { at: [0, 0, (LEVER_LENGTH + LEVER_ARM + 0.06) / 2] }),
        part.cylinder(0.02, 0.05, { at: [0, 0, LEVER_LENGTH], rot: [0, 0, 90] }),
      ],
    });
    const leverHinge = r.hinge(pump, lever, {
      at: [PUMP_X, PIVOT_Y, PIVOT_Z], axis: [1, 0, 0], limits: [-0.05, LEVER_SWING + (PAST_TOP + PAST_BOTTOM) / LEVER_ARM + 0.05], stiffness: 3000, damping: 300, maxForce: 500,
    });
    r.couple(plungerSlide, leverHinge, 1 / LEVER_ARM);
    r.handle(lever, plungerSlide, { name: 'pump lever', sign: 1, at: [0, 0.015, LEVER_LENGTH - 0.12], normal: [0, 1, 0], along: [0, 0, 1] });

    // The release screw: a knob on a carriage that screws down into the valve body as it turns.
    const releaseTop = BASE_THICK + 0.06;
    const carriage = r.body({
      name: 'release carriage', at: [RELEASE_X, releaseTop, RELEASE_Z], mass: 0.3, color: STEEL,
      parts: [part.cylinder(0.008, 0.05, { at: [0, 0.025, 0] })],
    });
    const screwIn = r.slide(pump, carriage, { at: [RELEASE_X, releaseTop, RELEASE_Z], axis: [0, 1, 0], limits: [-SCREW_TRAVEL - 0.003, 0.003], stiffness: 4000, damping: 300 });
    const knob = r.body({
      name: 'release screw', at: [RELEASE_X, releaseTop + SCREW_TRAVEL + 0.01, RELEASE_Z], mass: 0.2, role: 'worked',
      parts: [part.cylinder(0.04, 0.03, { at: [0, 0.015, 0] })],
    });
    const release = r.hinge(carriage, knob, {
      at: [RELEASE_X, releaseTop + SCREW_TRAVEL + 0.01, RELEASE_Z], axis: [0, 1, 0], stops: [0, SCREW_SHUT], stiffness: 60, damping: 8, maxForce: 30,
      handle: { name: 'release screw', at: [0, 0.03, 0], normal: [0, 1, 0] },
    });
    r.couple(release, screwIn, -SCREW_TRAVEL / SCREW_SHUT);

    // --- The stand: a pedestal and a manifold, the relief valve on its left and the gauge on its right.
    r.body({
      name: 'stand', at: [STAND_X, 0, STAND_Z], fixed: true, color: IRON,
      parts: [
        part.box([0.56, MANIFOLD_TOP - 0.04, 0.22], { at: [0, (MANIFOLD_TOP - 0.04) / 2, 0] }),
        part.box([0.64, 0.04, 0.27], { at: [0, MANIFOLD_TOP - 0.02, 0] }),
        part.box([0.62, 0.03, 0.26], { at: [0, 0.015, 0] }),
      ],
    });
    // The relief: a glass barrel, a bonnet of two posts and a top plate, and the coil seat under the plate.
    const bonnet = r.body({
      name: 'bonnet', at: [RELIEF_X, MANIFOLD_TOP, STAND_Z], fixed: true, color: STEEL,
      parts: [
        part.cylinder(0.022, 0.07, { at: [0, 0.035, 0], clear: true, color: GLASS, visualOnly: true }),
        part.cylinder(0.03, 0.014, { at: [0, 0.077, 0], visualOnly: true }),
        ...[-1, 1].map((side) => part.box([0.018, TOP_PLATE_UNDER - MANIFOLD_TOP, 0.022], { at: [side * BONNET_POST_X, (TOP_PLATE_UNDER - MANIFOLD_TOP) / 2, 0] })),
        part.box([2 * BONNET_POST_X + 0.04, TOP_PLATE_THICK, 0.06], { at: [0, TOP_PLATE_UNDER + TOP_PLATE_THICK / 2 - MANIFOLD_TOP, 0] }),
        // The lug the latch is pinned to.
        part.box([0.02, LATCH_Y + 0.012 - TOP_PLATE_UNDER - TOP_PLATE_THICK, 0.05], { at: [LATCH_X - RELIEF_X, (LATCH_Y + 0.012 + TOP_PLATE_UNDER + TOP_PLATE_THICK) / 2 - MANIFOLD_TOP, 0] }),
      ],
    });
    const relief = r.body({
      name: 'relief piston', at: [RELIEF_X, PISTON_FACE, STAND_Z], mass: RELIEF_MASS, color: BRASS,
      parts: [
        part.cylinder(RELIEF_BORE - 0.0003, 0.012, { at: [0, 0.006, 0] }),
        part.cylinder(0.005, SPRING_PLATE - PISTON_FACE - 0.012, { at: [0, (SPRING_PLATE + PISTON_FACE + 0.012) / 2 - PISTON_FACE, 0], visualOnly: true }),
        part.cylinder(SPRING_PLATE_RADIUS, SPRING_PLATE_THICK, { at: [0, SPRING_PLATE + SPRING_PLATE_THICK / 2 - PISTON_FACE, 0] }),
        part.cylinder(0.005, KNOB_BOTTOM - SPRING_PLATE - SPRING_PLATE_THICK, { at: [0, (KNOB_BOTTOM + SPRING_PLATE + SPRING_PLATE_THICK) / 2 - PISTON_FACE, 0], visualOnly: true }),
        part.cylinder(0.014, KNOB_HEIGHT, { at: [0, KNOB_BOTTOM + KNOB_HEIGHT / 2 - PISTON_FACE, 0] }),
      ],
    });
    // The latch: a lever pinned on the bonnet's top, laid down across the knob it ties the relief shut. It is drawn
    // resting on the knob; the tie is a coupling that holds the relief slide shut while the latch is down, so that the
    // oil's push on the relief meets a joint the hydraulics see rather than a contact they learn of a step late.
    const latch = r.body({
      name: 'latch', at: [LATCH_X, LATCH_Y, STAND_Z], mass: 0.3, role: 'worked',
      parts: [
        part.cylinder(0.013, 0.036, { rot: [90, 0, 0] }),
        part.box([0.34, 0.022, 0.028], { at: [0.16, 0, 0], visualOnly: true }),
      ],
    });
    const latchHinge = r.hinge(bonnet, latch, {
      at: [LATCH_X, LATCH_Y, STAND_Z], axis: [0, 0, 1], stops: [0, 1.75], stiffness: 2000, damping: 40, maxForce: 40,
      handle: { name: 'latch', at: [0.24, 0.011, 0], normal: [0, 1, 0], look: 'lift' },
    });
    const reliefSlide = r.slide(bonnet, relief, {
      at: [RELIEF_X, PISTON_FACE, STAND_Z], axis: [0, 1, 0], limits: [0, RELIEF_LIFT], friction: 20, stiffness: 5e5, damping: 3000, maxForce: 1000,
    });
    r.couple(latchHinge, reliefSlide, 0, 0, { clutch: { joint: latchHinge, engaged: 0 } });
    const reliefPort = r.piston(reliefSlide, { radius: RELIEF_BORE, foot: [RELIEF_X, BORE_FOOT, STAND_Z] });

    // The gauge: a glass barrel, its piston's stem up through a guide, held down by the shear pin, and a red cap on top.
    const gaugeFrame = r.body({
      name: 'gauge', at: [GAUGE_X, MANIFOLD_TOP, STAND_Z], fixed: true, color: DARK,
      parts: [
        part.cylinder(0.024, 0.07, { at: [0, 0.035, 0], clear: true, color: GLASS, visualOnly: true }),
        part.cylinder(0.032, 0.014, { at: [0, 0.077, 0], visualOnly: true }),
        ...[-1, 1].map((side) => part.box([0.012, GUIDE_Y - MANIFOLD_TOP, 0.022], { at: [side * 0.032, (GUIDE_Y - MANIFOLD_TOP) / 2, 0] })),
        part.box([0.076, 0.05, 0.044], { at: [0, GUIDE_Y - MANIFOLD_TOP, 0] }),
      ],
    });
    const gauge = r.body({
      name: 'gauge piston', at: [GAUGE_X, PISTON_FACE, STAND_Z], mass: GAUGE_MASS, color: BRASS,
      parts: [
        part.cylinder(GAUGE_BORE - 0.0003, 0.012, { at: [0, 0.006, 0] }),
        part.cylinder(0.006, GUIDE_Y + 0.1 - PISTON_FACE, { at: [0, (GUIDE_Y + 0.1 - PISTON_FACE) / 2, 0], visualOnly: true }),
        part.cylinder(0.024, 0.026, { at: [0, GUIDE_Y + 0.113 - PISTON_FACE, 0], color: RED }),
      ],
    });
    const gaugeSlide = r.slide(gaugeFrame, gauge, { at: [GAUGE_X, PISTON_FACE, STAND_Z], axis: [0, 1, 0], limits: [0, 0.06], friction: 0.5 });
    const gaugePort = r.piston(gaugeSlide, { radius: GAUGE_BORE, foot: [GAUGE_X, BORE_FOOT, STAND_Z] });
    const pin = r.pin(gaugeSlide, { name: 'gauge pin', at: [GAUGE_X, GUIDE_Y, STAND_Z], axis: [1, 0, 0], length: 0.18, radius: variant.pinRadius, breaks: variant.pin });

    // --- The lines. Suction and delivery, each through a check valve; the release, from the ram back to the reservoir;
    // the ram to the relief and to the gauge, plain, so the three are one chamber; the relief's return, which its own
    // slide opens from 3 mm; and the gauge's dump, which its slide opens past 3.5 cm, once the pin has gone.
    const floorPipeY = 0.025, baseLineY = BASE_THICK + 0.02;
    r.line(reservoir, pumpPort, { check: true, path: [[RESERVOIR_AT[0], baseLineY, PUMP_Z]], at: [PUMP_X + 0.11, baseLineY, PUMP_Z] });
    r.line(pumpPort, ramPort, { check: true, path: [[PUMP_X, baseLineY, PUMP_Z + 0.2], [PUMP_X, floorPipeY, PUMP_Z + 0.32], [JACK_X + 0.16, floorPipeY, PUMP_Z + 0.32], [JACK_X + 0.16, floorPipeY, JACK_Z]], at: [PUMP_X, baseLineY, PUMP_Z + 0.12] });
    r.line(ramPort, reservoir, {
      valve: { joint: release, shut: SCREW_SHUT, open: 0 }, resistance: 150, at: [RELEASE_X, baseLineY, RELEASE_Z],
      path: [[JACK_X + 0.16, floorPipeY, JACK_Z - 0.05], [RELEASE_X - 0.12, floorPipeY, JACK_Z - 0.05], [RELEASE_X - 0.12, floorPipeY, RELEASE_Z], [RELEASE_X, baseLineY, RELEASE_Z], [RELEASE_X, baseLineY, RESERVOIR_AT[2]]],
    });
    r.line(ramPort, reliefPort, { path: [[JACK_X - 0.16, floorPipeY, JACK_Z + 0.02], [RELIEF_X, floorPipeY, STAND_Z + 0.16], [RELIEF_X, MANIFOLD_TOP - 0.02, STAND_Z + 0.16]] });
    r.line(ramPort, gaugePort, { path: [[JACK_X - 0.16, floorPipeY, JACK_Z - 0.02], [GAUGE_X, floorPipeY, STAND_Z + 0.16], [GAUGE_X, MANIFOLD_TOP - 0.02, STAND_Z + 0.16]] });
    // The relief's return: down the pedestal's back, across the floor behind the pump and up a riser beside the
    // reservoir, through a glass check valve there, into the reservoir's top. The valve's ball lifts while the relief
    // vents, in sight of the pump lever.
    r.line(reliefPort, reservoir, {
      check: true, valve: { joint: reliefSlide, shut: RELIEF_VALVE[0], open: RELIEF_VALVE[1] }, resistance: 400,
      at: [RETURN_RISER_X, (floorPipeY + RETURN_TOP) / 2, RESERVOIR_AT[2]],
      path: [
        [RELIEF_X, MANIFOLD_TOP - 0.02, STAND_Z - 0.16], [RELIEF_X, floorPipeY, STAND_Z - 0.16], [RELIEF_X, floorPipeY, -1.75],
        [RETURN_RISER_X, floorPipeY, -1.75], [RETURN_RISER_X, floorPipeY, RESERVOIR_AT[2]], [RETURN_RISER_X, RETURN_TOP, RESERVOIR_AT[2]],
        [RESERVOIR_AT[0], RETURN_TOP, RESERVOIR_AT[2]],
      ],
    });
    r.line(gaugePort, reservoir, {
      valve: { joint: gaugeSlide, shut: 0.035, open: 0.045 }, resistance: 100, at: [GAUGE_X, MANIFOLD_TOP - 0.06, STAND_Z - 0.16],
      path: [[GAUGE_X, MANIFOLD_TOP - 0.02, STAND_Z - 0.16], [GAUGE_X, floorPipeY + 0.04, STAND_Z - 0.16], [GAUGE_X, floorPipeY + 0.04, -1.8], [RESERVOIR_AT[0] + 0.02, floorPipeY + 0.04, -1.8], [RESERVOIR_AT[0] + 0.02, floorPipeY + 0.04, RESERVOIR_AT[2]]],
    });

    // --- The coil seat in the bonnet, and the rack the three coils stand on.
    const coils = COILS.map((coilSpec, index) => r.coil({ name: coilSpec.name, at: rackPlace({ index }), radius: coilSpec.radius, length: COIL_LENGTH, stiffness: coilSpec.stiffness, mass: coilSpec.mass, seatsOnly: true, color: STEEL }));
    r.seat({ name: 'coil seat', body: bonnet, at: SEAT_AT, rot: [180, 0, 0], attach: 'spring', under: relief, accepts: coils });
    const rackParts: PartDef[] = [
      part.box([0.66, 0.04, 0.24], { at: [0, RACK_Y - 0.02, 0] }),
      ...[-1, 1].map((side) => part.box([0.04, RACK_Y - 0.04, 0.2], { at: [side * 0.29, (RACK_Y - 0.04) / 2, 0] })),
    ];
    r.body({ name: 'rack', at: [rackPlace({ index: 1 })[0], 0, rackPlace({ index: 1 })[2]], fixed: true, color: '#8a6a4a', parts: rackParts });
    coils.forEach((coil, index) => r.seat({ name: `rack ${index}`, at: rackPlace({ index }), attach: 'weld', holding: coil, accepts: coils }));

    r.goal(r.outline(casting, { at: [JACK_X, SADDLE_TOP + TRAVEL, JACK_Z], vertical: 0.003 }), intact(pin));
  },
});
