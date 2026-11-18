//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scissor jack's quiz: an iron girder high in its guides with three yellow brackets (stirrups) under it, and a scissor
// jack with a loose grey post on its head, on a base rolled by a handle from the left to under each bracket. The crux is
// that the jack is weak nearly flat and short of stroke nearly open, so it must meet the girder under the roof of middle
// height; only a closed, bare jack rolls under a bracket, and a post once up in one is held there. The versions change
// which bracket has which roof, so what winding up under the left or the right bracket does follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved, type Motion } from '../quiz.ts';

/** The same room as first found, fresh: where its parts stood before any move. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** What a move of the base's handle did to the jack, as handle-click's options: rolled it along (the base gone 3 cm or
 * more), wound it (its head gone 3 cm or more up or down on the base), both, or neither. */
const workedOption = ({ rolled, wound }: { rolled: boolean; wound: boolean }): number =>
  (rolled ? (wound ? 2 : 0) : (wound ? 1 : 3));

/**
 * The brackets' roofs, left to right as the player faces the girder: each one's middle along the room's x, and the
 * height of its underside, now. A roof is a solid box of the girder's as wide as a stirrup (10 cm), between the
 * girder's 2 m flanges and web and the stirrups' 12 mm cheeks.
 */
function roofsOf({ sim }: { sim: Sim }): { x: number; underside: number }[] {
  const girder = sim.desc.bodies.find((body) => body.id === 'girder');
  if (!girder) throw new Error('no girder');
  const at = sim.position('girder');
  return girder.parts
    .flatMap((part) => (part.shape.kind === 'box' && !part.visualOnly && part.shape.size[0] > 0.05 && part.shape.size[0] < 0.5
      ? [{ x: at[0] + part.at[0], underside: at[1] + part.at[1] - part.shape.size[1] / 2 }] : []))
    .sort((first, second) => first.x - second.x);
}

/** The base clicked along so many stops from its start (one action), then the crank so many clicks up (one action
 * for every five). */
const rollThenWind = ({ stops, clicks }: { stops: number; clicks: number }): SolutionStep[] => [
  { click: 'carriage', times: stops }, { click: 'crank', times: clicks },
];

// What the post does as the jack is wound up under a bracket, asked of the left and the right bracket in the same
// words, so that neither question marks its bracket as the one that differs.
const POST = [
  'It rises, still short of the bracket\'s roof',
  'It meets the bracket\'s roof, and the jack stalls',
  'It meets the bracket\'s roof, and lifts the girder',
];
/** Which of POST's options a wind under a bracket left: the girder lifted, the post's ball against the roof over it
 * (within 1.5 cm), or the post risen clear of it (3 cm or more short). */
function postOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  if (visiblyMoved({ motion, body: 'girder' })) return 2;
  const post = sim.position('post');
  const roof = roofsOf({ sim }).find((candidate) => Math.abs(candidate.x - post[0]) < 0.03);
  if (!roof || post[1] - firstFound({ sim }).position('post')[1] < SEEN.metres) return -1;
  const gap = roof.underside - sim.bounds('post').max[1];
  if (gap < 0.015) return 1;
  return gap >= SEEN.metres ? 0 : -1;
}

export default defineQuiz({
  room: 'scissor-jack',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two outcomes by two supports, so that neither the outline's pull nor the plainest support picks one out: the
      // oak block is the room's packing piece, and a solve never uses it.
      options: [
        'Raise the girder into the orange outline, on the bare jack',
        'Raise the girder into the orange outline, on the oak block on the jack',
        'Raise the girder past the orange outline, on the bare jack',
        'Raise the girder past the orange outline, on the oak block on the jack',
      ],
      answer: 0,
      witness: 'The solve: the bare jack rolled under the bracket with the middle roof and wound up some 50 clicks; it meets the roof at about 38 degrees and lifts the girder 15 cm into the outline hanging over it, borne on the jack\'s post, and the game ends there. The block cannot be part of a solve: packed at the start the jack lifts the girder 4 cm and runs out, and a packed jack will not roll under a bracket. The goal is "Raise the iron girder to its outline."',
    },
    {
      id: 'block-where',
      kind: 'perception',
      text: 'Where does the oak block lie, as you first face the girder?',
      options: [
        'On a small table to the left of the girder',
        'On a small table to the right of the girder',
        'On the floor to the left of the girder',
        'On the floor to the right of the girder',
      ],
      answer: 0,
      witness: 'The first view, in every version: the brown oak block on a small white table at the left, in front of the girder\'s left guides.',
      // The player faces the room's -z, so the left is less x; the table's top is 70 cm up.
      check: {
        witness: [],
        read: ({ sim }) => {
          const block = sim.position('oak block'), girder = sim.bounds('girder');
          const side = block[0] < girder.min[0] ? 0 : block[0] > girder.max[0] ? 1 : -1;
          if (side < 0) return -1;
          return block[1] < 0.2 ? 2 + side : side;
        },
      },
    },
    {
      id: 'handle-click',
      kind: 'wiring',
      text: 'What does working the dark blue handle at the jack\'s front left do?',
      // The handle is named by where it is, not as the base's, and no other question names either control, so that
      // which of the two rolls the jack and which winds it is not in the words. No way is named either: what the handle
      // works is the same whichever way it goes, and a way named (to the right) told that the jack rolls, since the
      // handle rides on the base. So the check works it a stop and back, and holds the two ways to agree.
      options: [
        'It rolls the jack along, the jack staying shut',
        'It winds the jack up or down, where it stands',
        'It rolls the jack along, winding it up as it goes',
        'It moves nothing: it is fixed where it is',
      ],
      answer: 0,
      witness: 'One click on the T-handle at the front left corner of the blue base the jack stands on, then one back (two actions): the base rolls 30 cm right along its rails, one stop, the jack\'s post under the left yellow bracket, then 30 cm back left to its start; both ways the jack stays shut (the dark blue crank at its right end winds it). As first found the base stands at its left stop, so a first click the other way goes no further, and moves nothing; the next, this way, rolls it.',
      check: {
        witness: [{ click: 'carriage', times: 1 }],
        read: ({ sim, motion }) => {
          const headAt = (room: Sim): number => room.position('head')[1] - room.position('carriage')[1];
          const out = workedOption({
            rolled: visiblyMoved({ motion, body: 'carriage' }),
            wound: Math.abs(headAt(sim) - headAt(firstFound({ sim }))) >= SEEN.metres,
          });
          // And back the other way, one stop more.
          const headBefore = headAt(sim);
          const back = play({ sim, steps: [{ click: 'carriage', times: -1 }] });
          const backOption = workedOption({
            rolled: visiblyMoved({ motion: back, body: 'carriage' }),
            wound: Math.abs(headAt(sim) - headBefore) >= SEEN.metres,
          });
          return out === backOption ? out : -1;
        },
      },
    },
    {
      id: 'open-then-roll',
      kind: 'intervention',
      text: 'If you wind the jack up five clicks, then roll it right, what happens?',
      // Two options have the raised post catch on the bracket, so that the sense that it must catch does not pick one.
      options: [
        'It stops short, its post against the left yellow bracket',
        'It rolls under the left yellow bracket, its post knocked over',
        'It rolls under the left yellow bracket, its post inside it',
        'It stays where it starts, and will not roll at all',
      ],
      answer: 0,
      witness: 'Five clicks of the crank (one shift-click), then one of the base\'s handle (two actions): the post rises 12 cm, its ball above the feet of the left bracket\'s cheeks, which hang just over the closed post; the base rolls 21 cm and stops 9 cm short of its stop under the bracket, the ball against the bracket\'s left cheek, the post still upright in its guide (the room says nothing: the stop it stands nearest is the one it was sent to). Only a closed jack passes under a bracket: one click open, the cheek presses the post 2 cm down and it squeezes by; two or more, it stops.',
      check: {
        witness: [{ click: 'crank', times: 5 }, { click: 'carriage', times: 1 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0)) return -1;
          const start = firstFound({ sim });
          const travelled = sim.position('carriage')[0] - start.position('carriage')[0];
          if (refused.includes(1) || travelled < SEEN.metres) return 3;
          if (motion.get('post')!.degrees > 30) return 1;
          const left = roofsOf({ sim })[0], post = sim.position('post');
          // Short of the left bracket, its post at the bracket's left cheek (5 to 6 cm from its middle, past the ball).
          if (post[0] < left.x - 0.05) return left.x - post[0] < 0.12 ? 0 : -1;
          if (Math.abs(post[0] - left.x) > 0.02) return -1;
          // Under the bracket, upright: inside it, and still risen (the cheek did not press it back down to closed).
          return sim.position('post')[1] - start.position('post')[1] >= SEEN.metres ? 2 : -1;
        },
      },
    },
    {
      id: 'wind-under-left',
      kind: 'intervention',
      text: 'If you roll the jack under the left yellow bracket, then wind it up ten clicks, what does its post do?',
      options: POST,
      answer: [0, 1, 0],
      witness: 'One click of the base\'s handle, then ten of the crank (three actions). The left bracket\'s roof is the middle one in v0 and the high one in v2, 28 and 37 cm over the closed post, and the post rises 19 cm into the bracket, 8.5 and 17.7 cm short of it; in v1 it is the low one, 10 cm over, and the post meets it at four clicks, the jack at 19 degrees too weak to lift the girder, and stalls (the room says it is held back).',
      check: { witness: rollThenWind({ stops: 1, clicks: 10 }), read: postOption },
    },
    {
      id: 'wind-under-right',
      kind: 'intervention',
      text: 'If you roll the jack under the right yellow bracket, then wind it up ten clicks, what does its post do?',
      options: POST,
      answer: [1, 0, 0],
      witness: 'One click of the base\'s handle, three stops (one action), then ten of the crank (three actions in all). The right bracket\'s roof is the low one in v0, and the post meets it at four clicks and the jack stalls, the girder unmoved; it is the high one in v1 and the middle one in v2, and the post rises 19 cm into the bracket, 17.7 and 8.5 cm short of it.',
      check: { witness: rollThenWind({ stops: 3, clicks: 10 }), read: postOption },
    },
    {
      id: 'post-held-up',
      kind: 'hidden',
      text: 'If you wind the jack up five clicks under a bracket, then five back, what does its post do?',
      options: [
        'It comes back down, resting on the jack\'s head',
        'It stays up, clear of the jack\'s head',
        'It stays up, and the jack will not wind back',
        'It falls over, off the jack\'s head',
      ],
      answer: 1,
      witness: 'One click of the base\'s handle, five of the crank up and five back down (three actions), under the left bracket: the post\'s ball goes up past the steel catches at the bracket\'s foot, which swing up and fall back under it, and from then on hold it up there, 8 cm clear of the jack\'s head as the jack closes, and the base with it, until the reset. Under the low roof (v1) the jack meets it at four clicks and stalls, so the last click down is refused, the jack already shut. It takes three clicks up for the catches to hold: after two the post comes back down.',
      check: {
        witness: [{ click: 'carriage', times: 1 }, { click: 'crank', times: 5 }, { click: 'crank', times: -5 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0) || refused.includes(1)) return -1;
          if (motion.get('post')!.degrees > 30) return 3;
          // A step of several clicks is marked refused if any one of them was, so whether the jack wound back is read
          // from where its head is: back down to where it began, or still up.
          if (sim.position('head')[1] - firstFound({ sim }).position('head')[1] >= SEEN.metres) return 2;
          const clear = sim.position('post')[1] - sim.position('head')[1];
          if (clear >= SEEN.metres) return 1;
          return clear < 0.01 ? 0 : -1;
        },
      },
    },
  ],
});
