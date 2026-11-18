//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ramp and bin's quiz: a ball waits behind a gate on a high shelf that ends over open floor, and must get over a low
// wall into a bin; a board leans on the wall as a ramp. The crux is that the dead floor spends the ball's fall, so it
// climbs the ramp only a little and rolls back to the stand, while the springy board laid flat where it comes down
// throws it over. The versions turn the stand round and move it (on the left in v0 and v2, on the right in v1), so which
// way the ball runs off the shelf and where it comes down, as the player first faces the room, follow the version.

import { DT, Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, bin, defineQuiz, goalHolds } from '../quiz.ts';

/** Where the ball was at each step after the gate's click. */
type Sample = { x: number; y: number; z: number };

const GATE: SolutionStep[] = [{ click: 'gate', times: 1 }];

/**
 * The gate clicked on a fresh room as first found, and the ball followed step by step for 12 s, as a play's frames
 * follow it: a check's witness is played through to rest before its read, which keeps only where things end.
 */
function roll({ desc }: { desc: RoomDesc }): Sample[] {
  const sim = atStart({ sim: new Sim(desc) });
  if (!sim.click(sim.handle('gate').id, 1, 1).ok) throw new Error('the gate refused its click');
  const clickedAt = sim.time;
  const samples: Sample[] = [];
  while (sim.time - clickedAt < 12) {
    sim.step();
    const [x, y, z] = sim.position('ball');
    samples.push({ x, y, z });
  }
  return samples;
}

/** The ball's radius, as the room builds it. */
function radiusOf({ sim }: { sim: Sim }): number {
  const shape = sim.desc.bodies.find((body) => body.id === 'ball')!.parts[0].shape;
  if (shape.kind !== 'ball') throw new Error('the ball is no ball');
  return shape.radius;
}

/** The first step at which the ball, come off the shelf, rests its underside on the floor: its first landing. */
const firstLanding = ({ samples, radius }: { samples: Sample[]; radius: number }): number =>
  samples.findIndex((sample) => sample.y < radius + 0.012);

/** How the player first faces the room (the spawn's line of sight, across the floor): forward and to the right. */
function facing({ desc }: { desc: RoomDesc }) {
  const [atX, atZ] = desc.spawn.at, [lookX, , lookZ] = desc.spawn.look;
  const sight = Math.hypot(lookX - atX, lookZ - atZ);
  const forward = { x: (lookX - atX) / sight, z: (lookZ - atZ) / sight };
  // On the right of one facing that way: +x for one facing -z, as the player starts.
  const right = { x: -forward.z, z: forward.x };
  return { at: { x: atX, z: atZ }, forward, right };
}

/** How far a body is from the ball across the floor (the room's x, along the ball's line), less the ball's radius: the
 * gap between them, 0 where they touch or overlap. */
const gapTo = ({ sim, body, radius }: { sim: Sim; body: string; radius: number }): number => {
  const box = sim.bounds(body), x = sim.position('ball')[0];
  return Math.max(0, box.min[0] - x, x - box.max[0]) - radius;
};

// Where the ball ends after a click of the gate: on the low wall, by the board, out on the open floor, or back by the
// stand. The bin is no option, so that none of the quiz's options says where the ball is wanted but the goal's.
const REST = [
  'On top of the low wall',
  'On the floor at the foot of the board',
  'Out on the floor, between the stand and the board',
  'Under the shelf, at the foot of the stand',
];
function restOption({ sim }: { sim: Sim }): number {
  const radius = radiusOf({ sim }), [x, y] = sim.position('ball'), wall = sim.bounds('wall');
  if (x > wall.min[0] - radius && x < wall.max[0] + radius && y > wall.max[1]) return 0;
  // Off the floor anywhere else (on the board, in the bin): none of the options.
  if (sim.inZone('ball', 'bin floor') || y > radius + 0.05) return -1;
  const byStand = gapTo({ sim, body: 'stand', radius }) < 0.3, byBoard = gapTo({ sim, body: 'board', radius }) < 0.3;
  if (byStand && byBoard) return -1;
  if (byStand) return 3;
  return byBoard ? 1 : 2;
}

/** The moves that solve the room: the gate's ball watched to where it first comes down on a fresh room, the board laid
 * there (aimed 0.1 m short on the shelf's side, as it topples towards its high end, the room's own solution says), and
 * the gate clicked. */
function solve({ sim }: { sim: Sim }): SolutionStep[] {
  const samples = roll({ desc: sim.desc });
  const landing = samples[firstLanding({ samples, radius: radiusOf({ sim }) })];
  const shelfSide = Math.sign(sim.position('ball')[0] - landing.x);
  return [{ take: 'board' }, { put: 'board', at: [landing.x + 0.1 * shelfSide, 0, landing.z] }, ...GATE];
}

/** The hue (degrees) and saturation (0 to 1) of a colour like '#3b6fc4'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const lightness = (most + least) / 2;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / (1 - Math.abs(2 * lightness - 1)) };
}

export default defineQuiz({
  room: 'ramp-and-bin',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four plain ends, none a narrowing of another: against two that add conditions to it, a plain end would read as
      // the goal. Two go into the bin, the ball's and the board's, and two are places a ball can be
      // wanted to rest short of it: up the board on the low wall, which a board as a ramp points to as much as to the
      // bin, and in the shelf's trough, a second channel for it. The solve breaks all three.
      options: [
        'Get the ball into the bin behind the low wall',
        'Get the ball up the board to rest on the low wall',
        'Get the ball to rest in the shelf\'s trough, past the gate',
        'Get the board into the bin behind the low wall',
      ],
      answer: 0,
      witness: 'The solve: the board taken from the wall and laid flat where the ball first comes down, then the gate clicked (three actions); the ball runs out of the shelf\'s trough, bounces off the board over the wall and lies in the bin, its floor painted as the goal, and the room is solved with the board on the floor and out of the bin. The goal is "Get the ball into the bin behind the wall."',
      check: { witness: solve, read: ({ sim }) => (goalHolds({ sim }) && sim.inZone('ball', 'bin floor') ? 0 : -1) },
    },
    {
      id: 'ball-colour',
      kind: 'perception',
      text: 'What colour is the ball on the shelf?',
      options: ['Red', 'Blue', 'Orange', 'Green'],
      answer: 1,
      witness: 'The first view, in every version: a blue ball (#3b6fc4) at the top of the shelf, just behind the orange gate.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const color = sim.desc.bodies.find((body) => body.id === 'ball')!.parts[0].color;
          if (typeof color !== 'string') return -1;
          const { hue, saturation } = hueOf({ color });
          if (saturation < 0.25) return -1;
          if (hue < 15 || hue >= 345) return 0;
          if (hue >= 195 && hue < 255) return 1;
          if (hue >= 15 && hue < 45) return 2;
          return hue >= 90 && hue < 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'gate-sends-ball',
      kind: 'wiring',
      text: 'Which way does a click on the gate send the ball, as you first face the room?',
      // Read blind, the habit of laying a machine out from left to right picks "to your right", right in v0 and v2. No
      // wording changes that: it is the side of the stand, and every difference a short move shows but the landing
      // (first-landing) is that side. The version-blind best, two versions in three, bounds what the habit gets.
      options: ['To your left', 'To your right', 'Towards you', 'Away from you'],
      answer: [1, 0, 1],
      witness: 'Click the gate (one action): it lifts, and the ball rolls down the shelf away from the stand and off the shelf\'s end, to the right in v0 and v2 (the stand on the left) and to the left in v1 (the stand on the right).',
      check: {
        witness: GATE,
        read: ({ sim }) => {
          const samples = roll({ desc: sim.desc });
          const { forward, right } = facing({ desc: sim.desc });
          const start = atStart({ sim: new Sim(sim.desc) }).position('ball');
          // Where it has got to once it has run 0.4 m from where it waited.
          const away = samples.find((sample) => Math.hypot(sample.x - start[0], sample.z - start[2]) >= 0.4);
          if (!away) return -1;
          const offset = { x: away.x - start[0], z: away.z - start[2] };
          const across = offset.x * right.x + offset.z * right.z, along = offset.x * forward.x + offset.z * forward.z;
          if (Math.abs(across) >= 2 * Math.abs(along)) return across > 0 ? 1 : 0;
          if (Math.abs(along) >= 2 * Math.abs(across)) return along > 0 ? 3 : 2;
          return -1;
        },
      },
    },
    {
      id: 'first-landing',
      kind: 'intervention',
      text: 'If you click the gate before touching anything else, where does the ball come down on the floor, as you first face the room?',
      options: ['Straight ahead of you', 'Off to your left', 'Off to your right'],
      answer: [0, 1, 2],
      witness: 'Click the gate (one action): the ball flies off the shelf\'s end and comes down short of the board\'s foot, 0.74 to 0.92 m out: in v0 at x -0.01, in line with where the player starts (x 0.1); in v1 at -0.98, a metre to the left; in v2 at 1.17, a metre to the right.',
      check: {
        witness: GATE,
        read: ({ sim }) => {
          const samples = roll({ desc: sim.desc });
          const landed = samples[firstLanding({ samples, radius: radiusOf({ sim }) })];
          if (!landed) return -1;
          const { at, right } = facing({ desc: sim.desc });
          const across = (landed.x - at.x) * right.x + (landed.z - at.z) * right.z;
          // Ahead within 0.45 m either way of the line the player first looks along; it comes down 0.11 m or over a metre off it.
          return [1, 0, 2][bin({ value: across, edges: [-0.45, 0.45] })];
        },
      },
    },
    {
      id: 'gate-as-found',
      kind: 'intervention',
      text: 'If you click the gate before touching anything else, where does the ball come to rest?',
      options: REST,
      answer: 3,
      witness: 'Click the gate (one action): the ball lands on the dead floor, rolls on at the speed it left the shelf with, climbs the board\'s foot to about 11 cm, rolls back all the way across the floor and comes to rest at the stand\'s foot under the shelf, 0.13 m from it, in every version.',
      check: { witness: GATE, read: restOption },
    },
    {
      id: 'floor-landing',
      kind: 'hidden',
      text: 'When the ball drops off the shelf onto the floor, what does it do?',
      // How high it bounces, and nothing of what it does after: an option alone in saying it rolls on would be picked,
      // as the resting places on the floor in gate-as-found imply it. "A little way", school physics' guess, is wrong.
      options: [
        'It bounces back up nearly to the shelf',
        'It bounces back up about halfway to the shelf',
        'It bounces back up only a little way',
        'It does not bounce back up at all',
      ],
      answer: 3,
      witness: 'Click the gate (one action): the ball comes down from 1.2 to 1.85 m onto the floor, which like the ball has no bounce, and does not rise off it at all: it goes straight on rolling across it towards the board at about 1.5 m/s; only the board gives a bounce.',
      check: {
        witness: GATE,
        read: ({ sim }) => {
          const samples = roll({ desc: sim.desc });
          const radius = radiusOf({ sim });
          const landed = firstLanding({ samples, radius });
          if (landed < 2) return -1;
          // The first steps after the landing, before the ball reaches the board (which gives it a hop at its foot): a
          // bounce shows at once as the ball rising off the floor.
          const board = atStart({ sim: new Sim(sim.desc) }).bounds('board');
          const afterLanding = samples.slice(landed, landed + 4);
          if (afterLanding.some((sample) => sample.x > board.min[0] - radius && sample.x < board.max[0] + radius)) return -1;
          // The fastest it rises off the floor against how fast it came down onto it: the share of its fall it would
          // bounce back up, as the square of that. A little way is a twentieth to a fifth of it (6 cm or more).
          const fallSpeed = (samples[landed - 2].y - samples[landed - 1].y) / DT;
          const riseSpeed = Math.max(...afterLanding.slice(1).map((sample, index) => (sample.y - afterLanding[index].y) / DT));
          const bounceShare = (Math.max(0, riseSpeed) / fallSpeed) ** 2;
          if (bounceShare >= 0.7) return 0;
          if (bounceShare >= 0.3) return 1;
          if (bounceShare >= 0.05 && bounceShare <= 0.2) return 2;
          return bounceShare <= 0.02 ? 3 : -1;
        },
      },
    },
  ],
});
