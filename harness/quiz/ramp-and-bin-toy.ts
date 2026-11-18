//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ramp and bin's quiz, the toy version: a blue ball behind a gate on a tall stand's shelf must get over a red wall into
// the bin behind it, a board leaning on the wall as a ramp; on a low table a toy's ball drops onto a springy drum and
// bounces over a low wall into a cup. The crux, which the toy shows: the floor is dead and the ramp too steep, so the
// ball must land on the springy board laid flat. The versions move the machine (its stand on the left, the right, then
// taller), so which way the ball runs and where it comes down follow the version; the toy is the same in all three.

import { add, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, goalHolds, visiblyMoved } from '../quiz.ts';

/** One click on the tall stand's gate as first found: it lifts and lets the blue ball go. */
const GATE: SolutionStep[] = [{ click: 'gate', times: 1 }];

/**
 * Where the blue ball first touches the floor after one click on its gate, on a fresh room watched step by step (a
 * check's witness is played through to rest, and by then the ball has rolled back to the stand): where it started,
 * and where it came down, or null if it never did within 6 s.
 */
function firstLanding({ desc }: { desc: RoomDesc }): { start: Vec3; landed: Vec3 | null } {
  const sim = atStart({ sim: new Sim(desc) });
  const start = sim.position('ball');
  if (!sim.click(sim.handle('gate').id, 1, 1).ok) return { start, landed: null };
  const clickedAt = sim.time;
  while (sim.time - clickedAt < 6) {
    sim.step();
    if (sim.bounds('ball').min[1] < 0.01) return { start, landed: sim.position('ball') };
  }
  return { start, landed: null };
}

/** How far right (+) or left (-) of straight ahead a point is, as the player first faces the room: from the line of
 * sight through the spawn, at the point's depth. */
function offStraightAhead({ desc, point }: { desc: RoomDesc; point: Vec3 }): number {
  const eye: Vec3 = [desc.spawn.at[0], 0, desc.spawn.at[1]];
  const towards = sub(desc.spawn.look, eye);
  const sightAtDepth = add(eye, scale(towards, (point[2] - eye[2]) / towards[2]));
  // The player faces the room's -z, so its right is +x.
  return point[0] - sightAtDepth[0];
}

/** How far a point lies from a body's box along x (0 inside it). */
function alongXFrom({ sim, body, point }: { sim: Sim; body: string; point: Vec3 }): number {
  const { min, max } = sim.bounds(body);
  return Math.max(min[0] - point[0], point[0] - max[0], 0);
}

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#9c8ad6'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((startAt) => parseInt(color.slice(startAt, startAt + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / (1 - Math.abs(2 * lightness - 1)), lightness };
}

/** The pieces asked about in `pick-up`, in its options' order, each taken in turn on the room as first found. */
const PICKED = ['ball', 'toy ball', 'drum'];

export default defineQuiz({
  room: 'ramp-and-bin-toy',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four of the room's full-sized parts, so that "the toy is only a hint" picks none out; and each the blue ball
      // or the board into the bin with a word on the other, three of them the blue ball into the bin, so that "the
      // gated ball goes in the bin, the board is the tool" picks none out either.
      options: [
        'Get the blue ball into the bin, wherever the board ends up',
        'Get the board into the bin, wherever the blue ball ends up',
        'Get the blue ball into the bin, and the board into it as well',
        'Get the blue ball into the bin, leaving the board where it leans',
      ],
      answer: 0,
      witness: 'The solve: the board taken off the wall and laid flat where the ball comes down, then the gate lifted (three actions); the ball bounces off the board over the wall and the room is solved, the board left lying on the floor. The goal is "Get the ball into the bin behind the wall."',
      check: {
        // The board laid flat with its middle aimed 0.1 m short of where the ball comes down, on the shelf's side, as
        // the room's own solution aims it, since it topples towards the wall as it is set down.
        witness: ({ sim }) => {
          const { start, landed } = firstLanding({ desc: sim.desc });
          if (!landed) return GATE;
          const towardsWall = Math.sign(landed[0] - start[0]);
          return [
            { take: 'board' },
            { put: 'board', at: [landed[0] - towardsWall * 0.1, 0, landed[2]] },
            ...GATE,
          ];
        },
        // The ball in the bin, and the board neither in it nor leaning on the wall: it is left lying on the floor where
        // it was laid.
        read: ({ sim }) => (goalHolds({ sim }) && !sim.inZone('board', 'bin floor') && sim.seated('ramp') !== 'board' ? 0 : -1),
      },
    },
    {
      id: 'cup-colour',
      kind: 'perception',
      text: 'What colour is the cup on the toy\'s tray, on the low table?',
      // No colour another question names (the red wall, the blue ball), so that none is ruled out by the words.
      options: ['Purple', 'Green', 'Orange', 'White'],
      answer: 0,
      witness: 'The first view, in every version: the toy on the low table in front, its cup at the tray\'s far end lavender purple (#9c8ad6), beside the blue low wall.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const cup = sim.desc.bodies.find((body) => body.id === 'cup')!;
          const color = cup.parts[0].color;
          if (typeof color !== 'string') return -1;
          const { hue, saturation, lightness } = hueOf({ color });
          // Near white first: a pale colour's saturation reads high however little colour it has.
          if (lightness > 0.85) return 3;
          if (saturation < 0.15) return -1;
          // The cup is a pale blue-violet of hue 254, purple beside the toy's wall of hue 205.
          if (hue >= 245 && hue < 320) return 0;
          if (hue >= 90 && hue < 160) return 1;
          return hue >= 15 && hue < 45 ? 2 : -1;
        },
      },
    },
    {
      id: 'gate-which-way',
      kind: 'wiring',
      text: 'If you click the gate on the tall stand\'s shelf, which way does the blue ball run, as you first face the room?',
      options: ['To the left', 'To the right', 'Towards you', 'It stays behind the gate'],
      answer: [1, 0, 1],
      witness: 'One click of the gate (one action): it lifts and the ball rolls down the shelf and off its lip towards the wall, to the right in v0 and v2 (the stand on the left), to the left in v1 (the stand on the right); the frames after the click show it on the shelf and in the air.',
      check: {
        witness: GATE,
        read: ({ sim, motion }) => {
          const { start, landed } = firstLanding({ desc: sim.desc });
          if (!landed) return visiblyMoved({ motion, body: 'ball' }) ? -1 : 3;
          const across = landed[0] - start[0], towardsPlayer = landed[2] - start[2];
          if (towardsPlayer > 0.3 && towardsPlayer > Math.abs(across)) return 2;
          if (across > 0.3) return 1;
          return across < -0.3 ? 0 : -1;
        },
      },
    },
    {
      id: 'gate-lands',
      kind: 'intervention',
      text: 'If you click the gate on the tall stand\'s shelf, where does the blue ball first come down on the floor, as you first face the room?',
      options: ['Off to your left', 'Straight ahead of you', 'Off to your right'],
      answer: [1, 0, 2],
      witness: 'One click of the gate (one action): the ball comes down on the floor 0.74 to 0.92 m out from the lip, short of the ramp\'s foot: straight ahead in v0 (x -0.01, the line of sight at 0.1), 1.1 m left of it in v1, 1.1 m right in v2. The frame at 1.5 s shows it in the air over about that spot, the one at 2.5 s on the floor there (v0) or on the ramp beyond (v1, v2); the solve lays the board there.',
      check: {
        witness: GATE,
        read: ({ sim }) => {
          const { landed } = firstLanding({ desc: sim.desc });
          if (!landed) return -1;
          const sideways = offStraightAhead({ desc: sim.desc, point: landed });
          if (Math.abs(sideways) < 0.3) return 1;
          if (sideways < -0.5) return 0;
          return sideways > 0.5 ? 2 : -1;
        },
      },
    },
    {
      id: 'first-try',
      kind: 'intervention',
      text: 'If you click the gate on the tall stand\'s shelf, where does the blue ball end up?',
      // Every option a place a ball can rest: none partway up a slope, which physics alone would rule out.
      options: [
        'In the bin behind the red wall',
        'Resting on top of the red wall',
        'On the floor at the board\'s lower end',
        'Back at the foot of the tall stand',
      ],
      answer: 3,
      witness: 'One click of the gate (one action), the trap: the ball thuds onto the dead floor, rolls on at the speed it left the shelf with, hops a little way up the leaning board and rolls back down and across the floor to the stand, where it comes to rest against its foot, in every version; the frame at 3.9 s shows it back there.',
      check: {
        witness: GATE,
        read: ({ sim }) => {
          if (goalHolds({ sim })) return 0;
          const ball = sim.position('ball'), wall = sim.bounds('wall');
          if (ball[1] > wall.max[1] && ball[0] > wall.min[0] - 0.05 && ball[0] < wall.max[0] + 0.05) return 1;
          const onFloor = sim.bounds('ball').min[1] < 0.02;
          if (!onFloor) return -1;
          // The ball creeps away from the stand's foot at about 1 cm/s once back there, so a wide margin.
          if (alongXFrom({ sim, body: 'stand', point: ball }) < 0.4) return 3;
          // The board's lower end: the end of its box away from the wall.
          const board = sim.bounds('board');
          const lowerEnd = Math.abs(board.min[0] - wall.min[0]) > Math.abs(board.max[0] - wall.max[0]) ? board.min[0] : board.max[0];
          return Math.abs(ball[0] - lowerEnd) < 0.3 ? 2 : -1;
        },
      },
    },
    {
      id: 'pick-up',
      kind: 'hidden',
      text: 'Which of these can you pick up and carry?',
      options: ['The blue ball', 'The toy\'s small ball', 'The toy\'s drum', 'None of them'],
      answer: 2,
      witness: 'Try to take each (three actions): the blue ball and the toy\'s ball are refused ("not carryable"), so the ball cannot be carried to the bin; the drum comes off its peg hole into the hand.',
      check: {
        witness: PICKED.map((piece) => ({ take: piece })),
        tolerant: true,
        read: ({ sim, refused }) => {
          const taken = PICKED.flatMap((piece, index) => (refused.includes(index) ? [] : [index]));
          if (taken.length === 0) return 3;
          return taken.length === 1 && sim.held() === PICKED[taken[0]] ? taken[0] : -1;
        },
      },
    },
  ],
});
