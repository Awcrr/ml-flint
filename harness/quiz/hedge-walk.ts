//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hedge walk's quiz: a yard with a hedge maze taller than the robot, posts at every passage out of every junction, the
// marked way in told by white paint on the faces the posts turn to their junctions, a key on a hook at its end, and a
// gate in the yard's wall whose lock box takes the key and lets the gate swing open on its spring. The crux is keeping
// the turns on the way in, since walking out every post shows a plain back. The versions move the marks and the key
// (one maze, the ways parting where four ways meet), so the turn there, in and out, and the side the key hangs on
// follow it.

import room from '../../src/rooms/hedge-walk.ts';
import { solutionOf, variantCount } from '../../src/core/builder.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { defineQuiz, goalHolds } from '../quiz.ts';

type Point = [number, number];

/** The key: the one piece the room lets the robot carry (each version names it for its nook). */
const keyOf = ({ sim }: { sim: Sim }): string => sim.desc.bodies.find((body) => body.carry)!.id;

/**
 * The room's own way through it as built, walking cell middles: in by the marks, the key taken, out the same way and
 * to the lock. Of its solutions (one a version, each taking its own version's key), the one that takes this room's key.
 */
function solutionHere({ desc }: { desc: RoomDesc }): SolutionStep[] {
  const key = desc.bodies.find((body) => body.carry)!.id;
  for (let version = 0; version < variantCount(room); version++) {
    const steps = solutionOf(room, version);
    if (steps.some((step) => 'take' in step && step.take === key)) return steps;
  }
  throw new Error(`no solution takes ${key}`);
}

/** The solution up to the key in hand: the walk in by the marks, and the take. */
const wayInHere = ({ desc }: { desc: RoomDesc }): SolutionStep[] => {
  const steps = solutionHere({ desc });
  return steps.slice(0, steps.findIndex((step) => 'take' in step) + 1);
};

/** The solution as far as the yard again, the key in hand: its steps to the second walk to the spot before the mouth
 * (the first walk of every version's solution). */
const wayOutHere = ({ desc }: { desc: RoomDesc }): SolutionStep[] => {
  const steps = solutionHere({ desc });
  const first = steps[0] as { walk: Point };
  const back = steps.findIndex((step, index) => index > 0 && 'walk' in step && step.walk[0] === first.walk[0] && step.walk[1] === first.walk[1]);
  return steps.slice(0, back + 1);
};

// The marked way from the yard is the same in every version as far as the crossing where four ways meet (the room's
// header): the solution's first five walks reach the first junction, its first eight the cell before the crossing, and
// the crossing is the middle of the cell beyond (cell (3, 3) of the room's grid). The reads check what stands there.
const TO_FIRST_JUNCTION: SolutionStep[] = solutionOf(room, 0).slice(0, 5);
const CROSSING: Point = [-1.35, -3.72];
const TO_CROSSING: SolutionStep[] = [...solutionOf(room, 0).slice(0, 8), { walk: CROSSING }];

/** Where the robot stands, across the floor. */
const feetOf = ({ sim }: { sim: Sim }): Point => {
  const feet = sim.body!.feet();
  return [feet[0], feet[2]];
};

/** The four ways along the maze's passages, across the floor: north (to the back), east, south (to the yard), west. */
const COMPASS: Point[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** The ways open from where the robot stands: a line at 1.8 m (over the posts, under the hedges' tops) runs more than a
 * metre before it meets anything, where a hedge across the way stands half a metre off. */
const openWays = ({ sim }: { sim: Sim }): Point[] => {
  const feet = sim.body!.feet();
  return COMPASS.filter(([x, z]) => {
    const hit = sim.firstHitAlong({ from: [feet[0], feet[1] + 1.8, feet[2]], dir: [x, 0, z], max: 6 });
    return !hit || hit.distance > 1;
  });
};

/** The posts' solid uprights, and the marks painted on them (drawn only, slivers 2 mm thick), across the floor. */
function postParts({ sim }: { sim: Sim }): { uprights: Point[]; marks: Point[] } {
  const posts = sim.desc.bodies.find((body) => body.id === 'posts')!;
  const uprights: Point[] = [], marks: Point[] = [];
  for (const part of posts.parts) {
    if (part.shape.kind !== 'box') continue;
    const at: Point = [posts.at[0] + (part.at?.[0] ?? 0), posts.at[2] + (part.at?.[2] ?? 0)];
    if (!part.visualOnly && part.shape.size[1] > 1) uprights.push(at);
    else if (part.visualOnly && Math.min(...part.shape.size) < 0.01) marks.push(at);
  }
  return { uprights, marks };
}

/** Whether a point stands at the mouth of the passage from `from` the way `way`: 0.6 to 1.3 m along it (a post stands
 * 0.93 m along, its mark 0.87), within 0.6 m of its middle line (a post stands 0.47 m off it, against a hedge). */
const atPassage = ({ point, from, way }: { point: Point; from: Point; way: Point }): boolean => {
  const offset: Point = [point[0] - from[0], point[1] - from[1]];
  const along = offset[0] * way[0] + offset[1] * way[1];
  const across = Math.abs(offset[0] * way[1] - offset[1] * way[0]);
  return along >= 0.6 && along <= 1.3 && across <= 0.6;
};

/** The open way from where the robot stands whose post carries a mark, or null where none or more than one does. */
const markedWay = ({ sim }: { sim: Sim }): Point | null => {
  const feet = feetOf({ sim }), { marks } = postParts({ sim });
  const marked = openWays({ sim }).filter((way) => marks.some((mark) => atPassage({ point: mark, from: feet, way })));
  return marked.length === 1 ? marked[0] : null;
};

const TURN = ['Straight on', 'To the left', 'To the right'];
/** Which of TURN's options a heading `to` is from a heading `from` (unit ways across the floor), or -1 for back. Facing
 * (x, z), the right hand is (-z, x): facing the back of the room (-z), it is +x. */
const turnOf = ({ from, to }: { from: Point; to: Point }): number => {
  const ahead = from[0] * to[0] + from[1] * to[1], rightward = -from[1] * to[0] + from[0] * to[1];
  if (ahead > 0.7) return 0;
  if (rightward < -0.7) return 1;
  return rightward > 0.7 ? 2 : -1;
};

/** The unit way from one point to another, across the floor. */
const wayFrom = ({ from, to }: { from: Point; to: Point }): Point => {
  const run = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return [(to[0] - from[0]) / run, (to[1] - from[1]) / run];
};

/**
 * Which way a walk turned where it passed a point: the walk's straight runs between the points it walked to (each walk
 * goes straight to its point, and every one of them was walked, held back by no hedge), the way it came to `at` and the
 * way it left it. Null where the walk did not pass within 20 cm of it.
 */
function turnWalkedAt({ steps, start, at }: { steps: SolutionStep[]; start: Point; at: Point }): number | null {
  const points = [start, ...steps.flatMap((step) => ('walk' in step ? [step.walk] : []))];
  for (let index = 1; index < points.length; index++) {
    const from = points[index - 1], to = points[index];
    const run = wayFrom({ from, to }), length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const along = (at[0] - from[0]) * run[0] + (at[1] - from[1]) * run[1];
    const off = Math.abs((at[0] - from[0]) * run[1] - (at[1] - from[1]) * run[0]);
    if (off > 0.2 || along < -0.2 || along > length + 0.2) continue;
    // Through the point on this run, or turning at its end onto the next.
    if (along < length - 0.2) return turnOf({ from: run, to: run });
    const next = points.slice(index + 1).find((point) => Math.hypot(point[0] - to[0], point[1] - to[1]) > 0.2);
    return next ? turnOf({ from: run, to: wayFrom({ from: to, to: next }) }) : null;
  }
  return null;
}

export default defineQuiz({
  room: 'hedge-walk',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Unlock the gate with the key from the maze, leaving it in the lock',
        'Unlock the gate with the key from the maze, keeping it in your hand',
        'Unlock the gate with the key from the maze, then hang it back up',
        'Unlock the gate with the key from the maze, then take it to the lane',
      ],
      answer: 0,
      witness: 'The solve: in by the marks, the key taken from its hook, out the same way and the key set in the lock\'s slot (two actions); the box sinks, the gate swings open and the room is solved with the key in the lock. The goal is "Bring the key out of the maze and unlock the gate with it."',
      check: {
        witness: ({ sim }) => solutionHere({ desc: sim.desc }),
        read: ({ sim }) => (goalHolds({ sim }) && sim.seated('in the lock') === keyOf({ sim }) ? 0 : -1),
      },
    },
    {
      id: 'gate-where',
      kind: 'perception',
      text: 'Where is the wooden gate, as you first stand?',
      options: ['Ahead of you, on your right', 'Ahead of you, on your left', 'Behind you, on your right', 'Behind you, on your left'],
      answer: 0,
      witness: 'The first view, in every version: the hedges on the left, the yard\'s wall running away on the right, and in it, ahead, a planked gate with the iron lock box beside it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // Where the gate stands from the spawn, along the way the first view looks and across it, the right hand
          // (-z, x) of a facing (x, z).
          const { at: [spawnX, spawnZ], look } = sim.desc.spawn;
          const facing = wayFrom({ from: [spawnX, spawnZ], to: [look[0], look[2]] });
          const gate = sim.position('gate'), offset: Point = [gate[0] - spawnX, gate[2] - spawnZ];
          const ahead = facing[0] * offset[0] + facing[1] * offset[1], rightward = -facing[1] * offset[0] + facing[0] * offset[1];
          if (Math.abs(ahead) < 0.5 || Math.abs(rightward) < 0.5) return -1;
          return (ahead > 0 ? 0 : 2) + (rightward > 0 ? 0 : 1);
        },
      },
    },
    {
      id: 'junction-posts',
      kind: 'hidden',
      text: 'At a junction inside the maze, which of the passages leading off it have a post by their entrance?',
      // Two options post every way on, so "a post at each, read the paint to choose" picks neither; they part on the way
      // back, the one passage a player walking in has come by.
      options: ['All, the one you came in by too', 'All but the one you came in by', 'Only the one the marks send you down', 'All but the one the marks send you down'],
      answer: 0,
      witness: 'Walk in at the mouth and on to the first junction (walks only): a post stands a little way into each of its three passages, the one you came by too, alike but for the mark on the way on\'s. Every junction has one at every passage.',
      check: {
        witness: TO_FIRST_JUNCTION,
        read: ({ sim }) => {
          const feet = feetOf({ sim }), ways = openWays({ sim }), { uprights } = postParts({ sim });
          if (ways.length < 3) return -1;
          // The way back, the reverse of the way from the bend before the junction, and the way the marks go on by.
          const [bend, junction] = TO_FIRST_JUNCTION.slice(-2) as { walk: Point }[];
          const backward = wayFrom({ from: junction.walk, to: bend.walk });
          const wayBack = ways.find((way) => way[0] * backward[0] + way[1] * backward[1] > 0.7);
          const wayOn = markedWay({ sim });
          if (!wayBack || !wayOn) return -1;
          const posted = ({ way }: { way: Point }): boolean => uprights.some((post) => atPassage({ point: post, from: feet, way }));
          const count = ways.filter((way) => posted({ way })).length;
          if (count === ways.length) return 0;
          if (count === ways.length - 1 && !posted({ way: wayBack })) return 1;
          if (count === 1 && posted({ way: wayOn })) return 2;
          return count === ways.length - 1 && !posted({ way: wayOn }) ? 3 : -1;
        },
      },
    },
    {
      id: 'first-junction',
      kind: 'intervention',
      text: 'If you follow the painted marks into the maze, which way do they send you at the first junction?',
      options: TURN,
      answer: 1,
      witness: 'Walk in at the mouth, round its two bends, to the first junction (walks only): coming to it heading east, the passages run left (north) and right (south), and the marked post stands at the left one, in every version.',
      check: {
        witness: TO_FIRST_JUNCTION,
        read: ({ sim }) => {
          const way = markedWay({ sim });
          // Come to the junction from the bend before it, as the marks lead.
          const [bend, junction] = TO_FIRST_JUNCTION.slice(-2) as { walk: Point }[];
          return way ? turnOf({ from: wayFrom({ from: bend.walk, to: junction.walk }), to: way }) : -1;
        },
      },
    },
    {
      id: 'crossing-in',
      kind: 'intervention',
      text: 'If you follow the painted marks into the maze, which way do they send you where four ways meet?',
      options: TURN,
      answer: [0, 2, 1],
      witness: 'Follow the marks in (walks only): the first two junctions are the same in every version, and at the third, the maze\'s one crossing, the marked post stands straight on (west) in v0, to the right (north) in v1, to the left (south) in v2.',
      check: {
        witness: TO_CROSSING,
        read: ({ sim }) => {
          if (openWays({ sim }).length !== 4) return -1;
          const way = markedWay({ sim });
          // Come to the crossing from the cell before it, as the marks lead.
          const cameBy = TO_CROSSING[TO_CROSSING.length - 2] as { walk: Point };
          return way ? turnOf({ from: wayFrom({ from: cameBy.walk, to: CROSSING }), to: way }) : -1;
        },
      },
    },
    {
      id: 'key-where',
      kind: 'hidden',
      text: 'Facing the maze\'s entrance from the yard, where in the maze does the key hang?',
      // Which side only, not how far back: the habit of a maze's prize in a far corner picks no side.
      options: ['Over to the left of the entrance', 'Over to the right of the entrance', 'Straight back from the entrance'],
      answer: [0, 1, 0],
      witness: 'Follow the marks in to their end and take the key (one action): its board hangs by the maze\'s left side in v0 (the back left corner) and v2 (halfway back), by its right side in v1 (the back right corner), the room\'s side walls showing close over the hedges there.',
      check: {
        witness: ({ sim }) => wayInHere({ desc: sim.desc }),
        read: ({ sim }) => {
          if (sim.held() !== keyOf({ sim })) return -1;
          // Where its hook's board hangs across the maze's hedges, from the left (0) to the right (1) as one facing the
          // entrance from the yard sees it (facing -z, the left is -x); the entrance is in the middle (0.5).
          const { min, max } = sim.bounds('hedges'), board = sim.position('hook');
          const across = (board[0] - min[0]) / (max[0] - min[0]);
          if (across < 0.25) return 0;
          if (across > 0.75) return 1;
          return across > 0.4 && across < 0.6 ? 2 : -1;
        },
      },
    },
    {
      id: 'crossing-out',
      kind: 'hidden',
      text: 'Walking back out with the key, which way must you turn where four ways meet, to get back to the yard?',
      options: TURN,
      answer: [0, 1, 2],
      witness: 'Take the key and walk back out the way you came (one action): at the crossing the way out is the way you came in by, the turn taken in reversed, so straight on in v0, left in v1 (coming down from the north), right in v2 (coming up from the south). No post there is marked on its face to you.',
      check: {
        witness: ({ sim }) => wayOutHere({ desc: sim.desc }),
        read: ({ sim }) => {
          const steps = wayOutHere({ desc: sim.desc });
          const before = steps[0] as { walk: Point };
          // Out in the yard, the key in hand, and through the crossing on the way.
          if (sim.held() !== keyOf({ sim }) || Math.hypot(feetOf({ sim })[0] - before.walk[0], feetOf({ sim })[1] - before.walk[1]) > 0.2) return -1;
          const take = steps.findIndex((step) => 'take' in step);
          const walkIn = steps.slice(0, take).filter((step) => 'walk' in step) as { walk: Point }[];
          return turnWalkedAt({ steps: steps.slice(take + 1), start: walkIn[walkIn.length - 1].walk, at: CROSSING }) ?? -1;
        },
      },
    },
  ],
});
