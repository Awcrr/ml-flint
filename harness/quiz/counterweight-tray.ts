//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Portcullis and lamp's quiz: a heavy portcullis in a tall frame, a slit of a window low in it and a lamp's beam across
// it higher up, cranked by a weak winch whose cable runs over the right-hand pulley, and counterweighted by a tray on a
// cable over the left one, for four iron bricks on a bench. The crux is that the winch lifts only the difference: too
// little in the tray and the crank stalls, too much and the portcullis floats to the top, its window past the beam. The
// versions change the portcullis's iron foot (the portcullis 11, 13 or 17 kg), so which bricks float it follows them.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, massOf, visiblyMoved, type Motion } from '../quiz.ts';

/** The bricks on the bench, smallest first, by the size they show (as big as they are heavy). */
function bricksBySize({ desc }: { desc: RoomDesc }): string[] {
  const volume = (id: string): number => {
    const shape = desc.bodies.find((body) => body.id === id)!.parts[0].shape;
    return shape.kind === 'box' ? shape.size[0] * shape.size[1] * shape.size[2] : 0;
  };
  return desc.bodies.filter((body) => body.carry).map((body) => body.id).sort((first, second) => volume(first) - volume(second));
}

/** The brick at the right end of the bench as first found: the largest, since the room lays them smallest at the left. */
const rightEndBrick = ({ sim }: { sim: Sim }): string =>
  sim.desc.bodies.filter((body) => body.carry).map((body) => body.id)
    .sort((first, second) => sim.position(second)[0] - sim.position(first)[0])[0];

/** One brick, taken from the bench and set in the tray: two actions. */
const intoTray = ({ brick, offset }: { brick: string; offset?: [number, number] }): SolutionStep[] => [
  { take: brick },
  offset ? { put: brick, on: 'tray', offset } : { put: brick, on: 'tray' },
];

/** The two middle bricks of the four set in the tray, the bigger to its left and the smaller to its right, as the
 * room's solution sets a pair: four actions. */
const twoMiddleIntoTray = ({ desc }: { desc: RoomDesc }): SolutionStep[] => {
  const [, smaller, bigger] = bricksBySize({ desc });
  return [...intoTray({ brick: bigger, offset: [-0.11, 0] }), ...intoTray({ brick: smaller, offset: [0.13, 0] })];
};

/** Where the portcullis stands as first found: on a fresh room in the same version. */
const startHeight = ({ desc }: { desc: RoomDesc }): number => atStart({ sim: new Sim(desc) }).position('portcullis')[1];

/** How far the portcullis stands above where it was first found, in metres. */
const risen = ({ sim }: { sim: Sim }): number => sim.position('portcullis')[1] - startHeight({ desc: sim.desc });

/** How far up its guide the portcullis can go: its slide's upper limit, in metres from where it is built. */
const travel = ({ sim }: { sim: Sim }): number => sim.desc.joints.find((joint) => joint.b === 'portcullis')!.limits![1];

const CAN_WIND = [
  'Yes: it winds the portcullis up',
  'No: the crank turns, then stalls',
  'No: the crank will not turn at all',
  'No: it has already risen by itself',
];
/** Two clicks of the crank, one action: the first winds in the cable's slack and lifts a portcullis the winch can lift
 * only 2 cm, too little to be seen, the second 8 cm more. */
const TWO_CLICKS: SolutionStep = { click: 'crank', times: 2 };
/** Which of CAN_WIND's options a brick in the tray and two clicks of the crank left: the portcullis floated up (two
 * clicks wind it 10 cm at most, five 33 cm, so risen half a metre it rose by itself), wound up, or still down under a
 * crank that turned and stopped, or did not turn. */
const canWindOption = ({ sim, motion }: { sim: Sim; motion: Motion }): number => {
  const rise = risen({ sim });
  if (rise > 0.5) return 3;
  if (rise >= SEEN.metres) return 0;
  if (rise <= -SEEN.metres) return -1;
  return visiblyMoved({ motion, body: 'drum' }) ? 1 : 2;
};

/** The hue (degrees) and spread (0 to 1, the largest channel less the smallest) of a colour like '#f0c04a'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

export default defineQuiz({
  room: 'counterweight-tray',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option sends the beam through a gap, so that "through", the word for passing a gate, picks none out, and
      // the stereotype of lifting a gate to let light under it points to a wrong one. The window is not named: a
      // portcullis with a window, said only in the right option, would tell a blind reader which way the beam is to go.
      // It is plain in the first view, a dark slit low on the planks.
      options: [
        'Shine the lamp on the grey disc through a gap in the portcullis',
        'Shine the lamp on the grey disc through a gap under the portcullis',
        'Shine the lamp on the grey disc through a gap over the portcullis',
        'Shine the lamp on the grey disc through a gap beside the portcullis',
      ],
      answer: 0,
      witness: 'The solve: the pair of bricks that leaves the winch 1 kg to lift in the tray, then eleven clicks of the crank wind the portcullis up 0.8 m, its slit of a window on the lamp\'s beam, and the grey disc behind the crank lights. The gap in it is that slit: floated to the top, its foot is still 20 cm below the beam, so no gap opens under it; it cannot go lower than its sill, so none over it; and its edges run in the frame\'s guides, so none beside it. The goal is "Light the target on the back wall through the window in the portcullis."',
    },
    {
      id: 'tray-colour',
      kind: 'perception',
      text: 'What colour is the tray that hangs beside the portcullis?',
      options: ['Yellow', 'Teal', 'Red', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: the tray hangs high on the left of the frame, yellow, with a dark iron bail (the meadow palette\'s third accent, #f0c04a). The crank\'s drum is teal, the lamp red, the bricks and the disc grey.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const tray = sim.desc.bodies.find((body) => body.id === 'tray')!;
          const { hue, spread } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: tray.parts[0].color ?? '#808080' }) });
          if (spread < 0.15) return 3;
          if (hue >= 35 && hue <= 70) return 0;
          if (hue >= 150 && hue <= 200) return 1;
          return hue <= 20 || hue >= 340 ? 2 : -1;
        },
      },
    },
    {
      id: 'crank-pulley',
      kind: 'wiring',
      text: 'When you click the crank once, which of the two pulleys at the top of the frame turns?',
      options: ['The left one', 'The right one', 'Both of them', 'Neither of them'],
      answer: 1,
      witness: 'One click of the crank as first found (one action): the drum winds in its cable\'s slack, 34 degrees, and the right-hand pulley, over which that cable runs to the portcullis top, turns 15 degrees with it; then the winch stalls under the portcullis, so the left-hand pulley, the tray\'s, stays still.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim, motion }) => {
          // The two pulleys, left and right as the player faces the frame (the room's +x is the right).
          const [left, right] = sim.desc.bodies.filter((body) => body.id.endsWith('sheave')).map((body) => body.id)
            .sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);
          const leftTurned = visiblyMoved({ motion, body: left }), rightTurned = visiblyMoved({ motion, body: right });
          if (leftTurned && rightTurned) return 2;
          if (leftTurned) return 0;
          return rightTurned ? 1 : 3;
        },
      },
    },
    {
      id: 'largest-brick',
      kind: 'hidden',
      text: 'If you set the brick at the right end of the bench in the tray, can the crank then wind the portcullis up?',
      // Named by where it lies, not as the largest: "the largest brick" reads blind as the too-heavy one, the trap that
      // floats the portcullis, which it is in two versions of three. The first view shows it plainly the biggest.
      options: CAN_WIND,
      answer: [3, 3, 1],
      witness: 'The brick at the right end of the bench, the largest (12 kg), into the tray, then two clicks of the crank (three actions). With the tray it outweighs v0\'s 11 kg and v1\'s 13 kg portcullis, which floats to the top of its frame as the brick goes in, the tray sinking, and the clicks only wind in slack cable; v2\'s 17 kg portcullis stays down, and the crank turns 34 degrees and stalls, 3 kg over the 2 kg the winch lifts.',
      check: { witness: ({ sim }) => [...intoTray({ brick: rightEndBrick({ sim }) }), TWO_CLICKS], read: canWindOption },
    },
    {
      id: 'second-largest-brick',
      kind: 'hidden',
      text: 'If you set the second-largest brick in the tray, can the crank then wind the portcullis up?',
      options: CAN_WIND,
      answer: 1,
      witness: 'The second-largest brick (6 kg) into the tray, as the room\'s solution begins in v0 and v1, then two clicks of the crank (three actions): the portcullis still outweighs the tray by 3, 5 or 9 kg, more than the winch\'s 2, so the crank turns 34 degrees, taking up its cable\'s slack, and stalls, the second click turning it no further and the portcullis staying down. (Where the winch can lift it, the first click lifts it only 2 cm, the second 8 cm more.)',
      check: { witness: ({ sim }) => [...intoTray({ brick: bricksBySize({ desc: sim.desc })[2] }), TWO_CLICKS], read: canWindOption },
    },
    {
      id: 'two-middle-bricks',
      kind: 'hidden',
      text: 'Which is heavier: the portcullis, or the tray with the two middle bricks from the bench in it?',
      // Asked as which is heavier, not as what the portcullis does: a question on what the bricks alone do, beside two on
      // what the crank then does, reads blind as if the bricks alone lifted it.
      options: ['The portcullis on its own', 'The tray and the two bricks', 'They weigh just the same'],
      answer: [1, 0, 0],
      witness: 'The 6 kg and 4 kg bricks into the tray (four actions), v1\'s solution but for its cranking, and the heavier side goes down: with the tray, 12 kg, they outweigh v0\'s 11 kg portcullis, which floats to the top of its frame as the second goes in, the tray sinking; v1\'s 13 kg and v2\'s 17 kg portcullis stay down, unstirred. The tray with any set of bricks weighs an even number of kilograms and the portcullis an odd number, so they never weigh the same.',
      check: {
        witness: ({ sim }) => twoMiddleIntoTray({ desc: sim.desc }),
        read: ({ sim }) => {
          const rise = risen({ sim });
          if (rise > travel({ sim }) - 0.1) return 1;
          if (Math.abs(rise) >= SEEN.metres) return -1;
          // Down where it was: the portcullis is the heavier, unless the room's masses balance (they never do here),
          // which would leave it down too.
          const [, smaller, bigger] = bricksBySize({ desc: sim.desc });
          const traySide = ['tray', smaller, bigger].reduce((total, body) => total + massOf({ sim, body }), 0);
          return massOf({ sim, body: 'portcullis' }) - traySide >= 0.5 ? 0 : 2;
        },
      },
    },
  ],
});
