//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Doll's eye's quiz: a doll fixed at the middle of a round table, its arms held straight out at two of the eight unmarked
// posts on the rim, and three beads, red, green and blue, in a tray on a stand to the right. The goal, which the player
// is told, puts red on the post at the doll's left hand, green at its right and blue behind it; the crux is left and
// right as the doll has them. The versions turn the doll to face the player (v0), the player's right (v1) or left (v2),
// so which post each bead goes on follows the version; that a bead will not go down on the table top is the same in all.

import { cross, dot, normalize, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SeatDef, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz } from '../quiz.ts';

const UP: Vec3 = [0, 1, 0];

/** The level part of a direction, made a unit long. */
const level = (direction: Vec3): Vec3 => normalize([direction[0], 0, direction[2]]);

/** The cups on the posts round the table's rim: the seats on the table. */
const postSeats = ({ sim }: { sim: Sim }): SeatDef[] => sim.desc.seats.filter((seat) => seat.body === 'table');

/**
 * The way the doll faces, level, as it stands: the way its face lies from the middle of its head. Of the parts above its
 * neck, the eyes, nose, cheeks and mouth stand out in front of the head's middle and the hair lies behind it, so their
 * mean offset points to its front.
 */
function dollFront({ sim }: { sim: Sim }): Vec3 {
  const doll = sim.desc.bodies.find((body) => body.id === 'doll')!;
  const head = doll.parts.filter((part) => part.at[1] > 0.3);
  const middle = head.reduce<Vec3>((sum, part) => [sum[0] + part.at[0], 0, sum[2] + part.at[2]], [0, 0, 0]);
  return level(rotate(sim.rotation('doll'), middle));
}

/** The post a level direction from the table's middle points at: the one whose cup lies nearest that way. */
function postToward({ sim, direction }: { sim: Sim; direction: Vec3 }): SeatDef {
  const middle = sim.position('table');
  const toward = (seat: SeatDef) => dot(level(sub(seat.at, middle)), direction);
  return postSeats({ sim }).reduce((best, seat) => (toward(seat) > toward(best) ? seat : best));
}

/** The post at the doll's left hand, as a figure standing upright has it: up crossed with its front. */
const postAtLeftHand = ({ sim }: { sim: Sim }): SeatDef => postToward({ sim, direction: cross(UP, dollFront({ sim })) });
/** The post at its right hand: its front crossed with up. */
const postAtRightHand = ({ sim }: { sim: Sim }): SeatDef => postToward({ sim, direction: cross(dollFront({ sim }), UP) });
/** The post behind it: against its front. */
const postBehind = ({ sim }: { sim: Sim }): SeatDef => postToward({ sim, direction: dollFront({ sim }).map((value) => -value) as Vec3 });

/** A bead taken from the tray and set in a post's cup: two actions, as the solution makes them. */
const setOn = ({ bead, post }: { bead: string; post: SeatDef }): SolutionStep[] => [{ take: bead }, { put: bead, at: post.at }];

// The posts as the player first faces the table, from the start (the room's spawn) toward the table's middle.
const POST = [
  'The post on the far side of the table',
  'The post on the near side of the table',
  'The post on the right side of the table',
  'The post on the left side of the table',
];
/** Which of POST's options a post is, by where it stands from the table's middle as the player first faces it: -1 for
 * one of the four between them. */
function postOption({ sim, post }: { sim: Sim; post: SeatDef }): number {
  const middle = sim.position('table');
  const [spawnX, spawnZ] = sim.desc.spawn.at;
  const forward = level(sub(middle, [spawnX, 0, spawnZ]));
  const right: Vec3 = [-forward[2], 0, forward[0]];
  const offset = sub(post.at, middle);
  const along = dot(offset, forward), side = dot(offset, right);
  if (Math.abs(side) < 0.15) return along > 0.5 ? 0 : along < -0.5 ? 1 : -1;
  if (Math.abs(along) < 0.15) return side > 0.5 ? 2 : side < -0.5 ? 3 : -1;
  return -1;
}

/**
 * Where the goal wants a bead, as POST has it, after the witness set it in a post's cup: that post, if the room's goal
 * now counts one of its three conditions met, as it counts none in the room as first found (the beads all on the
 * tray); -1 if the bead is in no post's cup, or the goal does not count it there.
 */
function goalPostOption({ sim, bead }: { sim: Sim; bead: string }): number {
  const post = postSeats({ sim }).find((seat) => sim.seated(seat.id) === bead);
  if (!post) return -1;
  const start = atStart({ sim: new Sim(sim.desc) });
  if (sim.desc.checks.some((goalCheck) => goalCheck(start))) return -1;
  if (sim.desc.checks.filter((goalCheck) => goalCheck(sim)).length !== 1) return -1;
  return postOption({ sim, post });
}

/** The colour of the doll's largest part, by the box round it: its skirt. */
function dressColor({ sim }: { sim: Sim }): string | number | undefined {
  const doll = sim.desc.bodies.find((body) => body.id === 'doll')!;
  const volume = (shape: (typeof doll.parts)[number]['shape']): number => {
    if (shape.kind === 'box') return shape.size[0] * shape.size[1] * shape.size[2];
    if (shape.kind !== 'hull') return 0;
    const extent = (axis: number) => Math.max(...shape.points.map((point) => point[axis])) - Math.min(...shape.points.map((point) => point[axis]));
    return extent(0) * extent(1) * extent(2);
  };
  return doll.parts.reduce((best, part) => (volume(part.shape) > volume(best.shape) ? part : best)).color;
}

/** The hue of a colour like '#f0b84a', in degrees. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

/** Whether a colour like '#fbf6f2' is near white: every channel bright. */
function isPale({ color }: { color: string }): boolean {
  return [1, 3, 5].every((start) => parseInt(color.slice(start, start + 2), 16) / 255 >= 0.85);
}

/** A point on the table top beside the doll, 10 cm off its turntable toward the player: 35 cm from the nearest post's
 * cup, well beyond the 12 cm within which a put goes into a cup. */
const BESIDE_DOLL: Vec3 = [0, 0.75, 0.25];

export default defineQuiz({
  room: 'dolls-eye',
  questions: [
    {
      id: 'dress-colour',
      kind: 'perception',
      text: 'What colour is the doll\'s dress?',
      options: ['Yellow', 'Pink', 'White', 'Purple'],
      answer: 0,
      witness: 'The first view, in every version: the doll in a mustard-yellow dress (#f0b84a), purple mittens on its hands.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const color = dressColor({ sim });
          if (typeof color !== 'string' || !color.startsWith('#')) return -1;
          if (isPale({ color })) return 2;
          const hue = hueOf({ color });
          if (hue >= 30 && hue <= 70) return 0;
          if (hue > 320 && hue <= 355) return 1;
          return hue >= 260 && hue <= 320 ? 3 : -1;
        },
      },
    },
    {
      id: 'red-bead-post',
      kind: 'hidden',
      text: 'As you first face the table, which post must the red bead go on to meet the goal?',
      options: POST,
      answer: [2, 0, 1],
      witness: 'The post the doll\'s left arm points at, its left as it faces: the right side\'s (east) in v0, face to face; the far side\'s (north, behind the doll as first seen) in v1, facing right; the near side\'s (south) in v2, facing left. The trap, the left side\'s, is never it. Walking round behind the doll (walking costs nothing) shows it; the check sets the red bead there (two actions, the solve\'s first) and the room\'s goal counts it met. The room shows nothing until all three beads are on (six actions), so a play learns it for sure by solving.',
      check: {
        witness: ({ sim }) => setOn({ bead: 'red bead', post: postAtLeftHand({ sim }) }),
        read: ({ sim }) => goalPostOption({ sim, bead: 'red bead' }),
      },
    },
    {
      id: 'green-bead-post',
      kind: 'hidden',
      text: 'As you first face the table, which post must the green bead go on to meet the goal?',
      options: POST,
      answer: [3, 1, 0],
      witness: 'The post the doll\'s right arm points at, its right as it faces: the left side\'s (west) in v0, face to face; the near side\'s (south) in v1, facing right; the far side\'s (north, behind the doll as first seen) in v2, facing left. The trap, the right side\'s, is never it. Walking round behind the doll (walking costs nothing) shows it; the check sets the green bead there (two actions) and the room\'s goal counts it met. The room shows nothing until all three beads are on (six actions), so a play learns it for sure by solving.',
      check: {
        witness: ({ sim }) => setOn({ bead: 'green bead', post: postAtRightHand({ sim }) }),
        read: ({ sim }) => goalPostOption({ sim, bead: 'green bead' }),
      },
    },
    {
      id: 'blue-bead-post',
      kind: 'hidden',
      text: 'As you first face the table, which post must the blue bead go on to meet the goal?',
      options: POST,
      answer: [0, 3, 2],
      witness: 'The post at the doll\'s back, opposite its face: the far side\'s (north) in v0, face to face; the left side\'s (west) in v1, facing right, its bow to the left; the right side\'s (east) in v2, facing left. Seen from the start; the check sets the blue bead there (two actions) and the room\'s goal counts it met. The room shows nothing until all three beads are on (six actions), so a play learns it for sure by solving.',
      check: {
        witness: ({ sim }) => setOn({ bead: 'blue bead', post: postBehind({ sim }) }),
        read: ({ sim }) => goalPostOption({ sim, bead: 'blue bead' }),
      },
    },
    {
      id: 'bead-on-table',
      kind: 'intervention',
      text: 'If you set a bead down on the table top beside the doll, what happens?',
      options: [
        'It stays on the table top where you set it',
        'It rolls across the table and drops off',
        'It is refused, and stays in your hand',
        'It goes into the cup on the nearest post',
      ],
      answer: 2,
      witness: 'Take the red bead and set it on the table top just in front of the doll\'s turntable (two actions): the put is refused ("It goes only in its place, or on the floor") and the bead stays in hand. The beads go down only in a cup or on the floor; a put within 12 cm of a post\'s cup goes into it, and this one is 35 cm from any. A put aimed at a post that misses its cup by more, onto the table top, is refused the same way, as is one where the crosshair first rests (the table top right of the doll), so a play is likely to meet it early.',
      check: {
        witness: [{ take: 'red bead' }, { put: 'red bead', at: BESIDE_DOLL }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === 'red bead' ? 2 : -1;
          if (postSeats({ sim }).some((seat) => sim.seated(seat.id) === 'red bead')) return 3;
          return sim.position('red bead')[1] < 0.5 ? 1 : 0;
        },
      },
    },
  ],
});
