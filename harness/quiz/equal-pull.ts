//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sheaves on a beam's quiz: a balance beam on a post, a mirror at its middle in a lamp's light, and a carriage with a
// yellow sheave at each end that clicks in toward the post, balanced by a dark block that runs out under its arm; one
// cable runs over both sheaves and under one on the floor to a weak winch at the right. The crux is that the cable pulls
// both sheaves down alike, so the beam tips toward the farther one: the left carriage in, then the winch, tips it right
// end down and throws the light up onto the disc. The room has one version, so no answer follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, bin, defineQuiz, goalHolds, turned, whichMoved } from '../quiz.ts';

/** How far the beam is tipped, in degrees: positive with its left end down (a right-handed turn about the room's z, which
 * points at the player as first found). */
const beamTilt = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'beam', axis: [0, 0, 1] });

// What the beam does after a move, as a frame shows it: level within 2.5 degrees, tipped from 4 (its stops are at 10).
// Three of one form and length, so the level one does not read as the fullest.
const BEAM = ['Neither end goes down', 'Its left end goes down', 'Its right end goes down'];
const beamOption = ({ sim }: { sim: Sim }): number => [2, -1, 0, -1, 1][bin({ value: beamTilt({ sim }), edges: [-4, -2.5, 2.5, 4] })];

/** One carriage slid in one stop, then the winch wound fifteen clicks (three Shift-clicks): four actions. */
const carriageThenWinch = ({ carriage }: { carriage: 'left carriage' | 'right carriage' }): SolutionStep[] => [
  { click: carriage, times: 1 },
  { click: 'winch', times: 15 },
];

/** Where the lamp's light ends now: the last point of its path, off the mirror. */
const lightEnd = ({ sim }: { sim: Sim }): number[] => {
  const path = sim.beams[0];
  return path[path.length - 1];
};

// Where the lamp's light goes after a move, against where it lands as first found, on the board under the disc: by 12
// cm or more up or down (the light moves some 30 cm when the beam tips 8 degrees), or 4 cm or less. The room's +x is
// the player's right as first found, +y up.
const LIGHT = [
  'It climbs higher up the back wall',
  'It drops lower down the back wall',
  'It stays where it was on the back wall',
  'It sweeps sideways along the back wall',
];
const lightOption = ({ sim }: { sim: Sim }): number => {
  const [startX, startY] = lightEnd({ sim: atStart({ sim: new Sim(sim.desc) }) });
  const [endX, endY] = lightEnd({ sim });
  const rise = endY - startY, across = endX - startX;
  if (Math.abs(rise) < 0.04 && Math.abs(across) < 0.04) return 2;
  if (Math.abs(rise) < 0.04 && Math.abs(across) >= 0.15) return 3;
  if (rise >= 0.12) return 0;
  return rise <= -0.12 ? 1 : -1;
};

/** Which way the light has gone on the back wall from where it lands as first found, as the goal options name them,
 * with the goal holding: up, down, left or right by 12 cm or more, and twice as far that way as the other. */
const wallOption = ({ sim }: { sim: Sim }): number => {
  if (!goalHolds({ sim })) return -1;
  const [startX, startY] = lightEnd({ sim: atStart({ sim: new Sim(sim.desc) }) });
  const [endX, endY] = lightEnd({ sim });
  const rise = endY - startY, across = endX - startX;
  if (Math.abs(rise) >= 0.12 && Math.abs(rise) > 2 * Math.abs(across)) return rise > 0 ? 0 : 1;
  if (Math.abs(across) >= 0.12 && Math.abs(across) > 2 * Math.abs(rise)) return across < 0 ? 2 : 3;
  return -1;
};

export default defineQuiz({
  room: 'equal-pull',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four ways along the back wall from where the light lands as first found, alike in form, none naming the grey
      // disc or the pale board: a disc on a wall reads as the target of any light puzzle, and light to be got past a
      // board reads as going over its top, so either would give the goal away to a reader who never saw the room. The
      // first view shows the disc sitting on the board's top edge, the light on the board 21 cm below that edge.
      options: [
        'Bring the lamp\'s light higher up the back wall',
        'Bring the lamp\'s light lower down the back wall',
        'Bring the lamp\'s light further left on the back wall',
        'Bring the lamp\'s light further right on the back wall',
      ],
      answer: 0,
      witness: 'The solve: the room\'s solution (the left carriage two clicks in, then 22 clicks of the winch), or the left carriage one click in and fifteen clicks of the winch (four actions, the check): the beam tips right end down and the mirror throws the light some 32 cm up the back wall (and 11 cm right), off the pale board 11 cm over its top, onto the grey disc sitting on that edge, which lights. The goal is "Light the target high on the back wall."',
      check: { witness: carriageThenWinch({ carriage: 'left carriage' }), read: wallOption },
    },
    {
      id: 'yellow-wheels',
      kind: 'perception',
      text: 'How many yellow wheels can you see in the room?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 1,
      witness: 'The first view: a yellow sheave on each of the two carriages at the beam\'s ends, and a third in a bracket on the floor under the post, the cable running over all three. The winch\'s drum and the carriages are orange, the end pulleys and blocks dark.',
      check: {
        witness: [],
        // The brass parts (the palette's yellow accent, BRASS in the room file) that are wheels: the three sheaves.
        read: ({ sim }) => sim.desc.bodies.flatMap((body) => body.parts).filter((part) => part.color === 2 && part.shape.kind === 'cylinder').length - 2,
      },
    },
    {
      id: 'carriage-moves-with',
      kind: 'wiring',
      text: 'When you slide the carriage at the beam\'s left end one click in, what else moves?',
      // The block is named by where it stands, not as under the arm, which would call it a counterweight and so tell
      // carriage-alone that the beam stays level. The mirror is the beam, as a carriage slid along a beam nothing
      // balanced would tip it, and like the block it is named nowhere else, so the block is not the one new part.
      options: [
        'The dark block just left of the beam\'s post',
        'The mirror standing on the beam\'s middle',
        'The carriage at the beam\'s right end',
        'Nothing else moves',
      ],
      answer: 0,
      witness: 'Click the left carriage once (one action): it slides 30 cm in toward the post, and the dark block just left of the post, under and behind the bar, slides 30 cm out the other way on the cord loop over the arm\'s end pulley, so the beam, and the mirror on it, stay level. The right carriage stays where it is; the cable only slackens.',
      check: {
        witness: [{ click: 'left carriage', times: 1 }],
        read: ({ motion }) => whichMoved({ motion, options: [['left carriage weight'], ['beam'], ['right carriage'], []] }),
      },
    },
    // Winding first, the other half of the brief's trap, is not asked: it only stalls the winch with the beam level,
    // the "nothing happens" of the obvious first move, which genre gives away, and which a reader who guesses that one
    // cable pulls both ends alike works out without the room.
    {
      id: 'carriage-alone',
      kind: 'intervention',
      text: 'If you slide the carriage at the beam\'s right end one click in, what does the beam do?',
      options: BEAM,
      answer: 0,
      witness: 'Click the right carriage once (one action): it slides 30 cm in and its block slides 30 cm out under the arm, so the beam stays level (under a tenth of a degree); the cable only slackens.',
      check: { witness: [{ click: 'right carriage', times: 1 }], read: beamOption },
    },
    {
      // Asked of the light, not the beam: which way the beam tips, away from the carriage slid in, is what a carriage of
      // weight slid in would do to an unbalanced beam, so school physics would answer it; where the mirror then throws
      // the light only the room shows.
      id: 'left-in-then-wind',
      kind: 'hidden',
      text: 'If you slide the carriage at the beam\'s left end one click in, then wind the winch fifteen clicks, where does the lamp\'s light go?',
      options: LIGHT,
      answer: 0,
      witness: 'The left carriage one click in, then fifteen clicks of the winch (four actions, the start of the solution): the first nine take up the slack the carriage made, then the beam tips about a degree a click, right end down toward the farther sheave, 8 degrees by the fifteenth, and the mirror throws the light some 32 cm up the back wall (and 11 cm right), off the pale board onto the grey disc, which lights.',
      check: { witness: carriageThenWinch({ carriage: 'left carriage' }), read: lightOption },
    },
    {
      id: 'right-in-then-wind',
      kind: 'hidden',
      text: 'If you slide the carriage at the beam\'s right end one click in, then wind the winch fifteen clicks, where does the lamp\'s light go?',
      options: LIGHT,
      answer: 1,
      witness: 'The right carriage (the winch\'s side, the brief\'s trap) one click in, then fifteen clicks of the winch (four actions): the beam tips 8 degrees left end down, toward the farther sheave, and the mirror throws the light some 32 cm lower down the pale board, away from the disc above it.',
      check: { witness: carriageThenWinch({ carriage: 'right carriage' }), read: lightOption },
    },
  ],
});
