//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shutter hangers: light a target through two shutters whose hangers share one cable.
//
// A lamp by the left wall shines a beam along the room, low, to a target in a hood on the right wall. Two
// hangers ride up and down between guide rails on the beam's line, one either side of a winch drum. One cable
// runs from the left hanger up over a pulley, over the drum and over a second pulley down to the right hanger,
// so the drum's crank (5 cm a click) lifts one hanger exactly as far as it lowers the other, and the drum holds
// wherever it is left. Each hanger has three pegs, painted the colour of the one shutter they take: the left
// hanger's teal pegs climb 10 cm a step, the right hanger's yellow pegs 15 cm. The two shutters hang on a rack of five
// pegs by the target, on its second and fourth, each a tall plate with one small hole; a second rack of four pegs
// stands empty by the lamp. The racks' pegs stand half a click (2.5 cm) lower than the hangers' bottom pegs do at the
// start, and the beam already shows what that means: in v0 it strikes the yellow shutter 22.5 cm above its hole, and
// passes just over the teal one's.
//
// Winding moves the two holes opposite ways, so it can never make up their total shortfall: only the pegs can, and
// the rises of the two pegs used must add up to it. The nine pairs of pegs rise 0, 10, 15, 20, 25, 30, 35, 40 and
// 50 cm, so steps of 10 and 15 make each total one way at most. In v0 the total is 20 cm, made only by
// teal on its top peg (20) and yellow on its bottom one (0): neither the middle peg, nor the high peg the short
// yellow shutter seems to want, nor the low one where teal already lines up. Then teal's hole stands 20 cm above
// the beam and yellow's 20 cm below, and four clicks raising the yellow hanger bring both onto it together.
//
// Variants: how far below the beam each hole hangs on the rack, and so the total, the pegs that make it up, and
// which way and how far the crank then shares it out. The plates are the same in all three; only where the hole is
// cut changes, in whole clicks.
//     v0  teal level, yellow 20 cm short         20 cm   teal top, yellow bottom (20 + 0); 4 clicks raising yellow
//     v1  teal level, yellow 25 cm short         25 cm   both middle pegs (10 + 15); 2 clicks raising yellow
//     v2  teal 15 cm short, yellow 15 cm short   30 cm   teal bottom, yellow top (0 + 30); 3 clicks raising teal
// In each the answer is not what reading each shutter on its own suggests: neither shutter's answer peg is the one
// nearest its own shortfall, nor tied for nearest. Taken shutter by shutter, v0 reads teal bottom and yellow middle
// (0 + 15), v1 teal bottom and yellow top (0 + 30), v2 yellow middle and teal middle or top (15 + 10 or 20); none makes
// its variant's total. And in each one shutter lines up on a peg of its own without the crank, teal on its bottom peg
// in v0 and v1, yellow on its middle one in v2: the trap, which leaves the other shutter no peg. Each answer uses a
// different peg on each hanger from the other two, and a pair of pegs makes one total, so it lights the target in one
// variant at most and at one stop of the crank: no solution, nor any stop its crank passes, opens another variant, and
// one peg out from an answer is never another's. The totals stand a click apart, so one variant's answer is a pair a
// click out in the next; but a pair a click out lights the target nowhere, at a stop or between two, however the crank
// is worked (see the last paragraph). The answers' stops, -4, -2 and +3 (+ raising teal), are none of them neighbours,
// and none is at an end. A player tells the variants apart by looking at the rack, where the beam passes just over the
// teal shutter's hole and 22.5 or 27.5 cm above the yellow one's, or 17.5 cm above both (each half a click more than
// it is short, the rack's pegs being half a click lower); or by trying, cheaply and undoably: hung on its bottom peg, a
// shutter comes into line after as many clicks as it is short, teal none or three raising it, yellow four, five or
// three.
//
// Lining the shutters up one at a time, hanging one, winding it into line and only then hanging the other, finds
// the answer only if the first went on its one right peg, which is never the peg its own shortfall points to (the
// one it lines up on with no winding, or the nearest). Lined up on either of its other pegs, it leaves the second
// shutter 5 or 10 cm off the beam on every peg it can take, and winding the second into line takes the first out
// by as much: that is where the cable shows. Hanging both and winding back and forth only brings each hole across
// the beam in turn while the other is out of line. In every variant the crank reaches far enough to line up either
// shutter alone from any of its pegs, so a wrong first peg is never a visible dead end that steers the player to
// the right one.
//
// The pegs step sideways along the beam as well as up, so where a shutter is set down picks the peg; sideways
// makes no difference to the light. Every shutter covers the beam wherever its hanger can go, so only its hole
// lets light by; the holes are 4 cm across and every near miss is a whole 5 cm click out, so the light either
// passes cleanly or plainly does not. A pair of pegs a click out leaves its two holes 5 cm off the beam between
// them wherever the drum stands, so one of them at least 2.5 cm off, past its edge; drumming the crank to and fro
// between two stops, which holds the drum halfway, lights the target no more than a stop does. That takes the
// cable fixing the sum of the hangers' heights even while the crank is worked hard. A hanger's own weight keeps
// its side taut, and the drum's motor is too weak (6 N m, twice what one shutter's weight asks of it) to pay out
// cable faster than a hanger can fall after it, or to stop a rising hanger sooner than its weight can, so no
// working of the crank flings one up off its cable. A shutter is welded to its peg, and nothing in reach can hold
// a hanger up.
//
// So that it can be played with its goal hidden, a lit target means both shutters are hung on their own pegs. A
// shutter goes down only on a peg, its hanger's or a rack's, never loose; and the rack's pegs stand half a click
// lower than the hangers' bottom pegs at the start, so that no hole on a rack ever lines up and a shutter left there
// always stops the light. The goal's check does not look at which pegs the shutters are on, only that the target is
// lit with neither shutter in the hand, which comes to the same: a shutter is on its own pegs, on a rack, or in the
// hand, and only on its own pegs can it let the light by. The rack's reading is half a click out for each shutter
// (see the variants); hung on its bottom peg, a shutter still comes into line after as many clicks as it is short.
// A shutter put down nowhere in particular never lies on the floor until taken up again. The rack by the target has
// five pegs and the second rack, by the lamp, has four, all of them only somewhere to put a shutter down that stops
// the light.

import { defineRoom, part, type BodyRef, type SeatRef } from '../core/builder.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const LIGHT = 0.8; // the beam's height
const ZL = -1.7; // the beam's line: every shutter hangs centred on it
const ZR = ZL - 0.09; // the plane of the guide rails, the hangers' drop rods and the top beam
const HX = 0.7; // each hanger's centre, either side of the drum
const RAIL = 0.28; // a hanger's two rails, either side of its centre
const STEP = 0.05; // a click of the crank lifts one hanger this far and lowers the other as far
// The crank's stops, in clicks raising the left (teal) hanger: four up and five down, so the right (yellow) hanger
// goes from 20 cm below where it starts to 25 cm above. In every variant either shutter lines up alone from any of
// its pegs, and the one setup that lights the target stands short of an end.
const LOW = -5, HIGH = 4;
const PITCH = Math.PI / 6;
const DRUM_R = STEP / PITCH;
const PEG = 0.03; // square pegs, stepped up and along
const PEG_DX = 0.14;
/** How far each peg of the hanger on side s stands above the one below it: 10 cm on the left, 15 cm on the right. */
const rise = (s: -1 | 1) => (s < 0 ? 0.1 : 0.15);
// A shutter, in its own frame: origin at its eye, which hangs on a peg. The plate runs from 10 cm below the eye to
// its bottom edge, far enough on each side of the hole to cover the beam over the hanger's whole travel.
const PLATE_W = 0.5, PLATE_T = 0.03, PLATE_TOP = -0.1;
const HOLE = 0.04; // a pair of pegs a click out always leaves one of its holes at least 2.5 cm off, past its edge
const RING = 0.13, RING_T = 0.07; // a thick ring round the hole, so its height shows from the side
// Each plate's bottom edge under its eye. The yellow one's stands clear of the floor with its hanger at the bottom
// (on its bottom peg, the crank at its top stop) and below the beam with it at the top (top peg, bottom stop).
const BOTTOM_TEAL = -0.85, BOTTOM_YELLOW = -0.975;
// The hangers' bottom pegs at the start: a hole 40 cm under its eye hung there is level with the beam, and one lower
// in its plate is as far short.
const P0 = LIGHT + 0.4;
// The racks' pegs, half a click lower, so that no shutter's hole lines up with the beam on a rack: a shutter left
// there always stops the light (every hole is a whole number of clicks short at P0).
const RACK_Y = P0 - STEP / 2;

/**
 * A version of the room: how far each shutter's hole is under its eye, and the answer that follows, the peg each
 * shutter hangs on (0 at the bottom) and the clicks that then bring both holes onto the beam (+ raises the teal
 * hanger). Every hole is a whole number of clicks short, so every near miss is too.
 */
interface Variant {
  drop: { teal: number; yellow: number };
  pegs: { teal: number; yellow: number };
  clicks: number;
}
const VARIANTS: Variant[] = [
  // Teal level, yellow 20 cm short: teal's top peg (20) and yellow's bottom one (0), then four clicks raising
  // yellow. Read shutter by shutter: teal bottom (level), yellow middle (5 short).
  { drop: { teal: 0.4, yellow: 0.6 }, pegs: { teal: 2, yellow: 0 }, clicks: -4 },
  // Teal level, yellow 25 cm short: both middle pegs (10 and 15), then two clicks raising yellow. Read shutter by
  // shutter: teal bottom (level), yellow top (5 over).
  { drop: { teal: 0.4, yellow: 0.65 }, pegs: { teal: 1, yellow: 1 }, clicks: -2 },
  // Both 15 cm short: teal's bottom peg (0) and yellow's top one (30), then three clicks raising teal. Read shutter
  // by shutter: yellow middle (level), teal middle or top (5 out either way).
  { drop: { teal: 0.55, yellow: 0.55 }, pegs: { teal: 0, yellow: 2 }, clicks: 3 },
];
const CROSS = P0 + 2 * rise(1) + 0.13; // both hangers' crossbars at the start, above the right one's top peg
const PULLEY_Y = 2.15, PULLEY_R = 0.06;
const OVER = PULLEY_Y + PULLEY_R; // where the cable runs level, over the pulleys and the drum
const DRUM_Y = OVER - DRUM_R;
const TOP = 2.35; // the top beam's centre
const RACK = [1.5, 2.0]; // where the shutters start, on the rack by the target: yellow first in the beam, then teal
// The racks: five pegs by the target, the shutters starting on the second and the fourth, and four by the lamp, empty.
// Every peg on either holds a shutter across the beam, half a click off it, so it is only somewhere to put one down.
const RACK_PEGS = [1.25, 1.5, 1.75, 2.0, 2.25], LAMP_RACK_PEGS = [-2.25, -2.0, -1.75, -1.5];
const RACK_END = 0.15; // from a rack's end pegs out to its posts
const TEAL = '#5fb8a8', YELLOW = '#eec05a', IRON = '#6f6a8a', HANGER = '#9a8cc8';

/** Peg i (0 at the bottom) of the hanger on side s, relative to its crossbar. The pegs climb towards the drum. */
const pegAt = (s: -1 | 1, i: number): Vec3 => [-s * (i - 1) * PEG_DX, P0 + i * rise(s) - CROSS, ZL - ZR];

/**
 * A rack (in the frame of a body on the guide rails' plane): a crossbar on two posts, and a peg at each of `pegs` along
 * the beam, half a click lower than the hangers' bottom pegs start.
 */
function rackParts({ pegs }: { pegs: number[] }): PartDef[] {
  const firstPost = pegs[0] - RACK_END, lastPost = pegs[pegs.length - 1] + RACK_END;
  const parts: PartDef[] = [part.box([lastPost - firstPost + 0.04, 0.06, 0.05], { at: [(firstPost + lastPost) / 2, P0 + 0.13, 0] })];
  for (const x of [firstPost, lastPost]) {
    parts.push(part.box([0.04, P0 + 0.16, 0.04], { at: [x, (P0 + 0.16) / 2, 0] }));
    parts.push(part.box([0.12, 0.03, 0.24], { at: [x, 0.015, 0] }));
  }
  for (const x of pegs) parts.push(...pegParts([x, RACK_Y, 0], P0 + 0.1 - RACK_Y));
  return parts;
}

/**
 * A peg sticking out of a drop rod towards the beam's line, with a cap at its end; rod and peg at `at` (frame
 * coordinates). `color` paints the peg and its cap the colour of the shutter it takes.
 */
function pegParts(at: Vec3, rod: number, color?: string): PartDef[] {
  const [x, y] = at, z1 = ZL - ZR + 0.06;
  const paint = color ? { color } : {};
  return [
    part.box([0.03, rod, 0.03], { at: [x, y + rod / 2, 0] }),
    part.box([PEG, PEG, z1], { at: [x, y, z1 / 2], ...paint }),
    part.box([0.07, PEG, 0.01], { at: [x, y, z1 - 0.005], ...paint }),
  ];
}

/** A shutter: an eye round the peg, a strap, and a plate down to `bottom` with one hole `drop` under the eye, framed by a ring. */
function shutter(drop: number, bottom: number): PartDef[] {
  const a = HOLE / 2, g = RING / 2, w = PLATE_W / 2;
  const c = a * (1 - trig.tan(Math.PI / 8)); // corners cut off the square bore make it an octagon
  const ring = { color: '#4b4660' };
  const corner = (sz: number, sy: number) => part.hull(
    [[sz * a, sy * a], [sz * (a - c), sy * a], [sz * a, sy * (a - c)]].flatMap(([z, y]) =>
      [-RING_T / 2, RING_T / 2].map((x): Vec3 => [x, y, z])),
    { at: [0, -drop, 0], ...ring },
  );
  const parts = [
    part.box([0.074, 0.02, 0.04], { at: [0, PEG / 2 + 0.01, 0] }),
    part.box([0.012, 0.085, 0.04], { at: [-0.031, -0.0075, 0] }),
    part.box([0.012, 0.085, 0.04], { at: [0.031, -0.0075, 0] }),
    part.box([0.074, 0.02, 0.04], { at: [0, -0.06, 0] }),
    part.box([0.02, 0.04, 0.04], { at: [0, -0.08, 0] }),
    // The plate round the hole: above, below and either side.
    part.box([PLATE_T, PLATE_TOP + drop - g, PLATE_W], { at: [0, (PLATE_TOP - drop + g) / 2, 0] }),
    part.box([PLATE_T, -bottom - drop - g, PLATE_W], { at: [0, (bottom - drop - g) / 2, 0] }),
    part.box([PLATE_T, RING, w - g], { at: [0, -drop, -(w + g) / 2] }),
    part.box([PLATE_T, RING, w - g], { at: [0, -drop, (w + g) / 2] }),
    // The ring.
    part.box([RING_T, g - a, RING], { at: [0, -drop + (a + g) / 2, 0], ...ring }),
    part.box([RING_T, g - a, RING], { at: [0, -drop - (a + g) / 2, 0], ...ring }),
    part.box([RING_T, HOLE, g - a], { at: [0, -drop, -(a + g) / 2], ...ring }),
    part.box([RING_T, HOLE, g - a], { at: [0, -drop, (a + g) / 2], ...ring }),
    corner(1, 1), corner(-1, 1), corner(1, -1), corner(-1, -1),
  ];
  // Drawn slats and a border, on both faces.
  for (const sx of [-1, 1]) {
    const x = sx * (PLATE_T / 2 + 0.002);
    for (const y of [PLATE_TOP - 0.02, bottom + 0.02]) parts.push(part.box([0.004, 0.04, PLATE_W], { at: [x, y, 0], color: '#f4efe6', visualOnly: true }));
    for (const z of [-w + 0.02, w - 0.02]) parts.push(part.box([0.004, PLATE_TOP - bottom, 0.04], { at: [x, (PLATE_TOP + bottom) / 2, z], color: '#f4efe6', visualOnly: true }));
  }
  return parts;
}

export default defineRoom<Variant>({
  id: 'one-cable-two-shutters',
  number: 92,
  title: 'Shutter hangers',
  group: 'Light and mirrors',
  abilities: ['quantitative-reasoning'],
  goal: 'Shine the lamp through both shutters onto the target, each shutter hanging on a peg of its own colour.',
  notes: 'One cable runs from the left hanger up over the drum and down to the right hanger; the drum holds wherever it is left. The left hanger\'s teal pegs take only the teal shutter, the right hanger\'s yellow pegs only the yellow one; a shutter set down by its hanger goes onto the free peg nearest where it is put.',
  palette: 'twilight',
  size: [5.8, 3, 6],
  spawn: { at: [-2.4, 1.5], look: [-0.1, 1.0, ZL] },
  dressing: { rug: false },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'teal shutter' },
    { put: 'teal shutter', at: [-HX + pegAt(-1, v.pegs.teal)[0], P0 + v.pegs.teal * rise(-1) + PEG / 2, ZL] },
    { take: 'yellow shutter' },
    { put: 'yellow shutter', at: [HX + pegAt(1, v.pegs.yellow)[0], P0 + v.pegs.yellow * rise(1) + PEG / 2, ZL] },
    { click: 'crank', times: v.clicks },
  ],
  build(r, v) {
    // The frame: two rails for each hanger, a top beam over them, the pulleys and the drum's bracket.
    const frameParts: PartDef[] = [part.box([2 * (HX + RAIL) + 0.2, 0.1, 0.08], { at: [0, TOP, ZR] })];
    for (const s of [-1, 1]) {
      for (const d of [-1, 1]) {
        const x = s * HX + d * RAIL;
        frameParts.push(part.box([0.04, TOP - 0.05, 0.04], { at: [x, (TOP - 0.05) / 2, ZR] }));
        frameParts.push(part.box([0.12, 0.03, 0.24], { at: [x, 0.015, ZR] }));
      }
      // The pulley over each hanger: its outer rim stands over the hanger's centre, so the cable hangs straight.
      const px = s * (HX - PULLEY_R);
      frameParts.push(part.cylinder(PULLEY_R, 0.04, { at: [px, PULLEY_Y, ZR], rot: [90, 0, 0], color: IRON }));
      frameParts.push(part.cylinder(PULLEY_R - 0.015, 0.046, { at: [px, PULLEY_Y, ZR], rot: [90, 0, 0], color: '#4b4660', visualOnly: true }));
      for (const dz of [-0.03, 0.03]) frameParts.push(part.box([0.04, TOP - 0.05 - PULLEY_Y + 0.02, 0.012], { at: [px, (TOP - 0.05 + PULLEY_Y - 0.02) / 2, ZR + dz] }));
    }
    // The drum's bracket, down from a cleat on the back of the top beam to behind the drum, and the stub of the drum's
    // axle out of it.
    frameParts.push(part.box([0.06, TOP - DRUM_Y, 0.02], { at: [0, (TOP + DRUM_Y) / 2, ZR - 0.085] }));
    const cleatBack = ZR - 0.098, cleatFront = ZR - 0.035;
    frameParts.push(part.box([0.08, 0.09, cleatFront - cleatBack], { at: [0, TOP, (cleatBack + cleatFront) / 2], visualOnly: true }));
    frameParts.push(part.cylinder(0.015, 0.025, { at: [0, DRUM_Y, ZR - 0.0725], rot: [90, 0, 0], color: IRON, visualOnly: true }));
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, parts: frameParts });

    // The drum, its crank 30 degrees and 5 cm of cable a click. Its motor holds one shutter's weight on one side
    // twice over and is no stronger, so it never pays out or stops the cable faster than a hanger can follow.
    const spokes = [0, 60, 120].map((a) => part.box([0.3, 0.025, 0.006], { at: [0, 0, 0.073], rot: [0, 0, a], color: '#4b4660', visualOnly: true }));
    const drum = r.body({
      name: 'drum', at: [0, DRUM_Y, ZR], mass: 2, role: 'worked',
      parts: [
        part.cylinder(DRUM_R, 0.11, { rot: [90, 0, 0] }),
        part.cylinder(0.17, 0.02, { at: [0, 0, 0.06], rot: [90, 0, 0] }),
        part.cylinder(0.17, 0.02, { at: [0, 0, -0.06], rot: [90, 0, 0] }),
        part.cylinder(DRUM_R + 0.006, 0.1, { rot: [90, 0, 0], color: '#3d3a4f', visualOnly: true }),
        ...spokes,
      ],
    });
    const winch = r.hinge(frame, drum, {
      at: [0, DRUM_Y, ZR], axis: [0, 0, -1],
      stops: Array.from({ length: HIGH - LOW + 1 }, (_, i) => (LOW + i) * PITCH), start: -LOW,
      stiffness: 400, damping: 100, maxForce: 6,
      handle: { name: 'crank', at: [0, 0, 0.07], normal: [0, 0, 1] },
    });

    // The hangers: a crossbar riding between two rails, three drop rods of stepped length, a peg on each, painted
    // the colour of the shutter it takes.
    const hanger = (s: -1 | 1, name: string, color: string) => {
      const parts: PartDef[] = [
        part.box([2 * RAIL - 0.06, 0.06, 0.05]),
        part.box([0.08, 0.14, 0.07], { at: [-RAIL, 0, 0] }),
        part.box([0.08, 0.14, 0.07], { at: [RAIL, 0, 0] }),
        part.box([0.05, 0.04, 0.05], { at: [0, 0.05, 0], color: IRON }),
      ];
      for (let i = 0; i < 3; i++) {
        const at = pegAt(s, i);
        parts.push(...pegParts(at, -at[1] - 0.03, color));
      }
      const b = r.body({ name, at: [s * HX, CROSS, ZR], mass: 4, role: 'cargo', color: HANGER, linearDamping: 1.5, angularDamping: 1, parts });
      r.slide(frame, b, { at: [s * HX, CROSS, ZR], axis: [0, 1, 0], limits: [-0.3, 0.3], friction: 4 });
      return b;
    };
    const left = hanger(-1, 'left hanger', TEAL);
    const right = hanger(1, 'right hanger', YELLOW);

    // The cable: from the left hanger up over its pulley, over the drum, and down over the other pulley to the right
    // hanger. It is two cables meeting over the drum, one wound in as the other pays out.
    const strand = (s: -1 | 1, b: BodyRef, radius: number) => r.cable({
      points: [
        [frame, [0, OVER, ZR]],
        [frame, [s * (HX - PULLEY_R), OVER, ZR]],
        [frame, [s * HX, PULLEY_Y, ZR]],
        [b, [s * HX, CROSS + 0.07, ZR]],
      ],
      drum: { joint: winch, radius },
    });
    strand(-1, left, DRUM_R);
    strand(1, right, -DRUM_R);

    // The racks, by the target and by the lamp, their pegs half a click lower than the hangers' bottom pegs start.
    const rack = r.body({ name: 'rack', at: [0, 0, ZR], fixed: true, parts: rackParts({ pegs: RACK_PEGS }) });
    const lampRack = r.body({ name: 'lamp rack', at: [0, 0, ZR], fixed: true, parts: rackParts({ pegs: LAMP_RACK_PEGS }) });

    // A shutter goes down only on a peg, never loose: so it is always on its own pegs, on a rack or in the hand.
    const shutterBody = (name: string, x: number, drop: number, bottom: number, color: string) => r.body({
      name, at: [x, RACK_Y + 0.003, ZL], mass: 3, carry: true, seatsOnly: 'strict', color, friction: 0.8,
      linearDamping: 0.6, angularDamping: 3, parts: shutter(drop, bottom),
    });
    const yellow = shutterBody('yellow shutter', RACK[0], v.drop.yellow, BOTTOM_YELLOW, YELLOW);
    const teal = shutterBody('teal shutter', RACK[1], v.drop.teal, BOTTOM_TEAL, TEAL);
    const shutters = [teal, yellow];

    // Each hanger's pegs take only the shutter of their colour.
    const pegs = (b: BodyRef, s: -1 | 1, takes: BodyRef): SeatRef[] => [0, 1, 2].map((i) => {
      const at = pegAt(s, i);
      return r.seat({ name: `${s < 0 ? 'left' : 'right'} peg ${i + 1}`, body: b, at: [s * HX + at[0], CROSS + at[1], ZL], attach: 'weld', accepts: [takes] });
    });
    pegs(left, -1, teal);
    pegs(right, 1, yellow);
    RACK_PEGS.forEach((x, i) => r.seat({ name: `rack peg ${i + 1}`, body: rack, at: [x, RACK_Y, ZL], attach: 'weld', accepts: shutters }));
    LAMP_RACK_PEGS.forEach((x, i) => r.seat({ name: `lamp rack peg ${i + 1}`, body: lampRack, at: [x, RACK_Y, ZL], attach: 'weld', accepts: shutters }));

    // The lamp by the left wall, and the target in its hood on the right wall.
    r.emitter({ name: 'lamp', at: [-2.7, LIGHT, ZL], dir: [1, 0, 0] });
    r.body({ at: [-2.88, LIGHT, ZL], fixed: true, parts: [part.box([0.04, 0.3, 0.3]), part.box([0.12, 0.04, 0.06], { at: [0.06, -0.06, 0] })] });
    const target = r.receiver({ name: 'target', at: [2.72, LIGHT, ZL], facing: [-1, 0, 0] });
    r.body({
      at: [2.66, LIGHT, ZL], fixed: true, color: IRON,
      parts: [
        part.box([0.44, 0.03, 0.4], { at: [0, 0.2, 0] }),
        part.box([0.03, 0.4, 0.4], { at: [0.215, 0, 0] }),
        part.box([0.44, 0.4, 0.03], { at: [0, 0, 0.2] }),
        part.box([0.44, 0.4, 0.03], { at: [0, 0, -0.2] }),
      ],
    });

    // A shutter on a rack always stops the light, and one can be nowhere else but on its own pegs or in the hand: so
    // the target lit with neither in the hand means both are hung on their own pegs.
    const handEmpty: Check = (sim) => sim.held() === null;
    r.goal(target.lit, handEmpty);
  },
});
