//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lift fork's quiz: a lamp's beam runs through the windows of two iron shutters to a target; each shutter rests on the
// notches of a weighted catch, and a lift fork on a carriage between them only pushes up. The crux is that a catch lets
// go only once its shutter is lifted past its top notch, and takes hold again only at the bottom. The versions change
// which shutter stands at the bottom and where each window stands, so what the right shutter does as the fork goes up
// and down under it, where its window comes to, and which shutter a raised fork can pass under, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

const SHUTTERS = ['left shutter', 'right shutter'];
/** The notches' spacing up a shutter's toothed strip, as the room builds them: a click of the fork lifts a shutter one. */
const NOTCH = 0.08;
/** The colour of a shutter's window, the dark slot through it, as the room builds it. */
const WINDOW_COLOR = '#2a2b31';

/** The shutter standing lower as first found (at the bottom of its frame, in every version), or higher. */
const shutterAt = ({ sim, which }: { sim: Sim; which: 'lower' | 'higher' }): string => {
  const [left, right] = SHUTTERS.map((shutter) => sim.position(shutter)[1]);
  return (left < right) === (which === 'lower') ? 'left shutter' : 'right shutter';
};

/** The carriage's click from the middle, as first found, to stand the fork under a shutter. */
const toShutter = ({ sim, shutter }: { sim: Sim; shutter: string }): SolutionStep =>
  ({ click: 'carriage', times: sim.position(shutter)[0] > sim.position('carriage')[0] ? 1 : -1 });

/** How far a shutter's window stands above the lamp's beam, in notches (below is negative). */
function windowAboveBeam({ sim, shutter }: { sim: Sim; shutter: string }): number {
  const lamp = sim.desc.emitters[0];
  const beam = sim.position(lamp.body)[1] + lamp.at[1];
  const window = sim.desc.bodies.find((body) => body.id === shutter)!.parts.find((piece) => piece.color === WINDOW_COLOR);
  if (!window) throw new Error(`${shutter} has no window`);
  return (sim.position(shutter)[1] + window.at[1] - beam) / NOTCH;
}

/** The carriage under the right shutter and the fork up two stops: the first half of right-up-and-down's witness. */
const RIGHT_UP_TWO: SolutionStep[] = [{ click: 'carriage', times: 1 }, { click: 'fork', times: 2 }];

/** The fork raised four stops between the shutters, lifting nothing, then the carriage clicked toward the left. */
const RAISED_LEFT: SolutionStep[] = [{ click: 'fork', times: 4 }, { click: 'carriage', times: -1 }];

export default defineQuiz({
  room: 'past-the-top',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two places by two heights, each named as plainly as the others, so that neither a specific place among vague
      // ones nor the height alone picks one out.
      options: [
        'Light the target, the fork down between the shutters',
        'Light the target, the fork up between the shutters',
        'Light the target, the fork down under the right shutter',
        'Light the target, the fork up under the right shutter',
      ],
      answer: 0,
      witness: 'The solve, and the outline: the room is solved once the beam runs through both windows to the target with the fork back down in its outline, between the shutters where it starts. The goal is "Shine the lamp through the windows in both shutters onto the target, with the lift fork lowered in its outline."',
    },
    {
      id: 'lamp-side',
      kind: 'perception',
      text: 'As you first face the two shutters, where does the lamp stand?',
      options: ['To their left', 'To their right', 'Above them, at the middle', 'On the floor in front of them'],
      answer: 0,
      witness: 'The first view, in every version: the red lamp on a post left of the shutters, its beam running right into the left shutter; the target on a post to their right.',
      // The player faces the room's -z, so its left is less x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const lamp = sim.position(sim.desc.emitters[0].body);
          const xs = SHUTTERS.map((shutter) => sim.position(shutter)[0]);
          if (lamp[0] < Math.min(...xs) - 0.25) return 0;
          if (lamp[0] > Math.max(...xs) + 0.25) return 1;
          return lamp[1] > Math.max(...SHUTTERS.map((shutter) => sim.position(shutter)[1])) + 0.4 ? 2 : 3;
        },
      },
    },
    {
      id: 'right-up-and-down',
      kind: 'wiring',
      text: 'If you raise the fork two clicks under the right shutter, then lower it again, what does that shutter do?',
      // Three options of one shape, so that the one where the shutter never moves is not the odd one out.
      options: [
        'It rises, then stays up as the fork goes down',
        'It rises, then goes back down with the fork',
        'It stays put as the fork goes up and down',
      ],
      answer: [0, 0, 2],
      witness: 'The carriage clicked under the right shutter, the fork up two stops and down two (three actions). The fork drives a shutter only up, from below, once it reaches it. In v0 and v1 the right shutter stands at the bottom: the fork lifts it two notches, and when the fork comes down the catch beside it holds it on its second notch, dropping only the 2 to 3 cm the fork held it over the notch. In v2 it rests three notches up, and the fork\'s second stop stands 5 cm short of it, so it never moves.',
      check: {
        witness: [...RIGHT_UP_TWO, { click: 'fork', times: -2 }],
        read: ({ sim }) => {
          const lifted = atStart({ sim: new Sim(sim.desc) });
          const startHeight = lifted.position('right shutter')[1];
          play({ sim: lifted, steps: RIGHT_UP_TWO });
          const rise = lifted.position('right shutter')[1] - startHeight;
          const ended = sim.position('right shutter')[1] - startHeight;
          // Never lifted, the fork short of it: it must then be where it began.
          if (rise < SEEN.metres) return Math.abs(ended) < SEEN.metres ? 2 : -1;
          // How far it dropped once the fork came down: a third of a notch (the 2 to 3 cm the fork holds it over its
          // notch), or the whole two and a third; a notch and a third (a catch taking it on the notch below) is neither.
          const dropped = (rise - ended) / NOTCH;
          if (dropped < 0.65) return 0;
          return dropped > 1.8 ? 1 : -1;
        },
      },
    },
    {
      id: 'right-four-clicks',
      kind: 'intervention',
      // Four clicks, as raised-fork-sideways raises it, not three: three, a count no other question uses, would stand
      // out as the setting that brings the window to the beam, which it is in v0.
      text: 'If you raise the fork four clicks under the right shutter, where is that shutter\'s window then?',
      options: ['Below the lamp\'s beam', 'Level with the lamp\'s beam', 'Above the lamp\'s beam'],
      answer: [2, 1, 2],
      witness: 'The carriage clicked under the right shutter, then the fork up four stops (two actions). In v0 the right shutter rises from the bottom onto its fourth notch, its window a notch above the beam; in v1 onto its fourth notch, its window level with the beam and the target; in v2 the shutter starts on its third notch, two above the beam, and the fork lifts it onto its fourth, three above.',
      check: {
        witness: [{ click: 'carriage', times: 1 }, { click: 'fork', times: 4 }],
        read: ({ sim }) => {
          const above = windowAboveBeam({ sim, shutter: 'right shutter' });
          // The fork holds a shutter it lifts 2 to 3 cm (a third of a notch) over its notch.
          if (above > 0.6) return 2;
          return above < -0.4 ? 0 : 1;
        },
      },
    },
    {
      id: 'top-then-lower',
      kind: 'hidden',
      text: 'If you raise the fork six clicks under the higher shutter, then lower it again, where does that shutter end up?',
      options: ['Lower than it started', 'Back where it started', 'Higher than it started'],
      answer: 0,
      witness: 'The carriage clicked under the higher shutter (the left in v0 and v1, the right in v2), the fork up six stops, its top, and down five (four actions): past its top notch the brass block low on the strip swings the catch back off the teeth, and the shutter rides the fork down, 1.7 to 3.7 notches below where it started after five stops down, and to the bottom with the sixth, where the other block sets the catch again.',
      check: {
        witness: ({ sim }) => [toShutter({ sim, shutter: shutterAt({ sim, which: 'higher' }) }), { click: 'fork', times: 6 }, { click: 'fork', times: -5 }],
        read: ({ sim }) => {
          const firstFound = atStart({ sim: new Sim(sim.desc) });
          const shutter = shutterAt({ sim: firstFound, which: 'higher' });
          const moved = sim.position(shutter)[1] - firstFound.position(shutter)[1];
          if (moved <= -SEEN.metres) return 0;
          return moved < SEEN.metres ? 1 : 2;
        },
      },
    },
    {
      id: 'raised-fork-sideways',
      kind: 'hidden',
      // Four clicks, not one: raised one click, the fork passes under just the shutter resting up, which the other
      // questions' words point to as the left (they name the right one and "the higher shutter"). Raised
      // four, it runs into the edge of a shutter on its fourth notch as well, where v0's left rests, and passes under only
      // v1's left, on its top notch.
      text: 'If you raise the fork four clicks as first found, under which shutters can the pink carriage then carry it?',
      options: ['Under either shutter', 'Under the left shutter only', 'Under the right shutter only', 'Under neither shutter'],
      answer: [3, 1, 3],
      witness: 'The fork up four stops between the shutters, lifting nothing, then the carriage clicked left and on to the right (three actions). The raised tines pass under a shutter resting on its top notch but run into the edge of one lower down, and the screen says something is holding the carriage back: in v0 the left shutter rests on its fourth notch and the right at the bottom, so neither lets it by; in v1 the left rests on its top notch and lets it by, the right at the bottom; in v2 the left is at the bottom and the right on its third notch, so neither does.',
      check: {
        // The carriage clicked on to the right from wherever the left click left it: two stops from the left, one from
        // the middle.
        witness: ({ sim }) => {
          const tried = atStart({ sim: new Sim(sim.desc) });
          play({ sim: tried, steps: RAISED_LEFT });
          const reachedLeft = Math.abs(tried.position('carriage')[0] - tried.position('left shutter')[0]) < 0.1;
          return [...RAISED_LEFT, { click: 'carriage', times: reachedLeft ? 2 : 1 }];
        },
        read: ({ sim }) => {
          const tried = atStart({ sim: new Sim(sim.desc) });
          const firstFound = SHUTTERS.map((shutter) => tried.position(shutter)[1]);
          play({ sim: tried, steps: RAISED_LEFT });
          const under = (room: Sim, shutter: string) => Math.abs(room.position('carriage')[0] - room.position(shutter)[0]) < 0.1;
          const left = under(tried, 'left shutter'), right = under(sim, 'right shutter');
          // Neither shutter moved on the way: a fork that lifted one as it went under would be no option here.
          if (SHUTTERS.some((shutter, index) => Math.abs(sim.position(shutter)[1] - firstFound[index]) >= SEEN.metres)) return -1;
          if (left && right) return 0;
          if (left) return 1;
          return right ? 2 : 3;
        },
      },
    },
  ],
});
