//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ship's cabin's quiz: a ship's cabin on a slipway in a level shed, heeled over, everything in it square to it, so
// the shelf board on its bracket looks level and is not, and a ball set on it rolls off. The crux is true level, set by
// gravity (the lamp, the water, the ball), against the cabin's frame: the board is level only on the wedge matching the
// heel, thick end low. The versions heel it 12 degrees down to the left, 16 to the right, 8 to the left, so which way
// the ball rolls follows the version; which wedge matches shows only after a try of eight actions, and is not asked.

import { solutionOf } from '../../src/core/builder.ts';
import { add, quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/ships-cabin.ts';
import { atStart, defineQuiz, play } from '../quiz.ts';

// The room's solution first walks the robot up out of the hatch it starts in, to stand before the locker under the
// shelf with the board's top in sight: the same walk in every version.
const [BEFORE_THE_LOCKER] = solutionOf(room, 0) as [SolutionStep];

/** A point given in the cabin's own frame (x to the right as first faced, y up from its floor's top, z toward the
 * player, its origin the floor's middle), where it stands in the room. */
const fromCabin = ({ sim, point }: { sim: Sim; point: Vec3 }): Vec3 => add(sim.position('cabin'), rotate(sim.rotation('cabin'), point));
/** A point in the room, in the cabin's own frame. */
const inCabin = ({ sim, at }: { sim: Sim; at: Vec3 }): Vec3 => rotate(quatConj(sim.rotation('cabin')), sub(at, sim.position('cabin')));

/** The middle of the floor, in the cabin's frame: clear of the hatch aft and the furniture round the walls. */
const FLOOR_MIDDLE: Vec3 = [0, 0, -0.2];
/** How far a ball set down must go to have rolled away (metres): on the floor it rolls a metre or more, to the bunk's
 * end or a wall, on the table half a metre, to its rim; and how near where it was set it must be to have stayed. */
const ROLLED = 0.3, STAYED = 0.05;
/** The middle of the table's top, across it and just behind the basin, in the cabin's frame. */
const TABLE_MIDDLE: Vec3 = [-1.075, 0.74, -0.6];
/** Where the robot stands before the rack on the right-hand wall, in the cabin's frame. */
const BEFORE_THE_RACK: Vec3 = [0.7, 0, -0.9];
/** The shelf board's half length, half width and half thickness (metres), in its own frame: x along it, left to right
 * as first faced, z out from the wall. */
const BOARD_HALF = { length: 0.3, width: 0.12, thickness: 0.0125 };

const BOARD_OPTIONS = [
  'It stays where it is set',
  'It rolls off the board\'s left end',
  'It rolls off the board\'s right end',
  'It rolls off the board\'s front edge, toward you',
];

/**
 * Which of BOARD_OPTIONS the ball does, set on the shelf board as first found: the same move as the question's
 * witness, on a fresh room watched step by step for 8 s, since by the time a witness has come to rest the ball lies on
 * the floor, which does not say which edge of the board it left by. Seen in the board's own frame, the edge it first
 * passes.
 */
function offTheBoard({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [BEFORE_THE_LOCKER, { take: 'ball' }] });
  // Set on the board's top at its middle, as a solution's put on a body is (replay.ts).
  const middle = sim.position('shelf');
  const at = sim.surfaceBelow(middle[0], middle[2], sim.bounds('shelf').max[1] + 0.05);
  if (!at || !sim.place(at).ok) return -1;
  const setAt = sim.time;
  while (sim.time - setAt < 8) {
    sim.step();
    const local = rotate(quatConj(sim.rotation('shelf')), sub(sim.position('ball'), sim.position('shelf')));
    const pastEnd = Math.abs(local[0]) - BOARD_HALF.length, pastEdge = Math.abs(local[2]) - BOARD_HALF.width;
    if (pastEnd > 0 || pastEdge > 0 || local[1] < BOARD_HALF.thickness) {
      if (pastEnd >= pastEdge) return local[0] < 0 ? 1 : 2;
      // Over its front edge, toward the player; behind it is the wall.
      return local[2] > 0 ? 3 : -1;
    }
  }
  return 0;
}

export default defineQuiz({
  room: 'ships-cabin',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Three of the four places are where another question sets the ball down (the board, the floor's middle, the
      // table's middle), so the trap question's setting it on the board does not single the board out. Not "under the
      // hanging lamp": the lamp hangs over the table's middle, and the place under it was nearly the table's middle.
      options: [
        'Make the ball rest on the shelf board',
        'Make the ball rest in the glass basin',
        'Make the ball rest in the middle of the floor',
        'Make the ball rest in the middle of the table',
      ],
      answer: 0,
      witness: 'The solve: the board off its bracket, the wedge that matches the heel laid on the bracket thick end low, the board on its slope and the ball on the board, where it stays; the room is solved. The goal is "Make the ball rest on the shelf board."',
    },
    {
      id: 'porthole-shape',
      kind: 'perception',
      text: 'What shape is the porthole?',
      options: ['Round', 'Six-sided', 'Eight-sided', 'Square'],
      answer: 2,
      witness: 'The first view, in every version: an eight-sided porthole in the left-hand wall, a brass rim of eight bars round it.',
      check: {
        witness: [],
        // The porthole's brass rim: one bar a side, each a box 16 mm thick, on the cabin.
        read: ({ sim }) => {
          const cabin = sim.desc.bodies.find((body) => body.id === 'cabin')!;
          const bars = cabin.parts.filter((part) => part.color === '#c9a43a' && part.shape.kind === 'box' && Math.abs(part.shape.size[0] - 0.016) < 1e-6).length;
          if (bars === 8) return 2;
          if (bars === 6) return 1;
          return bars === 4 ? 3 : -1;
        },
      },
    },
    {
      id: 'ball-on-shelf',
      kind: 'intervention',
      text: 'If you set the ball on the shelf board on the far wall, what does it do?',
      options: BOARD_OPTIONS,
      answer: [1, 2, 1],
      witness: 'Take the ball from the table and set it on the board (two actions): the board lies square to the heeled cabin, so the ball rolls off its low end within two seconds, the left end in v0 and v2 (down to the left), the right in v1, and drops to the floor.',
      check: {
        witness: [BEFORE_THE_LOCKER, { take: 'ball' }, { put: 'ball', on: 'shelf' }],
        read: ({ sim }) => {
          // The witness played through to rest: the ball has left the board.
          const offBoard = inCabin({ sim, at: sim.position('ball') })[1] < 0.6;
          return offBoard ? offTheBoard({ desc: sim.desc }) : 0;
        },
      },
    },
    {
      id: 'ball-on-floor',
      kind: 'intervention',
      text: 'If you set the ball down in the middle of the floor, what does it do?',
      // Left and right as the first view shows them, with no part named: "left, toward the porthole" and "right, toward
      // the tall rack" would tell which wall each is by, and the walk to the rack where the player starts.
      options: [
        'It stays where it is set',
        'It rolls away to the left',
        'It rolls away to the right',
        'It rolls away toward the far wall',
      ],
      answer: [1, 2, 1],
      witness: 'Take the ball and set it on the floor in the middle (two actions): it rolls down the heeled floor to the low side, a metre or more, left (toward the porthole) in v0 and v2, to the bunk\'s end, right (toward the rack) in v1, to the wall. A ball that rolls off the shelf board ends on the same side.',
      check: {
        witness: ({ sim }) => [BEFORE_THE_LOCKER, { take: 'ball' }, { put: 'ball', at: fromCabin({ sim, point: FLOOR_MIDDLE }) }],
        read: ({ sim }) => {
          // In the cabin's frame: the porthole's wall on the left (-x), the rack's on the right (+x), the shelf's far (-z).
          const [across, , along] = sub(inCabin({ sim, at: sim.position('ball') }), FLOOR_MIDDLE);
          if (Math.hypot(across, along) < STAYED) return 0;
          if (Math.abs(across) > ROLLED && Math.abs(across) > Math.abs(along)) return across < 0 ? 1 : 2;
          return along < -ROLLED && -along > Math.abs(across) ? 3 : -1;
        },
      },
    },
    {
      id: 'floor-when-walked',
      kind: 'hidden',
      text: 'If you walk over to the tall rack, what does the floor do?',
      options: [
        'It stays still, just as it was',
        'It tips down on the side you stand on',
        'It tips up on the side you stand on',
        'It rocks to and fro, then settles',
      ],
      answer: 0,
      witness: 'Walk from the hatch over to the rack on the right-hand wall and take a wedge from it (one action): the cabin is built fixed on its slipway, so neither the robot\'s 60 kg nor the wedge it carries moves it; it heels as it did.',
      check: {
        witness: ({ sim }) => {
          const rack = fromCabin({ sim, point: BEFORE_THE_RACK });
          return [{ walk: [rack[0], rack[2]] }, { take: 'wedge 1' }];
        },
        // A fixed body neither tips nor rocks; and it has not moved over the walk (a margin for the few hundredths of a
        // degree a fixed body's rotation reads off by).
        read: ({ sim, motion }) => {
          const fixed = sim.desc.bodies.find((body) => body.id === 'cabin')!.fixed;
          const cabin = motion.get('cabin')!;
          return fixed && cabin.degrees < 0.5 && cabin.metres < 0.005 ? 0 : -1;
        },
      },
    },
    {
      id: 'ball-on-table',
      kind: 'intervention',
      text: 'If you set the ball down in the middle of the table, what does it do?',
      options: [
        'It stays where it is set',
        'It rolls left, to the table\'s rim',
        'It rolls right, to the table\'s rim',
        'It rolls off the table onto the floor',
      ],
      answer: [1, 2, 1],
      witness: 'Take the ball and set it on the table\'s middle (two actions): the table is square to the heeled cabin, so the ball rolls back to the rim (fiddle) on its low side and stops there, where it lay at the start: the left rim in v0 and v2, the right in v1.',
      check: {
        witness: ({ sim }) => [{ take: 'ball' }, { put: 'ball', at: fromCabin({ sim, point: TABLE_MIDDLE }) }],
        read: ({ sim }) => {
          const [across, height, along] = sub(inCabin({ sim, at: sim.position('ball') }), TABLE_MIDDLE);
          // Off the table: well below its top.
          if (height < -0.2) return 3;
          if (Math.hypot(across, along) < STAYED) return 0;
          if (Math.abs(across) > ROLLED && Math.abs(across) > Math.abs(along)) return across < 0 ? 1 : 2;
          return -1;
        },
      },
    },
  ],
});
