//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Portcullis and bucket: a 40 kg portcullis, a winch whose drum is held to its shaft by a shear pin that gives at
// 15 kg, and a glass bucket on a second cable to fill from a cistern, as a counterweight, before cranking: enough
// water, and not too much, chosen by which of the cistern's four taps is opened.
//
// The portcullis closes an arch across the room, running in a stone guide. Its winch cable runs up over two pulleys
// under the head beam and down to a drum on a post on the right. The drum turns on the crank's shaft and is held to it
// only by a steel pin through the shaft's driving arm and the drum's front flange, each hole in a brass ring. Past
// 14.7 N·m on the drum (15 kg on its radius) the pin shears, drops out onto the floor, and the drum spins free of the
// shaft: the crank turns, the drum does not, and the two brass rings stand apart with empty holes. A second cable runs
// from the portcullis's top over two pulleys on the left down to a 48 litre glass bucket (3 kg empty), which hangs high
// under a downpipe while the portcullis is down. A tall glass cistern on a bracket on the wall, a tenth of a square
// metre inside, so that a centimetre of it is a litre, feeds the downpipe through four pipes that leave its right side
// 2, 14, 26 and 38 cm above its floor, 12 litres apart, and run level into it, each with a lever tap on its level run
// (the bottom, second, third and top taps). Opened, a tap runs the cistern into the bucket at 4 to 6 litres a second
// until the water is down to its pipe: a tap gives the bucket what stands over its pipe, and with a lower tap open
// too, what stands over the lower one. A bucket filled to the brim runs over onto the floor.
//
// Cranking first shears the pin within a quarter of a second of the first click: the bare portcullis pulls 37 kg on
// the drum, and it never leaves its stop. The bucket must hold between about 26 and 36 litres. With less, the winch's
// share still shears the pin at the first click (24 litres shears; 25 holds by single clicks, not by a shift click).
// With more, the bucket outweighs the portcullis and hauls it up by itself as it fills, past its outline, until the
// bucket sits on its stop at the foot of its guide with the portcullis 12 cm over the outline, slack on its winch
// cable; the winch can only lift, so nothing brings it down again but the reset. With 31 litres the bucket balances 34
// of the portcullis's 40 kg and the winch lifts the rest, twelve clicks of a sixth of a turn to the outline 1.3 m up.
// As the portcullis rises the bucket sinks, always under the downpipe.
//
// Variants: how full the cistern starts, and so which tap leaves the bucket its 31 litres.
//   v0: 45 litres, the water 45 cm deep: the second tap gives 31 (the third 19, the top 7, the bottom 43).
//   v1: 57 litres, 57 cm deep: the third tap gives 31 (the top 19, the second 43, the bottom fills the bucket).
//   v2: 69 litres, 69 cm deep: the top tap gives 31 (the third 43, the second and the bottom fill the bucket).
// Each solution opens its tap, lets it run and cranks twelve clicks. The bottom tap gives too much in every variant:
// filling the bucket, the textbook counterweight, hauls the portcullis past its outline, and no one tap is the answer:
// how much water, and so which tap, is found in the room. On another variant a solution's tap leaves the bucket 12 or
// 24 litres short, and the pin shears at the first click, or 12 or more over, and the bucket hauls the portcullis past
// its outline before the crank is touched. Every wrong tap lies 6 litres or more outside the window, the taps next to
// the right one included, and a higher tap opened as well as the right one changes nothing. With the pin weakened to
// 10.5 N·m, or the portcullis 4 kg heavier or lighter, each variant still opens by its own tap alone, and shift clicks
// open it as single ones do. A player tells the variants apart by looking, at how deep the water stands over each pipe
// in the glass, or by trying: a tap that gives too little shears the pin at the first click, one that gives too much
// lifts the portcullis past its outline as it runs, and the reset mends either. The portcullis's weight is shown
// nowhere and is the same in every variant, so the right amount is found by trying, or by watching the bucket's water
// as the portcullis starts to rise by itself.
//
// How it is built. Cranked, a load pulls on the pin more than its weight: the crank's motor drives the drum and its
// load through it. So the shaft's weight is a heavy hand wheel behind the drum (a 22 kg rim, 1 kg m², twice the drum
// and its load as the drum sees them), which takes most of the crank's push as it starts, and the crank is slow and
// well damped (stiffness 300, damping 300, 20 N·m). The crank's 20 N·m is past the pin's strength, so against a load it
// cannot lift the shaft turns on and shears it. The winch cable is built taut to the portcullis standing on its bottom
// stop: slack taken up by the turning drum jerks the pin (2 mm of it, 2.1°, and 5 mm, 4.3°, with the bucket full, where
// 2.3° held for six steps shears it). The crank's last stop is the outline, so it never hauls the portcullis into a
// stop. The core draws a pin in steel; the brass rings round its holes make it plain whether it is in. The pipes are
// wide so that a tap has run (6 to 7 s for the 31 litres, 15 s at most) before scripted play, which waits for the room
// to come to rest, acts again, and so gives all that stands over its pipe. Overfilled, the
// bucket reaches the stop at the foot of its guide before the portcullis reaches its own top stop: a cable holding a
// body up into its slide stop buzzes, and the room never comes to rest.

import { defineRoom, intact, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const QUARTER = Math.PI / 2;
const WALL = -3.0;
const ZC = -2.72; // the plane of both cables, the pulleys, the drum and the bucket
const ZP = -2.79; // the portcullis's mid-plane
const ZS = -2.65; // the cistern, its pipes, taps and downpipe, in front of the bucket's cable

// The portcullis: an iron grille in a guide, its spike tips just off the floor while it stands on its bottom stop.
const PW = 1.2, PH = 1.4, PD = 0.06;
const M_PORT = 40;
const Y_P = PH / 2 + 0.005;
const X_TIE = 0.45; // the cables' eyes on its top bar, either side of the middle
const Y_TIE = Y_P + PH / 2 + 0.03;

// The winch: a sixth of a turn of the crank a click, the drum held to the shaft by the pin.
const R = 0.1035; // drum radius: twelve clicks wind 1.3 m
const CLICKS = 12;
const STEP = Math.PI / 3;
const RISE = CLICKS * STEP * R;
const XW = 1.35, YW = 1.05;
const PIN = 14.7; // N·m the pin holds: 15 kg on the drum
const CRANK_MAX = 20; // N·m: past the pin's strength, so a crank that cannot lift its load shears the pin
const M_SHAFT = 22, RIM_R = 0.21, RIM_T = 0.045; // all the shaft's weight is in the hand wheel's rim: a flywheel

// The pulleys under the head beam.
const YT = 3.0, RP = 0.07;

// The bucket: 48 litres inside glass sides, hung high under the downpipe while the portcullis is down.
const XK = -1.35;
const BK: Vec3 = [0.34, 0.42, 0.34];
const T_GLASS = 0.012;
const YK = 1.52 + BK[1] / 2; // the hollow's middle
const M_BUCKET = 3;
const BAIL = BK[1] / 2 + 0.11; // the bail's crown, where the cable is tied, over the hollow's middle

// The cistern on its bracket: a tall glass tank, a tenth of a square metre inside, so a centimetre of it is a litre.
// Four pipes leave its right side at four heights, each with its tap, and run level into one downpipe over the bucket.
const XC = -2.3;
const CI: Vec3 = [0.4, 0.76, 0.25];
const Y_CF = 2.4; // its floor
const Y_CI = Y_CF + CI[1] / 2;
const LITRES_PER_M = CI[0] * CI[2] * 1000;
/** The taps, from the bottom: each one's port above the cistern's floor, 12 litres apart, and where it stands. */
const TAPS = [
  { name: 'bottom tap', port: 0.02, at: -1.98 },
  { name: 'second tap', port: 0.14, at: -1.84 },
  { name: 'third tap', port: 0.26, at: -1.7 },
  { name: 'top tap', port: 0.38, at: -1.56 },
] as const;
/** Litres the bucket wants: the pin holds from about 26, and from about 37 the bucket lifts the portcullis alone. */
const WANTED = 31;
const BORE = 0.027; // each pipe: about 4 to 6 litres a second
const Y_SPOUT = 2.0; // the downpipe's mouth, just over the bucket's rim

const IRON = '#4b4f57', STEEL = '#aab0b6', STONE = '#d8c6a4', DARK_STONE = '#a48f72', DARK = '#3a302a', WOOD = '#9a6a43', BRASS = '#c9a043';

const box = (size: Vec3, at: Vec3, o: { color?: string; visual?: boolean; rot?: Vec3; clear?: boolean } = {}): PartDef =>
  part.box(size, { at, color: o.color, visualOnly: o.visual, rot: o.rot, clear: o.clear });
const rodZ = (r: number, len: number, at: Vec3, o: { color?: string; visual?: boolean } = {}): PartDef =>
  part.cylinder(r, len, { at, rot: [90, 0, 0], color: o.color, visualOnly: o.visual });

/** A floor and four glass walls round a hollow `size` centred at `at`, in the frame of a body at `body`. */
function vessel(size: Vec3, at: Vec3, body: Vec3, t: number, base: number, color: string): PartDef[] {
  const o: Vec3 = [at[0] - body[0], at[1] - body[1], at[2] - body[2]];
  const [w, h, d] = size;
  return [
    box([w + 2 * t, base, d + 2 * t], [o[0], o[1] - h / 2 - base / 2, o[2]], { color }),
    box([t, h, d + 2 * t], [o[0] - (w + t) / 2, o[1], o[2]], { clear: true }),
    box([t, h, d + 2 * t], [o[0] + (w + t) / 2, o[1], o[2]], { clear: true }),
    box([w, h, t], [o[0], o[1], o[2] - (d + t) / 2], { clear: true }),
    box([w, h, t], [o[0], o[1], o[2] + (d + t) / 2], { clear: true }),
  ];
}

/** A version of the room: which tap leaves the bucket holding what it wants, by how full the cistern starts. */
interface Variant { tap: 1 | 2 | 3 }
const VARIANTS: Variant[] = [{ tap: 1 }, { tap: 2 }, { tap: 3 }];
/** The cistern's water at the start: what the bucket wants, standing over that variant's tap's port. */
const waterFor = ({ tap }: Variant) => WANTED + TAPS[tap].port * LITRES_PER_M;

export default defineRoom<Variant>({
  id: 'portcullis-bucket',
  number: 159,
  title: 'Portcullis and bucket',
  group: 'Water',
  abilities: ['combined-mechanisms', 'experimentation', 'quantitative-reasoning'],
  goal: "Raise the portcullis into its outline without breaking the winch's pin.",
  notes: "The crank turns the winch drum only through the pin, which shears under far less than the portcullis weighs; then the drum turns free of the crank. The bucket hangs from the portcullis's top on a cable over the far pulleys, so as one rises the other sinks. Each tap runs the cistern into the bucket, a few litres a second, until the water is down to its pipe; water weighs a kilogram a litre.",
  palette: 'sunroom',
  size: [7, 3.4, 6],
  spawn: { at: [0, 0.6], look: [0, 1.4, WALL] },
  variants: VARIANTS,
  solution: ({ tap }) => [
    { click: TAPS[tap].name, times: 1 },
    { wait: 10 },
    { click: 'crank', times: CLICKS },
  ],
  build(r, variant) {
    // --- the arch, the guide and the head beam -----------------------------------------------------------
    const arch: PartDef[] = [
      box([1.0, 0.75, 0.004], [0, 0.375, 0.002], { color: DARK, visual: true }),
      part.cylinder(0.5, 0.004, { at: [0, 0.75, 0.002], rot: [90, 0, 0], color: DARK, visualOnly: true }),
    ];
    // Voussoirs round the arch, and the jambs below them.
    for (let i = 0; i <= 8; i++) {
      const a = (i * Math.PI) / 8;
      arch.push(box([0.2, 0.1, 0.03], [trig.cos(a) * 0.6, 0.75 + trig.sin(a) * 0.6, 0.015], { color: i === 4 ? DARK_STONE : STONE, visual: true, rot: [0, 0, (a * 180) / Math.PI - 90] }));
    }
    for (const s of [-1, 1]) arch.push(box([0.2, 0.75, 0.03], [s * 0.6, 0.375, 0.015], { color: STONE, visual: true }));
    r.body({ at: [0, 0, WALL], fixed: true, color: STONE, parts: arch });

    const zg = (WALL + ZP + PD / 2 + 0.035) / 2; // the guide posts reach out to just in front of the grille
    const gDepth = ZP + PD / 2 + 0.035 - WALL;
    const guide: PartDef[] = [];
    for (const s of [-1, 1]) {
      guide.push(box([0.1, 3.1, gDepth], [s * 0.69, 1.55, zg - WALL]));
      // The groove's lips, in front of and behind the grille's edge.
      guide.push(box([0.07, 3.1, 0.02], [s * 0.605, 1.55, ZP + PD / 2 + 0.02 - WALL], { visual: true, color: DARK_STONE }));
      guide.push(box([0.07, 3.1, 0.02], [s * 0.605, 1.55, ZP - PD / 2 - 0.02 - WALL], { visual: true, color: DARK_STONE }));
    }
    // The head beam over everything, and the four pulleys hung from it.
    guide.push(box([3.4, 0.14, 0.4], [0, 3.17, 0.2], { color: WOOD }));
    for (const x of [X_TIE + RP, XW - R - RP, -X_TIE - RP, XK + RP]) {
      guide.push(rodZ(RP, 0.035, [x, YT, ZC - WALL], { color: STEEL, visual: true }));
      guide.push(rodZ(0.022, 0.05, [x, YT, ZC - WALL], { color: IRON, visual: true }));
      guide.push(box([0.03, 3.1 - YT, 0.012], [x, (3.1 + YT) / 2, ZC - WALL - 0.03], { color: IRON, visual: true }));
      guide.push(box([0.03, 3.1 - YT, 0.012], [x, (3.1 + YT) / 2, ZC - WALL + 0.03], { color: IRON, visual: true }));
    }
    r.body({ at: [0, 0, WALL], fixed: true, color: STONE, parts: guide });

    // --- the portcullis ------------------------------------------------------------------------------------
    const pParts: PartDef[] = [
      box([PW, 0.08, PD], [0, PH / 2 - 0.04, 0]),
      box([PW, 0.045, PD * 0.7], [0, 0.22, 0]),
      box([PW, 0.045, PD * 0.7], [0, -0.3, 0]),
      box([PW, 0.05, PD * 0.8], [0, -PH / 2 + 0.14, 0]),
    ];
    for (const s of [-1, 1]) pParts.push(box([0.05, PH - 0.1, PD], [s * (PW / 2 - 0.025), 0.05, 0]));
    for (let i = 0; i < 7; i++) {
      const x = -0.45 + i * 0.15;
      pParts.push(box([0.04, PH - 0.1, 0.04], [x, 0.05, 0]));
      // The bars run down to spikes.
      pParts.push(part.hull([[x - 0.02, -PH / 2 + 0.1, -0.02], [x + 0.02, -PH / 2 + 0.1, -0.02], [x - 0.02, -PH / 2 + 0.1, 0.02], [x + 0.02, -PH / 2 + 0.1, 0.02], [x, -PH / 2 + 0.002, 0]], { visualOnly: true }));
    }
    // The cables' eyes, on lugs reaching out from the top bar's face to the cables' plane.
    const lugBack = PD / 2 - 0.005, lugFront = ZC - ZP + 0.02;
    for (const s of [-1, 1]) pParts.push(box([0.05, 0.05, lugFront - lugBack], [s * X_TIE, PH / 2 + 0.02, (lugBack + lugFront) / 2], { color: STEEL, visual: true }));
    const port = r.body({ name: 'portcullis', at: [0, Y_P, ZP], mass: M_PORT, color: IRON, parts: pParts });
    // Its top stop is 4 cm past where an overfilled bucket, on its own stop, leaves it hanging: held up into a stop by
    // the cable, it would buzz there and the room never come to rest.
    r.slide(r.room, port, { at: [0, Y_P, ZP], axis: [0, 1, 0], limits: [0, RISE + 0.16], friction: 5 });

    // --- the winch -----------------------------------------------------------------------------------------
    // A stone post beside the arch carries the crank's shaft. On the shaft, from the post out: the heavy hand wheel,
    // the drum, turning on the shaft, and a driving arm across the drum's face, the pin through the arm and the
    // drum's flange; the crank on the shaft's end.
    const postFront = ZC - 0.17;
    r.body({
      at: [XW, 0, WALL], fixed: true, color: STONE,
      parts: [
        box([0.26, YW + 0.2, postFront - WALL], [0, (YW + 0.2) / 2, (postFront - WALL) / 2]),
        box([0.36, 0.06, postFront - WALL + 0.1], [0, 0.03, (postFront - WALL + 0.1) / 2], { color: DARK_STONE }),
        rodZ(0.05, 0.02, [0, YW, postFront - WALL + 0.01], { color: IRON, visual: true }),
      ],
    });
    const ZH = -0.125; // the hand wheel, behind the drum
    const wheel: PartDef[] = [
      rodZ(0.028, 0.32, [0, 0, -0.03], { color: STEEL, visual: true }),
      rodZ(0.05, 0.05, [0, 0, ZH], { color: IRON, visual: true }),
      // The driving arm, across the drum's face, and the brass boss the pin goes through, its hole dark once it is out.
      box([0.06, 0.29, 0.02], [0, 0.02, 0.08], { color: IRON, visual: true }),
      rodZ(0.056, 0.024, [0, 0.09, 0.08], { color: BRASS, visual: true }),
      rodZ(0.023, 0.026, [0, 0.09, 0.08], { color: DARK, visual: true }),
    ];
    for (let i = 0; i < 16; i++) {
      const a = (i * 360) / 16;
      const rad = (a * Math.PI) / 180;
      wheel.push(box([RIM_T, 2 * trig.tan(Math.PI / 16) * RIM_R + 0.004, RIM_T], [trig.cos(rad) * RIM_R, trig.sin(rad) * RIM_R, ZH], { color: IRON, rot: [0, 0, a] }));
    }
    for (let i = 0; i < 4; i++) wheel.push(box([2 * RIM_R, 0.024, 0.018], [0, 0, ZH], { color: IRON, visual: true, rot: [0, 0, i * 45 + 22.5] }));
    const shaft = r.body({ name: 'crank', at: [XW, YW, ZC], mass: M_SHAFT, role: 'worked', parts: wheel });
    const crank = r.hinge(r.room, shaft, {
      name: 'crank axle', at: [XW, YW, ZC], axis: [0, 0, 1], stops: Array.from({ length: CLICKS + 1 }, (_, i) => i * STEP),
      stiffness: 300, damping: 300, maxForce: CRANK_MAX,
      handle: { name: 'crank', at: [0, 0, 0.13], normal: [0, 0, 1], look: 'crank' },
    });
    const drum = r.body({
      name: 'drum', at: [XW, YW, ZC], mass: 6, color: '#6d7680',
      parts: [
        rodZ(R, 0.1, [0, 0, 0], { color: WOOD }),
        rodZ(0.15, 0.012, [0, 0, -0.056]),
        rodZ(0.15, 0.012, [0, 0, 0.056]),
        // A painted spoke on its front flange shows it turn, and a brass ring round the pin's hole.
        box([0.11, 0.035, 0.004], [-0.085, 0, 0.063], { color: '#e8c34a', visual: true }),
        rodZ(0.05, 0.004, [0, 0.09, 0.063], { color: BRASS, visual: true }),
        rodZ(0.023, 0.006, [0, 0.09, 0.063], { color: DARK, visual: true }),
      ],
    });
    const drumHinge = r.hinge(shaft, drum, { name: 'drum hinge', at: [XW, YW, ZC], axis: [0, 0, 1], friction: 0.2 });
    const pin = r.pin(drumHinge, { name: 'pin', at: [XW, YW + 0.09, ZC + 0.074], length: 0.09, radius: 0.024, breaks: PIN });
    // Built taut, the portcullis standing on its stop: slack taken up by a turning drum would jerk the pin.
    r.cable({
      name: 'winch cable',
      points: [
        [r.room, [XW - R, YW, ZC]],
        [r.room, [XW - R, YT, ZC]],
        [r.room, [XW - R - RP, YT + RP, ZC]],
        [r.room, [X_TIE + RP, YT + RP, ZC]],
        [r.room, [X_TIE, YT, ZC]],
        [port, [X_TIE, Y_TIE, ZC]],
      ],
      drums: [{ joint: crank, radius: R }, { joint: drumHinge, radius: R }],
    });

    // --- the bucket ----------------------------------------------------------------------------------------
    const bAt: Vec3 = [XK, YK, ZC];
    const bParts = vessel(BK, bAt, bAt, T_GLASS, 0.02, IRON);
    const hw = BK[0] / 2 + T_GLASS, hd = BK[2] / 2 + T_GLASS;
    // Iron hoops at the rim and the foot, the ears and the bail.
    for (const y of [BK[1] / 2 - 0.015, -BK[1] / 2 + 0.015]) {
      bParts.push(box([2 * hw + 0.012, 0.03, 0.008], [0, y, hd + 0.004], { color: IRON, visual: true }));
      bParts.push(box([2 * hw + 0.012, 0.03, 0.008], [0, y, -hd - 0.004], { color: IRON, visual: true }));
      bParts.push(box([0.008, 0.03, 2 * hd], [hw + 0.004, y, 0], { color: IRON, visual: true }));
      bParts.push(box([0.008, 0.03, 2 * hd], [-hw - 0.004, y, 0], { color: IRON, visual: true }));
    }
    const earY = BK[1] / 2 - 0.04;
    const side = trig.hypot(hw, BAIL - earY);
    const tilt = (trig.atan2(hw, BAIL - earY) * 180) / Math.PI;
    for (const s of [-1, 1]) {
      bParts.push(box([0.014, side, 0.014], [(s * hw) / 2, (BAIL + earY) / 2, 0], { color: IRON, visual: true, rot: [0, 0, s * tilt] }));
      bParts.push(rodZ(0.016, 0.02, [s * (hw + 0.01), earY, 0], { color: IRON, visual: true }));
    }
    bParts.push(box([0.05, 0.02, 0.02], [0, BAIL, 0], { color: STEEL, visual: true }));
    const bucket = r.body({ name: 'bucket', at: bAt, mass: M_BUCKET, color: IRON, parts: bParts });
    // Its stop at the foot of the guide holds the portcullis 12 cm over its outline when the bucket outweighs it.
    r.slide(r.room, bucket, { at: bAt, axis: [0, 1, 0], limits: [-(RISE + 0.12), 0.03], friction: 2 });
    r.tank({ name: 'bucket', body: bucket, at: bAt, size: BK });
    // Its guide rails on the wall behind it.
    r.body({
      at: [XK, 0, WALL], fixed: true, color: IRON,
      parts: [-1, 1].map((s) => box([0.025, 2.2, 0.025], [s * 0.1, 1.1, 0.06], { visual: true })),
    });
    r.cable({
      name: 'bucket cable',
      points: [
        [port, [-X_TIE, Y_TIE, ZC]],
        [r.room, [-X_TIE, YT, ZC]],
        [r.room, [-X_TIE - RP, YT + RP, ZC]],
        [r.room, [XK + RP, YT + RP, ZC]],
        [r.room, [XK, YT, ZC]],
        [bucket, [XK, YK + BAIL, ZC]],
      ],
    });

    // --- the cistern, its four pipes and their taps ----------------------------------------------------------
    const cAt: Vec3 = [XC, Y_CI, ZS];
    const brace = trig.hypot(0.4, 0.43), lean = (trig.atan2(0.43, 0.4) * 180) / Math.PI;
    r.body({
      name: 'cistern', at: cAt, fixed: true, color: IRON,
      parts: [
        ...vessel(CI, cAt, cAt, T_GLASS, 0.03, IRON),
        // The wall bracket it stands on: a board, and two braces from the wall below.
        box([0.5, 0.05, ZS - WALL + 0.2], [0, -CI[1] / 2 - 0.055, (WALL - ZS) / 2 + 0.1], { color: WOOD }),
        ...[-0.2, 0.2].map((x) => box([0.045, brace, 0.045], [x, -CI[1] / 2 - 0.28, (WALL - ZS + 0.12) / 2], { color: WOOD, rot: [lean, 0, 0] })),
      ],
    });
    const cistern = r.tank({ name: 'cistern', at: cAt, size: CI, water: waterFor(variant) });
    // Each pipe leaves the cistern's right side at its port and runs level to over the bucket, where the four turn down
    // into one downpipe to the spout. Its tap is a lever on the level run, standing across the pipe shut, turned a
    // quarter turn to lie along it open; the taps stand along the runs one after another, rising to the right.
    for (const tapSpec of TAPS) {
      const pipeY = Y_CF + tapSpec.port;
      const tapAt: Vec3 = [tapSpec.at, pipeY, ZS + 0.05];
      const tap = r.body({
        name: tapSpec.name, at: tapAt, mass: 0.5, role: 'worked',
        parts: [
          rodZ(0.028, 0.03, [0, 0, 0]),
          box([0.026, 0.17, 0.014], [0, 0.09, 0.01], { visual: true }),
          box([0.02, 0.05, 0.014], [0, -0.03, 0.01], { visual: true }),
        ],
      });
      const valve = r.hinge(r.room, tap, {
        name: `${tapSpec.name} spindle`, at: tapAt, axis: [0, 0, 1], stops: [0, -QUARTER], stiffness: 300, damping: 30, maxForce: 10,
        handle: { name: tapSpec.name, at: [0, 0.095, 0.017], normal: [0, 0, 1], along: [0, 1, 0], look: 'lift' },
      });
      r.body({ at: [tapSpec.at, pipeY, ZS], fixed: true, color: BRASS, parts: [box([0.09, 0.08, 0.06], [0, 0, 0], { visual: true })] });
      r.pipe({
        name: `${tapSpec.name} pipe`,
        from: [cistern, [XC + CI[0] / 2 - 0.01, pipeY, ZS]],
        via: [[XK, pipeY, ZS]],
        spout: [r.room, [XK, Y_SPOUT, ZS]],
        bore: BORE,
        valve: { joint: valve, shut: 0, open: -QUARTER },
      });
    }

    r.goal(r.outline(port, { at: [0, Y_P + RISE, ZP] }), intact(pin));
  },
});
