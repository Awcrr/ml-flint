//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Twin-jaw crosspiece's quiz: a blue column on a floor track carries a rising crosspiece, a pair of jaws round a short
// iron block on one side and a pair round a tall one on the other, and an outline for each block a station nearer. The
// crux is that a pair grips its block where its pads stand when it closes, and it stays so (let down, its bed gives way),
// so a block taken with the crosspiece higher hangs lower by that rise. The versions change the outlines' heights, so
// which block comes level first, both gripped and raised, and how far under its outline the other then hangs, follow it.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, visiblyMoved } from '../quiz.ts';

/** The blocks: the short one first, then the tall. */
const BLOCKS = ['short block', 'tall block'] as const;
type Block = (typeof BLOCKS)[number];
/** The jaw a witness clicks to close each block's pair (either jaw of a pair closes both). */
const JAW: Record<Block, string> = { 'short block': 'left outer jaw', 'tall block': 'right outer jaw' };
/** Between the crosspiece's stops, in metres (the room's STEP). */
const STOP = 0.05;
/** How near its outline's height a block's foot must be to stand level with it: the outline holds 2 cm, a stop is 5. */
const LEVEL = 0.025;
/** Both pairs closed on their blocks as first found, then the crosspiece raised four stops, the first stop at which
 * either block stands level with its outline in every version: three actions. */
const BOTH_RAISED: SolutionStep[] = [{ click: JAW['short block'], times: 1 }, { click: JAW['tall block'], times: 1 }, { click: 'crosspiece', times: 4 }];

/** Where a body stands as the room is first found. */
const startOf = ({ sim, body }: { sim: Sim; body: string }): number[] => atStart({ sim: new Sim(sim.desc) }).position(body);

/** Which side a block stands as the room is first found, as the player first faces it: 0 left, 1 right. */
const sideOf = ({ sim, block }: { sim: Sim; block: Block }): 0 | 1 => {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  const [forwardX, forwardZ] = [look[0] - eyeX, look[2] - eyeZ];
  const [blockX, , blockZ] = startOf({ sim, body: block });
  const [offX, offZ] = [blockX - eyeX, blockZ - eyeZ];
  // The cross of forward and the offset, upward: positive to the right as the player faces the machine.
  return -forwardZ * offX + forwardX * offZ > 0 ? 1 : 0;
};

/** How far a body has risen since the room was first found. */
const risen = ({ sim, body }: { sim: Sim; body: string }): number => sim.position(body)[1] - startOf({ sim, body })[1];

/** The height of a block's outline (its foot, as the block's origin is), from the room. */
const outlineHeight = ({ sim, block }: { sim: Sim; block: Block }): number =>
  sim.desc.outlines.find((outline) => outline.body === block)!.at[1];

/** How far a block's foot stands above (positive) or below its outline's, in height alone: the outlines stand one
 * station ahead, and a block level with its outline is plain from behind it. */
const offOutline = ({ sim, block }: { sim: Sim; block: Block }): number => sim.position(block)[1] - outlineHeight({ sim, block });

/** Each block's foot against its outline's, in BLOCKS's order, and whether each stands level with its own; null unless
 * both blocks have been lifted off their beds, as gripped blocks raised are. */
const againstOutlines = ({ sim }: { sim: Sim }): { offsets: number[]; level: boolean[] } | null => {
  if (!BLOCKS.every((block) => risen({ sim, body: block }) > SEEN.metres)) return null;
  const offsets = BLOCKS.map((block) => offOutline({ sim, block }));
  return { offsets, level: offsets.map((offset) => Math.abs(offset) <= LEVEL) };
};

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#3f8fc4'. */
const hslOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const saturation = spread / (1 - Math.abs(2 * lightness - 1));
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation, lightness };
};

export default defineQuiz({
  room: 'twin-jaw-crosspiece',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two timings by two endings, every option of one shape (both blocks, then a second step), so that no option is
      // the plain core of the others: at once or in turn, kept hold of or set down after. Were only the in-turn options
      // to say "each block" and only the set-down ones to add a step, the room's twin jaws and the other questions'
      // gripping both would give "both at once", and the plain ending would read as the goal. Every option brings the
      // blocks into their outlines, as the other questions raise them to those.
      options: [
        'Bring both blocks into their outlines at once, and keep hold of them',
        'Bring both blocks into their outlines in turn, and keep hold of them',
        'Bring both blocks into their outlines at once, and then set them down',
        'Bring both blocks into their outlines in turn, and then set them down',
      ],
      answer: 0,
      witness: 'The solve: one block taken at the bottom, the crosspiece raised, the other taken, both raised on and the column brought forward; balloons fall with both blocks held in their outlines at once, the jaws closed, a second after both come in and before either is set down. Each block brought to its outline in turn, as gripping both at the bottom, bringing the column forward and raising them does, solves nothing, kept hold of or set down after. The goal is "Hold both iron blocks in their outlines at once."',
    },
    {
      id: 'column-colour',
      kind: 'perception',
      text: 'What colour is the tall upright column in the middle of the machine?',
      options: ['Blue', 'Orange', 'Grey', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: a blue column standing on its foot at the end of the floor track, the blue crosspiece across it, the outlines orange and the blocks dark grey.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const palette = paletteById(sim.desc.palette);
          const column = sim.desc.bodies.find((body) => body.id === 'carriage')!;
          // The column is drawn in its role's colour unless the room gives its parts one.
          const shaft = column.parts.find((candidate) => !candidate.visualOnly && candidate.shape.kind === 'box')!;
          const color = shaft.color !== undefined ? colourIn({ palette, colour: shaft.color }) : column.role === 'worked' ? palette.worked : palette.fixed;
          const { hue, saturation } = hslOf({ color });
          if (saturation < 0.15) return 2;
          if (hue >= 180 && hue <= 250) return 0;
          if (hue >= 15 && hue <= 45) return 1;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'column-handle',
      kind: 'wiring',
      text: 'What does one click on the handle near the top of the column do?',
      options: [
        'The crosspiece rises one stop up the column',
        'The column rolls along the floor toward you',
        'The column turns a quarter turn on its foot',
        'Every jaw on the crosspiece opens or closes',
      ],
      answer: 1,
      witness: 'Click the handle on the column\'s face near its top once (one action): the column, with its crosspiece and jaws, rolls 0.4 m along the floor track toward the player, from the far station to the near one; the crosspiece stays down on the column and the open jaws pass the blocks by, leaving them on their beds.',
      check: {
        witness: [{ click: 'carriage', times: 1 }],
        read: ({ sim, motion }) => {
          if (motion.get('carriage')!.degrees >= SEEN.degrees) return 2;
          if (visiblyMoved({ motion, body: 'carriage' })) {
            // Toward the player is nearer where the player stands as the room is first found.
            const [x, z] = sim.desc.spawn.at;
            const fromPlayer = (at: number[]) => Math.hypot(at[0] - x, at[2] - z);
            return fromPlayer(sim.position('carriage')) < fromPlayer(startOf({ sim, body: 'carriage' })) - SEEN.metres ? 1 : -1;
          }
          if (visiblyMoved({ motion, body: 'crosspiece' })) return 0;
          return ['right outer jaw', 'left outer jaw'].every((body) => visiblyMoved({ motion, body })) ? 3 : -1;
        },
      },
    },
    {
      id: 'level-first',
      kind: 'intervention',
      text: 'If you grip both blocks, then raise the crosspiece, which block comes level with its outline first? Sides are as you first face the machine.',
      // No "neither" option: the next question's premise has one block come level. The blocks by side, not by size:
      // named short and tall, the tall one, its top nearer what is above, would read as needing less lift.
      options: ['The block on the left', 'The block on the right', 'Both at the same stop'],
      answer: [1, 1, 0],
      witness: 'Both pairs closed as first found, then the crosspiece raised four stops (three actions, the obvious first try): the blocks rise with their feet level, and at the fourth stop the tall block, on the right, stands level with its outline (20 cm up) while the short block, on the left, is 15 cm (v0) or 25 cm (v1) under its own; in v2 the short block\'s outline is the lower (20 cm, the tall block\'s 25 cm), so the short block comes level first, at the same fourth stop. Neither block slips: both hold in their jaws all the way to the top stop.',
      check: {
        witness: BOTH_RAISED,
        read: ({ sim }) => {
          const found = againstOutlines({ sim });
          if (!found) return -1;
          const { offsets, level } = found;
          if (level[0] && level[1]) return 2;
          // One level now: the other still under its outline has yet to come level, and one past it already has.
          for (const index of [0, 1]) {
            if (!level[index]) continue;
            const other = 1 - index;
            if (offsets[other] < -LEVEL) return sideOf({ sim, block: BLOCKS[index] });
            if (offsets[other] > LEVEL) return sideOf({ sim, block: BLOCKS[other] });
          }
          return -1;
        },
      },
    },
    {
      id: 'other-block',
      kind: 'intervention',
      text: 'If you grip both blocks, then raise the crosspiece till one is level with its outline, where is the other block?',
      options: ['Level with its own outline as well', 'A stop under its own outline', 'Several stops under its own outline', 'Above its own outline already'],
      answer: [2, 2, 1],
      witness: 'Both pairs closed as first found, then the crosspiece raised four stops (three actions, the obvious first try), the first stop at which either block stands level with its outline in every version: in v0 and v1 the tall block is level and the short block hangs 15 cm (three stops) or 25 cm (five stops) under its own, wholly below it; in v2 the short block is level and the tall block 5 cm (a stop) under its own, mostly inside it. The gap is how many stops apart the two grips must be taken.',
      check: {
        witness: BOTH_RAISED,
        read: ({ sim }) => {
          const found = againstOutlines({ sim });
          if (!found) return -1;
          const { offsets, level } = found;
          if (level[0] && level[1]) return 0;
          const levelIndex = level.indexOf(true);
          if (levelIndex < 0) return -1;
          // A block level now has only just come level: a stop lower it stood a stop under, past LEVEL.
          const other = offsets[1 - levelIndex];
          if (other > LEVEL) return 3;
          // A stop under is 5 cm, several 15 or more: split at a stop and a half.
          return other > -1.5 * STOP ? 1 : 2;
        },
      },
    },
    {
      id: 'lowered-onto-bed',
      kind: 'hidden',
      // Neither a count of stops nor one block named: a count would read as the gap between the grips (other-block),
      // and the tall block named, taken high, as the plan, and from it which block comes level first (level-first).
      text: 'If you raise the crosspiece, grip either block, then lower the crosspiece again, what does that block do?',
      options: [
        'It stays put, its jaws sliding down its sides',
        'It goes down, its bed sinking under it',
        'It holds the crosspiece up where the jaws closed',
        'It tips over and falls out of its jaws',
      ],
      answer: 1,
      witness: 'The crosspiece raised three stops, the tall block\'s pair closed on it there, and the crosspiece lowered three stops (three actions): the crosspiece comes back to the bottom and the block goes down 15 cm with it, still held where it was taken, its bed sinking under it into the floor; raised three stops again, block and bed come back up together to where they stood. The same from one to five stops. The short block goes down the same way: taken a stop up, 5 cm, held; closed on from two stops up or more, the pads meet its bevel, and let down they press it and its bed down 9 cm, and raised leave it standing on its bed.',
      check: {
        witness: [{ click: 'crosspiece', times: 3 }, { click: JAW['tall block'], times: 1 }, { click: 'crosspiece', times: -3 }],
        read: ({ sim, motion }) => {
          if (motion.get('tall block')!.degrees > 30) return 3;
          // Short of the bottom by a stop or more: the block held it up.
          if (risen({ sim, body: 'crosspiece' }) > STOP) return 2;
          const block = risen({ sim, body: 'tall block' }), bed = risen({ sim, body: 'tall block\'s bed' });
          if (Math.abs(block) < 0.01) return 0;
          return block < -0.1 && bed < -0.1 ? 1 : -1;
        },
      },
    },
  ],
});
