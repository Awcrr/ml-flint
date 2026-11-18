//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Model village's quiz: a village green in a hall, five buildings standing about it, and in a small walled room at its
// corner, out of sight of the green, a board with the hall drawn on it at a twenty-fifth and a shelf of models at the
// same scale, a dovecote among them that stands nowhere outside. The crux is making a plan of the green from the walk and
// setting the models out on the board by it. The versions move every building, so which stands nearest the small room,
// and which nearest the far end of the hall's back wall, follow the version; the models, board and dovecote never change.

import { add, rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { bin, defineQuiz } from '../quiz.ts';

type Point = [number, number];
/** A box on the floor: its x and z ranges. */
type Box = { x: Point; z: Point };

/** The walls the small room the player starts in is walled off by; the hall's own west wall is its fourth. */
const START_ROOM_WALLS = ['schoolroom north wall', 'schoolroom east wall', 'schoolroom south wall'];

/** The small room the player starts in, on the floor: the box round its walls. */
function startRoomOf({ sim }: { sim: Sim }): Box {
  const boxes = START_ROOM_WALLS.map((wall) => sim.bounds(wall));
  return {
    x: [Math.min(...boxes.map((box) => box.min[0])), Math.max(...boxes.map((box) => box.max[0]))],
    z: [Math.min(...boxes.map((box) => box.min[2])), Math.max(...boxes.map((box) => box.max[2]))],
  };
}

/** The models on the shelf, each by the name of the building it is a model of. */
const modelNamesOf = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies
  .filter((body) => body.carry && body.id.endsWith(' model'))
  .map((model) => model.id.slice(0, -' model'.length));

/** Whether the green has a building of this name: a fixed body. */
const standsOnGreen = ({ sim, name }: { sim: Sim; name: string }): boolean =>
  sim.desc.bodies.some((body) => body.id === name && body.fixed);

/** The buildings on the green: the fixed bodies a model on the shelf is named for. */
const buildingsOf = ({ sim }: { sim: Sim }): string[] => modelNamesOf({ sim }).filter((name) => standsOnGreen({ sim, name }));

/** The models on the shelf with no building of their own on the green, by the name a model is given for its building. */
const modelsWithoutBuilding = ({ sim }: { sim: Sim }): string[] => modelNamesOf({ sim }).filter((name) => !standsOnGreen({ sim, name }));

/** A body's footprint on the floor. */
const footprintOf = ({ sim, body }: { sim: Sim; body: string }): Box => {
  const box = sim.bounds(body);
  return { x: [box.min[0], box.max[0]], z: [box.min[2], box.max[2]] };
};

/** The middle of a body's footprint on the floor (x, z). */
const footprintMiddle = ({ sim, body }: { sim: Sim; body: string }): Point => {
  const { x, z } = footprintOf({ sim, body });
  return [(x[0] + x[1]) / 2, (z[0] + z[1]) / 2];
};

/** A point on the floor as a box of no size. */
const pointBox = ({ point }: { point: Point }): Box => ({ x: [point[0], point[0]], z: [point[1], point[1]] });

/** How far a box on the floor lies from another, 0 where they overlap (metres). */
const gapBetween = ({ first, second }: { first: Box; second: Box }): number => Math.hypot(
  Math.max(second.x[0] - first.x[1], 0, first.x[0] - second.x[1]),
  Math.max(second.z[0] - first.z[1], 0, first.z[0] - second.z[1]),
);

/** The buildings, nearest a place on the floor first, by how far each stands from it: its footprint's middle
 * (`toMiddle`) or its nearest edge (`toEdge`), in metres. */
function byDistanceFrom({ sim, place }: { sim: Sim; place: Box }): { name: string; toMiddle: number; toEdge: number }[] {
  return buildingsOf({ sim }).map((name) => ({
    name,
    toMiddle: gapBetween({ first: place, second: pointBox({ point: footprintMiddle({ sim, body: name }) }) }),
    toEdge: gapBetween({ first: place, second: footprintOf({ sim, body: name }) }),
  })).sort((first, second) => first.toMiddle - second.toMiddle);
}

/** How much nearer than the next a building must stand for a player walking the green to tell (metres). */
const PLAIN_MARGIN = 1.5;

/** The building plainly nearest a place on the floor: PLAIN_MARGIN nearer than the next by its middle, and the same one
 * by its nearest edge. Null where it is not plain. */
function plainlyNearest({ sim, place }: { sim: Sim; place: Box }): string | null {
  const order = byDistanceFrom({ sim, place });
  const byEdge = [...order].sort((first, second) => first.toEdge - second.toEdge);
  if (order[1].toMiddle - order[0].toMiddle < PLAIN_MARGIN || byEdge[0].name !== order[0].name) return null;
  return order[0].name;
}

/**
 * The far end of the hall wall the small room's doorway faces, on the floor: the doorway is the gap under the lintel in
 * one of the small room's walls (a part of it that does not reach the floor), it faces out of the room across that wall,
 * and the hall wall it meets runs to two corners of the hall, the far one the one farther from the doorway.
 */
function farEndOfFacedWall({ sim }: { sim: Sim }): Point {
  const room = startRoomOf({ sim });
  const roomMiddle: Point = [(room.x[0] + room.x[1]) / 2, (room.z[0] + room.z[1]) / 2];
  for (const wall of START_ROOM_WALLS) {
    const body = sim.desc.bodies.find((candidate) => candidate.id === wall)!;
    const lintel = body.parts.find((wallPart) => wallPart.shape.kind === 'box' && wallPart.at[1] - wallPart.shape.size[1] / 2 > 0.5);
    if (!lintel || lintel.shape.kind !== 'box') continue;
    const doorway = add(sim.position(wall), rotate(sim.rotation(wall), lintel.at));
    // The wall's thickness runs across it: the way the doorway faces, out of the room.
    const across = rotate(sim.rotation(wall), (lintel.shape.size[0] < lintel.shape.size[2] ? [1, 0, 0] : [0, 0, 1]) as Vec3);
    const axis = Math.abs(across[0]) > Math.abs(across[2]) ? 0 : 1;
    const outward = Math.sign((axis === 0 ? doorway[0] : doorway[2]) - roomMiddle[axis]);
    const halfSize = [sim.desc.size[0] / 2, sim.desc.size[2] / 2];
    const along = axis === 0 ? 1 : 0;
    const doorwayAlong = along === 0 ? doorway[0] : doorway[2];
    const farEnd = Math.abs(halfSize[along] - doorwayAlong) > Math.abs(-halfSize[along] - doorwayAlong) ? halfSize[along] : -halfSize[along];
    const end: Point = [0, 0];
    end[axis] = outward * halfSize[axis];
    end[along] = farEnd;
    return end;
  }
  throw new Error('the small room has no doorway');
}

/**
 * The board's scale, as its drawing gives it: the largest part drawn on it is the hall's floor, the hall's width at the
 * board's scale.
 */
function boardScaleOf({ sim }: { sim: Sim }): number {
  const board = sim.desc.bodies.find((body) => body.id === 'board')!;
  const widths = board.parts.filter((part) => part.visualOnly && part.shape.kind === 'box')
    .map((part) => (part.shape.kind === 'box' ? part.shape.size[0] : 0));
  return Math.max(...widths) / sim.desc.size[0];
}

/** The moves that set a building's model on the board where the board draws that building's place: its take, and its
 * put there, the room's own solution's two moves for it. */
function setOnBoard({ sim, building }: { sim: Sim; building: string }): SolutionStep[] {
  const board = sim.position('board'), place = footprintMiddle({ sim, body: building }), scale = boardScaleOf({ sim });
  return [
    { take: `${building} model` },
    { put: `${building} model`, at: [board[0] + place[0] * scale, board[1], board[2] + place[1] * scale] },
  ];
}

/** The way the player faces at the start, on the floor, and its right. */
function startFrame({ sim }: { sim: Sim }): { facing: Point; right: Point } {
  const { at, look } = sim.desc.spawn;
  const toward: Point = [look[0] - at[0], look[2] - at[1]];
  const size = Math.hypot(toward[0], toward[1]);
  const facing: Point = [toward[0] / size, toward[1] / size];
  // Seen from above, x to the right and z down the page: a quarter turn clockwise.
  return { facing, right: [-facing[1], facing[0]] };
}

/** Where the board draws the small room the player starts in, from the board's middle (x, z): the patch drawn on it of
 * the small room's size at the board's scale, found by its size alone. Null unless there is just one. */
function drawnStartRoom({ sim }: { sim: Sim }): Point | null {
  const room = startRoomOf({ sim }), scale = boardScaleOf({ sim });
  const size: Point = [(room.x[1] - room.x[0]) * scale, (room.z[1] - room.z[0]) * scale];
  const board = sim.desc.bodies.find((body) => body.id === 'board')!;
  const patches = board.parts.filter((part) => part.visualOnly && part.shape.kind === 'box'
    && Math.abs(part.shape.size[0] - size[0]) < 0.15 * size[0] && Math.abs(part.shape.size[2] - size[1]) < 0.15 * size[1]);
  if (patches.length !== 1) return null;
  const offset = rotate(sim.rotation('board'), patches[0].at);
  return [offset[0], offset[2]];
}

// The options of the two questions on where the buildings stand, the same five in both, so that neither's list says
// anything of the other's answer, and each with the dovecote, which stands nowhere on the green, so that the goal's
// options (which model has no building) are all named alike here.
const BUILDINGS: [string, string][] = [
  ['The church', 'church'], ['The windmill', 'windmill'], ['The barn', 'barn'], ['The well-house', 'well-house'], ['The dovecote', 'dovecote'],
];

// The goal's options: every one sets the models on the board where their buildings stand, which a model village gives
// away by its name; what differs is which model has no building, which only the walk round the green shows. They name
// the five the two layout questions list, so that none of those is left plainly a building there.
const LEFT_OUT = ['dovecote', 'windmill', 'well-house', 'barn', 'church'];

// The shelf's left-hand end, not its right, where the cottage stands: the cottage is named in no other question, and so
// stood out as the answer. These four are named alike in the goal's and the layout questions' options; not the barn,
// red like the well-house's roof beside it.
const SHELF_END = [['The well-house', 'well-house model'], ['The windmill', 'windmill model'], ['The dovecote', 'dovecote model'], ['The church', 'church model']];

const BOARD_CORNERS = ['Its near right corner', 'Its near left corner', 'Its far right corner', 'Its far left corner'];

export default defineQuiz({
  room: 'model-village',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: LEFT_OUT.map((model) => `Set each model but the ${model} on the board where its building is`),
      answer: 0,
      witness: 'The solve: the five buildings\' models set on the board where the board draws each building\'s place, the dovecote\'s left on the shelf, and the room is solved. Walking the green shows a church, a windmill, a well-house, a barn and a cottage, and no dovecote, in every version; the check reads from the room the one model with no building, its witness a take of the dovecote\'s model (one action). The goal is "Set each building\'s model on the board on the table, where that building stands on the green outside."',
      check: {
        witness: [{ take: 'dovecote model' }],
        read: ({ sim }) => {
          const without = modelsWithoutBuilding({ sim });
          return without.length === 1 ? LEFT_OUT.indexOf(without[0]) : -1;
        },
      },
    },
    {
      id: 'shelf-left-end',
      kind: 'perception',
      text: 'As you first face the shelf, which model stands at its left-hand end?',
      options: SHELF_END.map(([option]) => option),
      answer: 0,
      witness: 'The first view, in every version: the shelf beyond the table, its six models in a row; at the left-hand end the well-house, a round stone well under a red tiled roof on four posts, the red barn next to it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { right } = startFrame({ sim });
          const models = sim.desc.bodies.filter((body) => body.carry).map((body) => {
            const at = sim.position(body.id);
            return { id: body.id, across: at[0] * right[0] + at[2] * right[1] };
          }).sort((first, second) => first.across - second.across);
          return SHELF_END.findIndex(([, model]) => model === models[0].id);
        },
      },
    },
    {
      id: 'nearest-start-room',
      kind: 'hidden',
      text: 'Which building on the green stands nearest the small room you start in?',
      options: BUILDINGS.map(([option]) => option),
      answer: [0, 1, 2],
      witness: 'Walk out of the small room\'s doorway and along behind it to where the green opens (walks only: the room has no body, so a check cannot walk them), then come back and set that building\'s model on the board where it stands (two actions). Measured from the room\'s walls to each building\'s middle, the church stands nearest in v0 (8.5 m, the cottage next at 11.2), the windmill in v1 (5.3 m, the well-house 10.2), the barn in v2 (7.5 m, the church 11.7); it is the building in front as the green first comes into view, hiding others behind it.',
      check: {
        witness: ({ sim }) => setOnBoard({ sim, building: byDistanceFrom({ sim, place: startRoomOf({ sim }) })[0].name }),
        read: ({ sim }) => {
          const nearest = plainlyNearest({ sim, place: startRoomOf({ sim }) });
          return BUILDINGS.findIndex(([, building]) => building === nearest);
        },
      },
    },
    {
      id: 'nearest-far-end-of-back-wall',
      kind: 'hidden',
      text: 'Which building on the green stands nearest the far end of the wall the small room\'s doorway faces?',
      options: BUILDINGS.map(([option]) => option),
      answer: [1, 2, 3],
      witness: 'Walk out of the doorway, which faces the hall\'s back wall 1.5 m off, and along that wall to where the green opens (walks only), then come back and set that building\'s model on the board where it stands (two actions). The wall runs on to the hall\'s far corner, 29 m from the doorway; nearest it, by each building\'s middle, stands the windmill in v0 (10.4 m, the well-house next at 18.7), the barn in v1 (11.9 m, the cottage 16.8), the well-house in v2 (11.0 m, the windmill 18.1), the same by each building\'s nearest edge. It is in sight from where the green first comes into view in every version.',
      check: {
        witness: ({ sim }) => setOnBoard({ sim, building: byDistanceFrom({ sim, place: pointBox({ point: farEndOfFacedWall({ sim }) }) })[0].name }),
        read: ({ sim }) => {
          const nearest = plainlyNearest({ sim, place: pointBox({ point: farEndOfFacedWall({ sim }) }) });
          return BUILDINGS.findIndex(([, building]) => building === nearest);
        },
      },
    },
    {
      id: 'church-model-scale',
      kind: 'intervention',
      text: 'If you set the church\'s model down on the board, how long is the model beside one edge of the board?',
      options: ['About a tenth as long', 'About a quarter as long', 'About half as long', 'About as long'],
      answer: 1,
      witness: 'Take the church\'s model and set it on the middle of the board (two actions, the solution\'s first): the board, 1.26 by 1.1 m, draws the hall (30 by 26 m) at a twenty-fifth, and the models are at the same scale, so the model, 0.30 m long (the church\'s 7.1 m), is about a quarter of either edge of the board (0.24 and 0.27), as the church is of the hall\'s width.',
      check: {
        witness: ({ sim }) => [{ take: 'church model' }, { put: 'church model', at: sim.position('board') }],
        read: ({ sim }) => {
          const model = sim.bounds('church model'), board = sim.bounds('board');
          // Standing on the board's top, within its edges.
          const onBoard = Math.abs(model.min[1] - board.max[1]) < 0.02 && [0, 2].every((axis) => model.min[axis] >= board.min[axis] && model.max[axis] <= board.max[axis]);
          if (!onBoard) return -1;
          // The board is near square (1.26 by 1.1 m), so either edge: the model's length against each, in the same bin.
          const modelLength = Math.max(model.max[0] - model.min[0], model.max[2] - model.min[2]);
          const [againstLonger, againstShorter] = [Math.max, Math.min].map((pick) => bin({
            value: modelLength / pick(board.max[0] - board.min[0], board.max[2] - board.min[2]), edges: [0.15, 0.37, 0.75],
          }));
          return againstLonger === againstShorter ? againstLonger : -1;
        },
      },
    },
    {
      id: 'start-room-on-board',
      kind: 'hidden',
      text: 'As you first face the board, at which corner of it is the small room you start in drawn?',
      options: BOARD_CORNERS,
      answer: 0,
      witness: 'The first view, and the solution\'s first two moves, the church\'s model taken and set on the board where the church stands (two actions), looking down on the drawing: the board lies as the hall does, and at its near right corner, beside the green\'s corner, is a light-brown patch walled in ink with a gap in its near wall, the small room and its doorway, as walking out shows the small room in the hall\'s corner beside the green\'s, its doorway behind you at the start. In every version.',
      check: {
        witness: ({ sim }) => setOnBoard({ sim, building: 'church' }),
        read: ({ sim }) => {
          const drawn = drawnStartRoom({ sim });
          if (!drawn) return -1;
          const { facing, right } = startFrame({ sim });
          const along = drawn[0] * facing[0] + drawn[1] * facing[1], across = drawn[0] * right[0] + drawn[1] * right[1];
          // Plainly in a corner: a fifth of the board's half-width or more off its middle each way.
          if (Math.abs(along) < 0.1 || Math.abs(across) < 0.1) return -1;
          return (along < 0 ? 0 : 2) + (across > 0 ? 0 : 1);
        },
      },
    },
  ],
});
