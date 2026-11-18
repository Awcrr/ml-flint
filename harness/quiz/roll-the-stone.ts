//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stone slab and ram's quiz: a stone slab held up on two red posts over seven chalk lines, a ram behind it that stalls
// against it while it grips the floor or its posts, and two wooden rollers by the wall. The posts sink together on one
// handle and let the slab down onto whatever is under it, so the rollers must stand either side of its middle, and they
// creep back under it as it rolls. The versions change the slab's length (1.2, 1.96 or 0.76 m), so where its middle
// falls among the chalk lines, and which end a single roller on a given line lets down, follow the version.

import { add, rotate, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { defineQuiz, turned } from '../quiz.ts';

/** The way to the player's right as it first faces the room, in the floor's plane (x, z): from the spawn's look. */
const rightOf = ({ sim }: { sim: Sim }): [number, number] => {
  const { at, look } = sim.desc.spawn;
  const ahead = [look[0] - at[0], look[2] - at[1]];
  return [-ahead[1], ahead[0]];
};

/** How far to the player's right a point lies, as it first faces the room (metres, from the room's origin). */
const rightward = ({ sim, at }: { sim: Sim; at: Vec3 }): number => {
  const right = rightOf({ sim });
  return (at[0] * right[0] + at[2] * right[1]) / Math.hypot(right[0], right[1]);
};

/** The slab as the room builds it: where it stands, and its size (length along its own x, height, width). */
const slabBuilt = ({ sim }: { sim: Sim }): { at: Vec3; size: Vec3 } => {
  const slab = sim.desc.bodies.find((body) => body.id === 'slab')!;
  const shape = slab.parts[0].shape;
  if (shape.kind !== 'box') throw new Error('the slab is no box');
  return { at: slab.at, size: shape.size as Vec3 };
};

/** How much higher the slab's right end stands than its left, as the player first faces it (metres): the middles of
 * its two end faces, as it lies now. */
const rightEndRise = ({ sim }: { sim: Sim }): number => {
  const at = sim.position('slab'), half = slabBuilt({ sim }).size[0] / 2;
  const ends = [half, -half].map((along): Vec3 => add(at, rotate(sim.rotation('slab'), [along, 0, 0])));
  const [rightEnd, leftEnd] = [...ends].sort((first, second) => rightward({ sim, at: second }) - rightward({ sim, at: first }));
  return rightEnd[1] - leftEnd[1];
};

/** How high the slab's underside stands off the floor at its lowest (metres). */
const slabLowest = ({ sim }: { sim: Sim }): number => sim.bounds('slab').min[1];

/** Where the slab's underside stood as built, held up on its posts. */
const slabBuiltLowest = ({ sim }: { sim: Sim }): number => {
  const { at, size } = slabBuilt({ sim });
  return at[1] - size[1] / 2;
};

/** How far the posts have risen from where they were built (metres): down is negative. */
const postsRise = ({ sim }: { sim: Sim }): number => sim.position('posts')[1] - sim.desc.bodies.find((body) => body.id === 'posts')!.at[1];

/**
 * The chalk line so many from one end of the row as the player first faces it (1 the nearest that end; the right end
 * is the slab's), as a point on the floor: the room's place on each line (its seats `line 1` to `line 7`), ordered by
 * how far right they lie.
 */
function chalkLine({ sim, end, count }: { sim: Sim; end: 'left' | 'right'; count: number }): Vec3 {
  const lines = sim.desc.seats.filter((seat) => /^line \d+$/.test(seat.id))
    .sort((first, second) => rightward({ sim, at: second.at }) - rightward({ sim, at: first.at }));
  if (end === 'left') lines.reverse();
  const line = lines[count - 1];
  if (!line) throw new Error(`no chalk line ${count} from the ${end}`);
  return [line.at[0], 0, line.at[2]];
}

/** One roller taken from the wall and set on the chalk line so many from one end of the row, then one click of the
 * handle on the posts, which lets them down: three actions. */
const rollerThenPosts = ({ sim, end, count }: { sim: Sim; end: 'left' | 'right'; count: number }): SolutionStep[] => [
  { take: 'left roller' },
  { put: 'left roller', at: chalkLine({ sim, end, count }) },
  { click: 'posts', times: 1 },
];

// How the slab comes to rest, as a frame shows it: one end on the floor and the other up (by 6 cm or more between the
// two ends; 14 cm or more on a roller in every version), or level within 2 cm, down on the floor off the roller or
// still up on its posts.
const REST = [
  'Tipped, its right end down on the floor',
  'Tipped, its left end down on the floor',
  'Level, not resting on the roller',
  'Still up on its posts, as first found',
];
const restOption = ({ sim }: { sim: Sim }): number => {
  const rise = rightEndRise({ sim });
  if (rise <= -0.06) return 0;
  if (rise >= 0.06) return 1;
  if (Math.abs(rise) >= 0.02) return -1;
  if (slabLowest({ sim }) < 0.02) return 2;
  return Math.abs(slabLowest({ sim }) - slabBuiltLowest({ sim })) < 0.03 ? 3 : -1;
};

/** The hue (degrees) and lightness (0 to 1) of a colour like '#e0736f'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, spread };
};

export default defineQuiz({
  room: 'roll-the-stone',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do? Left and right are as you first face the slab.',
      options: [
        'Push the stone slab to the right, into the blue outline',
        'Push the stone slab to the left, into the blue outline',
        'Push the stone slab to the right, clear past the blue outline',
        'Push the stone slab to the left, clear past the blue outline',
      ],
      answer: 0,
      witness: 'The first view, in every version: the blue outline of the slab lies along its line, overlapping its right end and running on to the right, away from the ram at its left. The solve: rollers set under it, the posts let down, the ram clicked out; the slab rolls right into the outline and the balloons fall. The goal is "Push the stone slab onto its outline."',
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'slab');
          if (!outline) return -1;
          const toRight = rightward({ sim, at: outline.at }) - rightward({ sim, at: sim.position('slab') });
          return toRight > 0.1 ? 0 : toRight < -0.1 ? 1 : -1;
        },
      },
    },
    {
      id: 'posts-colour',
      kind: 'perception',
      text: 'What colour are the posts that hold the stone slab up?',
      // No blue: the goal question's "blue outline" would strike it out for a reader who has not seen the room.
      options: ['Red', 'Green', 'Yellow', 'White'],
      answer: 0,
      witness: 'The first view, in every version: two flat coral-red posts stand under the slab, rising out of dark slots in the floor (the room\'s worked colour, #e0736f in the sherbet palette).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const posts = sim.desc.bodies.find((body) => body.id === 'posts')!;
          const given = posts.parts[0].color;
          if (posts.role !== 'worked' || given !== undefined) return -1;
          const { hue, lightness, spread } = hueOf({ color: paletteById(sim.desc.palette).worked });
          if (lightness > 0.9 && spread < 0.15) return 3;
          if (hue < 20 || hue >= 340) return 0;
          if (hue >= 90 && hue < 170) return 1;
          return hue >= 40 && hue < 70 ? 2 : -1;
        },
      },
    },
    {
      id: 'posts-move',
      kind: 'wiring',
      text: 'When you click the handle on the post near the slab\'s right end, how do the posts move?',
      // Four ways props could let a load down and later lift it back, so that post-handle-twice, whose right option
      // has the slab back up, rules none out (posts that slid or swung out from under it could not get back under).
      // Two go down into the floor and two fold, the right one not the odd one out. No other question says how the
      // posts go.
      options: [
        'They sink straight down into the floor',
        'They fold down flat onto the floor',
        'They fold in half at a hinge halfway up',
        'They screw down into the floor, turning as they go',
      ],
      answer: 0,
      witness: 'One click of the posts\' handle (one action): the two posts, one body joined under the floor, sink 18 cm straight down into their slots, flush with the floor, unturned and not moved sideways, and the slab comes down level onto the floor.',
      check: {
        witness: [{ click: 'posts', times: 1 }],
        read: ({ sim, motion }) => {
          const built = sim.desc.bodies.find((body) => body.id === 'posts')!.at, now = sim.position('posts');
          const sideways = Math.hypot(now[0] - built[0], now[2] - built[2]);
          const degrees = motion.get('posts')!.degrees, sank = postsRise({ sim }) <= -0.1;
          // Turned well over: about the upright as they went down, screwed down; about a level axis, folded down flat.
          // The posts are one rigid body, which cannot fold in half, so no read gives that.
          if (degrees >= 45) return Math.abs(turned({ sim, body: 'posts', axis: [0, 1, 0] })) >= 45 ? (sank ? 3 : -1) : 1;
          return sank && sideways < 0.03 && degrees < 5 ? 0 : -1;
        },
      },
    },
    {
      id: 'roller-fourth-line',
      kind: 'intervention',
      text: 'If you set a roller on the fourth chalk line from the slab\'s right end, then click the handle on the post at that end, how does the slab come to rest?',
      options: REST,
      answer: [0, 1, 0],
      witness: 'Three actions: a roller taken from the wall and set on the fourth line, then the posts\' handle clicked. The posts sink and the slab comes down onto the roller and tips about it, one end on the floor. The fourth line lies 65 cm in from the right end: left of the middle of v0\'s 1.2 m slab (by 5 cm) and of v2\'s 0.76 m one, so the right end goes down (10 degrees in both), and right of the middle of v1\'s 1.96 m one, so its left end goes down (5 degrees, the right end 16 cm up).',
      check: { witness: ({ sim }) => rollerThenPosts({ sim, end: 'right', count: 4 }), read: restOption },
    },
    {
      id: 'roller-fifth-line',
      kind: 'intervention',
      // Counted from the row's left end, not the slab's right end as roller-fourth-line's is, so that a reader who has
      // not seen the room cannot tell that the two lines are neighbours, nor which of them lies nearer the slab's right
      // end: that turns on how many lines there are.
      text: 'If you set a roller on the fifth chalk line from the left, then click the handle on the post near the slab\'s right end, how does the slab come to rest?',
      options: REST,
      answer: [1, 1, 0],
      witness: 'Three actions: a roller set on the fifth line from the left of the seven (the third from the slab\'s right end, 45 cm in from it), then the posts\' handle clicked. The posts sink and the slab comes down onto the roller and tips about it, one end on the floor. The line lies right of the middle of v0\'s 1.2 m slab (by 15 cm) and of v1\'s 1.96 m one, so the left end goes down (9 and 4 degrees, the right end 18 and 14 cm up), and left of the middle of v2\'s 0.76 m one (by 7 cm), so its right end goes down (15 degrees).',
      check: { witness: ({ sim }) => rollerThenPosts({ sim, end: 'left', count: 5 }), read: restOption },
    },
    {
      id: 'post-handle-twice',
      kind: 'hidden',
      text: 'If you click the handle on the post near the slab\'s right end twice, where is the slab then?',
      // Three options a second click that works the posts back could leave (lifted level, lifted tipped, stalled
      // partway) and one where it lifts nothing (too heavy, or a handle that works once). None says how the posts go
      // or that they lift, so that posts-move is not given away.
      options: [
        'Back up where it was first found, level',
        'Partway up, short of where it was first found',
        'Back up, but tipped, one end higher than the other',
        'Down on the floor, where the first click left it',
      ],
      answer: 0,
      witness: 'Two clicks of the posts\' handle (two actions; the second, with the posts at the bottom of their two stops, works them back up, as a switch goes, so the check plays it as a click back): the posts sink and let the slab down onto the floor, then rise and lift it, 60 to 98 kg, level, back to where it was first found. The posts are strong enough to lift it, so a placement of the rollers can be undone without a reset.',
      check: {
        witness: [{ click: 'posts', times: 1 }, { click: 'posts', times: -1 }],
        // Tolerant, so that a second click the room refused would read as the slab left down on the floor.
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          const lowest = slabLowest({ sim }), built = slabBuiltLowest({ sim }), tilt = Math.abs(rightEndRise({ sim }));
          if (lowest < 0.02) return tilt < 0.02 ? 3 : -1;
          if (tilt >= 0.06) return 2;
          if (tilt >= 0.02) return -1;
          if (Math.abs(lowest - built) < 0.03) return 0;
          return lowest <= built - 0.05 ? 1 : -1;
        },
      },
    },
  ],
});
