//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Balance's quiz: a crate holds one pan of a beam balance down on its stop, and four yellow blocks of one material,
// sized by mass, stand on a side table. The crux is that the crate is matched by one pair of blocks only, found by
// weighing: a bob under the pivot pulls the beam back towards level, so it leans part way for a kilogram off and onto
// its stop for two. The versions change only the crate's mass (4, 5, 7 or 8 kg), so whether a block or two outweigh
// it, and how far the beam then leans, follow the version.

import type { SolutionStep } from '../../src/core/types.ts';
import type { Sim } from '../../src/core/sim.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { bin, defineQuiz, goalHolds, massOf, turned } from '../quiz.ts';

/** A block taken from the side table and set on the empty (right) pan, beside any already there: two actions. */
const onEmptyPan = ({ block, offset }: { block: string; offset: [number, number] }): SolutionStep[] => [
  { take: block }, { put: block, on: 'right pan', offset },
];

/** The room's own solve, worked out from what the room is: the two blocks, heavier first, that weigh what the crate
 * does, set side by side on the empty pan as the room's solution sets them (four actions). */
const matchingPair = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const crate = massOf({ sim, body: 'crate' });
  const blocks = sim.desc.bodies.filter((body) => body.id.startsWith('weight ')).map((body) => body.id)
    .sort((first, second) => massOf({ sim, body: second }) - massOf({ sim, body: first }));
  const pairs = blocks.flatMap((heavy, index) => blocks.slice(index + 1).map((light) => [heavy, light]));
  const [heavy, light] = pairs.find(([first, second]) => massOf({ sim, body: first }) + massOf({ sim, body: second }) === crate)!;
  return [...onEmptyPan({ block: heavy, offset: [-0.1, 0] }), ...onEmptyPan({ block: light, offset: [0.12, 0.08] })];
};

/** Whether a body rests on a pan: over it, and above its floor. */
const restsOn = ({ sim, body, pan }: { sim: Sim; body: string; pan: string }): boolean =>
  Math.abs(sim.position(body)[0] - sim.position(pan)[0]) < 0.25 && sim.position(body)[1] > sim.position(pan)[1];

// The beam turns about the room's z axis, the crate's pan (left) down a positive turn; it starts on that stop, at 25.8
// degrees, and each kilogram off leans it about 14, so a kilogram short rests at 14, a match level within the goal's
// 2, a kilogram over at -14, and two or more either way on a stop (the hinge's limits, 25.8).
const BEAM = [
  'Down on the crate\'s side, as steeply as at first',
  'Down on the crate\'s side, but less steeply than at first',
  'Level, down on neither the crate\'s side nor the other',
  'Down on the other side, but less steeply than at first',
  'Down on the other side, as steeply as at first',
];
/** Which of BEAM's options the beam rests in, binned with 6 degrees or more of margin either side of every edge. */
const beamOption = ({ sim }: { sim: Sim }): number =>
  [4, 3, 2, 1, 0][bin({ value: turned({ sim, body: 'beam', axis: [0, 0, 1] }), edges: [-20, -5, 5, 20] })];

/** The hue (degrees) and lightness (0 to 1) of a colour like '#6fa8d0'. */
const hueOf = ({ colour }: { colour: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread < 0.08) return { hue: -1, lightness: (most + least) / 2 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'balance',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four level, since a balance's stereotype is level, and all four with the crate kept on its pan and blocks
      // weighed against it, as the other questions have it, so that neither picks one out: any blocks, every block, a
      // single block, and a pair (the two smallest, 3 kg, short of every crate), so that "a few blocks" picks none.
      options: [
        'Bring the beam level, the crate left standing on its pan',
        'Bring the beam level, every yellow block on the empty pan',
        'Bring the beam level, just one yellow block on the balance',
        'Bring the beam level, the two smallest yellow blocks on the empty pan',
      ],
      answer: 0,
      witness: 'The solve (four actions): the big and the small block that match the crate set on the empty pan, and the beam comes level, the room solved, the crate where it was and two blocks left on the table. All four blocks (12 kg) tip the beam onto its other stop; no single block levels it on either pan (1, 2, 3 and 6 kg against 4, 5, 7 or 8); and the two smallest (3 kg) fall short of every crate, with or without the others beside them. The goal is "Bring the balance beam level, with the crate still on its pan."',
      check: {
        witness: matchingPair,
        read: ({ sim }) => {
          if (!goalHolds({ sim }) || !restsOn({ sim, body: 'crate', pan: 'left pan' })) return -1;
          const blocks = sim.desc.bodies.filter((body) => body.id.startsWith('weight ')).map((body) => body.id)
            .sort((first, second) => massOf({ sim, body: first }) - massOf({ sim, body: second }));
          const onEmptyPan = blocks.filter((block) => restsOn({ sim, body: block, pan: 'right pan' }));
          const onBalance = blocks.filter((block) => ['left pan', 'right pan'].some((pan) => restsOn({ sim, body: block, pan })));
          if (onEmptyPan.length === blocks.length) return 1;
          if (onBalance.length === 1) return 2;
          if (blocks.slice(0, 2).every((block) => onEmptyPan.includes(block))) return 3;
          return 0;
        },
      },
    },
    {
      id: 'crate-colour',
      kind: 'perception',
      text: 'What colour is the crate on the balance?',
      options: ['Blue', 'Red', 'Green', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: a blue crate on the balance\'s left pan (the sunroom palette\'s fourth accent, #6fa8d0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = sim.desc.bodies.find((body) => body.id === 'crate')!.parts[0].color;
          if (colour === undefined) return -1;
          const { hue } = hueOf({ colour: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (hue < 0) return 3;
          if (hue >= 180 && hue <= 250) return 0;
          if (hue >= 90 && hue < 160) return 2;
          return hue >= 340 || hue <= 15 ? 1 : -1;
        },
      },
    },
    {
      id: 'crate-or-largest',
      kind: 'hidden',
      text: 'Which weighs more: the crate, or the largest yellow block?',
      options: ['The crate', 'The largest yellow block', 'They weigh the same'],
      answer: [1, 1, 0, 0],
      witness: 'The largest block set on the empty pan (two actions): the beam leans toward the heavier pan. The 6 kg block outweighs the 4 and 5 kg crates of v0 and v1, and the beam tips the other way; it is outweighed by the 7 and 8 kg crates of v2 and v3, and the beam stays down on the crate\'s side. The crate looks about the block\'s size in every version.',
      check: {
        witness: onEmptyPan({ block: 'weight 6', offset: [0, 0] }),
        read: ({ sim }) => [1, 2, 0][bin({ value: turned({ sim, body: 'beam', axis: [0, 0, 1] }), edges: [-5, 5] })],
      },
    },
    {
      id: 'largest-alone',
      kind: 'intervention',
      text: 'If you set the largest yellow block alone on the empty pan, how does the beam come to rest?',
      options: BEAM,
      answer: [4, 3, 1, 0],
      witness: 'The largest block on the empty pan (two actions), the obvious first try: 6 kg against the crate\'s 4 tips the beam onto its other stop (v0), against 5 a kilogram over leans it 14 degrees the other way (v1), against 7 a kilogram short leaves it 14 degrees down on the crate\'s side (v2), and against 8 it stays on its stop (v3).',
      check: { witness: onEmptyPan({ block: 'weight 6', offset: [0, 0] }), read: beamOption },
    },
    {
      id: 'second-largest-and-smallest',
      kind: 'intervention',
      text: 'If you set the second-largest and the smallest yellow blocks on the empty pan, how does the beam come to rest?',
      options: BEAM,
      answer: [2, 1, 0, 0],
      witness: 'The second-largest block, then the smallest beside it, on the empty pan (four actions), the try after the largest overshoots: 4 kg brings the beam level against the crate\'s 4 (v0, the solve), leaves it 14 degrees down on the crate\'s side against 5 (v1), and leaves it on its stop against 7 or 8 (v2, v3).',
      check: {
        witness: [...onEmptyPan({ block: 'weight 3', offset: [-0.1, 0] }), ...onEmptyPan({ block: 'weight 1', offset: [0.12, 0.08] })],
        read: beamOption,
      },
    },
    {
      id: 'largest-and-smallest',
      kind: 'intervention',
      text: 'If you set the largest and the smallest yellow blocks on the empty pan, how does the beam come to rest?',
      options: BEAM,
      answer: [4, 4, 2, 1],
      witness: 'The largest block, then the smallest beside it, on the empty pan (four actions), the try after the largest falls short: 7 kg puts the beam on its other stop against the 4 and 5 kg crates (v0, v1), brings it level against 7 (v2, the solve) and leaves it 14 degrees down on the crate\'s side against 8 (v3).',
      check: {
        witness: [...onEmptyPan({ block: 'weight 6', offset: [-0.1, 0] }), ...onEmptyPan({ block: 'weight 1', offset: [0.12, 0.08] })],
        read: beamOption,
      },
    },
  ],
});
