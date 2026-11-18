//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Floor plan's quiz: a building of ten bare rooms, walked by a solid robot, a plan of it on the hall's wall marking one
// room with a red dot, where a red patch on the floor is to be stood on. The crux is map use: the way is planned on the
// plan past the doors drawn shut, since walking toward the room as the crow flies ends in rooms with no way on. The
// versions change the marked room and the four shut doors, so the hall doorway the way leaves by, which doorways near
// the start let you through, and where the red patches the plan does not mark lie, follow the version.

import room from '../../src/rooms/floor-plan.ts';
import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, goalHolds, tryPlay } from '../quiz.ts';

type Point = [number, number];
type Rectangle = { x: Point; z: Point };

/** The building's rooms, as the room's header lays them out (x to the right, z toward the front; the plan's wall is at z
 * 3, and the player faces -z to read it). */
const ROOMS: Record<string, Rectangle> = {
  hall: { x: [-7, 4], z: [3, 8] },
  corridor: { x: [-2.5, -0.5], z: [-4, 3] },
  gallery: { x: [-10, -7], z: [-4, 8] },
  'west room': { x: [-7, -2.5], z: [-4, 3] },
  'east room': { x: [-0.5, 4], z: [-4, 3] },
  'near east room': { x: [4, 10], z: [2, 8] },
  'far east room': { x: [4, 10], z: [-4, 2] },
  'back west room': { x: [-10, -5], z: [-8, -4] },
  'back middle room': { x: [-5, 3], z: [-8, -4] },
  'back east room': { x: [3, 10], z: [-8, -4] },
};

/** Each doorway, by the room file's name (which its door's body carries when it is shut), and the two rooms it joins. */
const DOORWAYS: Record<string, [string, string]> = {
  hw: ['hall', 'gallery'], hk: ['hall', 'corridor'], hme: ['hall', 'east room'], he: ['hall', 'near east room'],
  wnw: ['gallery', 'back west room'], wmw: ['gallery', 'west room'], kmw: ['corridor', 'west room'],
  mwnm: ['west room', 'back middle room'], nwnm: ['back west room', 'back middle room'],
  menm: ['east room', 'back middle room'], mee1: ['east room', 'far east room'], nmne: ['back middle room', 'back east room'],
  e1ne: ['far east room', 'back east room'], e1e2: ['far east room', 'near east room'],
};

/** The hall's four doorways, in the order of the way-in question's options, and where each stands. */
const HALL_DOORWAYS: { doorway: string; at: Point }[] = [
  { doorway: 'hw', at: [-7, 6] }, { doorway: 'hk', at: [-1.5, 3] }, { doorway: 'hme', at: [2.5, 3] }, { doorway: 'he', at: [4, 6] },
];

const inside = ({ point, rectangle }: { point: Point; rectangle: Rectangle }): boolean =>
  point[0] > rectangle.x[0] && point[0] < rectangle.x[1] && point[1] > rectangle.z[0] && point[1] < rectangle.z[1];

/** The room a point of the floor lies in, or null for a point in a wall. */
const roomAt = ({ point }: { point: Point }): string | null =>
  Object.entries(ROOMS).find(([, rectangle]) => inside({ point, rectangle }))?.[0] ?? null;

const floorPoint = ({ sim, body }: { sim: Sim; body: string }): Point => {
  const position = sim.position(body);
  return [position[0], position[2]];
};

const feetOf = ({ sim }: { sim: Sim }): Point => {
  const feet = sim.body!.feet();
  return [feet[0], feet[2]];
};

/** The doors standing in doorways, as the room is built (each a body named for its doorway): where each stands. */
const doorsOf = ({ sim }: { sim: Sim }): { doorway: string; at: Point }[] => sim.desc.bodies
  .filter((body) => body.id.startsWith('door '))
  .map((body) => ({ doorway: body.id.slice('door '.length), at: floorPoint({ sim, body: body.id }) }));

/**
 * The hall's doorways (as indices into HALL_DOORWAYS) through which the red patch's room can be reached, room by room
 * through doorways no door stands in, without coming back into the hall.
 */
function hallDoorwaysToPatch({ sim }: { sim: Sim }): number[] {
  const shut = new Set(doorsOf({ sim }).map(({ doorway }) => doorway));
  const target = roomAt({ point: floorPoint({ sim, body: 'red patch' }) });
  return HALL_DOORWAYS.flatMap(({ doorway }, index) => {
    if (shut.has(doorway)) return [];
    const first = DOORWAYS[doorway].find((name) => name !== 'hall')!;
    const reached = new Set([first]), frontier = [first];
    while (frontier.length) {
      const here = frontier.pop()!;
      for (const [name, joins] of Object.entries(DOORWAYS)) {
        if (shut.has(name) || !joins.includes(here)) continue;
        const beyond = joins.find((other) => other !== here)!;
        if (beyond === 'hall' || reached.has(beyond)) continue;
        reached.add(beyond);
        frontier.push(beyond);
      }
    }
    return target && reached.has(target) ? [index] : [];
  });
}

/**
 * The walk that reaches this room's red patch: of the room's own ways (its solution in each version), the one that,
 * walked on a fresh room as first found, ends with the goal met; none where no way does.
 */
function wayToPatch({ desc }: { desc: RoomDesc }): SolutionStep[] {
  for (let version = 0; version < (room.variants?.length ?? 1); version++) {
    const steps = solutionOf(room, version);
    const sim = atStart({ sim: new Sim(desc) });
    const { refused } = tryPlay({ sim, steps });
    if (!refused.length && goalHolds({ sim })) return steps;
  }
  return [];
}

/**
 * The way to the patch walked on a fresh room as first found, its last walk (from the marked room's doorway to the
 * patch's middle) stopped 1.5 m short: whether the room is solved there, with the robot's feet in the marked room and
 * off its patch; null where the feet are not in that room or are on the patch, or no way reaches it.
 */
function shortOfPatch({ desc }: { desc: RoomDesc }): { solved: boolean } | null {
  const way = wayToPatch({ desc });
  const [lastButOne, last] = way.slice(-2);
  if (!lastButOne || !last || !('walk' in lastButOne) || !('walk' in last)) return null;
  const [fromX, fromZ] = lastButOne.walk, [toX, toZ] = last.walk;
  const length = Math.hypot(toX - fromX, toZ - fromZ), shortBy = 1.5;
  if (length <= shortBy) return null;
  const stop: Point = [toX - ((toX - fromX) * shortBy) / length, toZ - ((toZ - fromZ) * shortBy) / length];
  const sim = atStart({ sim: new Sim(desc) });
  const { refused } = tryPlay({ sim, steps: [...way.slice(0, -1), { walk: stop }] });
  const feet = feetOf({ sim });
  const patch = floorPoint({ sim, body: 'red patch' });
  const offPatch = Math.max(Math.abs(feet[0] - patch[0]), Math.abs(feet[1] - patch[1])) > 0.45 + 0.3;
  if (refused.length || !offPatch || roomAt({ point: feet }) !== roomAt({ point: patch })) return null;
  return { solved: goalHolds({ sim }) };
}

/** The red patches on the floor of a room, the one the plan marks and those it does not: where each lies. */
const patchesIn = ({ sim, room: name }: { sim: Sim; room: string }): Point[] => sim.desc.bodies
  .filter((body) => body.id.includes('red patch'))
  .map((body) => floorPoint({ sim, body: body.id }))
  .filter((point) => inside({ point, rectangle: ROOMS[name] }));

/**
 * What one side wall of a long room running front to back holds, found by walking at it: from a line `walkAlong` (x)
 * inside the room, at every half metre of `fromZ` to `toZ`, a walk at the wall's own line (`wallX`) and back. Where the
 * wall is solid, or a door stands in it, the robot stops 28 cm or more short of the line; in a doorway it stands on it,
 * in the gap, and steps back out (a walk on through to the room beyond, from a probe at a jamb's edge, can stick there on
 * the way back). The rooms beyond the doorways that let the robot in (a run of probes that reached the line, the room
 * 60 cm past the line there), and how many doors stand in the line; null where a probe did not get back to the line it
 * walks along.
 */
function sideWall({ sim, walkAlong, wallX, fromZ, toZ }: {
  sim: Sim; walkAlong: number; wallX: number; fromZ: number; toZ: number;
}): { openInto: (string | null)[]; doors: number } | null {
  const openInto: (string | null)[] = [], beyondX = wallX + Math.sign(wallX - walkAlong) * 0.6;
  let wasIn = false;
  for (let probeZ = fromZ; probeZ >= toZ; probeZ -= 0.5) {
    tryPlay({ sim, steps: [{ walk: [walkAlong, probeZ] }, { walk: [wallX, probeZ] }] });
    const inDoorway = Math.abs(feetOf({ sim })[0] - wallX) < 0.12;
    if (inDoorway && !wasIn) openInto.push(roomAt({ point: [beyondX, probeZ] }));
    wasIn = inDoorway;
    tryPlay({ sim, steps: [{ walk: [walkAlong, probeZ] }] });
    const [backX, backZ] = feetOf({ sim });
    if (Math.hypot(backX - walkAlong, backZ - probeZ) > 0.1) return null;
  }
  const doors = doorsOf({ sim }).filter(({ at }) => Math.abs(at[0] - wallX) < 0.2 && at[1] <= fromZ + 0.5 && at[1] >= toZ - 0.5).length;
  return { openInto, doors };
}

// Two of the options are an open doorway, told apart by what its room beyond shows on its floor, so that a doorway
// expected open picks out neither.
const SIDE_WALL = ['An open doorway, into an empty room', 'A doorway with a door across it', 'An open doorway, into a room with a red patch', 'No doorway: a bare wall'];
/** Which of SIDE_WALL's options a side wall is, or -1 for what none of them says (or a probe that went astray). */
const sideWallOption = ({ sim, wall }: { sim: Sim; wall: { openInto: (string | null)[]; doors: number } | null }): number => {
  if (!wall) return -1;
  const { openInto, doors } = wall;
  if (openInto.length === 1 && doors === 0) {
    const beyond = openInto[0];
    if (!beyond) return -1;
    return patchesIn({ sim, room: beyond }).length ? 2 : 0;
  }
  if (openInto.length === 0 && doors === 1) return 1;
  return openInto.length === 0 && doors === 0 ? 3 : -1;
};

/** From the start into the doorway just left of the plan (into the corridor), and into the one just right of it, to
 * 1.5 m past the hall's wall: far enough that only a doorway with no door in it lets the robot get there. */
const INTO_LEFT_OF_PLAN: SolutionStep[] = [{ walk: [-1.5, 3.8] }, { walk: [-1.5, 1.5] }];
const INTO_RIGHT_OF_PLAN: SolutionStep[] = [{ walk: [2.5, 3.8] }, { walk: [2.5, 1.5] }];

/** Whether a walk into the hall's doorway at `doorwayX` in the plan's wall (z 3) went through it, or a door standing in
 * it stopped the robot just short; null for anything else. */
function doorwayOutcome({ sim, doorwayX }: { sim: Sim; doorwayX: number }): 'through' | 'stopped' | null {
  const [feetX, feetZ] = feetOf({ sim });
  const doorThere = doorsOf({ sim }).some(({ at }) => Math.hypot(at[0] - doorwayX, at[1] - 3) < 0.2);
  // Through: past the wall's line by more than the robot's 26 cm, into the room beyond.
  if (feetZ < 2.4) return doorThere ? null : 'through';
  return doorThere && Math.hypot(feetX - doorwayX, feetZ - 3) < 0.6 ? 'stopped' : null;
}

/** From the start through the doorway left of the plan, into the corridor's mouth. */
const INTO_THE_CORRIDOR: SolutionStep[] = [{ walk: [-1.5, 3.8] }, { walk: [-1.5, 2.5] }];

export default defineQuiz({
  room: 'floor-plan',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option goes to the room the plan marks, so that "the plan marks a room, so go there" picks none out. Two
      // by two (into the room or onto its red patch, the walk ending there or back at the plan), so that the plainest
      // goal is not the right one: were only one option to end on the patch with nothing added, it would be picked.
      options: [
        'Walk to the red patch in the room the plan marks, and stand on it',
        'Walk to the red patch in the room the plan marks, and back to the plan',
        'Walk to the room the plan marks, and stand in it',
        'Walk to the room the plan marks, and back to the plan',
      ],
      answer: 0,
      witness: 'The solve: the room is solved, and the game ends, as soon as the robot\'s feet stand on the red patch in the room the plan\'s red dot marks, with no walk back; walking into that room does not solve it, nor standing in it short of the patch (the check stands the robot 1.5 m short of the patch\'s middle, on the way in). The goal is "Walk to the red patch in the room the plan marks, and stand on it."',
      check: {
        witness: ({ sim }) => wayToPatch({ desc: sim.desc }),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const short = shortOfPatch({ desc: sim.desc });
          if (!short) return -1;
          return short.solved ? 2 : 0;
        },
      },
    },
    {
      id: 'plan-bars',
      kind: 'perception',
      // Not the plan's dots: "the room the plan marks" and a plan's usual "you are here" dot give their count away.
      text: 'How many short orange-brown bars are drawn on the plan on the wall?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 3,
      witness: 'The first view, in every version: the plan close up, four short orange-brown bars across four of its doorways (the doors shut in that version), thicker than the dark wall lines and in the doors\' colour.',
      // The bars are the plan's parts drawn in the colour of the doors that stand in the building's shut doorways.
      check: {
        witness: [],
        read: ({ sim }) => {
          const plan = sim.desc.bodies.find((body) => body.id === 'plan')!;
          const door = sim.desc.bodies.find((body) => body.id.startsWith('door '));
          const doorColour = door?.parts[0].color;
          const bars = doorColour ? plan.parts.filter((planPart) => planPart.color === doorColour).length : 0;
          return bars >= 1 && bars <= 4 ? bars - 1 : -1;
        },
      },
    },
    {
      id: 'plan-side-doorways',
      kind: 'intervention',
      // Both doorways beside the plan, so that "a shut door bars the obvious way" picks neither out, as it would pick
      // the one right of the plan, asked alone.
      text: 'If you walk into the doorways just left and just right of the plan, which of them stops you?',
      options: ['Only the one just left of the plan', 'Only the one just right of the plan', 'Both of them, the left and the right', 'Neither of them, left or right'],
      answer: [1, 3, 1],
      witness: 'Walk into the doorway 1.5 m left of the plan, back out, and into the one 2.5 m right of it (walks only): the left one is open in every version, into the corridor; in v0 and v2 a door stands in the right one, fixed, and the robot stops against it 30 cm short of the wall\'s line; in v1 it is open, and the robot walks through into the room beyond. The check reads the left one on a fresh room, the same walks.',
      check: {
        witness: [...INTO_LEFT_OF_PLAN, { walk: [-1.5, 3.8] }, ...INTO_RIGHT_OF_PLAN],
        tolerant: true,
        read: ({ sim }) => {
          const right = doorwayOutcome({ sim, doorwayX: 2.5 });
          const leftSim = atStart({ sim: new Sim(sim.desc) });
          tryPlay({ sim: leftSim, steps: INTO_LEFT_OF_PLAN });
          const left = doorwayOutcome({ sim: leftSim, doorwayX: -1.5 });
          if (!right || !left) return -1;
          if (left === 'stopped') return right === 'stopped' ? 2 : 0;
          return right === 'stopped' ? 1 : 3;
        },
      },
    },
    {
      id: 'corridor-left-wall',
      kind: 'intervention',
      text: 'If you walk up the corridor that runs back from the hall, what do you pass on your left?',
      options: SIDE_WALL,
      answer: [0, 1, 1],
      witness: 'Walk through the doorway left of the plan and up the corridor (walks only): halfway up its left wall is a doorway, open in v0 into the room beyond, whose floor is bare, and a door standing in it in v1 and v2 (in v2 the marked room\'s patch lies beyond it, unseen). The check walks at the left wall every half metre of the corridor, and back, and looks for a red patch in the room beyond an open doorway.',
      check: {
        witness: [...INTO_THE_CORRIDOR, { walk: [-1.5, -3.5] }],
        read: ({ sim }) => sideWallOption({ sim, wall: sideWall({ sim, walkAlong: -1.5, wallX: -2.5, fromZ: 2.5, toZ: -3.5 }) }),
      },
    },
    {
      id: 'gallery-right-wall',
      kind: 'intervention',
      text: 'If you walk from the hall up the long room down the building\'s left side, what do you pass on your right?',
      options: SIDE_WALL,
      answer: [0, 0, 1],
      witness: 'Walk out of the hall\'s left end doorway and up the long room (the gallery) to its far end (walks only): halfway up its right wall is a doorway, open in v0 and v1 into the room beyond, whose floor is bare, and a door standing in it in v2 (the marked room\'s patch beyond it, unseen). The check walks at the right wall every half metre past the hall\'s doorway, and back, and looks for a red patch in the room beyond an open doorway.',
      check: {
        witness: [{ walk: [-6.5, 6] }, { walk: [-8.5, 6] }, { walk: [-8.5, -3.5] }],
        read: ({ sim }) => sideWallOption({ sim, wall: sideWall({ sim, walkAlong: -8.5, wallX: -7, fromZ: 4.5, toZ: -3.5 }) }),
      },
    },
    {
      id: 'corridor-floor',
      kind: 'intervention',
      text: 'If you walk up the corridor that runs back from the hall, what do you find on its floor?',
      options: ['A red patch at its far end', 'A red patch about halfway along it', 'A red patch just inside it, by the hall', 'Nothing: its floor is bare'],
      answer: [0, 3, 1],
      witness: 'Walk through the doorway left of the plan and up the corridor to its end wall (walks only): in v0 a red patch (one the plan does not mark) lies before the end wall, in v2 one lies halfway up, by the door in its left wall, and in v1 the floor is bare.',
      check: {
        witness: [...INTO_THE_CORRIDOR, { walk: [-1.5, -3.5] }],
        read: ({ sim }) => {
          const patches = patchesIn({ sim, room: 'corridor' });
          if (patches.length === 0) return 3;
          if (patches.length > 1) return -1;
          // The corridor runs from the hall's wall (z 3) back to its end wall (z -4).
          const along = patches[0][1];
          if (along < -2.5) return 0;
          return along < 1.5 ? 1 : 2;
        },
      },
    },
    {
      id: 'way-in',
      kind: 'hidden',
      text: 'By which of the hall\'s doorways can you reach the room the plan marks?',
      options: [
        'The one in the hall\'s left end wall',
        'The one just left of the plan',
        'The one just right of the plan',
        'The one in the hall\'s right end wall',
      ],
      answer: [3, 0, 3],
      witness: 'Walk the way the plan shows (walks only, 23 to 31 m): every way into the marked room but one is shut, and that one starts through the hall\'s right end doorway in v0 (through the two east rooms into the back east room, then west) and v2 (north into the far east room, west, north and round), and through its left end doorway in v1 (up the gallery, across the west room, then east along the back). The check walks it to the patch, and finds no other hall doorway leads there past the doors that stand in doorways.',
      check: {
        witness: ({ sim }) => wayToPatch({ desc: sim.desc }),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const reaching = hallDoorwaysToPatch({ sim });
          const firstStep = wayToPatch({ desc: sim.desc })[0];
          if (reaching.length !== 1 || !firstStep || !('walk' in firstStep)) return -1;
          const [firstX, firstZ] = firstStep.walk;
          const distances = HALL_DOORWAYS.map(({ at }) => Math.hypot(at[0] - firstX, at[1] - firstZ));
          const walkedThrough = distances.indexOf(Math.min(...distances));
          return walkedThrough === reaching[0] ? walkedThrough : -1;
        },
      },
    },
  ],
});
