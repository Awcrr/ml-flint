//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sprung table's quiz: a heavy blue table rides an iron column on three coils stacked one above another, two plates
// between them, three empty cups on the plinth round the column; a shelf on its right marks where it must come. Crux:
// stacked coils each carry the whole table where coils side by side share it, so the coils stood in the cups hold it
// higher. The versions change the coils (three alike in v0; a short stiff one at the bottom of v1's stack, in the
// middle of v2's), so what the middle coil in a cup does, and two coils in the cups, and how two stand free on the
// rack, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, type Motion } from '../quiz.ts';

/** Where a seat stands in the room, by its name in the room's build ('ring 1' a cup on the plinth, 'rack 0' a place on
 * the rack). */
function seatAt({ sim, seat }: { sim: Sim; seat: string }): Vec3 {
  const found = sim.desc.seats.find((candidate) => candidate.id === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return found.at;
}

/** A coil taken from where it stands and set in a seat: two actions. */
const move = ({ sim, coil, seat }: { sim: Sim; coil: string; seat: string }): SolutionStep[] =>
  [{ take: coil }, { put: coil, at: seatAt({ sim, seat }) }];

// The coils are named bottom to top of the stack as built; the cups on the plinth are 'ring 0' (in front of the
// column), 'ring 1' and 'ring 2' (behind it, left and right), the solution filling ring 1 first.
const BOTTOM = 'coil 1', MIDDLE = 'coil 2', TOP = 'coil 3';

// Where the table ends up after a move, against where it started: every move asked of here leaves it level (it rides
// the column on a collar), and moves it 5.8 cm or more or 1.1 cm or less, so SEEN's 3 cm splits them with margin.
const TABLE = [
  'Higher than it started, still level',
  'About where it started, still level',
  'Lower than it started, still level',
  'Tilted, one side higher than the other',
];
function tableOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  if (motion.get('table')!.degrees >= SEEN.degrees) return 3;
  const rise = sim.position('table')[1] - atStart({ sim: new Sim(sim.desc) }).position('table')[1];
  if (rise >= SEEN.metres) return 0;
  return rise <= -SEEN.metres ? 2 : 1;
}

/** The hue (degrees) of a colour like '#3f8fc4'. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

export default defineQuiz({
  room: 'sprung-table',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four heights each marked by a part of the room, none saying up or down; the shelf and the rack are both called
      // a wooden stand, one on each side, so that neither a ledge to line the table up with nor the rack's holding the
      // coils (which the other questions tell) picks the shelf out blind; the outline in the first view does.
      options: [
        'Bring the table level with the top of the wooden stand on its right',
        'Bring the table level with the top of the wooden stand on its left',
        'Bring the table level with the top of the dark iron column behind it',
        'Bring the table level with the top of the round plinth under it',
      ],
      answer: 0,
      witness: 'The first view: the orange outline of the table stands just over it, its top level with the top of the wooden stand on the right, the shelf (6.7 cm over the table\'s top in v0, 13 cm in v1 and v2), far under the top of the column behind it and far over the low wooden stand on the left, the rack, and the plinth. The solve brings the table into it. The goal is "Bring the table up level with the shelf."',
      // Where the outline is: the table's top in it (half the round top's thickness over its middle) against the
      // shelf's top, the rack's, the column's and the plinth's (the body 'stand'), which lie 35 cm or more apart.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines[0].at[1];
          const disc = sim.desc.bodies.find((body) => body.id === 'table')!.parts[0].shape;
          const top = outline + (disc.kind === 'cylinder' ? disc.height / 2 : 0);
          const marks = ['shelf', 'rack', 'column', 'stand'].map((body) => sim.bounds(body).max[1]);
          return marks.findIndex((mark) => Math.abs(top - mark) < 0.01);
        },
      },
    },
    {
      id: 'table-colour',
      kind: 'perception',
      text: 'What colour is the round top of the table?',
      options: ['Blue', 'Red', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the table\'s round top is mid blue (the harbour palette\'s first accent, #3f8fc4), the iron block on it dark, the coils under it red.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = sim.desc.bodies.find((body) => body.id === 'table')!.parts[0].color;
          if (colour === undefined) return -1;
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (hue >= 190 && hue <= 250) return 0;
          if (hue >= 340 || hue <= 15) return 1;
          if (hue >= 90 && hue <= 160) return 2;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'middle-coil-to-cup',
      kind: 'intervention',
      text: 'If you move the middle coil of the stack into an empty cup on the plinth, where does the table end up?',
      options: TABLE,
      answer: [0, 0, 1],
      witness: 'Take the middle coil and set it in a cup on the plinth (two actions): the upper plate comes down 1 cm onto its stop ring, and the coil in the cup shares the table with the top coil on that plate. In v0 the alike coil lifts it 9.5 cm over its start, in v1 the long one 17.3 cm; in v2 the middle coil is the short one, which only just reaches the table from a cup, and the table ends 0.8 cm under its start. Any cup ends the same; it stays level.',
      check: { witness: ({ sim }) => move({ sim, coil: MIDDLE, seat: 'ring 1' }), read: tableOption },
    },
    {
      id: 'top-then-middle-to-cups',
      kind: 'intervention',
      text: 'If you move the top and middle coils of the stack into two empty cups on the plinth, where does the table end up?',
      options: TABLE,
      answer: [1, 0, 2],
      witness: 'The top coil into one cup, then the middle coil into another (four actions), the start of v0\'s and v1\'s solutions: the table sinks onto its stop, then the two cups share it. In v0 the two alike coils bring it back to where it started (within a millimetre); in v1 the two long ones lift it 7.9 cm over its start; in v2 the middle coil is the short one and the table ends 5.8 cm under its start. The middle coil first, or other cups, end the same.',
      check: {
        witness: ({ sim }) => [...move({ sim, coil: TOP, seat: 'ring 1' }), ...move({ sim, coil: MIDDLE, seat: 'ring 2' })],
        read: tableOption,
      },
    },
    {
      id: 'bottom-coil-out',
      kind: 'hidden',
      text: 'If you take the bottom coil out of the stack and set it on the rack, where does the table end up?',
      options: TABLE,
      answer: 1,
      witness: 'Take the bottom coil and set it on the rack (two actions): the lower plate comes down 1 cm onto its stop ring on the column, and the two coils above still hold the table, which ends about 1 cm under its start in every version.',
      check: { witness: ({ sim }) => move({ sim, coil: BOTTOM, seat: 'rack 0' }), read: tableOption },
    },
    {
      id: 'bottom-or-middle-taller',
      kind: 'hidden',
      text: 'Set side by side on the rack, which stands taller: the bottom coil of the stack or its middle coil?',
      options: ['The bottom coil', 'The middle coil', 'Both the same height'],
      answer: [2, 1, 0],
      witness: 'The bottom coil, then the middle one, set on the rack (four actions), where each stands at its free length: alike in v0 (50 cm); in v1 the bottom is the short stiff one (29.5 cm against 67), in v2 the middle one is.',
      check: {
        witness: ({ sim }) => [...move({ sim, coil: BOTTOM, seat: 'rack 0' }), ...move({ sim, coil: MIDDLE, seat: 'rack 1' })],
        read: ({ sim }) => {
          if (sim.seated('rack 0') !== BOTTOM || sim.seated('rack 1') !== MIDDLE) return -1;
          const taller = sim.springLength(BOTTOM) - sim.springLength(MIDDLE);
          if (Math.abs(taller) < SEEN.metres) return 2;
          return taller > 0 ? 0 : 1;
        },
      },
    },
  ],
});
