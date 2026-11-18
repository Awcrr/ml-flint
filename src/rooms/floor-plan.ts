//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Floor plan: a one-storey building 20 m by 16 m, its walls 2.4 m high and the ceiling over them, of ten rooms counting
// the hall the robot starts in and the corridor north out of it. On the hall's north wall hangs a plan of the building
// at a fiftieth: every wall and doorway drawn, a doorway that is shut drawn with a door across it, a blue dot where the
// robot starts and a red dot in one room. In that room a red patch 90 cm square is painted on the floor, and the goal
// is to stand on it; two more red patches, which the plan does not mark, lie in rooms with no way on. Nothing in the
// building is clicked, taken or put: the room is walked. The robot is a body here.
//
// The building, north (the back, -z) up, x to the right, two characters a metre across and one a metre down (so a
// doorway in a wall running down the page shows as one or two rows), every doorway open as drawn:
//   +---------+---------------+-------------+
//   |                         |             |
//   |back west|  back middle  |  back east  |
//   |         |                             |
//   +-- --+---+-- -+---+--- --+-+----- -----+
//   |     |        |   |        |           |
//   |     |            |        |           |
//   |     |            |          far east  |
//   |       west   | K |  east              |
//   |              |   |        |           |
//   | gal |        |   |        +----- -----+
//   |     +--------+- -+----- --+           |
//   |     |              S      |           |
//   |     |                     | near east |
//   |              hall                     |
//   |     |                     |           |
//   +-----+---------------------+-----------+
// The hall (x -7 to 4, z 3 to 8) is across the front; the corridor K (2 m wide, x -2.5 to -0.5) runs 7 m north out of
// it to the back rooms' wall and stops there; the west room and the east room flank it; the gallery (3 m wide, x -10 to
// -7) runs the building's whole depth up the west side from the back rooms' wall to the front; the near east room opens
// off the hall and the far east room lies north of it; and three rooms run along the back, 4 m deep. The fourteen
// doorways, each 1 m wide and 2.1 m high under a lintel, are named in this file by the rooms they join: hall to gallery
// (hw), to corridor (hk), to east room (hme) and to near east room (he); gallery to back west (wnw) and to west room
// (wmw); corridor to west room (kmw); west room to back middle (mwnm); back west to back middle (nwnm); east room to
// back middle (menm) and to far east (mee1); back middle to back east (nmne); far east to back east (e1ne) and to near
// east (e1e2). Rooms are bare and alike, wall, skirting, wainscot and rail, so nothing but the plan, and counting
// doorways and turns, says which is which; and since every wall runs to the ceiling, from anywhere in the building a
// player sees only the room they stand in and what its doorways frame.
//
// The crux: map use. The plan is read where it hangs, a route is planned on it doorway by doorway and kept in mind, and
// the building is walked by it, where nothing shows the way. The box: a place is reached by walking toward it. The
// trap: walking toward where the red room lies as the crow flies, which in every variant leads into rooms with no way
// on. Walked straight at from the start (sliding along whatever wall it meets, as the robot does), the patch is never
// reached: in v0 the robot slides into the corridor and stops at its end wall, 2.3 m short of the patch beyond it; in
// v1 it slides along the hall's north wall into the east room and stops in its far corner; in v2 into the corridor,
// against its west wall, the marked room beyond it and the door into it from the corridor shut. The distractors: the
// corridor, long, straight and aimed at the back of the building, which ends at a blank wall (in v0 the marked room is
// just beyond it); the gallery, as long, up to the back west room; and in each variant rooms with two doorways, one
// drawn shut (the back west room in v0 and v2, the corridor in v1 and v2, the back east room in v1).
//
// The variants: which room the plan marks and which four doors are shut; the building, the plan's place, the start and
// the counts of everything are the same in all three. Each marked room has one doorway open, and every way in but one
// shut. No door is shut in all three; hw, hk, he, wnw, nmne and e1e2 never are.
//   v0  The back middle room, the patch at (-1.5, -6), 2 m north of the corridor's end. Shut: hme, mwnm, nwnm, menm.
//       The way: out of the hall's east doorway, across the near east room and north into the far east room, on north
//       into the back east room and west into the back middle (he, e1e2, e1ne, nmne): 4 doorways, 23.3 m. Every other
//       way in is shut or a dead end: the corridor ends, the gallery leads to the back west room, whose door on is
//       shut. Unmarked patches at the corridor's end (-1.5, -3.2) and in the back west room (-6.2, -6.2), by nwnm.
//   v1  The back east room, the patch at (7.5, -6.5). Shut: kmw, menm, mee1, e1ne. The way: out of the hall's west
//       doorway into the gallery, north to the west room's doorway, across the west room into the back middle room and
//       east into the back east (hw, wmw, mwnm, nmne): 4 doorways, 30.9 m. Toward it as the crow flies, the east side
//       is closed: the far east room's doors on are shut, and so are the east room's. Unmarked patches in the east
//       room's far corner (3, -3), where walking straight at the patch ends, and in the far east room (8.5, -2.8).
//   v2  The west room, the patch at (-5, 0), beside the corridor and the gallery, whose doors into it are both shut.
//       Shut: hme, wmw, kmw, nwnm. The way: east, north into the far east room, west into the east room, north into the
//       back middle, along it west and south into the west room (he, e1e2, mee1, menm, mwnm): 5 doorways, 26.8 m.
//       Unmarked patches in the corridor (-1.5, -0.8), by kmw, and in the gallery (-8.4, 0.5), by wmw.
// Each variant's way begins through a different doorway of the hall's but v0's and v2's, which part at the far east
// room. No variant's way played on another reaches its patch.
//
// Why it is built so:
// - Ten rooms, counting the hall and the corridor.
// - Doorways 1 m wide, not the builder's 90 cm: at a fiftieth a doorway is a gap of 2 cm, which reads on the plan from
//   where a player stands to read it, and the robot (52 cm) goes through with 24 cm to spare.
// - The plan is at a fiftieth in where everything stands (the board 50 by 42 cm, the drawing 40 by 32), but draws its
//   walls 6 mm wide, as a plan draws walls bold (a wall's 12 cm would be 2.4 mm), each stopped at a doorway's edges so
//   the gap is the doorway's width; a shut doorway is a bar 11 mm thick across the gap, thicker than a wall's line so
//   it is not taken for one, in the orange-brown of the doors that stand in those doorways in the building.
// - The plan hangs on the hall's north wall, its top the building's north: the way a player faces to read it is up, so
//   it needs no turning in the head. A blue dot marks where the robot starts, the plan's "you are here" (no text). The
//   robot starts 0.94 m from it, facing it.
// - A shut doorway's door is a leaf with two panels a face and no knob: a knob would be a handle, and in this game a
//   handle marks a part that moves. Its leaf runs a centimetre into the jambs and the lintel, so no slit shows the room
//   beyond. A click on it finds nothing to work, as on any wall.
// - The patch is red, not the palette's goal colour (sunroom's green), so the plan's dot and the floor match; it is
//   painted (drawn only), and the goal is a zone of the same square that the robot's feet must stand in.
// - Two red patches the plan does not mark, so that the plan is needed and the patch is not simply found by searching:
//   painted as the marked one is, drawn only and judged by nothing, in each variant in two rooms with no way on that a
//   player heading for the marked room without the plan comes to first, neither on the way. They lie where the plan
//   read mirrored leads, too (see below).
// - No rug and no plants, which would stand solid in the front corners.
// - The route (`route: 'solution'`): the solution walks the shortest way doorway by doorway, crossing each within 15 cm
//   of its middle where that shortens the walk, stepping 45 cm off a wall between two doorways in that wall (v1's along
//   the gallery, v2's along the back middle's south wall), to the patch's middle. It is within 1.2% of the exact
//   shortest walk round every wall stretch and door grown by the robot's 26 cm (23.56, 30.58 and 26.55 m; grown 30 cm,
//   23.74, 30.80 and 26.84): a player walking it scores SPL 1, and one who stops at the patch's near edge walks 0.45 m
//   less and scores 1 too.
//
// How it is built: DOORWAYS names each doorway's middle, on its wall's line, and WALLS the nine interior walls by their
// two ends and the doorways in each (r.wall, each doorway at its distance along the wall); the building's outer walls
// are the room's own. A variant names the shut doorways (a fixed body of a door in each), the patch and the way,
// doorway by doorway, which `crossings` turns into the solution's walks. The plan is one fixed body on the hall's wall:
// the board, its paper, and every line, bar and dot drawn only, unlined, all laid out from WALLS and DOORWAYS (a floor
// point (x, z) is drawn at (x / 50, -z / 50) from the drawing's middle), so a wall or doorway moved in WALLS moves on
// the plan too. The patch is a fixed body drawn only. Each marked room and its shut doors are such that the way is at
// least 4 doorways long, every hall doorway within 60 degrees of the patch's bearing is a dead end or half as long
// again, a walker heading for the patch as the crow flies walks 1.8 times the way or more, and no door is shut in all
// three variants.
//
// Other ways in. Every variant is solved without reading the plan by searching the building, a hand on a wall or
// looking into every room, at 1.7 to 5.3 times the walk: the patch is in plain sight in its room, so a search always
// ends, and the room is scored, as Loft maze is, by how far the player walks (SPL). And v0's way walked in v2 comes
// into the back middle room, from whose west end v2's patch shows through the doorway into the west room: a walker who
// tries v0's way and then looks about there walks about 1.13 times v2's route.
//
// A shut door cannot be walked past, carried, pushed or pulled, and shows no slit. Walking straight at the patch is
// held back in every variant. The patch is never seen from the hall (v0's is seen from the far east room, v1's from
// the west room). Further:
// - A fixed walk common to the three: v0's way, on through mwnm to v2's patch, back, then v1's way scores 0.99, 0.49
//   and 0.87 (worst 2.04 times the route); with a reset before v1's legs and the walk by hme first, 0.91, 0.63 and 0.82,
//   worst 1.58, about Loft maze's 1.56. Every answer in turn, turning back as soon as e1ne is seen shut past e1e2, walks
//   1.01, 1.60 and 1.14 times the route (1.91 in v1 bumping into it), and resetting in place of walking back, v1 1.31.
// - v0's way walked in v2 (30.7 m, 1.14 times) ends at (-1.5, -6) with none of v2's patch in sight; 30 cm on, a sliver
//   shows through mwnm; finishing takes 7.2 m more through mwnm, which v0's way does not use: a longer reading of v2's
//   own plan, every door on it open in v2. Shutting e1ne in v2 would close it, but each such change moves the overlap.
// - The variants can be told apart from the hall without the plan: hme shows a door in v0 and v2 and is open in v1, and
//   kmw, up the corridor, is open only in v0; one who knows the three can tell which this is at the start. Visible, not
//   hidden.
// - The plan read mirrored leads v0's way to the back west room, v1's to the far east room and v2's to the gallery, all
//   shut off, each to one of the unmarked patches.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

/** The building: one storey 20 m by 16 m, its walls 2.4 m high and the ceiling over them. */
const SIZE: Vec3 = [20, 2.4, 16];
/** Half the building's width (x) and depth (z): its own outer walls stand there. */
const HALF_WIDTH = SIZE[0] / 2, HALF_DEPTH = SIZE[2] / 2;
/** A doorway's width and height, and a wall's thickness (the builder's, 12 cm). */
const DOORWAY_WIDTH = 1, DOORWAY_HEIGHT = 2.1, WALL_THICKNESS = 0.12;
/** A shut doorway's door: how thick its leaf is, and how far it runs into the jambs and the lintel. */
const DOOR_THICKNESS = 0.05, DOOR_INTO = 0.01;

type Point = [number, number];

/**
 * Every doorway in the building, by name: its middle, on its wall's line. The names say which rooms each joins: h the
 * hall, k the corridor north out of it, w the west gallery, mw and me the rooms either side of the corridor, e1 and e2
 * the east rooms (e2 off the hall), and nw, nm and ne the three rooms along the back.
 */
const DOORWAYS = {
  hw: [-7, 6], hk: [-1.5, 3], hme: [2.5, 3], he: [4, 6],
  wnw: [-8.5, -4], wmw: [-7, 0.5], kmw: [-2.5, -1.5], mwnm: [-3.5, -4], nwnm: [-5, -7], menm: [1.5, -4],
  mee1: [4, -0.5], nmne: [3, -5], e1ne: [7, -4], e1e2: [7, 2],
} as const satisfies Record<string, Point>;
type DoorwayName = keyof typeof DOORWAYS;

/** The interior walls, each straight from one point to another, and the doorways cut through each. */
const WALLS: { name: string; from: Point; to: Point; doorways: DoorwayName[] }[] = [
  { name: 'back rooms wall', from: [-HALF_WIDTH, -4], to: [HALF_WIDTH, -4], doorways: ['wnw', 'mwnm', 'menm', 'e1ne'] },
  { name: 'back west wall', from: [-5, -HALF_DEPTH], to: [-5, -4], doorways: ['nwnm'] },
  { name: 'back east wall', from: [3, -HALF_DEPTH], to: [3, -4], doorways: ['nmne'] },
  { name: 'gallery wall', from: [-7, -4], to: [-7, HALF_DEPTH], doorways: ['wmw', 'hw'] },
  { name: 'corridor west wall', from: [-2.5, -4], to: [-2.5, 3], doorways: ['kmw'] },
  { name: 'corridor east wall', from: [-0.5, -4], to: [-0.5, 3], doorways: [] },
  { name: 'east rooms wall', from: [4, -4], to: [4, HALF_DEPTH], doorways: ['mee1', 'he'] },
  { name: 'hall wall', from: [-7, 3], to: [4, 3], doorways: ['hk', 'hme'] },
  { name: 'east cross wall', from: [4, 2], to: [HALF_WIDTH, 2], doorways: ['e1e2'] },
];

/** Where the robot starts, in the hall, before the plan on its north wall. */
const SPAWN: Point = [0.5, 4.0];

/**
 * A variant: the room the plan marks (its name, for this file), the red patch's middle in it, the doorways shut, the
 * shortest way to the patch, doorway by doorway, and the two red patches the plan does not mark, each in a room with
 * no way on that a player heading for the marked room without reading the plan comes to first.
 */
interface Variant { marked: string; patch: Point; shut: DoorwayName[]; route: DoorwayName[]; decoys: [Point, Point] }

const VARIANTS: Variant[] = [
  // The decoys: at the corridor's end, and in the back west room beside its shut door into the marked room.
  { marked: 'back middle room', patch: [-1.5, -6], shut: ['hme', 'mwnm', 'nwnm', 'menm'],
    route: ['he', 'e1e2', 'e1ne', 'nmne'], decoys: [[-1.5, -3.2], [-6.2, -6.2]] },
  // The decoys: in the east room's far corner, where walking straight at the marked room ends, and in the far east
  // room near its shut door into the marked room.
  { marked: 'back east room', patch: [7.5, -6.5], shut: ['kmw', 'menm', 'mee1', 'e1ne'],
    route: ['hw', 'wmw', 'mwnm', 'nmne'], decoys: [[3.0, -3.0], [8.5, -2.8]] },
  // The decoys: in the corridor beside its shut door into the marked room, and in the gallery beside its own.
  { marked: 'west room', patch: [-5, 0], shut: ['hme', 'wmw', 'kmw', 'nwnm'],
    route: ['he', 'e1e2', 'mee1', 'menm', 'mwnm'], decoys: [[-1.5, -0.8], [-8.4, 0.5]] },
];

/** The wall a doorway is in, and which way along it the wall runs (a unit vector on the floor). */
function wallOf({ doorway }: { doorway: DoorwayName }): { wall: (typeof WALLS)[number]; along: Point } {
  const wall = WALLS.find((each) => each.doorways.includes(doorway))!;
  const length = trig.hypot(wall.to[0] - wall.from[0], wall.to[1] - wall.from[1]);
  return { wall, along: [(wall.to[0] - wall.from[0]) / length, (wall.to[1] - wall.from[1]) / length] };
}

const distance = (one: Point, other: Point) => trig.hypot(one[0] - other[0], one[1] - other[1]);

/**
 * How far either way from its middle a walk may cross a doorway: the robot, 26 cm round, keeps 9 cm off each jamb.
 */
const CROSSING_SLACK = 0.15;
/**
 * How far out from a wall's middle line a walk steps between two doorways in that same wall (into the room they both
 * open on), so as to go along the wall rather than through it: 39 cm off its face, the robot's 26 cm and 13 to spare.
 */
const ALONG_WALL = 0.45;

/**
 * The points of the shortest walk from the start through the route's doorways to the patch, each walked to straight
 * from the last: each doorway crossed somewhere within CROSSING_SLACK of its middle, chosen to make the walk as short as
 * it can be, and between two doorways in the same wall a step out ALONG_WALL from it in front of each.
 */
function crossings({ route, patch }: { route: DoorwayName[]; patch: Point }): Point[] {
  const offsets = route.map(() => 0);
  /** Each point of the walk, for the doorways crossed at these offsets from their middles. */
  const pointsAt = (at: number[]): Point[] => {
    const points: Point[] = [SPAWN];
    route.forEach((doorway, index) => {
      const middle = DOORWAYS[doorway], { wall, along } = wallOf({ doorway });
      const crossing: Point = [middle[0] + along[0] * at[index], middle[1] + along[1] * at[index]];
      const before = route[index - 1];
      if (before && wallOf({ doorway: before }).wall === wall) {
        // Out into the room the two share, on the far side of the wall from where the walk came from to the first.
        const came = points[points.length - 2], normal: Point = [-along[1], along[0]];
        const side = Math.sign((came[0] - middle[0]) * normal[0] + (came[1] - middle[1]) * normal[1]) || 1;
        const out = ([x, z]: Point): Point => [x - side * normal[0] * ALONG_WALL, z - side * normal[1] * ALONG_WALL];
        points.push(out(points[points.length - 1]), out(crossing));
      }
      points.push(crossing);
    });
    points.push(patch);
    return points;
  };
  const walked = (at: number[]) => pointsAt(at).reduce((sum, point, index, all) => (index ? sum + distance(all[index - 1], point) : sum), 0);
  for (let pass = 0; pass < 60; pass++) {
    route.forEach((_, index) => {
      const tried = (offset: number) => walked(offsets.map((each, which) => (which === index ? offset : each)));
      // The walk's length is convex in each offset: narrow down on its least.
      let low = -CROSSING_SLACK, high = CROSSING_SLACK;
      for (let step = 0; step < 40; step++) {
        const one = low + (high - low) / 3, other = high - (high - low) / 3;
        if (tried(one) < tried(other)) high = other; else low = one;
      }
      offsets[index] = (low + high) / 2;
    });
  }
  return pointsAt(offsets).slice(1);
}

// The plan on the hall's wall: the building drawn at a fiftieth, on a board hung on the hall's north wall, facing the
// hall, its top the building's north (the way a player faces to read it).
const SCALE = 1 / 50;
/** The board's middle on the wall: across, up, and the wall's face it hangs on. */
const PLAN_X = 0.5, PLAN_Y = 1.45, HALL_WALL_FACE = 3 + WALL_THICKNESS / 2;
/** The board, and the paper on it (across and up). */
const BOARD: Vec3 = [0.5, 0.42, 0.02], PAPER: [number, number] = [0.46, 0.38];
/**
 * How wide the drawing's lines are: a wall's (bolder than its 12 cm at a fiftieth, as a plan draws walls), and a shut
 * doorway's bar (bolder again, so it is not taken for a wall); and how thick the ink stands on the paper.
 */
const LINE = 0.006, SHUT_LINE = 0.011, INK = 0.0015;
/** The dots' radii: the red one, as wide as the patch at a fiftieth, and the blue one where the robot starts. */
const DOT = 0.009, HERE_DOT = 0.006;

const WALL_INK = '#3a332c', PAPER_COLOUR = '#f6f0e1', BOARD_COLOUR = '#6b4a2c';
/** The doors that stand in shut doorways, and their panels: the plan draws a shut doorway's bar in the same brown. */
const DOOR_COLOUR = '#b2602c', PANEL_COLOUR = '#94491f';
const RED = '#d23c32', HERE = '#2f5d8a';
/** The red patch: a square painted on the floor, and the zone of the same square the robot's feet must stand in. */
const PATCH = 0.9;

export default defineRoom<Variant>({
  id: 'floor-plan',
  number: 268,
  title: 'Floor plan',
  group: 'Finding the way',
  abilities: ['spatial-cognition', 'memory'],
  goal: 'Walk to the red patch in the room the plan marks, and stand on it.',
  notes: 'Your robot is solid here. The plan on the wall is this building drawn from above at a fiftieth of its size, its top the way you face to read it; the blue dot is where you start. A door drawn across a doorway is shut, and does not open.',
  palette: 'sunroom',
  size: SIZE,
  spawn: { at: SPAWN, look: [PLAN_X, PLAN_Y, 3] },
  body: true,
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  route: 'solution',
  solution: (v): SolutionStep[] => crossings({ route: v.route, patch: v.patch }).map((point) => ({ walk: point })),
  build(r, v) {
    for (const wall of WALLS) {
      r.wall({
        name: wall.name, from: wall.from, to: wall.to,
        doorways: wall.doorways.map((doorway) => ({
          at: distance(wall.from, DOORWAYS[doorway]), width: DOORWAY_WIDTH, height: DOORWAY_HEIGHT,
        })),
      });
    }

    // A door in each shut doorway: a leaf with two panels on each face, run a centimetre into the jambs and the lintel
    // so that no slit beside or over it shows the room beyond.
    for (const doorway of v.shut) {
      const middle = DOORWAYS[doorway], { along } = wallOf({ doorway });
      const yaw = (trig.atan2(-along[1], along[0]) * 180) / Math.PI;
      const leafHeight = DOORWAY_HEIGHT + DOOR_INTO;
      const parts: PartDef[] = [part.box([DOORWAY_WIDTH + 2 * DOOR_INTO, leafHeight, DOOR_THICKNESS], { at: [0, leafHeight / 2, 0] })];
      for (const side of [-1, 1]) for (const [panelMiddle, panelHeight] of [[0.6, 0.8], [1.52, 0.86]]) {
        const face = side * (DOOR_THICKNESS / 2 + 0.004);
        parts.push(part.box([0.66, panelHeight, 0.008], { at: [0, panelMiddle, face], color: PANEL_COLOUR, visualOnly: true }));
      }
      r.body({ name: `door ${doorway}`, at: [middle[0], 0, middle[1]], rot: [0, yaw, 0], fixed: true, color: DOOR_COLOUR, parts });
    }

    // The plan: the board, its paper, and on it every wall's solid stretches, the building's own walls round them, a bar
    // in the doors' brown across each shut doorway, the red dot where the patch is, and a blue one where the robot starts.
    const planParts: PartDef[] = [
      part.box(BOARD, { at: [0, 0, 0] }),
      part.box([PAPER[0], PAPER[1], 0.002], { at: [0, 0, BOARD[2] / 2 + 0.001], color: PAPER_COLOUR, visualOnly: true, unlined: true }),
    ];
    const onPaper = BOARD[2] / 2 + 0.002 + INK / 2;
    /** A point of the floor where the plan draws it, in the board's frame. */
    const drawn = ([x, z]: Point): Vec3 => [x * SCALE, -z * SCALE, onPaper];
    /**
     * A line drawn along a wall (along x or z) from one point of the floor to another, `width` wide, in `color`: carried
     * on past an end by half its width where that end is a wall's (`capped`), so lines meet square at corners, and
     * stopped short at a doorway's edge, so the gap is drawn as wide as the doorway.
     */
    const line = ({ from, to, width, color, capped = [true, true] }: {
      from: Point; to: Point; width: number; color: string; capped?: [boolean, boolean];
    }) => {
      const length = distance(from, to);
      const along: Point = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
      const start = capped[0] ? -width / 2 / SCALE : 0, end = length + (capped[1] ? width / 2 / SCALE : 0);
      const middle: Point = [from[0] + along[0] * (start + end) / 2, from[1] + along[1] * (start + end) / 2];
      const span = (end - start) * SCALE;
      const size: Vec3 = Math.abs(along[0]) > 0.5 ? [span, width, INK] : [width, span, INK];
      planParts.push(part.box(size, { at: drawn(middle), color, visualOnly: true, unlined: true }));
    };
    const corners: Point[] = [[-HALF_WIDTH, -HALF_DEPTH], [HALF_WIDTH, -HALF_DEPTH], [HALF_WIDTH, HALF_DEPTH], [-HALF_WIDTH, HALF_DEPTH]];
    corners.forEach((corner, index) => line({ from: corner, to: corners[(index + 1) % 4], width: LINE, color: WALL_INK }));
    for (const wall of WALLS) {
      const length = distance(wall.from, wall.to);
      const along: Point = [(wall.to[0] - wall.from[0]) / length, (wall.to[1] - wall.from[1]) / length];
      const point = (at: number): Point => [wall.from[0] + along[0] * at, wall.from[1] + along[1] * at];
      const gaps = wall.doorways.map((doorway) => distance(wall.from, DOORWAYS[doorway])).sort((one, other) => one - other);
      let solidFrom = 0;
      for (const gap of gaps) {
        line({ from: point(solidFrom), to: point(gap - DOORWAY_WIDTH / 2), width: LINE, color: WALL_INK, capped: [solidFrom === 0, false] });
        solidFrom = gap + DOORWAY_WIDTH / 2;
      }
      line({ from: point(solidFrom), to: point(length), width: LINE, color: WALL_INK, capped: [solidFrom === 0, true] });
      for (const doorway of wall.doorways.filter((each) => v.shut.includes(each))) {
        const at = distance(wall.from, DOORWAYS[doorway]);
        line({ from: point(at - DOORWAY_WIDTH / 2), to: point(at + DOORWAY_WIDTH / 2), width: SHUT_LINE, color: DOOR_COLOUR, capped: [false, false] });
      }
    }
    const dot = ({ at, radius, color }: { at: Point; radius: number; color: string }) =>
      planParts.push(part.cylinder(radius, INK, { at: drawn(at), rot: [90, 0, 0], color, visualOnly: true, unlined: true }));
    dot({ at: v.patch, radius: DOT, color: RED });
    dot({ at: SPAWN, radius: HERE_DOT, color: HERE });
    r.body({ name: 'plan', at: [PLAN_X, PLAN_Y, HALL_WALL_FACE + BOARD[2] / 2], fixed: true, color: BOARD_COLOUR, parts: planParts });

    // The red patch on the marked room's floor, and the zone the robot's feet must stand in: the same square. The two
    // patches the plan does not mark are painted the same, and nothing is judged on them.
    r.body({
      name: 'red patch', at: [v.patch[0], 0, v.patch[1]], fixed: true, color: RED,
      parts: [part.box([PATCH, 0.003, PATCH], { at: [0, 0.0015, 0], visualOnly: true, unlined: true })],
    });
    v.decoys.forEach((decoy, index) => r.body({
      name: `unmarked red patch ${index + 1}`, at: [decoy[0], 0, decoy[1]], fixed: true, color: RED,
      parts: [part.box([PATCH, 0.003, PATCH], { at: [0, 0.0015, 0], visualOnly: true, unlined: true })],
    }));
    r.goal(r.zone({ name: 'patch', at: [v.patch[0], 0.15, v.patch[1]], size: [PATCH, 0.3, PATCH], look: 'none' }).robot);
  },
});
