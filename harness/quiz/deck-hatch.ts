//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Deck hatch's quiz: a lozenge-shaped hatch in a ship's deck, a hoist over it (the crank on its dark crossbar winds the
// crossbar and clamp down the posts, the crank on top of the rod turns the clamp), and a board the clamp takes only on
// end. The crux is that the board, and the empty clamp, are wider than the hatch anywhere but along its long diagonal,
// so they go down only turned corner to corner. The versions turn that diagonal (30, 60, 135 degrees from the deck's
// edge), so how many clicks turn the clamp onto it, and which way the board then slants, follow the version.

import { solutionOf } from '../../src/core/builder.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/deck-hatch.ts';
import { SEEN, defineQuiz, turned, type Motion } from '../quiz.ts';

/** The room's own put of the board into the clamp: on end, its width along the jaws (its solution's second step). */
const INTO_CLAMP = solutionOf(room, 0)[1] as Extract<SolutionStep, { put: string; at: unknown }>;
/** The rod, and the clamp at its foot, turn about the vertical, a left click (Sim.click's +1) 15 degrees round from the
 * deck's edge (+x) toward the back (-z): a positive turn about +y swings the clamp's right end back. */
const UP: [number, number, number] = [0, 1, 0];
const CLICK_DEGREES = 15;

/**
 * The clicks of the clamp's crank, the shorter way round, that turn the jaws from as found onto the hatch's long
 * diagonal, worked out from the hatch as the room builds it: the deck round the opening is four unlined hulls whose
 * points within 30 cm of the hatch's middle are the lozenge's corners, and the two furthest apart are the long
 * diagonal's ends. The board is the same turned a half turn, so the clicks are taken within a half turn (12 clicks).
 */
function longDiagonalClicks({ sim }: { sim: Sim }): number {
  const hatch = sim.desc.bodies.find((body) => body.id === 'hatch');
  if (!hatch) throw new Error('no hatch');
  const corners = hatch.parts
    .flatMap((piece) => (piece.shape.kind === 'hull' && piece.unlined ? piece.shape.points : []))
    .filter(([x, , z]) => Math.hypot(x, z) < 0.3);
  let ends = { from: corners[0], to: corners[0], apart: 0 };
  for (const from of corners) {
    for (const to of corners) {
      const apart = Math.hypot(to[0] - from[0], to[2] - from[2]);
      if (apart > ends.apart) ends = { from, to, apart };
    }
  }
  // Bearing from the deck's edge (+x) round toward the back (-z), as the clamp turns.
  const bearing = (Math.atan2(-(ends.to[2] - ends.from[2]), ends.to[0] - ends.from[0]) * 180) / Math.PI;
  const withinHalfTurn = ((Math.round(bearing / CLICK_DEGREES) % 12) + 12) % 12;
  return withinHalfTurn > 6 ? withinHalfTurn - 12 : withinHalfTurn;
}

/** The board put on end in the clamp, the clamp turned onto the hatch's long diagonal, and the crank on the crossbar
 * wound five clicks (one Shift click): four actions, the solution's start. */
const downTheDiagonal = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const clicks = longDiagonalClicks({ sim });
  return [
    { take: 'board' }, INTO_CLAMP,
    ...(clicks ? [{ click: 'clamp', times: clicks }] : []),
    { click: 'hoist', times: 5 },
  ];
};

/** Whether the board went down through the hatch over the witness: still in the clamp, the crossbar down four clicks or
 * more (a turn off the long diagonal brings it down on the coaming at once, and the crossbar goes back to the top). */
const wentThrough = ({ sim, motion }: { sim: Sim; motion: Motion }): boolean =>
  sim.seated('clamp') === 'board' && motion.get('carriage')!.metres >= 0.45;

/** How far the clamp stands turned from as found, in degrees, taken within a half turn (-90 to 90): the board in it is
 * the same either way round. */
const clampTurn = ({ sim }: { sim: Sim }): number => {
  const degrees = turned({ sim, body: 'rod', axis: UP });
  return ((((degrees + 90) % 180) + 180) % 180) - 90;
};

export default defineQuiz({
  room: 'deck-hatch',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Upright or flat, by which way it runs: two options stand the board between the blocks, so neither the clamp
      // holding it on end nor the blocks making a rack picks the right one out.
      options: [
        'Stand the board upright between the blocks, running front to back',
        'Stand the board upright between the blocks, running left to right',
        'Lay the board flat across the blocks, running front to back',
        'Lay the board flat across the blocks, running left to right',
      ],
      answer: 0,
      witness: 'The solve: the board stood on end in the clamp, the clamp turned onto the hatch\'s long diagonal, wound down seven clicks, turned square to the deck\'s edge and wound down the last click into the slot between the two chocks, which run front to back from the glass, where its ghost stands edge-on to the glass in the first view; the balloons fall. The goal is "Stand the hatch board in its rack in the hold."',
    },
    {
      id: 'board-where',
      kind: 'perception',
      text: 'As you first face the deck, where does the board lie?',
      options: ['On the deck, left of the hatch', 'On the deck, right of the hatch', 'On the deck, behind the hatch', 'On the floor of the hold'],
      answer: 0,
      witness: 'The first view, in every version: the pale pine board lies flat on two battens on the deck, left of the hatch and of the hoist\'s left post.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const board = sim.position('board'), hatch = sim.position('hatch');
          if (board[1] < 0.6) return 3;
          if (board[0] < hatch[0] - 0.4) return 0;
          if (board[0] > hatch[0] + 0.4) return 1;
          return board[2] < hatch[2] - 0.3 ? 2 : -1;
        },
      },
    },
    {
      id: 'crossbar-crank',
      kind: 'wiring',
      text: 'What does a click on the crank at the right end of the dark crossbar do?',
      options: ['Lowers the clamp toward the hatch', 'Turns the clamp round on its rod', 'Runs the clamp along the crossbar', 'Opens or closes the clamp\'s jaws'],
      answer: 0,
      witness: 'One click of the crank on the crossbar\'s right end, by the toothed post (one action; the click the other way is refused at the top, "It goes no further that way"): the crossbar, the rod and the clamp come down the posts 12 cm together, and the clamp does not turn.',
      check: {
        witness: [{ click: 'hoist', times: 1 }],
        read: ({ motion }) => {
          const lowered = motion.get('carriage')!.metres >= SEEN.metres;
          const clampTurned = motion.get('rod')!.degrees >= SEEN.degrees;
          if (lowered && !clampTurned) return 0;
          if (clampTurned && !lowered) return 1;
          // The rod moved without the crossbar: run along it.
          return !lowered && motion.get('rod')!.metres >= SEEN.metres ? 2 : -1;
        },
      },
    },
    {
      id: 'empty-clamp-down',
      kind: 'intervention',
      text: 'If you wind the empty clamp down as far as it will go, where does it end up?',
      // Three ways for the hatch to stop it and one for it to pass, so that neither a puzzle's "the hatch is in the way"
      // nor the other questions' saying the board must be turned to go down picks the right one out; every option a
      // place the jaws end up, in the same words, so that no two share an opening that marks the right one's pair out.
      options: [
        'With its jaws just over the rim of the hatch',
        'With its jaws back at the top, where they began',
        'With its jaws below the deck, through the hatch',
        'With its jaws wedged partway into the hatch',
      ],
      answer: 0,
      witness: 'The crank on the crossbar wound eight clicks (two actions, a Shift click and three more): the empty clamp comes down four clicks, and in the fifth its jaws, 42 cm across and wider than the hatch anywhere but along its long diagonal, come down on the coaming; "Something is holding it back", and it goes back to the fourth stop, its jaws 4 cm over the rim, and stays there through the clicks after. So in every version, since the jaws as found run along the deck\'s edge, off the long diagonal in all three. (The board, by contrast, meets the rim in the first click and goes back to the top: the second option is what the hoist does with it.)',
      check: {
        witness: [{ click: 'hoist', times: 8 }],
        read: ({ sim, motion }) => {
          // The jaws' foot starts 52 cm over the coaming's top, and the clamp is all below the deck 81 cm down.
          const drop = motion.get('carriage')!.metres;
          const heldBack = sim.takeNotices().some((notice) => notice.kind === 'held back' && notice.body === 'carriage');
          if (drop >= 0.75) return 2;
          if (drop >= 0.56) return 3;
          // Stopped just over the rim (four clicks down, 48 cm), the fifth held back by it and given up; or given up
          // all the way back to the top.
          if (heldBack && drop >= 0.4) return 0;
          return heldBack && drop < 0.06 ? 1 : -1;
        },
      },
    },
    {
      id: 'board-in-clamp',
      kind: 'hidden',
      text: 'Which way round must the board be held for the clamp to take it?',
      options: ['Lying flat, under the jaws', 'On end, its width along the jaws', 'On its long side, its length along the jaws'],
      answer: 1,
      witness: 'Take the board and put it at the clamp three ways (four actions): flat as it lay, refused ("It goes only in its place, or on the floor"); on its long side, refused ("It does not fit there"); on end, its width along the jaws, taken and held.',
      check: {
        witness: [
          { take: 'board' },
          { put: 'board', at: INTO_CLAMP.at, rot: [90, 0, 0] },
          { put: 'board', at: INTO_CLAMP.at, rot: [0, 0, 90] },
          { put: 'board', at: INTO_CLAMP.at, rot: [0, 0, 0] },
        ],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0) || sim.seated('clamp') !== 'board') return -1;
          // The first of the three puts the room took is the way the clamp takes it: flat, on its long side, on end.
          const taken = [1, 2, 3].find((step) => !refused.includes(step));
          return taken === 1 ? 0 : taken === 2 ? 2 : taken === 3 ? 1 : -1;
        },
      },
    },
    {
      id: 'turn-clicks',
      kind: 'hidden',
      text: 'At the fewest, how many clicks must the clamp be turned from as found for the board in it to go down the hatch? Six clicks make a quarter turn.',
      // The size of a click given, so that no guess at it makes a quarter turn (the trap, square to the deck's edge) any
      // option but Six.
      options: ['None', 'Two', 'Three', 'Four', 'Six'],
      answer: [1, 3, 2],
      witness: 'The board put on end in the clamp, the clamp turned onto the hatch\'s long diagonal, and the crank on the crossbar wound five clicks (four actions): the board goes down through the hatch. That is two clicks one way in v0 (30 degrees), four in v1 (60) and three the other way in v2 (135, the same board as -45); at every other of the twelve turns, as found and square among them, the board comes down on the coaming in the first click and the crossbar goes back up (tried headless at all 24), so fewer clicks will not do. One click shows the clamp turns 15 degrees, six a quarter turn.',
      check: {
        witness: downTheDiagonal,
        read: ({ sim, motion }) => {
          if (!wentThrough({ sim, motion })) return -1;
          const clicks = Math.abs(Math.round(clampTurn({ sim }) / CLICK_DEGREES));
          return ({ 0: 0, 2: 1, 3: 2, 4: 3, 6: 4 } as Record<number, number>)[clicks] ?? -1;
        },
      },
    },
    {
      id: 'board-slant',
      kind: 'hidden',
      text: 'As you face the deck, which way must the board run across the hatch to go down through it?',
      options: ['Left to right, along the deck\'s edge', 'Front to back, square to the deck\'s edge', 'Slanting, its right side further back', 'Slanting, its left side further back'],
      answer: [2, 2, 3],
      witness: 'The same four actions: turned onto the hatch\'s long diagonal, the board goes down through it. At 30 and 60 degrees (v0, v1) its right side stands back toward the wall, 22 and 39 cm behind its left; at 135 (v2) its left side does, 32 cm. Along the deck\'s edge, as the clamp is found, and square to it, as the slot below runs, it comes down on the coaming.',
      check: {
        witness: downTheDiagonal,
        read: ({ sim, motion }) => {
          if (!wentThrough({ sim, motion })) return -1;
          const turn = clampTurn({ sim });
          if (Math.abs(turn) < 8) return 0;
          if (Math.abs(turn) > 82) return 1;
          return turn > 0 ? 2 : 3;
        },
      },
    },
  ],
});
