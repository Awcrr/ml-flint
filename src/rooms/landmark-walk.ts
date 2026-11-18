//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Landmark walk: a hall 10.5 m square, a station walled to the ceiling in its middle, a band of floor two tiles wide
// round it cut up by partitions, four tall towers about the band, and at the station, behind walls, two arms to point
// at two of them.
//
// The scene. The floor is laid in 1.5 m tiles, seven by seven, every other one darker; below, columns 1 to 7 count from
// the left wall and rows 1 to 7 from the back. The station fills the middle three tiles by three (columns 3 to 5, rows
// 3 to 5), walled to the ceiling, so the band round it is two tiles wide on every side. The partitions stand on the
// tile lines in the band, sage panels 2.4 m tall with a dark post at every tile corner along them. Four towers stand
// about the band, off the tile middles and lines, 3.7 m tall (a stone plinth, a square shaft, a lantern and a cap),
// red, blue, yellow and teal, so their tops show over the partitions from much of the band and their feet from wherever
// nothing stands between. The player starts on the front right tile facing north up the right-hand side. The station's
// front door is at the left end of its back wall, off row 2 in column 3; inside, a passage a tile wide runs south down
// the station's left side, turns east along its front, and at the east end turns north through the booth door, into the
// booth (columns 4 and 5, rows 3 and 4, 2.8 m square inside). Two iron posts stand on the middles of row 3's tiles in
// columns 4 and 5, 1.5 m apart, each on a low square stone dais a little wider than its arm's sweep: coming in through
// the booth door, facing north, the right post stands straight ahead and the left one to its left, as the goal names
// them. Each post carries a brass arm 0.95 m up, under the eye, 0.58 m from its pivot to a flat point painted the
// colour of its tower (the left one red, the right one blue), with a short tail and an iron ball on its end, so which
// end points shows from any side. An arm clicks round without end, five degrees a click either way (a left click
// turns it anticlockwise, seen from above). Its handle is the plain crank on its hub, lying along the arm and turning
// with it: it shows how the arm turns, and nothing at its point says where it should point, only at which tower. The
// left arm starts pointing north-west, into the booth's back left corner, and the right one south-east, the opposite
// way along the tiles' diagonal. The front door opens inward (south) and the booth door inward (north), each a quarter
// turn to lie along a wall, a grip on each face.
//
// The crux: knowing where something is that can no longer be seen. No tower can be seen from the booth, nor from
// anywhere an arm can be seen, looking up included; the way in turns twice inside walls to the ceiling. The bearing
// from each post has to be worked out from where the towers were seen from and the turns since: the tiles, and the
// partitions on their lines with a post at every corner, are the grid to reckon it by. With the station in the middle
// and the towers on every side of it, a tower's bearing from a post can be any heading. In v0, say, the red tower
// stands in row 7, a tenth of a tile east of the line between columns 2 and 3 and a sixth of a tile behind the row's
// middle: 2.1 m west of the left post and 5.75 m south, 20.1 degrees west of south. The goal holds when each arm points
// within 2.5 degrees of the heading from its own post to its tower's foot, both at once: half a click, so only the stop
// nearest the tower counts. Every answer's tower stands within 0.06 degrees of a stop's heading from its post (v0 0.06
// and 0.03, v1 0.03 and 0.06, v2 0.04 and 0.04), so the stop that counts does so with 2.4 degrees to spare and the
// stops either side are 4.9 degrees off at the least.
//
// The trap is to set an arm along the last stretch of the way (east, along the passage) or the way one came into the
// booth (north). The distractors: the direction a tower was last seen in, which is not its direction from the station
// (from the last spot on the shortest walk in where each is in sight, the heading to it is 10 to 66 degrees off its
// heading from its post: v0 red 66 and blue 10, v1 43 and 35, v2 13 and 61); and a tower of nearly the same colour, the
// teal one, a blue-green standing near the blue in v0 and v2, the goal's blue being the royal blue one. A heading
// reckoned from anywhere but each arm's own post is a click or more out on one arm at least, in every variant (from the
// booth's middle, midway between the posts, the other post, the booth door, the front door or the hall's middle).
//
// Variants: where the towers stand and the way through the partitions. The station, posts, arms, doors and start are
// the same in all three; the way goes one way or the other round the station to its front door, and a partition across
// the band closes the other way, leaving it a dead end to look down. Answers count clicks from the start.
//   v0  North up column 7 to row 1, west along row 1, down into row 2 beyond column 4, to the front door; the band is
//       closed across the left side on the line between rows 4 and 5. Red in the front band in row 7, just east of the
//       line between columns 2 and 3, down the dead end from the start; blue at the far end of row 1, just west of the
//       line between columns 1 and 2; yellow in column 6, teal in column 1 row 3. Left arm 23 left clicks (200.1
//       degrees from north), right arm 33 right (300.0).
//   v1  West along row 7 to column 1, north up column 2, east along row 2 to the front door; the band is closed across
//       the back on the line between columns 4 and 5. Red in column 6 just in front of the line between rows 6 and 7, a
//       tile west of the start; blue in column 1 just behind the line between rows 4 and 5, beyond a partition from
//       column 2; yellow in column 7 row 2, down the dead end; teal in column 3 row 1, near the front door. Left 33
//       left (150.0), right 23 right (249.9).
//   v2  North up the right-hand side past red to row 2 and west along it to the front door; the band is closed across
//       the front on the line between columns 3 and 4. Red in column 7 just behind the line between rows 2 and 3; blue
//       in row 1 just west of the line between columns 4 and 5, beyond a partition from row 2, with teal a tile and a
//       half east of it; yellow in column 1 row 6, down the dead end. Left 25 right (80.0), right 30 left (345.0).
// Told apart by looking from the way in: the towers and the partitions stand differently in each. The answers, as stops
// clockwise from north, 40 and 60, 30 and 50, 16 and 69, differ by nine clicks or more on each arm, so neither one
// variant's answer nor a near miss of it opens another.
//
// How it is built. The goal is a custom check: each arm's heading, its built heading (degrees from +x toward -z) plus
// its joint's position (which counts whole turns), against the heading from its post to its tower body's position,
// wrapped within half a turn. The variants list partition runs by tile index (along x or z, on which tile line, from
// which tile edge to which) and the towers' floor positions, on a 5 cm grid off the tile middles and lines, where the
// heading from the post falls within 0.1 degrees of a stop. A tower can stand anywhere in the band, on any heading
// from either post. Each post's
// dais, 1.24 m square and 0.18 m high, keeps a player's 0.28 m from any part of its arm's sweep at every stop, so an
// arm never swings through a player. The start is shared, since a room file has one. The station's walls reach the
// ceiling rather than carrying a roof, so the solution seen from above, which cuts the ceiling away, shows the booth;
// a camera standing back goes out through the room's walls but never through a part. The passage's two stretches are
// 1.4 m wide and 4.3 m long inside, with the booth door at the far end of the one and the front door at the far end of
// the other: outside the booth an arm can be seen only from the east part of the last stretch (east of x = 0.75), and a
// straight line from there past the booth's corner strikes the first stretch's west wall 1.6 m short of the front
// doorway.
// Why there are doors. The station has a front door and a booth door, which a player opens on the way in in any case,
// each with a grip on either face. They hide nothing and change no sight
// line: the bends keep the towers out of sight with them open or shut.
//
// Why it is built so. The hall is 10.5 m square, and the station in its middle, so that towers can stand on every side
// of it with room to walk past them. The arms turn five degrees a click, with a tolerance of
// half a click, so the stop that counts is the one nearest the tower; 72 stops a turn make 5,184 settings of the two
// arms. The doors, above. The towers are one set of four, red,
// blue, yellow and teal, the near-blue at the side; two true blues would leave the goal's "blue tower" in doubt. The
// floor's tiles and the partitions' posts are there because a bearing to within 2.5 degrees wants a grid to reckon by,
// not only a sense of where things were. The station is a booth behind a passage that bends twice, walled to the
// ceiling, rather than a booth with a door onto the hall: from a doorway straight into the hall the arms and a tower
// are seen from one spot. The arms start along a diagonal of the tiles, 23 to 33 clicks from every answer.
// The daises, above. The start is one for all three
// variants (the way differs past it). No body: the robot is only drawn.
//
// Other ways in:
// - Every setting of the two arms, 5,184, opens only its own variant, if any, the arms resting within 0.085 degrees of
//   their stops.
// - Reckoning from anywhere but each arm's own post opens nothing: from the booth's middle the arms are 2 and 2, 1 and
//   1, 2 and 3 clicks out; from midway between the posts 1 and 1, 1 and 1, 0 and 2; from the hall's middle 1 and 4, 2
//   and 2, 3 and 4.
// - No spot that sees an arm sees a tower too, at any height, since the station's walls stand floor to ceiling: an arm
//   is seen only from the booth and the east end of the last stretch. A camera within 3 cm of a wall sees only the 4 mm
//   outline behind it. Red and blue are in sight from 2.5 m up from parts of the way, which is as meant: the towers are
//   to be seen on the walk.
// - The room has no shadows, and nothing in the booth differs between variants.
// - Nothing in the room feels a player, so an arm or a door leaf swung onto one would pass through them. No spot in the
//   booth a player can stand on is under either arm's box at any of its 72 stops. A player walks out from under a
//   door's leaf, but into nothing else; a player standing in a doorway as its door is shut is under the leaf, and may
//   still step out of the doorway either side of it.
//
// The shortest walk from the start to the spot before the posts, by the player's walking rule with the doors open, is
// 25.6, 27.8 and 22.4 m.
// So that it can be played with its goal hidden, each arm's point is painted its tower's colour: the left arm's the red
// tower's red, the right arm's the blue tower's royal blue. Without it, which arm points at which tower would be in the
// goal's words only; the arms and towers make it plain that arms point at towers, but not which at which. The paint
// says which tower, never which way: working out the bearing from where the towers were seen is still the whole puzzle,
// and the paint is the same in every variant. The teal tower is the near-blue beside the blue in v0 and v2, told from
// it by matching the right arm's paint.

import { defineRoom, part, type BodyRef, type Builder, type JointRef } from '../core/builder.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SimView, SolutionStep } from '../core/types.ts';

// --- The hall: 10.5 m square, its floor laid in 1.5 m tiles (seven by seven), tile edges at -5.25, -3.75, ... 5.25.
const HALL = 5.25;
const ROOM_HEIGHT = 4.2;
const TILE = 1.5;
const TILES = 7;
const tileEdge = (index: number): number => -HALL + TILE * index;

// --- The partitions: panels on the tile lines, a post at every tile corner along them, lower than the towers.
const PARTITION_HEIGHT = 2.4, PARTITION_THICKNESS = 0.1, PARTITION_POST = 0.16, PARTITION_POST_HEIGHT = 2.48;

// --- The station, in the middle three tiles by three, walled to the ceiling: a booth of two tiles by two in its back
// right, and a passage a tile wide down its left side and along its front, from a front door at the back of the left
// side to the booth door at the right of the booth's front (see the header). In metres, x across, z toward the front.
const WALL = 0.1;
const STATION = { west: tileEdge(2), east: tileEdge(5), north: tileEdge(2), south: tileEdge(5) }; // its outside
const BOOTH = { west: tileEdge(3) + WALL, east: STATION.east - WALL, north: STATION.north + WALL, south: tileEdge(4) - WALL }; // inside
const PASSAGE = {
  // The first stretch, south from the front door: x between these.
  first: { west: STATION.west + WALL, east: tileEdge(3) },
  // The last stretch, west to east along the front, to the booth door: z between these.
  last: { north: tileEdge(4), south: STATION.south - WALL },
};
const DOORWAY_HEIGHT = 2.2;
// The front door: in the station's back wall, from the passage's west wall to FRONT_DOOR_EAST.
const FRONT_DOOR_EAST = PASSAGE.first.west + 1;
// The booth door: in the booth's front wall, from BOOTH_DOOR_WEST to the station's east wall.
const BOOTH_DOOR_WEST = BOOTH.east - 0.9;
const LEAF = { thickness: 0.05, height: 2.1, clearance: 0.02, mass: 12 };

// --- The two posts in the booth, on tile middles, and their arms, which click round without end 5 degrees a click.
const LEFT_POST: [number, number] = [0, -1.5];
const RIGHT_POST: [number, number] = [1.5, -1.5];
const ARM_HEIGHT = 0.95; // the arms' pivots, under the eye so a player looks down on them
const ARM_REACH = 0.58; // from the pivot to the arm's point
const ARM_STEP = 5; // degrees a click
const ARM_STOPS = Array.from({ length: 360 / ARM_STEP }, (_, index) => deg(index * ARM_STEP));
/**
 * Where the arms point as the room is built, as headings: degrees from +x toward -z. The left one north-west, into the
 * booth's back left corner; the right one south-east, the opposite way along the tiles' diagonal.
 */
const ARM_BUILT_HEADING = { left: 135, right: -45 };
/** How far an arm may point off the tower and count: half a click, so only the stop nearest the tower counts. */
const ARM_TOLERANCE = 2.5;
/**
 * The dais under each post: half its width, past the arm's reach (0.58 m), and its height, over the 0.15 m below which
 * player.ts lets a player walk over a part.
 */
const DAIS = { half: 0.62, height: 0.18 };

// --- The towers: a stone plinth, a square shaft and a lantern, in the tower's colour, taller than the partitions.
const TOWER = { plinth: 0.62, plinthHeight: 0.12, shaft: 0.44, shaftTop: 3.2, lantern: 0.54, lanternTop: 3.5, capTop: 3.68 };
type TowerName = 'red' | 'blue' | 'yellow' | 'teal';
const TOWER_COLOURS: Record<TowerName, string> = { red: '#d8473a', blue: '#3a5fd6', yellow: '#efc23a', teal: '#2a9aa8' };

const STONE = '#d6ccb6', PLASTER = '#c9b79a', PANEL = '#bccaa4', POST_WOOD = '#7d6040', DOOR_WOOD = '#a8744a';
const IRON = '#4a4d52', BRASS = '#c9a24a', TILE_DARK = '#9a774f';

/** A partition along a tile line: along x at z = tileEdge(line), or along z at x = tileEdge(line), between two tile edges. */
interface PartitionRun { along: 'x' | 'z'; line: number; from: number; to: number }

interface Variant {
  partitions: PartitionRun[];
  towers: Record<TowerName, [number, number]>;
}

const VARIANTS: readonly Variant[] = [
  {
    partitions: [
      { along: 'x', line: 4, from: 0, to: 2 },
      { along: 'x', line: 6, from: 1, to: 5 },
      { along: 'z', line: 6, from: 2, to: 6 },
      { along: 'x', line: 3, from: 5, to: 6 },
      { along: 'x', line: 1, from: 3, to: 6 },
      { along: 'z', line: 5, from: 1, to: 2 },
    ],
    towers: { red: [-2.1, 4.25], blue: [-3.95, -4.65], yellow: [3.2, 0.95], teal: [-4.35, -1.7] },
  },
  {
    partitions: [
      { along: 'z', line: 4, from: 0, to: 2 },
      { along: 'z', line: 5, from: 5, to: 6 },
      { along: 'x', line: 6, from: 1, to: 5 },
      { along: 'z', line: 1, from: 2, to: 5 },
    ],
    towers: { red: [3.15, 3.95], blue: [-4.25, 0.6], yellow: [4.3, -3.2], teal: [-1.7, -4.35] },
  },
  {
    partitions: [
      { along: 'z', line: 3, from: 5, to: 7 },
      { along: 'z', line: 6, from: 3, to: 6 },
      { along: 'x', line: 5, from: 5, to: 6 },
      { along: 'x', line: 1, from: 3, to: 5 },
    ],
    towers: { red: [4.8, -2.35], blue: [0.6, -4.85], yellow: [-4.3, 3.2], teal: [2.8, -4.6] },
  },
];

/** A heading in degrees, from +x toward -z (as a turn about +y takes +x), from one point on the floor to another. */
const headingBetween = ({ from, to }: { from: [number, number]; to: [number, number] }): number =>
  (trig.atan2(-(to[1] - from[1]), to[0] - from[0]) * 180) / Math.PI;

/** An angle in degrees brought within half a turn either way. */
const wrapDegrees = (angle: number): number => ((((angle + 180) % 360) + 360) % 360) - 180;

/** The clicks (left positive, right negative) that bring an arm from where it is built to the stop nearest a heading. */
const clicksToward = ({ heading, built }: { heading: number; built: number }): number => Math.round(wrapDegrees(heading - built) / ARM_STEP);

/** A solid box between two corners in world coordinates. */
const slab = ({ x, y = [0, ROOM_HEIGHT], z, options = {} }: { x: [number, number]; y?: [number, number]; z: [number, number]; options?: Parameters<typeof part.box>[1] }): PartDef =>
  part.box([x[1] - x[0], y[1] - y[0], z[1] - z[0]], { ...options, at: [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2] });

/** The partitions' panels and posts. */
function partitionParts({ runs }: { runs: PartitionRun[] }): PartDef[] {
  const parts: PartDef[] = [];
  for (const run of runs) {
    const line = tileEdge(run.line), from = tileEdge(run.from), to = tileEdge(run.to);
    const half = PARTITION_THICKNESS / 2, postHalf = PARTITION_POST / 2;
    const span: [number, number] = [from, to], across: [number, number] = [line - half, line + half];
    parts.push(run.along === 'x'
      ? slab({ x: span, y: [0, PARTITION_HEIGHT], z: across, options: { color: PANEL } })
      : slab({ x: across, y: [0, PARTITION_HEIGHT], z: span, options: { color: PANEL } }));
    for (let index = run.from; index <= run.to; index++) {
      const at = tileEdge(index);
      const post: [number, number] = [at - postHalf, at + postHalf], postAcross: [number, number] = [line - postHalf, line + postHalf];
      // A post at the room's wall is cut back to stand inside the room.
      const clip = ([low, high]: [number, number]): [number, number] => [Math.max(low, -HALL), Math.min(high, HALL)];
      parts.push(run.along === 'x'
        ? slab({ x: clip(post), y: [0, PARTITION_POST_HEIGHT], z: clip(postAcross), options: { color: POST_WOOD } })
        : slab({ x: clip(postAcross), y: [0, PARTITION_POST_HEIGHT], z: clip(post), options: { color: POST_WOOD } }));
    }
  }
  return parts;
}

/** The station's walls, all to the ceiling, its four outside walls and the booth's two inside ones, with lintels. */
function stationParts(): PartDef[] {
  const plaster = { color: PLASTER };
  const { west, east, north, south } = STATION;
  return [
    // The back wall, but for the front door at its west end, and the door's lintel.
    slab({ x: [FRONT_DOOR_EAST, east], z: [north, north + WALL], options: plaster }),
    slab({ x: [PASSAGE.first.west, FRONT_DOOR_EAST], y: [DOORWAY_HEIGHT, ROOM_HEIGHT], z: [north, north + WALL], options: plaster }),
    // The left, front and right walls.
    slab({ x: [west, west + WALL], z: [north, south], options: plaster }),
    slab({ x: [west + WALL, east - WALL], z: [south - WALL, south], options: plaster }),
    slab({ x: [east - WALL, east], z: [north, south], options: plaster }),
    // The booth's left wall, between it and the first stretch, and its front wall, but for the booth door, and the
    // door's lintel.
    slab({ x: [PASSAGE.first.east, BOOTH.west], z: [north + WALL, PASSAGE.last.north], options: plaster }),
    slab({ x: [BOOTH.west, BOOTH_DOOR_WEST], z: [BOOTH.south, PASSAGE.last.north], options: plaster }),
    slab({ x: [BOOTH_DOOR_WEST, BOOTH.east], y: [DOORWAY_HEIGHT, ROOM_HEIGHT], z: [BOOTH.south, PASSAGE.last.north], options: plaster }),
  ];
}

/** The floor's darker tiles, every other one, drawn only. */
function floorTiles(): PartDef[] {
  const tiles: PartDef[] = [];
  for (let column = 0; column < TILES; column++) {
    for (let row = 0; row < TILES; row++) {
      if ((column + row) % 2) continue;
      tiles.push(slab({
        x: [tileEdge(column), tileEdge(column + 1)], y: [0.001, 0.004], z: [tileEdge(row), tileEdge(row + 1)],
        options: { color: TILE_DARK, visualOnly: true, unlined: true },
      }));
    }
  }
  return tiles;
}

/** A tower standing on the floor at (x, z), in its colour. */
function towerParts({ colour }: { colour: string }): PartDef[] {
  const cap: Vec3[] = [];
  for (const [dx, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) cap.push([(dx * TOWER.lantern) / 2, TOWER.lanternTop, (dz * TOWER.lantern) / 2]);
  cap.push([0, TOWER.capTop, 0]);
  return [
    part.box([TOWER.plinth, TOWER.plinthHeight, TOWER.plinth], { at: [0, TOWER.plinthHeight / 2, 0], color: STONE }),
    part.box([TOWER.shaft, TOWER.shaftTop - TOWER.plinthHeight, TOWER.shaft], { at: [0, (TOWER.shaftTop + TOWER.plinthHeight) / 2, 0], color: colour }),
    part.box([TOWER.lantern, TOWER.lanternTop - TOWER.shaftTop, TOWER.lantern], { at: [0, (TOWER.lanternTop + TOWER.shaftTop) / 2, 0], color: colour }),
    part.hull(cap, { color: colour }),
  ];
}

/**
 * A post in the booth: a square stone dais as wide as its arm's sweep, a foot, a column up to the pivot and a collar
 * under the arm. The dais keeps a player standing beside the post out of the arm's way: nothing in the room feels a
 * player, so an arm swung onto one would pass through them.
 */
function postParts(): PartDef[] {
  const top = DAIS.height;
  return [
    part.box([2 * DAIS.half, DAIS.height, 2 * DAIS.half], { at: [0, DAIS.height / 2, 0], color: STONE }),
    part.cylinder(0.16, 0.04, { at: [0, top + 0.02, 0], color: IRON }),
    part.cylinder(0.045, ARM_HEIGHT - top - 0.075, { at: [0, (ARM_HEIGHT + top - 0.075) / 2 + 0.04, 0], color: IRON }),
    part.cylinder(0.065, 0.03, { at: [0, ARM_HEIGHT - 0.05, 0], color: IRON }),
  ];
}

/**
 * An arm, along its own +x: a hub on the pivot, a long bar ending in a point painted `pointColour` (its tower's), and a
 * short tail with a ball on its end, so which end points is plain from any side.
 */
function armParts({ pointColour }: { pointColour: string }): PartDef[] {
  const tip: Vec3[] = [];
  for (const y of [-0.012, 0.012]) tip.push([ARM_REACH - 0.13, y, -0.06], [ARM_REACH - 0.13, y, 0.06], [ARM_REACH, y, 0]);
  return [
    part.cylinder(0.06, 0.06, { color: BRASS }),
    part.box([ARM_REACH - 0.18, 0.024, 0.04], { at: [(ARM_REACH - 0.18) / 2 + 0.05, 0, 0], color: BRASS }),
    part.hull(tip, { color: pointColour }),
    part.box([0.1, 0.024, 0.04], { at: [-0.09, 0, 0], color: BRASS }),
    part.ball(0.04, { at: [-0.15, 0, 0], color: IRON }),
  ];
}

/** Whether an arm points at a tower: its heading within ARM_TOLERANCE of the heading from its post to the tower. */
function pointsAt({ sim, hinge, built, post, tower }: { sim: SimView; hinge: JointRef; built: number; post: [number, number]; tower: BodyRef }): boolean {
  const at = sim.position(tower.id);
  const heading = built + (sim.jointPosition(hinge.id) * 180) / Math.PI;
  return Math.abs(wrapDegrees(heading - headingBetween({ from: post, to: [at[0], at[2]] }))) < ARM_TOLERANCE;
}

/** A door leaf on an upright hinge at `hinge` (x, z), reaching `length` along x (`toward`, +1 or -1) as it stands shut. */
function door(r: Builder, { name, hinge, toward, length, opens }: {
  name: string; hinge: [number, number]; toward: 1 | -1; length: number; opens: 1 | -1;
}): void {
  const middle: Vec3 = [hinge[0] + toward * (LEAF.clearance + length / 2), LEAF.clearance / 2 + LEAF.height / 2, hinge[1]];
  const leaf = r.body({
    name, at: middle, mass: LEAF.mass, color: DOOR_WOOD,
    parts: [part.box([length, LEAF.height, LEAF.thickness])],
  });
  // Shut along x; open, a quarter turn about the hinge, `opens` the way about +y.
  const grip = toward * (length / 2 - 0.12);
  const hingeJoint = r.hinge(r.room, leaf, {
    name: `${name} hinge`, at: [hinge[0], middle[1], hinge[1]], axis: [0, 1, 0], stops: [0, (opens * Math.PI) / 2],
    handle: { name, at: [grip, 0, LEAF.thickness / 2], normal: [0, 0, 1], along: [0, 1, 0], look: 'grip' },
  });
  r.handle(leaf, hingeJoint, { name: `${name} inside`, sign: 1, at: [grip, 0, -LEAF.thickness / 2], normal: [0, 0, -1], along: [0, 1, 0] });
}

function build(r: Builder, variant: Variant): void {
  r.body({ name: 'floor tiles', at: [0, 0, 0], fixed: true, parts: floorTiles() });
  r.body({ name: 'station', at: [0, 0, 0], fixed: true, parts: stationParts() });
  r.body({ name: 'partitions', at: [0, 0, 0], fixed: true, parts: partitionParts({ runs: variant.partitions }) });
  const towers = {} as Record<TowerName, BodyRef>;
  for (const name of Object.keys(TOWER_COLOURS) as TowerName[]) {
    const [x, z] = variant.towers[name];
    towers[name] = r.body({ name: `${name} tower`, at: [x, 0, z], fixed: true, parts: towerParts({ colour: TOWER_COLOURS[name] }) });
  }
  // The doors: the front door into the passage, which opens south, and the booth door at its end, which opens north.
  const middleOfWall = STATION.north + WALL / 2;
  door(r, { name: 'front door', hinge: [PASSAGE.first.west + 0.03, middleOfWall], toward: 1, length: FRONT_DOOR_EAST - PASSAGE.first.west - 0.03 - 2 * LEAF.clearance, opens: -1 });
  door(r, { name: 'booth door', hinge: [BOOTH.east - 0.03, BOOTH.south + WALL / 2], toward: -1, length: BOOTH.east - BOOTH_DOOR_WEST - 0.03 - 2 * LEAF.clearance, opens: -1 });
  // The posts and their arms, built pointing north-west (left) and south-east (right), each arm's point painted the
  // colour of the tower it is to point at.
  const arms: { hinge: JointRef; post: [number, number]; built: number }[] = [];
  for (const [side, post, tower] of [['left', LEFT_POST, 'red'], ['right', RIGHT_POST, 'blue']] as const) {
    const built = ARM_BUILT_HEADING[side];
    const column = r.body({ name: `${side} post`, at: [post[0], 0, post[1]], fixed: true, parts: postParts() });
    const arm = r.body({
      name: `${side} arm`, at: [post[0], ARM_HEIGHT, post[1]], rot: [0, built, 0], mass: 1.5,
      parts: armParts({ pointColour: TOWER_COLOURS[tower] }),
    });
    const hinge = r.hinge(column, arm, {
      name: `${side} arm pivot`, at: [post[0], ARM_HEIGHT, post[1]], axis: [0, 1, 0], stops: ARM_STOPS, wrap: true,
      handle: { name: `${side} arm`, at: [0, 0.03, 0], normal: [0, 1, 0], along: [1, 0, 0] },
    });
    arms.push({ hinge, post, built });
  }
  r.goal((sim) => pointsAt({ sim, ...arms[0], tower: towers.red }) && pointsAt({ sim, ...arms[1], tower: towers.blue }));
}

export default defineRoom<Variant>({
  id: 'landmark-walk',
  number: 254,
  title: 'Landmark walk',
  group: 'Finding the way',
  abilities: ['spatial-cognition', 'memory', 'quantitative-reasoning'],
  goal: 'At the station, set the left arm to point at the red tower and the right arm to point at the blue tower.',
  notes: 'Each arm clicks round a full turn, five degrees a click, either way.',
  palette: 'meadow',
  size: [2 * HALL, ROOM_HEIGHT, 2 * HALL],
  spawn: { at: [4.5, 4.6], look: [4.5, 2.2, -3] },
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    { click: 'front door', times: 1 },
    { click: 'booth door', times: 1 },
    { click: 'left arm', times: clicksToward({ heading: headingBetween({ from: LEFT_POST, to: variant.towers.red }), built: ARM_BUILT_HEADING.left }) },
    { click: 'right arm', times: clicksToward({ heading: headingBetween({ from: RIGHT_POST, to: variant.towers.blue }), built: ARM_BUILT_HEADING.right }) },
  ],
  build,
});
