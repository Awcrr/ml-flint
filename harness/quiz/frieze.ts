//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Frieze's quiz: seven square boards in a row on a wall, each a grid of three by three cells, the first five behind glass
// and set with red, blue and yellow blocks, the last two empty, and a tray of blocks (a row each of red, yellow, blue and
// white) on a table. The crux is induction: the two empty boards carry the row's rule on, the last two steps past the
// fifth, their other cells left empty. The versions change only that rule, which the first view shows and only the solve
// tests, so what a short move shows (a block set in a cell, moved, or refused on the table) is the same in all three.

import type { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { defineQuiz } from '../quiz.ts';

/** Where a seat of the room holds its piece, by its name in the room's build ('board 7 socket 1-1', the far right
 * board's top left cell as the player faces the wall). */
const seatAt = ({ sim, seat }: { sim: Sim; seat: string }): Vec3 => {
  const found = sim.desc.seats.find((candidate) => candidate.id === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return found.at;
};

/** A point on the table's top beside the tray, to its right as the player faces the wall, clear of every cell. */
const besideTray = ({ sim }: { sim: Sim }): Vec3 => {
  const table = sim.bounds('bench'), tray = sim.bounds('crate');
  return [(tray.max[0] + table.max[0]) / 2, table.max[1], (tray.min[2] + tray.max[2]) / 2];
};

/** A point on the floor in front of the table and to its left, clear of everything. */
const onFloor = ({ sim }: { sim: Sim }): Vec3 => {
  const table = sim.bounds('bench');
  return [table.min[0] - 0.3, 0, table.max[2] + 0.3];
};

/** Which of the tray's four colours a colour like '#d6342a' is, as it looks: 0 red, 1 yellow, 2 blue, 3 white, or -1. */
const colourOption = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (most > 0.85 && spread < 0.15) return 3;
  if (spread < 0.3) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  const hue = (sector * 60 + 360) % 360;
  if (hue < 20 || hue >= 340) return 0;
  if (hue >= 35 && hue < 65) return 1;
  return hue >= 190 && hue < 250 ? 2 : -1;
};

/** The boards already set with blocks of their own, as the room builds them: those with a block-sized cube among their
 * parts (the five behind the glass). */
const setBoards = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies
  .filter((body) => /^board \d+$/.test(body.id) && body.parts.some((boardPart) => boardPart.shape.kind === 'box'
    && boardPart.shape.size.every((side) => Math.abs(side - 0.07) < 0.01)))
  .map((body) => body.id);

export default defineQuiz({
  room: 'frieze',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two boards as two steps or both as one (the trap), and the row carried on or repeated (its first two boards
      // again, the fifth on both): counting two empty boards for two steps, and a pattern's leaving its other cells
      // empty, would pick out a right option that alone does both. Two options give the two boards two steps, and a
      // frieze is as often a band repeated as a row going on; the first view and the solve tell.
      options: [
        'Set the empty boards as the row\'s next two steps',
        'Set both empty boards as the row\'s next step',
        'Set the empty boards as the row\'s first two steps again',
        'Set both empty boards as the row\'s fifth step again',
      ],
      answer: 0,
      witness: 'The solve: each empty board set with the blocks the rule of the five glass boards puts there, the sixth one step on from the fifth and the seventh two, every other cell left empty, and the room opens (12 to 18 actions); the seventh set as the sixth, the trap, opens no version, nor do the two set as the first two boards again or both as the fifth, nor the solve with a spare block in a cell the rule leaves empty (measured). The goal is "Set the two empty boards as the frieze goes on."',
    },
    {
      id: 'tray-front-row',
      kind: 'perception',
      text: 'What colour are the blocks in the front row of the tray on the table, nearest you?',
      options: ['Red', 'Yellow', 'Blue', 'White'],
      answer: 0,
      witness: 'The first view, in every version: the tray of blocks on the table at the right, its rows red, yellow, blue and white from the front back, the red row nearest. No other question names a colour.',
      // The player faces the room's -z, so the tray's front row is its blocks of most z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const blocks = sim.desc.bodies.filter((body) => / block \d+$/.test(body.id));
          const front = Math.max(...blocks.map((block) => sim.position(block.id)[2]));
          const colours = new Set(blocks.filter((block) => sim.position(block.id)[2] > front - 0.03)
            .map((block) => colourOption({ color: String(block.parts[0].color ?? '') })));
          return colours.size === 1 ? [...colours][0] : -1;
        },
      },
    },
    {
      id: 'set-in-cell',
      kind: 'intervention',
      text: 'If you put a block from the tray\'s front row at the top left cell of the far right board, what happens?',
      options: [
        'It stays in that cell, at the board\'s top left',
        'It drops down to the bottom cell of that column',
        'It falls out of the board onto the floor',
        'It will not go in, and stays in your hand',
      ],
      answer: 0,
      witness: 'Take a red block from the tray\'s front row and set it in the far right board\'s top left cell (two actions), the move every solve begins with: it sits square in the cell, half in, held there though the board hangs upright on the wall, as the shown boards hold their blocks in their top cells with empty cells below.',
      check: {
        witness: ({ sim }) => [{ take: 'red block 1' }, { put: 'red block 1', at: seatAt({ sim, seat: 'board 7 socket 1-1' }) }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === 'red block 1' ? 3 : -1;
          if (sim.seated('board 7 socket 1-1') === 'red block 1') return 0;
          if (sim.seated('board 7 socket 3-1') === 'red block 1') return 1;
          return sim.position('red block 1')[1] < 0.3 ? 2 : -1;
        },
      },
    },
    {
      id: 'take-back',
      kind: 'hidden',
      text: 'Once a block is set in a cell of the far right board, can you take it out again?',
      options: [
        'Yes, into either empty board, but none already set',
        'Yes, into an empty cell of any board, those already set too',
        'Yes, but only back into its place in the tray',
        'No: once set, a block stays in that cell',
      ],
      answer: 0,
      witness: 'Set a red block in the far right board\'s top left cell, take it again and set it in the middle cell of the board beside it (four actions): it comes out into the hand and goes into the other empty board, as a play that changes its mind finds. The five boards already set are behind glass, plain in the first view, and have no place for a block: a put there is refused ("It goes only in its place").',
      check: {
        witness: ({ sim }) => [
          { take: 'red block 1' }, { put: 'red block 1', at: seatAt({ sim, seat: 'board 7 socket 1-1' }) },
          { take: 'red block 1' }, { put: 'red block 1', at: seatAt({ sim, seat: 'board 6 socket 2-2' }) },
        ],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0) || refused.includes(1)) return -1;
          if (refused.includes(2)) return 3;
          // Refused in the other board, it might go only back to the tray or only within its own: this move cannot say.
          if (refused.includes(3) || sim.seated('board 6 socket 2-2') !== 'red block 1') return -1;
          // It goes into the other empty board; whether the boards already set would take it too is whether they have
          // a place for a block, as the room is built.
          const boardsAlreadySet = setBoards({ sim });
          if (!boardsAlreadySet.length) return -1;
          return sim.desc.seats.some((seat) => seat.body !== null && boardsAlreadySet.includes(seat.body)) ? 1 : 0;
        },
      },
    },
    {
      id: 'set-down-loose',
      kind: 'hidden',
      text: 'Can a block from the tray be set down on the table beside the tray, or on the floor?',
      options: ['Yes, on either one', 'On the table, but not on the floor', 'On the floor, but not on the table', 'On neither of them'],
      answer: 3,
      witness: 'Take a block and set it on the table beside the tray, then on the floor (three actions; a fourth, taking it back off the table, only had it gone down there): both are refused, "It goes only in its place", since a block goes only into a cell of the two open boards or of the tray.',
      check: {
        // The second take is refused while the block is still in the hand, and takes it back off the table had it gone
        // down there, so the floor is tried either way.
        witness: ({ sim }) => [
          { take: 'red block 1' }, { put: 'red block 1', at: besideTray({ sim }) },
          { take: 'red block 1' }, { put: 'red block 1', at: onFloor({ sim }) },
        ],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          const onTable = !refused.includes(1), onTheFloor = !refused.includes(3);
          if (onTable && onTheFloor) return 0;
          if (onTable) return 1;
          if (onTheFloor) return 2;
          return sim.held() === 'red block 1' ? 3 : -1;
        },
      },
    },
    {
      id: 'which-blocks',
      kind: 'hidden',
      text: 'Which blocks will a cell of the far right board take?',
      // Two options take a block of any colour, one in any cell, one only in a cell the row fills (a board keyed by its
      // outline, not its colours): were the right one alone to refuse no colour, it would be picked, puzzle boards
      // taking any piece and checking the pattern once it is done.
      options: [
        'Any block from the tray, whatever its colour',
        'Only a block of the colour the row wants there',
        'Only a colour that board does not hold yet',
        'Any block, but only in a cell the row wants filled',
      ],
      answer: 0,
      witness: 'Set a blue block in the far right board\'s bottom right cell and another in its top left (four actions): both go in, though the rule puts blue in neither in any version and leaves the bottom right empty in all three (the top left too in v0; v1 wants yellow there, v2 red), so a cell takes any block, as every play that sets a block wrong or two of a colour on a board finds, and the room says nothing until both boards are right.',
      check: {
        witness: ({ sim }) => [
          { take: 'blue block 1' }, { put: 'blue block 1', at: seatAt({ sim, seat: 'board 7 socket 3-3' }) },
          { take: 'blue block 2' }, { put: 'blue block 2', at: seatAt({ sim, seat: 'board 7 socket 1-1' }) },
        ],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0) || refused.includes(2)) return -1;
          // The bottom right is a cell the rule leaves empty in every version, so a first blue refused there is a cell
          // that takes only its colour or only where the row wants a block, which this move cannot tell apart.
          if (refused.includes(1)) return -1;
          if (refused.includes(3)) return 2;
          return sim.seated('board 7 socket 3-3') === 'blue block 1' && sim.seated('board 7 socket 1-1') === 'blue block 2' ? 0 : -1;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change only the rule the five glass boards follow, and so which blocks the two empty '
    + 'boards want: the first view shows the rule, and only the solve tests it (12 to 18 actions), since the room draws '
    + 'no outline and says nothing of a block in a right or a wrong cell until both boards are right. The boards, the '
    + 'glass, the tray and its 24 blocks, and every cell\'s taking any block, are the same in all three, so every move '
    + 'of four actions or fewer (a block taken, set in a cell, taken out again, or refused on the table or the floor) '
    + 'does the same in every version.',
});
