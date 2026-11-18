//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bent shaft's quiz: a hand wheel on a bench turns a small mirror through a shaft bent twice by universal joints, and
// a lamp's beam off the mirror sweeps the walls past a grey disc. The crux is the joints: out of line the beam lurches
// past the disc, until the lever, which goes over only at the wheel's one notch, frees the crank on the slanting shaft
// to line them up. The versions change the upper joint's skew and the one-faced mirror's turn on its shaft, so where
// the wheel's first stop either way leaves the beam, on a wall or still on the mirror's black back, follows the version.

import { dot, length, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, turned } from '../quiz.ts';

/** The hand wheel four stops anticlockwise as seen from where the player starts (see wheelTurnSeen), from the start:
 * the notch in its rim comes from the rim's front to its top, under the lever's finger, the first step of the room's
 * solution. */
const TO_NOTCH: SolutionStep = { click: 'hand wheel', times: -4 };
const LEVER_OVER: SolutionStep = { click: 'lever', times: 1 };

/**
 * Which way the hand wheel stands turned from where it starts, as seen from where the player starts (the spawn, at eye
 * height): 1 clockwise, -1 anticlockwise, 0 not visibly turned, or its face seen too nearly edge on to say. From the
 * spawn the player sees the wheel's left face, from in front and to the left, its axle along the bench 71 degrees off
 * the line of sight. A turn right-handed about the line of sight is clockwise as the eye sees it (src/play/push.ts).
 */
function wheelTurnSeen({ sim }: { sim: Sim }): number {
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(sim.position('hand wheel'), eye);
  const axle = sim.desc.joints.find((joint) => joint.id === sim.handle('hand wheel').joint)!.axis;
  const facing = dot(axle, sight) / (length(axle) * length(sight));
  const degrees = turned({ sim, body: 'hand wheel', axis: axle });
  if (Math.abs(facing) < 0.2 || Math.abs(degrees) < SEEN.degrees) return 0;
  return Math.sign(degrees * facing);
}
const CLOCKWISE = 1, ANTICLOCKWISE = -1;

/** Where the lamp's beam ends after the mirror, by the wall it falls on, the lamp, or the mirror itself. Not by the
 * grey disc, which the goal question asks about: a disc the beam questions measured from would say it is the target.
 * Nor left or right on the far wall, which invites a guess at which way a bent shaft turns. */
const BEAM_ENDS = ['On the far wall', 'On the right-hand wall', 'Back on the lamp', 'At the mirror'];
/** The ends the wheel's one stop anticlockwise is asked among. Not BEAM_ENDS with the wall behind added, which would
 * single out v0's answer as the one option the clockwise question lacks: two walls are new here, the wall behind
 * (where v0's beam goes) and the left-hand wall (where a guess that anticlockwise swings the beam left would go), and
 * the right-hand wall, where v0's beam starts, makes way for them, five options being the most. */
const BACK_ONE_ENDS = ['On the far wall', 'On the left-hand wall', 'On the wall behind you', 'Back on the lamp', 'At the mirror'];

type BeamPlace = 'far wall' | 'right-hand wall' | 'left-hand wall' | 'wall behind' | 'lamp' | 'mirror';
const PLACE_OF: Record<string, BeamPlace> = {
  'On the far wall': 'far wall',
  'On the right-hand wall': 'right-hand wall',
  'On the left-hand wall': 'left-hand wall',
  'On the wall behind you': 'wall behind',
  'Back on the lamp': 'lamp',
  'At the mirror': 'mirror',
};
/** Where the lamp's beam ends now: at the mirror where it meets the mirror's black back, back on the lamp, or on a
 * wall at least 30 cm from a corner: the far wall (the room's -z), the right-hand wall (+x, as the first view shows
 * it), the left-hand wall (-x) or the wall behind the player (+z). Null in a corner or anywhere else. */
function beamPlace({ sim }: { sim: Sim }): BeamPlace | null {
  const path = sim.beams[0];
  if (!path || path.length < 2) return null;
  const end = path[path.length - 1];
  if (path.length === 2) {
    const mirror = sim.position('mirror');
    return Math.hypot(end[0] - mirror[0], end[2] - mirror[2]) < 0.15 ? 'mirror' : null;
  }
  const lamp = sim.position('lamp');
  if (Math.hypot(end[0] - lamp[0], end[2] - lamp[2]) < 0.25) return 'lamp';
  const [width, , depth] = sim.desc.size;
  const cornerMargin = 0.3;
  const alongFarOrBehind = Math.abs(end[0]) < width / 2 - cornerMargin;
  const alongSides = Math.abs(end[2]) < depth / 2 - cornerMargin;
  if (Math.abs(end[2] + depth / 2) < 0.1 && alongFarOrBehind) return 'far wall';
  if (Math.abs(end[2] - depth / 2) < 0.1 && alongFarOrBehind) return 'wall behind';
  if (Math.abs(end[0] - width / 2) < 0.1 && alongSides) return 'right-hand wall';
  if (Math.abs(end[0] + width / 2) < 0.1 && alongSides) return 'left-hand wall';
  return null;
}
/** Which of `options` the beam does now (see beamPlace), or -1 where it ends at none of them. */
const beamEndAmong = ({ sim, options }: { sim: Sim; options: string[] }): number => {
  const place = beamPlace({ sim });
  return place === null ? -1 : options.findIndex((option) => PLACE_OF[option] === place);
};
/** Which of BEAM_ENDS the beam does now. A beam that ends on another wall, or in a corner, is none of the options. */
const beamEnd = ({ sim }: { sim: Sim }): number => beamEndAmong({ sim, options: BEAM_ENDS });

/** Whether the lever has gone over: 8 degrees over from where it rests, its finger in the notch, where held up by the
 * rim it springs back within 2. */
const leverIsOver = ({ sim }: { sim: Sim }): boolean => turned({ sim, body: 'lever', axis: [0, 0, 1] }) > 5;

/** A fresh room as first found, with some moves played on it. */
const freshWith = ({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): Sim => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps });
  return fresh;
};

/** How far the mirror stands turned about its upright shaft in one room from where it stands in another, in degrees,
 * wrapped to 0..180. */
function mirrorTurnedBetween({ from, to }: { from: Sim; to: Sim }): number {
  const difference = turned({ sim: to, body: 'mirror', axis: [0, 1, 0] }) - turned({ sim: from, body: 'mirror', axis: [0, 1, 0] });
  return Math.abs(((difference + 540) % 360) - 180);
}

/** The hue (degrees), saturation and brightness (0 to 1) of a colour like '#d4a83c'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number; value: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0, value: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most, value: most };
};

export default defineQuiz({
  room: 'bent-shaft',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two of the four are about the disc, so that reading the one object named that no beam question names as the
      // target (a light puzzle's habit) leaves two goals, not one; the other a sweep across it and back, which cranking
      // round does without solving. The disc is not called grey, which would say the slanting shaft is not (the
      // perception question).
      options: [
        'Bring the beam to rest on the disc on the pole',
        'Bring the beam across the disc on the pole and back',
        'Bring the beam to rest back on the lamp',
        'Bring the beam to rest on the wall behind you',
      ],
      answer: 0,
      witness: 'The solve: the wheel four clicks back to its notch, the lever over, the crank on the slanting shaft turned until the joints line up, the lever back, and the wheel on to the stop that puts the beam on the disc, which lights. The goal is "Light the target on the far wall." The wheel cranked round from the start takes the beam across the disc and back, never stopping on it, and solves nothing.',
    },
    {
      id: 'shaft-colour',
      kind: 'perception',
      text: 'What colour is the slanting shaft in the middle of the machine on the bench?',
      options: ['Yellow', 'Grey', 'Blue', 'Black'],
      answer: 0,
      witness: 'The first view, in every version: the middle shaft rising at 45 degrees from the first joint to the second is brass yellow, its two yokes too, between the grey shafts of the wheel and the mirror.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const color = sim.desc.bodies.find((body) => body.id === 'lower half')!.parts[0].color;
          if (typeof color !== 'string' || !color.startsWith('#')) return -1;
          const { hue, saturation, value } = hueOf({ color });
          // Brass (#d4a83c, hue 43) shows yellow in the first view; a colourless shaft shows grey, or black if dark.
          if (saturation < 0.25) return value < 0.3 ? 3 : 1;
          if (hue >= 35 && hue <= 70) return 0;
          return hue >= 190 && hue <= 250 ? 2 : -1;
        },
      },
    },
    {
      id: 'left-click-wheel',
      kind: 'intervention',
      text: 'If you turn the hand wheel one stop clockwise, as seen from where you start, where does the lamp\'s beam end?',
      options: BEAM_ENDS,
      answer: [0, 3, 3],
      witness: 'The hand wheel one stop clockwise as seen from the start (one action), the handle\'s own way (+1): the check reads the wheel\'s turn about its axle against the line of sight from the spawn, which sees its left face, and finds it clockwise. Anticlockwise instead, v0\'s beam would end on the wall behind the player, so the way is named. In v0 the mirror starts with its silvered face to the lamp, the beam going off to the right-hand wall, and the click turns it 40 degrees, the beam onto the far wall (1.2 m right of middle, in the view just right of the disc); in v1 and v2 the mirror starts with its black back to the lamp, and the click turns it 35 or 25 degrees, its back still to the lamp, so the beam still ends at the mirror.',
      check: {
        witness: [{ click: 'hand wheel', times: 1 }],
        read: ({ sim }) => (wheelTurnSeen({ sim }) === CLOCKWISE ? beamEnd({ sim }) : -1),
      },
    },
    {
      id: 'four-right-clicks',
      kind: 'intervention',
      // One stop, not the four of the solution's first step: asked as four stops, v0's answer (at the mirror) can be
      // guessed from the words, so large a turn bringing a one-faced mirror's back round to the lamp, which is what
      // v0's mirror does there. One stop is the obvious first try, the other way from left-click-wheel's.
      text: 'If you turn the hand wheel one stop anticlockwise, as seen from where you start, where does the lamp\'s beam end?',
      options: BACK_ONE_ENDS,
      answer: [2, 4, 4],
      witness: 'The hand wheel one stop anticlockwise as seen from the start (one action), against the handle\'s own way (-1): the check reads the wheel\'s turn about its axle against the line of sight from the spawn and finds it anticlockwise. Clockwise instead is left-click-wheel\'s move, the beam on the far wall in v0, so the way is named. In v0 the mirror starts with its silvered face to the lamp, the beam on the right-hand wall, and the click turns it 40 degrees back, the beam round onto the wall behind the player, almost straight behind where the player starts: from the start it now leaves the mirror toward the player, out of the frame\'s right edge and past the player\'s right, and turned round the player sees it end on the wall. In v1 and v2 the mirror starts with its black back to the lamp, and the click turns it 25 or 35 degrees, its back still to the lamp, so the beam still ends at the mirror.',
      check: {
        witness: [{ click: 'hand wheel', times: -1 }],
        read: ({ sim }) => (wheelTurnSeen({ sim }) === ANTICLOCKWISE ? beamEndAmong({ sim, options: BACK_ONE_ENDS }) : -1),
      },
    },
    {
      id: 'turns-mirror',
      kind: 'wiring',
      text: 'Which of these turns the mirror when you click it?',
      options: [
        'The hand wheel, but not the crank on the slanting shaft',
        'The crank on the slanting shaft, but not the hand wheel',
        'Both the hand wheel and the crank on the slanting shaft',
        'Neither the hand wheel nor the crank on the slanting shaft',
      ],
      answer: 0,
      witness: 'Click the hand wheel once, then the crank on the slanting shaft once (two actions): the wheel turns the whole bent shaft and the mirror with it, the beam moving; the crank does nothing, since the sleeve locks the shaft\'s two halves together and the wheel holds them.',
      check: {
        witness: [{ click: 'hand wheel', times: 1 }, { click: 'collar', times: 1 }],
        read: ({ sim }) => {
          // The room after the wheel's click alone, to tell what each click turned.
          const start = atStart({ sim: new Sim(sim.desc) });
          const afterWheel = freshWith({ sim, steps: [{ click: 'hand wheel', times: 1 }] });
          const byWheel = mirrorTurnedBetween({ from: start, to: afterWheel }) >= 5;
          const byCrank = mirrorTurnedBetween({ from: afterWheel, to: sim }) >= 5;
          if (byWheel) return byCrank ? 2 : 0;
          return byCrank ? 1 : 3;
        },
      },
    },
    {
      id: 'lever-needs',
      kind: 'hidden',
      text: 'When will the lever go over if you click it?',
      options: [
        'Only with the hand wheel turned to one place',
        'Only with the crank on the slanting shaft turned to one place',
        'Only with the wheel and the crank each turned to one place',
        'At any time: nothing holds it back',
      ],
      answer: 0,
      witness: 'Click the lever as first found, then turn the hand wheel four stops anticlockwise, as seen from the start, and click the lever again (three actions). As first found the lever dips and springs back ("Something is holding it back"): its finger meets the wheel\'s rim. Four clicks back bring the one notch in the rim under the finger, and the lever goes over and stays, the crank on the shaft never touched.',
      check: {
        witness: [LEVER_OVER, TO_NOTCH, LEVER_OVER],
        read: ({ sim }) => {
          // The lever as first found, clicked: over at once, or held up by the rim.
          if (leverIsOver({ sim: freshWith({ sim, steps: [LEVER_OVER] }) })) return 3;
          return leverIsOver({ sim }) ? 0 : -1;
        },
      },
    },
  ],
});
