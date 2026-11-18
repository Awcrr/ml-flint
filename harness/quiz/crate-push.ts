//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crate push's quiz: a yard of low walls of pale boxes in a workshop hall, three wooden crates and three painted
// squares; Sokoban with the robot's body, which pushes a crate it walks into and cannot step onto a crate or a wall.
// The crux is that a push cannot be taken back: a crate against a wall goes only along it, the robot needs room behind
// a crate to push it, and a crate stops at the next crate in its way. The versions are three layouts of the yard, so
// what the crate nearest the start on the right does pushed toward the hall's back, left or right wall follows them.

import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { walkBody } from '../../src/play/agent.ts';
import { paletteById } from '../../src/view/style.ts';
import { defineQuiz, tryPlay, visiblyMoved, type Motion } from '../quiz.ts';

const CRATES = ['crate 1', 'crate 2', 'crate 3'];
/** How far behind a crate's middle the robot's middle stands as it pushes (its radius, the crate's half width and the
 * gap between, as the room's solution walks). */
const REACH = 0.56;
/** A crate's side: 50 cm every way. */
const CRATE = 0.5;

/** A cell of the yard's grid: its column (x, left to right) and row (z, back to front). */
type Cell = [number, number];
/** A way across the yard, in cells: toward the hall's back wall is -z, toward its left wall -x and its right wall +x. */
type Way = [number, number];
const BACK: Way = [0, -1], LEFT: Way = [-1, 0], RIGHT: Way = [1, 0];
const WAYS: Way[] = [[0, -1], [0, 1], [-1, 0], [1, 0]];

/** The yard as built: the size of its cells, where cell (0, 0) is, and which cells hold a fixed box of its low walls,
 * read from the yard's own boxes (each a cell square, under its lid, which is drawn only). */
interface Grid { size: number; origin: [number, number]; walls: Set<string> }
const keyOf = ([column, row]: Cell): string => `${column},${row}`;
function gridOf({ sim }: { sim: Sim }): Grid {
  const yard = sim.desc.bodies.find((body) => body.id === 'yard')!;
  const boxes = yard.parts.filter((part) => !part.visualOnly && part.shape.kind === 'box');
  const size = (boxes[0].shape as { size: [number, number, number] }).size[0];
  const origin: [number, number] = [Math.min(...boxes.map((box) => box.at[0])), Math.min(...boxes.map((box) => box.at[2]))];
  const walls = new Set(boxes.map((box) => keyOf([Math.round((box.at[0] - origin[0]) / size), Math.round((box.at[2] - origin[1]) / size)])));
  return { size, origin, walls };
}
const centreOf = ({ grid, cell }: { grid: Grid; cell: Cell }): [number, number] =>
  [grid.origin[0] + cell[0] * grid.size, grid.origin[1] + cell[1] * grid.size];
const cellAt = ({ grid, at }: { grid: Grid; at: [number, number] }): Cell =>
  [Math.round((at[0] - grid.origin[0]) / grid.size), Math.round((at[1] - grid.origin[1]) / grid.size)];
const step = ({ cell, way, times = 1 }: { cell: Cell; way: Way; times?: number }): Cell => [cell[0] + way[0] * times, cell[1] + way[1] * times];
const crateCell = ({ sim, grid, crate }: { sim: Sim; grid: Grid; crate: string }): Cell => {
  const at = sim.position(crate);
  return cellAt({ grid, at: [at[0], at[2]] });
};
const robotCell = ({ sim, grid }: { sim: Sim; grid: Grid }): Cell => {
  const feet = sim.body!.feet();
  return cellAt({ grid, at: [feet[0], feet[2]] });
};
/** Whether the robot can stand in a cell as the yard stands now: no wall box there and no crate. */
const open = ({ sim, grid, cell }: { sim: Sim; grid: Grid; cell: Cell }): boolean =>
  !grid.walls.has(keyOf(cell)) && !CRATES.some((crate) => keyOf(crateCell({ sim, grid, crate })) === keyOf(cell));

/** The robot's way over the floor to a cell, round the walls and the crates where they stand, breadth first: the walks
 * to each cell where it turns, and to the last; null where there is none. */
function routeTo({ sim, grid, to }: { sim: Sim; grid: Grid; to: Cell }): SolutionStep[] | null {
  const from = robotCell({ sim, grid });
  const came = new Map<string, Cell | null>([[keyOf(from), null]]);
  const queue: Cell[] = [from];
  for (let head = 0; head < queue.length && !came.has(keyOf(to)); head++) {
    for (const way of WAYS) {
      const next = step({ cell: queue[head], way });
      if (came.has(keyOf(next)) || !open({ sim, grid, cell: next })) continue;
      came.set(keyOf(next), queue[head]);
      queue.push(next);
    }
  }
  if (!came.has(keyOf(to))) return null;
  const path: Cell[] = [];
  for (let cell: Cell | null = to; cell; cell = came.get(keyOf(cell)) ?? null) path.unshift(cell);
  const turns = path.filter((cell, index) => index > 0 && (index === path.length - 1
    || path[index + 1][0] - cell[0] !== cell[0] - path[index - 1][0] || path[index + 1][1] - cell[1] !== cell[1] - path[index - 1][1]));
  return turns.map((cell) => ({ walk: centreOf({ grid, cell }) }));
}

/** Where a body was built, before anything moved it (x, z). */
const builtAt = ({ sim, body }: { sim: Sim; body: string }): [number, number] => {
  const at = sim.desc.bodies.find((candidate) => candidate.id === body)!.at;
  return [at[0], at[2]];
};

/**
 * The crate nearest the robot's start on its right, as it first looks (toward the room's spawn point), from where the
 * crates were built: the only crate right of the view in v0 and v1, the nearer of two in line in v2.
 */
function nearestOnRight({ sim }: { sim: Sim }): string {
  const { at, look } = sim.desc.spawn;
  const ahead = [look[0] - at[0], look[2] - at[1]];
  const right = [-ahead[1], ahead[0]];
  const onRight = CRATES.map((crate) => {
    const [x, z] = builtAt({ sim, body: crate });
    return { crate, side: (x - at[0]) * right[0] + (z - at[1]) * right[1], distance: Math.hypot(x - at[0], z - at[1]) };
  }).filter(({ side }) => side > 0).sort((first, second) => first.distance - second.distance);
  return onRight[0].crate;
}

/**
 * The walks that push a crate a cell the given way, from the room as first found: round to the cell behind it and on;
 * or, where the cell behind it cannot be stood in, round to the nearest open cell beside that one and on into it, which
 * the room holds back.
 */
function pushWalks({ sim, crate, way }: { sim: Sim; crate: string; way: Way }): SolutionStep[] {
  const grid = gridOf({ sim });
  const cell = crateCell({ sim, grid, crate });
  const behind = step({ cell, way, times: -1 });
  const there = open({ sim, grid, cell: behind }) ? routeTo({ sim, grid, to: behind }) : null;
  if (there) {
    const [x, z] = centreOf({ grid, cell: step({ cell, way }) });
    return [...there, { walk: [x - way[0] * REACH, z - way[1] * REACH] }];
  }
  const beside = WAYS.map((side) => step({ cell: behind, way: side }))
    .filter((candidate) => open({ sim, grid, cell: candidate }))
    .map((candidate) => routeTo({ sim, grid, to: candidate }))
    .filter((walks): walks is SolutionStep[] => walks !== null)
    .sort((first, second) => walkedBy({ sim, walks: first }) - walkedBy({ sim, walks: second }));
  return [...beside[0], { walk: centreOf({ grid, cell: behind }) }];
}

/** Push on the way the robot faces as a player's steps do (src/play/agent.ts): 0.6 m a step, each held back once it
 * comes no closer for a sixth of a second, until a step goes nowhere. Two crates in a row creep slower than that. */
function pushOn({ sim, way }: { sim: Sim; way: Way }): void {
  for (let steps = 0; steps < 20 && walkBody({ sim, by: [way[0] * 0.6, way[1] * 0.6] }); steps++);
  sim.settle(6);
}

// Alike in form and length. "You cannot get behind it", not "there is nowhere to stand": that would say the robot
// cannot stand on the boxes, which is step-onto's answer.
const PUSHED = [
  'It barely moves before a wall stops it',
  'You cannot get behind it to push it that way',
  'It slides until another crate stops it',
  'It slides on until a wall stops it',
];
/** How far along a way a point (x, z) lies: its x or its z, signed by the way. */
const alongWay = ({ way, at }: { way: Way; at: [number, number] }): number => at[0] * way[0] + at[1] * way[1];

/**
 * Which of PUSHED a push of a crate the given way came to: the witness's walks, then pushed on as far as a player's
 * steps take it. Cannot get behind it where the crate never moved and the robot never stood behind it; barely moves
 * where it went less than 15 cm (a crate built against a wall has 7.5 cm to go); else what its leading face stands
 * against, within 5 cm: another crate's face, or a wall box's.
 */
function pushedOption({ sim, motion, crate, way }: { sim: Sim; motion: Motion; crate: string; way: Way }): number {
  const grid = gridOf({ sim });
  const start = builtAt({ sim, body: crate });
  const behind = centreOf({ grid, cell: step({ cell: cellAt({ grid, at: start }), way, times: -1 }) });
  const feet = sim.body!.feet();
  if (!visiblyMoved({ motion, body: crate }) && Math.hypot(feet[0] - behind[0], feet[2] - behind[1]) > 0.2) return 1;
  pushOn({ sim, way });
  const [x, , z] = sim.position(crate);
  const went = alongWay({ way, at: [x, z] }) - alongWay({ way, at: start });
  const front = alongWay({ way, at: [x, z] }) + CRATE / 2;
  const ahead = step({ cell: cellAt({ grid, at: [x, z] }), way });
  const wallGap = grid.walls.has(keyOf(ahead)) ? alongWay({ way, at: centreOf({ grid, cell: ahead }) }) - grid.size / 2 - front : Infinity;
  const crateGaps = CRATES.filter((other) => other !== crate).flatMap((other) => {
    const [otherX, , otherZ] = sim.position(other);
    const lateral = Math.abs(alongWay({ way: [way[1], way[0]], at: [otherX - x, otherZ - z] }));
    const gap = alongWay({ way, at: [otherX, otherZ] }) - CRATE / 2 - front;
    return lateral < 0.3 && gap > -0.1 ? [gap] : [];
  });
  if (went < 0.15) return wallGap < 0.05 ? 0 : -1;
  if (Math.min(Infinity, ...crateGaps) < 0.05) return 2;
  return wallGap < 0.05 ? 3 : -1;
}

/** How far the robot walks over walks from where it stands, in metres. */
function walkedBy({ sim, walks }: { sim: Sim; walks: SolutionStep[] }): number {
  const feet = sim.body!.feet();
  let at: [number, number] = [feet[0], feet[2]], metres = 0;
  for (const walk of walks) {
    if (!('walk' in walk)) continue;
    metres += Math.hypot(walk.walk[0] - at[0], walk.walk[1] - at[1]);
    at = walk.walk;
  }
  return metres;
}

/** The walks into a crate that has a wall box right ahead of it, from the cell behind it: the one the robot walks to
 * the least far. */
function intoStuckCrate({ sim }: { sim: Sim }): SolutionStep[] {
  const grid = gridOf({ sim });
  const tries = CRATES.flatMap((crate) => WAYS.map((way) => {
    const cell = crateCell({ sim, grid, crate });
    const behind = step({ cell, way, times: -1 });
    if (!grid.walls.has(keyOf(step({ cell, way }))) || !open({ sim, grid, cell: behind })) return null;
    const there = routeTo({ sim, grid, to: behind });
    return there && [...there, { walk: centreOf({ grid, cell }) }];
  })).filter((walks): walks is SolutionStep[] => walks !== null);
  return tries.sort((first, second) => walkedBy({ sim, walks: first }) - walkedBy({ sim, walks: second }))[0];
}

/** The walk from the start into a wall box beside its cell. */
function intoWall({ sim }: { sim: Sim }): SolutionStep[] {
  const grid = gridOf({ sim });
  const wall = WAYS.map((way) => step({ cell: robotCell({ sim, grid }), way })).find((cell) => grid.walls.has(keyOf(cell)))!;
  return [{ walk: centreOf({ grid, cell: wall }) }];
}

/** How high the robot's feet stand off the floor: up on a box or a crate is 0.4 m or more. */
const feetUp = ({ sim }: { sim: Sim }): boolean => sim.body!.feet()[1] > 0.2;

/** The hue (degrees), lightness and saturation (0 to 1, as HSL has them) of a colour like '#f2ebdd'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number; saturation: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, lightness, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness, saturation: spread / (1 - Math.abs(2 * lightness - 1)) };
};

export default defineQuiz({
  room: 'crate-push',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two by two, crates or the robot onto the squares and three or four of them, so that the Sokoban goal (crates
      // onto the marked squares) picks out two plain options, not one, as it would the one plain option among twists
      // ("then walk back", "stand on the third"). How many crates and squares there are is found by looking
      // round (the first views show at most two squares), and that the robot on a square counts for nothing by
      // stepping onto one.
      options: [
        'Push the three crates onto the three painted squares',
        'Push the four crates onto the four painted squares',
        'Walk your robot onto each of the three painted squares',
        'Walk your robot onto each of the four painted squares',
      ],
      answer: 0,
      witness: 'The solve: balloons fall when a crate stands on each of the three orange squares at once (any crate on any square); no crate starts on a square. The goal is "Push the three crates onto the three painted squares."',
    },
    {
      id: 'wall-colour',
      kind: 'perception',
      text: 'What colour are the walls of the hall?',
      // Not pale grey: the band under the cream and the yard's boxes are greyish, so grey would be half right. "Pale
      // yellow" for the cream, so that every option is pale something: "Cream" would be picked as the one not.
      options: ['Pale yellow', 'Pale blue', 'Pale green', 'Pale pink'],
      answer: 0,
      witness: 'The first view, in every version: the hall\'s two walls the robot faces fill the top of the frame, a warm cream, a pale yellow (the workshop palette\'s walls, #f2ebdd, hue 40 degrees), over a darker band.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, lightness, saturation } = hueOf({ color: paletteById(sim.desc.palette).wall });
          if (lightness < 0.6 || saturation < 0.12) return -1;
          if (hue >= 20 && hue <= 70) return 0;
          if (hue >= 180 && hue <= 260) return 1;
          if (hue >= 80 && hue <= 170) return 2;
          return hue >= 300 || hue <= 12 ? 3 : -1;
        },
      },
    },
    {
      id: 'right-crate-back',
      kind: 'intervention',
      text: 'If you push the crate nearest you on your right as you start toward the hall\'s back wall, what happens?',
      options: PUSHED,
      answer: [0, 1, 2],
      witness: 'Walk round behind the crate nearest the start on the right and push it toward the back wall (walking only). v0: it stands against the back wall, goes 7.5 cm and stops. v1: it stands in a one-box corridor along the back wall, a wall box on its near side, so the robot cannot get behind it. v2: it slides up onto the square between it and the crate in the pocket, and stops against that crate (the trap).',
      check: {
        witness: ({ sim }) => pushWalks({ sim, crate: nearestOnRight({ sim }), way: BACK }),
        tolerant: true,
        read: ({ sim, motion }) => pushedOption({ sim, motion, crate: nearestOnRight({ sim }), way: BACK }),
      },
    },
    {
      id: 'right-crate-left',
      kind: 'intervention',
      text: 'If you push the crate nearest you on your right as you start toward the hall\'s left wall, what happens?',
      options: PUSHED,
      answer: [2, 3, 0],
      witness: 'Walk round to the right of the crate nearest the start on the right and push it toward the left wall (walking only). v0: it slides three cells along the back wall and stops against the crate there. v1: it slides along the corridor by the back wall to the left wall, onto the corner square. v2: a wall box stands right beside it on the left; it goes 7.5 cm and stops.',
      check: {
        witness: ({ sim }) => pushWalks({ sim, crate: nearestOnRight({ sim }), way: LEFT }),
        tolerant: true,
        read: ({ sim, motion }) => pushedOption({ sim, motion, crate: nearestOnRight({ sim }), way: LEFT }),
      },
    },
    {
      id: 'right-crate-right',
      kind: 'intervention',
      text: 'If you push the crate nearest you on your right as you start toward the hall\'s right wall, what happens?',
      options: PUSHED,
      answer: [3, 3, 1],
      witness: 'Walk round to the left of the crate nearest the start on the right and push it toward the right wall (walking only). v0: it slides two cells along the back wall into the corner by the right wall. v1: it slides one cell along the corridor by the back wall to the right wall. v2: a wall box stands right beside it on the left, so the robot cannot get behind it to push it.',
      check: {
        witness: ({ sim }) => pushWalks({ sim, crate: nearestOnRight({ sim }), way: RIGHT }),
        tolerant: true,
        read: ({ sim, motion }) => pushedOption({ sim, motion, crate: nearestOnRight({ sim }), way: RIGHT }),
      },
    },
    {
      id: 'step-onto',
      kind: 'hidden',
      text: 'Which of these can your robot step up onto?',
      // The boxes as they look, not "the low walls": walls read as barriers, which would pick the answer blind.
      options: [
        'The pale boxes, but not the crates',
        'The crates, but not the pale boxes',
        'Both the pale boxes and the crates',
        'Neither the pale boxes nor the crates',
      ],
      answer: 3,
      witness: 'Walk into the pale box just behind the start cell, then round and into a crate with a wall box right ahead of it (walking only): the robot is held back at both, its feet on the floor. The boxes stand 40 cm and the crates 50, over the robot\'s 30 cm step.',
      check: {
        witness: ({ sim }) => intoWall({ sim }),
        tolerant: true,
        read: ({ sim }) => {
          const ontoWall = feetUp({ sim });
          // Then round from there and into a crate a wall holds, as the yard was first found: no crate has moved.
          tryPlay({ sim, steps: intoStuckCrate({ sim }) });
          const ontoCrate = feetUp({ sim });
          if (ontoWall && ontoCrate) return 2;
          if (ontoWall) return 0;
          return ontoCrate ? 1 : 3;
        },
      },
    },
  ],
});
