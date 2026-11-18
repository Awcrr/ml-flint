//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Slabs and plinths' quiz: two plinths with an axle on each inner top edge, two slabs on the floor, a trestle with a
// padded top, and an urn whose outline floats by the wall. The crux is that a slab alone on its axle swings right across
// the gap, so the first must be held at its lean on the trestle until the second closes the pair; only then is the
// trestle free to hold the urn. The versions change the outlines' lean (17, 25 or 33 degrees), so which pair of plates
// in the gap stands the trestle where it catches a slab in its outline, and so what a slab does there, follow the version.

import { quatFromEuler, rotate, type Quat } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { defineQuiz } from '../quiz.ts';

/** The two axles, by the plinth they stand on: the seat that takes a slab there, and which way along the room's x a
 * slab on it leans in over the gap (the left one toward +x, the right one toward -x). */
const AXLES = {
  left: { seat: 'left axle seat', inward: 1 },
  right: { seat: 'right axle seat', inward: -1 },
} as const;
type Side = keyof typeof AXLES;

/** How far a body's length (its own +y) leans from upright toward the room's +x, in degrees. */
const leanOf = ({ rotation }: { rotation: Quat }): number => {
  const along = rotate(rotation, [0, 1, 0]);
  return (Math.atan2(along[0], along[1]) * 180) / Math.PI;
};

/** How far a rotation leans in over the gap from the axle on one side, in degrees from upright: positive is inward. */
const inwardLean = ({ rotation, side }: { rotation: Quat; side: Side }): number => AXLES[side].inward * leanOf({ rotation });

/** Where a seat of the room takes its piece, by the seat's name in the room's build. */
const seatAt = ({ sim, seat }: { sim: Sim; seat: string }) => {
  const found = sim.desc.seats.find((candidate) => candidate.name === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return found;
};

/** The five pairs of plates in the gap between the plinths, left to right as the player first faces them: the seats
 * named socket 1 to socket 5 in the room's build. */
const gapPlates = ({ sim }: { sim: Sim }) => sim.desc.seats
  .filter((seat) => /^socket \d$/.test(seat.name))
  .sort((first, second) => first.at[0] - second.at[0]);

/** The trestle taken from where it starts and stood on one pair of plates in the gap, counted from the left from 0,
 * then a slab taken from the floor and set on one plinth's axle: four actions. */
const trestleThenSlab = ({ sim, plates, slab, side }: { sim: Sim; plates: number; slab: string; side: Side }): SolutionStep[] => [
  { take: 'trestle' },
  { put: 'trestle', at: gapPlates({ sim })[plates].at },
  { take: slab },
  { put: slab, at: seatAt({ sim, seat: AXLES[side].seat }).at },
];

/** The lean of the slab outline at one plinth's axle, as the room draws it (degrees from upright, inward). */
const outlineLean = ({ sim, side }: { sim: Sim; side: Side }): number => {
  const axle = seatAt({ sim, seat: AXLES[side].seat }).at;
  const outline = sim.desc.outlines.find((candidate) =>
    candidate.body.startsWith('slab') && Math.hypot(candidate.at[0] - axle[0], candidate.at[1] - axle[1], candidate.at[2] - axle[2]) < 0.05);
  if (!outline) throw new Error(`no slab outline at the ${side} axle`);
  return inwardLean({ rotation: quatFromEuler(outline.rot), side });
};

// What a slab set on a plinth's axle does with the trestle stood on a pair of plates in the gap, asked of two pairs and
// the two axles in the same words: the pad catches it at a lean set by how far the plates are from its axle, in its
// outline only where that suits the version.
const SLAB_ON_PLATES = [
  'It comes to rest in its orange outline',
  'It comes to rest past its orange outline',
  'It comes to rest short of its orange outline',
  'It will not go onto that plinth\'s axle',
];
/** Which of SLAB_ON_PLATES a witness of trestleThenSlab left: refused, or where on its axle the slab came to rest
 * against its outline, in it within 3 degrees, past or short of it by 5 or more (the pairs of plates catch a slab 8
 * degrees apart, so a slab caught off its outline is 8 or more out of it). */
const slabOnPlatesOption = ({ slab, side }: { slab: string; side: Side }) => ({ sim, refused }: { sim: Sim; refused: number[] }): number => {
  if (refused.includes(0) || refused.includes(1) || refused.includes(2)) return -1;
  if (refused.includes(3)) return 3;
  if (sim.seated(seatAt({ sim, seat: AXLES[side].seat }).id) !== slab) return -1;
  const slabLean = inwardLean({ rotation: sim.rotation(slab), side });
  // Caught on the trestle's pad, not swung right across the gap.
  if (slabLean > 55) return -1;
  const offOutline = slabLean - outlineLean({ sim, side });
  if (Math.abs(offOutline) < 3) return 0;
  if (offOutline > 5) return 1;
  return offOutline < -5 ? 2 : -1;
};

/** The hue (degrees) and saturation (0 to 1) of a colour like '#8f7fd0'. */
const hueOf = ({ colour }: { colour: string }): { hue: number; saturation: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most };
};

export default defineQuiz({
  room: 'leaning-pair',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two ways of leaning the slabs in over the gap by two places for the urn: the plates questions say a slab can
      // come to rest in its outline on the trestle, so neither half is told by another question's words.
      options: [
        'Lean the slabs against each other, and set the urn up by the wall',
        'Lean the slabs against each other, and set the urn between them',
        'Lean the slabs against the trestle, and set the urn up by the wall',
        'Lean the slabs against the trestle, and set the urn between them',
      ],
      answer: 0,
      witness: 'The first view and the solve: the slabs\' orange outlines lean in from the axles and meet each other over the middle of the gap, with nothing under them, and the urn\'s floats up by the left wall, where the trestle holds it. The goal is "Lean the two slabs together in their outlines, and set the urn in its outline by the wall."',
    },
    {
      id: 'urn-colour',
      kind: 'perception',
      text: 'What colour is the urn standing on the floor?',
      options: ['Purple', 'Green', 'Red', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: the urn stands in front of the plinths, purple (the harbour palette\'s fifth accent, #8f7fd0); the slabs are green, the trestle\'s top red, the blocks on the plinths grey.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const urn = sim.desc.bodies.find((body) => body.id === 'urn')!;
          const colours = urn.parts.map((part) => part.color).filter((colour) => colour !== undefined && colour !== null);
          const { hue, saturation } = hueOf({ colour: colourIn({ palette: paletteById(sim.desc.palette), colour: colours[0]! }) });
          if (saturation < 0.15) return 3;
          if (hue >= 225 && hue <= 320) return 0;
          if (hue >= 80 && hue <= 175) return 1;
          return hue < 20 || hue > 340 ? 2 : -1;
        },
      },
    },
    {
      id: 'lone-slab',
      kind: 'intervention',
      text: 'If you set a slab on the left plinth\'s axle, with nothing else moved, what does the slab do?',
      // Two of the options swing the slab in, so that the plates questions (where a slab comes to rest on the trestle in
      // the gap) do not pick out the right one, and whether a lone slab reaches the other plinth is the slabs' length.
      // (No question asks of a second slab set on the other axle: this one's right option would tell its answer, the
      // second is refused since the first lies over its axle, and it would be a second fixed question answered by a
      // refusal.)
      options: [
        'It swings in and lands on the other plinth',
        'It swings in and down, and hangs into the gap',
        'It stays leaning back against its grey block',
        'It will not go onto the left plinth\'s axle',
      ],
      answer: 0,
      witness: 'Take a slab and set it on the left axle (two actions, the obvious first try): it goes on against its grey block, then swings in right across the gap and comes to rest about 72 degrees from upright on the right plinth\'s grey block, in every version (v0\'s long slab sticking out past it): alone, nothing holds it at its outline\'s lean.',
      check: {
        witness: ({ sim }) => [{ take: 'slab A' }, { put: 'slab A', at: seatAt({ sim, seat: AXLES.left.seat }).at }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return 3;
          if (sim.seated(seatAt({ sim, seat: AXLES.left.seat }).id) !== 'slab A') return -1;
          const slabLean = inwardLean({ rotation: sim.rotation('slab A'), side: 'left' });
          // Back on its block, which stands 6 degrees short of the outline, at most 27 degrees from upright.
          if (slabLean < 40) return 2;
          // Past level and down into the trough, along the plinth's inner face.
          if (slabLean > 110) return 1;
          // Lying in over the gap, its far end past the right plinth's inner edge.
          const reach = rotate(sim.rotation('slab A'), [0, 1, 0]);
          return slabLean >= 55 && slabLean <= 95 && sim.position('slab A')[0] + 0.9 * reach[0] > 0.3 ? 0 : -1;
        },
      },
    },
    {
      id: 'middle-plates',
      kind: 'intervention',
      text: 'If you stand the trestle on the third pair of plates from the left, between the plinths, then set a slab on the right plinth\'s axle, what does the slab do?',
      options: SLAB_ON_PLATES,
      answer: [1, 1, 0],
      // The right slab, where second-plates asks of the left, so that the two are not one slab caught by one trestle
      // moved along, which would tell one answer from the other. The plates are counted, as second-plates counts them,
      // not called the middle: "middle" reads as where the slabs' tops meet, so not where a slab could be held in its
      // outline, and so past it, right in v0 for that reason; blind, the count of pairs is not known.
      witness: 'The trestle on the middle plates (the third of the five pairs from the left), then a slab on the right axle (four actions; the middle is the obvious first place for the trestle, and v2\'s solution): the edge of the trestle\'s pad catches the slab at 33 degrees from upright, past its outline in v0 (17 degrees) and v1 (25), in it in v2 (33). The middle plates catch either slab alike.',
      check: {
        witness: ({ sim }) => trestleThenSlab({ sim, plates: 2, slab: 'slab B', side: 'right' }),
        tolerant: true,
        read: slabOnPlatesOption({ slab: 'slab B', side: 'right' }),
      },
    },
    {
      id: 'second-plates',
      kind: 'intervention',
      text: 'If you stand the trestle on the second pair of plates from the left, between the plinths, then set a slab on the left plinth\'s axle, what does the slab do?',
      options: SLAB_ON_PLATES,
      answer: [1, 0, 3],
      witness: 'The trestle on the second plates from the left, then a slab on the left axle (four actions, v1\'s solution\'s first): the pad catches the slab at 25 degrees, past its outline in v0 (17), in it in v1 (25); in v2 the slab, set against its grey block at 27, would be in the pad, and is refused ("Something is in its way there").',
      check: {
        witness: ({ sim }) => trestleThenSlab({ sim, plates: 1, slab: 'slab A', side: 'left' }),
        tolerant: true,
        read: slabOnPlatesOption({ slab: 'slab A', side: 'left' }),
      },
    },
    {
      id: 'urn-on-trestle',
      kind: 'hidden',
      text: 'If you take the urn and set it on top of the trestle, what happens?',
      options: [
        'It stays standing on the trestle\'s top',
        'It will not go onto the trestle\'s top',
        'It slides off the top onto the floor',
        'It topples the trestle over with it',
      ],
      answer: 1,
      witness: 'Take the urn and put it on the trestle\'s padded top by the back wall (two actions): refused ("It goes only in its place, or on the floor"), in every version. The urn goes down only on its mat, in its place by the wall (resting there on the trestle only if the trestle stands under it), or loose on the floor: the room\'s notes say only its mat or its place, but as seatsOnly: true, not \'strict\', it may go on the floor too, which this question does not turn on.',
      check: {
        witness: [{ take: 'urn' }, { put: 'urn', on: 'trestle' }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return 1;
          if (motion.get('trestle')!.degrees > 30) return 3;
          return sim.position('urn')[1] > 1 ? 0 : 2;
        },
      },
    },
  ],
});
