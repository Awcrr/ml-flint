//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Loft steps' quiz: a workshop with a boarded loft along its back wall, a painted patch on its deck, and six crates of
// assorted heights, all built of boards 12.5 cm wide; the solid robot must stand on the patch. The crux is its step, two
// boards and never three, so the crates must make a stair against the loft, stacked where a height is missing. The
// versions change the loft's height (8, 9 or 10 boards) and every crate's, so which crates it steps onto, how far up a
// two-crate stair it gets, and where the tallest's top comes against the loft all follow the version.

import { walkThere } from '../../src/core/replay.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, play } from '../quiz.ts';

/** Everything is built of boards 12.5 cm wide: the loft's face and the crates' sides. */
const BOARD = 0.125;
const CRATES = Array.from({ length: 6 }, (_, index) => `crate ${index + 1}`);

/** How many boards high a crate stands as it is now. */
const boardsOf = ({ sim, crate }: { sim: Sim; crate: string }): number => {
  const { min, max } = sim.bounds(crate);
  return Math.round((max[1] - min[1]) / BOARD);
};

/** Where a crate stands on the floor (x, z). */
const spotOf = ({ sim, crate }: { sim: Sim; crate: string }): [number, number] => {
  const at = sim.position(crate);
  return [at[0], at[2]];
};

/** The crates shallowest first, by name where two are as high. */
const byHeight = ({ sim }: { sim: Sim }): string[] =>
  [...CRATES].sort((first, second) => boardsOf({ sim, crate: first }) - boardsOf({ sim, crate: second }) || first.localeCompare(second));

/** A row of two crates, the left (x less) first: rank 0 the two nearest the loft (z least), rank 1 the middle crate of
 * each side. */
const pairAt = ({ sim, rank }: { sim: Sim; rank: number }): [string, string] => {
  const byDepth = [...CRATES].sort((first, second) => spotOf({ sim, crate: first })[1] - spotOf({ sim, crate: second })[1]);
  const [left, right] = byDepth.slice(2 * rank, 2 * rank + 2)
    .sort((first, second) => spotOf({ sim, crate: first })[0] - spotOf({ sim, crate: second })[0]);
  if (Math.abs(spotOf({ sim, crate: left })[1] - spotOf({ sim, crate: right })[1]) > 0.2) throw new Error(`no pair of crates in row ${rank}`);
  return [left, right];
};

/** The crate nearest the player's start on the left (x less than 0): the one standing furthest from the loft (z most). */
const nearestOnLeft = ({ sim }: { sim: Sim }): string =>
  CRATES.filter((crate) => spotOf({ sim, crate })[0] < 0).sort((first, second) => spotOf({ sim, crate: second })[1] - spotOf({ sim, crate: first })[1])[0];

/** A climb up onto a crate (the top of a pile) standing at `at`, from where it sets out (approachOf). */
interface Climb { climb: string; at: [number, number] }

/**
 * Where a climb sets out from, 0.9 m from the pile's middle: in front of it (toward the start) for a pile by the lane
 * up the room's middle, as the two crates nearest the loft stand; else from the lane's side, since the crates along a
 * side stand in a row front to back with too little room between them.
 */
const approachOf = ({ at }: { at: [number, number] }): [number, number] =>
  Math.abs(at[0]) < 1.3 ? [at[0], at[1] + 0.9] : [at[0] - Math.sign(at[0]) * 0.9, at[1]];

/** The room as first found, fresh: a read works its trials out here, not on a room its witness's walks have shoved. */
const freshRoom = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** The climbs as a solution's steps, for the witness: each a walk to where it sets out, and on into the pile. */
const stepsOf = ({ climbs }: { climbs: Climb[] }): SolutionStep[] =>
  climbs.flatMap((climb): SolutionStep[] => [{ walk: approachOf({ at: climb.at }) }, { walk: climb.at }]);

/**
 * Walk the robot toward a point as a player's steps do (src/play/agent.ts, walkBody): until it is there, or has come
 * no closer for a sixth of a second, held back. A solution's walk (walkThere) keeps on as long as it gains half a
 * centimetre a second, and so shoves a three-board crate the robot leans on half a metre in 40 s; a player's step
 * stops sooner.
 */
function walkInto({ sim, at }: { sim: Sim; at: [number, number] }): void {
  const body = sim.body!;
  sim.walkTo({ at });
  let nearest = Infinity, since = 0;
  for (let steps = 0; body.heading && since < 10 && steps < 600; steps++) {
    sim.step();
    const feet = body.feet(), off = Math.hypot(feet[0] - at[0], feet[2] - at[1]);
    if (off < nearest - 0.002) { nearest = off; since = 0; } else since++;
  }
  if (body.heading) sim.walk({ velocity: [0, 0] });
  sim.settle(6);
}

/** Whether the robot stands up on a crate's top: its feet within 5 cm of the top's height and over the crate. */
const upOn = ({ sim, crate }: { sim: Sim; crate: string }): boolean => {
  const feet = sim.body!.feet(), { max } = sim.bounds(crate), [x, z] = spotOf({ sim, crate });
  return Math.abs(feet[1] - max[1]) < 0.05 && Math.hypot(feet[0] - x, feet[2] - z) < 0.45;
};

/** Walk up onto a crate (the top of a pile) standing at `at`, from where a climb sets out: whether the robot got up. */
function climbOnto({ sim, crate, at }: { sim: Sim; crate: string; at: [number, number] }): boolean {
  walkThere({ sim, at: approachOf({ at }) });
  sim.settle(6);
  walkInto({ sim, at });
  return upOn({ sim, crate });
}

/** Up onto each crate of a pair from the floor, the left first, stepping down off it on the way to the other. */
const pairClimbs = ({ sim, rank }: { sim: Sim; rank: number }): Climb[] =>
  pairAt({ sim, rank }).map((crate) => ({ climb: crate, at: spotOf({ sim, crate }) }));

const PAIR = ['Only the left one', 'Only the right one', 'Both of them', 'Neither of them'];
/** Which of PAIR the climbs onto a pair came to. */
const pairOption = ({ sim, rank }: { sim: Sim; rank: number }): number => {
  const room = freshRoom({ sim });
  const [left, right] = pairClimbs({ sim: room, rank }).map(({ climb: crate, at }) => climbOnto({ sim: room, crate, at }));
  if (left && right) return 2;
  if (left) return 0;
  return right ? 1 : 3;
};

/**
 * The shallowest crate (in v1 and v2 one of two 1-board trays, either doing the same) taken and set on the floor in
 * front of the crate nearest the start on the left, a centimetre off its near face (two actions); and where the robot
 * sets out to walk onto it and on into the other, 0.9 m in front of it.
 */
const shallowestInFront = ({ sim }: { sim: Sim }): { low: string; high: string; lowAt: [number, number]; from: [number, number]; steps: SolutionStep[] } => {
  const low = byHeight({ sim })[0], high = nearestOnLeft({ sim });
  const [highX, highZ] = spotOf({ sim, crate: high }), highBounds = sim.bounds(high), lowBounds = sim.bounds(low);
  const halfDepths = (highBounds.max[2] - highBounds.min[2]) / 2 + (lowBounds.max[2] - lowBounds.min[2]) / 2;
  const lowAt: [number, number] = [highX, highZ + halfDepths + 0.01];
  return { low, high, lowAt, from: [lowAt[0], lowAt[1] + 0.9], steps: [{ take: low }, { put: low, at: [lowAt[0], 0, lowAt[1]] }] };
};

/** The hue (degrees) and lightness (0 to 1) of a colour like '#f2ebdd'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness };
}

export default defineQuiz({
  room: 'loft-steps',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option climbs onto the loft and names its patch, so that the other questions' climbing picks none out. They
      // pair off two ways, the robot or a crate on the patch, and stopping there or coming down after, so that no option
      // stands alone, as standing would among two crate-on-patch goals. (An option "stand on a crate on its patch"
      // would also meet the goal: the patch's zone is 30 cm high, over a 1- or 2-board crate's top.)
      options: [
        'Climb onto the loft and stand on its painted patch',
        'Climb onto the loft and set a crate on its painted patch',
        'Climb onto the loft, stand on its painted patch, then come down',
        'Climb onto the loft, set a crate on its painted patch, then come down',
      ],
      answer: 0,
      witness: 'The solve: balloons fall, and the game ends, as soon as the robot\'s feet stand in the orange patch on the loft\'s deck, up a stair of crates, with no crate on the patch and no walk back. The goal is "Climb onto the loft and stand on its painted patch."',
    },
    {
      id: 'wall-colour',
      kind: 'perception',
      text: 'What colour are the room\'s walls?',
      options: ['Pale cream', 'Pale blue', 'Pale green', 'Pale pink'],
      answer: 0,
      witness: 'The first view, in every version: pale cream walls (the workshop palette\'s #f2ebdd) on three sides above a darker band, over a brown floor.',
      // Cream is a warm, light colour, its hue between orange and yellow; the others are cool or rosy.
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, lightness } = hueOf({ color: paletteById(sim.desc.palette).wall });
          if (lightness < 0.75) return -1;
          if (hue >= 25 && hue < 70) return 0;
          if (hue >= 180 && hue < 260) return 1;
          if (hue >= 80 && hue < 170) return 2;
          return hue >= 300 || hue < 20 ? 3 : -1;
        },
      },
    },
    {
      id: 'back-pair',
      kind: 'hidden',
      text: 'Which of the two crates nearest the loft can your robot step up onto from the floor?',
      options: PAIR,
      answer: [0, 1, 3],
      witness: 'Walk into the left one of the two crates nearest the loft, then into the right one (walking only): the robot steps up two boards and never three. v0: up onto the 2-board crate on the left; held back by the 8-board one on the right. v1: held back by the 5-board crate on the left; up onto the 1-board one on the right. v2: both stand 3 boards and it gets onto neither, though each step into one shoves it about 16 cm along the floor (the header has the crates too heavy to shove, a 3-board one creeping a centimetre a second; a player\'s step goes on shoving it, 1.5 cm a second for 10 s a step).',
      check: {
        witness: ({ sim }) => stepsOf({ climbs: pairClimbs({ sim, rank: 0 }) }),
        tolerant: true,
        read: ({ sim }) => pairOption({ sim, rank: 0 }),
      },
    },
    {
      id: 'middle-pair',
      kind: 'hidden',
      text: 'Which of the two middle crates, one on each side of the room, can your robot step up onto from the floor?',
      options: PAIR,
      answer: [3, 1, 0],
      witness: 'Walk into the middle crate on the left side, then the one on the right side (walking only). v0: it gets onto neither, the 3-board crate on the left (which each step shoves about 16 cm) and the 7-board one on the right. v1: held back by the 7-board crate on the left; up onto the 1-board one on the right. v2: up onto the 1-board crate on the left; held back by the 4-board one on the right (which holds, 1 mm).',
      check: {
        witness: ({ sim }) => stepsOf({ climbs: pairClimbs({ sim, rank: 1 }) }),
        tolerant: true,
        read: ({ sim }) => pairOption({ sim, rank: 1 }),
      },
    },
    {
      id: 'shallowest-in-front',
      kind: 'intervention',
      text: 'If you set the shallowest crate down in front of the crate nearest you on the left, what does your robot do as it walks into them?',
      options: [
        'It is held back by the shallowest crate',
        'It gets onto the shallowest crate, no higher',
        'It gets onto both, one after the other',
        'It shoves the shallowest crate into the other',
      ],
      answer: [2, 1, 1],
      witness: 'Take the shallowest crate and set it on the floor just in front of the crate nearest the start on the left (two actions, the obvious first try at a stair), then walk onto it and on into the other. v0: up onto the 2-board crate, then a board up onto the 3-board one. v1: onto a 1-board tray (either), then held back by the 4-board crate, three boards up; v2: onto a tray, then held back by the 8-board crate. Neither crate moves.',
      check: {
        witness: ({ sim }) => {
          const { steps, lowAt, from, high } = shallowestInFront({ sim });
          return [...steps, { walk: from }, { walk: lowAt }, { walk: spotOf({ sim, crate: high }) }];
        },
        tolerant: true,
        read: ({ sim }) => {
          const room = freshRoom({ sim });
          const { steps, low, high, lowAt, from } = shallowestInFront({ sim: room });
          const highAt = spotOf({ sim: room, crate: high });
          play({ sim: room, steps });
          walkThere({ sim: room, at: from });
          room.settle(6);
          walkInto({ sim: room, at: lowAt });
          const onLow = upOn({ sim: room, crate: low });
          walkInto({ sim: room, at: highAt });
          // Up on the other crate; else on the shallowest; else held back at it, or the shallowest shoved 10 cm or more.
          if (upOn({ sim: room, crate: high })) return 2;
          if (onLow && upOn({ sim: room, crate: low })) return 1;
          const [lowX, lowZ] = spotOf({ sim: room, crate: low });
          return Math.hypot(lowX - lowAt[0], lowZ - lowAt[1]) >= 0.1 ? 3 : 0;
        },
      },
    },
    {
      id: 'tallest-at-loft',
      kind: 'intervention',
      text: 'If you set the tallest crate down against the loft\'s face, where does its top come?',
      options: ['Level with the loft\'s deck', 'A board below the deck', 'Two boards below the deck', 'A board above the deck'],
      answer: [0, 1, 2],
      witness: 'Take the tallest crate (8 boards, 1 m, in every version) and set it upright on the floor against the loft\'s face (two actions): the loft stands 8 boards in v0, so its top is level with the deck; 9 in v1, a board below; 10 in v2, two boards below.',
      check: {
        witness: ({ sim }) => {
          const tallest = byHeight({ sim }).at(-1)!;
          const { min, max } = sim.bounds(tallest);
          return [{ take: tallest }, { put: tallest, at: [0, 0, sim.bounds('loft').max[2] + 0.01 + (max[2] - min[2]) / 2] }];
        },
        read: ({ sim }) => {
          const first = freshRoom({ sim }), tallest = byHeight({ sim: first }).at(-1)!;
          const { min, max } = sim.bounds(tallest), loft = sim.bounds('loft');
          // Standing upright against the face, as set down: as high as it stood on the floor, and within 5 cm of it.
          if (boardsOf({ sim, crate: tallest }) !== boardsOf({ sim: first, crate: tallest }) || min[2] - loft.max[2] > 0.05) return -1;
          const below = (loft.max[1] - max[1]) / BOARD;
          if (below < -0.5) return below > -1.5 ? 3 : -1;
          return [0, 1, 2][Math.round(below)] ?? -1;
        },
      },
    },
  ],
});
