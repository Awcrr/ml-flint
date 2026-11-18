//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Three views' quiz: a brass frame of 27 places, three by three by three, in the room's corner, three lamps, three white
// boards (on the wall away from the bench, the wall behind it and the floor, each with a shape of 3 by 3 cells painted on
// it) and ten green cubes on a bench. The crux is that a cube set in any place casts on all three boards at once, so a
// cube may stand only where all three shapes have its cell; and the frame holds a cube over an empty place. The versions
// paint other shapes, so on which boards a cube in a given place falls inside the shape follows the version.

import { length, sub, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { defineQuiz } from '../quiz.ts';

/** The boards as the first view shows them. The player first faces the corner, the back wall on its right, behind the
 * bench, and the left wall on its left, away from the bench. The options name the walls by the bench, never as left and
 * right, since the corners are named left and right, and the frame's left-hand corner would be matched to the left-hand
 * wall's board. */
const BOARDS = { left: 'left board', right: 'back board', floor: 'floor board' } as const;
type Side = keyof typeof BOARDS;
const SIDES: Side[] = ['left', 'right', 'floor'];

/** A place of the frame, as the room names its seat: across from the left, up from the bottom, out from the back wall
 * (so 2,0,2 is the bottom of the frame's corner nearest the player's start, 2,0,0 of the corner on the first view's right,
 * by the back wall, and 0,0,2 of the corner on its left; 2,2,2 is the top of the near corner). */
const placeAt = ({ sim, place }: { sim: Sim; place: string }): Vec3 => {
  const seat = sim.desc.seats.find((candidate) => candidate.id === `place ${place}`);
  if (!seat) throw new Error(`no place ${place}`);
  return seat.at;
};

/** A cube taken from the bench and set in a place of the empty frame: two actions. */
const setIn = ({ place }: { place: string }) => ({ sim }: { sim: Sim }): SolutionStep[] => [
  { take: 'cube 1' }, { put: 'cube 1', at: placeAt({ sim, place }) },
];

/**
 * On each board, whether the one cube's shadow falls inside its painted shape (true) or outside it (false), or null where
 * it is plainly neither. A cube's shadow is one cell of a five- or six-cell shape: inside, it covers 0.15 to 0.21 of the
 * shape and spills at most 0.03 (the near layer's shadows are a little larger); outside, it covers 0.01 at most and
 * spills 0.15 or more.
 */
const insideOn = ({ sim }: { sim: Sim }): Record<Side, boolean | null> => {
  const found = {} as Record<Side, boolean | null>;
  for (const side of SIDES) {
    const { cover, spill } = sim.overlap({ id: BOARDS[side] });
    found[side] = cover >= 0.1 && spill < 0.08 ? true : spill >= 0.1 && cover < 0.05 ? false : null;
  }
  return found;
};

// On which boards a cube's shadow falls inside the shape, as the options of the corner questions: every set that a cube
// in a bottom corner place casts inside in some version (each such cube falls inside at least one shape in every version).
const BOARD_SETS = [
  'Only the board on the wall away from the bench',
  'Only the board on the wall behind the bench',
  'Only the board on the floor under the frame',
  'Both wall boards, but not the floor\'s board',
  'All three boards, the walls\' and the floor\'s',
];
const SET_OPTIONS: Record<string, number> = { 'left': 0, 'right': 1, 'floor': 2, 'left right': 3, 'left right floor': 4 };
/** Which of BOARD_SETS a cube set in a place left: the boards on which its shadow falls inside the shape. */
const boardSetOption = ({ sim, place }: { sim: Sim; place: string }): number => {
  if (sim.seated(`place ${place}`) !== 'cube 1') return -1;
  const inside = insideOn({ sim });
  if (SIDES.some((side) => inside[side] === null)) return -1;
  return SET_OPTIONS[SIDES.filter((side) => inside[side]).join(' ')] ?? -1;
};

/** The hue (degrees) of a colour like '#7fb069'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'three-views',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Shade or light, by how many of the cubes it takes, every option exact ("and nothing else"), since the genre's
      // "the shadow matches its shape exactly" would pick out a lone exact shading option, and against "every cube" a
      // rule on the cubes, which no other question hints at, reads as the unlikely one. Over half and under half are
      // both counts, neither the plain one.
      options: [
        'Shade each painted shape and nothing else, using over half the cubes',
        'Shade each painted shape and nothing else, using under half the cubes',
        'Light each painted shape and nothing else, using over half the cubes',
        'Light each painted shape and nothing else, using under half the cubes',
      ],
      answer: 0,
      witness: 'The solve: six of the ten cubes set in the frame (four left on the bench), whose shadows cover all three painted shapes at once and fall nowhere else on the boards. Every answer of every version takes six to eight cubes (the least six, none more than eight), so over half and never under. The goal is "Set cubes in the frame so that each shadow fills its painted shape, and nothing else."',
    },
    {
      id: 'cube-colour',
      kind: 'perception',
      text: 'What colour are the cubes on the bench?',
      options: ['Green', 'Orange', 'Blue', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: ten green cubes in two rows on the bench at the right (the workshop palette\'s third accent, #7fb069); the painted shapes are orange.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const cube = sim.desc.bodies.find((body) => body.id === 'cube 1')!;
          // A part's own colour, or a loose piece's role colour, the palette's third accent (src/view/scene.ts).
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: cube.parts[0].color ?? 2 }) });
          if (hue >= 75 && hue <= 165) return 0;
          if (hue >= 15 && hue < 45) return 1;
          if (hue >= 190 && hue <= 250) return 2;
          return hue >= 45 && hue < 75 ? 3 : -1;
        },
      },
    },
    {
      id: 'near-bottom-corner',
      kind: 'intervention',
      text: 'If you set a cube in the bottom of the frame\'s corner nearest you, on which boards does its shadow fall inside the painted shape?',
      options: BOARD_SETS,
      answer: [0, 4, 1],
      witness: 'Take a cube and set it in the bottom of the frame\'s near corner, the post in the middle of the first view (two actions), the nearest place to the start and the first a player building from the bottom is likely to fill: its shadow is one dark cell on each board, inside the shape only on the board on the wall away from the bench (the left wall) in v0, on all three in v1 (a place of v1\'s answers), only on the board on the wall behind the bench (the back wall) in v2; elsewhere it is a grey square on the white board.',
      check: { witness: setIn({ place: '2,0,2' }), read: ({ sim }) => boardSetOption({ sim, place: '2,0,2' }) },
    },
    {
      id: 'right-bottom-corner',
      kind: 'intervention',
      text: 'If you set a cube in the bottom of the frame\'s right-hand corner, on which boards does its shadow fall inside the painted shape?',
      options: BOARD_SETS,
      answer: [2, 1, 4],
      witness: 'Take a cube and set it in the bottom of the corner on the frame\'s right as first seen, the post nearest the wall behind the bench (two actions): its shadow falls inside the shape only on the floor\'s board in v0, only on the board on the wall behind the bench in v1, on all three in v2 (a place of v2\'s answers).',
      check: { witness: setIn({ place: '2,0,0' }), read: ({ sim }) => boardSetOption({ sim, place: '2,0,0' }) },
    },
    {
      id: 'left-bottom-corner',
      kind: 'intervention',
      text: 'If you set a cube in the bottom of the frame\'s left-hand corner, on which boards does its shadow fall inside the painted shape?',
      options: BOARD_SETS,
      answer: [0, 3, 2],
      witness: 'Take a cube and set it in the bottom of the corner on the frame\'s left as first seen, toward the wall away from the bench (two actions): its shadow falls inside the shape only on that wall\'s board in v0, on both wall boards but not the floor\'s in v1, only on the floor\'s in v2.',
      check: { witness: setIn({ place: '0,0,2' }), read: ({ sim }) => boardSetOption({ sim, place: '0,0,2' }) },
    },
    {
      id: 'top-place-holds',
      kind: 'hidden',
      // Not "places" here, nor "the bottom place" in the corner questions: a frame of places reads as a rack that holds
      // each cube where it is set.
      text: 'If you set a cube in the top of the frame\'s corner nearest you, what happens to it?',
      options: [
        'It stays in the top, where you set it',
        'It drops halfway down, to the middle',
        'It drops to the bottom of the frame',
        'It drops through the frame to the floor',
        'The frame will not take it up there',
      ],
      answer: 0,
      witness: 'Take a cube and set it in the top of the frame\'s near corner (two actions): it goes in and stays there, the two places below it empty, since every place of the frame holds a cube set in it (the glass grates under the layers, a square hole under each place, hold nothing up).',
      check: {
        witness: setIn({ place: '2,2,2' }),
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.length) return 4;
          const cube = sim.position('cube 1');
          const near = (place: string) => length(sub(cube, placeAt({ sim, place }))) < 0.03;
          if (near('2,2,2')) return 0;
          if (near('2,1,2')) return 1;
          if (near('2,0,2')) return 2;
          return cube[1] < placeAt({ sim, place: '2,0,2' })[1] - 0.2 ? 3 : -1;
        },
      },
    },
  ],
});
