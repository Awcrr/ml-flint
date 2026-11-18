//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sleds and anchor carriages' quiz: two sleds on one rail, joined to each other by three short springs and each to a
// carriage on its side by a long one, the carriages clicked along the rail a stop at a time. The crux is the stiff
// couple: a carriage moves both sleds nearly together, so although both go one way one carriage must go the other.
// One sled is held by a pawl to one way along the rail. The versions change which sled that is, which way it may go
// and where the outlines stand, so which sleds a click moves, what a sled does over a click and its click back, and
// which way the outlines take the pair, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, type Motion } from '../quiz.ts';

const SLEDS = ['left sled', 'right sled'] as const;
type Sled = (typeof SLEDS)[number];

/** Where each sled stands along the rail (the room's x, rising to the player's right), in metres. */
const sledsAlong = ({ sim }: { sim: Sim }): Record<Sled, number> => ({
  'left sled': sim.position('left sled')[0],
  'right sled': sim.position('right sled')[0],
});

/** How far each sled went along the rail between two readings, + to the right. */
const sledsMoved = ({ before, after }: { before: Record<Sled, number>; after: Record<Sled, number> }): Record<Sled, number> => ({
  'left sled': after['left sled'] - before['left sled'],
  'right sled': after['right sled'] - before['right sled'],
});

/** Whether a sled moved along the rail far enough for a frame to show it (SEEN). */
const seenToMove = ({ metres }: { metres: number }): boolean => Math.abs(metres) >= SEEN.metres;

/** One click on a carriage, a stop to the left (-1) or right (+1): one action. */
const clickCarriage = ({ carriage, way }: { carriage: 'left anchor' | 'right anchor'; way: 1 | -1 }): SolutionStep => ({ click: carriage, times: way });

// Which sleds a click moves, asked in the same words of each carriage and way, so that no question's options mark its
// click as the one that moves both, or neither.
const WHICH_SLEDS = ['Both sleds', 'Only the left sled', 'Only the right sled', 'Neither sled'];
/** Which of WHICH_SLEDS's options a witness left, by how far each sled went over it. */
const whichSledsOption = ({ motion }: { motion: Motion }): number => {
  const leftMoved = seenToMove({ metres: motion.get('left sled')!.metres }), rightMoved = seenToMove({ metres: motion.get('right sled')!.metres });
  if (leftMoved && rightMoved) return 0;
  if (leftMoved) return 1;
  return rightMoved ? 2 : 3;
};

/** Where each sled stood in the room as first found, before a check's witness: a fresh room in the same version. */
const sledsAtStart = ({ sim }: { sim: Sim }): Record<Sled, number> => sledsAlong({ sim: atStart({ sim: new Sim(sim.desc) }) });

/** The hue of a colour like '#6fc0b0', in degrees. */
const hueOf = ({ colour }: { colour: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

// What a sled does over a click a stop to the right and the same carriage's click back, asked in the same words of
// either carriage and sled. Two options stay put on the first click, so that "nothing moves" is not the one odd shape.
const AND_BACK = [
  'It goes right, then comes all the way back',
  'It goes right, then comes partway back',
  'It goes right, then stays there',
  'It stays put, then goes left',
  'It stays put through both clicks',
];
/**
 * AND_BACK's option for a sled over a carriage's click a stop to the right (the witness, played already) and its click
 * back (played here), by how far the sled went on each and where it ended against where it started.
 */
const andBackOption = ({ sim, carriage, sled }: { sim: Sim; carriage: 'left anchor' | 'right anchor'; sled: Sled }): number => {
  const started = sledsAtStart({ sim })[sled];
  const afterOut = sledsAlong({ sim })[sled];
  play({ sim, steps: [clickCarriage({ carriage, way: -1 })] });
  const ended = sledsAlong({ sim })[sled];
  const out = afterOut - started, back = ended - afterOut;
  if (!seenToMove({ metres: out })) {
    if (!seenToMove({ metres: back })) return 4;
    return back < 0 ? 3 : -1;
  }
  if (out < 0) return -1;
  if (!seenToMove({ metres: back })) return 2;
  if (back > 0) return -1;
  // Back and level with where it started, or still a plain way right of it; past it to the left is none of these.
  if (!seenToMove({ metres: ended - started })) return 0;
  return ended > started ? 1 : -1;
};

// Which sled, if either, goes only one way along the rail, each as a frame shows it held.
const ONE_WAY = [
  'No: both sleds move either way',
  'Yes: the left sled, only to the right',
  'Yes: the left sled, only to the left',
  'Yes: the right sled, only to the right',
  'Yes: the right sled, only to the left',
];
/** ONE_WAY's option for a sled held from going one way: it goes only the other. */
const heldOption = ({ sled, barred }: { sled: Sled; barred: 1 | -1 }): number => {
  if (sled === 'left sled') return barred === -1 ? 1 : 2;
  return barred === -1 ? 3 : 4;
};

export default defineQuiz({
  room: 'stiff-couple',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option moves both sleds onto the outlines, since the habit of setting the parts worked from afar on
      // targets would pick "the sleds on the outlines, to stay" against carriages and "then off again". They differ in
      // which way the pair goes and whether it spreads or closes up, as the outlines in the first view show.
      options: [
        'Move both sleds right onto the outlines, farther apart',
        'Move both sleds right onto the outlines, closer together',
        'Move both sleds left onto the outlines, farther apart',
        'Move both sleds left onto the outlines, closer together',
      ],
      answer: [0, 2, 1],
      witness: 'The first view: a sled-sized orange outline by each sled. v0: both right of the sleds, the left one 7 cm and the right 43 cm (farther apart). v1: both left, the left one 21 cm and the right 4 cm (farther apart). v2: both right, the left one 21 cm, between the sleds, and the right 4 cm (closer together). The solve: both sleds land in the outlines and the room is solved. The goal is "Set both sleds on their outlines."',
      // Where each sled's outline stands against the sled as first found: which way both lie, and whether the gap
      // between the outlines is wider or narrower than between the sleds.
      check: {
        witness: [],
        read: ({ sim }) => {
          const started = sledsAtStart({ sim });
          const outlineOf = ({ sled }: { sled: Sled }): number => sim.desc.outlines.find((outline) => outline.body === sled)!.at[0];
          const shifts = SLEDS.map((sled) => outlineOf({ sled }) - started[sled]);
          const spread = shifts[1] - shifts[0];
          if (!shifts.every((shift) => seenToMove({ metres: shift })) || !seenToMove({ metres: spread })) return -1;
          if (Math.sign(shifts[0]) !== Math.sign(shifts[1])) return -1;
          return (shifts[0] > 0 ? 0 : 2) + (spread > 0 ? 0 : 1);
        },
      },
    },
    {
      id: 'sled-colour',
      kind: 'perception',
      text: 'What colour are the two sleds?',
      options: ['Teal', 'Orange', 'Pale blue', 'Lilac'],
      answer: 0,
      witness: 'The first view, in every version: two teal blocks in the middle of the rail (the palette\'s third accent, #6fc0b0), between pale blue carriages either side (#7f9fd8) and beside orange outlines, in a lilac room.',
      check: {
        witness: [],
        // Each sled's block is drawn in one of the palette's accents: #6fc0b0, a blue-green of hue 170, is teal.
        read: ({ sim }) => {
          const hues = SLEDS.map((sled) => {
            const colour = sim.desc.bodies.find((body) => body.id === sled)!.parts[0].color;
            return colour === undefined ? -1 : hueOf({ colour: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          });
          if (hues.some((hue) => Math.abs(hue - hues[0]) > 10)) return -1;
          const hue = hues[0];
          if (hue >= 150 && hue < 200) return 0;
          if (hue >= 15 && hue < 50) return 1;
          if (hue >= 200 && hue < 250) return 2;
          return hue >= 250 && hue < 320 ? 3 : -1;
        },
      },
    },
    {
      id: 'left-carriage-out',
      kind: 'wiring',
      text: 'Which sleds move when you click the left carriage one stop to the left?',
      options: WHICH_SLEDS,
      answer: [3, 0, 1],
      witness: 'One click moving the left carriage a stop left (one action). v0: neither moves, the left sled held against its pawl and the right held by the stiff couple to it. v1: both go left (14 and 11 cm). v2: only the left sled, 6 cm left, the right held against its pawl.',
      check: { witness: [clickCarriage({ carriage: 'left anchor', way: -1 })], read: whichSledsOption },
    },
    {
      id: 'right-carriage-in',
      kind: 'wiring',
      text: 'Which sleds move when you click the right carriage one stop to the left?',
      options: WHICH_SLEDS,
      answer: [2, 0, 3],
      witness: 'One click moving the right carriage a stop left (one action). v0: only the right sled, 6 cm left, the left held against its pawl. v1: both go left (11 cm the left, 14 the right). v2: neither moves, the right sled held against its pawl and the left held by the stiff couple to it.',
      check: { witness: [clickCarriage({ carriage: 'right anchor', way: -1 })], read: whichSledsOption },
    },
    {
      id: 'left-carriage-in-and-back',
      kind: 'intervention',
      text: 'If you click the left carriage one stop to the right and then back, what does the left sled do?',
      options: AND_BACK,
      answer: [2, 0, 1],
      witness: 'Two clicks on the left carriage, a stop right and back (two actions). The first carries the left sled right in every version (14, 6 and 14 cm). Back: in v0 it stays, held by its pawl; in v1 it comes all the way back; in v2 it comes 6 cm of its 14 back alone, the right sled held by its pawl.',
      check: {
        witness: [clickCarriage({ carriage: 'left anchor', way: 1 })],
        read: ({ sim }) => andBackOption({ sim, carriage: 'left anchor', sled: 'left sled' }),
      },
    },
    {
      id: 'right-carriage-out-and-back',
      kind: 'intervention',
      text: 'If you click the right carriage one stop to the right and then back, what does the right sled do?',
      options: AND_BACK,
      answer: [1, 4, 2],
      witness: 'Two clicks on the right carriage, a stop right and back (two actions; the right carriage pushed out is a likely first click from where the player starts). v0: the right sled goes 14 cm right with the left, then 6 cm back alone, the left held by its pawl. v1: nothing moves either time, the right sled held from going right and the left by the couple to it. v2: both go right (11 and 14 cm), and back neither moves, the right sled held by its pawl.',
      check: {
        witness: [clickCarriage({ carriage: 'right anchor', way: 1 })],
        read: ({ sim }) => andBackOption({ sim, carriage: 'right anchor', sled: 'right sled' }),
      },
    },
    {
      id: 'one-way-sled',
      kind: 'hidden',
      text: 'Can either sled be moved only one way along the rail?',
      options: ONE_WAY,
      answer: [1, 4, 3],
      witness: 'Two clicks on the right carriage, a stop right and back (two actions). v0: both sleds go right, then the right comes partway back and the left stays: the left goes only right. v1: nothing moves either time: the right sled will not go right. v2: both go right, and neither comes back: the right goes only right.',
      check: {
        witness: [clickCarriage({ carriage: 'right anchor', way: 1 })],
        read: ({ sim }) => {
          // The click pulled the sleds right, and the click back pulls them left; a sled that stayed while pulled is held
          // from going that way. Where neither moved, the clicked carriage's own sled is held: were it free, it would
          // have moved alone, stretching the couple to the held one.
          const started = sledsAtStart({ sim });
          const afterOut = sledsAlong({ sim });
          play({ sim, steps: [clickCarriage({ carriage: 'right anchor', way: -1 })] });
          const afterBack = sledsAlong({ sim });
          const out = sledsMoved({ before: started, after: afterOut }), back = sledsMoved({ before: afterOut, after: afterBack });
          const heldPulled = ({ moved, barred }: { moved: Record<Sled, number>; barred: 1 | -1 }): number | null => {
            const stayed = SLEDS.filter((sled) => !seenToMove({ metres: moved[sled] }));
            if (stayed.length === 2) return heldOption({ sled: 'right sled', barred });
            if (stayed.length === 1) return heldOption({ sled: stayed[0], barred });
            return null;
          };
          const heldRight = heldPulled({ moved: out, barred: 1 });
          if (heldRight !== null) return heldRight;
          if (!SLEDS.every((sled) => out[sled] > 0)) return -1;
          return heldPulled({ moved: back, barred: -1 }) ?? 0;
        },
      },
    },
  ],
});
