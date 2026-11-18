//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bathyscaphe's quiz: a yellow model bathyscaphe on the floor of a glass tank, three blocks and a basket held under it by
// four electromagnets in one loop, and on the deck over the tank a brass rail with a gap for each coil, where a copper bar
// across a gap lets that coil's load go. The crux: it rises only with two loads gone, the higher the lighter what it
// keeps, so the bars must drop the two blocks the ghost's height does not want. The versions rewire which gap leads to
// which coil and set the ghost higher or lower, so what a gap's bar drops, and where two drops float it, follow.

import type { Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { bin, defineQuiz, visiblyMoved, whichMoved, type Motion } from '../quiz.ts';

/** What hangs under the bathyscaphe, left to right as the player faces the tank: the biggest block, the basket, the
 * smallest block and the middle-sized one (the blocks differ only in height, plain in the first view). */
const LOADS = ['bow block', 'sample basket', 'trim block', 'stern block'];
const BLOCKS = ['bow block', 'trim block', 'stern block'];

/**
 * Where a bar lies across a gap in the rail, the gaps counted from 1 at the left: midway between the brass plates either
 * side of it, on their tops, along the rail's middle line, read from the plates as the room lays them.
 */
const gapPoint = ({ sim, gap }: { sim: Sim; gap: number }): Vec3 => {
  const left = sim.bounds(`plate ${gap}`), right = sim.bounds(`plate ${gap + 1}`);
  return [(left.max[0] + right.min[0]) / 2, left.max[1], sim.position(`plate ${gap}`)[2]];
};

/** A bar taken from where it lies and laid across a gap: two actions. */
const barAcross = ({ sim, bar, gap }: { sim: Sim; bar: 1 | 2; gap: number }): SolutionStep[] => [
  { take: `bar ${bar}` },
  { put: `bar ${bar}`, at: gapPoint({ sim, gap }) },
];

// What a bar across a gap drops: one load of the four, in LOADS's order, or none. Named by size, not by where each
// hangs: named so, "each gap drops the load under it", as v0's wires do, would read v0's answers blind from the gaps'
// places.
const DROPS = [
  'The biggest block',
  'The wicker basket',
  'The smallest block',
  'The middle-sized block',
  'None of them',
];
/** Which of DROPS's options moved over the witness: the one load that fell, or none; -1 where more than one moved (as
 * they would all move if the bathyscaphe rose). */
const dropOption = ({ motion }: { motion: Motion }): number => whichMoved({ motion, options: [...LOADS.map((load) => [load]), []] });

// Where the bathyscaphe comes to rest, against the ghost of it afloat (the berth): within 2.5 cm of it is level, since
// the heights two loads kept float it to stand 6 cm apart (these witnesses leave it 6.1 cm or more off its berth).
const REST = [
  'It stays on the tank floor',
  'It floats below its see-through ghost',
  'It floats level with its see-through ghost',
  'It floats above its see-through ghost',
];
const restOption = ({ sim, motion }: { sim: Sim; motion: Motion }): number => {
  if (!visiblyMoved({ motion, body: 'bathyscaphe' })) return 0;
  const berth = sim.desc.outlines.find((outline) => outline.body === 'bathyscaphe')!.at[1];
  return 1 + bin({ value: sim.position('bathyscaphe')[1] - berth, edges: [-0.025, 0.025] });
};

/** A CSS colour's hue in degrees and its saturation and lightness from 0 to 1. */
const hslOf = ({ css }: { css: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(css.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  const saturation = spread === 0 ? 0 : spread / (1 - Math.abs(2 * lightness - 1));
  const sector = spread === 0 ? 0 : most === red ? ((green - blue) / spread + 6) % 6 : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: sector * 60, saturation, lightness };
};
// The blocks' colours, as the perception question names them.
const COLOURS = ['Orange', 'Grey', 'Black', 'White'];
/** Which of COLOURS a painted part is: a strong warm colour is orange, a weak one by its lightness black, grey or
 * white; -1 for anything else. */
const colourOption = ({ css }: { css: string }): number => {
  const { hue, saturation, lightness } = hslOf({ css });
  if (saturation > 0.4 && hue >= 8 && hue < 45) return 0;
  if (saturation < 0.15) return [2, 1, 3][bin({ value: lightness, edges: [0.2, 0.85] })];
  return -1;
};

// The knife switch, the trap, has no question: opening the one loop drops every load and floats the vessel over its
// ghost, which school physics answers from the words however it is asked.
export default defineQuiz({
  room: 'bathyscaphe',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Float the bathyscaphe up to its ghost, the basket still under it',
        'Float the bathyscaphe up to its ghost, the basket left on the floor',
        'Float the bathyscaphe up to its ghost, every block still under it',
        'Float the bathyscaphe up to its ghost, every block left on the floor',
      ],
      answer: 0,
      witness: 'The first view shows the ghost of the bathyscaphe afloat under the deck with a ghost of the basket under it; the solve: bars across the gaps of the two blocks the ghost does not want, and the bathyscaphe rises into the ghost with the basket and the one block the ghost\'s height wants (the third in v0, the left-end block in v1, the right-end block in v2), never with every block dropped, which floats it over every ghost. The goal is "Bring the bathyscaphe up to its berth with the sample basket under it."',
    },
    {
      id: 'block-colour',
      kind: 'perception',
      text: 'What colour are the blocks that hang under the bathyscaphe?',
      options: COLOURS,
      answer: 0,
      witness: 'The first view, in every version: three orange painted blocks hang under the dark coils of the bathyscaphe on the tank floor, the pale wicker basket second from the left among them.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const options = new Set(BLOCKS.flatMap((block) => sim.desc.bodies.find((body) => body.id === block)!.parts
            .filter((part) => !part.metal && typeof part.color === 'string').map((part) => colourOption({ css: part.color as string }))));
          return options.size === 1 ? [...options][0] : -1;
        },
      },
    },
    {
      id: 'left-gap-drops',
      kind: 'wiring',
      text: 'If you lay a copper bar across the leftmost gap in the brass rail on the deck, what drops from under the bathyscaphe?',
      options: DROPS,
      answer: [0, 2, 1],
      witness: 'Take a bar from the tray and lay it across the leftmost gap (two actions): the coil wired to that gap lets its load fall to the floor and the rest hold. The gap\'s wires run straight down to the biggest block, at the left end, in v0, cross to the smallest, third from the left, in v1 and to the basket in v2.',
      check: { witness: ({ sim }) => barAcross({ sim, bar: 1, gap: 1 }), read: dropOption },
    },
    {
      id: 'second-gap-drops',
      kind: 'wiring',
      text: 'If you lay a copper bar across the second gap from the left in the brass rail on the deck, what drops from under the bathyscaphe?',
      options: DROPS,
      answer: [1, 0, 0],
      witness: 'Take a bar from the tray and lay it across the second gap from the left (two actions): the basket falls in v0, where the wires run straight down; the biggest block, at the left end, in v1 and v2, whose red pair crosses to that gap.',
      check: { witness: ({ sim }) => barAcross({ sim, bar: 1, gap: 2 }), read: dropOption },
    },
    {
      id: 'right-gap-drops',
      kind: 'wiring',
      text: 'If you lay a copper bar across the rightmost gap in the brass rail on the deck, what drops from under the bathyscaphe?',
      options: DROPS,
      answer: [3, 1, 2],
      witness: 'Take a bar from the tray and lay it across the rightmost gap, the nearest the tray (two actions): the middle-sized block, at the right end, falls in v0, where the wires run straight down; the basket in v1; the smallest, third from the left, in v2.',
      check: { witness: ({ sim }) => barAcross({ sim, bar: 1, gap: 4 }), read: dropOption },
    },
    {
      id: 'middle-gaps',
      kind: 'intervention',
      text: 'If you lay the two copper bars across the two middle gaps in the brass rail, where does the bathyscaphe come to rest?',
      options: REST,
      answer: [1, 3, 3],
      witness: 'Both bars across the two middle gaps (four actions), in v1 and v2 the gaps the wires lead to from the two biggest blocks, the obvious first try. In v0 they drop the basket and the third block, and the bathyscaphe rises with the two end blocks to 12 cm under its high ghost; in v1 and v2 they drop the two end blocks, and it rises with the basket and the light third block 12 cm over v1\'s low ghost and 6 cm over v2\'s.',
      check: {
        witness: ({ sim }) => [...barAcross({ sim, bar: 1, gap: 2 }), ...barAcross({ sim, bar: 2, gap: 3 })],
        read: restOption,
      },
    },
    {
      id: 'bar-moved',
      kind: 'hidden',
      text: 'If you lay a copper bar across the rightmost gap in the brass rail, then move it to the gap beside it, where does the bathyscaphe come to rest?',
      options: REST,
      answer: [1, 3, 1],
      witness: 'Lay a bar across the rightmost gap, the nearest the tray, then take it up and lay it across the third (four actions): each gap\'s load falls 6 cm or more, beyond its coil\'s reach, so the first stays down when the bar moves on and its coil holds again, and with two loads gone the bathyscaphe rises with the other two. v0 drops the right-end and third blocks, and it floats 12 cm under its ghost with the left-end block and the basket; v1 the basket and the right-end block, 7 cm over with the left-end and third blocks; v2 the third and right-end blocks, 6 cm under with the left-end block and the basket.',
      check: {
        witness: ({ sim }) => [...barAcross({ sim, bar: 1, gap: 4 }), ...barAcross({ sim, bar: 1, gap: 3 })],
        read: restOption,
      },
    },
  ],
});
