//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Loft maze's quiz: a hall almost filled by a maze of board walls a little over the robot's eye, a green-painted dead end
// deep in it to stand in, and in one corner a loft, up a stair from a walled pen where the robot starts and down a second
// stair, along a hall wall, to the maze's mouth. The crux is survey against route: the maze reads as a plan only from the
// loft, so the way is traced there and walked from memory. The versions change only where the green dead end lies (by
// the start, across the hall, in the middle); the way in, the first crossing and the way's long first stretch are shared.

import room from '../../src/rooms/loft-maze.ts';
import { solutionOf, variantCount } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, play } from '../quiz.ts';

type Point = [number, number];

// The way up over the loft and down to the maze's mouth is the same in every version (the room's header): the
// solution's first two walks go up the stair from the pen to the deck's front corner, the next two across the deck to
// the head of the other stair and down it to the mouth.
const UP_TO_THE_DECK: SolutionStep[] = solutionOf(room, 0).slice(0, 2);
const DOWN_TO_THE_MOUTH: SolutionStep[] = solutionOf(room, 0).slice(0, 4);

/** Where a walk step heads. */
const walkTarget = ({ step }: { step: SolutionStep }): Point => {
  if (!('walk' in step)) throw new Error(`not a walk: ${JSON.stringify(step)}`);
  return step.walk;
};

/** Where the robot stands, across the floor. */
const feetOf = ({ sim }: { sim: Sim }): Point => {
  const feet = sim.body!.feet();
  return [feet[0], feet[2]];
};

/** The green dead end's floor patch, the room's goal zone. */
const patchZone = ({ desc }: { desc: RoomDesc }) => desc.zones.find((candidate) => candidate.id === 'patch')!;
const patchOf = ({ desc }: { desc: RoomDesc }): Point => {
  const zone = patchZone({ desc });
  return [zone.at[0], zone.at[2]];
};
/** Whether the robot's feet stand inside the patch, across the floor. */
const onThePatch = ({ sim }: { sim: Sim }): boolean => {
  const zone = patchZone({ desc: sim.desc }), [feetX, feetZ] = feetOf({ sim });
  return Math.abs(feetX - zone.at[0]) <= zone.size[0] / 2 && Math.abs(feetZ - zone.at[2]) <= zone.size[2] / 2;
};

/**
 * The walk that reaches this room's green dead end: of the room's own ways (its solution in each version), the one that,
 * walked on a fresh room as first found, ends with the room solved; none where no way does.
 */
function wayToPatch({ desc }: { desc: RoomDesc }): SolutionStep[] {
  for (let version = 0; version < variantCount(room); version++) {
    const steps = solutionOf(room, version);
    const sim = atStart({ sim: new Sim(desc) });
    try { play({ sim, steps }); } catch { continue; }
    if (sim.solved) return steps;
  }
  return [];
}

/**
 * Where the robot's feet pass as it walks `steps` on a fresh room, after `before` played as usual, sampled every step of
 * the room (a read played through to rest keeps only where it ends): each walk stepped as a solution's walk is
 * (replay.ts's walkThere), held back if it comes no closer for a second. Null where one is.
 */
function feetTrack({ desc, before, steps }: { desc: RoomDesc; before: SolutionStep[]; steps: SolutionStep[] }): Vec3[] | null {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: before });
  const track: Vec3[] = [];
  for (const step of steps) {
    const target = walkTarget({ step });
    sim.walkTo({ at: target });
    let nearest = Infinity, since = 0;
    while (sim.body!.heading) {
      sim.step();
      const feet = sim.body!.feet();
      track.push(feet);
      const off = Math.hypot(feet[0] - target[0], feet[2] - target[1]);
      if (off < nearest - 0.005) { nearest = off; since = 0; }
      else if (++since > 60) return null;
    }
    sim.settle(4);
  }
  return track;
}

/** The hall's four walls, each as the axis across it (0 for x, 1 for z) and its side (-1 or 1). */
type HallWall = { axis: 0 | 1; side: -1 | 1 };
const HALL_WALLS: HallWall[] = [{ axis: 0, side: -1 }, { axis: 0, side: 1 }, { axis: 1, side: -1 }, { axis: 1, side: 1 }];
/** How far a point is from a hall wall. */
const offWall = ({ desc, point, wall }: { desc: RoomDesc; point: Point; wall: HallWall }): number =>
  desc.size[wall.axis === 0 ? 0 : 2] / 2 - wall.side * point[wall.axis];

/** Which way the robot first faces, across the floor (toward the stair), and its right, a quarter turn clockwise seen
 * from above (y up). */
function startFrame({ desc }: { desc: RoomDesc }): { start: Point; facing: Point; right: Point } {
  const start: Point = desc.spawn.at, look = desc.spawn.look;
  const ahead = Math.hypot(look[0] - start[0], look[2] - start[1]);
  const facing: Point = [(look[0] - start[0]) / ahead, (look[2] - start[1]) / ahead];
  return { start, facing, right: [-facing[1], facing[0]] };
}

/** A point so many metres ahead of where the robot starts and so many to its right, as it first faces (negative for
 * behind and left). */
const fromStart = ({ desc, ahead, right }: { desc: RoomDesc; ahead: number; right: number }): Point => {
  const frame = startFrame({ desc });
  return [
    frame.start[0] + frame.facing[0] * ahead + frame.right[0] * right,
    frame.start[1] + frame.facing[1] * ahead + frame.right[1] * right,
  ];
};

/** Where a hall wall lies as the robot first stands, in the way-along question's options' order: on its left (0),
 * behind it (1), ahead of it (2), on its right (3). */
function sideAtStart({ desc, wall }: { desc: RoomDesc; wall: HallWall }): number {
  const { facing, right } = startFrame({ desc });
  const outward: Point = wall.axis === 0 ? [wall.side, 0] : [0, wall.side];
  const dot = ({ first, second }: { first: Point; second: Point }) => first[0] * second[0] + first[1] * second[1];
  const towardFacing = dot({ first: outward, second: facing }), towardRight = dot({ first: outward, second: right });
  if (towardFacing > 0.7) return 2;
  if (towardFacing < -0.7) return 1;
  if (towardRight > 0.7) return 3;
  return towardRight < -0.7 ? 0 : -1;
}

/** The maze's cells, 1.125 m on a side (the hall's span over eight), and the middle of the cell a point is in. */
const pitchOf = ({ desc }: { desc: RoomDesc }): number => desc.size[0] / 8;
const cellMiddleOf = ({ desc, point }: { desc: RoomDesc; point: Point }): Point => {
  const pitch = pitchOf({ desc }), half = desc.size[0] / 2;
  return point.map((value) => -half + (Math.floor((value + half) / pitch) + 0.5) * pitch) as Point;
};
const COMPASS: Point[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Whether the side of a cell toward `way` (a unit step along x or z) is open: no wall stands on the grid line there (a
 * solid top over a metre high under the ceiling, or the hall's own wall). */
function openToward({ sim, middle, way }: { sim: Sim; middle: Point; way: Point }): boolean {
  const desc = sim.desc, pitch = pitchOf({ desc });
  const point: Point = [middle[0] + way[0] * pitch / 2, middle[1] + way[1] * pitch / 2];
  if (Math.abs(point[0]) >= desc.size[0] / 2 - 0.01 || Math.abs(point[1]) >= desc.size[2] / 2 - 0.01) return false;
  const top = sim.surfaceBelow(point[0], point[1], desc.size[1] - 0.01);
  return !top || top[1] < 1;
}
/** The ways on from a cell, as unit steps, but the one back the way `from` (a unit step the robot came in along). */
const waysOn = ({ sim, middle, from }: { sim: Sim; middle: Point; from: Point }): Point[] =>
  COMPASS.filter((way) => !(way[0] === -from[0] && way[1] === -from[1]) && openToward({ sim, middle, way }));

/** The direction a walk heads, snapped to the nearer of the floor's two axes. */
const snapped = ({ from, to }: { from: Point; to: Point }): Point => {
  const across = to[0] - from[0], along = to[1] - from[1];
  return Math.abs(across) >= Math.abs(along) ? [Math.sign(across), 0] : [0, Math.sign(along)];
};

/** Where the walk down the other stair ends, at the maze's mouth, and the way it comes in (down the stair). */
const MOUTH: Point = walkTarget({ step: DOWN_TO_THE_MOUTH[3] });
const DOWN_THE_STAIR: Point = snapped({ from: walkTarget({ step: DOWN_TO_THE_MOUTH[2] }), to: MOUTH });

/** The one way on from the maze's mouth, as the room is built; null where there is not exactly one. */
const wayOnFromMouth = ({ sim }: { sim: Sim }): Point | null => {
  const ways = waysOn({ sim, middle: cellMiddleOf({ desc: sim.desc, point: MOUTH }), from: DOWN_THE_STAIR });
  return ways.length === 1 ? ways[0] : null;
};

export default defineQuiz({
  room: 'loft-maze',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option goes to the green dead end, so that "it is the one place marked, so go there" picks none out: what
      // differs is whether you go into it, and whether the walk ends there.
      options: [
        'Walk into the green dead end and stand inside it',
        'Walk up to the green dead end\'s open side and look in',
        'Walk into the green dead end, then back up onto the loft',
        'Walk into the green dead end, then back out of the maze',
      ],
      answer: 0,
      witness: 'The solve: up over the loft, down the other stair and through the maze; the room is solved, and the game ends, once the robot\'s feet have stood a second on the floor inside the green-painted dead end (a patch 80 cm square in its middle), with no walk back to the loft or out of the maze. Standing outside its open side, a metre from the patch\'s middle, looking in, does nothing. The goal is "Walk to the painted patch inside the maze and stand on it."',
      check: {
        witness: ({ sim }) => wayToPatch({ desc: sim.desc }),
        read: ({ sim }) => {
          if (!sim.solved || !onThePatch({ sim })) return -1;
          // Not solved short of it: the way played to its last turn, then on toward the patch to a metre short of its
          // middle, in the passage outside the dead end's open side, looking in.
          const steps = wayToPatch({ desc: sim.desc });
          const outside = atStart({ sim: new Sim(sim.desc) });
          play({ sim: outside, steps: steps.slice(0, -1) });
          const patch = patchOf({ desc: sim.desc }), here = feetOf({ sim: outside });
          const away = Math.hypot(patch[0] - here[0], patch[1] - here[1]);
          if (away < 1.05) return -1;
          const shortOfIt: Point = [patch[0] + ((here[0] - patch[0]) / away) * 1.0, patch[1] + ((here[1] - patch[1]) / away) * 1.0];
          play({ sim: outside, steps: [{ walk: shortOfIt }] });
          return outside.solved ? 1 : 0;
        },
      },
    },
    {
      id: 'wall-to-ceiling',
      kind: 'perception',
      text: 'Do the two walls beside the stair ahead of you as you start rise all the way to the ceiling?',
      // Asked of both walls, not "which one rises", which would say that just one does; every option names both, so
      // that none stands out by its shape.
      options: [
        'The right one does, but the left one does not',
        'The left one does, but the right one does not',
        'The right one does, and so does the left one',
        'The right one does not, nor does the left one',
      ],
      answer: 0,
      witness: 'The first view, in every version: the stair rises straight ahead; the wall on the right is the hall\'s own, meeting the ceiling, and the wall on the left, between the stair and the maze, stops at 2.75 m, its dark top edge against the ceiling beyond.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const [onRight, onLeft] = [1, -1].map((side) => sideReachesCeiling({ sim, side: side as 1 | -1 }));
          if (onRight && onLeft) return 2;
          if (onRight) return 0;
          return onLeft ? 1 : 3;
        },
      },
    },
    {
      id: 'dead-end-where',
      kind: 'intervention',
      text: 'If you climb onto the loft and look out over the maze, where in the hall is the green dead end?',
      options: [
        'Close to where you started',
        'In the middle of the hall',
        'Across the hall from where you started',
        'In the hall\'s corner farthest from the loft',
      ],
      answer: [0, 2, 1],
      witness: 'Walk up the stair to the deck\'s front corner (walks only, the solution\'s first) and look out: the maze reads as a plan, its walls\' tops dark lines, and the dead end painted green shows among them. In v0 it lies toward the back wall, in the cell diagonally past the pen the robot starts in (1.6 m from the start); in v1 by the front wall, across the hall from the start (1.7 m from that wall, 6.8 m from the start); in v2 at the hall\'s middle (0.8 m from it).',
      check: {
        witness: UP_TO_THE_DECK,
        read: ({ sim }) => {
          if (sim.standing()?.on !== 'loft') return -1;
          const desc = sim.desc, patch = patchOf({ desc }), { start } = startFrame({ desc });
          // The hall wall across from the start: the one opposite the wall it starts nearest.
          const startWall = HALL_WALLS.reduce((best, wall) => (offWall({ desc, point: start, wall }) < offWall({ desc, point: start, wall: best }) ? wall : best));
          const across: HallWall = { axis: startWall.axis, side: -startWall.side as -1 | 1 };
          // The corner farthest from the loft: within 2.3 m of both the walls opposite those the loft stands against.
          const loft = sim.position('loft');
          const farWalls = HALL_WALLS.filter((wall) => Math.sign(loft[wall.axis === 0 ? 0 : 2]) === -wall.side);
          const fits = [
            Math.hypot(patch[0] - start[0], patch[1] - start[1]) < 2.5,
            Math.hypot(patch[0], patch[1]) < 1.5,
            offWall({ desc, point: patch, wall: across }) < 2.3,
            farWalls.length === 2 && farWalls.every((wall) => offWall({ desc, point: patch, wall }) < 2.3),
          ];
          const which = fits.flatMap((fit, index) => (fit ? [index] : []));
          return which.length === 1 ? which[0] : -1;
        },
      },
    },
    {
      id: 'way-into-the-maze',
      kind: 'intervention',
      text: 'If you climb onto the loft, how can you get down from it into the maze?',
      // Two options with a second stair, so that "there must be another way down" picks neither out.
      options: [
        'Down a second stair, along a hall wall',
        'Down a second stair, from its corner over the maze',
        'Back down the stair you came up',
        'Off its edge, down onto the maze',
      ],
      answer: 0,
      witness: 'One walk, the solution\'s first four steps with three tries on the way (walks only): at the start, walking back and walking left are each stopped within a step by the pen\'s board walls (the pen opens only onto the stair up, so that stair leads back to it and nowhere else); on the deck, walking on off its front corner, which juts out over the maze, is stopped by the rail; across the deck a second stair runs down along the hall\'s wall, in a stairwell, to the maze\'s mouth.',
      check: {
        witness: ({ sim }) => {
          const desc = sim.desc, start: Point = desc.spawn.at;
          const corner = walkTarget({ step: UP_TO_THE_DECK[1] }), loft = sim.position('loft');
          const out = Math.hypot(corner[0] - loft[0], corner[1] - loft[2]);
          const offTheCorner: Point = [corner[0] + ((corner[0] - loft[0]) / out) * 2, corner[1] + ((corner[1] - loft[2]) / out) * 2];
          return [
            { walk: fromStart({ desc, ahead: -3.5, right: 0 }) }, { walk: start },
            { walk: fromStart({ desc, ahead: 0, right: -2 }) }, { walk: start },
            ...UP_TO_THE_DECK, { walk: offTheCorner }, ...DOWN_TO_THE_MOUTH.slice(2),
          ];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          const desc = sim.desc;
          // The rail let the robot off the deck's corner: off its edge it goes.
          if (!refused.includes(6)) return 3;
          // A pen open behind or to the left: the stair up would lead into the maze too.
          if (!refused.includes(0) || !refused.includes(2)) return 2;
          if (refused.some((step) => ![0, 2, 6].includes(step))) return -1;
          // Down the second stair: from the deck's height to the floor of the mouth, every step within a cell of one hall
          // wall.
          const track = feetTrack({ desc, before: DOWN_TO_THE_MOUTH.slice(0, 3), steps: DOWN_TO_THE_MOUTH.slice(3) });
          if (!track || sim.body!.feet()[1] > 0.1 || track[0][1] < 2 || track[track.length - 1][1] > 0.1) return -1;
          const pitch = pitchOf({ desc });
          const alongAWall = HALL_WALLS.some((wall) => track.every((feet) => offWall({ desc, point: [feet[0], feet[2]], wall }) < pitch));
          return alongAWall ? 0 : -1;
        },
      },
    },
    {
      id: 'first-crossing',
      kind: 'intervention',
      text: 'If you come down into the maze and walk a few steps along its one way on, what do you come to?',
      options: [
        'A crossing, with ways on ahead and to both sides',
        'A fork, with ways on to the left and right only',
        'A bend, with one way on, to one side',
        'A straight passage, with no ways off it',
      ],
      answer: 0,
      witness: 'Walk down to the maze\'s mouth (the solution\'s first four walks) and a cell on along its one way on (walks only, the start of the solution\'s fifth): the mouth is a bend, a wall ahead at the stair\'s foot and the way on to the left, and a cell along it the passage crosses another, open ahead and to both sides. The check reads the walls round each cell from the room as built.',
      check: {
        witness: ({ sim }) => {
          const way = wayOnFromMouth({ sim }) ?? [0, 0];
          const middle = cellMiddleOf({ desc: sim.desc, point: MOUTH }), pitch = pitchOf({ desc: sim.desc });
          return [...DOWN_TO_THE_MOUTH, { walk: [middle[0] + way[0] * pitch, middle[1] + way[1] * pitch] }];
        },
        read: ({ sim }) => {
          const way = wayOnFromMouth({ sim });
          if (!way) return -1;
          const desc = sim.desc, pitch = pitchOf({ desc }), mouth = cellMiddleOf({ desc, point: MOUTH });
          const middle: Point = [mouth[0] + way[0] * pitch, mouth[1] + way[1] * pitch];
          const feet = feetOf({ sim });
          if (Math.hypot(feet[0] - middle[0], feet[1] - middle[1]) > 0.3) return -1;
          const ways = waysOn({ sim, middle, from: way });
          const has = ({ step }: { step: Point }) => ways.some((open) => open[0] === step[0] && open[1] === step[1]);
          // Ahead along the way, and to its right and left (a quarter turn clockwise and back, seen from above).
          const [ahead, right, left] = [way, [-way[1], way[0]] as Point, [way[1], -way[0]] as Point].map((step) => has({ step }));
          if (ahead && right && left) return 0;
          if (!ahead && right && left) return 1;
          if (!ahead && right !== left) return 2;
          return ahead && !right && !left ? 3 : -1;
        },
      },
    },
    {
      id: 'way-along',
      kind: 'hidden',
      text: 'Walking the shortest way from where you come into the maze to the green dead end, which of the hall\'s walls do you first walk along?',
      // Named as the robot first stands, facing the stair, so that "the dead end lies far from the loft" points at two
      // of them: the wall behind and the wall on the left lie away from the loft.
      options: [
        'The one on your left as you started',
        'The one behind you as you started',
        'The one ahead of you as you started',
        'The one on your right as you started',
      ],
      answer: 0,
      witness: 'Walk the way (walks only, 28.6 to 29.7 m from the start, the solution): over the loft and down to the mouth, then the trunk every version shares, east, south to the front wall, along it 5.6 m to the far corner, then 4.4 m up the right wall, and only then into the pocket that holds the green dead end. The first 9 m or so from the mouth show it: the first hall wall walked along is the front wall, the one on the robot\'s left as it first faced the stair (the right wall is behind it, the left wall, which the stair down and the mouth stand by, ahead, and the back wall on its right). The check follows the robot\'s feet from the mouth and takes the first hall wall it goes 2.25 m along within a cell of.',
      check: {
        witness: ({ sim }) => wayToPatch({ desc: sim.desc }),
        read: ({ sim }) => {
          const steps = wayToPatch({ desc: sim.desc });
          if (!sim.solved || !steps.length) return -1;
          const desc = sim.desc, cell = pitchOf({ desc });
          // The track from the maze's mouth (the end of the walk down the stair) on, on its floor.
          const track = feetTrack({ desc, before: steps.slice(0, DOWN_TO_THE_MOUTH.length), steps: steps.slice(DOWN_TO_THE_MOUTH.length) })
            ?.filter((feet) => feet[1] < 0.1).map((feet): Point => [feet[0], feet[2]]);
          if (!track) return -1;
          // How far along the track each hall wall has been walked along within a cell of it, step by step; the wall to
          // reach two cells' length first.
          const walked = HALL_WALLS.map(() => 0);
          for (let index = 1; index < track.length; index++) {
            const [from, to] = [track[index - 1], track[index]];
            HALL_WALLS.forEach((wall, which) => {
              if (offWall({ desc, point: to, wall }) < cell) walked[which] += Math.hypot(to[0] - from[0], to[1] - from[1]);
            });
            const first = walked.findIndex((metres) => metres >= 2 * cell);
            if (first >= 0) return sideAtStart({ desc, wall: HALL_WALLS[first] });
          }
          return -1;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change only which dead end is painted green (by the pen the robot starts in, across '
    + 'the hall, or in the middle), which the loft shows (dead-end-where), and the few walls round the three pockets\' '
    + 'ends that make the other two dead ends a cell short: those lie past the trunk every maze shares, 14 cells in from '
    + 'the mouth, and only a walk down each pocket shows them. The pen, the stairs, the loft, the mouth, the first '
    + 'crossing and the way as far as the pockets are the same in all three, by design (the room\'s header), so no other '
    + 'short move shows a difference; which pocket to take at the fork is where the dead end lies, asked again.',
});

/**
 * Whether the wall beside the stair on one side (1 the right, -1 the left, as the robot first faces) rises to the
 * ceiling, over the first 2 m ahead: at each half metre, the first thing standing over a metre high out from the stair's
 * edge (the robot stands on its middle line, 53 cm from either edge), the hall's own wall or a solid within 10 cm of the
 * ceiling.
 */
function sideReachesCeiling({ sim, side }: { sim: Sim; side: 1 | -1 }): boolean {
  const desc = sim.desc, { start, facing, right } = startFrame({ desc });
  const ceiling = desc.size[1];
  const reachesAt = (forward: number): boolean => {
    for (let across = 0.55; across <= 1.5; across += 0.05) {
      const point: Point = [start[0] + facing[0] * forward + side * right[0] * across, start[1] + facing[1] * forward + side * right[1] * across];
      if (Math.abs(point[0]) >= desc.size[0] / 2 || Math.abs(point[1]) >= desc.size[2] / 2) return true;
      const top = sim.surfaceBelow(point[0], point[1], ceiling - 0.01);
      if (top && top[1] > 1) return top[1] >= ceiling - 0.1;
    }
    return false;
  };
  return [0.5, 1, 1.5, 2].every(reachesAt);
}
