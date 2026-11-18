//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Model village: a village green in a hall 30 m by 26 m and 6 m high, five buildings standing about it, and in a
// schoolroom at its corner a board with the green drawn on it, and models of the buildings to set on the board.
//
// The scene. Places below are (x, z) in metres from the hall's middle, x east (to the right as one faces the back wall)
// and z south, toward the front; north is the back wall. The green is 24 m by 18 m (x -10.5 to 13.5, z -9 to 9): grass
// inside a gravel path 1.2 m wide round its edge, a dark kerb along the edge, all painted on the floor, the lanes round
// it the hall's own floor. Fourteen iron lamp posts stand on the path's middle line, at its corners and between, five
// along each long side and four along each short, 5.7 m and 5.6 m apart. On the grass stand a church (a nave with a
// slate roof and a square tower with a spire, a clock face and a door at the tower's end, 7.1 by 3.3 m, 5.7 m high), a
// windmill (a white tapering tower with a dark cap and four sails on its front, 2.3 m across, 4.4 m to the cap), a
// well-house (a stone well under a tiled roof on four posts, 2.3 m square), a barn (red under a dark roof, white doors
// in its front, 5.9 by 4 m) and a cottage (whitewash under thatch, a brick chimney, a blue door, 4.4 by 3.5 m). The
// schoolroom stands in the hall's back left corner beside the green's: the hall's west wall and three walls of its own
// (x -15 to -10.8, z -11.5 to -6.5) to the ceiling, no window, and its one doorway in its north wall near the west end,
// facing the hall's back wall 1.5 m off across a strip that is closed at its west end. In it are a table with the board
// on it, and a shelf along the south wall with six models on it at a twenty-fifth, each on a thin card base: one of
// each building, built from the same parts, in their colours, and a dovecote (a white post with a box on top), which
// stands nowhere on the green. The board is the hall's floor at a twenty-fifth, 1.2 by 1.04 m, lying as
// the hall lies: the lanes, the green, its path and kerb, a dot for each lamp post, and the schoolroom with its walls
// and doorway drawn, but none of the buildings. The player starts in the schoolroom, facing the table and the shelf.
// The robot is only drawn: nothing is clicked, and the room is five takes and five puts and the walk between.
//
// The crux: map production. The green is seen only at ground level, building by building and some hiding
// others, and none of it from the schoolroom, so its plan has to be made from the walk and kept in mind, then set out
// on the board at the board's scale, the board's frame matched to the green's by the schoolroom drawn on it, with its
// doorway. The box: where things are is known as views of them, not as a plan. The trap: laying the models out as the
// green looks from one place, a view compressed in depth; from where the strip behind the schoolroom opens onto the
// green, where a player first sees it, the buildings stand 9 to 27 m off, so a layout from that view with its depths a
// quarter short is out by 2 to 7 m on every building, and opens no variant, and one or two buildings are
// hidden from there in every variant. The distractors: the order the buildings are seen in from there (or from just
// outside the doorway, where only a sliver of the green's north-east shows past the schoolroom's corner), which is not
// where they stand; and the dovecote, which has no place on the board.
//
// Variants: where the five buildings stand, and which way each faces. The hall, green, posts, schoolroom, board, shelf,
// models, start, goal and the counts of everything are the same in all three. Told apart by walking the green.
//   v0  The church north-west of the green's middle at (-2.5, -4.5), east and west, its tower at the west end; the
//       windmill in the north-east at (9, -4.5); the barn south-east of the middle at (5, 3.5), north and south, its
//       doors east; the well-house in the south-east corner at (10, 5); the cottage in the south-west at (-5.5, 3.5),
//       its front north. From the first view the barn and the well-house are hidden behind the church.
//   v1  The church in the south at (3, 4.5), its tower east; the windmill in the north-west at (-6, -4); the well-house
//       west of the middle at (-3.6, 0.8); the barn in the east at (8.5, -3), north and south, its doors west; the
//       cottage in the north at (0.5, -4.5), its front south. From the first view the well-house is hidden behind the
//       windmill.
//   v2  The church in the south-west at (-4.5, 3.5), north and south, its tower south; the windmill in the middle at
//       (3, 0.5); the well-house in the north-east at (8, -4.5); the barn in the north-west at (-3.5, -4.5), its doors
//       north; the cottage in the south-east at (8.5, 4.5), its front south. From the first view the windmill and the
//       cottage are hidden behind the barn.
// Each building stands 7.4 m or more from where it stands in either other variant, so no variant's answer, nor any near
// miss of it, opens another. No layout is another's turned a half or mirrored about the hall's or the green's middle (a
// board read upside down or mirror-wise): turned or mirrored so, at most two buildings of five land within 2.5 m of
// where they stand in another variant, and at most one within a metre.
//
// Choices:
// - Lamp posts on the path, drawn on the board as dots. A plan from memory to a metre, on a green 24 m across, wants
//   something to measure by (Scale model has tiles, Landmark walk a tiled floor); posts 5.7 m apart are too far apart
//   to read a building's place off them alone, and stand only round the edge, so the plan is still made from the walk.
// - The board draws the whole hall's floor, its walls as the board's frame, so the lanes, the green and the schoolroom
//   all stand in it where they are; it lies as the hall does, not turned. Its frame is matched to the green's by the
//   schoolroom and its doorway drawn on it, which a player at the table sees in the room around them.
// - The schoolroom's walls run to the ceiling, as a wall must to keep each room's view its own; seen from
//   the green, it is a corner of the hall walled off. Its doorway faces the hall's back wall, so that nothing on the
//   green is in sight from anywhere inside it: every line out through the doorway runs north of the schoolroom's north
//   wall, and the green lies south of it.
// - No body: nothing in the room is moved, pushed or stood on, and a room without one scores the walk all the same, by
//   the eye.
// - The route (`route`): out of the doorway, along the strip, once round the green just inside the lamp posts and
//   back the same way to the table, 98.3 m, the same in every variant. A lap of the path sees every building from every
//   side, which is the survey a careful player makes; walking out from the table again only to where the green first
//   shows and back is 14 m more.
// - The goal ignores which way a model is turned, and asks it upright on the board, within 20 degrees. It ignores the
//   dovecote, which may stay on its shelf; set down where a building's model should go, it takes that place on the
//   board.
// - The tolerance is a metre and a half on the green, 6 cm on the board. A careful player gets well inside it, and a
//   model set on the board by the crosshair from beside the table lands where aimed.
//
// How it is built. Each building is a list of parts about the middle of its footprint, its front
// to +z (a Building); the room builds it as a fixed body where the variant has it, turned by its yaw, and its model is
// the same parts at a twenty-fifth (modelParts), solid parts solid, on a card base just larger than the footprint whose
// underside is the model's origin. Since a piece set down goes down with the middle of its solid parts' box where
// aimed, the base keeps that middle at the origin, so a model aimed at a point stands with its origin there. The board
// is one fixed body whose origin is the middle of its top, where the hall's middle is drawn; its drawing is thin boxes
// drawn only, laid out from the same constants as the hall (GREEN, PATH_LINE, LAMP_POSTS, SCHOOL), so moving one moves
// both. The green is paint on the floor, the strips side by side and 8 mm thick (thinner paint over paint flickers at
// the far side of the hall). The goal is a custom check for each building: its model not carried, upright, resting on
// the board's top, its origin within WITHIN of the building's place as the board draws it, read from where the building
// and the board stand.
// - Each variant's solution opens it and no other's opens it. A model 1.45 m off its place (5.8 cm on the board) still
//   counts, 1.55 m does not; every model 1.45 m off the same way opens it.
// - The trap: every building at its bearing from the first view (-10.2, -12.25), a quarter nearer: shut in all three.
// - The feet of all five buildings are in sight together only from some spots outside the schoolroom (the nearest
//   below). From anywhere inside the schoolroom, at any height, no line of sight reaches any building.
// - A player can make every put of the solution.
//
// Shortcuts: the goal says nothing until all five hold. A player who has played one variant knows the trick, not the
// answer: every building moves. The strongest shortcut is a single view from a spot where all five feet are in sight
// (above), read carefully: still a map made from a view, at a cost in care, and
// from the first view the variants hide one or two buildings. The board read with its frame turned or mirrored puts at
// most two buildings within 2.5 m of their places (above), and fails.
//
// A careful panorama is the room's idea, not a way round it. Known: one panorama from one spot opens two variants.
// The nearest spots where all five feet show are 9.6 m (v1), 18 m (v2) and 21.5 m (v0) from the
// start; the first view hides one or two buildings at (-10.2, -12.25), but in v1 all five show 2.7 m further east. Only
// the naive layout, compressed in depth, fails. Known too: a player who knows the three answers tells the variant from
// the first view, 6.9 m out. These
// fail: one variant's answer in another (every building 7.38
// m or more from its other places); the board turned, mirrored or transposed (at most one building within 1 m); the
// green seen from the schoolroom or its threshold (only the strip and the back wall); trial against the goal (all or
// nothing, no partial sign); a model carried out to its building (tells nothing of the board).

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { add, rotate, scale, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, Shape, SolutionStep } from '../core/types.ts';

/** The hall: x across (east +), z toward the front (south +), the floor at y = 0 and centred on x = z = 0. */
const ROOM: Vec3 = [30, 6, 26];
const HALF_WIDTH = ROOM[0] / 2, HALF_DEPTH = ROOM[2] / 2;
/** The board is the hall at this scale. */
const SCALE = 1 / 25;
/** How near its building's place, on the green, a model's middle must stand on the board (metres on the green). */
const WITHIN = 1.5;
/** How far a model may lean off upright and count (degrees). */
const UPRIGHT = 20;

/** The green: its edge, the path's outer edge, and the path's width inside it. */
const GREEN = { west: -10.5, east: 13.5, north: -9, south: 9 };
const PATH_WIDTH = 1.2;
/** How thick the paint on the floor stands: thick enough not to flicker against the floor across the hall. */
const PAINT = 0.008;
/** The grass inside the path. */
const GRASS = { west: GREEN.west + PATH_WIDTH, east: GREEN.east - PATH_WIDTH, north: GREEN.north + PATH_WIDTH, south: GREEN.south - PATH_WIDTH };

/**
 * The schoolroom, in the hall's back left corner beside the green's: the hall's own west wall, and three walls of its
 * own to the ceiling on these lines, its one doorway in the north wall near its west end, facing the hall's back wall.
 */
const SCHOOL = { west: -HALF_WIDTH, east: -10.8, north: -11.5, south: -6.5 };
const SCHOOL_DOORWAY = { middle: -14.1, width: 0.9 };
const WALL_THICKNESS = 0.12;

/** The lamp posts on the path's middle line: five along each long side and four along each short, the corners shared. */
const PATH_LINE = { west: GREEN.west + PATH_WIDTH / 2, east: GREEN.east - PATH_WIDTH / 2, north: GREEN.north + PATH_WIDTH / 2, south: GREEN.south - PATH_WIDTH / 2 };
const LAMP_POSTS: [number, number][] = (() => {
  const posts: [number, number][] = [];
  const evenlyBetween = ({ from, to, gaps }: { from: number; to: number; gaps: number }) =>
    Array.from({ length: gaps + 1 }, (_, index) => from + ((to - from) * index) / gaps);
  for (const x of evenlyBetween({ from: PATH_LINE.west, to: PATH_LINE.east, gaps: 4 })) posts.push([x, PATH_LINE.north], [x, PATH_LINE.south]);
  for (const z of evenlyBetween({ from: PATH_LINE.north, to: PATH_LINE.south, gaps: 3 }).slice(1, -1)) posts.push([PATH_LINE.west, z], [PATH_LINE.east, z]);
  return posts;
})();

/** The table in the schoolroom, and the board on it: the board's origin, the middle of its top, is the hall's middle. */
const TABLE_AT: [number, number] = [-12.5, -9.0];
const TABLE_TOP = 0.76;
const BOARD_THICKNESS = 0.025;
const BOARD_TOP = TABLE_TOP + BOARD_THICKNESS;
const BOARD_AT: Vec3 = [TABLE_AT[0], BOARD_TOP, TABLE_AT[1]];
/** The shelf the models stand on, along the schoolroom's south wall: its ends, its depth and the middle of it, and its top. */
const SHELF_DEPTH = 0.56;
const SHELF = { west: -14.7, east: -11.2, middle: SCHOOL.south - WALL_THICKNESS / 2 - SHELF_DEPTH / 2, top: 0.8 };

const STONE = '#cfc6b2', SLATE = '#5b616c', DARK_WOOD = '#5a3b26', WOOD = '#7a5a3a', GLASS_DARK = '#33414d';
const WHITEWASH = '#f0ebde', THATCH = '#c79f56', BRICK = '#9b4b3b', BARN_RED = '#a5402e', BARN_ROOF = '#4a4a50';
const MILL_WHITE = '#ece6d8', MILL_CAP = '#4f4f56', SAIL = '#cdb88e', WELL_STONE = '#b7ad9c', TILE_ROOF = '#8a4b36';
const IRON = '#2f3134', LANTERN = '#f3d98a', GRASS_GREEN = '#7ea55a', GRAVEL = '#d8caa3', KERB = '#5f6b4c';
const LANE = '#b89a70', BOARD_WOOD = '#6b4a2c', CARD = '#e6dcc4', INK = '#3a332c', PLANKS = '#c9a978';

type Point = [number, number];

/** A hull: the points given, about the part's own origin. */
const hull = ({ points, at, color, visualOnly }: { points: Vec3[]; at?: Vec3; color: string; visualOnly?: boolean }): PartDef =>
  part.hull(points, { at: at ?? [0, 0, 0], color, visualOnly });

/** A gable roof along x: eaves `eaves` high at z = +-width/2, the ridge `ridge` high over z = 0, `length` long. */
function gableRoof({ length, width, eaves, ridge, at = [0, 0, 0], color }: { length: number; width: number; eaves: number; ridge: number; at?: Vec3; color: string }): PartDef {
  const halfLength = length / 2, halfWidth = width / 2;
  return hull({
    points: [
      [-halfLength, eaves, -halfWidth], [halfLength, eaves, -halfWidth], [-halfLength, eaves, halfWidth], [halfLength, eaves, halfWidth],
      [-halfLength, ridge, 0], [halfLength, ridge, 0],
    ],
    at, color,
  });
}

/** A square pyramid: its base `half` either way from its middle at height `base`, its apex at `apex`. */
function pyramid({ half, base, apex, at = [0, 0, 0], color }: { half: number; base: number; apex: number; at?: Vec3; color: string }): PartDef {
  return hull({ points: [[-half, base, -half], [half, base, -half], [-half, base, half], [half, base, half], [0, apex, 0]], at, color });
}

/** A ring of `count` points, `radius` round the vertical at height `height`. */
const ring = ({ radius, height, count }: { radius: number; height: number; count: number }): Vec3[] =>
  Array.from({ length: count }, (_, index) => {
    const angle = (2 * Math.PI * index) / count;
    return [radius * trig.cos(angle), height, radius * trig.sin(angle)];
  });

/** A thing that stands on the green, and is modelled: its parts about the middle of its footprint, its front to +z. */
interface Building { name: BuildingName; parts: PartDef[]; half: Point }
type BuildingName = 'church' | 'windmill' | 'well-house' | 'barn' | 'cottage';
const BUILDING_NAMES: readonly BuildingName[] = ['church', 'windmill', 'well-house', 'barn', 'cottage'];

/** A church: a nave with a slate roof, and a square tower at its west end with a spire, a clock face and a door. */
const CHURCH: Building = {
  name: 'church', half: [3.55, 1.65],
  parts: [
    part.box([5, 2.8, 3], { at: [1, 1.4, 0], color: STONE }),
    gableRoof({ length: 5.1, width: 3.3, eaves: 2.8, ridge: 4.1, at: [1.0, 0, 0], color: SLATE }),
    part.box([2, 4.6, 2], { at: [-2.5, 2.3, 0], color: STONE }),
    pyramid({ half: 1.05, base: 4.6, apex: 5.7, at: [-2.5, 0, 0], color: SLATE }),
    part.box([0.02, 1.7, 0.9], { at: [-3.51, 0.85, 0], color: DARK_WOOD, visualOnly: true }),
    part.cylinder(0.38, 0.02, { at: [-2.5, 3.7, 1.01], rot: [90, 0, 0], color: '#f4f0e6', visualOnly: true }),
    part.cylinder(0.38, 0.02, { at: [-2.5, 3.7, -1.01], rot: [90, 0, 0], color: '#f4f0e6', visualOnly: true }),
    ...[-1, 1].map((side) => part.box([0.5, 0.7, 0.02], { at: [-2.5, 4.15, side * 1.01], color: GLASS_DARK, visualOnly: true })),
    ...[-1, 1].flatMap((side) => [-0.2, 1.0, 2.2].map((x) => part.box([0.5, 1.3, 0.02], { at: [x, 1.6, side * 1.51], color: GLASS_DARK, visualOnly: true }))),
    part.box([0.02, 1.2, 0.6], { at: [3.51, 1.6, 0], color: GLASS_DARK, visualOnly: true }),
  ],
};

/** A tower windmill: a white tower tapering up, a dark cap, and four sails on its front. */
const WINDMILL: Building = {
  name: 'windmill', half: [1.15, 1.15],
  parts: [
    hull({ points: [...ring({ radius: 1.15, height: 0, count: 16 }), ...ring({ radius: 0.9, height: 3.4, count: 16 })], color: MILL_WHITE }),
    hull({ points: [...ring({ radius: 1.0, height: 3.4, count: 16 }), [0, 4.4, 0]], color: MILL_CAP }),
    part.cylinder(0.16, 0.36, { at: [0, 3.55, 1.08], rot: [90, 0, 0], color: WOOD, visualOnly: true }),
    ...[45, 135, 225, 315].flatMap((angle) => {
      // Each sail's stock runs out from the hub at this angle, its middle sailMiddle out, the sail beside it.
      const radians = (angle * Math.PI) / 180, sailMiddle = 0.25 + 0.95;
      const along: Vec3 = [trig.cos(radians), trig.sin(radians), 0];
      return [
        part.box([0.09, 1.9, 0.06], { at: [along[0] * sailMiddle, 3.55 + along[1] * sailMiddle, 1.26], rot: [0, 0, angle - 90], color: WOOD, visualOnly: true }),
        part.box([0.5, 1.6, 0.03], { at: [along[0] * (sailMiddle + 0.1) - along[1] * 0.3, 3.55 + along[1] * (sailMiddle + 0.1) + along[0] * 0.3, 1.28], rot: [0, 0, angle - 90], color: SAIL, visualOnly: true }),
      ];
    }),
    part.box([0.8, 1.7, 0.02], { at: [0, 0.85, 1.1], color: '#3f5a3a', visualOnly: true }),
    part.box([0.4, 0.5, 0.02], { at: [0, 2.3, 1.0], color: GLASS_DARK, visualOnly: true }),
  ],
};

/** A well-house: a round stone well under a tiled roof on four posts, a windlass across it. */
const WELL_HOUSE: Building = {
  name: 'well-house', half: [1.15, 1.15],
  parts: [
    part.cylinder(0.6, 0.8, { at: [0, 0.4, 0], color: WELL_STONE }),
    part.cylinder(0.5, 0.01, { at: [0, 0.79, 0], color: '#2c4a5a', visualOnly: true, unlined: true }),
    ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.14, 2.0, 0.14], { at: [sideX * 0.9, 1.0, sideZ * 0.9], color: WOOD }))),
    gableRoof({ length: 2.3, width: 2.3, eaves: 2.0, ridge: 2.8, color: TILE_ROOF }),
    part.cylinder(0.06, 1.8, { at: [0, 1.35, 0], rot: [0, 0, 90], color: DARK_WOOD, visualOnly: true }),
    part.cylinder(0.14, 0.24, { at: [0, 1.0, 0], color: '#6d5a44', visualOnly: true }),
  ],
};

/** A barn: a long red barn under a dark roof, big white doors in its front. */
const BARN: Building = {
  name: 'barn', half: [2.95, 2.0],
  parts: [
    part.box([5.6, 3.0, 3.6], { at: [0, 1.5, 0], color: BARN_RED }),
    gableRoof({ length: 5.9, width: 4.0, eaves: 3.0, ridge: 4.5, color: BARN_ROOF }),
    part.box([2.4, 2.6, 0.02], { at: [0, 1.3, 1.81], color: '#efe8da', visualOnly: true }),
    ...[-1, 1].map((side) => part.box([1.0, 2.3, 0.02], { at: [side * 0.58, 1.2, 1.825], color: '#7a2e22', visualOnly: true })),
    ...[-1, 1].map((side) => part.box([0.02, 0.8, 0.9], { at: [side * 2.81, 2.4, 0], color: '#efe8da', visualOnly: true })),
  ],
};

/** A cottage: whitewashed walls under thatch, a brick chimney, a blue door and windows in its front. */
const COTTAGE: Building = {
  name: 'cottage', half: [2.2, 1.75],
  parts: [
    part.box([4.0, 2.4, 3.0], { at: [0, 1.2, 0], color: WHITEWASH }),
    gableRoof({ length: 4.4, width: 3.5, eaves: 2.4, ridge: 3.8, color: THATCH }),
    part.box([0.5, 1.6, 0.5], { at: [1.3, 3.6, -0.3], color: BRICK }),
    part.box([0.8, 1.8, 0.02], { at: [-0.6, 0.9, 1.51], color: '#3d5f8f', visualOnly: true }),
    ...[0.9, -1.5].map((x) => part.box([0.7, 0.7, 0.02], { at: [x, 1.4, 1.51], color: GLASS_DARK, visualOnly: true })),
    ...[-0.9, 0.9].map((x) => part.box([0.7, 0.7, 0.02], { at: [x, 1.4, -1.51], color: GLASS_DARK, visualOnly: true })),
  ],
};

const BUILDINGS: Record<BuildingName, Building> = { church: CHURCH, windmill: WINDMILL, 'well-house': WELL_HOUSE, barn: BARN, cottage: COTTAGE };

/** A dovecote, which stands nowhere on the green: only its model is on the shelf. */
const DOVECOTE_PARTS: PartDef[] = [
  part.cylinder(0.1, 2.3, { at: [0, 1.15, 0], color: '#f2eee4' }),
  part.box([0.9, 0.8, 0.9], { at: [0, 2.7, 0], color: '#f2eee4' }),
  pyramid({ half: 0.55, base: 3.1, apex: 3.7, color: SLATE }),
  ...[-1, 1].flatMap((side) => [part.box([0.2, 0.2, 0.02], { at: [0, 2.7, side * 0.46], color: GLASS_DARK, visualOnly: true }),
    part.box([0.02, 0.2, 0.2], { at: [side * 0.46, 2.7, 0], color: GLASS_DARK, visualOnly: true })]),
];

/** Where a building stands in a variant: the middle of its footprint, and its turn about the vertical (degrees). */
interface Placement { at: Point; yaw: number }
type Variant = Record<BuildingName, Placement>;

const VARIANTS: Variant[] = [
  {
    church: { at: [-2.5, -4.5], yaw: 0 }, windmill: { at: [9.0, -4.5], yaw: 0 }, 'well-house': { at: [10.0, 5.0], yaw: 90 },
    barn: { at: [5.0, 3.5], yaw: 90 }, cottage: { at: [-5.5, 3.5], yaw: 180 },
  },
  {
    church: { at: [3.0, 4.5], yaw: 180 }, windmill: { at: [-6.0, -4.0], yaw: 0 }, 'well-house': { at: [-3.6, 0.8], yaw: 0 },
    barn: { at: [8.5, -3.0], yaw: -90 }, cottage: { at: [0.5, -4.5], yaw: 0 },
  },
  {
    church: { at: [-4.5, 3.5], yaw: 90 }, windmill: { at: [3.0, 0.5], yaw: 0 }, 'well-house': { at: [8.0, -4.5], yaw: 0 },
    barn: { at: [-3.5, -4.5], yaw: 180 }, cottage: { at: [8.5, 4.5], yaw: 0 },
  },
];

/** The same shape `factor` times as big, and its largest measure at that size (metres). */
function scaledShape({ shape, factor }: { shape: Shape; factor: number }): { shape: Shape; largest: number } {
  switch (shape.kind) {
    case 'box': return { shape: { kind: 'box', size: scale(shape.size, factor) }, largest: Math.max(...shape.size) * factor };
    case 'cylinder': return { shape: { kind: 'cylinder', radius: shape.radius * factor, height: shape.height * factor }, largest: Math.max(2 * shape.radius, shape.height) * factor };
    case 'hull': {
      const points = shape.points.map((point) => scale(point, factor));
      const spans = [0, 1, 2].map((axis) => Math.max(...points.map((point) => point[axis])) - Math.min(...points.map((point) => point[axis])));
      return { shape: { kind: 'hull', points }, largest: Math.max(...spans) };
    }
    default: throw new Error(`a model has no ${shape.kind} parts`);
  }
}

/** How thick a model's base is, and how far it runs past the footprint each way (metres, at the model's size). */
const MODEL_BASE = 0.006, MODEL_MARGIN = 0.008;

/**
 * A model: the parts at a twenty-fifth, on a thin card base just larger than the footprint, its origin the middle of
 * the base's underside. A part too small at that size to take an ink line is drawn without one.
 */
function modelParts({ parts, half }: { parts: PartDef[]; half: Point }): PartDef[] {
  return [
    part.box([2 * half[0] * SCALE + 2 * MODEL_MARGIN, MODEL_BASE, 2 * half[1] * SCALE + 2 * MODEL_MARGIN], { at: [0, MODEL_BASE / 2, 0], color: CARD }),
    ...parts.map((piece) => {
      const { shape, largest } = scaledShape({ shape: piece.shape, factor: SCALE });
      return { ...piece, shape, at: add(scale(piece.at, SCALE), [0, MODEL_BASE, 0]), unlined: piece.unlined || largest < 0.012 };
    }),
  ];
}

/** A strip of the board's drawing: a box drawn only, between two corners on the hall's floor (x, z), `level` above the board. */
const drawn = ({ from, to, level, color }: { from: Point; to: Point; level: number; color: string }): PartDef =>
  part.box([Math.abs(to[0] - from[0]) * SCALE, 0.001, Math.abs(to[1] - from[1]) * SCALE], {
    at: [((from[0] + to[0]) / 2) * SCALE, level, ((from[1] + to[1]) / 2) * SCALE], color, visualOnly: true, unlined: true,
  });

/** A line along x or z on the floor plan, `width` wide on the board, from one point to another, carried on by half its width at each end. */
const drawnLine = ({ from, to, width, level, color }: { from: Point; to: Point; width: number; level: number; color: string }): PartDef => {
  const halfWidth = width / SCALE / 2;
  const alongX = Math.abs(to[0] - from[0]) > Math.abs(to[1] - from[1]);
  const [low, high] = alongX ? [Math.min(from[0], to[0]) - halfWidth, Math.max(from[0], to[0]) + halfWidth] : [Math.min(from[1], to[1]) - halfWidth, Math.max(from[1], to[1]) + halfWidth];
  return alongX
    ? drawn({ from: [low, from[1] - halfWidth], to: [high, from[1] + halfWidth], level, color })
    : drawn({ from: [from[0] - halfWidth, low], to: [from[0] + halfWidth, high], level, color });
};

/** The board's drawing: the hall's floor at a twenty-fifth, the green, its path, kerb and lamp posts, and the schoolroom. */
function boardDrawing(): PartDef[] {
  /** How high above the board's top each layer of the drawing lies, one over another. */
  const level = ({ layer }: { layer: number }) => 0.0005 + layer * 0.001;
  const corners: Point[] = [[GREEN.west, GREEN.north], [GREEN.east, GREEN.north], [GREEN.east, GREEN.south], [GREEN.west, GREEN.south]];
  const doorWest = SCHOOL_DOORWAY.middle - SCHOOL_DOORWAY.width / 2, doorEast = SCHOOL_DOORWAY.middle + SCHOOL_DOORWAY.width / 2;
  return [
    drawn({ from: [-HALF_WIDTH, -HALF_DEPTH], to: [HALF_WIDTH, HALF_DEPTH], level: level({ layer: 0 }), color: LANE }),
    drawn({ from: [GREEN.west, GREEN.north], to: [GREEN.east, GREEN.south], level: level({ layer: 1 }), color: GRAVEL }),
    drawn({ from: [GRASS.west, GRASS.north], to: [GRASS.east, GRASS.south], level: level({ layer: 2 }), color: GRASS_GREEN }),
    ...corners.map((corner, index) => drawnLine({ from: corner, to: corners[(index + 1) % 4], width: 0.002, level: level({ layer: 3 }), color: KERB })),
    ...LAMP_POSTS.map(([x, z]) => part.cylinder(0.005, 0.001, { at: [x * SCALE, level({ layer: 3 }), z * SCALE], color: IRON, visualOnly: true, unlined: true })),
    drawn({ from: [SCHOOL.west, SCHOOL.north], to: [SCHOOL.east, SCHOOL.south], level: level({ layer: 1 }), color: PLANKS }),
    drawnLine({ from: [SCHOOL.west, SCHOOL.north], to: [doorWest, SCHOOL.north], width: 0.006, level: level({ layer: 3 }), color: INK }),
    drawnLine({ from: [doorEast, SCHOOL.north], to: [SCHOOL.east, SCHOOL.north], width: 0.006, level: level({ layer: 3 }), color: INK }),
    drawnLine({ from: [SCHOOL.east, SCHOOL.north], to: [SCHOOL.east, SCHOOL.south], width: 0.006, level: level({ layer: 3 }), color: INK }),
    drawnLine({ from: [SCHOOL.west, SCHOOL.south], to: [SCHOOL.east, SCHOOL.south], width: 0.006, level: level({ layer: 3 }), color: INK }),
    ...([[-HALF_WIDTH, -HALF_DEPTH], [HALF_WIDTH, -HALF_DEPTH], [HALF_WIDTH, HALF_DEPTH], [-HALF_WIDTH, HALF_DEPTH]] as Point[])
      .map((corner, index, all) => drawnLine({ from: corner, to: all[(index + 1) % 4], width: 0.008, level: level({ layer: 3 }), color: INK })),
  ];
}

/** Where on the board a place on the green is drawn (world coordinates, on the board's top). */
const onBoard = ({ place }: { place: Point }): Vec3 => [BOARD_AT[0] + place[0] * SCALE, BOARD_AT[1], BOARD_AT[2] + place[1] * SCALE];

/** The models' places on the shelf, west to east: the same in every variant. */
const SHELF_ORDER: (BuildingName | 'dovecote')[] = ['cottage', 'windmill', 'church', 'dovecote', 'barn', 'well-house'];

/**
 * The route: out of the schoolroom, along the strip behind it, once round the green just inside the lamp posts on its
 * path, and back the same way to the table. The same in every variant.
 */
const LAP = { west: PATH_LINE.west + 0.45, east: PATH_LINE.east - 0.45, north: PATH_LINE.north + 0.45, south: PATH_LINE.south - 0.45 };
/** Where a player stands to set the models on the board: at its north side, facing south as at the start. */
const BY_THE_TABLE: Point = [TABLE_AT[0], TABLE_AT[1] - 0.9];
const STRIP_OUT: Point[] = [[SCHOOL_DOORWAY.middle, -10.9], [SCHOOL_DOORWAY.middle, -12.25], [-10.2, -12.25]];
const ROUTE: Point[] = [
  ...STRIP_OUT,
  [LAP.west, LAP.north], [LAP.east, LAP.north], [LAP.east, LAP.south], [LAP.west, LAP.south], [LAP.west, LAP.north],
  ...[...STRIP_OUT].reverse(), BY_THE_TABLE,
];

export default defineRoom<Variant>({
  id: 'model-village',
  number: 277,
  title: 'Model village',
  group: 'Maps and models',
  abilities: ['spatial-cognition', 'memory'],
  goal: "Set each building's model on the board on the table, where that building stands on the green outside.",
  notes: 'The board in the schoolroom is this hall drawn from above at a twenty-fifth of its size: the green, its path and lamp posts, and the schoolroom, but none of the buildings. The models on the shelf are at the same scale.',
  palette: 'meadow',
  size: ROOM,
  spawn: { at: [-12.5, -10.7], look: [-12.5, 0.6, -7.4] },
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  route: ROUTE,
  solution: (variant): SolutionStep[] => BUILDING_NAMES.flatMap((name): SolutionStep[] => [
    { take: `${name} model` },
    { put: `${name} model`, at: onBoard({ place: variant[name].at }), rot: [0, variant[name].yaw, 0] },
  ]),
  build(r, variant) {
    // The green: grass inside a gravel path round its edge, a kerb along the edge, all painted on the floor, the strips
    // side by side rather than over each other (paint over paint flickers at the far side of the hall).
    const paint = ({ from, to, top, color }: { from: Point; to: Point; top: number; color: string }): PartDef =>
      part.box([to[0] - from[0], top, to[1] - from[1]], { at: [(from[0] + to[0]) / 2, top / 2, (from[1] + to[1]) / 2], color, visualOnly: true, unlined: true });
    const kerbWidth = 0.1;
    r.body({
      name: 'green', at: [0, 0, 0], fixed: true, color: GRASS_GREEN,
      parts: [
        paint({ from: [GRASS.west, GRASS.north], to: [GRASS.east, GRASS.south], top: PAINT, color: GRASS_GREEN }),
        paint({ from: [GREEN.west + kerbWidth, GREEN.north + kerbWidth], to: [GREEN.east - kerbWidth, GRASS.north], top: PAINT, color: GRAVEL }),
        paint({ from: [GREEN.west + kerbWidth, GRASS.south], to: [GREEN.east - kerbWidth, GREEN.south - kerbWidth], top: PAINT, color: GRAVEL }),
        paint({ from: [GREEN.west + kerbWidth, GRASS.north], to: [GRASS.west, GRASS.south], top: PAINT, color: GRAVEL }),
        paint({ from: [GRASS.east, GRASS.north], to: [GREEN.east - kerbWidth, GRASS.south], top: PAINT, color: GRAVEL }),
        paint({ from: [GREEN.west, GREEN.north], to: [GREEN.east, GREEN.north + kerbWidth], top: PAINT, color: KERB }),
        paint({ from: [GREEN.west, GREEN.south - kerbWidth], to: [GREEN.east, GREEN.south], top: PAINT, color: KERB }),
        paint({ from: [GREEN.west, GREEN.north + kerbWidth], to: [GREEN.west + kerbWidth, GREEN.south - kerbWidth], top: PAINT, color: KERB }),
        paint({ from: [GREEN.east - kerbWidth, GREEN.north + kerbWidth], to: [GREEN.east, GREEN.south - kerbWidth], top: PAINT, color: KERB }),
      ],
    });

    // The lamp posts along the path.
    r.body({
      name: 'lamp posts', at: [0, 0, 0], fixed: true, color: IRON,
      parts: LAMP_POSTS.flatMap(([x, z]) => [
        part.cylinder(0.13, 0.16, { at: [x, 0.08, z] }),
        part.cylinder(0.05, 2.4, { at: [x, 1.2, z] }),
        part.box([0.22, 0.3, 0.22], { at: [x, 2.55, z], color: LANTERN, visualOnly: true }),
        pyramid({ half: 0.15, base: 2.7, apex: 2.88, at: [x, 0, z], color: IRON }),
      ]),
    });

    // The buildings, where the variant has them.
    for (const name of BUILDING_NAMES) {
      const building = BUILDINGS[name], placement = variant[name];
      r.body({ name, at: [placement.at[0], 0, placement.at[1]], rot: [0, placement.yaw, 0], fixed: true, parts: building.parts });
    }

    // The schoolroom: the hall's west wall and three of its own, to the ceiling, one doorway facing the hall's back wall.
    r.wall({
      name: 'schoolroom north wall', from: [SCHOOL.west, SCHOOL.north], to: [SCHOOL.east, SCHOOL.north],
      doorways: [{ at: SCHOOL_DOORWAY.middle - SCHOOL.west, width: SCHOOL_DOORWAY.width }],
    });
    r.wall({ name: 'schoolroom east wall', from: [SCHOOL.east, SCHOOL.north], to: [SCHOOL.east, SCHOOL.south] });
    r.wall({ name: 'schoolroom south wall', from: [SCHOOL.west, SCHOOL.south], to: [SCHOOL.east, SCHOOL.south] });
    // The table, and the board on it.
    r.body({
      name: 'table', at: [TABLE_AT[0], 0, TABLE_AT[1]], fixed: true, color: '#8a6644',
      parts: [
        part.box([1.36, 0.04, 1.2], { at: [0, TABLE_TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.07, TABLE_TOP - 0.04, 0.07], { at: [sideX * 0.6, (TABLE_TOP - 0.04) / 2, sideZ * 0.52] }))),
      ],
    });
    const board = r.body({
      name: 'board', at: BOARD_AT, fixed: true, color: BOARD_WOOD,
      parts: [part.box([1.26, BOARD_THICKNESS, 1.1], { at: [0, -BOARD_THICKNESS / 2, 0] }), ...boardDrawing()],
    });

    // The shelf along the south wall, and the models on it, the dovecote among them.
    r.body({
      name: 'shelf', at: [(SHELF.west + SHELF.east) / 2, 0, SHELF.middle], fixed: true, color: '#8a6644',
      parts: [
        part.box([SHELF.east - SHELF.west, 0.04, SHELF_DEPTH], { at: [0, SHELF.top - 0.02, 0] }),
        ...[-1, 1].map((side) => part.box([0.04, SHELF.top - 0.04, 0.5], { at: [side * ((SHELF.east - SHELF.west) / 2 - 0.04), (SHELF.top - 0.04) / 2, 0] })),
      ],
    });
    const shelfSpacing = (SHELF.east - SHELF.west) / SHELF_ORDER.length;
    const models = {} as Record<BuildingName, BodyRef>;
    SHELF_ORDER.forEach((name, index) => {
      const at: Vec3 = [SHELF.west + shelfSpacing * (index + 0.5), SHELF.top, SHELF.middle];
      if (name === 'dovecote') {
        r.body({ name: 'dovecote model', at, mass: 0.2, carry: true, color: CARD, parts: modelParts({ parts: DOVECOTE_PARTS, half: [0.45, 0.45] }) });
        return;
      }
      const building = BUILDINGS[name];
      models[name] = r.body({ name: `${name} model`, at, mass: 0.4, carry: true, color: CARD, parts: modelParts({ parts: building.parts, half: building.half }) });
    });

    // A model stands where its building does: on the board, upright and not carried, its middle within WITHIN (on the
    // green) of where the board draws the building's place, read from where the building and the board stand.
    const standsWhereItsBuildingDoes = ({ model, building }: { model: BodyRef; building: string }): Check => (sim) => {
      if (sim.held() === model.id) return false;
      const boardAt = sim.position(board.id), buildingAt = sim.position(building), modelAt = sim.position(model.id);
      const drawnAt: Vec3 = [boardAt[0] + buildingAt[0] * SCALE, boardAt[1], boardAt[2] + buildingAt[2] * SCALE];
      const modelUp = rotate(sim.rotation(model.id), [0, 1, 0]);
      return trig.hypot(modelAt[0] - drawnAt[0], modelAt[2] - drawnAt[2]) <= WITHIN * SCALE && Math.abs(modelAt[1] - drawnAt[1]) <= 0.01
        && modelUp[1] >= trig.cos((UPRIGHT * Math.PI) / 180);
    };
    r.goal(...BUILDING_NAMES.map((name) => standsWhereItsBuildingDoes({ model: models[name], building: name })));
  },
});
