//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Grocer's scale's quiz: a shop's balance with a sack strapped in one pan under a glass cover, a brass rider hanging
// from a notched bar on the beam, and a basket of four brass weights (2, 1, 1 and half a kilogram) on the counter. The
// crux is that the rider is the missing weight: only it, lifted off its bar into the empty pan with one weight, levels
// the beam. The versions change the sack (2.75 kg left, 1.75 right, 1.25 left), so which pan, and what a piece or the
// rider and a weight do against it, follow the version; what lifting the basket leaves behind is the same in all three.

import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz, goalHolds, massOf, turned, type Motion } from '../quiz.ts';

const WEIGHTS = ['2 kg weight', '1 kg weight', 'second 1 kg weight', 'half kg weight'];

/** Which way the sack's pan lies from the pin: -1 left, 1 right, as the player first faces the scale. */
const sackSide = ({ sim }: { sim: Sim }): -1 | 1 => (sim.position('sack')[0] < sim.position('beam')[0] ? -1 : 1);

/** The pan the sack is not in, empty as first found. */
const emptyPan = ({ sim }: { sim: Sim }): string => (sackSide({ sim }) < 0 ? 'right pan' : 'left pan');

/** Pieces set one after another in the empty pan, apart on its floor as the room's solution sets them: a take and a put
 * each. */
const intoEmptyPan = ({ sim, pieces }: { sim: Sim; pieces: string[] }): SolutionStep[] => {
  const side = sackSide({ sim });
  const spots: [number, number][] = [[0.08 * side, 0], [-0.08 * side, 0.06]];
  return pieces.flatMap((piece, index): SolutionStep[] => [
    { take: piece },
    { put: piece, on: emptyPan({ sim }), offset: spots[index] },
  ]);
};

/** How far the beam leans down on the sack's side, in degrees: 15 on its stop as found, negative leaning the other way.
 * The beam turns about the room's z axis, its left end down a positive turn. */
const towardSack = ({ sim }: { sim: Sim }): number => -sackSide({ sim }) * turned({ sim, body: 'beam', axis: [0, 0, 1] });

// What the beam does from its stop on the sack's side. A quarter kilogram leans it 10 degrees, so a short move leaves it
// on its stop (15), a quarter short (10.07 to 10.09), level (within 0.02), a quarter past (-10) or on the other stop
// (-15); the edges lie midway between those, 2.5 degrees or more from each.
const BEAM = [
  'It stays down on the sack\'s side, on its stop',
  'It swings toward level, but stops short of it',
  'It comes to rest level',
  'It swings past level, down on the other side',
];
const beamOption = ({ sim }: { sim: Sim }): number => {
  const lean = towardSack({ sim });
  if (lean >= 12.5) return 0;
  if (lean > 5) return 1;
  return lean >= -5 ? 2 : 3;
};

// Which side is heavier, by where the beam rests with the other side's load in the empty pan: down on the sack's side,
// down on the other, or level (within 5 degrees, half a quarter kilogram's lean, where the loads that level it settle
// within 0.02).
const HEAVIER = ({ load }: { load: string }) => ['The sack', load, 'They weigh the same'];
const heavierOption = ({ sim }: { sim: Sim }): number => {
  const lean = towardSack({ sim });
  if (lean > 5) return 0;
  return lean < -5 ? 1 : 2;
};

/** Whether a weight stands upright where it stood in the basket, by how far it moved over the witness. */
const leftStanding = ({ motion, weight }: { motion: Motion; weight: string }): boolean =>
  motion.get(weight)!.metres < 0.05 && motion.get(weight)!.degrees < 20;

export default defineQuiz({
  room: 'grocers-scale',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four level, since a balance's usual goal is level and would pick out an option alone level, and none about
      // the rider, whose lifting off its bar another question's premise implies: two on what is in the sack's pan, two
      // on its glass cover, so that neither the sack weighed alone nor a cover weighed apart picks one out. No option
      // names a weight for the other pan: "all four weights" there would say the sack outweighs the weights, and so
      // answer the sack questions for v0.
      options: [
        'Bring the beam level, with nothing but the sack in its pan',
        'Bring the beam level, with a brass weight in the sack\'s pan',
        'Bring the beam level, with the glass cover off the sack',
        'Bring the beam level, with the glass cover over the other pan',
      ],
      answer: 0,
      witness: 'The solve: the rider lifted off its bar into the empty pan with the one weight that makes up the sack (the 2 kg in v0, a 1 kg in v1, the half kilogram in v2), and the room opens with the beam level, the rider in the pan, three weights still in the basket and the sack alone under its glass cover. The cover is part of the sack\'s pan, which a take refuses, and a weight set on it slides off to the floor. The goal is "Bring the beam level, with the sack alone in its pan."',
      check: {
        // The rider and the weight that makes up the sack's mass with it, found from the room's own masses.
        witness: ({ sim }) => {
          const rest = massOf({ sim, body: 'sack' }) - massOf({ sim, body: 'rider' });
          const weight = WEIGHTS.find((candidate) => Math.abs(massOf({ sim, body: candidate }) - rest) < 0.01);
          return intoEmptyPan({ sim, pieces: weight ? ['rider', weight] : ['rider'] });
        },
        read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1),
      },
    },
    {
      id: 'sack-pan',
      kind: 'perception',
      text: 'As you first face the scale, which of its pans holds the sack?',
      options: ['The left pan', 'The right pan', 'Neither: the sack is on the counter', 'Neither: the sack is on the floor'],
      answer: [0, 1, 0],
      witness: 'The first view: the sack under its glass cover in the left pan, down on its stop, in v0 and v2, and in the right pan in v1.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const sack = sim.position('sack');
          const near = (pan: string) => Math.hypot(...sim.position(pan).map((value, axis) => value - sack[axis])) < 0.1;
          if (near('left pan')) return 0;
          if (near('right pan')) return 1;
          return sack[1] > 0.5 ? 2 : 3;
        },
      },
    },
    {
      id: 'sack-or-largest',
      kind: 'hidden',
      text: 'Which weighs more: the sack, or the largest brass weight in the basket?',
      options: HEAVIER({ load: 'The largest brass weight' }),
      answer: [0, 1, 1],
      witness: 'Take the largest weight and set it in the empty pan (two actions): against the 2.75 kg sack of v0 the beam stays down on the sack\'s side; against the 1.75 and 1.25 kg sacks of v1 and v2 it tips down on the weight\'s side.',
      check: { witness: ({ sim }) => intoEmptyPan({ sim, pieces: ['2 kg weight'] }), read: heavierOption },
    },
    {
      // One middle-sized weight alone left the beam on its stop in two versions of three: "nothing happens" right where
      // a sack's heft and the obvious move failing both point to it. With the smallest beside it, a different option is
      // right in each version.
      id: 'middle-and-smallest-in-pan',
      kind: 'intervention',
      text: 'If you set one middle-sized brass weight and the smallest brass weight in the empty pan, what does the beam do?',
      options: BEAM,
      answer: [0, 1, 3],
      witness: 'Take a middle-sized (1 kg) weight and set it in the empty pan, then the smallest (half kilogram) beside it (four actions, the weights tried against the sack): 1.5 kg, 1.25 short of v0\'s 2.75 kg sack, leaves the beam on its stop; a quarter short of v1\'s 1.75 kg it swings up 5 degrees and rests 10 short of level; a quarter over v2\'s 1.25 kg it swings 25 degrees, to rest 10 past level.',
      check: { witness: ({ sim }) => intoEmptyPan({ sim, pieces: ['1 kg weight', 'half kg weight'] }), read: beamOption },
    },
    {
      id: 'crock-in-pan',
      kind: 'intervention',
      text: 'If you set the stoneware crock of spoons from the counter in the empty pan, what does the beam do?',
      options: BEAM,
      answer: [0, 3, 3],
      witness: 'Take the crock and set it in the empty pan (two actions): it counts as its 2 kg, like any piece, so the beam stays on its stop against v0\'s 2.75 kg sack, and tips down on the crock\'s side against the 1.75 and 1.25 kg sacks of v1 (10 degrees past level) and v2 (onto the other stop).',
      check: { witness: ({ sim }) => intoEmptyPan({ sim, pieces: ['crock'] }), read: beamOption },
    },
    {
      id: 'sack-or-rider-and-middle',
      kind: 'hidden',
      text: 'Which weighs more: the sack, or the brass rider hanging from the beam\'s bar and one middle-sized brass weight together?',
      options: HEAVIER({ load: 'The rider and the weight together' }),
      answer: [0, 2, 1],
      witness: 'Lift the rider out of its notch into the empty pan, then a middle-sized weight beside it (four actions, the first two the solution\'s): 1.75 kg, the beam stays down on v0\'s 2.75 kg sack\'s side, comes level against v1\'s 1.75 kg (its solve), and tips down on the weights\' side against v2\'s 1.25 kg.',
      check: { witness: ({ sim }) => intoEmptyPan({ sim, pieces: ['rider', '1 kg weight'] }), read: heavierOption },
    },
    {
      id: 'lift-basket',
      kind: 'intervention',
      text: 'If you pick up the basket of brass weights from the counter, what happens to the weights in it?',
      options: [
        'They come up with the basket',
        'They are left standing on the counter',
        'They tip over onto the counter',
        'The basket will not lift with them in it',
      ],
      answer: 1,
      witness: 'Take the basket (one action): it goes into the hand and the four weights stay standing on the counter where it stood, dropping only the thickness of its floor.',
      check: {
        witness: [{ take: 'basket' }],
        read: ({ sim, motion }) => {
          if (sim.held() !== 'basket') return 3;
          if (WEIGHTS.every((weight) => leftStanding({ motion, weight }))) return 1;
          // A weight that moved little but turned over has tipped; one carried off has come up with the basket.
          return WEIGHTS.some((weight) => motion.get(weight)!.degrees >= 45 && motion.get(weight)!.metres < 0.3) ? 2 : 0;
        },
      },
    },
  ],
});
