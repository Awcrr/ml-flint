//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gripper and gauge wall's quiz: an orange frame runs on a floor track from a pale stand to a wall with one small
// opening, a crossbar on it stepping up and down six stops with two flat jaws hung from it; three blocks lie on a table.
// The crux is that the jaws stop short of the wall, so a block's middle reaches the pale cube beyond only if it is set
// forward on the stand and gripped by its tail. The versions change the opening and how far short of the wall the jaws
// stop, so where the jaws stop at the wall, and whether a stop puts them level with the opening, follow the version.

import { Sim } from '../../src/core/sim.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, type Motion } from '../quiz.ts';

const JAWS = ['left jaw', 'right jaw'];
const BLOCKS = ['narrow block', 'wide block', 'long block'];
/** Half a jaw face's height (the room's JAW_H): a jaw body's own bounds take in the strap and shoe above its face. */
const JAW_HALF_HEIGHT = 0.06;
/** Where along the track the jaws' middle stands at home, over the stand's middle seat (the room's ZH). */
const HOME_Z = 0.4;

/**
 * The wall's opening on the gripper's line, as the room is built: the heights at which a level line along the track
 * through the gripper's middle passes clean through the wall, read on a fresh room with the frame at home, so that no
 * part of the gripper is in the way.
 */
function openingBand({ sim }: { sim: Sim }): { sill: number; lintel: number } {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const wall = fresh.bounds('wall');
  const thickness = wall.max[2] - wall.min[2];
  const clear: number[] = [];
  for (let height = 0.01; height < wall.max[1]; height += 0.002) {
    const hit = fresh.firstHitAlong({ from: [0, height, wall.max[2] + 0.05], dir: [0, 0, -1], max: thickness + 0.1 });
    if (hit?.body !== 'wall') clear.push(height);
  }
  if (!clear.length) throw new Error('no opening found in the wall');
  return { sill: Math.min(...clear), lintel: Math.max(...clear) };
}

/** Whether both jaws moved in toward each other, far enough to be seen, over a witness. */
function bothClosedIn({ sim, motion }: { sim: Sim; motion: Motion }): { left: boolean; right: boolean } {
  const inward = (jaw: string) => Math.abs(sim.position(jaw)[0]) < 0.3 - SEEN.metres && motion.get(jaw)!.metres >= SEEN.metres;
  return { left: inward('left jaw'), right: inward('right jaw') };
}

/** The hue (degrees), saturation (the spread of the channels, 0 to 1) and lightness (0 to 1) of a colour like '#e8c34a'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread, lightness };
}

/**
 * A block's colour as the first view draws it, named as the perception question's options name it: a piece the room
 * gives no colour of its own is drawn in its palette's colour for loose pieces, the third accent (src/view/scene.ts).
 */
function blockColour({ sim, body }: { sim: Sim; body: string }): string {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found || found.parts[0]?.color !== undefined || found.role !== 'loose') return 'other';
  const { hue, saturation, lightness } = hueOf({ color: paletteById(sim.desc.palette).accents[2] });
  if (saturation < 0.15) return 'grey';
  if (hue >= 190 && hue < 250) return 'blue';
  if (hue >= 40 && hue < 70 && lightness > 0.45) return 'yellow';
  return hue >= 15 && hue < 45 && lightness <= 0.45 ? 'brown' : 'other';
}

export default defineQuiz({
  room: 'gripper-and-gauge-wall',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Hold a block in the jaws with its middle in the pale cube',
        'Hold a block in the jaws with its front end in the pale cube',
        'Hold a block in the jaws with its middle in the wall\'s opening',
        'Hold a block in the jaws with its front end in the wall\'s opening',
      ],
      answer: 0,
      witness: 'The solve: the block that fits, set forward on the stand so the jaws close on its tail, lifted to the opening\'s stop and run to the wall, its middle (where its green band is) in the pale cube. The goal is "Hold a block in the gripper with its middle in the pale cube beyond the wall."',
    },
    {
      // A colour, not how many blocks there are: three is what a reader blind to the room guesses for a puzzle's blocks.
      id: 'block-colour',
      kind: 'perception',
      text: 'What colour are the blocks lying on the table to the left of the frame?',
      options: ['Yellow', 'Brown', 'Blue', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: three yellow blocks, each with a thin green band round its middle, on the white table at the left (a loose piece is drawn in the sunroom palette\'s third accent, #e8c34a).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colours = new Set(BLOCKS.map((body) => blockColour({ sim, body })));
          return colours.size === 1 ? ['yellow', 'brown', 'blue', 'grey'].indexOf([...colours][0]) : -1;
        },
      },
    },
    {
      id: 'right-jaw-click',
      kind: 'wiring',
      text: 'What does one click on the right jaw\'s handle do?',
      options: ['Both jaws close in together', 'Only the right jaw moves in', 'Only the left jaw moves in', 'Both jaws open wider'],
      answer: 0,
      witness: 'Click the right jaw\'s handle once (one action): both jaws close in together, 23 cm each, to 14 cm apart, for the right jaw steps with the left; the left jaw\'s handle does the same.',
      check: {
        witness: [{ click: 'right jaw', times: 1 }],
        read: ({ sim, motion }) => {
          const { left, right } = bothClosedIn({ sim, motion });
          if (left && right) return 0;
          if (right) return 1;
          if (left) return 2;
          // Neither moved in: whether they moved apart instead.
          return JAWS.every((jaw) => Math.abs(sim.position(jaw)[0]) > 0.3 + SEEN.metres) ? 3 : -1;
        },
      },
    },
    {
      // "The jaws", not "the open jaws": a reader blind to the room takes open jaws for too wide to go into the
      // opening, and so for stopping at the wall's face, the option right in v0.
      id: 'carriage-gap',
      kind: 'intervention',
      text: 'If you click the handle on the frame\'s top bar once, where do the jaws stop?',
      // One length and one form, each with a yardstick, so the one right in v1 and v2 is not the only specific option.
      options: ['Almost touching the wall\'s face', 'About a jaw\'s length off the wall', 'About halfway along to the wall', 'Partway into the wall\'s opening'],
      answer: [0, 1, 1],
      witness: 'Click the carriage once (one action): the whole frame runs 0.8 m along its track to the wall station, its jaws high above the opening, and stops with the jaws\' front edges 3 cm short of the wall\'s face in v0 (the rails run into its foot) and 14 cm short in v1 and v2, a little more than a jaw\'s 12 cm length; plain from beside the track, fainter from the start.',
      check: {
        witness: [{ click: 'carriage', times: 1 }],
        read: ({ sim, motion }) => {
          if (JAWS.some((jaw) => motion.get(jaw)!.metres < SEEN.metres)) return -1;
          const jawFront = Math.min(...JAWS.map((jaw) => sim.bounds(jaw).min[2]));
          const gap = jawFront - sim.bounds('wall').max[2];
          if (gap < 0) return 3;
          if (gap < 0.07) return 0;
          if (gap >= 0.09 && gap <= 0.22) return 1;
          return gap > 0.3 ? 2 : -1;
        },
      },
    },
    {
      // Four stops up, not three: at three, the one stop the question names is the level one in v0, and a reader blind
      // to the room takes a named height for the level one. Four is one below the crossbar's start.
      id: 'fourth-stop-level',
      kind: 'hidden',
      text: 'With the crossbar four stops up from its lowest, are the open jaws above the wall\'s opening, below it or level with it?',
      options: ['Above it', 'Below it', 'Level with it'],
      answer: [0, 0, 2],
      witness: 'Lower the crossbar one stop from its start at the top (one action), and run the frame to the wall to see the jaws beside the opening (one action): the jaws\' faces, 12 cm tall, stand above the opening in v0 (it is three stops up; their foot 1 cm under its lintel) and in v1 (one stop up, 15 cm clear), and within it in v2 (four stops up, their foot 2.5 cm over its sill and their top 1 cm under its lintel). The solve, which grips at the lowest stop and lifts, shows the same.',
      check: {
        witness: [{ click: 'crosspiece', times: -1 }, { click: 'carriage', times: 1 }],
        read: ({ sim }) => {
          const { sill, lintel } = openingBand({ sim });
          const centre = sim.position('left jaw')[1];
          const [foot, top] = [centre - JAW_HALF_HEIGHT, centre + JAW_HALF_HEIGHT];
          // Level: the whole face within the opening, give or take 1.5 cm. Above or below: no more than 3 cm of it
          // across the lintel or the sill.
          if (foot >= sill - 0.015 && top <= lintel + 0.015) return 2;
          if (foot >= lintel - 0.03) return 0;
          return top <= sill + 0.03 ? 1 : -1;
        },
      },
    },
    {
      id: 'stand-places',
      kind: 'hidden',
      text: 'How many places on the pale stand at the frame\'s foot will take a block?',
      // Every option a number and where, so that none is a filler and none the only one that says where.
      options: ['Just one, at its middle', 'Two, one near each end', 'Three, at its middle and ends', 'Several, all along it'],
      answer: 3,
      witness: 'Take a block and set it on the stand two places forward of the jaws\' middle (two actions, the solution\'s first): it goes down there, its middle 22 cm forward, neither at the stand\'s middle nor near an end. The stand has seven places 11 cm apart, three either side of its middle, and a pale copy of the block shows the nearest as it is aimed.',
      check: {
        witness: [{ take: 'narrow block' }, { put: 'narrow block', at: [0, 0.3, HOME_Z - 0.22] }],
        read: ({ sim }) => {
          const stand = sim.bounds('support');
          const halfLength = (stand.max[2] - stand.min[2]) / 2;
          const block = sim.position('narrow block');
          if (Math.abs(block[1] - stand.max[1]) > 0.03) return -1;
          const offMiddle = Math.abs(block[2] - HOME_Z);
          if (offMiddle < 0.03) return 0;
          // Near an end: two options hold an end, so the room has not told them apart.
          if (offMiddle > halfLength - 0.1) return -1;
          // Set down off the middle and short of the ends: one of the stand's places, of which there are more than three.
          return sim.desc.seats.filter((seat) => seat.id.startsWith('support')).length > 3 ? 3 : -1;
        },
      },
    },
    {
      id: 'crossbar-way',
      kind: 'hidden',
      text: 'Which way can the crossbar that carries the jaws move from where it starts?',
      options: ['Only down', 'Only up', 'Up or down', 'Neither way'],
      answer: 0,
      witness: 'Click the crossbar to raise it, then to lower it (two actions): the first is refused (it goes no further that way: it starts at the top of its six stops), and the second lowers it a stop, the jaws with it.',
      check: {
        witness: [{ click: 'crosspiece', times: 1 }, { click: 'crosspiece', times: -1 }],
        tolerant: true,
        read: ({ refused, motion }) => {
          const upRefused = refused.includes(0), downRefused = refused.includes(1);
          const moved = motion.get('crosspiece')!.metres >= SEEN.metres;
          if (upRefused && downRefused) return moved ? -1 : 3;
          if (upRefused) return moved ? 0 : -1;
          if (downRefused) return 1;
          // Neither refused: up a stop and back down leaves it where it was.
          return moved ? -1 : 2;
        },
      },
    },
  ],
});
