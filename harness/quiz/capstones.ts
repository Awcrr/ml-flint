//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Capstones' quiz: three pillars of different heights, each with a flat slab (its capstone) on top and an outline of
// it floating beside it, all three outlines at one height, and three long beams and three short blocks on a low table.
// The crux is that a slab stays in its outline only on a long beam laid across its pillar, the stack under it just as
// tall as the gap, so the beams must be shared out among the pillars. The versions change the pillars' heights, and so
// where a beam laid on a bare pillar brings its top against the outline; carrying works the same in all three.

import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById, colourIn } from '../../src/view/style.ts';
import { defineQuiz } from '../quiz.ts';

type Pillar = 'left' | 'middle' | 'right';

/** A piece's height as the room builds it (its box's size up), in metres. */
const heightOf = ({ sim, body }: { sim: Sim; body: string }): number => {
  const shape = sim.desc.bodies.find((candidate) => candidate.id === body)!.parts[0].shape;
  if (shape.kind !== 'box') throw new Error(`${body} is no box`);
  return shape.size[1];
};

/** The long beams, tallest first (their names are the room's, their order is read from their sizes). */
const beamsTallestFirst = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies
  .filter((body) => body.id.startsWith('beam'))
  .map((body) => body.id)
  .sort((first, second) => heightOf({ sim, body: second }) - heightOf({ sim, body: first }));

/** The height of the underside of the outline beside a pillar: the outline nearest it across the room, less half its
 * slab's height. */
const outlineUnderside = ({ sim, pillar }: { sim: Sim; pillar: Pillar }): number => {
  const pillarAt = sim.position(`${pillar} pillar`);
  const outline = [...sim.desc.outlines].sort((first, second) => Math.abs(first.at[0] - pillarAt[0]) - Math.abs(second.at[0] - pillarAt[0]))[0];
  return outline.at[1] - heightOf({ sim, body: outline.body }) / 2;
};

/** The slab taken off a pillar and set on the floor in front of it, beside where a beam laid there will reach, as the
 * room's solution sets it: two actions. */
const slabOff = ({ sim, pillar }: { sim: Sim; pillar: Pillar }): SolutionStep[] => {
  const [x, , z] = sim.position(`${pillar} pillar`);
  const slab = `${pillar} capstone`;
  return [{ take: slab }, { put: slab, at: [x + (pillar === 'right' ? -0.5 : 0.5), 0, z + 0.35] }];
};

/** The slab off a pillar, then a piece laid on its bare top: four actions. */
const layOnBare = ({ sim, pillar, piece }: { sim: Sim; pillar: Pillar; piece: string }): SolutionStep[] => [
  ...slabOff({ sim, pillar }), { take: piece }, { put: piece, on: `${pillar} pillar` },
];

// Where a piece laid on a bare pillar brings its top, against the outline beside it: every stack here is a whole number
// of 4 cm steps off it, so short, level (within 1.5 cm) and up into it are 4 cm or more apart.
const TOP = [
  'Short of the outline, below its underside',
  'Level with the outline\'s underside',
  'Up into the outline, past its underside',
  'It tips off the pillar onto the floor',
];
const topOption = ({ sim, pillar, piece }: { sim: Sim; pillar: Pillar; piece: string }): number => {
  const pillarAt = sim.position(`${pillar} pillar`), pillarTop = sim.bounds(`${pillar} pillar`).max[1];
  const pieceAt = sim.position(piece), bounds = sim.bounds(piece);
  if (bounds.min[1] < pillarTop - 0.03 || Math.hypot(pieceAt[0] - pillarAt[0], pieceAt[2] - pillarAt[2]) > 0.2) return 3;
  const above = bounds.max[1] - outlineUnderside({ sim, pillar });
  if (Math.abs(above) <= 0.015) return 1;
  if (above < -0.025) return 0;
  return above > 0.025 ? 2 : -1;
};

/** The hue (degrees) of a colour like '#6fc0b0'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'capstones',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Rest each slab in the outline floating beside its pillar',
        'Build each pillar up until its top is level with its outline',
        'Raise each slab to its outline\'s height, square over its pillar',
        'Stack every piece from the table under the three outlines',
      ],
      answer: 0,
      witness: 'The solve: with a long beam (on a block or two where the gap wants it) laid across each pillar, each slab set on the beam\'s end sits in the outline beside its pillar, and balloons fall. The goal is "Rest each capstone on its outline beside its pillar."',
    },
    {
      id: 'beam-colour',
      kind: 'perception',
      text: 'What colour are the long beams lying on the table?',
      options: ['Green', 'Pink', 'Purple', 'Orange'],
      answer: 0,
      witness: 'The first view, in every version: three long sea-green beams side by side on the low table, pink blocks beside them, purple slabs on the pillars and orange outlines (the beams are the twilight palette\'s accent #6fc0b0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const palette = paletteById(sim.desc.palette);
          const hue = hueOf({ color: colourIn({ palette, colour: sim.desc.bodies.find((body) => body.id.startsWith('beam'))!.parts[0].color ?? 0 }) });
          // A sea green (#6fc0b0, hue 168) reads green beside the room's pink, purple and orange.
          if (hue >= 80 && hue <= 185) return 0;
          if (hue >= 320 || hue < 10) return 1;
          if (hue >= 240 && hue < 320) return 2;
          return hue >= 15 && hue <= 50 ? 3 : -1;
        },
      },
    },
    {
      id: 'tallest-against-middle-gap',
      kind: 'hidden',
      text: 'How does the tallest long beam\'s height compare with the gap from the middle pillar\'s top, under its slab, up to its outline?',
      options: ['The beam is shorter than the gap', 'The beam is just as tall as the gap', 'The beam is taller than the gap'],
      answer: [0, 1, 2],
      witness: 'The slab off the middle pillar onto the floor, then the tallest beam laid on its bare top (four actions; in v0 the trap, the tallest beam on the biggest gap): the gap is 28 cm in v0, so the 20 cm beam stops 8 cm short of the outline\'s underside; 20 cm in v1, so it comes level; 12 cm in v2, so it goes 8 cm up into the outline.',
      check: {
        witness: ({ sim }) => layOnBare({ sim, pillar: 'middle', piece: beamsTallestFirst({ sim })[0] }),
        // The options run as TOP's first three do: short, level, up into the outline.
        read: ({ sim }) => {
          const reached = topOption({ sim, pillar: 'middle', piece: beamsTallestFirst({ sim })[0] });
          return reached === 3 ? -1 : reached;
        },
      },
    },
    {
      id: 'second-tallest-on-middle',
      kind: 'intervention',
      text: 'If you take the slab off the middle pillar and lay the second-tallest long beam on it, how high does the beam\'s top come?',
      options: TOP,
      answer: [0, 0, 1],
      witness: 'The slab off the middle pillar onto the floor, then the second-tallest beam laid on its bare top (four actions): the middle gap is 28 and 20 cm in v0 and v1, so the 12 cm beam stops 16 and 8 cm short of the outline\'s underside; it is 12 cm in v2, so the beam comes level, the middle pillar\'s answer there.',
      check: {
        witness: ({ sim }) => layOnBare({ sim, pillar: 'middle', piece: beamsTallestFirst({ sim })[1] }),
        read: ({ sim }) => topOption({ sim, pillar: 'middle', piece: beamsTallestFirst({ sim })[1] }),
      },
    },
    {
      id: 'tallest-on-right',
      kind: 'intervention',
      text: 'If you take the slab off the right pillar and lay the tallest long beam on it, how high does the beam\'s top come?',
      options: TOP,
      answer: [2, 2, 1],
      witness: 'The slab off the right pillar onto the floor, then the tallest beam laid on its bare top (four actions): the right gap is 12 cm in v0 and 16 cm in v1, so the 20 cm beam goes 8 and 4 cm up into the outline; it is 20 cm in v2, so the beam comes level with its underside.',
      check: {
        witness: ({ sim }) => layOnBare({ sim, pillar: 'right', piece: beamsTallestFirst({ sim })[0] }),
        read: ({ sim }) => topOption({ sim, pillar: 'right', piece: beamsTallestFirst({ sim })[0] }),
      },
    },
    {
      id: 'lift-beam-with-slab',
      kind: 'intervention',
      text: 'If you set a slab on a long beam lying on the table, then pick up the beam, what happens to the slab?',
      options: ['It comes up with the beam', 'It is left behind on the table', 'It slides off onto the floor', 'The beam will not lift with it on'],
      answer: 1,
      witness: 'The slab off the right pillar, set on the tallest beam\'s end on the table, then the beam taken (three actions): the beam goes into the hand and the slab drops onto the table where the beam lay, since a piece resting on another stays where it is when that one is taken.',
      check: {
        witness: [{ take: 'right capstone' }, { put: 'right capstone', on: 'beam 20', offset: [0, -0.4] }, { take: 'beam 20' }],
        read: ({ sim }) => {
          if (sim.held() !== 'beam 20') return 3;
          const slab = sim.position('right capstone'), tableTop = sim.bounds('table').max[1];
          if (slab[1] < tableTop - 0.1) return 2;
          // Down on the table top, half its height up, or still up where the beam held it.
          if (Math.abs(slab[1] - heightOf({ sim, body: 'right capstone' }) / 2 - tableTop) <= 0.02) return 1;
          return slab[1] > tableTop + 0.1 ? 0 : -1;
        },
      },
    },
  ],
});
