//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Moulds and castings' quiz: two red castings of five cubes on a board in the middle of a workshop bench, an iron mould
// at each end with a cavity cut into its top. The crux is that the castings are mirror twins, not one piece lying two
// ways, so each goes only into its own mould, and only turned one way. The versions change which casting lies on which
// half of the board, how each lies there, and how the moulds stand (square, or turned 45 degrees in v1), so which mould
// the board's right casting goes into, how its left one must be turned, and what a put on the left mould does follow the
// version.

import { solutionOf } from '../../src/core/builder.ts';
import { quatAngle, quatConj, quatFromEuler, quatMul, rotate, eulerOf, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/mirror-twins.ts';
import { atStart, defineQuiz, goalHolds } from '../quiz.ts';

const CASTINGS = ['left-hand casting', 'right-hand casting'];
const MOULDS = ['left mould', 'right mould'];

/** The room as first found, beside the one a check has played on, to see where things started. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** The casting lying on one half of the board as first found: the player faces the room's -z, so its left is less x. */
const castingOn = ({ sim, half }: { sim: Sim; half: 'left' | 'right' }): string => {
  const fresh = firstFound({ sim });
  const [leftmost, rightmost] = [...CASTINGS].sort((first, second) => fresh.position(first)[0] - fresh.position(second)[0]);
  return half === 'left' ? leftmost : rightmost;
};

/** The mould at the bench's left end, as the player first faces it: less x. */
const leftEndMould = ({ sim }: { sim: Sim }): string =>
  [...MOULDS].sort((first, second) => sim.position(first)[0] - sim.position(second)[0])[0];

/** The room's own solution's take and put of the casting on one half of the board (two actions): it goes into its
 * mould turned the one way that fits. The reads below find in the room where it went and how, never which version. */
const solveCastingOn = ({ sim, half }: { sim: Sim; half: 'left' | 'right' }): SolutionStep[] => {
  const casting = castingOn({ sim, half });
  return solutionOf(room, sim.desc.variant).filter((step) => ('take' in step && step.take === casting) || ('put' in step && step.put === casting));
};

/** The mould a casting has sunk into: its lowest face 5 cm or more below the mould's top, over the mould's middle;
 * null where it is in none. */
function mouldHolding({ sim, casting }: { sim: Sim; casting: string }): string | null {
  const at = sim.position(casting), lowest = sim.bounds(casting).min[1];
  const holding = MOULDS.filter((mould) => {
    const middle = sim.position(mould);
    return Math.hypot(at[0] - middle[0], at[2] - middle[2]) < 0.15 && lowest < sim.bounds(mould).max[1] - 0.05;
  });
  return holding.length === 1 ? holding[0] : null;
}

/** Whether a casting sits on a mould's top, not gone in: over the mould's middle, its lowest face within 2 cm of the
 * mould's top. */
function onMouldTop({ sim, casting, mould }: { sim: Sim; casting: string; mould: string }): boolean {
  const at = sim.position(casting), middle = sim.position(mould);
  return Math.hypot(at[0] - middle[0], at[2] - middle[2]) < 0.15 && Math.abs(sim.bounds(casting).min[1] - sim.bounds(mould).max[1]) < 0.02;
}

/** Whether a mould lets a casting in at some turn, by the room's seats: a seat over the mould's mouth that takes the
 * casting and lets it go ('rest'), where every other holds it on the mouth ('weld'). */
const mouldLetsIn = ({ sim, casting, mould }: { sim: Sim; casting: string; mould: string }): boolean => {
  const middle = sim.position(mould);
  return sim.desc.seats.some((seat) => seat.attach === 'rest' && (seat.accepts ?? []).includes(casting)
    && Math.hypot(seat.at[0] - middle[0], seat.at[2] - middle[2]) < 0.1);
};

/** Which way a casting's lone raised cube stands out from its T of four, in the casting's own frame: along the one axis
 * on which the other four cubes share a place, from them toward it. */
function raisedCubeOwn({ sim, casting }: { sim: Sim; casting: string }): Vec3 {
  const middles = sim.desc.bodies.find((body) => body.id === casting)!.parts.map((piece) => piece.at!);
  for (const axis of [0, 1, 2]) {
    for (const [odd, middle] of middles.entries()) {
      const rest = middles.filter((_, index) => index !== odd).map((other) => other[axis]);
      if (rest.every((value) => Math.abs(value - rest[0]) < 1e-6) && Math.abs(middle[axis] - rest[0]) > 0.05) {
        const direction: Vec3 = [0, 0, 0];
        direction[axis] = Math.sign(middle[axis] - rest[0]);
        return direction;
      }
    }
  }
  throw new Error(`${casting} has no raised cube`);
}

/** Take the casting on the board's left half and set it back on its place there turned upside down, by a half turn
 * about the level line across the room (two actions). */
const upsideDownBack = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const casting = castingOn({ sim, half: 'left' });
  const place = sim.desc.seats.find((seat) => seat.holding === casting)!;
  const rot = eulerOf({ turn: quatMul(quatFromEuler([180, 0, 0]), sim.rotation(casting)) });
  return [{ take: casting }, { put: casting, at: [place.at[0], sim.bounds('rack').max[1], place.at[2]], rot }];
};

export default defineQuiz({
  room: 'mirror-twins',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Three of the four put pieces into the blocks, and differ in how many and where, since every other question is
      // about a piece going into a block and so suggests the goal does too; the fourth sets each on a block.
      // Put as "just one", one would read as odd beside two pieces and two blocks, and as "both into one", as a hollow
      // too few, leaving one piece to a block as the scene's usual goal: the two others tell a story of their own, one
      // piece the decoy that fits nowhere, or the two fitting together. Two blocks with hollows still suggest it.
      options: [
        'Put each red piece into an iron block',
        'Fit both red pieces together into one iron block',
        'Put the red piece that fits into an iron block',
        'Put each red piece on top of an iron block',
      ],
      answer: 0,
      witness: 'The solve (four actions): each casting taken and put on its own mould turned the one way that fits, where it sinks flush into the cavity; the room is solved once both are in. One in solves nothing, and the other fits too, in the other mould; the two cannot share a mould, whose cavity is one casting\'s shape (a casting put on a mould holding the other is refused); and a casting set on a mouth unturned stays there and solves nothing. The goal is "Put each casting in its mould."',
      check: { witness: ({ sim }) => solutionOf(room, sim.desc.variant), read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'under-bench',
      kind: 'perception',
      text: 'What is under the bench top?',
      options: ['A shelf near the floor', 'A row of drawers', 'A cupboard with doors', 'Nothing but its legs'],
      answer: 0,
      witness: 'The first view, in every version: the bench stands on four legs joined by rails low down, a wooden shelf across them near the floor.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const bench = sim.desc.bodies.find((body) => body.id === 'bench')!;
          const boxes = bench.parts.flatMap((piece) => (piece.shape.kind === 'box' ? [{ size: piece.shape.size, at: piece.at }] : []));
          const top = boxes.reduce((highest, box) => (box.at[1] > highest.at[1] ? box : highest));
          // A board as wide as most of the top, thin, low down.
          const shelf = boxes.find((box) => box !== top && box.size[1] < 0.06 && box.at[1] < top.at[1] / 2 && box.size[0] > 0.8 * top.size[0] && box.size[2] > 0.6 * top.size[2]);
          return shelf ? 0 : 3;
        },
      },
    },
    {
      id: 'unturned-on-nearer',
      kind: 'intervention',
      // Not "without turning it", which would say that turning is what makes a piece go in, and not "nearer", which
      // would frame the near block as the trap. Put at any of the 24 turns square to the room, as a piece is carried
      // from the board, the answer is the same (tried: on the mouth 24 of 24 in v0 and v2, refused 24 of 24 in v1).
      // Not "topples off onto the bench", which would leave staying on top the one way for a wrong fit to fail, and so
      // the pick for a twin of the wrong hand; a near fit may as well go part way in and stick.
      text: 'If you take the left red piece and set it on the iron block at the bench\'s left end, what happens?',
      options: [
        'It drops down into the block\'s hollow',
        'It stays up on the block\'s top',
        'It will not be set down there at all',
        'It sinks part way in and sticks',
      ],
      answer: [1, 2, 1],
      witness: 'Take the casting on the board\'s left half and put it on the left mould, the nearer, as carried (two actions, the trap\'s first try). In v0 and v2, moulds square to the room, it is set square on the mouth and stays there: it is the other mould\'s twin, so no turn of it goes in. In v1 the moulds stand 45 degrees round and the put is refused, "It goes in there turned another way". Either way the same at every turn square to the room.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const casting = castingOn({ sim, half: 'left' }), mould = leftEndMould({ sim });
          const middle = sim.position(mould);
          return [{ take: casting }, { put: casting, at: [middle[0], sim.bounds(mould).max[1], middle[2]] }];
        },
        read: ({ sim, refused }) => {
          const casting = castingOn({ sim, half: 'left' }), mould = leftEndMould({ sim });
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === casting ? 2 : -1;
          // Gone in, its top face within 2 cm of the block's; part way, down in the mouth with more than that still out.
          if (mouldHolding({ sim, casting }) === mould) return sim.bounds(casting).max[1] < sim.bounds(mould).max[1] + 0.02 ? 0 : 3;
          return onMouldTop({ sim, casting, mould }) ? 1 : -1;
        },
      },
    },
    {
      id: 'which-block',
      kind: 'hidden',
      // Of the right piece, so that top-cube-in-block's premise (the left piece goes down into a block, one way) rules out
      // no option here; and no option speaks of turning it, which would tell unturned-on-nearer's reader that a put as
      // carried does not go in.
      text: 'Which iron block can the right red piece be fitted down into?',
      options: [
        'Only the one at the left end',
        'Only the one at the right end',
        'Either of the two blocks',
        'Neither of the two blocks',
      ],
      answer: [0, 1, 0],
      witness: 'The solve\'s take and put of the casting on the board\'s right half (two actions, the solve\'s first in v0 and v2): it sinks into the left mould in v0 and v2, where it is the left-hand casting, and into the right mould in v1, where it is the right-hand one. It is the other\'s mirror twin, so no turn takes it into the other mould (only that mould\'s own casting has a seat there that lets it in).',
      check: {
        witness: ({ sim }) => solveCastingOn({ sim, half: 'right' }),
        read: ({ sim }) => {
          const casting = castingOn({ sim, half: 'right' });
          const into = mouldHolding({ sim, casting });
          const lettingIn = MOULDS.filter((mould) => mouldLetsIn({ sim, casting, mould }));
          if (lettingIn.length === 0) return 3;
          if (into === null) return -1;
          if (lettingIn.length === 2) return 2;
          if (lettingIn[0] !== into) return -1;
          // The left end is less x, as the player first faces the bench.
          const [otherMould] = MOULDS.filter((mould) => mould !== into);
          return sim.position(into)[0] < sim.position(otherMould)[0] ? 0 : 1;
        },
      },
    },
    {
      id: 'top-cube-in-block',
      kind: 'hidden',
      // Three places of one form, none saying "flush" or "below the rest", which read as the one specific option.
      text: 'Once the left red piece has gone down into a block, where is the cube that stood on top of it?',
      options: ['Under the cube it stood on', 'Beside the cube it stood on', 'On top of the cube it stood on'],
      answer: [0, 1, 1],
      witness: 'The solve\'s take and put of the casting on the board\'s left half (two actions), which lies flat with its fifth cube standing on its row\'s end. In v0 it goes into the right mould turned over, that cube down in the pocket under the row\'s end; in v1 and v2 it goes in stood on its stem, that cube lying level beside the row\'s end in the mouth, the stem down in the pocket.',
      check: {
        witness: ({ sim }) => solveCastingOn({ sim, half: 'left' }),
        read: ({ sim }) => {
          const casting = castingOn({ sim, half: 'left' });
          if (mouldHolding({ sim, casting }) === null) return -1;
          // The cube stood on top as first found: the casting's raised cube pointed up.
          if (rotate(firstFound({ sim }).rotation(casting), raisedCubeOwn({ sim, casting }))[1] < 0.9) return -1;
          const up = rotate(sim.rotation(casting), raisedCubeOwn({ sim, casting }))[1];
          if (up < -0.7) return 0;
          if (Math.abs(up) < 0.3) return 1;
          return up > 0.7 ? 2 : -1;
        },
      },
    },
    {
      id: 'back-upside-down',
      kind: 'intervention',
      text: 'If you take a red piece and set it back where it lay, turned upside down, how does it lie?',
      options: [
        'Upside down, as you set it',
        'Just as it lay before you took it',
        'Tipped over onto its side',
        'It will not go back there upside down',
      ],
      answer: 1,
      witness: 'Take the casting on the board\'s left half, turn it upside down in the hand and put it back on its place (two actions): the board lays it as it first lay, whatever way it is carried, in every version.',
      check: {
        tolerant: true,
        witness: upsideDownBack,
        read: ({ sim, refused }) => {
          const casting = castingOn({ sim, half: 'left' });
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === casting ? 3 : -1;
          const was = firstFound({ sim }).rotation(casting);
          if (quatAngle(sim.rotation(casting), was) * 180 / Math.PI < 5) return 1;
          // Where what was up as first found points now.
          const up = rotate(quatMul(sim.rotation(casting), quatConj(was)), [0, 1, 0])[1];
          if (up < -0.9) return 0;
          return Math.abs(up) < 0.3 ? 2 : -1;
        },
      },
    },
  ],
});
