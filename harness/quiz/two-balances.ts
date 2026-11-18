//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two balances' quiz: two beam balances side by side, a block strapped in the outer pan of each, both beams on their
// stops leaning outward, and four loose blocks (1, 2, 4 and 8 kg, cubes of one stone) on a table in front. A bob under
// each pin leans a beam 5 degrees a kilogram, onto its stop from 2, so a beam weighs. The crux is that a block beside a
// strapped one counts for its side, so both beams level only on a difference. The versions change the strapped blocks
// (3 and 6 kg, 6 and 5, 2 and 11), so what a loose block does in an empty pan, and which strapped block weighs more,
// follow it.

import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { bin, defineQuiz, play, turned } from '../quiz.ts';

type Hand = 'left' | 'right';

/** How far a balance's beam leans toward its outer pan (the one with the strapped block), in degrees: both start on
 * their stops at about +10. The beams turn about the room's z axis, the left beam's outer (left) pan down a positive
 * turn, the right beam's outer (right) pan down a negative one. */
const outwardLean = ({ sim, hand }: { sim: Sim; hand: Hand }): number => {
  const angle = turned({ sim, body: `${hand} beam`, axis: [0, 0, 1] });
  return hand === 'left' ? angle : -angle;
};

/** A loose block taken from the table and set in the middle of a balance's empty (inner) pan: two actions. As first
 * found the table holds, left to right, the 2, 8, 1 and 4 kg blocks. */
const onEmptyPan = ({ kg, hand }: { kg: number; hand: Hand }): SolutionStep[] => [
  { take: `${kg} kg block` },
  { put: `${kg} kg block`, on: `${hand} inner pan` },
];

// What a beam does when a block is set in its empty pan, as first found (on its stop, leaning outward). Each kilogram
// the outer pan carries over the inner leans it 5 degrees, onto its stop at 10 from 2: so a block 2 kg or more short of
// the strapped one leaves it on its stop (9.9 to 10), 1 kg short swings it half way (5), an equal one levels it (0), and
// a heavier one tips it past level (-5 to -10). The edges sit 2.5 degrees or more from every one of those.
const BEAM = [
  'It stays tipped where it was',
  'It swings part way, short of level',
  'It swings to level and stays there',
  'It swings past level, tipping the other way',
];
const beamOption = ({ sim, hand }: { sim: Sim; hand: Hand }): number =>
  [3, 2, 1, 0][bin({ value: outwardLean({ sim, hand }), edges: [-1.5, 1.5, 7.5] })];

export default defineQuiz({
  room: 'two-balances',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four level, since a balance's stereotype is level, and two conditions of each of two kinds (what is left on
      // the table, what weighs the same), so that no pair holds the right one. The right one's holds in every solve
      // (each version's one answer uses every block), the others' in none. No option counts the blocks.
      options: [
        'Bring both beams level, with no block left on the table',
        'Bring both beams level, with one block left on the table',
        'Bring both beams level, with the same weight on each balance',
        'Bring both beams level, with the same weight in each empty pan',
      ],
      answer: 0,
      witness: 'The solve: every loose block set in a pan, one big one against each strapped block and a small one beside it (v0: 4 against 3 + 1, 8 against 6 + 2), and both beams come level, the room solved, the table bare. Every arrangement of the four blocks was played in each version (the room\'s header): only that one levels both, so no solve leaves a block over, loads the two balances equally (v0 8 and 16 kg, v1 16 and 10, v2 4 and 24) or the two empty pans (v0 4 and 8 kg, v1 8 and 5, v2 2 and 12). The goal is "Bring both balance beams level."',
    },
    {
      id: 'beam-shape',
      kind: 'perception',
      // Not a count of the table's blocks: the other questions name a block second from the table's left end.
      text: 'What shape is the beam of each balance?',
      options: ['A straight, flat bar', 'A triangle, point up', 'An arch, its ends down', 'Two bars side by side'],
      answer: 1,
      witness: 'The first view, in every version: each beam is a brass triangle, its point over the pin, holed, and tipped down toward its strapped block.',
      // Each beam's plate is a hull whose top rises in a gable from its ends to a point over the pin.
      check: {
        witness: [],
        read: ({ sim }) => {
          const triangle = (['left', 'right'] as const).every((hand) => {
            const beam = sim.desc.bodies.find((body) => body.id === `${hand} beam`)!;
            const points = beam.parts.flatMap((beamPart) => (beamPart.shape.kind === 'hull' ? beamPart.shape.points : []));
            if (!points.length) return false;
            const halfSpan = Math.max(...points.map((point) => Math.abs(point[0])));
            const highest = points.reduce((best, point) => (point[1] > best[1] ? point : best));
            const endTop = Math.max(...points.filter((point) => Math.abs(point[0]) > halfSpan - 0.01).map((point) => point[1]));
            return Math.abs(highest[0]) < 0.1 * halfSpan && highest[1] - endTop > 0.25 * halfSpan;
          });
          return triangle ? 1 : 0;
        },
      },
    },
    {
      id: 'left-end-block-left',
      kind: 'intervention',
      text: 'If you set the block from the table\'s left end in the left balance\'s empty pan, what does the left beam do?',
      options: BEAM,
      answer: [1, 0, 2],
      witness: 'Take the block at the table\'s left end (2 kg) and set it in the left balance\'s empty pan (two actions). Against the 3 kg strapped block (v0) the beam swings half way, to 5 degrees; against 6 kg (v1) it stays on its stop; against 2 kg (v2) it comes level.',
      check: { witness: onEmptyPan({ kg: 2, hand: 'left' }), read: ({ sim }) => beamOption({ sim, hand: 'left' }) },
    },
    {
      id: 'right-end-block-left',
      kind: 'intervention',
      text: 'If you set the block from the table\'s right end in the left balance\'s empty pan, what does the left beam do?',
      options: BEAM,
      answer: [3, 0, 3],
      witness: 'Take the block at the table\'s right end (4 kg) and set it in the left balance\'s empty pan (two actions). Against the 3 kg (v0) or 2 kg (v2) strapped block the beam tips past level, 5 degrees and onto its other stop; against 6 kg (v1) it stays on its stop.',
      check: { witness: onEmptyPan({ kg: 4, hand: 'left' }), read: ({ sim }) => beamOption({ sim, hand: 'left' }) },
    },
    {
      id: 'right-end-block-right',
      kind: 'intervention',
      text: 'If you set the block from the table\'s right end in the right balance\'s empty pan, what does the right beam do?',
      options: BEAM,
      answer: [0, 1, 0],
      witness: 'Take the block at the table\'s right end (4 kg) and set it in the right balance\'s empty pan (two actions). Against the 6 kg (v0) or 11 kg (v2) strapped block the beam stays on its stop; against 5 kg (v1) it swings half way, to 5 degrees.',
      check: { witness: onEmptyPan({ kg: 4, hand: 'right' }), read: ({ sim }) => beamOption({ sim, hand: 'right' }) },
    },
    {
      id: 'second-block-right',
      kind: 'intervention',
      // Named by its place, as the others are: "the largest block" would say it is heavy, and a question naming the
      // right balance's strapped block pointed to it in which-strapped-heavier.
      text: 'If you set the second block from the table\'s left end in the right balance\'s empty pan, what does the right beam do?',
      options: BEAM,
      answer: [3, 3, 0],
      witness: 'Take the second block from the table\'s left end, the largest (8 kg), and set it in the right balance\'s empty pan (two actions, as v0\'s and v2\'s solutions do): against the 6 kg (v0) or 5 kg (v1) strapped block the beam tips past level onto its other stop; against 11 kg (v2) it stays on its stop.',
      check: { witness: onEmptyPan({ kg: 8, hand: 'right' }), read: ({ sim }) => beamOption({ sim, hand: 'right' }) },
    },
    {
      id: 'which-strapped-heavier',
      kind: 'hidden',
      text: 'Which of the two blocks already in the balances\' pans weighs more?',
      options: ['The one on the left balance', 'The one on the right balance', 'They weigh the same'],
      answer: [1, 0, 1],
      witness: 'Weigh one loose block against each (four actions): the block at the table\'s right end (4 kg) in the right balance\'s empty pan, then moved to the left balance\'s. The beam whose strapped block is heavier leans out further: v0 the right (on its stop, 6 kg, where the left tips past, 3 kg), v1 the left (on its stop, 6 kg, where the right swings half way, 5 kg), v2 the right (11 kg against 2). The references\' sizes show it too, v1\'s nearly alike.',
      check: {
        witness: onEmptyPan({ kg: 4, hand: 'right' }),
        read: ({ sim }) => {
          const rightLean = outwardLean({ sim, hand: 'right' });
          play({ sim, steps: onEmptyPan({ kg: 4, hand: 'left' }) });
          const leftLean = outwardLean({ sim, hand: 'left' });
          // The same block leans each beam out by 5 degrees a kilogram its strapped block outweighs it, up to the stop.
          if (Math.abs(leftLean - rightLean) < 2.5) return 2;
          return leftLean > rightLean ? 0 : 1;
        },
      },
    },
  ],
});
