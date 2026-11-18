//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Interior walls: a building's walls, each from one point on the floor to another, with doorways cut through it where
// a room asks (`r.wall` in builder.ts). A wall is a fixed body of boxes, so everything that meets a fixed part meets it
// (the robot's body, a player walking, a beam, the crosshair, a piece set down); this file lays out its boxes, says
// where its doorways are, and gives a player who walks without a body the footprint of a wall that runs askew.
//
// A wall's body stands at its middle, on the floor, turned about the upright so that its own x runs along it from its
// first point to its second and its own z across it. Its parts are the stretches of solid wall between its doorways,
// each a box from the floor to the wall's top, and over each doorway that has one a lintel, a box from the doorway's
// head to the top.

import { add, quatFromEuler, rotate, type Quat, type Vec3 } from './math.ts';
import type { PartDef, RoomDesc, WallDef } from './types.ts';

/** How thick a wall is unless a room says (metres): a stud wall's, the boards of Loft maze's walls. */
export const WALL_THICKNESS = 0.12;
/** A doorway's width and height unless a room says (metres): a door's. The robot is 0.52 m across and 1.78 m tall. */
export const DOORWAY = { width: 0.9, height: 2.1 };
/** A stretch of wall shorter than this beside a doorway, or between two, is left out (metres). */
const SLIVER = 0.001;

/** One box of a wall, in the wall's own frame: its middle and its size. */
export interface WallBox { at: Vec3; size: Vec3; lintel: boolean }

/**
 * The boxes a wall is built of, in its own frame (see the top of this file): the stretches between its doorways, floor
 * to top, and a lintel over each doorway lower than the wall that has one. Throws if a doorway runs past an end of the
 * wall, overlaps another, or has no width or height, or is higher than the wall.
 */
export function wallBoxes({ wall, name }: { wall: WallDef; name: string }): WallBox[] {
  const { length: span, height, thickness } = wall;
  if (!(span > 0) || !(height > 0) || !(thickness > 0)) throw new Error(`${name}: a wall needs a length, a height and a thickness above 0`);
  const doorways = [...wall.doorways].sort((one, other) => one.at - other.at);
  doorways.forEach((doorway, index) => {
    const label = `${name}: the doorway at ${doorway.at} m`;
    if (!(doorway.width > 0) || !(doorway.height > 0)) throw new Error(`${label} needs a width and a height above 0`);
    if (doorway.height > height + 1e-9) throw new Error(`${label} is ${doorway.height} m high, higher than its wall (${height} m)`);
    if (doorway.at - doorway.width / 2 < -1e-9 || doorway.at + doorway.width / 2 > span + 1e-9) {
      throw new Error(`${label} runs past an end of its wall, which is ${span.toFixed(3)} m long`);
    }
    const before = doorways[index - 1];
    if (before && before.at + before.width / 2 > doorway.at - doorway.width / 2 + 1e-9) throw new Error(`${label} overlaps the one at ${before.at} m`);
  });
  const boxes: WallBox[] = [];
  // Along the wall in its own frame, from -span / 2 to span / 2.
  const stretch = ({ from, to }: { from: number; to: number }) => {
    if (to - from >= SLIVER) boxes.push({ at: [(from + to) / 2 - span / 2, height / 2, 0], size: [to - from, height, thickness], lintel: false });
  };
  let solidFrom = 0;
  for (const doorway of doorways) {
    stretch({ from: solidFrom, to: doorway.at - doorway.width / 2 });
    solidFrom = doorway.at + doorway.width / 2;
    const over = height - doorway.height;
    if (doorway.lintel && over >= SLIVER) {
      boxes.push({ at: [doorway.at - span / 2, doorway.height + over / 2, 0], size: [doorway.width, over, thickness], lintel: true });
    }
  }
  stretch({ from: solidFrom, to: span });
  return boxes;
}

/** A doorway where the room has built it: its middle on the floor, the way through it (level), and its size. */
export interface Doorway { wall: string; index: number; at: Vec3; through: Vec3; width: number; height: number; thickness: number }

/** Every interior wall's doorways, where the room builds them, wall by wall and along each wall from its first point. */
export function doorwaysOf({ desc }: { desc: RoomDesc }): Doorway[] {
  return desc.bodies.flatMap((body) => {
    if (!body.wall) return [];
    const turn = quatFromEuler(body.rot);
    const { length: span, thickness } = body.wall;
    return [...body.wall.doorways].sort((one, other) => one.at - other.at).map((doorway, index) => ({
      wall: body.id, index,
      at: add(body.at, rotate(turn, [doorway.at - span / 2, 0, 0])),
      through: rotate(turn, [0, 0, 1]),
      width: doorway.width, height: doorway.height, thickness,
    }));
  });
}

/**
 * The footprint of one of a wall's boxes for a player who walks without a body (src/play/player.ts keeps them out of
 * level boxes round each part): the box's own level box, where it runs along the room's x or z, as any part's is; else,
 * for a wall that runs askew, the level boxes of slices along it no longer than it is thick, which keep as close to it
 * as half its thickness rather than standing in the way across the whole rectangle the wall runs corner to corner of.
 */
export function wallFootprints({ part, at, rot }: { part: PartDef; at: Vec3; rot: Quat }): { min: Vec3; max: Vec3 }[] {
  if (part.shape.kind !== 'box') return [];
  const [length, height, thickness] = part.shape.size;
  const partTurn = quatFromEuler(part.rot);
  const along = rotate(rot, rotate(partTurn, [1, 0, 0]));
  const square = Math.abs(along[0]) > 1 - 1e-9 || Math.abs(along[2]) > 1 - 1e-9;
  const slices = square ? 1 : Math.max(1, Math.ceil(length / thickness));
  const out: { min: Vec3; max: Vec3 }[] = [];
  for (let slice = 0; slice < slices; slice++) {
    const from = -length / 2 + (slice * length) / slices, to = from + length / slices;
    const corners: Vec3[] = [];
    for (const x of [from, to]) for (const y of [-height / 2, height / 2]) for (const z of [-thickness / 2, thickness / 2]) {
      corners.push(add(at, rotate(rot, add(part.at, rotate(partTurn, [x, y, z])))));
    }
    out.push({
      min: [0, 1, 2].map((axis) => Math.min(...corners.map((corner) => corner[axis]))) as Vec3,
      max: [0, 1, 2].map((axis) => Math.max(...corners.map((corner) => corner[axis]))) as Vec3,
    });
  }
  return out;
}

/**
 * What is wrong with a room's interior walls: an end of one outside the room's floor, or one higher than the room.
 */
export function wallProblems({ desc }: { desc: RoomDesc }): string[] {
  const problems: string[] = [];
  const [width, roomHeight, depth] = desc.size;
  for (const body of desc.bodies) {
    if (!body.wall) continue;
    const turn = quatFromEuler(body.rot);
    for (const end of [-1, 1]) {
      const at = add(body.at, rotate(turn, [(end * body.wall.length) / 2, 0, 0]));
      if (Math.abs(at[0]) > width / 2 + 1e-3 || Math.abs(at[2]) > depth / 2 + 1e-3) problems.push(`wall ${body.id} has an end outside the room, at ${at[0].toFixed(2)}, ${at[2].toFixed(2)}`);
    }
    if (body.wall.height > roomHeight + 1e-3) problems.push(`wall ${body.id} is ${body.wall.height} m high, higher than the room (${roomHeight} m)`);
  }
  return problems;
}
