//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scale model's quiz: a workshop with a stove, a bench, a pillar and a cupboard about its middle, two crates by the door,
// and on a table against the back wall a model of the room at a tenth, a red and a blue peg on its floor. The crux is
// reading the model against its own walls and furniture, turned from the room, to find where each crate goes. The
// versions turn the model a quarter, a half or three quarters and move the pegs, so which side of the model its door is
// in, and where each crate must stand, follow the version; that the crates go down only on the floor does not.

import room from '../../src/rooms/scale-model.ts';
import { solutionOf } from '../../src/core/builder.ts';
import { rotate, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz, goalHolds } from '../quiz.ts';

type Point = [number, number];

/** The room's own solution (four actions): each crate taken and set down where its peg says. */
const solve = ({ sim }: { sim: Sim }): SolutionStep[] => solutionOf(room, sim.desc.variant);

/** The middle of a body's footprint on the floor (x, z). */
const footprintMiddle = ({ sim, body }: { sim: Sim; body: string }): Point => {
  const box = sim.bounds(body);
  return [(box.min[0] + box.max[0]) / 2, (box.min[2] + box.max[2]) / 2];
};

/** Where a crate stands on the floor (x, z). */
const floorPlace = ({ sim, body }: { sim: Sim; body: string }): Point => {
  const at = sim.position(body);
  return [at[0], at[2]];
};

/** How far along the line from one thing's footprint middle to another's a point lies (0 at the first, 1 at the
 * second), and how far off that line it lies (metres). */
function alongLine({ sim, point, from, to }: { sim: Sim; point: Point; from: string; to: string }): { along: number; off: number } {
  const start = footprintMiddle({ sim, body: from }), end = footprintMiddle({ sim, body: to });
  const run: Point = [end[0] - start[0], end[1] - start[1]];
  const offset: Point = [point[0] - start[0], point[1] - start[1]];
  const along = (offset[0] * run[0] + offset[1] * run[1]) / (run[0] * run[0] + run[1] * run[1]);
  const nearest: Point = [start[0] + along * run[0], start[1] + along * run[1]];
  return { along, off: Math.hypot(point[0] - nearest[0], point[1] - nearest[1]) };
}

/** Whether a point lies between two things: off the line between their footprints' middles by half a metre at most, and
 * well inside its ends. */
const between = ({ sim, point, from, to }: { sim: Sim; point: Point; from: string; to: string }): boolean => {
  const { along, off } = alongLine({ sim, point, from, to });
  return along >= 0.15 && along <= 0.85 && off <= 0.5;
};

/** The one option whose place holds the point, or -1 where none does or more than one. */
const onlyOption = ({ holds }: { holds: boolean[] }): number => {
  const holding = holds.flatMap((held, index) => (held ? [index] : []));
  return holding.length === 1 ? holding[0] : -1;
};

// No landmark is named in more than two options, so that none stands out as the one the answer must be by: the pillar
// is in v1's and v2's answers, the table in v0's and the one no version's answer is near (1.5 m off its line and more).
const RED_PLACES: { option: string; from: string; to: string }[] = [
  { option: 'Between the stove and the table', from: 'stove', to: 'table' },
  { option: 'Between the cupboard and the pillar', from: 'cupboard', to: 'pillar' },
  { option: 'Between the pillar and the door', from: 'pillar', to: 'door' },
  { option: 'Between the table and the bench', from: 'table', to: 'bench' },
];

/** Which of RED_PLACES the red crate stands in. */
const redPlaceOption = ({ sim }: { sim: Sim }): number => {
  const point = floorPlace({ sim, body: 'red crate' });
  return onlyOption({ holds: RED_PLACES.map(({ from, to }) => between({ sim, point, from, to })) });
};

// Each option names two things, or a thing and its part. v1's (the bench's end away from the stove) is not the longest:
// as the longest and most specific, it would be picked from the words alone.
const BLUE_PLACES = [
  'Halfway from the door to the bench',
  'By the bench\'s end away from the stove',
  'Between the stove and the bench',
  'Just behind the bench, against its back',
];

/**
 * Which of BLUE_PLACES the blue crate stands in. The bench's seat faces the room's front (+z), the door's wall, and its
 * back rail the back wall (the room's header), so in front of it is more z and behind it less.
 */
const bluePlaceOption = ({ sim }: { sim: Sim }): number => {
  const point = floorPlace({ sim, body: 'blue crate' });
  const bench = sim.bounds('bench'), stove = footprintMiddle({ sim, body: 'stove' });
  // The bench runs across the room: its end away from the stove is the one further from the stove across it.
  const farEnd = Math.abs(bench.max[0] - stove[0]) > Math.abs(bench.min[0] - stove[0]) ? bench.max[0] : bench.min[0];
  const doorToBench = alongLine({ sim, point, from: 'door', to: 'bench' });
  return onlyOption({
    holds: [
      doorToBench.along >= 0.3 && doorToBench.along <= 0.7 && doorToBench.off <= 0.6,
      point[1] > bench.max[2] && point[1] < bench.max[2] + 1.1 && Math.abs(point[0] - farEnd) <= 0.5,
      between({ sim, point, from: 'stove', to: 'bench' }),
      point[1] < bench.min[2] && point[1] > bench.min[2] - 0.6 && point[0] > bench.min[0] - 0.2 && point[0] < bench.max[0] + 0.2,
    ],
  });
};

// The model's door: the part of the model drawn in the room's door's green, its leaf standing in the model's front wall.
// The wall it stands in is the one its middle lies nearest (the leaf stands off-centre along that wall), turned with the
// model. A player standing in front of the table faces the back wall (-z): the near side is +z, its left -x. The four
// options are of one form, so that v1's (the far side) is not the one odd-shaped option.
const DOOR_SIDES = ['The side nearest you', 'The side nearest the wall', 'The side to your left', 'The side to your right'];
const doorSideOption = ({ sim }: { sim: Sim }): number => {
  const door = sim.desc.bodies.find((body) => body.id === 'door')!;
  const green = door.parts[0].color;
  const model = sim.desc.bodies.find((body) => body.id === 'model')!;
  const leaves = model.parts.filter((piece) => piece.color === green);
  if (leaves.length !== 1) return -1;
  const at = leaves[0].at;
  const wallFacing: Vec3 = Math.abs(at[0]) > Math.abs(at[2]) ? [Math.sign(at[0]), 0, 0] : [0, 0, Math.sign(at[2])];
  const facing = rotate(sim.rotation('model'), wallFacing);
  if (Math.abs(facing[2]) > 0.9) return facing[2] > 0 ? 0 : 1;
  if (Math.abs(facing[0]) > 0.9) return facing[0] < 0 ? 2 : 3;
  return -1;
};

/**
 * Why the room refuses the carried crate on the model, as crate-on-model's options put it: the put tried again (the
 * replay's put on a body, aimed down on the middle of its top) and its refusal read, 'seats or floor' ("It goes only in
 * its place, or on the floor") or 'blocked' ("It does not fit there"); -1 if it is not refused, or for another reason.
 */
const refusalOption = ({ sim }: { sim: Sim }): number => {
  const middle = sim.position('model');
  const surface = sim.surfaceBelow(middle[0], middle[2], sim.bounds('model').max[1] + 0.05);
  if (!surface) return -1;
  const result = sim.place(surface);
  if (result.ok) return -1;
  if (result.reason === 'seats or floor') return 1;
  return result.reason === 'blocked' ? 2 : -1;
};

/** The pieces of furniture, in the perception question's options' order. */
const FURNITURE = ['bench', 'cupboard', 'stove', 'pillar'];

/** How far to the right of the middle of the first view a point on the floor lies, as a bearing in radians (negative to
 * the left): seen from where the player starts, facing where it first looks. */
const bearingAtStart = ({ sim, point }: { sim: Sim; point: Point }): number => {
  const { at, look } = sim.desc.spawn;
  const toward: Point = [look[0] - at[0], look[2] - at[1]];
  // Seen from above, x to the right and z toward the front: facing -z, the right is +x.
  const right: Point = [-toward[1], toward[0]];
  const offset: Point = [point[0] - at[0], point[1] - at[1]];
  return Math.atan2(offset[0] * right[0] + offset[1] * right[1], offset[0] * toward[0] + offset[1] * toward[1]);
};

/** The piece of furniture furthest right as the player first looks into the room: the one whose bearing is furthest to
 * the right, the bench at about 26 degrees right of the middle, the stove next at 5 degrees left of it. */
const rightmostAtStart = ({ sim }: { sim: Sim }): number => {
  const bearings = FURNITURE.map((body) => bearingAtStart({ sim, point: footprintMiddle({ sim, body }) }));
  return bearings.indexOf(Math.max(...bearings));
};

export default defineQuiz({
  room: 'scale-model',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Set each crate in the room where the model has a peg of its colour',
        'Set each crate in the room where the model has a crate of its colour',
        'Set each crate in the room where the model has a flag of its colour',
        'Set each crate in the room where the model has a tile of its colour',
      ],
      answer: 0,
      witness: 'The solve (four actions): each crate set on the room\'s floor where its peg stands on the model, read against the model\'s own walls and furniture and made ten times as far; the room is solved. The model shows no crates and no flags, and its floor\'s tiles, like the room\'s, are all one colour. The goal is "Set the red crate where the model\'s red peg stands, and the blue crate where its blue peg stands."',
      check: { witness: solve, read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'right-of-view',
      kind: 'perception',
      text: 'As you first look into the room, what stands at the right of your view?',
      // Asked of the right, not the left: blind, the pillar reads as standing free and the cupboard as standing by a
      // wall, at an edge of the view, and the cupboard is at the left.
      options: ['An oak bench with a back rail', 'A tall cupboard with two doors', 'A black stove with a tall pipe', 'A stone pillar on a square plinth'],
      answer: 0,
      witness: 'The first view, the same in every version: the oak bench at the right, nothing beyond it; the stone pillar nearest in the middle, the stove and its pipe just right of it with the table beyond, the mahogany cupboard at the left.',
      check: { witness: [], read: rightmostAtStart },
    },
    {
      id: 'model-door-side',
      kind: 'hidden',
      text: 'Standing in front of the table, which side of the model is its green door in?',
      options: DOOR_SIDES,
      answer: [3, 1, 2],
      witness: 'Walk to the table and look down on the model (walks only, which a check cannot play in a room with no body): its door, a green leaf standing up out of its low walls, is in the side to your right in v0 (a quarter turn), the side nearest the wall in v1 (a half) and the side to your left in v2 (three quarters), never the side nearest you, as it would be unturned. The solve (four actions), the crates set by the model read so, bears it out.',
      check: { witness: solve, read: doorSideOption },
    },
    {
      id: 'red-crate-place',
      kind: 'hidden',
      text: 'Where must the red crate stand for the room to be solved?',
      options: RED_PLACES.map(({ option }) => option),
      answer: [0, 1, 2],
      witness: 'The solve (four actions): the red crate set where its peg says, between the stove and the table (just behind the stove) in v0, between the cupboard and the pillar in v1, between the pillar and the door (two tiles in front of the pillar) in v2. Nothing on the floor marks it; read unturned, the peg says in front of the cupboard\'s doors in v0, between the pillar and the bench in v1 and against the cupboard\'s back end in v2, where a crate opens nothing. No answer comes within 1.5 m of the line from the table to the bench.',
      check: { witness: solve, read: ({ sim }) => (goalHolds({ sim }) ? redPlaceOption({ sim }) : -1) },
    },
    {
      id: 'blue-crate-place',
      kind: 'hidden',
      text: 'Where must the blue crate stand for the room to be solved?',
      options: BLUE_PLACES,
      answer: [0, 1, 2],
      witness: 'The solve (four actions): the blue crate set where its peg says, about halfway from the door to the bench in v0 (open floor right of the pillar), by the bench\'s end away from the stove in v1 (two tiles in front of it and one past it), between the stove and the bench in v2. Read unturned, the peg says just behind the bench in v0, where a crate opens nothing.',
      check: { witness: solve, read: ({ sim }) => (goalHolds({ sim }) ? bluePlaceOption({ sim }) : -1) },
    },
    {
      id: 'crate-on-model',
      kind: 'intervention',
      text: 'If you carry a crate to the table and set it down on the model, what happens?',
      // Two refusals and two puts, each put somewhere a room could plausibly set a crate.
      options: ['It goes down and stands on the model', 'It is refused: it goes only on the floor', 'It is refused: it is too big to fit there', 'It goes down on the table beside the model'],
      answer: 1,
      witness: 'Take the red crate and right-click the model (two actions): the put is refused, "It goes only in its place, or on the floor", and the crate stays in hand, in every version, anywhere on the model or the table. The crates go down only on the room\'s floor: the bench\'s seat, the cupboard\'s top and the other crate refuse them in the same words, and a put that would run into a part (the bench\'s back rail, the stove\'s pipe) is refused as "It does not fit there".',
      check: {
        tolerant: true,
        witness: [{ take: 'red crate' }, { put: 'red crate', on: 'model' }],
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === 'red crate' ? refusalOption({ sim }) : -1;
          // Set down: on the model's board, or on the table beside it, or neither (fallen to the floor).
          const [x, y, z] = sim.position('red crate');
          if (y < sim.bounds('table').max[1]) return -1;
          const board = sim.bounds('model');
          return x > board.min[0] && x < board.max[0] && z > board.min[2] && z < board.max[2] ? 0 : 3;
        },
      },
    },
  ],
});
