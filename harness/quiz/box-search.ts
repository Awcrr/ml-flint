//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Box search's quiz: eight boxes, alike and shut, round a tray, three holding a brass ball against an iron plate; one
// cord over the ceiling joins every lid, so opening a lid pulls the open one shut, and a plate lifted in an open box lets
// its ball out down a channel to the tray. The crux is keeping track of the boxes searched, since shut they look alike.
// The versions change where the boxes stand and which three hold a ball, so which of the boxes nearest you on your left
// and on your right holds one, and which of the two boxes standing closest together does, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { paletteById, shade } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, type Motion } from '../quiz.ts';

const BOX_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8];
const boxBody = ({ box }: { box: number }): string => `box ${box}`;
const lidBody = ({ box }: { box: number }): string => `lid of box ${box}`;
const lidHandle = ({ box }: { box: number }): string => `lid ${box}`;
const gateHandle = ({ box }: { box: number }): string => `gate ${box}`;
/** The brass balls, by the room's names for them. */
const ballsOf = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies.filter((body) => body.id.startsWith('ball ')).map((body) => body.id);

// A box is 50 cm by 42, its body's origin the middle of its floor; a ball on its shelf rests 25 to 30 cm up, within
// 10 cm of the middle across the floor, and one in the duct under the shelf lower than 20 cm.
const IN_BOX = 0.3, SHELF_LOW = 0.2, BOX_TOP = 0.45;
/** An open lid stands at 70 degrees, a shut one within a degree of shut. */
const OPEN_DEGREES = 30;

/** How far apart two points are across the floor. */
const across = ({ from, to }: { from: Vec3; to: Vec3 }): number => Math.hypot(from[0] - to[0], from[2] - to[2]);

/**
 * Where a point is as the player first stands, facing the tray: how far to the right of the line of sight (negative to
 * the left) and how far ahead, from the room's spawn and the point it looks at.
 */
function asFirstSeen({ sim, at }: { sim: Sim; at: Vec3 }): { right: number; ahead: number; distance: number } {
  const { at: [spawnX, spawnZ], look } = sim.desc.spawn;
  const lookLength = Math.hypot(look[0] - spawnX, look[2] - spawnZ);
  const forward = [(look[0] - spawnX) / lookLength, (look[2] - spawnZ) / lookLength];
  // Facing -z, the right hand is +x: the right is the forward turned a quarter clockwise seen from above.
  const rightward = [-forward[1], forward[0]];
  const offset = [at[0] - spawnX, at[2] - spawnZ];
  return {
    right: offset[0] * rightward[0] + offset[1] * rightward[1],
    ahead: offset[0] * forward[0] + offset[1] * forward[1],
    distance: Math.hypot(offset[0], offset[1]),
  };
}

/** The brass balls in a box now, on its shelf or anywhere inside it, by where they are. */
const ballsInBox = ({ sim, box }: { sim: Sim; box: number }): string[] => ballsOf({ sim }).filter((ball) => {
  const at = sim.position(ball);
  return across({ from: at, to: sim.position(boxBody({ box })) }) < IN_BOX && at[1] < BOX_TOP;
});

/** The ball a box holds as the room is built, or null for an empty box: by where each ball was built. */
const ballBuiltIn = ({ sim, box }: { sim: Sim; box: number }): string | null => sim.desc.bodies.find((body) =>
  body.id.startsWith('ball ') && across({ from: body.at, to: sim.position(boxBody({ box })) }) < IN_BOX)?.id ?? null;

/** Whether a box's lid has opened over a witness: turned visibly far from shut, where it was as first found. */
const lidOpened = ({ motion, box }: { motion: Motion; box: number }): boolean => motion.get(lidBody({ box }))!.degrees > OPEN_DEGREES;

/** The box nearest the player's start of those on one side of it, left or right, as it first faces the tray. */
function nearestOnSide({ sim, side }: { sim: Sim; side: 'left' | 'right' }): number {
  const onSide = BOX_NUMBERS.map((box) => ({ box, ...asFirstSeen({ sim, at: sim.position(boxBody({ box })) }) }))
    .filter((seen) => (side === 'left' ? seen.right < 0 : seen.right > 0));
  return onSide.reduce((nearest, seen) => (seen.distance < nearest.distance ? seen : nearest)).box;
}

/** The two boxes nearest the player's start, nearest first. */
function twoNearest({ sim }: { sim: Sim }): [number, number] {
  const byDistance = BOX_NUMBERS.map((box) => ({ box, distance: asFirstSeen({ sim, at: sim.position(boxBody({ box })) }).distance }))
    .sort((first, second) => first.distance - second.distance);
  return [byDistance[0].box, byDistance[1].box];
}

/** The two boxes that stand closest together (about 80 cm apart, middle to middle, where the next closest are a metre
 * and more), left one first as the player first sees them: by the bearing from its start, left of the line of sight
 * the more negative. */
function closestPair({ sim }: { sim: Sim }): { left: number; right: number } {
  let best = { first: 0, second: 0, apart: Infinity };
  for (const first of BOX_NUMBERS) {
    for (const second of BOX_NUMBERS.filter((other) => other > first)) {
      const apart = across({ from: sim.position(boxBody({ box: first })), to: sim.position(boxBody({ box: second })) });
      if (apart < best.apart) best = { first, second, apart };
    }
  }
  const bearing = ({ box }: { box: number }): number => {
    const seen = asFirstSeen({ sim, at: sim.position(boxBody({ box })) });
    return Math.atan2(seen.right, seen.ahead);
  };
  return bearing({ box: best.first }) < bearing({ box: best.second })
    ? { left: best.first, right: best.second }
    : { left: best.second, right: best.first };
}

/** The box holding a ball nearest the player's start. */
function nearestBallBox({ sim }: { sim: Sim }): number {
  const holding = BOX_NUMBERS.filter((box) => ballBuiltIn({ sim, box }) !== null)
    .map((box) => ({ box, distance: asFirstSeen({ sim, at: sim.position(boxBody({ box })) }).distance }));
  return holding.reduce((nearest, seen) => (seen.distance < nearest.distance ? seen : nearest)).box;
}

/** The hue (degrees) and lightness (0 to 1, the mean of the largest and smallest channel) of a colour like '#823e35'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'box-search',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option a place for the three balls, so that the other questions, all about the balls, pick none out; and
      // the tray named by where it is, the middle of the room, not as a tray, which alone of the places is a vessel.
      options: [
        'Get the three brass balls to the middle of the room',
        'Get the three brass balls together into one box',
        'Get the three brass balls out to the door behind you',
        'Get the three brass balls to the corner with the weight',
      ],
      answer: 0,
      witness: 'The solve: each ball\'s box opened and its plate lifted, the ball rolls down its channel into the tray in the middle of the room, and balloons fall when the third is in. The goal is "Get the three brass balls into the tray."',
    },
    {
      id: 'handle-colour',
      kind: 'perception',
      text: 'What colour are the handles on the boxes\' lids?',
      // No option copies another question's words ("brass yellow" did, and read as a lure), and bright yellow, as often
      // a colour for parts you work as dark red is, stands beside it.
      options: ['Dark red', 'Black', 'Bright yellow', 'Pale green'],
      answer: 0,
      witness: 'The first view, in every version: a dark red bar on two posts along the edge of each lid that faces the tray (the page draws a handle in the palette\'s worked colour darkened, #823e35 in the orchard palette).',
      check: {
        witness: [],
        read: ({ sim }) => {
          // As src/view/scene.ts draws every handle: the palette's worked colour, 35% darker.
          const { hue, lightness } = hueOf({ color: shade(paletteById(sim.desc.palette).worked, -0.35) });
          if (lightness < 0.12) return 1;
          if (hue >= 40 && hue <= 65) return 2;
          if (hue >= 90 && hue <= 160) return 3;
          return (hue >= 345 || hue <= 20) && lightness < 0.5 ? 0 : -1;
        },
      },
    },
    {
      id: 'two-lids',
      kind: 'wiring',
      // Asked as "can you", with the two ways lids held to one open at a time could go (the second held shut, or the
      // first pulled shut) put alike, so that knowing the trope of one open at a time does not say which.
      text: 'If you open one box\'s lid, can you then open another box\'s?',
      options: [
        'Yes, and the first lid falls shut',
        'No: it stays shut while the first is open',
        'Yes, and the first lid stays open',
        'Yes, but then both lids fall shut',
      ],
      answer: 0,
      witness: 'Two clicks, on the lids of the two boxes nearest the start: the first opens to 70 degrees, and as the second opens it winds the one cord off the first\'s drum, which falls shut within a second; the second stands open.',
      check: {
        witness: ({ sim }) => twoNearest({ sim }).map((box) => ({ click: lidHandle({ box }), times: 1 })),
        read: ({ sim, motion }) => {
          const [first, second] = twoNearest({ sim });
          // That the first did open, before the second was clicked: the same click on a fresh room.
          const alone = atStart({ sim: new Sim(sim.desc) });
          if (!lidOpened({ motion: play({ sim: alone, steps: [{ click: lidHandle({ box: first }), times: 1 }] }), box: first })) return -1;
          const firstOpen = lidOpened({ motion, box: first }), secondOpen = lidOpened({ motion, box: second });
          if (secondOpen) return firstOpen ? 2 : 0;
          return firstOpen ? 1 : 3;
        },
      },
    },
    {
      id: 'lift-plate',
      kind: 'intervention',
      text: 'If you open a box that holds a ball and lift the iron plate inside it, what does the ball do?',
      // Each option what a frame shows: the ball still there, gone from sight inside, gone out of the box, or up with
      // the plate. No side of the box is named (a front facing the middle would point to the goal's answer), nor the
      // shelf (which would tell that the plate holds the ball on it).
      options: [
        'It stays where it lay, in the box',
        'It drops out of sight, and stays in the box',
        'It comes out of the box, and rolls away',
        'It rises with the plate, and stays on it',
      ],
      answer: 2,
      witness: 'Two clicks, the lid of the ball\'s box nearest the start and then its plate: the plate lifts 8 cm, the ball rolls back under it, drops through the slot in the shelf, runs forward down the duct and out of the hatch at the foot of the box\'s front, and down its channel into the tray, in 3.5 to 6.5 s.',
      check: {
        witness: ({ sim }) => {
          const box = nearestBallBox({ sim });
          return [{ click: lidHandle({ box }), times: 1 }, { click: gateHandle({ box }), times: 1 }];
        },
        read: ({ sim }) => {
          const box = nearestBallBox({ sim });
          const ball = ballBuiltIn({ sim, box })!;
          const home = sim.desc.bodies.find((body) => body.id === ball)!.at;
          const at = sim.position(ball), fromBox = across({ from: at, to: sim.position(boxBody({ box })) });
          // Out of the box, at least 10 cm clear of where its walls are (it ends in the tray, a metre and more off).
          if (fromBox >= IN_BOX + 0.1) return 2;
          if (fromBox >= IN_BOX) return -1;
          if (at[1] < SHELF_LOW) return 1;
          if (at[1] > home[1] + SEEN.metres) return 3;
          return Math.hypot(at[0] - home[0], at[1] - home[1], at[2] - home[2]) < SEEN.metres ? 0 : -1;
        },
      },
    },
    {
      id: 'nearest-two-hold',
      kind: 'hidden',
      // Asked of the nearest box on each side, left, right, both or neither, not as a count of the balls in one: with
      // three balls one to a box, a count is none or one, and "one" read as the likelier answer of a question asked.
      text: 'Which holds a brass ball: the box nearest you on your left as you start, or the one nearest on your right?',
      options: ['The one on the left', 'The one on the right', 'Both of them', 'Neither of them'],
      answer: [0, 0, 3],
      witness: 'Two clicks, on the lids of the nearest box on the left of the first view (box 5 in v0 and v2, box 6 in v1) and of the nearest on the right (box 4 in v0 and v2, box 5 in v1), one after the other, and a look into each from the tray side as it stands open: the left one holds a ball in v0 and v1, neither does in v2.',
      check: {
        witness: ({ sim }) => [
          { click: lidHandle({ box: nearestOnSide({ sim, side: 'left' }) }), times: 1 },
          { click: lidHandle({ box: nearestOnSide({ sim, side: 'right' }) }), times: 1 },
        ],
        read: ({ sim, motion }) => {
          const left = nearestOnSide({ sim, side: 'left' }), right = nearestOnSide({ sim, side: 'right' });
          // Each opened in turn (the first is shut again by the second), so each was seen into; a ball stays on its
          // shelf when its lid opens and shuts.
          const alone = atStart({ sim: new Sim(sim.desc) });
          if (!lidOpened({ motion: play({ sim: alone, steps: [{ click: lidHandle({ box: left }), times: 1 }] }), box: left })) return -1;
          if (!lidOpened({ motion, box: right })) return -1;
          const inLeft = ballsInBox({ sim, box: left }).length > 0, inRight = ballsInBox({ sim, box: right }).length > 0;
          if (inLeft && inRight) return 2;
          if (inLeft) return 0;
          return inRight ? 1 : 3;
        },
      },
    },
    {
      id: 'close-pair-holds',
      kind: 'hidden',
      text: 'Seen from where you start, which of the two boxes standing closest together holds a brass ball?',
      options: ['The one on the left', 'The one on the right', 'Both of them', 'Neither of them'],
      answer: [0, 1, 1],
      witness: 'Two clicks, on the lids of the two boxes some 80 cm apart (far left in v0, right in v1, straight ahead beyond the tray in v2), one after the other: the left one holds the ball in v0 (boxes 7 and 8), the right one in v1 (3 and 4) and v2 (7 and 8).',
      check: {
        witness: ({ sim }) => {
          const { left, right } = closestPair({ sim });
          return [{ click: lidHandle({ box: left }), times: 1 }, { click: lidHandle({ box: right }), times: 1 }];
        },
        read: ({ sim, motion }) => {
          const { left, right } = closestPair({ sim });
          // Each opened in turn (the first is shut again by the second), so each was seen into; a ball stays on its
          // shelf when its lid opens and shuts.
          const alone = atStart({ sim: new Sim(sim.desc) });
          if (!lidOpened({ motion: play({ sim: alone, steps: [{ click: lidHandle({ box: left }), times: 1 }] }), box: left })) return -1;
          if (!lidOpened({ motion, box: right })) return -1;
          const inLeft = ballsInBox({ sim, box: left }).length > 0, inRight = ballsInBox({ sim, box: right }).length > 0;
          if (inLeft && inRight) return 2;
          if (inLeft) return 0;
          return inRight ? 1 : 3;
        },
      },
    },
  ],
});
