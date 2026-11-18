//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Floor jack: a 240 kg press frame lifted onto a stand by a hydraulic jack with two pumps and a release screw.
//
// A cast-iron press frame stands on a steel bed of two open trestles, a lug sticking out of each of its sides.
// Between the trestles, under its middle, stands the jack's ram (bore 8 cm) in a glass barrel, its saddle 11 cm
// below the frame. Beside the bed is the jack's pump: a glass reservoir and two glass pump barrels side by side, a
// fat one (bore 4 cm) and a thin one (bore 2 cm), each worked by its own lever, down and back up for a stroke. Each
// stroke draws oil from the reservoir through one check valve and drives it into the ram through another, along the
// floor, and the ram holds between strokes. A release screw on the pump's base opens a third line, from the ram back
// to the reservoir; it starts open, turned out. Three yellow steel stands stand in a row on the floor, alike but for
// the height of their posts: each two posts on a U-shaped foot that goes round the bed from the front, a post under
// each lug. On the tall one, at the back, the frame rests 15 cm up; on the middle one 10 cm, on the short one, in
// front, 5 cm. The frame's outline is on the posts of one of them (see Variants).
//
// The crux is Pascal's. With the release open the ram's oil runs straight back to the reservoir: the levers work,
// the oil goes round, the ram never stirs. Shut, each stroke lifts the ram. Both levers push their plungers equally
// hard, so the fat plunger, which moves four times the oil a stroke, raises only a quarter of the pressure: it runs
// the bare ram up nearly 5 cm a stroke but stalls the moment the saddle meets the frame, at half what lifting it
// takes. The thin plunger lifts the frame, 1.2 cm a stroke, with twice the push it needs. So the fat lever closes
// the gap, the thin lever lifts, and once the frame is clear of the stand's posts the stand goes under the lugs; the
// release, opened again, lets the frame down onto it and the ram sinks clear.
//
// Numbers. Ram 100 kg, frame 240 kg: holding both takes 663 kPa, 834 N on the fat plunger and 208 N on the thin one,
// less each plunger's own 9.8 N. Each lever drives its plunger with at most 400 N, so the fat one stalls at 49% of the
// lift and the thin one has 197% (in the engine the fat one first lifts the frame at between 800 and 850 N, the thin
// one at between 180 and 200 N). The bare ram needs 235 N at the fat plunger. A plunger's stroke is 20 cm: the fat
// one moves the bare ram 4.7 cm, the thin one the loaded ram 1.2 cm. Two fat strokes and a third that stalls a third
// of the way down (its lever then comes back up by itself) close the 11 cm; then each thin stroke lifts the frame
// 1.2 cm, and a stand goes in once the frame is a little higher than it holds it: the tall one after thirteen
// (15.5 cm; twelve leave 14.3), the middle one after nine (10.7; eight leave 9.6), the short one after five (6.0;
// four leave 4.8). The thin lever alone takes 22, 18 and 14. Pumped on, the ram floats on its bypass with the frame
// 18.5 cm up, over any stand.
//
// Variants: the outline's height, and so which stand holds the frame in it, and how far the frame is jacked to get
// that stand under its lugs.
//   v0  15 cm, the tall stand: thirteen thin strokes
//   v1  10 cm, the middle stand: nine thin strokes
//   v2  5 cm, the short stand: five thin strokes
// Each solution: the release shut, the three fat strokes, the thin strokes, the variant's stand under the lugs, the
// release opened. The goal, the notes, the three stands and where they stand are the same in all three. Let down,
// the frame rests on whichever stand is under it, 1.3 mm below that stand's height (14.87, 9.87, 4.87 cm), dropped
// from as high as the bypass lets it go as from just clear; the outline takes it within 1 cm, so another variant's
// stand leaves it 5 cm above or below its outline, and no solution opens another. Nor does one lie on the way to
// another: the frame comes to rest on a stand only when the release is opened with that stand under it, and the next
// stroke lifts it off again. A player tells the variants apart by looking: the outline hangs 5, 10 or 15 cm over the
// frame, and
// one stand's posts reach that high under its lugs; or by trying: with the frame jacked over all three, a stand set
// under it and the release opened, the frame lands in its outline or 5 cm or more from it.
//
// How it is built. Each plunger is the clicked joint, a slide; its lever follows it through r.couple, with the handle
// on the lever's end and the lever's short arm over the plunger drawn only (so the lever pump does not chatter). The
// release screw is a clicked hinge on a carriage that a coupling screws in as the knob turns, so a still frame shows
// the knob standing up (open) or down (shut).
// - The frame rides a slide on the ram whose bottom stop is the saddle meeting its underside. It rests on the trestles
//   (or a stand) by contact, and on the saddle through that stop; the slide keeps the frame square on the saddle. (Met
//   by contact, the ram stalls there too.)
// - The release line has no resistance, so the frame drops onto a stand freely, the last centimetre or, jacked to the
//   bypass, 13.6 cm onto the short one, and stays on it.
// - A bypass, a line under the floor from the ram back to the reservoir that the ram itself opens near the top of its
//   travel (as a real jack's ram uncovers a port), stops it there floating on its oil, so pumping on only circulates
//   it. (Driven onto its stop under the frame, the ram holds it there, pressed on with the lever's whole push, within a
//   fraction of a millimetre.)
//
// A stand's place is painted on the floor under each lug, where a stand's posts stand, the same patches in every
// variant and for any stand, so that "on a stand" can be seen with the goal's words hidden: in every variant the ram
// alone holds the frame inside the outline's centimetre, and that opens nothing. Which stand still comes from the
// outline's height. The outline takes a centimetre: in v2 four thin strokes leave the frame within a millimetre of
// where the short stand rests it, so no tolerance keeps the jack alone out. The ram has a ghost where it starts, let
// right down: with a stand slid under the jacked frame, the frame stands in its outline over the painted places while
// the ram still holds it 6 to 11 mm above the stand's posts, which opens nothing. With the frame jacked the ghost shows
// 17 to 27 cm down the glass barrel, and it says nothing of which stand.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// --- The press and its bed.
const CX = -0.6, CZ = -1.5; // the frame's and the ram's axis
const DECK = 0.58; // the trestles' top, where the frame's underside rests
const PIER_IN = 0.14, PIER_OUT = 0.36, PIER_D = 0.3; // the trestles: from 14 to 36 cm either side, 30 cm front and back
const FW = 0.4, FD = 0.2, FH = 0.9; // the frame: half width, half depth, height
const LUG_X = 0.47, LUG_W = 0.14, LUG_Y = 0.06, LUG_T = 0.1; // the lugs: centre out from the axis, width, underside up, thickness
const FRAME_MASS = 240;

// --- The ram.
const RAM_R = 0.04; // the bore: 8 cm
const RAM_FOOT = 0.03; // the barrel's closed end
const RAM_FACE = 0.05; // the piston's face at the start
const RAM_TRAVEL = 0.32; // its hard stop, which the bypass keeps it from reaching
const BYPASS = [0.295, 0.31]; // where the bypass starts to open, and is open: the ram's top
const GAP = 0.11; // from the saddle's top to the frame's underside at the start
const SADDLE_T = 0.035, SADDLE_R = 0.1;
const SADDLE_TOP = DECK - GAP;
const RAM_MASS = 100;

// --- The pump.
const PX = 0.75; // the pump's middle
const BZ = CZ + 0.15; // the barrels' line
const BIG_R = 0.02, SMALL_R = 0.01; // bores 4 cm and 2 cm
const BIG_X = PX - 0.21, SMALL_X = PX + 0.21;
const BASE_T = 0.1;
const P_FOOT = BASE_T + 0.02; // a barrel's closed end
const P_FLUID = 0.24; // the oil under a plunger at the start
const P_FACE = P_FOOT + P_FLUID;
const TRAVEL = 0.2; // a plunger's stroke
const PUSH = 400; // the most a lever drives its plunger with, newtons
const ARM = 0.25; // the lever, from its pivot to the plunger
const PIV_Y = 0.62;
const PIV_Z = BZ - 0.24;
const SWING = TRAVEL / ARM; // radians a stroke
const LIFT0 = SWING / 2; // the lever's rise above level at the top of its stroke
const LEVER = 0.78; // from the pivot to the handle
const RES_Z = BZ - 0.3; // the reservoir
const REL_X = PX - 0.4; // the release screw's line, at the pump base's left end
const REL_Z = BZ - 0.05;
const SCREW = 0.025; // how far the release screw goes in
const SHUT = -1.5 * Math.PI; // one and a half turns in, clockwise from above

// --- The stands: each two posts under the lugs on a U-shaped foot, its origin on the floor under the frame's axis, and
// posts so tall that the frame rests on them `rise` up. They stand in a row on the floor, tallest at the back.
const STANDS: { name: string; rise: number; at: Vec3 }[] = [
  { name: 'stand', rise: 0.15, at: [-2.3, 0, -1.35] },
  { name: 'middle stand', rise: 0.1, at: [-2.3, 0, -0.35] },
  { name: 'short stand', rise: 0.05, at: [-2.3, 0, 0.65] },
];

interface Variant {
  /** Which of the stands the frame's outline rests on, in STANDS. */
  stand: number;
  /** Thin strokes, after the fat lever has closed the gap, that lift the frame clear of that stand's posts. */
  thin: number;
}

const IRON = '#5a6068';
const STEEL = '#9aa1a8';
const DARK = '#3e434a';
const YELLOW = '#d8b44a';
const GLASS = '#dfe9ee';

const strokes = (handle: string, n: number) =>
  Array.from({ length: n }, () => [{ click: handle, times: 1 }, { click: handle, times: -1 }]).flat();

export default defineRoom<Variant>({
  id: 'floor-jack',
  number: 161,
  title: 'Floor jack',
  group: 'Hydraulics',
  abilities: [],
  goal: 'Rest the press frame in its outline on a stand.',
  notes: 'Each stroke of a pump lever draws oil from the reservoir through a check valve and drives it into the ram through another; the ram holds between strokes. The release screw, turned out, lets the ram\'s oil back to the reservoir. Both levers push their plungers equally hard.',
  palette: 'workshop',
  size: [7, 3, 6],
  spawn: { at: [0.2, 0.45], look: [-0.05, 0.4, -1.5] },
  // The outline rests on the tall stand, the middle one or the short one.
  variants: [
    { stand: 0, thin: 13 },
    { stand: 1, thin: 9 },
    { stand: 2, thin: 5 },
  ],
  solution: (v) => [
    { click: 'release screw', times: 1 },
    ...strokes('fat pump', 2),
    // The third fat stroke closes the last 1.6 cm, stalls against the frame and its lever comes back up by itself.
    { click: 'fat pump', times: 1 },
    ...strokes('thin pump', v.thin),
    { take: STANDS[v.stand].name },
    { put: STANDS[v.stand].name, at: [CX, 0, CZ] },
    { click: 'release screw', times: -1 },
  ],
  build(r, v) {
    // --- The bed: two steel trestles, open so the ram shows between them, and two guide columns standing on the
    // back of their tops.
    const pierX = (PIER_IN + PIER_OUT) / 2, pierW = PIER_OUT - PIER_IN;
    r.body({
      name: 'bed', at: [CX, 0, CZ], fixed: true, color: STEEL,
      parts: [
        ...[-1, 1].flatMap((s) => [
          part.box([pierW, 0.05, 2 * PIER_D], { at: [s * pierX, DECK - 0.025, 0] }),
          ...[-1, 1].map((t) => part.box([0.07, DECK - 0.05, 0.07], { at: [s * pierX, (DECK - 0.05) / 2, t * (PIER_D - 0.05)] })),
          part.box([0.1, 0.03, 2 * PIER_D], { at: [s * pierX, 0.015, 0] }),
          part.box([0.03, 0.05, 2 * PIER_D - 0.1], { at: [s * pierX, DECK * 0.45, 0], visualOnly: true }),
        ]),
        ...[-1, 1].map((s) => part.box([0.07, FH + 0.35, 0.07], { at: [s * 0.2, DECK + (FH + 0.35) / 2, -FD - 0.06] })),
        part.box([0.55, 0.07, 0.09], { at: [0, DECK + FH + 0.385, -FD - 0.06] }),
      ],
    });

    // --- The press frame: a bed beam, two cheeks and a crown, a lug on each cheek. Its origin is its underside.
    const shoe = (x: number, y: number): PartDef => part.box([0.13, 0.12, 0.035], { at: [x, y, -FD - 0.0175], color: DARK, visualOnly: true });
    const frame = r.body({
      name: 'frame', at: [CX, DECK, CZ], mass: FRAME_MASS, color: IRON, friction: 0.8,
      parts: [
        part.box([2 * FW, 0.16, 2 * FD], { at: [0, 0.08, 0] }),
        ...[-1, 1].map((s) => part.box([0.12, FH, 2 * FD], { at: [s * (FW - 0.06), FH / 2, 0] })),
        part.box([2 * FW, 0.16, 2 * FD], { at: [0, FH - 0.08, 0] }),
        ...[-1, 1].map((s) => part.box([LUG_W, LUG_T, 0.2], { at: [s * LUG_X, LUG_Y + LUG_T / 2, 0] })),
        // The press's own screw and platen in the window, drawn only.
        part.cylinder(0.035, 0.36, { at: [0, FH - 0.3, 0], color: STEEL, visualOnly: true }),
        part.box([0.3, 0.05, 0.26], { at: [0, FH - 0.48, 0], color: STEEL, visualOnly: true }),
        part.cylinder(0.16, 0.025, { at: [0, FH + 0.04, 0], color: STEEL, visualOnly: true }),
        part.cylinder(0.02, 0.05, { at: [0, FH + 0.015, 0], color: STEEL, visualOnly: true }),
        // Ribs cast on the cheeks, and the shoes that ride the guide columns.
        ...[-1, 1].map((s) => part.box([0.03, FH - 0.32, 0.06], { at: [s * (FW + 0.015), FH / 2, 0], visualOnly: true })),
        shoe(-0.2, 0.25), shoe(0.2, 0.25), shoe(-0.2, FH - 0.2), shoe(0.2, FH - 0.2),
      ],
    });

    // --- The ram: a glass barrel on the floor between the trestles, held between two steel rings by tie rods, and
    // its piston, rod and saddle.
    const glassH = RAM_TRAVEL + 0.05, glandY = RAM_FOOT + glassH + 0.0125;
    const ramBarrel = r.body({
      name: 'ram barrel', at: [CX, 0, CZ], fixed: true, color: STEEL,
      parts: [
        part.cylinder(0.095, RAM_FOOT, { at: [0, RAM_FOOT / 2, 0], visualOnly: true }),
        part.cylinder(RAM_R + 0.012, glassH, { at: [0, RAM_FOOT + glassH / 2, 0], clear: true, color: GLASS, visualOnly: true }),
        part.cylinder(RAM_R + 0.03, 0.025, { at: [0, glandY, 0], visualOnly: true }),
        ...[0, 1, 2].map((i) => {
          const a = (i * 2 * Math.PI) / 3 + Math.PI / 2;
          return part.cylinder(0.006, glassH, { at: [(RAM_R + 0.024) * trig.cos(a), RAM_FOOT + glassH / 2, (RAM_R + 0.024) * trig.sin(a)], color: DARK, visualOnly: true });
        }),
      ],
    });
    const rodBottom = RAM_FACE + 0.03, saddleBottom = SADDLE_TOP - SADDLE_T;
    const ram = r.body({
      name: 'ram', at: [CX, RAM_FACE, CZ], mass: RAM_MASS, color: STEEL, friction: 0.8,
      parts: [
        part.cylinder(RAM_R - 0.002, 0.03, { at: [0, 0.015, 0], color: DARK }),
        part.cylinder(0.032, saddleBottom - rodBottom, { at: [0, (rodBottom + saddleBottom) / 2 - RAM_FACE, 0] }),
        part.cylinder(SADDLE_R, SADDLE_T, { at: [0, SADDLE_TOP - SADDLE_T / 2 - RAM_FACE, 0], color: DARK }),
        part.cylinder(SADDLE_R * 0.6, 0.006, { at: [0, SADDLE_TOP - 0.003 - RAM_FACE, 0], color: STEEL, visualOnly: true }),
      ],
    });
    const ramSlide = r.slide(ramBarrel, ram, { at: [CX, RAM_FACE, CZ], axis: [0, 1, 0], limits: [0, RAM_TRAVEL], friction: 1 });
    const ramPort = r.piston(ramSlide, { radius: RAM_R, foot: [CX, RAM_FOOT, CZ] });
    // The frame rides the ram's axis on a slide whose bottom stop is the saddle meeting its underside: it rests on
    // the piers (or a stand) by contact, and on the saddle through that stop, which keeps it square there.
    r.slide(ram, frame, { at: [CX, DECK + FH / 2, CZ], axis: [0, 1, 0], limits: [-GAP, 0.3], friction: 0.5 });

    // --- The pump: a base, a glass reservoir, two glass barrels and a lever on a post behind each.
    const pumpParts: PartDef[] = [
      part.box([0.83, BASE_T, 0.72], { at: [PX - 0.035, BASE_T / 2, BZ - 0.14] }),
    ];
    const barrel = (x: number, bore: number) => {
      const h = P_FLUID + 0.04;
      pumpParts.push(
        part.cylinder(bore + 0.03, 0.02, { at: [x, BASE_T + 0.01, BZ], visualOnly: true }),
        part.cylinder(bore + 0.008, h, { at: [x, P_FOOT + h / 2, BZ], clear: true, color: GLASS, visualOnly: true }),
        part.cylinder(bore + 0.022, 0.025, { at: [x, P_FOOT + h + 0.0125, BZ], visualOnly: true }),
        ...[-1, 1].map((t) => part.cylinder(0.005, h, { at: [x + t * (bore + 0.016), P_FOOT + h / 2, BZ], color: DARK, visualOnly: true })),
        // The post the lever pivots on, beside it, and the pin through the lever's hub.
        part.box([0.05, PIV_Y - BASE_T + 0.04, 0.06], { at: [x + 0.075 * Math.sign(x - PX), (BASE_T + PIV_Y + 0.04) / 2, PIV_Z], visualOnly: true }),
        part.cylinder(0.012, 0.11, { at: [x + 0.04 * Math.sign(x - PX), PIV_Y, PIV_Z], rot: [0, 0, 90], color: DARK, visualOnly: true }),
      );
    };
    barrel(BIG_X, BIG_R);
    barrel(SMALL_X, SMALL_R);
    const pump = r.body({ name: 'pump', at: [0, 0, 0], fixed: true, color: STEEL, parts: pumpParts });
    const reservoir = r.reservoir({ name: 'reservoir', at: [PX, BASE_T, RES_Z], radius: 0.07, height: 0.3 });

    const pumpLever = (name: string, x: number, bore: number) => {
      const plunger = r.body({
        name: `${name} plunger`, at: [x, P_FACE, BZ], mass: 1, color: STEEL,
        parts: [
          part.cylinder(bore - 0.001, 0.025, { at: [0, 0.0125, 0], color: DARK }),
          part.cylinder(Math.min(0.009, bore * 0.7), PIV_Y + ARM * trig.sin(LIFT0) - P_FACE - 0.025, { at: [0, (PIV_Y + ARM * trig.sin(LIFT0) - P_FACE + 0.025) / 2, 0], visualOnly: true }),
          part.box([0.03, 0.03, 0.05], { at: [0, PIV_Y + ARM * trig.sin(LIFT0) - P_FACE, 0], color: DARK, visualOnly: true }),
        ],
      });
      const slide = r.slide(pump, plunger, {
        at: [x, P_FACE, BZ], axis: [0, -1, 0], stops: [0, TRAVEL], limits: [-0.01, TRAVEL + 0.01],
        maxForce: PUSH, stiffness: 20000, damping: 2000, handle: false,
      });
      const port = r.piston(slide, { radius: bore, foot: [x, P_FOOT, BZ] });
      // The lever: built at the top of its stroke, its long arm reaching forward to the handle. The short arm over the
      // plunger, and the fork on it, are drawn only, so the lever never touches its plunger: it follows it.
      const lever = r.body({
        name: `${name} lever`, at: [x, PIV_Y, PIV_Z], rot: [(-LIFT0 * 180) / Math.PI, 0, 0], mass: 1.5, role: 'worked',
        parts: [
          part.cylinder(0.03, 0.05, { rot: [0, 0, 90], visualOnly: true }),
          part.box([0.035, 0.03, ARM + 0.06], { at: [0, 0, (ARM + 0.06) / 2], visualOnly: true }),
          part.box([0.05, 0.04, 0.05], { at: [0, -0.01, ARM - 0.01], visualOnly: true }),
          part.box([0.035, 0.03, LEVER - ARM - 0.06], { at: [0, 0, (LEVER + ARM + 0.06) / 2] }),
          part.cylinder(0.02, 0.05, { at: [0, 0, LEVER], rot: [0, 0, 90] }),
        ],
      });
      const hinge = r.hinge(pump, lever, {
        at: [x, PIV_Y, PIV_Z], axis: [1, 0, 0], limits: [-0.05, SWING + 0.05], stiffness: 3000, damping: 300, maxForce: 500,
      });
      r.couple(slide, hinge, 1 / ARM);
      r.handle(lever, slide, { name: `${name} pump`, sign: 1, at: [0, 0.015, LEVER - 0.12], normal: [0, 1, 0], along: [0, 0, 1] });
      return port;
    };
    const fat = pumpLever('fat', BIG_X, BIG_R);
    const thin = pumpLever('thin', SMALL_X, SMALL_R);

    // --- The release screw: a knob on a carriage that screws down into the release valve's body as the knob turns.
    const relTop = BASE_T + 0.02 + 0.04; // the top of the valve's body, drawn round the line on the base
    const carriage = r.body({
      name: 'release carriage', at: [REL_X, relTop, REL_Z], mass: 0.3, color: STEEL,
      parts: [part.cylinder(0.008, 0.05, { at: [0, 0.025, 0] })],
    });
    const screwIn = r.slide(pump, carriage, { at: [REL_X, relTop, REL_Z], axis: [0, 1, 0], limits: [-SCREW - 0.003, 0.003], stiffness: 4000, damping: 300 });
    const knob = r.body({
      name: 'release screw', at: [REL_X, relTop + SCREW + 0.01, REL_Z], mass: 0.2, role: 'worked',
      parts: [
        part.cylinder(0.045, 0.035, { at: [0, 0.0175, 0] }),
        // Knurled round its rim.
        ...Array.from({ length: 16 }, (_, i) => {
          const a = (i * Math.PI) / 8;
          return part.box([0.007, 0.035, 0.007], { at: [0.045 * trig.cos(a), 0.0175, 0.045 * trig.sin(a)], rot: [0, (-a * 180) / Math.PI, 0], visualOnly: true });
        }),
        part.cylinder(0.008, SCREW + 0.012, { at: [0, -(SCREW + 0.012) / 2, 0], color: STEEL, visualOnly: true }),
      ],
    });
    const release = r.hinge(carriage, knob, {
      at: [REL_X, relTop + SCREW + 0.01, REL_Z], axis: [0, 1, 0], stops: [0, SHUT], stiffness: 60, damping: 8, maxForce: 30,
      handle: { name: 'release screw', at: [0, 0.035, 0], normal: [0, 1, 0] },
    });
    r.couple(release, screwIn, -SCREW / SHUT);

    // --- The lines. Suction: the reservoir to each barrel through a check valve. Delivery: each barrel to the ram
    // through another, along the floor. Return: the ram back to the reservoir through the release screw.
    const y = BASE_T + 0.02, f = 0.03;
    for (const [port, x] of [[fat, BIG_X], [thin, SMALL_X]] as const) {
      r.line(reservoir, port, { check: true, path: [[x, y, RES_Z]], at: [x, y, BZ - 0.13] });
    }
    r.line(fat, ramPort, {
      check: true, at: [BIG_X, y, BZ + 0.1],
      path: [[BIG_X, y, BZ + 0.2], [BIG_X, f, BZ + 0.38], [CX, f, BZ + 0.38], [CX, f, CZ + 0.14]],
    });
    r.line(thin, ramPort, {
      check: true, at: [SMALL_X, y, BZ + 0.1],
      path: [[SMALL_X, y, BZ + 0.2], [SMALL_X, f, BZ + 0.46], [CX - 0.06, f, BZ + 0.46], [CX - 0.05, f, CZ + 0.14]],
    });
    r.line(ramPort, reservoir, {
      valve: { joint: release, shut: SHUT, open: 0 }, at: [REL_X, y, REL_Z],
      path: [[CX + 0.05, f, CZ + 0.14], [CX + 0.06, f, BZ + 0.3], [REL_X, f, BZ + 0.3], [REL_X, y, BZ + 0.18], [REL_X, y, BZ - 0.44], [PX, y, BZ - 0.44]],
    });
    // The ram's top: a bypass in its barrel that the piston uncovers near the end of its travel, letting the oil back
    // to the reservoir, so pumping on spills rather than pressing the ram onto its stop with the lever's whole push.
    // Its line runs under the floor, out of sight.
    const under = -0.12;
    r.line(ramPort, reservoir, {
      valve: { joint: ramSlide, shut: BYPASS[0], open: BYPASS[1] }, resistance: 100, at: [CX, under, BZ + 0.3],
      path: [[CX, under, CZ], [CX, under, BZ + 0.6], [PX, under, BZ + 0.6], [PX, under, RES_Z]],
    });

    // --- The stands: each two posts on a U-shaped foot, open at the front, that goes round the bed.
    const stands = STANDS.map(({ name, rise, at }) => {
      const postH = DECK + LUG_Y + rise; // so the frame rests on it `rise` up
      return r.body({
        name, at, mass: 16, color: YELLOW, carry: true, friction: 0.8,
        parts: [
          ...[-1, 1].flatMap((s) => [
            part.box([0.16, 0.03, 0.22], { at: [s * LUG_X, 0.015, 0] }),
            part.box([0.1, postH - 0.05, 0.13], { at: [s * LUG_X, (postH - 0.05) / 2 + 0.03, 0] }),
            part.box([0.13, 0.02, 0.17], { at: [s * LUG_X, postH - 0.01, 0] }),
            part.box([0.06, 0.05, 0.4], { at: [s * LUG_X, 0.025, -0.31] }),
          ]),
          part.box([2 * LUG_X + 0.06, 0.05, 0.06], { at: [0, 0.025, -0.48] }),
        ],
      });
    });
    const seat = r.seat({ name: 'under the lugs', at: [CX, 0, CZ], accepts: stands, radius: 0.3 });
    // A stand's place, painted on the floor under each lug where a stand's post stands, the same for any stand.
    for (const side of [-1, 1]) r.zone({ name: `post ${side < 0 ? 'left' : 'right'}`, at: [CX + side * LUG_X, 0.01, CZ], size: [0.16, 0.02, 0.22] });

    const rise = STANDS[v.stand].rise;
    r.goal(
      r.outline(frame, { at: [CX, DECK + rise, CZ], vertical: 0.01 }),
      seat.holds(stands[v.stand]),
      // Resting on the stand, not on the ram: a ghost of the ram let right down, where it starts. The ram holding the
      // frame anywhere in its outline stands 15 cm or more above it.
      r.outline(ram, { at: [CX, RAM_FACE, CZ], vertical: 0.02 }),
    );
  },
});
