//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Own height's quiz: two lamps hang on cords from davits on the back wall, each wound by a winch below it, and two short
// posts under the right lamp slide apart and together on a rail. The crux is that the robot is its own yardstick (eyes
// 1.61 m up, head 1.79, 0.52 m across), nothing in the room marked but a painted band below its eyes. The versions change
// where the lamps and posts start: the left lamp hangs low enough to knock in v0 and v2 and clears the head in v1, and
// the right lamp starts at its winch's highest stop in v0, its lowest in v1 and one under its highest in v2.

import { walkThere } from '../../src/core/replay.ts';
import { Sim } from '../../src/core/sim.ts';
import { HEIGHT } from '../../src/core/body.ts';
import { EYE } from '../../src/core/tools.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

/** Where a body was built, before anything moved it. */
const builtAt = ({ sim, body }: { sim: Sim; body: string }): Vec3 => sim.desc.bodies.find((candidate) => candidate.id === body)!.at;

/** Under the left lamp, on the floor, as built: (x, z). */
const underLeftLamp = ({ sim }: { sim: Sim }): [number, number] => {
  const lamp = builtAt({ sim, body: 'left lamp' });
  return [lamp[0], lamp[2]];
};

/** How far the robot stands from a point on the floor. */
const robotOff = ({ sim, at }: { sim: Sim; at: [number, number] }): number => {
  const feet = sim.body!.feet();
  return Math.hypot(feet[0] - at[0], feet[2] - at[1]);
};

/** Walk the robot on to a point, not strictly: held back is an answer here, not a failed move. Whether it got there. */
const walkOn = ({ sim, at }: { sim: Sim; at: [number, number] }): boolean => {
  const failure = walkThere({ sim, at });
  sim.settle(10);
  sim.run(1.5);
  return failure === null && robotOff({ sim, at }) < 0.1;
};

/** How far a post has slid along the rail (x) since it was built, signed. */
const postSlid = ({ sim, post }: { sim: Sim; post: string }): number => sim.position(post)[0] - builtAt({ sim, body: post })[0];

/** How many stops a handle's part has. */
const stopsOf = ({ sim, handle }: { sim: Sim; handle: string }): number => {
  const joint = sim.handle(handle).joint;
  return sim.desc.joints.find((candidate) => candidate.id === joint)!.stops!.length;
};

/** The signed click (a left click is +1) that steps a handle's part one stop up its stops, or down them. */
const clickToward = ({ sim, handle, up }: { sim: Sim; handle: string; up: boolean }): 1 | -1 => {
  const sign = sim.handle(handle).sign;
  return up ? sign : (-sign as 1 | -1);
};

/** The hue of a CSS colour '#rrggbb', in degrees, and how bright its brightest channel is, 0 to 1. */
const hueOf = ({ color }: { color: string }): { hue: number; value: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return { hue: 0, value: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, value: most };
};

// No question asks whether the robot walks in between the posts as they start: held back in v0 and v2, it is what the
// habit of puzzles ("the gap starts too narrow") picks blind, however it is worded. The posts are asked by their handle.
export default defineQuiz({
  room: 'own-height',
  questions: [
    {
      id: 'band-colour',
      kind: 'perception',
      text: 'What colour is the painted band round the walls?',
      options: ['Green', 'Red', 'Blue', 'Black'],
      answer: 0,
      witness: 'The first view: a sage-green band runs along the back and side walls, just under the crosshair, in every version.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const color = sim.desc.bodies.find((body) => body.id === 'band')!.parts[0].color;
          if (typeof color !== 'string' || !color.startsWith('#')) return -1;
          const { hue, value } = hueOf({ color });
          if (value < 0.2) return 3;
          if (hue >= 70 && hue <= 170) return 0;
          if (hue <= 20 || hue >= 340) return 1;
          return hue >= 190 && hue <= 260 ? 2 : -1;
        },
      },
    },
    {
      id: 'posts-handle',
      kind: 'wiring',
      text: 'What does a click on the handle on top of the right short post move?',
      options: [
        'The right post alone, along the rail',
        'Both of the posts, along the rail',
        'The left post alone, along the rail',
        'The right post alone, up or down',
      ],
      answer: 1,
      witness: 'One click on the handle, whichever way the posts are not at their end (one action): both posts slide 4.5 to 5.5 cm along the rail, one each way, about the middle under the right lamp.',
      check: {
        // A click the way the posts can go: at their widest stop (v1) only together, at their narrowest (v2) only apart.
        witness: ({ sim }) => {
          const handle = sim.handle('posts');
          const up = sim.stop(handle.joint) < stopsOf({ sim, handle: 'posts' }) - 1;
          return [{ click: 'posts', times: clickToward({ sim, handle: 'posts', up }) }];
        },
        read: ({ sim }) => {
          const right = postSlid({ sim, post: 'right post' }), left = postSlid({ sim, post: 'left post' });
          const rightRose = Math.abs(sim.position('right post')[1] - builtAt({ sim, body: 'right post' })[1]);
          const rightMoved = Math.abs(right) >= SEEN.metres, leftMoved = Math.abs(left) >= SEEN.metres;
          if (rightMoved && leftMoved) return 1;
          if (rightMoved) return 0;
          if (leftMoved) return 2;
          return rightRose >= SEEN.metres ? 3 : -1;
        },
      },
    },
    {
      id: 'right-winch-range',
      kind: 'hidden',
      text: 'Which way can one click on the right winch move the right lamp?',
      options: ['Up or down', 'Only up', 'Only down'],
      answer: [2, 1, 0],
      witness: 'One click on the right winch each way from the start, the room reset between (three actions): in v0 the lamp is at its highest stop, so winding it up is refused ("end of travel") and down lowers it 15 cm; in v1 at its lowest, so only up (13 cm); in v2 a stop under its highest, so either way (11 cm).',
      check: {
        // The witness plays the click the room takes (up, unless the lamp is at its highest stop); the read tries the
        // other way from the start on a fresh room, where a click at the end of its travel is refused, not failed.
        witness: ({ sim }) => {
          const handle = sim.handle('right winch');
          const up = sim.stop(handle.joint) < stopsOf({ sim, handle: 'right winch' }) - 1;
          return [{ click: 'right winch', times: clickToward({ sim, handle: 'right winch', up }) }];
        },
        read: ({ sim }) => {
          const built = builtAt({ sim, body: 'right lamp' })[1];
          const first = sim.position('right lamp')[1] - built;
          if (Math.abs(first) < SEEN.metres) return -1;
          const fresh = atStart({ sim: new Sim(sim.desc) });
          fresh.click(fresh.handle('right winch').id, clickToward({ sim: fresh, handle: 'right winch', up: first < 0 }), 1);
          fresh.settle(10);
          fresh.run(1.5);
          const second = fresh.position('right lamp')[1] - built;
          if (Math.abs(second) < SEEN.metres) return first > 0 ? 1 : 2;
          return Math.sign(second) !== Math.sign(first) ? 0 : -1;
        },
      },
    },
    {
      id: 'under-left-lamp',
      kind: 'intervention',
      text: 'If you walk your robot to stand right under the left lamp, what happens?',
      options: [
        'The lamp hangs still, over the robot\'s head',
        'The lamp is pushed aside and leans on the robot',
        'The lamp ends up resting on the robot\'s head',
        'The lamp stops the robot before it gets under',
      ],
      answer: [1, 0, 1],
      witness: 'Walk to in front of the left lamp, then on to stand under it (walking costs nothing): at v0\'s 1.28 m and v2\'s 0.96 m the robot (1.79 m to the top of its capsule) pushes the lamp about 32 cm aside and it stays leaning on the robot; at v1\'s 2.21 m it hangs untouched, 34 cm over the head.',
      check: {
        witness: ({ sim }) => {
          const [x, z] = underLeftLamp({ sim });
          return [{ walk: [x, z + 0.8] }];
        },
        read: ({ sim }) => {
          const under = underLeftLamp({ sim });
          if (!walkOn({ sim, at: under })) return 3;
          const lamp = sim.position('left lamp'), built = builtAt({ sim, body: 'left lamp' });
          const offPlumb = Math.hypot(lamp[0] - built[0], lamp[2] - built[2]);
          const headTop = sim.body!.feet()[1] + HEIGHT;
          if (sim.bounds('left lamp').min[1] >= headTop - 0.03 && Math.abs(lamp[1] - built[1]) >= SEEN.metres) return 2;
          if (offPlumb >= 0.1) return 1;
          return offPlumb < SEEN.metres && Math.abs(lamp[1] - built[1]) < SEEN.metres ? 0 : -1;
        },
      },
    },
    {
      id: 'band-and-eyes',
      kind: 'hidden',
      text: 'As your robot stands on the floor, where is the painted band round the walls?',
      options: ['Above its eyes', 'Level with its eyes', 'Below its eyes'],
      answer: 2,
      witness: 'Walk up to the back wall, the view level as it starts (walking costs nothing): the band, 1.40 to 1.48 m up, lies plainly under the crosshair, which is at the robot\'s eyes, 1.61 m up; from the start it is already a little under it.',
      check: {
        witness: ({ sim }) => [{ walk: [0, -sim.desc.size[2] / 2 + 0.8] }],
        read: ({ sim }) => {
          const band = sim.bounds('band'), eyes = sim.body!.feet()[1] + EYE;
          if (band.max[1] < eyes - SEEN.metres) return 2;
          if (band.min[1] > eyes + SEEN.metres) return 0;
          return 1;
        },
      },
    },
  ],
});
