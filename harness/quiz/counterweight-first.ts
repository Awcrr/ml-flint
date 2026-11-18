//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lift and weight box's quiz: a lift platform hung over ceiling pulleys against a red box of weights in a glass shaft,
// a winch that hauls the platform down (and stalls against a box over 8 kg past it), and three spares in a rack by the
// hatch. The crux is to load the box while it is down, with the one spare that lifts the crate and leaves the winch
// able to haul. The versions change the iron brick under the deck (2, 4 or 6 kg), so whether lifting a weight out
// brings the platform down, and which spares stall the winch, follow the version.

import { dot, sub, type Vec3 } from '../../src/core/math.ts';
import { solutionOf } from '../../src/core/builder.ts';
import type { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/counterweight-first.ts';
import { SEEN, defineQuiz } from '../quiz.ts';

const PLATFORM = 'lift platform';
const BOX = 'counterweight box';
const WEIGHTS = ['weight 1', 'weight 2', 'weight 3', 'weight 4', 'weight 5', 'weight 6'];
/** An empty place in the box, at the foot of the shaft, as the room's own solution sets a spare into it. */
const BOX_PLACE = (solutionOf(room, 0)[1] as { at: Vec3 }).at;
/** The platform's travel is 1.58 m: past this much it has come all the way. */
const ALL_THE_WAY = 1.2;
/** Short of this much it has only sagged a little; past it, short of ALL_THE_WAY, it has stopped part way. */
const A_LITTLE = 0.4;

/** How far a body has risen (metres, negative for fallen) from where the room builds it, which is where it rests as
 * first found: the platform at the top of its travel, the box at the foot of its shaft. */
const risen = ({ sim, body }: { sim: Sim; body: string }): number =>
  sim.position(body)[1] - sim.desc.bodies.find((candidate) => candidate.id === body)!.at[1];

/** Whether a weight lies in the box as it stands now: within its walls, on its floor. */
const inBox = ({ sim, weight }: { sim: Sim; weight: string }): boolean => {
  const at = sim.position(weight), box = sim.position(BOX);
  return Math.abs(at[0] - box[0]) < 0.3 && Math.abs(at[2] - box[2]) < 0.15 && Math.abs(at[1] - box[1]) < 0.1;
};

/** The weights in the rack in front of the shaft as first found (those not in the box), left to right as the first
 * view shows them, which looks along -z, so its right is +x. They stand there smallest to largest. */
const rackWeights = ({ sim }: { sim: Sim }): string[] =>
  WEIGHTS.filter((weight) => !inBox({ sim, weight })).sort((one, other) => sim.position(one)[0] - sim.position(other)[0]);

/** Where the player's eye is at the start: over the room's spawn, at eye height. */
const startEye = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/**
 * The winch's way, in Sim.click's terms (1 the handle's own), that turns its drum clockwise as the player sees it from
 * where it first stands, face on to the drum. Clockwise as the eye sees it is a turn right-handed about the line of
 * sight (src/play/push.ts), so it is the way whose spin (Sim.clickMotion's, for the handle's way) points along the line
 * of sight from the eye to the drum. Here it is the handle's own way, the one a push anywhere on the drum works it from
 * there; the other way is refused at the start, the drum at its first stop.
 */
const clockwiseAsFaced = ({ sim }: { sim: Sim }): 1 | -1 => {
  const winch = sim.handle('winch');
  const drum = sim.position(winch.body);
  const spin = sim.clickMotion({ handleId: winch.id, at: drum })?.spin;
  if (!spin) throw new Error('the winch has no way to turn');
  return dot(spin, sub(drum, startEye({ sim }))) > 0 ? 1 : -1;
};

/** A rack weight, by where it stands in the rack, set into the empty place in the box, then the winch turned one stop
 * clockwise as faced from the start: three actions. */
const spareThenClick = ({ where }: { where: 'middle' | 'right' }) => ({ sim }: { sim: Sim }): SolutionStep[] => {
  const spare = rackWeights({ sim })[where === 'right' ? 2 : 1];
  return [{ take: spare }, { put: spare, at: BOX_PLACE }, { click: 'winch', times: clockwiseAsFaced({ sim }) }];
};

// What the winch turned one stop clockwise as faced leaves, as first found or with a weight added: the platform hauled
// a turn (a quarter of its travel) down and the box a turn up, or nothing moved, the winch held back.
const WINCH = [
  'The platform comes down a short way; the box goes up',
  'The platform goes up a short way; the box comes down',
  'The platform comes all the way down; the box goes up',
  'Neither moves: the winch will not turn',
];
const winchOption = ({ sim }: { sim: Sim }): number => {
  const fell = -risen({ sim, body: PLATFORM }), rose = risen({ sim, body: BOX });
  if (Math.abs(fell) < SEEN.metres && Math.abs(rose) < SEEN.metres) return 3;
  if (fell >= SEEN.metres && rose >= SEEN.metres) return fell > ALL_THE_WAY ? 2 : 0;
  return fell <= -SEEN.metres && rose <= -SEEN.metres ? 1 : -1;
};

export default defineQuiz({
  room: 'counterweight-first',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises the crate on the lift to the top, so that a lift's usual goal picks none out; they differ
      // only in a plain closing clause, each a thing a lift could be wanted for, so that none is the plainest.
      options: [
        'Raise the crate on the lift platform to the top, and leave it there',
        'Raise the crate on the lift platform to the top, and take it off there',
        'Raise the crate on the lift platform to the top, then lower it again',
        'Raise the crate on the lift platform to the top, with the rack empty',
      ],
      answer: 0,
      witness: 'The solve: the crate rides up on the platform into its orange outline at the top of the glass case (the outline shows in the first view), and the room is solved there. The platform comes down for the crate only by the winch once the box is loaded enough to lift it. The goal is "Bring the crate up on the lift platform to its outline at the top."',
    },
    {
      id: 'weights-in-box',
      kind: 'perception',
      text: 'How many weights lie in the red box in the glass shaft?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 1,
      witness: 'The first view, in every version: three dark iron weights in the red box at the foot of the shaft on the right, two of its five places empty.',
      check: { witness: [], read: ({ sim }) => WEIGHTS.filter((weight) => inBox({ sim, weight })).length - 2 },
    },
    {
      id: 'winch-click',
      kind: 'wiring',
      text: 'What does turning the winch one stop clockwise, as you face it, do?',
      options: WINCH,
      answer: 0,
      witness: 'Turn the winch one stop clockwise as faced from the start (one action): its drum winds a turn of the cable that runs along the floor and up under the deck, and the platform comes about 0.35 m down (a quarter of its travel) while the red box goes as far up its shaft. The winch only hauls the platform down. The way is checked in the simulator: the witness\'s sign is the one whose spin (Sim.clickMotion) points along the line of sight from the spawn at eye height to the drum, clockwise as seen, which is the handle\'s own way (+1); the other way is refused at the start.',
      check: { witness: ({ sim }) => [{ click: 'winch', times: clockwiseAsFaced({ sim }) }], read: winchOption },
    },
    {
      id: 'lift-weight-out',
      kind: 'intervention',
      text: 'If you lift one of the weights out of the red box, what does the lift platform do?',
      // How far it comes down, if at all, in four plain steps, none stressed and none naming what might hold it.
      options: [
        'It stays where it is',
        'It runs all the way down',
        'It runs halfway down, then stops',
        'It sinks a little, then stops',
      ],
      answer: [0, 0, 1],
      witness: 'Take one of the box\'s weights (one action). The box is left 14 kg against a platform of 13 kg (v0) or 11 kg (v1), which stays at the top; in v2 the platform is 15 kg and runs all the way down by itself, the box going up out of reach. The winch\'s cable only hauls down, so it holds nothing up.',
      check: {
        witness: [{ take: 'weight 1' }],
        read: ({ sim }) => {
          const fell = -risen({ sim, body: PLATFORM });
          if (fell <= -SEEN.metres) return -1;
          if (fell < SEEN.metres) return 0;
          if (fell > ALL_THE_WAY) return 1;
          return fell < A_LITTLE ? 3 : 2;
        },
      },
    },
    {
      id: 'largest-spare-winch',
      kind: 'hidden',
      // Named by where it stands, as the first view shows it, so that the words do not say it is the heaviest.
      text: 'If you set the right-hand weight in the rack into the red box, what does turning the winch one stop clockwise, as you face it, then do?',
      options: WINCH,
      answer: [3, 3, 0],
      witness: 'What holds the winch back: the right-hand spare, the largest (6 kg), into an empty place in the box, then the winch turned one stop clockwise as faced (three actions; the way checked as in winch-click). The box is then 22 kg, 9 kg past the platform in v0 and 11 in v1, more than the winch hauls against (8), so it is held back and nothing moves; in v2 it is 7 kg past the 15 kg platform, and the platform comes a turn down.',
      check: { witness: spareThenClick({ where: 'right' }), read: winchOption },
    },
    {
      id: 'middle-spare-winch',
      kind: 'intervention',
      text: 'If you set the middle weight in the rack into the red box, what does turning the winch one stop clockwise, as you face it, then do?',
      options: WINCH,
      answer: [0, 3, 0],
      witness: 'The middle spare (4 kg, v0\'s answer) into an empty place in the box, then the winch turned one stop clockwise as faced (three actions; the way checked as in winch-click). The box is then 20 kg, 7 kg past the platform in v0 and 5 in v2, and the platform comes a turn down; in v1 it is 9 kg past the 11 kg platform, and the winch is held back.',
      check: { witness: spareThenClick({ where: 'middle' }), read: winchOption },
    },
  ],
});
