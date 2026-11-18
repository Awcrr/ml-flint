//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drop door, with a toy: the room of drop-door.ts built unchanged, and on a bench by its partition a doll's house whose
// front door hangs from a lift slat by a cord, with a toy brick beside it.
//
// The room. Everything but the toy is Drop door's own, taken from its default export: its build, called first, and its
// title, family, palette, size, start, goal, notes, solution and three variants (read drop-door.ts's header for the
// machine, the crux, the trap and the variants). Only the id (drop-door-toy) and the abilities (Drop door's, and
// analogy) are this room's, and the bench, the house and the toy that its build adds after. A change to Drop door
// changes this room with it, its `changes` too, so the two stay one machine.
//
// The toy. On a bench against the partition's front face, left of the doorway, stands a doll's house, 0.5 m wide and
// 0.6 m to its eaves. Its front door (0.15 by 0.17 m, painted teal) hangs in two guides on its front and shuts a
// doorway 0.12 by 0.15 m. A cord from the door's top runs up to the foot of a lift slat that slides in a channel up the
// front, with a lift bar on a crosshead at its top: a click lifts the slat 15 cm and the door with it, and the next
// click (or a right click) lets the slat back down and the door comes down with it. A red toy brick, 5 by 2.5 by 2.5
// cm, lies on a green mat on the bench beside the house. It goes down only in its places (seatsOnly 'strict'): back on
// its mat, any way round, or in a socket painted on the doorstep under the door, lying across the doorway, lying along
// it or on end (every square turn it has, so none is refused for its turn), and the socket takes it only while the door
// is up and out of its way. Raise the door, set the brick under it and let the slat down: the door rests on the brick,
// 1.9 cm up with the brick lying, 4.5 cm with it on end, its cord slack and its slat back down, held by nothing but the
// brick. Take the brick and the door drops shut. It is all a working toy, and there is no goal in it.
//
// Why. The room measures analogical transfer: the room's insight, that anything rigid under the raised door holds it
// and frees the one hook for the truck, shown working on other parts in the same scene and never pointed out. The slat and its cord stand for the winch, the hook and the ring (what holds
// the door up and is then free), and the brick for the stop block (the loose piece that props it). The toy shows the
// principle and not the answer: its lifter has no second job, its prop is a red oblong and not an oak cube, and it says
// nothing of which piece in the room props the door, where it goes in each variant (on the floor under the door at the
// partition's front or back, or overhanging the truck's deck in v2), or that the freed hook then hauls the truck. The
// house is the same in all three variants, and nothing names it: the goal and the notes are Drop door's.
//
// How the two are compared. The rooms are one machine with one title, so a player cannot tell from either which room it
// is; only the id differs, and an agent is never told it. A human player is given one or the other, never both, and
// agents play both; solve rates are compared per variant, with the actions taken and the resets before the solve and
// solves at the first try. Whatever differs is the toy's. Both are listed under Pulleys and winches as
// Drop door; the room list, its tests and the release key everything by id, so two rooms of one title are fine.
//
// The machine is exactly Drop door's. The toy's cord is in the same cable solve as the room's cables (Sim.solveCables
// solves every cable as one system), but shares no body with them, and changes nothing there. The bench, the house and
// the toy touch nothing of the machine: the bench stands 2 cm off the partition and 0.5 m from the door's guides.
//
// The toy cannot serve the room: its brick goes nowhere but its mat and the socket under the house's door, so it never
// reaches the room's floor, rails, block, truck or door, and every put of it there is refused. A brick that went down
// anywhere would serve: stood on end on the floor under the door at v1's and v2's place, with the block lifted onto it
// and tipped onto an edge about 15 degrees, it holds the block's corner up at 0.462 m, the door comes down on it at
// 0.460 to 0.467 m, over v2's crate at 0.46, and the hook hauls the truck out. Without the brick the block there holds
// the door at 0.379. A brick that goes only into the toy's own places closes that and every other use of it in the
// machine at once, where a smaller loose brick would leave the block tilted on it. The hook and the stop block can
// still be carried to the bench (the hook's cable reaches its right end in every variant, and the house's door in v1
// and v2), and do nothing for the room there. The brick weighs 0.1 kg; nothing heavier than the toy's own door, 0.25
// kg, comes down on it.
//
// How it is built. The bench and the house are fixed bodies, the house one body of walls, roof, chimney and painted
// windows; the door's guides are solid strips 3 mm clear of it and flush with its face, and the slat's channel only
// drawn. The door is on a passive slide with friction 1, free to rise 17 cm; the slat is on a clicked slide, two stops
// 15 cm apart, pushing 20 N at most. The cord is 3 mm longer than the gap, so the shut door stands on its slide's limit
// and not on the cord. Drop door's build runs first, so its bodies and joints keep the ids they have there. The handle
// is named "house lift". From the start the house is in view left of the room's door; at 6 m its door is small, and a
// player walks up to it to see it work, as to any part. There is no picture for the room list yet.

import { defineRoom, part, type BodyRef, type Builder } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef } from '../core/types.ts';
import dropDoor from './drop-door.ts';
import { trig } from '../core/exact-math.ts';

// The bench, against the partition's front face (z = -1.6) left of the doorway, clear of the partition by 2 cm.
const BENCH_X = -2.25, BENCH_Z = -1.34, BENCH_LENGTH = 1.1, BENCH_DEPTH = 0.48, BENCH_TOP = 0.72, BENCH_BOARD = 0.05;
// The doll's house on it, its back to the partition: its foot's middle, and its size.
const HOUSE_X = -2.42, HOUSE_DEPTH = 0.25, HOUSE_FRONT = -1.305;
const HOUSE_WIDTH = 0.5, HOUSE_HEIGHT = 0.6, ROOF_RISE = 0.17, HOUSE_WALL = 0.02, EAVES = 0.03;
// The doorway in its front wall, and the door that shuts it, hung in front of the wall in two guides.
const DOORWAY_WIDTH = 0.12, DOORWAY_HEIGHT = 0.15;
const TOY_DOOR_WIDTH = 0.15, TOY_DOOR_HEIGHT = 0.17, TOY_DOOR_THICK = 0.02, TOY_DOOR_GAP = 0.003, TOY_DOOR_FOOT = 0.005;
const TOY_DOOR_RISE = 0.17; // as far as its guides let it rise
// The lift slat above the door, in a channel up the front wall, and the cord from its foot down to the door's top.
const SLAT_LIFT = 0.15, SLAT_WIDTH = 0.025, SLAT_LENGTH = 0.1, SLAT_THICK = 0.01, CHANNEL_DEPTH = 0.016;
const CROSSHEAD_WIDTH = 0.2, CROSSHEAD_HEIGHT = 0.022;
const CORD = 0.1, CORD_SLACK = 0.003;
// The toy brick, lying on its mat on the bench beside the house; and where it goes under the door, its middle in the
// doorway's middle, 1.3 cm in front of the wall, so that lying either way or on end it is all under the door.
const BRICK: Vec3 = [0.05, 0.025, 0.025], BRICK_MASS = 0.1;
const BRICK_AT: Vec3 = [HOUSE_X + HOUSE_WIDTH / 2 + 0.12, BENCH_TOP + BRICK[1] / 2 + 0.001, HOUSE_FRONT + 0.085];
const UNDER_DOOR_Z = HOUSE_FRONT + 0.013;

const BENCH_WOOD = '#9b7653', BENCH_DARK = '#6f5236';
const HOUSE_WALLS = '#eadcb4', HOUSE_TRIM = '#f6f1e4', HOUSE_INSIDE = '#4f4033', ROOF = '#a4483b', CHIMNEY = '#8c3d32';
const TOY_DOOR_PAINT = '#4f8790', TOY_DOOR_PANEL = '#3f6f77', PANE = '#a9cbd6', BRASS = '#c9a24a', BRICK_RED = '#c43a2f';
const MAT = '#6f8f6a', SOCKET = '#d8cfb8';

/** The bench: a top on four legs, with a rail between the legs at each end and one along the back. */
function buildBench({ builder }: { builder: Builder }): void {
  const legHeight = BENCH_TOP - BENCH_BOARD, legX = BENCH_LENGTH / 2 - 0.06, legZ = BENCH_DEPTH / 2 - 0.05;
  builder.body({
    name: 'bench', at: [BENCH_X, 0, BENCH_Z], fixed: true, color: BENCH_WOOD,
    parts: [
      part.box([BENCH_LENGTH, BENCH_BOARD, BENCH_DEPTH], { at: [0, BENCH_TOP - BENCH_BOARD / 2, 0] }),
      ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) =>
        part.box([0.05, legHeight, 0.05], { at: [sideX * legX, legHeight / 2, sideZ * legZ], color: BENCH_DARK }))),
      ...[-1, 1].map((sideX) => part.box([0.03, 0.05, 2 * legZ], { at: [sideX * legX, 0.18, 0], color: BENCH_DARK, visualOnly: true })),
      part.box([2 * legX, 0.05, 0.03], { at: [0, 0.18, -legZ], color: BENCH_DARK, visualOnly: true }),
    ],
  });
}

/** A window painted on the house's front: a pane in a frame, with a bar across it. */
function windowParts({ x, y, front }: { x: number; y: number; front: number }): PartDef[] {
  return [
    part.box([0.1, 0.11, 0.004], { at: [x, y, front + 0.002], color: HOUSE_TRIM, visualOnly: true }),
    part.box([0.08, 0.09, 0.004], { at: [x, y, front + 0.004], color: PANE, visualOnly: true }),
    part.box([0.08, 0.008, 0.004], { at: [x, y, front + 0.006], color: HOUSE_TRIM, visualOnly: true }),
    part.box([0.008, 0.09, 0.004], { at: [x, y, front + 0.006], color: HOUSE_TRIM, visualOnly: true }),
  ];
}

/**
 * The doll's house, fixed on the bench: four walls, a doorway in the front one, a gabled roof and a chimney, windows
 * painted on its front, the door's two guides and the slat's channel. Its origin is the middle of its foot.
 */
function buildHouse({ builder }: { builder: Builder }): BodyRef {
  const halfWidth = HOUSE_WIDTH / 2, halfDepth = HOUSE_DEPTH / 2, front = halfDepth, wallZ = front - HOUSE_WALL / 2;
  const sideWidth = halfWidth - DOORWAY_WIDTH / 2;
  const roofX = halfWidth + EAVES, roofZ = halfDepth + EAVES;
  // The door's guides: a strip each side of it, standing on the bench, flush with its face.
  const guideX = TOY_DOOR_WIDTH / 2 + 0.003 + 0.005, guideHeight = TOY_DOOR_FOOT + TOY_DOOR_HEIGHT + SLAT_LIFT + 0.01;
  const guideDepth = TOY_DOOR_GAP + TOY_DOOR_THICK;
  // The slat's channel: a strip each side of it, from just above the slat's foot to under the eaves.
  const slatFoot = TOY_DOOR_FOOT + TOY_DOOR_HEIGHT + CORD;
  const channelX = SLAT_WIDTH / 2 + 0.006, channelFrom = slatFoot + 0.02, channelTo = HOUSE_HEIGHT - 0.01;
  return builder.body({
    name: "doll's house", at: [HOUSE_X, BENCH_TOP, HOUSE_FRONT - halfDepth], fixed: true, color: HOUSE_WALLS,
    parts: [
      part.box([HOUSE_WIDTH, HOUSE_HEIGHT, HOUSE_WALL], { at: [0, HOUSE_HEIGHT / 2, -halfDepth + HOUSE_WALL / 2], color: HOUSE_INSIDE }),
      ...[-1, 1].map((side) => part.box([HOUSE_WALL, HOUSE_HEIGHT, HOUSE_DEPTH - 2 * HOUSE_WALL], { at: [side * (halfWidth - HOUSE_WALL / 2), HOUSE_HEIGHT / 2, 0] })),
      ...[-1, 1].map((side) => part.box([sideWidth, HOUSE_HEIGHT, HOUSE_WALL], { at: [side * (DOORWAY_WIDTH / 2 + sideWidth / 2), HOUSE_HEIGHT / 2, wallZ] })),
      part.box([DOORWAY_WIDTH, HOUSE_HEIGHT - DOORWAY_HEIGHT, HOUSE_WALL], { at: [0, (HOUSE_HEIGHT + DOORWAY_HEIGHT) / 2, wallZ] }),
      // Inside, the floor upstairs, seen through the doorway.
      part.box([HOUSE_WIDTH - 2 * HOUSE_WALL, 0.015, HOUSE_DEPTH - 2 * HOUSE_WALL], { at: [0, 0.29, 0], color: HOUSE_INSIDE, visualOnly: true }),
      // The roof, a gable along the front, and a chimney through it.
      part.hull([
        [-roofX, HOUSE_HEIGHT, roofZ], [roofX, HOUSE_HEIGHT, roofZ], [-roofX, HOUSE_HEIGHT, -roofZ], [roofX, HOUSE_HEIGHT, -roofZ],
        [-roofX, HOUSE_HEIGHT + ROOF_RISE, 0], [roofX, HOUSE_HEIGHT + ROOF_RISE, 0],
      ], { color: ROOF }),
      part.box([0.06, 0.16, 0.06], { at: [halfWidth - 0.11, HOUSE_HEIGHT + 0.12, -0.04], color: CHIMNEY }),
      ...windowParts({ x: -0.175, y: 0.13, front }), ...windowParts({ x: 0.175, y: 0.13, front }),
      ...windowParts({ x: -0.175, y: 0.44, front }), ...windowParts({ x: 0.175, y: 0.44, front }),
      // The doorstep, painted on the bench in front of the doorway, with a socket the brick sits in under the door.
      part.box([TOY_DOOR_WIDTH + 0.03, 0.003, 0.05], { at: [0, 0.0015, front + 0.025], color: HOUSE_TRIM, visualOnly: true, unlined: true }),
      part.box([BRICK[0] + 0.006, 0.001, BRICK[0] + 0.006], { at: [0, 0.0035, UNDER_DOOR_Z - (HOUSE_FRONT - halfDepth)], color: SOCKET, visualOnly: true }),
      // The brick's mat on the bench beside the house.
      part.box([BRICK[0] + 0.03, 0.002, BRICK[1] + 0.03], { at: [BRICK_AT[0] - HOUSE_X, 0.001, BRICK_AT[2] - (HOUSE_FRONT - halfDepth)], color: MAT, visualOnly: true, unlined: true }),
      ...[-1, 1].flatMap((side) => [
        part.box([0.01, guideHeight, guideDepth], { at: [side * guideX, guideHeight / 2, front + guideDepth / 2], color: HOUSE_TRIM }),
        part.box([0.008, channelTo - channelFrom, CHANNEL_DEPTH], { at: [side * channelX, (channelFrom + channelTo) / 2, front + CHANNEL_DEPTH / 2], color: HOUSE_TRIM, visualOnly: true }),
      ]),
    ],
  });
}

/**
 * The house's front door on its guides, the lift slat on its channel, the cord between them, and the brick. The door
 * slides freely; the slat is clicked up and back; the cord from the slat's foot to the door's top only pulls.
 */
function buildToy({ builder, house }: { builder: Builder; house: BodyRef }): void {
  const doorZ = HOUSE_FRONT + TOY_DOOR_GAP + TOY_DOOR_THICK / 2;
  const doorAt: Vec3 = [HOUSE_X, BENCH_TOP + TOY_DOOR_FOOT + TOY_DOOR_HEIGHT / 2, doorZ];
  const door = builder.body({
    name: 'house door', at: doorAt, mass: 0.25, friction: 0.6, restitution: 0, color: TOY_DOOR_PAINT,
    parts: [
      part.box([TOY_DOOR_WIDTH, TOY_DOOR_HEIGHT, TOY_DOOR_THICK]),
      ...[-0.04, 0.04].map((dy) => part.box([0.1, 0.055, 0.004], { at: [0, dy, TOY_DOOR_THICK / 2 + 0.002], color: TOY_DOOR_PANEL, visualOnly: true })),
      part.ball(0.007, { at: [0.055, -0.005, TOY_DOOR_THICK / 2 + 0.006], color: BRASS, visualOnly: true }),
      part.box([0.02, 0.008, 0.008], { at: [0, TOY_DOOR_HEIGHT / 2 + 0.004, 0], color: BRASS, visualOnly: true }),
    ],
  });
  builder.slide(builder.room, door, { at: doorAt, axis: [0, 1, 0], limits: [0, TOY_DOOR_RISE], friction: 1 });

  const slatFoot = BENCH_TOP + TOY_DOOR_FOOT + TOY_DOOR_HEIGHT + CORD;
  const slatZ = HOUSE_FRONT + 0.002 + SLAT_THICK / 2;
  const slatAt: Vec3 = [HOUSE_X, slatFoot + SLAT_LENGTH / 2, slatZ];
  // The crosshead's middle, in the slat's own coordinates: at its top, and clear of the channel's strips in front.
  const crossY = SLAT_LENGTH / 2 - CROSSHEAD_HEIGHT / 2, crossZ = HOUSE_FRONT + CHANNEL_DEPTH + 0.01 - slatZ;
  const slat = builder.body({
    name: 'lift slat', at: slatAt, mass: 0.1, role: 'worked',
    parts: [
      part.box([SLAT_WIDTH, SLAT_LENGTH, SLAT_THICK]),
      part.box([0.012, 0.012, 0.012], { at: [0, -SLAT_LENGTH / 2 - 0.004, 0], color: BRASS, visualOnly: true }),
      // A crosshead on its top, in front of the channel, for the handle.
      part.box([CROSSHEAD_WIDTH, CROSSHEAD_HEIGHT, 0.01], { at: [0, crossY, crossZ], visualOnly: true }),
      part.box([SLAT_WIDTH, CROSSHEAD_HEIGHT, crossZ - SLAT_THICK / 2 - 0.005], { at: [0, crossY, (crossZ - 0.005 + SLAT_THICK / 2) / 2], visualOnly: true }),
    ],
  });
  builder.slide(builder.room, slat, {
    at: slatAt, axis: [0, 1, 0], stops: [0, SLAT_LIFT], maxForce: 20,
    handle: { name: 'house lift', at: [0, crossY, crossZ + 0.005], normal: [0, 0, 1] },
  });

  const cordTop: Vec3 = [HOUSE_X, slatFoot - 0.008, slatZ], cordFoot: Vec3 = [HOUSE_X, BENCH_TOP + TOY_DOOR_FOOT + TOY_DOOR_HEIGHT + 0.006, doorZ];
  builder.cable({
    name: 'house cord', length: trig.hypot(cordTop[1] - cordFoot[1], cordTop[2] - cordFoot[2]) + CORD_SLACK,
    points: [[slat, cordTop], [door, cordFoot]],
  });

  // The brick goes down only into its places: under the door lying across the doorway, lying along it or on end (every
  // square turn it has, so none is refused for its turn), and back on its mat any way round, where its turn is nothing.
  const brick = builder.body({
    name: 'toy brick', at: BRICK_AT, mass: BRICK_MASS, carry: true, seatsOnly: 'strict', friction: 0.8, restitution: 0, color: BRICK_RED,
    parts: [part.box(BRICK)],
  });
  const underDoor: { name: string; rot: Vec3; height: number }[] = [
    { name: 'under the door, lying across', rot: [0, 0, 0], height: BRICK[1] },
    { name: 'under the door, lying along', rot: [0, 90, 0], height: BRICK[1] },
    { name: 'under the door, on end', rot: [0, 0, 90], height: BRICK[0] },
  ];
  for (const { name, rot, height } of underDoor) {
    builder.seat({ name: `brick ${name}`, body: house, at: [HOUSE_X, BENCH_TOP + height / 2 + 0.001, UNDER_DOOR_Z], rot, accepts: [brick] });
  }
  builder.seat({ name: 'brick mat', body: house, at: BRICK_AT, accepts: [brick], orient: 'any', holding: brick });
}

export default defineRoom({
  ...dropDoor,
  id: 'drop-door-toy',
  number: 278,
  abilities: [...(dropDoor.abilities ?? []), 'analogy'],
  build(builder, variant) {
    dropDoor.build(builder, variant);
    buildBench({ builder });
    const house = buildHouse({ builder });
    buildToy({ builder, house });
  },
});
