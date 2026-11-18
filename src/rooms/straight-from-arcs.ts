//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Linkage and push rod: a Watt linkage on the back wall has to drive a push rod along a straight guide.
//
// A long arm hangs 1.2 m from a pivot high on the wall board, a short arm stands 0.4 m up from a pivot low down
// and 0.4 m to one side, and a coupler is pinned to their tips, level at mid-stroke. Cranking the short arm, about
// 5 degrees a click from mid-stroke, swings the linkage to the right. In front of the coupler stands the plate at
// the back end of a push rod, which runs in a straight guide along the coupler's line to a paddle against a crate
// on the bench. The coupler is a bar with seven holes 10 cm apart (numbered here from the left), and the arms'
// tips are pinned to it through two of them, four holes apart; the plate has seven holes matching them, and a pin
// set through a pair joins the two, with 3 mm of play all round. The pin stands on its head on the bench, and goes
// in only tipped over to point its shank into the plate. The rod can only go straight, while every point of the
// coupler swings along a curve of its own, so the pin only works where the coupler keeps to the rod's line.
// With arms of 3 to 1 that point is not the middle of the span between the arms but a quarter of the way from the
// long arm's tip (it divides the span in the inverse ratio of the arms), and it stays within a tenth of a
// millimetre of the line for all six clicks: pinned there, the rod pushes the crate 0.19 m onto its outline by the
// buffer. The middle of the span, right for equal arms, and the long arm's tip, where a beam engine hangs its
// piston rod, both wander 18 mm off the line by the sixth click, and each hole further from the right one 18 mm
// more. The pin takes up its play and binds, the crank stalls on the fourth click or sooner, and the crate stops
// 8 cm or more short.
//
// Variants: where along the coupler the arms are pinned, and on which side the long arm hangs, and so which hole
// keeps to the line.
//   v0: the long arm at hole 3, the short arm at hole 7: hole 4.
//   v1: the long arm at hole 1, the short arm at hole 5: hole 2.
//   v2: the long arm at hole 7, the short arm at hole 3, the linkage mirrored: hole 6.
// So knowing where the straight point lies on a Watt linkage is not the answer: where it falls on this coupler is
// read off the linkage. The answers are two or four holes apart, so each lies 20 or 40 cm from the others' straight
// points and wanders 36 to 81 mm off their line: one variant's solution played in another binds on the second or
// third click with the crate 4.5 to 7 cm along. The nearest wrong holes, either side of each answer, carry it 9.4 to
// 10.3 cm. No fixed hole opens more than one variant: the coupler's middle (hole 4) opens only v0, and the middle of
// the span and the long arm's tip none. The mirrored linkage swings through the other half of its figure of eight,
// which is a little less straight and shorter for the same turn: at 5 degrees a click its right hole would wander
// 1.6 mm and carry the crate only 18.4 cm. So its crank steps 5.35 degrees, which carries the crate as far as in the
// others, with the hole still within 2.1 mm of the line, inside its play, and its long arm's tip wandering 17.6 mm
// by the sixth click, as far as theirs. A player tells the variants apart by looking where the arms meet the coupler
// and which of them is the long one (their counterweights differ with it), or by trying holes: the nearer a hole is
// to the right one, the further the crate goes before the crank stalls, 4 to 5.5 cm three or more holes off, 6.5 two
// off, 10 next to it.
//
// A spring draws the rod back whenever the pin is out, so the crate cannot be inched along by pinning, cranking until
// it binds, unpinning and cranking back: every pinning starts the rod from its stop, and only a hole that keeps to the
// line for the whole stroke carries the crate far enough. (Pinned with the crank part way round, the holes that still
// line up have at most half the stroke left.) Nothing but a pin in a hole holds the rod out: the paddle's foot stands
// 10 cm over the bench, higher than the pin reaches however it lies there, so the pin set on the bench behind the
// paddle cannot prop the rod. (With the foot 3.5 cm up it could: the pin taken from a wrong hole that had bound and
// stood at once on the bench behind the paddle would hold the rod 8 cm out while the crank went home, and taken again
// and set at once in the plate's end hole, past the coupler's end, it would be shoved along by that end and the crate
// go home with no straight point.) And the rod comes back quickly, faster than the crank can be sent home: it is light,
// 0.7 kg, and its spring is set hard, 1.3 N with the rod home. With the pin taken from it, even while a slammed crank
// is swinging it forward, and the crank sent home at once, the rod stands at most 2.6 cm out ahead of the coupler (3.1
// from the right hole), far short of the 9.7 at which a plate hole would meet the next coupler hole along and a second
// pinning start where the first left off. (At 3 kg it would stand 10 cm out from a bound pin, and a hole next to the
// right one, pinned again at that moment, would carry the crate home; at 1 kg, with the spring at 0.7 N, a pin taken in
// a slammed swing would let the rod coast on to 8.3 cm ahead.) The coupler runs on 8.5 cm past its end holes, 5 cm
// further than the plate, so a pin in the plate's end hole could stand clear past the coupler's end, for that end to
// shove it along, only with the rod a whole 10 cm ahead; short of that it would stand in the coupler's bar, and the
// hole will not take it. (With the coupler ending where the plate does, 5 cm ahead would be enough: a wrong hole
// slammed, the pin taken in the swing and set again past the end as the crank went home, would open the door.)
//
// Both arms are counterweighted, each balancing itself and its share of the coupler (whose middle lies a quarter
// of the span from one tip, so that tip carries three quarters of it), so the linkage stands wherever it is put and
// the crank needs little torque: about 2.75 N·m pushes the crate and the spring, and capped at 3.5 N·m it does so
// steadily, clicked in a hurry too, but stalls against a binding pin instead of forcing it. The contact between the
// pin and the coupler is only as stiff as the lighter of the two, so the pin is heavy for its size; even so a
// binding pin gives a little under the crank, and a bound pin carries the crate about 10 cm (11 at most, clicked
// slowly, and 14.3 at most, slamming the crank back and forth five clicks at a time), against the 16.7 the outline
// needs; the right hole carries it 19.2 to 19.5. The pin is fixed in any hole of the plate it is set down in front
// of, and a ledge along the plate's foot gives the crosshair somewhere to rest under each hole.
//
// The rod's bar leaves from the front edge of that ledge, not from the plate's end, so nothing of the rod but the plate
// and the ledge comes near the coupler, and the plate stands a centimetre clear of it. The bar and the spring's collar
// on it lie 9 cm in front of the coupler, further back than a pin stood loose on them can reach, so, with the coupler's
// long ends and nothing to prop the rod out, the coupler can drive the rod only through a pin set in a pair of holes.
// (With the bar running straight off the plate's end, the coupler's end would swing into a loose pin stood on the bar
// beside it and shove the rod along with no hole at all.)

import { defineRoom, part, volume } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// The linkage, in the plane of the back wall: the long arm hangs from a pivot at YA, the short arm stands on one
// at YD, and the coupler is pinned to their tips through two of its holes, level at mid-stroke. Which two, and on
// which side the long arm hangs, is the variant.
const LONG = 1.2, SHORT = 0.4;
const YA = 2.4, YD = 0.8;
const Y = YA - LONG; // the coupler's line at mid-stroke, and the push rod's
const CLICKS = 6;

// Layers out from the wall board: the arms, the coupler, then the rod's plate.
const F = -2.46; // the board's front face
const T_ARM = 0.03, Z_ARM = F + 0.01 + T_ARM / 2;
const T_C = 0.025, Z_C = Z_ARM + T_ARM / 2 + 0.0125 + T_C / 2;
const T_P = 0.02, Z_P = Z_C + T_C / 2 + 0.01 + T_P / 2;

// Seven holes along the coupler, 10 cm apart and numbered from the left, and seven matching them in the plate. The
// pin is a loose fit in the coupler's: 3 mm clear all round.
const PIN_R = 0.015, PLAY = 0.003;
const HOLE = 2 * (PIN_R + PLAY);
const PITCH = 0.1, X_HOLE = -1.6; // hole 1's x; hole 7 is at -1.0
const HOLES = Array.from({ length: 7 }, (_, i) => X_HOLE + i * PITCH);
const XC = X_HOLE + 3 * PITCH; // the coupler's middle, and the plate's: hole 4
const END = 0.035; // the plate's bar beyond its end holes
// The coupler's bar beyond its end holes: far enough that a pin's shank clears its end only with the rod a whole
// pitch ahead of it, where a plate hole would meet the next coupler hole along anyway.
const END_C = PITCH - PIN_R;
const H_C = 0.11, H_P = 0.072; // the coupler stands out above and below the plate
const LIP = 0.09; // the ledge along the plate's foot, to set the pin down on
const BAR = 0.03; // the rod's bar, square, running from the front of the ledge's right end
const SEAT_DZ = T_P / 2 + LIP / 2; // the pin's origin, in front of the plate over the middle of the ledge
// The bar lies along the front of the ledge, its foot level with the ledge's: 7 cm in front of the plate and
// 9 cm in front of the coupler, further than a pin standing on it can reach back.
const Y_BAR = Y - H_P / 2 - 0.012 + BAR / 2, Z_BAR = Z_P + T_P / 2 + LIP - BAR / 2;
const HEAD_R = 0.03, HEAD_T = 0.012;

// The coupler weighs 1 kg. The rod is light, 0.7 kg, so that it springs back faster than the crank goes home, and does
// not coast on far when the pin is taken from it as it swings forward.
const M_LONG = 5, M_SHORT = 2.5, M_COUPLER = 1, M_ROD = 0.7, M_PIN = 1, M_CRATE = 1;

// The push rod, its return spring, the bench and the crate.
const X_PAD = -0.25; // the paddle's face with the rod drawn back
// The paddle's foot stands 10 cm over the bench, higher than the pin can reach however it lies there (it is 6.5 cm
// long and 7.9 from corner to corner), so the pin set on the bench behind the paddle cannot prop the rod out. It
// still meets the crate over the upper 16 cm of its face.
const PAD_FOOT = 0.1;
const BENCH_Y = 0.9, BENCH_Z = F + 0.005 + 0.2;
const CRATE = 0.26, Z_CRATE = -2.28, GAP = 0.005;
// The return spring presses 1.3 N with the rod home and 3.7 N with the crate home, for the same reason.
const SPRING_FIXED = -0.5, SPRING_ROD = -0.8, SPRING_REST = 0.4, SPRING_K = 12;
const TRAVEL = 0.26;
// The outline's distance along: six clicks with the pin in the right hole carry the crate 19.2 to 19.5 cm, and the
// outline takes it from 16.7, midway between that and the 14.3 a slammed wrong hole reaches.
const OUT = 0.197;

const box = (size: Vec3, at: Vec3, o: Partial<PartDef> = {}): PartDef => ({ ...part.box(size, { at }), ...o });
const disc = (r: number, h: number, at: Vec3, o: Partial<PartDef> = {}): PartDef => ({ ...part.cylinder(r, h, { at, rot: [90, 0, 0] }), ...o });

/** A bar along x from u0 to u1, `h` tall and `t` thick, with square holes through it at `holes`. */
function holed(u0: number, u1: number, h: number, t: number, holes: number[]): PartDef[] {
  const strip = (h - HOLE) / 2;
  const parts = [-1, 1].map((s) => box([u1 - u0, strip, t], [(u0 + u1) / 2, s * (HOLE / 2 + strip / 2), 0]));
  const cuts = [u0, ...holes.flatMap((x) => [x - HOLE / 2, x + HOLE / 2]), u1];
  for (let i = 0; i < cuts.length; i += 2) parts.push(box([cuts[i + 1] - cuts[i], HOLE, t], [(cuts[i] + cuts[i + 1]) / 2, 0, 0]));
  return parts;
}

/**
 * The height of a counterweight block `along` the arm from its pivot that puts the arm's centre of mass at
 * `target` (every part of a body has the same density, so it is a balance of volumes).
 */
function counterweight(parts: PartDef[], along: number, width: number, depth: number, target: number): number {
  const solid = parts.filter((p) => !p.visualOnly);
  const v = solid.reduce((s, p) => s + volume(p.shape), 0);
  const m = solid.reduce((s, p) => s + volume(p.shape) * p.at[1], 0);
  return (target * v - m) / (along - target) / (width * depth);
}

/**
 * A version of the room: the holes (0 for hole 1) through which the long arm's tip and the short arm's tip are pinned
 * to the coupler, and the crank's step in degrees. The arms are always 1.2 and 0.4 m, four holes (0.4 m) apart, so
 * the long arm hangs from above one end of the span and the short arm stands under the other.
 */
interface Variant { long: number; short: number; step: number }

/** The hole that keeps to the rod's line: a quarter of the span from the long arm's tip. */
const straight = (v: Variant) => v.long + (v.short - v.long) / 4;

export default defineRoom<Variant>({
  id: 'straight-from-arcs',
  number: 98,
  title: 'Linkage and push rod',
  group: 'Cams and linkages',
  abilities: ['quantitative-reasoning'],
  goal: 'Push the crate onto its outline with the push rod.',
  notes: 'The short arm is cranked round; the long arm and the coupler follow it. A pin set through a hole in the push rod\'s plate and the hole in the coupler behind it joins them, a little loosely. The rod runs in a straight guide, and a spring draws it back.',
  palette: 'sherbet',
  size: [6, 3, 5],
  spawn: { at: [-0.45, 0.05], look: [-0.45, 1.62, -2.5] },
  variants: [
    { long: 2, short: 6, step: 5 }, // long arm at hole 3, short at 7: hole 4
    { long: 0, short: 4, step: 5 }, // long arm at hole 1, short at 5: hole 2
    { long: 6, short: 2, step: 5.35 }, // long arm at hole 7, short at 3: hole 6
  ],
  solution: (v) => [
    { take: 'pin' },
    // Stood on its head, the pin is tipped to point its shank into the plate.
    { put: 'pin', at: [HOLES[straight(v)], Y - H_P / 2, Z_P + SEAT_DZ], rot: [0, 0, 0] },
    { click: 'short arm', times: CLICKS },
  ],
  build(r, v) {
    // Where the arms stand: the long arm's pivot above its tip's hole, the short arm's below its own.
    const XA = HOLES[v.long], XD = HOLES[v.short];
    const steel = '#8c979e', dark = '#4a5258', iron = '#55545c', wood = '#b5814f';

    // The wall board: the two pivot bosses, and the guide staples the rod runs through.
    const XG1 = SPRING_FIXED, XG2 = -0.36;
    const staple = (x: number): PartDef[] => [
      box([0.03, 0.012, Z_BAR + 0.03 - F], [x, Y_BAR + 0.03, (F + Z_BAR + 0.03) / 2], { color: dark, visualOnly: true }),
      box([0.03, 0.012, Z_BAR + 0.03 - F], [x, Y_BAR - 0.03, (F + Z_BAR + 0.03) / 2], { color: dark, visualOnly: true }),
      box([0.03, 0.072, 0.012], [x, Y_BAR, Z_BAR + 0.03], { color: dark, visualOnly: true }),
    ];
    const bx0 = X_HOLE - 0.2, bx1 = XG2 + 0.12;
    const board = r.body({
      name: 'board', at: [0, 0, 0], fixed: true,
      parts: [
        box([bx1 - bx0, 2.35, 0.04], [(bx0 + bx1) / 2, 0.42 + 1.175, F - 0.02]),
        disc(0.03, 0.01, [XA, YA, F + 0.005], { color: dark }),
        disc(0.03, 0.01, [XD, YD, F + 0.005], { color: dark }),
        ...staple(XG1),
        ...staple(XG2),
      ],
    });

    // The coupler's weight, shared between the two tips it is pinned to as its middle lies between them.
    const shortShare = M_COUPLER * (XC - XA) / (XD - XA), longShare = M_COUPLER - shortShare;

    // The long arm, hanging from its pivot, with a counterweight above that balances it and its share of the coupler.
    const cwL = 0.27, cwLw = 0.2, cwLd = 0.06;
    const longParts: PartDef[] = [
      box([0.02, LONG, 0.01], [0, -LONG / 2, 0]),
      disc(0.05, T_ARM, [0, 0, 0]),
    ];
    const hL = counterweight(longParts, cwL, cwLw, cwLd, longShare * LONG / M_LONG);
    const topL = cwL + hL / 2 - 0.02;
    longParts.push(
      box([cwLw, hL, cwLd], [0, cwL, (cwLd - T_ARM) / 2], { color: iron }),
      box([0.05, LONG + topL, T_ARM], [0, (topL - LONG) / 2, 0], { visualOnly: true }),
      disc(0.035, T_ARM, [0, -LONG, 0], { visualOnly: true }),
      disc(0.014, 0.004, [0, 0, T_ARM / 2 + 0.002], { color: dark, visualOnly: true }),
    );
    const longArm = r.body({ name: 'long arm', at: [XA, YA, Z_ARM], mass: M_LONG, role: 'worked', parts: longParts });
    r.hinge(board, longArm, { at: [XA, YA, Z_ARM], axis: [0, 0, 1], friction: 0.05 });

    // The short arm, standing on its pivot, with a counterweight below that balances it and its share of the
    // coupler. It is the one that is cranked, and its first clicks always carry the coupler to the right.
    const cwS = -0.17, cwSw = 0.16, cwSd = 0.06;
    const shortParts: PartDef[] = [
      box([0.02, SHORT, 0.01], [0, SHORT / 2, 0]),
      disc(0.055, T_ARM, [0, 0, 0]),
    ];
    const hS = counterweight(shortParts, cwS, cwSw, cwSd, -shortShare * SHORT / M_SHORT);
    const botS = -cwS + hS / 2 - 0.02;
    shortParts.push(
      box([cwSw, hS, cwSd], [0, cwS, (cwSd - T_ARM) / 2], { color: iron }),
      box([0.05, SHORT + botS, T_ARM], [0, (SHORT - botS) / 2, 0], { visualOnly: true }),
      disc(0.035, T_ARM, [0, SHORT, 0], { visualOnly: true }),
    );
    const shortArm = r.body({ name: 'short arm', at: [XD, YD, Z_ARM], mass: M_SHORT, role: 'worked', parts: shortParts });
    r.hinge(board, shortArm, {
      at: [XD, YD, Z_ARM], axis: [0, 0, -1], stops: Array.from({ length: CLICKS + 1 }, (_, i) => i * deg(v.step)), start: 0,
      stiffness: 400, damping: 50, maxForce: 3.5,
      handle: { name: 'short arm', at: [0, 0, T_ARM / 2], normal: [0, 0, 1] },
    });

    // The coupler: a bar with seven holes, pinned to the arms' tips through two of them, and a tick over and under
    // each hole where the bar stands out from behind the plate.
    const xc = XC;
    const holesC = HOLES.map((h) => h - xc);
    const u0 = holesC[0] - END, u1 = holesC[holesC.length - 1] + END; // the plate's ends
    const coupler = r.body({
      name: 'coupler', at: [xc, Y, Z_C], mass: M_COUPLER, color: 3,
      parts: [
        ...holed(holesC[0] - END_C, holesC[holesC.length - 1] + END_C, H_C, T_C, holesC),
        ...holesC.flatMap((h) => [-1, 1].map((s) => box([0.006, (H_C - H_P) / 2 - 0.004, 0.002], [h, s * (H_C + H_P) / 4, T_C / 2 + 0.001], { color: dark, visualOnly: true }))),
      ],
    });
    r.hinge(longArm, coupler, { at: [XA, Y, Z_C], axis: [0, 0, 1], friction: 0.02 });
    r.hinge(shortArm, coupler, { at: [XD, Y, Z_C], axis: [0, 0, 1], friction: 0.02 });

    // The push rod: the plate with its seven holes and the ledge along its foot, the rod through the guide, a
    // collar for the spring, and the paddle against the crate.
    const xPad = X_PAD - xc;
    const yb = Y_BAR - Y, zb = Z_BAR - Z_P; // the bar's line, from the plate's centre
    const yPad = BENCH_Y + PAD_FOOT - Y;
    const rod = r.body({
      name: 'push rod', at: [xc, Y, Z_P], mass: M_ROD, role: 'worked', color: 2,
      parts: [
        ...holed(u0, u1, H_P, T_P, holesC),
        box([u1 - u0, 0.012, LIP + T_P], [(u0 + u1) / 2, -H_P / 2 - 0.006, LIP / 2]),
        box([xPad - 0.01 - (u1 - 0.015), BAR, BAR], [(u1 - 0.015 + xPad - 0.01) / 2, yb, zb]),
        box([0.02, 0.07, 0.045], [SPRING_ROD - xc, yb, zb]),
        box([0.025, yb + BAR / 2 - yPad, CRATE - 0.02], [xPad - 0.0125, (yb + BAR / 2 + yPad) / 2, Z_CRATE - Z_P]),
      ],
    });
    r.slide(board, rod, { at: [xc, Y, Z_P], axis: [1, 0, 0], limits: [0, TRAVEL], friction: 2 });
    r.spring(board, rod, { anchorA: [SPRING_FIXED, Y_BAR, Z_BAR], anchorB: [SPRING_ROD + 0.01, Y_BAR, Z_BAR], rest: SPRING_REST, stiffness: SPRING_K });

    // The pin: a round head, and a shank long enough to pass through the plate and into the coupler, not
    // behind it. It stands on its head on the bench. Set down in front of a hole in the plate, it is fixed there.
    const shank = Z_P + T_P / 2 - (Z_C - T_C / 2) - 0.003;
    const headBack = -SEAT_DZ + T_P / 2 + 0.001;
    const pin = r.body({
      name: 'pin', at: [0.72, BENCH_Y + headBack + HEAD_T + 0.001, -2.2], rot: [90, 0, 0], mass: M_PIN, carry: true, color: steel,
      friction: 0.6, linearDamping: 0.5, angularDamping: 1,
      parts: [
        disc(HEAD_R, HEAD_T, [0, 0, headBack + HEAD_T / 2]),
        disc(PIN_R, shank + 0.001, [0, 0, headBack - (shank + 0.001) / 2]),
      ],
    });
    HOLES.forEach((h, i) => r.seat({
      name: `hole ${i + 1}`, body: rod, at: [h, Y, Z_P + SEAT_DZ], attach: 'weld', radius: 0.07, accepts: [pin],
    }));

    // The bench, the crate against the paddle, and a buffer just past the crate's outline.
    const XB0 = -0.55, XB1 = 1.0;
    r.body({
      at: [0, 0, 0], fixed: true, friction: 0.3,
      parts: [
        box([XB1 - XB0, 0.05, 0.4], [(XB0 + XB1) / 2, BENCH_Y - 0.025, BENCH_Z]),
        ...[XB0 + 0.06, XB1 - 0.06].flatMap((x) => [BENCH_Z - 0.14, BENCH_Z + 0.14].map((z) => box([0.05, BENCH_Y - 0.05, 0.05], [x, (BENCH_Y - 0.05) / 2, z]))),
      ],
    });
    const x0 = X_PAD + GAP + CRATE / 2;
    const crate = r.box({ name: 'crate', at: [x0, BENCH_Y + CRATE / 2 + 0.001, Z_CRATE], size: [CRATE, CRATE, CRATE], mass: M_CRATE, friction: 0.3, color: wood });
    r.box({ at: [x0 + OUT + CRATE / 2 + 0.03, BENCH_Y + 0.06, Z_CRATE], size: [0.04, 0.12, 0.2], fixed: true, color: dark });

    r.goal(r.outline(crate, { at: [x0 + OUT, BENCH_Y + CRATE / 2, Z_CRATE], horizontal: 0.03 }));
  },
});
