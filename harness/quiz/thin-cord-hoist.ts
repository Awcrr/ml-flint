//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Thin cord hoist's quiz: a 25 kg crate under a beam, and a winch on its right whose thin cord runs over two wheels under
// the beam, down through a loose red block lying on the crate's lid, and ends in a yellow hook on a stool. The crux is
// that the cord parts lifting the crate on one strand and holds it doubled: the block on the crate's handle, the hook in
// a ring under the beam, the crate hanging midway between the ring and where the cord comes down. The versions move the
// crate's outline (over the crate, to its left, to its right), so where the middle ring hangs the block, and which ring
// hangs it under the outline, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SeatDef, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, tryPlay, visiblyMoved, type Motion } from '../quiz.ts';

/** The three rings under the beam, left to right as the player first faces the room (less x is further left). */
const ringsOf = ({ desc }: { desc: RoomDesc }): SeatDef[] =>
  desc.seats.filter((seat) => seat.body === 'beam').sort((first, second) => first.at[0] - second.at[0]);

/** The yellow hook taken from its stool and hung in the middle ring, turned as the ring takes it, then the winch wound
 * ten clicks (two Shift-clicks): four actions. */
const hookInMiddleRing = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const ring = ringsOf({ desc: sim.desc })[1];
  return [{ take: 'snap hook' }, { put: 'snap hook', at: ring.at, rot: ring.rot }, { click: 'winch', times: 10 }];
};

/** Which of "below the outline's centre", "left of it", "right of it" the red block hangs, the hook in a ring and the
 * block lifted well clear of the lid; -1 otherwise. Rigged on the middle ring the block hangs over the crate's middle,
 * and the outline lies there or 0.22 m to a side, so the bins split at 0.1 m. */
const blockSide = ({ sim, motion }: { sim: Sim; motion: Motion }): number => {
  const hung = ringsOf({ desc: sim.desc }).some((ring) => sim.seated(ring.id) === 'snap hook');
  if (!hung || motion.get('block')!.metres < 0.3) return -1;
  const offset = sim.position('block')[0] - sim.desc.outlines[0].at[0];
  if (Math.abs(offset) < 0.1) return 0;
  return offset < 0 ? 1 : 2;
};

/** The red block taken and put on the crate's handle, stood up as the handle takes it. */
const blockOnHandle = ({ desc }: { desc: RoomDesc }): SolutionStep => {
  const handle = desc.seats.find((seat) => seat.name === 'bail')!;
  return { put: 'block', at: [handle.at[0], handle.at[1] + 0.05, handle.at[2]], rot: handle.rot };
};

const distance = (first: number[], second: number[]): number =>
  Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);

export default defineQuiz({
  room: 'thin-cord-hoist',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Three by the loft, so that naming it picks none out, and two at its floor, hung there or landed on it, so that a
      // loft hoist's usual end picks out neither; all with the cord whole.
      options: [
        'Hoist the crate to hang level with the loft\'s floor, the cord whole',
        'Hoist the crate to rest on the loft\'s floor, the cord whole',
        'Hoist the crate to hang level with the loft\'s top rail, the cord whole',
        'Hoist the crate to hang just clear of the floor, the cord whole',
      ],
      answer: 0,
      witness: 'The solve: the block on the crate\'s handle, the hook in the version\'s ring and 26 to 28 clicks bring the crate into its outline, which hangs in front of the loft\'s edge, its floor level with the loft\'s, and the room is solved with the crate hanging on the cord there, 0.2 m short of the loft\'s edge, not resting on the loft. The goal is "Hoist the crate into its outline level with the loft without breaking the cord."',
    },
    {
      id: 'winch-side',
      kind: 'perception',
      text: 'Where does the winch stand, as you first face the room?',
      options: ['To the right of the crate', 'To the left of the crate', 'Behind the crate, by the back wall', 'Up on the loft'],
      answer: 0,
      witness: 'The first view, in every version: the winch\'s green handwheel on its iron stand on the floor at the right, past the stool, the crate in the middle.',
      // The player faces the room's -z, so right is more x; the loft's floor is 2.2 m up and its edge 2.05 m back.
      check: {
        witness: [],
        read: ({ sim }) => {
          const winch = sim.position('winch stand'), crate = sim.position('crate');
          if (winch[1] > 2) return 3;
          if (winch[2] < crate[2] - 0.6) return 2;
          return winch[0] > crate[0] + 0.5 ? 0 : winch[0] < crate[0] - 0.5 ? 1 : -1;
        },
      },
    },
    {
      id: 'ten-clicks',
      kind: 'wiring',
      text: 'If you wind the winch ten clicks as first found, what has its cord done?',
      // Stages of one winding, in order: which one ten clicks reach turns on how much slack the cord has, which no words
      // give. Asked at twenty clicks, the right stage would be the one a free end reaches through a pulley block, the
      // hook drawn to the block, which the other questions' rigging tells.
      options: [
        'Moved neither the yellow hook nor the red block',
        'Dragged the yellow hook down onto the floor',
        'Dragged the yellow hook across to the red block',
        'Lifted the red block and yellow hook toward the beam',
      ],
      answer: 0,
      witness: 'Wind the winch ten clicks (two Shift-clicks, two actions): the first sixteen clicks only take in the cord\'s slack, and both frames show the winch and the wheels under the beam turning and nothing else, the yellow hook still on its stool and the red block on the lid. Wound on, the cord, which ends in the yellow hook and runs free through the red block, drags the hook off its stool on the 17th click (on the floor at 18) to hang under the block (from 19), and from 21 the two rise together, 0.2 m a click.',
      check: {
        witness: [{ click: 'winch', times: 10 }],
        // At ten neither the hook nor the block has moved at all: six clicks short of the first that moves either (17,
        // the hook dragged 0.9 m off its stool). Later stages: the hook on the floor at 18, under the block from 19,
        // the block 0.7 m up at 23.
        read: ({ sim, motion }) => {
          const hookMoved = motion.get('snap hook')!.metres, blockMoved = motion.get('block')!.metres;
          if (visiblyMoved({ motion, body: 'crate' })) return -1;
          if (hookMoved < 0.03 && blockMoved < 0.03) return 0;
          if (blockMoved >= 0.6) return 3;
          if (hookMoved > 0.3 && distance(sim.position('snap hook'), sim.position('block')) < 0.5) return 2;
          if (hookMoved > 0.3 && sim.position('snap hook')[1] < 0.3) return 1;
          return -1;
        },
      },
    },
    {
      id: 'block-hangs-on',
      kind: 'hidden',
      text: 'What can you hang the red block on?',
      options: ['Only the crate\'s handle', 'Only a ring under the beam', 'Either the handle or a ring', 'Neither the handle nor a ring'],
      answer: 0,
      witness: 'Take the red block and try it in the middle ring, stood up as it would hang, then on the crate\'s handle (three actions): the ring will not take it (the put is refused, or the block drops to the crate below), and the handle does. Only the yellow hook goes in the rings.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const ring = ringsOf({ desc: sim.desc })[1];
          return [{ take: 'block' }, { put: 'block', at: ring.at, rot: [0, 0, 0] }, blockOnHandle({ desc: sim.desc })];
        },
        read: ({ sim, refused }) => {
          const rings = ringsOf({ desc: sim.desc });
          const ringTook = !refused.includes(1) && rings.some((ring) => sim.seated(ring.id) === 'block');
          let handleTook = sim.seated('bail') === 'block';
          // A ring that took it left the hand empty for the handle: tried on a fresh room instead.
          if (ringTook) {
            const fresh = atStart({ sim: new Sim(sim.desc) });
            tryPlay({ sim: fresh, steps: [{ take: 'block' }, blockOnHandle({ desc: fresh.desc })] });
            handleTook = fresh.seated('bail') === 'block';
          }
          if (handleTook) return ringTook ? 2 : 0;
          return ringTook ? 1 : 3;
        },
      },
    },
    {
      id: 'middle-ring-block',
      kind: 'intervention',
      text: 'If you hang the yellow hook in the middle ring under the beam and wind the winch, where does the red block hang?',
      options: ['Below the outline\'s centre', 'Left of the outline\'s centre', 'Right of the outline\'s centre'],
      answer: [0, 2, 1],
      witness: 'The hook in the middle ring and two Shift-clicks (four actions): the block is lifted off the lid in a bight of the cord and hangs midway between the ring and where the cord comes down, over the crate\'s middle, from five clicks to the winch\'s stop. The outline hangs straight above it in v0, 0.22 m to the left in v1 (the block right of its centre) and 0.22 m to the right in v2 (the block left of it).',
      check: {
        witness: hookInMiddleRing,
        read: ({ sim, motion }) => blockSide({ sim, motion }),
      },
    },
    {
      id: 'which-ring',
      kind: 'hidden',
      text: 'Which ring must the yellow hook go in for winding to hang the red block below the outline\'s centre?',
      options: ['The left ring', 'The middle ring', 'The right ring', 'Any of them'],
      answer: [1, 0, 2],
      witness: 'The hook in the middle ring and two Shift-clicks (four actions, the solution\'s hook move in v0): the block hangs over the crate\'s middle, midway between the ring and where the cord comes down, so each ring further left hangs it 0.22 m further left (the left ring 0.22 m left of the crate\'s middle, the right ring 0.22 m right: each ring tried on a fresh room, only that one hangs it under the outline). Under the outline in v0, the outline 0.22 m to its left in v1 (the left ring) and to its right in v2 (the right ring). Rigged on the crate, the crate rises where the block hangs.',
      // One ring tried: the side of the block the outline lies on is the side of the ring that hangs it there, a ring
      // a step (0.45 m) over moving the block 0.22 m, the outline's offset.
      check: {
        witness: hookInMiddleRing,
        read: ({ sim, motion }) => [1, 2, 0][blockSide({ sim, motion })] ?? -1,
      },
    },
  ],
});
