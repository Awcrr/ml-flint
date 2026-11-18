//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crossing trestles: two timber beams to lay level across fixed pedestals, one passing over the other.
//
// The lower beam's outline runs across the room; the upper one crosses it at 60 degrees, a hand's breadth
// higher. Each beam end has a fixed pedestal under it, and every pedestal falls short of its beam, so each gap
// has to be packed with props from the row by the wall: a slender post (36 cm), three thin wide blocks (18 cm),
// a tall wide block (54 cm) and a middling wide block (27 cm). The upper beam's near end stands on a slim
// column right beside the lower beam, so close that only the post fits up there next to it: any wide block on
// the column runs into the lower beam. One of the three wide pedestals falls short by exactly the post's
// height too, and the post is the first thing that fits it. The post has to be saved for the column, and that
// gap built from two thin blocks instead; of the other two gaps, one takes a thin block and one the tall
// block. The middling block fits nowhere.
//
// Variants: which wide pedestal falls short by the post's height, and so which stack each pedestal takes. The
// outlines, the column and the props are the same in all three; only the wide pedestals' heights change, the
// same three gaps going round the three pedestals:
//         lower left        lower right       upper far
//     v0  two thin (36 cm)  one thin (18 cm)  tall (54 cm)   the post's trap on the left
//     v1  tall              two thin          one thin       the trap on the right
//     v2  one thin          tall              two thin       the trap at the far end, as tall as the column
// Each answer is the post on the column and the thin blocks and the tall block on the pedestals, and every
// pedestal's stack differs between any two variants, by 18 or 36 cm. So one variant's answer played in another
// leaves a beam resting 8 to 18 cm below its outline, or kept out of it by a stack too tall, and never both beams
// in place; and since the answers differ at all three pedestals, none is passed through on the way to another.
// A player tells them apart by looking, at how deep each pedestal's gap is under its outline (one, two or three
// thin blocks), or by trying: a stack too tall keeps its beam out, and one short of its gap leaves the beam low
// at that end. The nearest, 4 cm short (the post on its side for a thin block, or with a thin block for two),
// tilts it at least 1.4 degrees and sinks its middle at least 1.7 cm, and the middling block for two thin ones
// 2.6 degrees and 3.4 cm, against the goal's 1.2 degrees and 1.5 cm.
//
// Every prop but the post is a multiple of 9 cm tall whichever way it lies, while each beam and every pedestal top
// stands an odd multiple of 4.5 cm above the floor, and the upper beam clears the lower by 13 cm, less than the
// thinnest prop. So no stack of the other props on the floor or on the lower beam comes within 4.5 cm of holding a
// beam level, and on the pedestals every wrong stack of them misses by 9 cm or more. The post is 36 cm upright and
// 14 cm on its side. On its side in a pedestal's stack it leaves the stack 4 cm or more off; laid on the lower beam
// where the beams cross, it holds the upper beam 3.5 to 4 mm high and within 0.35 degrees of level, inside the
// goal, in every variant: a second answer, the post lying there instead of standing on the column, the post-high
// gap still built from two thin blocks. A beam set down anywhere near an outline lays itself in it, as if carried
// over and lowered onto its trestles; whether it stays there is up to what stands under its ends. The beams lie on
// the floor along the left wall, so each goes in only turned to run along its outline, within 40 degrees (BEAM_TURN):
// which way a beam runs plays no part in the heights, and a plain seat's 20 degrees, two or three turns of 15, would
// refuse beams at 30 degrees off. The upper outline runs 30 degrees off the beams as they lie, so a beam
// goes into it as it lies; the lower one, square to them, takes a beam turned.

import { all, any, defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { SolutionStep } from '../core/types.ts';

const BEAM: Vec3 = [2.2, 0.14, 0.2]; // length, height, width
const BEAM_TURN = 40; // how far (degrees) a beam may be carried off running along its outline and still go in
const LOW = 0.675; // the lower beam's underside
const HIGH = 0.945; // the upper beam's underside: 13 cm clear over the lower beam
const Z_LOW = -0.3; // the lower beam runs along x here
const PED = 0.45; // the square pedestals and wide blocks
const PED_X = 0.85; // lower pedestals' centres either side of the middle
const CROSS = 60; // degrees between the beams in plan
// The upper beam: along u, its near end on the column, which stands this far in front of the lower beam's
// centreline; the near support is 15 cm in from the beam's end, the far one 20 cm in from the other end.
const COLUMN_OFF = 0.215;
const COLUMN = 0.14;
const CROSS_X = -0.2; // where the centrelines cross
const NEAR_IN = 0.15;
const FAR_IN = 0.2;
const POST: Vec3 = [0.14, 0.36, 0.14];
const THIN = 0.18, TALL = 0.54, ODD = 0.27;

const rad = (CROSS * Math.PI) / 180;
const U: [number, number] = [trig.cos(rad), -trig.sin(rad)]; // the upper beam's direction (x, z), away from the player
const along = (p: [number, number], t: number): [number, number] => [p[0] + U[0] * t, p[1] + U[1] * t];
const NEAR = along([CROSS_X, Z_LOW], -COLUMN_OFF / trig.sin(rad));
const FAR = along(NEAR, BEAM[0] - NEAR_IN - FAR_IN);
const UPPER_MID = along(NEAR, BEAM[0] / 2 - NEAR_IN);

const LOWER_AT: Vec3 = [0, LOW + BEAM[1] / 2, Z_LOW];
const UPPER_AT: Vec3 = [UPPER_MID[0], HIGH + BEAM[1] / 2, UPPER_MID[1]];
const UPPER_ROT: Vec3 = [0, CROSS, 0];

// The column's top: the post's height short of the upper beam, in every variant.
const COLUMN_TOP = HIGH - POST[1];

// The wide props an answer's stacks are built from, and how tall each stands.
const STANDS = { 'thin block 1': THIN, 'thin block 2': THIN, 'thin block 3': THIN, 'tall block': TALL } as const;
type WideProp = keyof typeof STANDS;
/**
 * A version of the room: what stands on each wide pedestal in the answer, from the bottom up. Each pedestal is built
 * short of its beam by that stack's height, so the stacks, and which gap takes the post's height, change.
 */
interface Variant { lowerLeft: readonly WideProp[]; lowerRight: readonly WideProp[]; upperFar: readonly WideProp[] }
// The same three stacks go round the three pedestals: the two thin blocks, as tall as the post, stand on the left in
// v0, on the right in v1 and at the far end in v2.
const VARIANTS: Variant[] = [
  { lowerLeft: ['thin block 1', 'thin block 2'], lowerRight: ['thin block 3'], upperFar: ['tall block'] },
  { lowerLeft: ['tall block'], lowerRight: ['thin block 1', 'thin block 2'], upperFar: ['thin block 3'] },
  { lowerLeft: ['thin block 1'], lowerRight: ['tall block'], upperFar: ['thin block 2', 'thin block 3'] },
];
const stackHeight = ({ stack }: { stack: readonly WideProp[] }) => stack.reduce((height, prop) => height + STANDS[prop], 0);
/** The wide pedestals: where each stands, the underside of the beam it carries, and its stack in the answer. */
const widePedestals = (variant: Variant) => [
  { pedestal: 'lower left pedestal', x: -PED_X, z: Z_LOW, beamUnderside: LOW, stack: variant.lowerLeft },
  { pedestal: 'lower right pedestal', x: PED_X, z: Z_LOW, beamUnderside: LOW, stack: variant.lowerRight },
  { pedestal: 'upper far pedestal', x: FAR[0], z: FAR[1], beamUnderside: HIGH, stack: variant.upperFar },
];

const PROPS_X = 2.0;

export default defineRoom<Variant>({
  id: 'crossing-trestles',
  number: 64,
  title: 'Crossing trestles',
  group: 'Building and stacking',
  abilities: ['planning', 'quantitative-reasoning'],
  goal: 'Lay both beams level in their outlines, the upper crossing over the lower.',
  notes: 'Each beam end rests on a pedestal, built up with the props by the wall. A beam set down near its outline, turned to run along it, lays itself in it.',
  palette: 'harbour',
  size: [7.5, 3.2, 7.5],
  spawn: { at: [0.3, 2.3], look: [0, 0.5, -1.1] },
  variants: VARIANTS,
  // The post on the column, then each pedestal's stack from the bottom up, then the beams.
  solution: (variant): SolutionStep[] => [
    { take: 'post' },
    { put: 'post', at: [NEAR[0], COLUMN_TOP, NEAR[1]] },
    ...widePedestals(variant).flatMap(({ pedestal, stack }) => stack.flatMap((prop, index): SolutionStep[] => [
      { take: prop },
      { put: prop, on: index === 0 ? pedestal : stack[index - 1] },
    ])),
    { take: 'beam 1' },
    { put: 'beam 1', at: LOWER_AT, rot: [0, 0, 0] },
    { take: 'beam 2' },
    { put: 'beam 2', at: UPPER_AT, rot: UPPER_ROT },
  ],
  build(r, variant) {
    // The pedestals: plain fixed blocks, each its answer's stack short of its beam, and a slim column for the upper
    // beam's near end.
    for (const { pedestal, x, z, beamUnderside, stack } of widePedestals(variant)) {
      const top = beamUnderside - stackHeight({ stack });
      r.box({ name: pedestal, at: [x, top / 2, z], size: [PED, top, PED], fixed: true });
    }
    r.body({
      name: 'column', at: [NEAR[0], 0, NEAR[1]], fixed: true,
      parts: [part.box([COLUMN, COLUMN_TOP, COLUMN], { at: [0, COLUMN_TOP / 2, 0] })],
    });

    // The props, each with its origin at its foot, standing in a row on the right.
    const prop = (name: string, size: Vec3, z: number, mass: number, color: number): BodyRef =>
      r.body({
        name, at: [PROPS_X, 0, z], mass, carry: true, color, friction: 0.8,
        parts: [part.box(size, { at: [0, size[1] / 2, 0] })],
      });
    const props = [
      prop('thin block 1', [PED, THIN, PED], -0.55, 6, 2),
      prop('middling block', [PED, ODD, PED], -1.07, 8, 2),
      prop('post', POST, -1.59, 3, 3),
      prop('thin block 2', [PED, THIN, PED], -2.11, 6, 2),
      prop('tall block', [PED, TALL, PED], -2.63, 12, 2),
      prop('thin block 3', [PED, THIN, PED], -3.15, 6, 2),
    ];
    // The column's top centres whatever is set on it.
    r.seat({ name: 'column top', at: [NEAR[0], COLUMN_TOP, NEAR[1]], radius: 0.12, accepts: props });

    // The beams, lying on the floor by the left wall. Either beam goes in either outline.
    const beam = (name: string, x: number) =>
      r.box({ name, at: [x, BEAM[1] / 2, -1.6], rot: [0, 90, 0], size: BEAM, mass: 8, carry: true, color: '#a8723f', friction: 0.8 });
    const beams = [beam('beam 1', -1.95), beam('beam 2', -2.3)];
    r.seat({ name: 'lower trestle', at: LOWER_AT, radius: 1.0, accepts: beams, orient: { tolerance: BEAM_TURN } });
    r.seat({ name: 'upper trestle', at: UPPER_AT, rot: UPPER_ROT, radius: 1.1, accepts: beams, orient: { tolerance: BEAM_TURN } });

    const tight = { vertical: 0.015, angle: 1.2 };
    const lower = beams.map((b) => r.outline(b, { at: LOWER_AT, ...tight }));
    const upper = beams.map((b) => r.outline(b, { at: UPPER_AT, rot: UPPER_ROT, ...tight }));
    r.goal(any(all(lower[0], upper[1]), all(lower[1], upper[0])));
  },
});
