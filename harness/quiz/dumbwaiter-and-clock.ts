//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pantry dumbwaiter's quiz: a glazed dumbwaiter's car, plates on its tray, hung over a wheel against an empty iron box,
// and a tall clock with three brass weights on its chains. The crux: once the box's arm is down on its spring each
// kilogram in it lifts the car 12 cm, the crate's iron and the sandbag make only whole kilograms, and just one clock
// weight, off its hook, brings the car level with the upper hatch. The versions change the plates (2, 7, 12), so what
// the sandbag, a small iron weight and the clock weights do in the box, and which one levels the car, follow the
// version.

import { solutionOf } from '../../src/core/builder.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/dumbwaiter-and-clock.ts';
import { SEEN, atStart, bin, defineQuiz, goalHolds, play, whichMoved, type Motion } from '../quiz.ts';

/** Where the room's own solution sets its clock weight: at the back of the iron box's floor, the same in every version. */
const IN_BOX = (solutionOf(room, 0)[1] as { at: Vec3 }).at;
/** Where the sandbag goes in the box: 6 cm further forward, since it is too broad to stand that near the back wall (a put
 * there is refused). */
const SANDBAG_IN_BOX: Vec3 = [IN_BOX[0], IN_BOX[1], IN_BOX[2] + 0.06];

/** A piece taken from where it stands and set in the iron box, as the room's solution sets one: two actions. */
const putInBox = ({ piece }: { piece: string }): SolutionStep[] =>
  [{ take: piece }, { put: piece, at: piece === 'sandbag' ? SANDBAG_IN_BOX : IN_BOX }];

/** How far the car rises from its bottom stop to the upper hatch (the room's H), in metres. */
const HATCH_RISE = 0.7;

// What the car does, as a frame shows it against the upper hatch and its outline: it rides a slide straight up, so how
// far it moved is how far it rose. Level is within 2 cm of the hatch; the loads asked of land 6 cm or more either side of
// it, or level within 2 mm. (The sandbag, 3 cm short in v0, too near the hatch to tell in a frame, is asked of only
// whether the car rises at all.) The options are of one form and about one length, so that "level" is not the odd one.
const CAR = [
  'It stays where it is, at the lower hatch',
  'It rises and stops below the upper hatch',
  'It rises and stops level with the upper hatch',
  'It rises and stops above the upper hatch',
];
const carOption = ({ motion }: { motion: Motion }): number =>
  bin({ value: motion.get('car')!.metres, edges: [SEEN.metres, HATCH_RISE - 0.02, HATCH_RISE + 0.02] });

/** The pieces the which-solves question offers, in its options' order. */
const CANDIDATES = ['iron weight 3', 'sandbag', 'small clock weight', 'middle clock weight', 'large clock weight'];

/** Which of the candidates, each alone in the iron box of a fresh room, bring the car level with the upper hatch. */
function levellers({ desc }: { desc: RoomDesc }): number[] {
  return CANDIDATES.flatMap((piece, index) => {
    const sim = atStart({ sim: new Sim(desc) });
    return carOption({ motion: play({ sim, steps: putInBox({ piece }) }) }) === 2 ? [index] : [];
  });
}

export default defineQuiz({
  room: 'dumbwaiter-and-clock',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Where to and on what condition, crossed, so that the other questions' outcomes, which all measure the car against
      // the upper hatch, leave two options standing, not one, and neither of the two is the plain goal against a twist
      // ("and leave it there" against "then back down again" would be read blind that way): the plates, which the car's
      // outline at the hatch shows on board, or the clock, which the solve robs of a weight.
      options: [
        'Bring the car level with the upper hatch, its plates left on board',
        'Bring the car level with the upper hatch, the clock left untouched',
        'Bring the car up as high as it will go, its plates left on board',
        'Bring the car up as high as it will go, the clock left untouched',
      ],
      answer: 0,
      witness: 'The solve: the right clock weight, taken off its hook and set in the box, brings the car, its plates on board, level with its outline at the upper hatch, short of its top stop, and the room opens with the clock a weight short. The goal is "Bring the dumbwaiter\'s car level with the upper hatch."',
    },
    {
      id: 'clock-where',
      kind: 'perception',
      text: 'Where does the tall clock stand, as you first face the dumbwaiter?',
      options: [
        'Against the back wall, left of the dumbwaiter',
        'Against the back wall, right of the dumbwaiter',
        'Against the wall on your left, side-on to you',
        'Against the wall on your right, side-on to you',
      ],
      answer: 0,
      witness: 'The first view, in every version: the clock, its door open, against the back wall near the left corner, the dumbwaiter in the middle and the crate on the right.',
      // The player faces the room's -z: the back wall is at z = -3 and the room's sides at x = -3.5 and 3.5.
      check: {
        witness: [],
        read: ({ sim }) => {
          const clock = sim.position('clock'), car = sim.position('car');
          if (clock[2] < -2.5) return clock[0] < car[0] ? 0 : 1;
          if (clock[0] < -3) return 2;
          return clock[0] > 3 ? 3 : -1;
        },
      },
    },
    {
      id: 'car-or-sandbag',
      kind: 'hidden',
      text: 'Which is heavier: the car with its plates, or the iron box with the sandbag in it?',
      options: ['The car with its plates', 'The box with the sandbag', 'They weigh the same'],
      answer: [1, 1, 0],
      witness: 'Set the sandbag in the box (two actions). In v0 and v1 (2 and 7 plates) the car rises, to 3 and 18 cm short of the hatch: the box with the sandbag outweighs it. In v2 (12 plates) the car stays on its stop: it outweighs the box and the sandbag by 0.75 kg.',
      // The car rides up only when the box's side of the rope is the heavier; it never floats, so "the same" is never so.
      check: {
        witness: putInBox({ piece: 'sandbag' }),
        read: ({ motion }) => (carOption({ motion }) === 0 ? 0 : 1),
      },
    },
    {
      id: 'left-iron',
      kind: 'intervention',
      // Named by where it stands, not by its size, and one of the two small ones: asked of the largest, by its size or
      // as the right-hand one, "iron counterweights are heavy, so it overshoots" would pick v0's answer blind.
      text: 'If you take the left-hand iron weight from the crate and set it in the iron box beside the car, what does the car do?',
      options: CAR,
      answer: [1, 0, 0],
      witness: 'Take the left-hand iron weight from the crate, one of its two small ones, and set it in the box (two actions): the trap\'s first try. In v0 the car rises and stops 15 cm short of the hatch; in v1 and v2 it stays on its stop, outweighing the box and the weight.',
      check: { witness: putInBox({ piece: 'iron weight 1' }), read: carOption },
    },
    {
      id: 'shortest-brass',
      kind: 'intervention',
      text: 'If you take the shortest brass weight off the clock and set it in the iron box, what does the car do?',
      options: CAR,
      answer: [2, 1, 0],
      witness: 'Take the shortest clock weight off its hook and set it in the box (two actions). In v0 it is the answer: the car comes level with the hatch. In v1 it stops 15 cm short; in v2 the car stays on its stop.',
      check: { witness: putInBox({ piece: 'small clock weight' }), read: carOption },
    },
    {
      id: 'middle-brass',
      kind: 'intervention',
      text: 'If you take the middle-length brass weight off the clock and set it in the iron box, what does the car do?',
      options: CAR,
      answer: [3, 2, 1],
      witness: 'Take the middle clock weight off its hook and set it in the box (two actions). In v0 the car rides past the hatch to its top stop, 12 cm over; in v1 it is the answer, and the car comes level; in v2 it stops 15 cm short.',
      check: { witness: putInBox({ piece: 'middle clock weight' }), read: carOption },
    },
    {
      id: 'which-solves',
      kind: 'hidden',
      // "Stops the car level", not "solves the room", so that it says nothing of what the room wants, and the car's
      // coming level is asked of the clock weights already.
      text: 'Which one of these, set alone in the iron box, stops the car level with the upper hatch?',
      options: [
        'The right-hand iron weight in the crate',
        'The sandbag on the floor',
        'The clock\'s shortest brass weight',
        'The clock\'s middle-length brass weight',
        'The clock\'s longest brass weight',
      ],
      answer: [2, 3, 4],
      witness: 'The solve (two actions): the clock weight over by the quarter the car lacks, taken off its hook and set in the box, brings the car level with the upper hatch and the room opens: the shortest in v0, the middle in v1, the longest in v2. Each other piece alone leaves the car on its stop, short of the hatch, or past it.',
      check: {
        // The one candidate that brings the car level in this room, found by trying each on a fresh room; with none, or
        // more than one, the witness makes no move, which the tests refuse. The read holds it to the solve as well.
        witness: ({ sim }) => {
          const found = levellers({ desc: sim.desc });
          return found.length === 1 ? putInBox({ piece: CANDIDATES[found[0]] }) : [];
        },
        read: ({ sim, motion }) => (carOption({ motion }) === 2 && goalHolds({ sim }) ? whichMoved({ motion, options: CANDIDATES.map((piece) => [piece]) }) : -1),
      },
    },
  ],
});
