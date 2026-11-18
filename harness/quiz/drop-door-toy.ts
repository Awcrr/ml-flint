//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drop door's quiz, with the toy: a heavy door raised by a winch whose one hook starts in the ring on its rope, a truck
// and crate behind it in the store, a stop block at the rails' end; and a doll's house whose little door a bar lifts,
// with a red toy brick that goes only in its places there. The crux: anything rigid under the raised door holds it,
// freeing the hook for the truck. The door hangs on the partition's front face (v0) or far face (v1, v2), and v2's crate
// is taller than the block, so where the block holds the door, and which stands taller, follow the version.

import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, visiblyMoved } from '../quiz.ts';

/** One click on the winch as first found: it winds in to its stop (a click at a two-stop part's end works it back, as
 * the page does, so any first click winds in). */
const WIND: SolutionStep = { click: 'winch', times: 1 };

/**
 * The doorway in the partition, as the room builds it: the foot of the stone over it (the partition's part in the
 * middle, over the opening) and the partition's front face, toward the player.
 */
function doorway({ sim }: { sim: Sim }): { top: number; front: number } {
  const partition = sim.desc.bodies.find((body) => body.id === 'partition')!;
  const lintel = partition.parts.find((part) => Math.abs(part.at[0]) < 1e-6)!;
  if (lintel.shape.kind !== 'box') throw new Error('the partition\'s lintel is no box');
  const [, height, thickness] = lintel.shape.size as Vec3;
  return { top: partition.at[1] + lintel.at[1] - height / 2, front: partition.at[2] + lintel.at[2] + thickness / 2 };
}

/** Where the big door's foot stood as the player first found it, shut: from a fresh room in the same version. */
const shutFoot = ({ sim }: { sim: Sim }): number => atStart({ sim: new Sim(sim.desc) }).bounds('door').min[1];

/**
 * Where the stop block is set "at the front of the doorway": on the floor beside the rails, its middle 5.5 cm in front
 * of the partition's front face, its back third in the doorway's mouth, where v0's solution sets it. The same place in
 * every version, the partition's front face standing at z = -1.6 in all three.
 */
const frontOfDoorway = ({ sim }: { sim: Sim }): Vec3 => [0.62, 0, doorway({ sim }).front + 0.055];

/** Where the hook and the toy brick are tried on the floor: beside the rails, between the truck's outline and the stop
 * block, where the hook's cable reaches with the winch wound in or paid out, so the hook goes down there either way. */
const FLOOR_SPOT: Vec3 = [0.62, 0, 0];

/** The hue (degrees) of a colour like '#5f8fb0'. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

/** The colour a body's first part is drawn in, as the scene draws it (src/view/scene.ts): its own colour where it has
 * one, else its role's in the room's palette. */
function drawnColour({ sim, body }: { sim: Sim; body: string }): string {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  const palette = paletteById(sim.desc.palette);
  const own = found.parts[0].color;
  if (typeof own === 'string' && own) return own;
  if (typeof own === 'number') return palette.accents[own % palette.accents.length];
  switch (found.role) {
    case 'worked': return palette.worked;
    case 'fixed': return palette.fixed;
    case 'loose': return palette.accents[2];
    default: return palette.cargo;
  }
}

export default defineQuiz({
  room: 'drop-door-toy',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two pieces by two places, each named twice, so that neither the commoner piece nor the more exact place picks the
      // right one out; only the outline in the first view does. No place is the stop block's, which another question
      // moves.
      options: [
        'Bring the truck out on its rails, just clear of the doorway',
        'Bring the truck out on its rails, all the way up to the winch',
        'Bring the crate out, off its truck, just clear of the doorway',
        'Bring the crate out, off its truck, all the way up to the winch',
      ],
      answer: 0,
      witness: 'The solve, and the outline: the outline of the truck with its crate on it stands on the rails just in front of the doorway, its back 0.6 m clear of the partition and its front 0.85 m short of the stop block, and balloons fall when the truck is wound out into it. The goal is "Bring the truck out of the store to its outline."',
    },
    {
      id: 'drum-colour',
      kind: 'perception',
      text: 'What colour is the winch\'s drum?',
      options: ['Blue', 'Red', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the winch stands at the front left, its drum and crank a steel blue (the workshop palette\'s colour for worked parts, #5f8fb0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hue = hueOf({ color: drawnColour({ sim, body: 'winch drum' }) });
          if (hue >= 180 && hue <= 250) return 0;
          if (hue >= 345 || (hue >= 0 && hue <= 15)) return 1;
          if (hue >= 90 && hue <= 160) return 2;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'house-bar-moves',
      kind: 'wiring',
      text: 'What does a click on the small bar on the front of the doll\'s house move?',
      options: ['The house\'s front door', 'The house\'s whole front, swinging open', 'The house\'s roof, lifting open', 'The big door in the partition'],
      answer: 0,
      witness: 'One click on the bar (the house lift, one action): the slat under it rises 15 cm in its channel and lifts the house\'s little teal door on its cord, clear of its doorway; nothing of the room\'s machine moves. The house itself is one fixed body.',
      check: {
        witness: [{ click: 'house lift', times: 1 }],
        read: ({ motion }) => {
          const house = visiblyMoved({ motion, body: 'house door' }), big = visiblyMoved({ motion, body: 'door' });
          if (house && !big) return 0;
          return big && !house ? 3 : -1;
        },
      },
    },
    {
      id: 'one-click-lift',
      kind: 'intervention',
      text: 'How far does one click on the winch lift the big door?',
      options: ['Only a hand\'s breadth off the floor', 'Less than halfway up the doorway', 'More than halfway up the doorway', 'Clear of the top of the doorway'],
      answer: 2,
      witness: 'One click on the winch as first found (one action): it winds in to its stop, drawing the ring down toward itself, and the door rises 0.87 m in every version, its foot 62% of the way up the 1.4 m doorway, its top still across the doorway\'s upper part (its guides would let it rise 1 m, still short of clear).',
      check: {
        witness: [WIND],
        read: ({ sim }) => {
          const foot = sim.bounds('door').min[1], { top } = doorway({ sim });
          if (foot - shutFoot({ sim }) < SEEN.metres) return -1;
          // How far up the doorway its foot stands, binned with a margin either side of halfway.
          const share = foot / top;
          if (share < 0.18) return 0;
          if (share < 0.45) return 1;
          if (share > 0.55 && share < 0.93) return 2;
          return share >= 0.97 ? 3 : -1;
        },
      },
    },
    {
      id: 'block-at-front',
      kind: 'intervention',
      text: 'If you wind the big door up, set the stop block at the front of the doorway, then pay the winch out, what does the door do?',
      options: [
        'It comes down onto the block and rests there',
        'It comes down behind the block and shuts',
        'It comes down in front of the block and shuts',
        'It pushes the block aside and shuts',
      ],
      answer: [0, 1, 1],
      witness: 'The winch clicked, the block taken from the rails\' end and set beside the rails at the doorway\'s mouth, the winch clicked again, which pays it out (four actions, the first four of v0\'s solution; on the page a click at a two-stop part\'s end works it back, so either button pays out here). In v0 the door hangs on the partition\'s front face, so it comes down on the block and rests 0.37 m up; in v1 and v2 it hangs on the store\'s face, 0.56 m further back, and comes down behind the block, shut.',
      check: {
        witness: ({ sim }) => [WIND, { take: 'stop block' }, { put: 'stop block', at: frontOfDoorway({ sim }) }, { click: 'winch', times: -1 }],
        read: ({ sim }) => {
          const block = sim.position('stop block'), door = sim.position('door'), setAt = frontOfDoorway({ sim });
          const rise = sim.bounds('door').min[1] - shutFoot({ sim });
          const blockTop = sim.bounds('stop block').max[1];
          // Up and resting on the block: the door's foot at the block's top.
          if (rise > 0.25) return Math.abs(sim.bounds('door').min[1] - blockTop) < 0.05 ? 0 : -1;
          if (rise > SEEN.metres) return -1;
          if (Math.hypot(block[0] - setAt[0], block[2] - setAt[2]) > 0.05) return 3;
          // Shut where it was set: the player faces the room's -z, so behind the block is less z than the block's.
          return door[2] < block[2] ? 1 : 2;
        },
      },
    },
    {
      id: 'crate-or-block-taller',
      kind: 'hidden',
      text: 'Which stands taller off the floor: the crate on the truck behind the big door, or the stop block?',
      options: ['The crate on its truck', 'The stop block', 'Both about the same'],
      answer: [1, 1, 0],
      witness: 'One click on the winch (one action) raises the door and shows the truck in the store, the block standing at the rails\' end. In v0 and v1 the crate\'s top is 0.29 m off the floor, under the 0.38 m block; in v2 the crate is 0.3 m tall on the deck, its top 0.46 m up, over the block, so the door propped on the block on the floor would stop it.',
      check: {
        witness: [WIND],
        read: ({ sim }) => {
          // The crate is the truck's tallest part, and the block stands on the floor.
          const ratio = sim.bounds('truck').max[1] / (sim.bounds('stop block').max[1] - sim.bounds('stop block').min[1]);
          if (ratio > 1.08) return 0;
          return ratio < 0.92 ? 1 : 2;
        },
      },
    },
    {
      id: 'hook-or-brick-on-floor',
      kind: 'hidden',
      text: 'Which can you set down on the floor beside the rails: the hook on the winch\'s cable, or the red toy brick?',
      options: ['The hook, but not the toy brick', 'The toy brick, but not the hook', 'Both the hook and the toy brick', 'Neither the hook nor the toy brick'],
      answer: 0,
      witness: 'The hook taken from the ring (the door shut, so nothing moves) and set on the floor beside the rails between the outline and the stop block, then the brick taken from its mat and tried there (four actions): the hook lies on the floor, and the brick is refused, "It goes only in its place" (it goes down only on its green mat or in the socket under the house\'s door, so never on the room\'s floor, rails, block, truck or door). The spot is within the hook\'s cable wound in or paid out.',
      check: {
        witness: [
          { take: 'hook' }, { put: 'hook', at: FLOOR_SPOT },
          { take: 'toy brick' }, { put: 'toy brick', at: FLOOR_SPOT },
        ],
        tolerant: true,
        read: ({ sim, refused }) => {
          // The hook down on the floor where it was set, its cable slack.
          const hook = sim.position('hook');
          const hookDown = !refused.includes(1) && hook[1] < 0.1 && Math.hypot(hook[0] - FLOOR_SPOT[0], hook[2] - FLOOR_SPOT[2]) < 0.2;
          if (refused.includes(0) || refused.includes(2)) return -1;
          if (!refused.includes(3)) return hookDown ? 2 : 1;
          // The brick refused for the room's reason, as the player's screen gives it ("It goes only in its place"): asked
          // again with it still in the hand, which a refused put leaves as it was.
          if (sim.held() !== 'toy brick') return -1;
          const again = sim.place(FLOOR_SPOT);
          if (again.ok || again.reason !== 'seats only') return -1;
          return hookDown ? 0 : 3;
        },
      },
    },
  ],
});
