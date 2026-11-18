//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ore wagons' quiz: two ore wagons at the foot of two tracks up a slope to a dock, one winch with a drum for each and a
// dog clutch (the T-handle between the drums) that gives the crank to one drum and lets the other run free, and one
// brake lever that hangs on either of two pins at a wagon's side, its leg on a gripping rail. The crux is that the lever
// wedges itself on only when the rail drags its leg in under its pin: hung on the pin nearer the dock it lets the haul
// go and holds a freed wagon dead; on the pin nearer the foot it locks the haul. The room has one version. The T-handle
// is named as it looks, on top of the winch, never as between the drums, which reads as a clutch to a reader blind.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved, type Motion } from '../quiz.ts';

/** The pins at the nearer wagon's side, as the room names their seats: nearer the dock (uphill), nearer the foot. */
const PIN = { dock: 'near wagon uphill pin', foot: 'near wagon downhill pin' } as const;

/** A seat's id and where it holds a piece, by its name, as the room was built (the nearer wagon stands at its foot). */
const seatNamed = ({ sim, name }: { sim: Sim; name: string }) => {
  const seat = sim.desc.seats.find((candidate) => candidate.name === name);
  if (!seat) throw new Error(`no seat ${name}`);
  return seat;
};

/** The lever taken from its stand and hung on one of the nearer wagon's pins: two actions. As it lies on the stand, and
 * so as it is taken, it reaches toward the foot of the tracks and fits the pin nearer the dock; the pin nearer the foot
 * takes it only turned round (yaw 180) to reach up the slope. */
const hangLever = ({ sim, pin }: { sim: Sim; pin: keyof typeof PIN }): SolutionStep[] => [
  { take: 'brake' },
  { put: 'brake', at: seatNamed({ sim, name: PIN[pin] }).at, ...(pin === 'foot' ? { yaw: 180 } : {}) },
];

const WHICH_WAGON = ['The nearer wagon', 'The farther wagon', 'Both wagons together', 'Neither wagon'];
/** Which of WHICH_WAGON's options a click left: the wagon that moved, both or neither. */
const whichWagon = ({ motion }: { motion: Motion }): number => {
  const nearMoved = visiblyMoved({ motion, body: 'near wagon' }), farMoved = visiblyMoved({ motion, body: 'far wagon' });
  if (nearMoved && farMoved) return 2;
  if (nearMoved) return 0;
  return farMoved ? 1 : 3;
};

// What winding a wagon does with the lever hung on one of its pins, asked of each pin in the same words, so that neither
// question marks one pin as the decoy.
// The lever is "still on its pin" whether the wagon went or stayed, so that no option calls it a brake, which would
// tell a reader blind that a wagon let go needs holding (freed-wagon).
const HAUL = [
  'It goes up the slope, the lever still on its pin',
  'It stays at the foot, the lever still on its pin',
  'It goes up the slope, the lever knocked off its pin',
  'It stays at the foot, the lever knocked off its pin',
];
/** Which of HAUL's options a wind left: whether the nearer wagon went up a turn's way or stayed, and whether the lever
 * is still on the pin it was hung on. */
const haulOption = ({ sim, motion, pin }: { sim: Sim; motion: Motion; pin: keyof typeof PIN }): number => {
  const onPin = sim.seated(seatNamed({ sim, name: PIN[pin] }).id) === 'brake';
  const travel = motion.get('near wagon')!.metres;
  // A click of the crank winds in 75 cm of cable; a wagon held by the lever moves a millimetre.
  if (travel >= 0.3) return onPin ? 0 : 2;
  if (travel < 0.03) return onPin ? 1 : 3;
  return -1;
};

/** The colour that covers most of a body: of its box parts' faces, by area, those of a colour of their own. */
const mainColour = ({ sim, body }: { sim: Sim; body: string }): string => {
  const areas = new Map<string, number>();
  for (const part of sim.desc.bodies.find((candidate) => candidate.id === body)!.parts) {
    if (part.shape.kind !== 'box' || typeof part.color !== 'string') continue;
    const [width, height, depth] = part.shape.size;
    areas.set(part.color, (areas.get(part.color) ?? 0) + 2 * (width * height + height * depth + depth * width));
  }
  return [...areas.entries()].reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0];
};

/** The hue (degrees) and spread (largest channel less smallest, 0 to 1) of a colour like '#7c8a6e'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

export default defineQuiz({
  room: 'leading-shoe',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two loads by two places, every option as plain as the right one, so that neither an odd condition nor the
      // feature most options share picks one out.
      options: [
        'Bring both wagons up into the outlines at the dock',
        'Bring both wagons up into the outlines halfway up',
        'Bring the farther wagon up into its outline at the dock',
        'Bring the farther wagon up into its outline halfway up',
      ],
      answer: 0,
      witness: 'The solve: the nearer wagon wound up five turns, the lever hung on its pin nearer the dock, the T-handle clicked over and the farther wagon wound up four; with both wagons in their outlines (the lever still on the nearer) the room is solved. The goal is "Bring both ore wagons up into their outlines at the dock."',
    },
    {
      id: 'wagon-colour',
      kind: 'perception',
      text: 'What colour are the ore wagons?',
      options: ['Green', 'Red', 'Blue', 'Yellow'],
      answer: 0,
      witness: 'The first view: two olive-green tubs on dark frames at the foot of the tracks, on the right (the room\'s #7c8a6e).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, spread } = hueOf({ color: mainColour({ sim, body: 'near wagon' }) });
          if (spread < 0.05) return -1;
          if (hue >= 60 && hue <= 170) return 0;
          if (hue < 20 || hue > 340) return 1;
          if (hue >= 190 && hue <= 260) return 2;
          return hue >= 40 && hue < 60 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-winds',
      kind: 'wiring',
      // A plain click, as the other quizzes ask it: "left-click" reads as one of two buttons that each wind a wagon,
      // the left one the nearer.
      text: 'If you click the winch\'s crank once, which wagon moves?',
      options: WHICH_WAGON,
      answer: 0,
      witness: 'One left click of the crank (one action): the dog is in the nearer drum\'s teeth as first found, so the nearer wagon is wound 75 cm up its track and the farther stays at its foot.',
      check: { witness: [{ click: 'winch', times: 1 }], read: whichWagon },
    },
    // No question asks which wagon the crank winds after the T-handle: its premise would tell a reader blind that the
    // T-handle moves the crank from one drum to the other, and so that a drum it leaves runs free, this one's answer.
    // Every option says what the crank does as well as the wagon: the T-handle taken for a pawl or brake release has
    // the wagon run back to the foot, but a released pawl would let the crank turn back with the drum, while the dog
    // leaving the drum leaves the crank still, so that reading does not pick the right option out.
    {
      id: 'freed-wagon',
      kind: 'intervention',
      text: 'If you wind a wagon partway up, then click the T-handle on top of the winch, what happens?',
      options: [
        'The wagon runs back to the foot, the crank staying still',
        'The wagon runs back to the foot, the crank turning back',
        'The wagon stays where it was, the crank staying still',
        'The wagon stays where it was, the crank turning back',
      ],
      answer: 0,
      witness: 'The crank clicked twice (one action, the nearer wagon wound 1.5 m up), then the T-handle on top of the winch (one action): the dog leaves the nearer drum for the farther, the nearer drum runs free, and the wagon runs back down to the foot in about four seconds while the crank stays still, its two turns kept; the farther wagon stays put, its drum now held by the crank.',
      check: {
        witness: [{ click: 'winch', times: 2 }, { click: 'dog clutch', times: 1 }],
        read: ({ sim, motion }) => {
          // How far up the two clicks wound it, and how far round they took the crank, on a fresh room: where both would
          // stand had they stayed. The crank's angle counts whole turns (a click turns it nearly one), which its pose
          // alone would not show.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const wound = play({ sim: fresh, steps: [{ click: 'winch', times: 2 }] }).get('near wagon')!.metres;
          const crankJoint = sim.handle('winch').joint;
          const crankTurnedBack = fresh.jointPosition(crankJoint) - sim.jointPosition(crankJoint);
          const seenRadians = (SEEN.degrees * Math.PI) / 180;
          if (visiblyMoved({ motion, body: 'far wagon' })) return -1;
          const fromFoot = motion.get('near wagon')!.metres;
          const wagonRanBack = fromFoot < 0.1 ? true : fromFoot > wound - 0.03 ? false : null;
          const crankStill = Math.abs(crankTurnedBack) < seenRadians ? true : crankTurnedBack > 0 ? false : null;
          if (wagonRanBack === null || crankStill === null) return -1;
          return (wagonRanBack ? 0 : 2) + (crankStill ? 0 : 1);
        },
      },
    },
    {
      id: 'lever-dock-pin',
      kind: 'intervention',
      text: 'If you hang the orange lever on a wagon\'s pin nearer the dock, then wind that wagon up, what does it do?',
      options: HAUL,
      answer: 0,
      witness: 'The lever taken from its stand and hung on the nearer wagon\'s pin nearer the dock, as it is carried (it fits there unturned, reaching down the slope), then the crank clicked once (three actions): the wagon is wound 75 cm up, the lever still on its pin and its leg skating up the rail behind.',
      check: {
        witness: ({ sim }) => [...hangLever({ sim, pin: 'dock' }), { click: 'winch', times: 1 }],
        read: ({ sim, motion }) => haulOption({ sim, motion, pin: 'dock' }),
      },
    },
    {
      id: 'lever-foot-pin',
      kind: 'hidden',
      text: 'If you hang the orange lever on a wagon\'s pin nearer the foot, then wind that wagon up, what does it do?',
      options: HAUL,
      answer: 1,
      witness: 'The lever taken, turned round in hand to reach up the slope (the pin nearer the foot takes it only that way) and hung there, then the crank clicked once (three actions): the rail drags the leg in under its pin, the shoe wedges itself on, and the crank turns while the wagon stays at the foot, the lever still on its pin. (The drum is held, not the crank: lift the lever off and the wagon is wound up the turn the crank already made.)',
      check: {
        witness: ({ sim }) => [...hangLever({ sim, pin: 'foot' }), { click: 'winch', times: 1 }],
        read: ({ sim, motion }) => haulOption({ sim, motion, pin: 'foot' }),
      },
    },
  ],
});
