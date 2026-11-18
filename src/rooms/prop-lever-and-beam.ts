//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Prop, lever and beam: an oak beam lies level on a stone post and a loose prop. A gripper drives a rod into a
// lever that draws the prop out, and the beam tips onto whatever has been set under it.
//
// The beam (1.9 m, 9 kg) rests on two supports 0.3 m tall: a fixed stone post under its right part and the prop, a
// slick block half under its left end, in a slick channel that lets it slide only toward the player. Clear guides
// either side of the beam's right end keep it square. Behind the prop a bar lies level on an upright pivot, free to
// turn: its long arm runs 0.8 m right to the prop's back face, its short arm 0.25 m left, just behind the far end of
// a wooden push rod lying on the floor between the jaws of a gripper. The gripper's carriage runs on a floor track
// toward the player, its crosspiece rises on it, and its two jaws close together, the last stop gripping the rod by
// friction. A kerb lies across the floor behind the rod's end, under the bar. Held low, the rod butts the kerb; held
// at the top it rides over the bar; held at the middle stop it clears the kerb and meets the short arm. Driven one
// station away from the player, it turns the bar: the long arm swings toward the player and shoves the prop out, and
// the beam tips about the post's left edge until its underside meets whatever stands under it.
//
// Three stone brackets stand under the beam, a catcher's far edge 0.5, 0.75 and 1.0 m from the post's edge on them,
// and two catcher blocks, a short one and a tall one (21 cm), wait on a pallet in front. The beam tips until its
// underside meets the top of the catcher under it, so it ends as steep as that top's drop below the level beam's
// underside over its run from the post's edge: the same drop over a shorter run is steeper. The ghost asks for 9
// degrees, a drop of 8 cm at the first bracket, 12 cm at the second or 16 cm at the third. With no catcher the beam's
// end lands on the channel at 12.8 degrees. Nothing puts the prop back but the reset, and the beam only goes down: a
// catcher fits under it only where it would hold the beam steeper than it lies, and taking out the catcher it rests
// on lets it down onto the next or onto the channel. So a beam the tall catcher has caught still leaves room for the
// short one on any other bracket, and taking the tall one out lets the beam down onto it. But once the short catcher
// has caught the beam the try is decided, since the tall one holds the beam shallower than the short one does on any
// bracket and so no longer fits under it.
//
// Variants: the short catcher's height and the brackets' heights change, and with them the bracket the short catcher
// must stand on. The beam, prop, gripper, tall catcher, the brackets' places and the ghost are the same in all three.
// As the beam settles, in degrees, for each catcher on the brackets nearest the post first (12.8 where the catcher
// stands too low to catch the beam and its end lands on the channel):
//   v0  short 15 cm, brackets 7, 7, 7 cm   short 9.2, 6.1, 4.6     tall 2.4, 1.6, 1.2   the short on the first
//   v1  short 13 cm, brackets 5, 5, 7 cm   short 12.8, 9.1, 5.7    tall 4.6, 3.1, 1.2   the short on the second
//   v2  short 7 cm, brackets 7, 7, 7 cm    short 12.8, 12.1, 9.1   tall 2.4, 1.6, 1.2   the short on the third
// In v0 the short catcher drops 8 cm on any bracket, so it goes on the one nearest the post, not under the falling end.
// In v1 the short catcher is 2 cm shorter and the first two brackets 2 cm lower, so it drops 12 cm on either: on the
// first the beam falls past it onto the channel, and on the second, 0.75 m out, it gives the slope of 8 cm over 0.5; on
// the third it drops 10 cm over 1 m. In v2 the short catcher is squat and drops 16 cm on any bracket: on the first the
// beam falls past it, on the second it ends at 12 degrees, and only 1 m out, under the falling end, does it give the
// ghost's slope. So v0's answer, and the rule that the nearest bracket tips the beam steepest, overshoot in v1 and v2,
// and the place a falling thing is ordinarily caught is right only in v2. Every placement but the answer leaves the
// beam 2.9 degrees or more off the ghost, against the goal's 1.5, and the beam caught 0.75 or 1 m out settles as surely
// as at 0.5. Played in the others, v0's answer leaves the beam on the channel (v1 and v2), v1's at 6.1 (v0) or 12.1
// (v2) degrees, and v2's at 4.6 (v0) or 5.7 (v1). And no answer lies on the way to another: every answer is the short
// catcher, the tall one fits on every bracket in every variant and holds the beam shallower than the short one
// anywhere, so in every variant the short catcher takes the beam at the same moment (the prop drawn with the tall one
// out of the way, or the tall one taken out), from whichever bracket it then stands on, and the try is decided there. A
// player tells the variants apart by the short catcher's height beside the tall one's and the brackets' heights, or
// cheaply and undoably before the prop is drawn, by setting the short catcher on a bracket and seeing whether its top
// meets the ghost's underside at its far edge: in v1 it stands 4 cm under it on the first bracket and meets it on the
// second.
//
// Why it is built so. A catcher goes only into a bracket or a place on the pallet, welded there, so it always stands
// square in one of a few places: set on the floor between the outer brackets the short catcher could give the
// ghost's tilt too, and nudged along a bracket it would give any tilt. So the catchers are strict (`seatsOnly:
// 'strict'`), not even set down on the floor, where other seat-only pieces may go: laid on its side on the floor under
// the beam, about (0.08, -1.6), the short catcher would open all three variants. The post stands 0.65 m from the
// beam's right end, so that the beam's middle is 25 cm from the post's edge and the nearest catcher's edge 50 cm: the
// beam lands well inside its two supports, rocks once and settles back onto the post. The prop is pushed square by
// its channel, since the bar's end meets it off its middle and a free block would spin away; and the bar's end meets
// the half of the prop beyond the beam's end, so the bar never swings in under the falling beam. The rod is gripped
// at its middle, so it hangs level, and hard enough that it never slips when it butts the kerb. However quickly the
// jaws, crosspiece and carriage are clicked, the rod is gripped square and clears the kerb: the jaws shut in about a
// tenth of a second, by when the crosspiece has risen 3 or 4 cm; the middle stop lifts the rod 18 cm, so a grip taken
// so far up the rise still leaves it well over the kerb and square on the short arm; and the rod's end lies 10 cm
// short of the kerb, so the crosspiece has lifted it clear before the carriage brings it there. The room asks the
// engine to work harder each step (pgsIterations), as a load gripped by friction on a travelling carriage needs.

import { defineRoom, part } from '../core/builder.ts';
import type { SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const ZB = -1.6; // the beam's line across the back of the room
const XL = -0.3; // the beam's left end
const BL = 1.9, BH = 0.12, BD = 0.1; // the beam
const SUP = 0.3; // the supports' height
const POST_W = 0.1;
const PX = XL + BL - 0.65 - POST_W / 2; // the post's left edge, the edge the beam tips about
const SLAB = 0.02; // the slick flag the prop slides on
const STONE = '#a29d92';

// The prop: 0.2 m along the beam, 0.42 m deep, its back face 3 cm behind the beam's, half of it past the beam's end.
const PROP_X = XL;
const PROP_BACK = ZB - BD / 2 - 0.03;

// The bar: a level lever on an upright pivot behind the prop.
const BAR_Y = 0.25, BAR_T = 0.05;
const LONG = 0.8, SHORT = 0.25;
const ZBAR = PROP_BACK - 0.002 - BAR_T / 2;
const PIVOT_X = XL - 0.02 - LONG; // the long arm ends against the prop's back face, just short of the beam's end

// The push rod, and the kerb behind it.
const ROD_L = 1.2, ROD_H = 0.26, ROD_W = 0.06;
const XR = PIVOT_X - 0.21; // the rod's line: its inner edge meets the short arm 0.18 m out from the pivot
const ROD_END = ZBAR + BAR_T / 2 + 0.12; // its far end, 12 cm in front of the short arm
const ZJ = ROD_END + ROD_L / 2; // the jaws grip it at its middle
const KERB = 0.08;

// The gripper.
const STATION = 0.24;
const MAST = 0.42; // the carriage's masts, either side of the rod's line
const CROSS_Y = 0.4; // the crosspiece at its lowest
const LIFTS = [0, 0.18, 0.4];
const JAW_Y = 0.16, JAW_H = 0.28; // a jaw's plate, at the lowest stop: from 2 cm off the floor to above the rod
const JAW_OPEN = 0.2; // each jaw's inner face, out from the rod's middle, open
const SQUEEZE = 0.02; // closed, each jaw's face stands this far inside the rod's side

// The brackets: on each, a catcher's far edge stands 0.5, 0.75 or 1.0 m left of the post's left edge.
const CW = 0.1, CD = 0.16; // a catcher's footprint
const BRACKET_H = 0.07; // every bracket's height in v0, which the ghost is drawn from
const BRACKETS = [0.5, 0.75, 1.0].map((d) => PX - d + CW / 2);
const SHORT_H = 0.15, TALL_H = 0.21; // the catchers in v0; the ghost is drawn from the short one

// The variants: the short catcher's height, the brackets' heights (nearest the post first), and the bracket the short
// catcher leaves the beam in the ghost from.
type Variant = { short: number; brackets: readonly [number, number, number]; bracket: 0 | 1 | 2 };
const VARIANTS: readonly Variant[] = [
  { short: SHORT_H, brackets: [BRACKET_H, BRACKET_H, BRACKET_H], bracket: 0 },
  { short: 0.13, brackets: [0.05, 0.05, BRACKET_H], bracket: 1 },
  { short: 0.07, brackets: [BRACKET_H, BRACKET_H, BRACKET_H], bracket: 2 },
];
const PALLET_X = 0.6, PALLET_Z = ZB + 0.95, PALLET_H = 0.04;
const HOME = [PALLET_X - 0.15, PALLET_X + 0.15];

export default defineRoom<Variant>({
  id: 'prop-lever-and-beam',
  number: 147,
  title: 'Prop, lever and beam',
  group: 'Cranes and grippers',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Leave the beam at rest in its outline.',
  notes: 'The carriage runs along its track, the crosspiece rises on it, and the jaws open and close together; closed all the way, they grip the rod. The bar turns freely on its post. A catcher stands only on a bracket or on the pallet.',
  palette: 'meadow',
  size: [7, 3, 6],
  spawn: { at: [-0.4, 1.3], look: [-0.35, 0.25, ZB + 0.1] },
  physics: { pgsIterations: 12 },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'short catcher' },
    { put: 'short catcher', at: [BRACKETS[v.bracket], v.brackets[v.bracket], ZB] },
    { click: 'right jaw', times: 3 },
    { click: 'crosspiece', times: 1 },
    { click: 'carriage', times: -1 },
  ],
  build(r, v) {
    // The beam on its post and the prop.
    const beam = r.box({ name: 'beam', at: [XL + BL / 2, SUP + BH / 2, ZB], size: [BL, BH, BD], mass: 9, friction: 0.6, color: '#c99d5f' });
    r.box({ name: 'post', at: [PX + POST_W / 2, SUP / 2, ZB], size: [POST_W, SUP, 0.22], fixed: true, friction: 1, color: STONE });
    // The channel: a slick flag with a low rail either side of the prop and a stop across its front end.
    const CH0 = PROP_BACK - 0.06, CH1 = ZB + 0.75;
    r.body({
      name: 'channel', at: [PROP_X, 0, (CH0 + CH1) / 2], fixed: true, friction: 0, color: '#ddd5c4',
      parts: [
        part.box([0.3, SLAB, CH1 - CH0], { at: [0, SLAB / 2, 0] }),
        ...[-1, 1].map((s) => part.box([0.03, 0.03, CH1 - CH0], { at: [s * (0.1 + 0.004 + 0.015), SLAB + 0.015, 0] })),
        part.box([0.3, 0.06, 0.03], { at: [0, SLAB + 0.03, (CH1 - CH0) / 2 - 0.015] }),
      ],
    });
    r.box({
      name: 'prop', at: [PROP_X, SLAB + (SUP - SLAB) / 2, PROP_BACK + 0.21], size: [0.2, SUP - SLAB, 0.42],
      mass: 1.5, friction: 0, linearDamping: 2, color: 2,
    });
    // Clear guides either side of the beam's right end.
    r.body({
      name: 'guides', at: [XL + BL - 0.15, 0, ZB], fixed: true, role: 'glass', friction: 0,
      parts: [-1, 1].map((s) => part.box([0.4, 0.62, 0.02], { at: [0, 0.31, s * (BD / 2 + 0.002 + 0.01)] })),
    });

    // The bar on its pivot post, free to turn: its short arm pushed back, its long arm swings toward the player. It
    // cannot swing back past where it starts.
    const pivot = r.body({
      name: 'pivot post', at: [PIVOT_X, 0, ZBAR], fixed: true, color: STONE,
      parts: [part.cylinder(0.035, BAR_Y - BAR_T / 2, { at: [0, (BAR_Y - BAR_T / 2) / 2, 0] }), part.box([0.16, 0.02, 0.16], { at: [0, 0.01, 0] })],
    });
    const bar = r.body({
      name: 'bar', at: [PIVOT_X, BAR_Y, ZBAR], mass: 1.5, friction: 0.5, role: 'worked',
      parts: [
        part.box([LONG + SHORT, BAR_T, BAR_T], { at: [(LONG - SHORT) / 2, 0, 0] }),
        part.cylinder(0.03, 0.02, { at: [0, BAR_T / 2 + 0.01, 0], visualOnly: true, color: '#3c3a36' }),
      ],
    });
    r.hinge(pivot, bar, { at: [PIVOT_X, BAR_Y, ZBAR], axis: [0, 1, 0], limits: [-1.1, 0.02], friction: 1.5 });

    // The kerb behind the rod's end, under the bar's short arm.
    const k0 = ZBAR - BAR_T / 2 - 0.005, k1 = ROD_END - 0.1;
    r.box({ name: 'kerb', at: [XR - 0.13, KERB / 2, (k0 + k1) / 2], size: [0.54, KERB, k1 - k0], fixed: true, color: STONE });

    // The push rod, lying between the jaws.
    r.box({ name: 'push rod', at: [XR, ROD_H / 2, ZJ], size: [ROD_W, ROD_H, ROD_L], mass: 3, friction: 0.8, color: '#9b7146' });

    // The gripper: a carriage on a floor track, a crosspiece that rises between its masts, and two jaws.
    r.body({
      name: 'track', at: [XR, 0, ZJ + 0.14], fixed: true, color: '#ddd5c4',
      parts: [-1, 1].map((s) => part.box([0.05, 0.03, 1.18], { at: [s * MAST, 0.015, 0] })),
    });
    const TOP = 0.95;
    const carriage = r.body({
      name: 'carriage', at: [XR, TOP / 2, ZJ], mass: 10, role: 'worked',
      parts: [
        ...[-1, 1].flatMap((s) => [
          part.box([0.06, 0.05, 0.3], { at: [s * MAST, 0.06 - TOP / 2, 0] }),
          part.box([0.04, TOP - 0.06, 0.04], { at: [s * MAST, 0.03, 0] }),
        ]),
        part.box([2 * MAST + 0.04, 0.05, 0.05], { at: [0, TOP / 2 - 0.025, 0] }),
      ],
    });
    // Stations: one away from the player, the start, and two toward the player.
    r.slide(r.room, carriage, {
      at: [XR, TOP / 2, ZJ], axis: [0, 0, 1], stops: [-STATION, 0, STATION, 2 * STATION], start: 1,
      stiffness: 2000, damping: 3000, maxForce: 100, handle: { name: 'carriage', at: [MAST, 0.06 - TOP / 2, 0.15], normal: [0, 0, 1] },
    });
    const cross = r.body({
      name: 'crosspiece', at: [XR, CROSS_Y, ZJ], mass: 4, role: 'worked',
      parts: [
        part.box([2 * MAST - 0.06, 0.05, 0.08]),
        ...[-1, 1].map((s) => part.box([0.08, 0.07, 0.08], { at: [s * MAST, 0, 0], visualOnly: true })),
      ],
    });
    r.slide(carriage, cross, {
      at: [XR, CROSS_Y, ZJ], axis: [0, 1, 0], stops: LIFTS, start: 0,
      stiffness: 15000, damping: 10000, maxForce: 300, handle: { name: 'crosspiece', at: [0.2, 0, 0.04], normal: [0, 0, 1] },
    });
    const hang = CROSS_Y - 0.025 - (JAW_Y + JAW_H / 2);
    const jaw = (side: -1 | 1, name: string) => r.body({
      name, at: [XR + side * (JAW_OPEN + 0.015), JAW_Y, ZJ], mass: 0.8, friction: 0.8, role: 'worked',
      parts: [part.box([0.03, JAW_H, 0.2]), part.box([0.03, hang, 0.05], { at: [0, JAW_H / 2 + hang / 2, 0] })],
    });
    const tune = { stiffness: 8000, damping: 400, maxForce: 200 };
    // Each jaw's stops: open, two openings that leave the rod free, and closed on it.
    const closing = [0, 0.09, 0.15, JAW_OPEN - ROD_W / 2 + SQUEEZE];
    const left = r.slide(cross, jaw(-1, 'left jaw'), {
      at: [XR - JAW_OPEN - 0.015, JAW_Y, ZJ], axis: [1, 0, 0], stops: closing, ...tune,
      handle: { name: 'left jaw', at: [-0.015, 0.06, 0], normal: [-1, 0, 0] },
    });
    r.slide(cross, jaw(1, 'right jaw'), {
      at: [XR + JAW_OPEN + 0.015, JAW_Y, ZJ], axis: [1, 0, 0], stops: closing.map((x) => -x), with: left, ...tune,
      handle: { name: 'right jaw', at: [0.015, 0.06, 0], normal: [1, 0, 0] },
    });

    // The catchers, on a pallet in front; the brackets under the beam.
    const catcher = (name: string, h: number, x: number, mass: number, color: number) => r.body({
      name, at: [x, PALLET_H, PALLET_Z], mass, friction: 1, carry: true, seatsOnly: 'strict', color,
      parts: [part.box([CW, h, CD], { at: [0, h / 2, 0] })],
    });
    const shortC = catcher('short catcher', v.short, HOME[0], 2.5, 0);
    const tallC = catcher('tall catcher', TALL_H, HOME[1], 3, 3);
    const catchers = [shortC, tallC];
    // A low drawn rim round the place a catcher stands, on each bracket and twice on the pallet.
    const rim = (x: number, y: number) => [
      ...[-1, 1].map((s) => part.box([0.012, 0.014, CD + 0.032], { at: [x + s * (CW / 2 + 0.01), y + 0.007, 0], visualOnly: true })),
      ...[-1, 1].map((s) => part.box([CW + 0.032, 0.014, 0.012], { at: [x, y + 0.007, s * (CD / 2 + 0.01)], visualOnly: true })),
    ];
    BRACKETS.forEach((x, i) => {
      const h = v.brackets[i];
      const b = r.body({
        name: `bracket ${i + 1}`, at: [x, 0, ZB], fixed: true, color: STONE,
        parts: [part.box([CW + 0.03, h, CD + 0.06], { at: [0, h / 2, 0] }), ...rim(0, h)],
      });
      r.seat({ name: `bracket seat ${i + 1}`, body: b, at: [x, h, ZB], accepts: catchers, attach: 'weld' });
    });
    const pallet = r.body({
      name: 'pallet', at: [PALLET_X, 0, PALLET_Z], fixed: true, color: '#7d5f40',
      parts: [part.box([0.6, PALLET_H, 0.3], { at: [0, PALLET_H / 2, 0] }), ...HOME.flatMap((x) => rim(x - PALLET_X, PALLET_H))],
    });
    r.seat({ name: 'pallet seat 1', body: pallet, at: [HOME[0], PALLET_H, PALLET_Z], accepts: catchers, attach: 'weld', holding: shortC });
    r.seat({ name: 'pallet seat 2', body: pallet, at: [HOME[1], PALLET_H, PALLET_Z], accepts: catchers, attach: 'weld', holding: tallC });

    // The ghost: the beam tipped about the post's left edge, its underside 8 cm down at 0.5 m out from it.
    const t = trig.atan2(SUP - BRACKET_H - SHORT_H, 0.5);
    const [dx, dy] = [XL + BL / 2 - PX, BH / 2];
    r.goal(r.outline(beam, {
      at: [PX + dx * trig.cos(t) - dy * trig.sin(t), SUP + dx * trig.sin(t) + dy * trig.cos(t), ZB],
      rot: [0, 0, (t * 180) / Math.PI], angle: 1.5, vertical: 0.02,
    }));
  },
});
