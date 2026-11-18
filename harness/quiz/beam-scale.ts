//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Beam scale's quiz: a crate strapped to one pan of a tall beam scale, and a wooden case of three brass weights on a
// side table. The crux is that the case is a mass like the weights: the weights alone leave the beam short, and the
// case with the right two levels it. The versions change what the case weighs (2, 3 or 5 kg), so whether the case with
// a weight in it outweighs the crate, and what the beam does with it, follow the version; the weights left behind when
// the case is lifted, and the weights alone falling short, are the same in all three.

import type { SolutionStep } from '../../src/core/types.ts';
import type { Sim } from '../../src/core/sim.ts';
import { defineQuiz, turned } from '../quiz.ts';

const WEIGHTS = ['1 kg weight', '2 kg weight', '4 kg weight'];
// Where a weight stands in the case, from its middle along its length (as the room's solution sets them).
const IN_CASE: Record<string, number> = { '1 kg weight': -0.138, '2 kg weight': -0.024, '4 kg weight': 0.113 };

/** The empty case set on the empty pan, then one weight into it: four actions. */
const caseWith = ({ weight }: { weight: string }): SolutionStep[] => [
  { take: 'case' }, { put: 'case', on: 'right pan' },
  { take: weight }, { put: weight, on: 'case', offset: [IN_CASE[weight], 0] },
];

/** How far the beam leans, in degrees: it turns about the room's z axis, the crate's pan (left) down a positive turn,
 * on its stop at 15 degrees. */
const beamAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'beam', axis: [0, 0, 1] });

// A kilogram's difference between the pans leans the beam about 5 degrees, so what a short move leaves comes in steps
// of about 5: on the stop (15, or 14.8 with 3 kg the more on the crate's side), 10 or 5 short, level, 5 past. The
// options' edges lie midway between those steps.
const BEAM = [
  'It stays down on its stop',
  'It rises, but stops short',
  'It comes to rest level',
  'It tips past level the other way',
];
const beamOption = ({ sim }: { sim: Sim }): number => {
  const angle = beamAngle({ sim });
  if (angle >= 12.5) return 0;
  if (angle > 2.5) return 1;
  return angle >= -2.5 ? 2 : 3;
};
// The weights alone, the obvious first try, always fall short, as genre expects; so their question splits "stops
// short" in two, the near miss the genre picks (5 short, all three weights) from a third of the way up (10 short, the
// largest two). The edge between them is midway, at 7.5.
const SHORT = [
  'It stays down on its stop',
  'It rises a little, well short of level',
  'It rises nearly level, but stops short',
  'It comes to rest level',
  'It tips past level the other way',
];
const shortOption = ({ sim }: { sim: Sim }): number => {
  const angle = beamAngle({ sim });
  if (angle >= 12.5) return 0;
  if (angle > 7.5) return 1;
  if (angle > 2.5) return 2;
  return angle >= -2.5 ? 3 : 4;
};

export default defineQuiz({
  room: 'beam-scale',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four bring the beam level, so a scale's usual goal picks none out, each with a condition on another of its
      // loads; two are the classic weights-only conditions. The solve breaks all three distractors: the case on the
      // empty pan, a weight left off, nothing but the crate on its pan.
      options: [
        'Bring the beam level, the crate still on its pan',
        'Bring the beam level, only brass weights on the empty pan',
        'Bring the beam level, every brass weight on the empty pan',
        'Bring the beam level, the wooden case beside the crate',
      ],
      answer: 0,
      witness: 'The solve: balloons fall when the beam comes level with the crate on its pan, the case and two weights on the other, one weight left off. The goal is "Bring the balance beam level, with the crate still on its pan."',
    },
    {
      id: 'beam-shape',
      kind: 'perception',
      text: 'What shape is the brass beam of the scale?',
      options: ['A straight, flat bar', 'A triangle, point up', 'An arch, its ends down', 'Two bars side by side'],
      answer: 1,
      witness: 'The first view: the beam is a brass triangle, its point over the pin, holed and tilted down toward the crate.',
      // The beam's plate is a hull whose top rises in a gable from its ends to a point over the pin.
      check: {
        witness: [],
        read: ({ sim }) => {
          const beam = sim.desc.bodies.find((body) => body.id === 'beam')!;
          const points = beam.parts.flatMap((beamPart) => (beamPart.shape.kind === 'hull' ? beamPart.shape.points : []));
          if (!points.length) return 0;
          const halfSpan = Math.max(...points.map((point) => Math.abs(point[0])));
          const highest = points.reduce((best, point) => (point[1] > best[1] ? point : best));
          const endTop = Math.max(...points.filter((point) => Math.abs(point[0]) > halfSpan - 0.01).map((point) => point[1]));
          return Math.abs(highest[0]) < 0.1 * halfSpan && highest[1] - endTop > 0.25 * halfSpan ? 1 : 0;
        },
      },
    },
    {
      id: 'lift-case',
      kind: 'intervention',
      text: 'If you pick up the wooden case from the side table, what happens to the brass weights in it?',
      options: ['They come up with the case', 'They are left standing on the table', 'They tip out onto the floor', 'The case will not lift with them in it'],
      answer: 1,
      witness: 'Take the case (one action, the solution\'s first): it goes into the hand and the three weights stay on the table where it stood.',
      check: {
        witness: [{ take: 'case' }],
        read: ({ sim, motion }) => {
          if (sim.held() !== 'case') return 3;
          if (WEIGHTS.some((weight) => sim.position(weight)[1] < 0.2)) return 2;
          return WEIGHTS.every((weight) => motion.get(weight)!.metres < 0.1) ? 1 : 0;
        },
      },
    },
    {
      id: 'largest-and-middle',
      kind: 'intervention',
      text: 'If you set the largest and the middle-sized brass weights on the empty pan, what does the beam do?',
      options: SHORT,
      answer: 1,
      witness: 'Take the largest weight and set it on the right pan, then the middle one beside it (four actions, the obvious first try with the weights): 6 kg against the crate\'s 8 lifts the beam off its stop to 10 degrees short of level, a third of the way up.',
      check: {
        witness: [
          { take: '4 kg weight' }, { put: '4 kg weight', on: 'right pan', offset: [0.15, 0] },
          { take: '2 kg weight' }, { put: '2 kg weight', on: 'right pan', offset: [-0.15, 0] },
        ],
        read: shortOption,
      },
    },
    {
      id: 'case-and-middle',
      kind: 'intervention',
      text: 'If you set the wooden case and the middle-sized brass weight on the empty pan, what does the beam do?',
      options: BEAM,
      answer: [0, 0, 1],
      witness: 'Four actions, the first steps of v2\'s solution: the case on the right pan, then the middle weight into it. With a 2 or 3 kg case the pan holds 4 or 5 kg against the crate\'s 8 and the beam stays down on its stop (at most a quarter of a degree off it); with the 5 kg case it rises to 5 degrees short.',
      check: { witness: caseWith({ weight: '2 kg weight' }), read: beamOption },
    },
    {
      id: 'crate-or-case-and-largest',
      kind: 'hidden',
      text: 'Which weighs more: the crate, or the wooden case and the largest brass weight together?',
      options: ['The crate alone', 'The case and the weight', 'They weigh the same'],
      answer: [0, 0, 1],
      witness: 'Four actions, the first steps of v0\'s and v1\'s solutions: the case on the right pan, then the largest weight into it. With a 2 or 3 kg case (6 or 7 kg against 8) the beam rises but stays down on the crate\'s side, 10 or 5 degrees short; with the 5 kg case (9 kg) it tips 5 degrees past level, the right pan down.',
      check: {
        witness: caseWith({ weight: '4 kg weight' }),
        read: ({ sim }) => {
          const angle = beamAngle({ sim });
          if (angle > 2.5) return 0;
          return angle < -2.5 ? 1 : 2;
        },
      },
    },
  ],
});
