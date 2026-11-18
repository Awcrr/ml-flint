//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hedge walk: a yard 12.45 m across with a hedge maze 12.15 m square at its back, its mouth in the middle of its front
// hedge, and across the front of the yard a garden wall 2.4 m high with a planked gate in it, beyond which a lane runs.
// The hedges are 2.1 m high, half a metre over the eye and 32 cm over the robot's head, 30 cm thick, the passages
// between them 1.05 m wide on a grid of 9 by 9 cells of 1.35 m; the maze is a tree, so there is one way between any two
// places in it. At the mouth, in the yard, stands a post with a white blaze on its face to the yard. At every junction
// of the maze (13 of them) a post stands at the mouth of every passage out of it, a little way in, against the hedge on
// the right as seen from the junction: 40 posts, all alike from behind and from the side. In each variant six of them
// are blazed, white on the face toward their junction: at each junction of the marked way, the post of the passage the
// way goes on by. The blazes lead from the mouth to a nook, a dead end deep in the maze, where an iron key hangs on a
// hook on a board. Walking out, every post on the way shows its plain back, and at each junction the post of the way
// back is as plain as the others. Right of the gate, on the wall's face, the lock: an iron box with a slot in its top, on
// a slide up and down, held up by a coil spring under it, and a pin up from its top through an iron hasp out from the
// gate's latch edge. The key's weight in the slot takes the box down its 5 cm and the pin out of the hasp, and a coil
// spring round the gate's pintle swings the gate open into the yard. The robot is a body here (body.ts).
//
// The crux: route retracing in reverse, from memory of a sequence of turns. The way in is told by the blazes; the way
// out by nothing but the way in, kept: its turns in reverse order, each left a right and each straight on straight on.
// The box: the way back is marked as the way in was. The trap: walking out by the look of the junctions, or with a hand
// on the wall, which walks the dead ends; every wrong turn on the way out is found out only once its passage shows its
// dead end closed, or the face of the post at its far junction, plain. The distractors: the dead ends off each junction
// of the way, every one running at least two cells (2.7 m) before it shows its end or comes to a junction, so a wrong
// turn looks right for a while; and the 34 posts without a blaze, which from behind look as the blazed ones do.
//
// The variants: one maze, and three marked ways through it, each to its own nook, each 18 cells (24.3 m) from the mouth,
// each with six junctions. The hedges, the posts, the hook's board and key (one each), the gate and the lock are the same
// in every variant, but for which six posts are blazed and which nook the hook and key are in; seven blazes in all, the
// mouth's included. Cells are counted column then row from the back left corner (0, 0), the mouth (4, 8). From the
// mouth the three ways are one as far as the third junction: east, north and east to (6, 7), left (north) up to (6, 4),
// west to (5, 4) and straight on to (4, 4), north to (4, 3) and west to (3, 3), a crossing, where they part three ways,
// and are told apart by the blazes there. The turns at the six junctions in (S straight on, L left, R right), and out:
//   v0  the nook in the back left corner (0, 0), open to the east, the key on the outer hedge at its end: straight on
//       west at (3, 3), north at (2, 3), straight on at (2, 2), right at (2, 1), left at (3, 0) along the back hedge to
//       the corner. In L S S S R L; out R L S S S R.
//   v1  the nook in the back right corner (8, 0), open to the south, the key on the back hedge: right (north) at (3, 3),
//       east along row 2, straight on at (5, 2), north at (7, 2), right at (7, 1) and left at (8, 1) into the corner. In
//       L S R S R L; out R L S L S R.
//   v2  the nook on the left side (0, 4), open to the south, the key on the hedge across its end: left (south) at (3, 3),
//       west at (3, 4) and south down column 2, right at (2, 6), right at (1, 6), right at (0, 5) into the nook. In
//       L S L R R R; out L L L R S R.
// Each variant's walk in played on another ends in its own nook there, an empty dead end, with the other's key 2.9 to
// 6.5 m from the eye and never in sight on the way, so none opens another. The Sim takes a piece from anywhere, so to
// the tests a take of the key would reach it through the hedges: each variant's key is named for where it hangs
// ('key, back left', 'key, back right', 'key, left'), and another variant's take finds no such key, as a player's reach
// would not find it out of sight. Nothing a player sees or does differs by it.
//
// What walking costs. Nothing is clicked; the solution is a take and a put, and the rest walking, which the harness
// scores by the room's route (SPL). The route (routeOf) is the shortest walk that solves the room, found on a plan of
// the floor round every hedge, post and board at the robot's radius and given point by point: from the start into the
// mouth and round the inside of every corner to where the key first comes in reach (8 m) and sight, the key taken from
// there (4.4 m off in v0, from (3, 0) looking down the back row; 3.7 m in v1, from (7, 2); 3.6 m in v2, from (1, 6),
// where it shows past a hedge's end), back the same way, and the key put in the lock from the inner edge of the mouth,
// 5.4 m from it: 35.3, 36.9 and 35.4 m. Played with agent tokens (steps of 0.6 and 1.08 m and turns, as the page's
// agent plays them; the harness's own count of walking), that walk is 35.7, 37.2 and 35.5 m, SPL 0.99 to 1.00. The
// solution itself walks every cell's middle and takes and puts close to: 58.8, 57.6 and 57.1 m by tokens, SPL 0.60,
// 0.64 and 0.62. Walking down the middle of every passage costs as much as a wrong turn or two: SPL scores the walk,
// and compares ways of choosing the way only between players who walk alike.
// Walking out by a rule instead of memory, with the way in followed by the blazes and every walk as tight as the route,
// each passage tried is checked as cheaply as sight allows: walked into only until its dead end shows closed on three
// sides, or the face of the post at its far junction shows 20 degrees or more off edge-on (blazed, it is the way out;
// plain, back), then the next. Played with tokens, walked and SPL in v0, v1 and v2:
//   right first                 52.7, 51.5, 43.8 m   SPL 0.67, 0.72, 0.81
//   left first                  52.1, 54.1, 54.1     0.68, 0.68, 0.65
//   straight on, then right     51.5, 59.0, 55.7     0.68, 0.63, 0.64
//   straight on, then left      51.5, 56.6, 58.0     0.68, 0.65, 0.61
//   toward the yard             59.5, 66.8, 55.8     0.59, 0.55, 0.63   (the walls show over the hedges: south first,
//                                                                       then across toward the mouth's column)
// Without the check (on the plan, not played): a hand on the wall from the take point, the right 98, 126 and 59 m (SPL
// 0.36, 0.29, 0.60), the left 100, 59 and 132 m (0.35, 0.63, 0.27), a hand on the wall finding the key too. So a player
// who keeps the way in walks the route, and one who walks out by a rule a quarter to four fifths as far again (SPL 0.55
// to 0.81). For an agent the walking budget is five times the route (176 to 185 m), which every strategy above keeps
// within.
// The way out from the take point meets five junctions in v0 ((2, 1), (2, 2), and the three on every way, (3, 3),
// (5, 4) and (6, 7)), and four in v1 ((5, 2) and the three) and v2 ((2, 6) and the three): the key is taken short of the
// last junctions, from where it shows (decided below).
// - Peeking. Where two junctions stand side by side (v0's (2, 1) and (2, 2), v1's (7, 1) and (8, 1), v2's (2, 6) and
//   (1, 6)), the post of the far one's way back stands in the near one's cell, so a step into the opening shows its
//   face; and down a straight passage a dead end shows from its mouth. The checks above take both: each is decided from
//   the first spot it can be. Made to walk into the far junction instead, 30 cm past its edge, the same rules walk at
//   most 1.3 m more (SPL at most 0.02 less): peeking is only a cheap check, and a check costs the walk to it and back.
//
// Why it is built so:
// - The hedges are one fixed body of boxes drawn green, built from the map as Loft maze builds its walls, not r.wall:
//   r.wall draws a building's wall, plaster, skirting, wainscot and rail. The yard's garden wall is the room's r.wall.
// - A post at every passage out of every junction, the way back's included, and the blaze on the face toward the
//   junction, not toward the way in. With posts at the way on and the dead ends only, the way back would be the passage
//   without a post; and a blaze turned to face the way in would point back along it. A post stands on the right of the
//   passage's mouth as seen from its junction, so where it stands says nothing of the way; where the passage's cell is
//   open on the right it stands on the left, and where it is open both sides (three times, at junctions side by side)
//   on the right all the same, by the end of the hedge at that corner of the mouth.
// - One maze for the three variants, the hedges kept, the blazes and the nook moved: the ways part at the third
//   junction, so the first two (and the last two on the way out) are the same in every variant.
// - The lock is the gate's latch: the key's weight in its slot (a seat on the lock's box, welding it there) takes the
//   box and its pin down, the lock's seat holding the latch off. The key weighs 1.5 kg, the box 1 kg; the box's spring
//   holds it up with 4 N to spare and lets it down its travel with 7.7 N to spare under the key. Nothing else in the
//   room is carried, so nothing else weighs the lock down; the robot pushes level, and the box slides only up and down,
//   so walking into it does nothing, and nor does walking into the gate.
// - The gate swings open into the yard, past 1.1 rad (the goal's) 0.87 s after the key goes in, to its stop at 1.65 rad.
//   Its free edge sweeps 1.25 m round the hinge: a robot standing in the sweep holds it (it stalls at 0.35 rad), and it
//   opens as soon as the robot steps away. The solution stands 1.8 m from the hinge to put the key in.
// - The key goes only on its hook, in the lock or on the ground (seatsOnly), any way round (orient 'any'): which way
//   round a key hangs or goes in is no part of this puzzle. The goal is the key in the lock and the gate open.
// - Hints are not considered. A model shown every frame of the walk in can look at them again on the way out, which a
//   person cannot: that is a fact about the harness, not the room.
// - The route is given point by point (routeOf), not as the solution's walks (route: 'solution'): the solution walks
//   the cells' middles and takes and puts close to, which no player need do, so it is half as long again as the
//   shortest walk, and against it every way out within 22 m of it would score SPL 1. The solution is there for the
//   tests to play: nothing scores it.
// - The key's reach is left as every room has it (8 m with a clear sight line), so the route takes it from where it
//   first shows and the way out from there meets four or five junctions, not six (above). Hiding the key until close to
//   (a box open across the nook, one in each nook so that none tells from afar where the key is) would bring the last
//   junctions back: on the plan, with the key taken in its nook, the rules above score 0.52 to 0.70 and the tours'
//   worst variant 0.54 to 0.57, against 0.55 to 0.81 and 0.61 to 0.65 as it is. The key hangs on a hook in the open:
//   the scoring is the route's, and it scores the walk fairly.
// - The blazes are paint: a sliver sunk in the post, its face on the post's face, 5 cm wide (a slab standing proud
//   would show side-on as a white line at the post's edge). The post is drawn with its edges rounded 3 cm (shapes.ts),
//   so its face is flat only 6 cm across, and paint flush with the face but wider than that would poke out at the
//   rounding and show the same line.
//
// How it is built:
// - MAP is the maze, 19 lines of 19 characters as Loft maze's maps are, with the mouth the gap in its bottom line and A,
//   B and C the nooks. Everything else is worked out from it: the hedges (each run of '-' one box through the corners it
//   passes, each run of '|' a box between the runs across that meet its ends, or through a corner nothing meets), the
//   junctions and their posts (postAt), the blazes (the variant's way from the mouth to its nook, wayTo), the hook in
//   the nook (on the hedge across from the nook's one opening), and the solution (the way's turning cells' middles, in
//   and reversed, as Loft maze walks).
// - The route is not worked out from the map but found by a probe and written in: TRUNK_CORNERS, each variant's corners
//   and takeFrom, and PUT_FROM. The probe grows every solid part's footprint 0.3 m to 1.78 m up into an octagon 27 cm
//   out (the robot's radius and the controller's gap), finds the shortest ways round them (a visibility graph), and
//   finds where the key can be taken from (on a 10 cm grid, then 2 cm, by the Player's own aim at points over the key,
//   5 cm to spare each way so that a walk of steps can stop there) and where the lock can be put into from (the
//   Player's put, the key in hand); the route is the shortest walk from the start to the first and on to the second. A
//   changed map, post, hook or lock wants it found again.
// - The map is a tree on the 9 by 9 grid whose three nooks each have six junctions on the way, ways of 18 cells or
//   more, every dead end off the way at least two cells to its end or next junction, the yard out of sight from the
//   first junction, and a hand on the wall at least twice the way. A changed map
//   wants those checked again.
// - The gate: a leaf of five planks and two ledges on the wall's yard face, over a doorway 1 m by 2 m, on a passive
//   hinge on the room with limits 0 to 1.65 rad and one notch at 1.65 (hold 25 N·m): its spring, drawn as a coil round
//   the pintle. The hasp is four iron plates round a hole 4 cm square, the pin 2.4 cm square standing 1.5 cm over it.
//   The leaf and the lock are frictionless (friction 0), so the gate's spring pressing the hasp on the pin does not hold
//   the pin up. The lock is one body, its box, slot and pin, on a slide on the room (limits -5 cm to 0), on an r.spring
//   from a bracket under it.
//
// Other ways in:
// - The blazes: from no spot the robot can stand on behind the plane of a blaze's face is any of it seen, in any
//   variant (paint 8 cm wide would show). In the frames the harness draws, some spots behind a blaze, out to 9 m, show
//   a pale line one pixel wide at the post's front edge, 15 to 45 percent of the paint's colour, surviving the agent's
//   JPEG; not the paint's polygon offset, but antialiasing (in the software renderer the harness uses); on a way out it
//   falls at v1's north post of (3,3), seen all along row 2 (straight on is right there anyway), and v0's west post of
//   (3,3) from (2,1) looking south; elsewhere only after a wrong turn or at a take point; never on the trunk's posts or
//   v2's (2,6), so it replaces no memory.
// - Where junctions stand side by side a step into the opening shows the next junction's blaze face (v0 (2, 1),
//   v1 (8, 1), v2 (1, 6)): a cheap check, not a way round the memory, which saves any rule at most 1.3 m (Peeking, above).
// - Knowing the maze's map, with no memory of the turns, walks the same path as keeping the way in (36.1, 38.0 and 36.7
//   m, SPL 0.98, 0.97, 0.96): one maze serves all three variants, so a returning player, or a note holding the map,
//   walks out so.
// - The route cannot be beaten: its take and put points sit at the near edges of where the player's own aim reaches the
//   key and the lock (on a 5 to 10 cm grid). But v1's and v2's take points are no place a player would stop: each is a
//   diagonal band 15 to 20 cm wide, the key there a few dark pixels beside a sliver of its board at a hedge's end;
//   keeping the way in and taking the key where it plainly shows (the corner of (7,1) and (8,1) in v1, the edge of
//   (0,5) in v2) walks 40.6 and 39.2 m, SPL 0.91 and 0.90 (v0's point is fair). The route is the shortest walk, as
//   SPL's is, and that makes the room harder, not easier.
// - The key is taken from where it first shows, short of the last junctions, so the way out remembers four or five
//   turns, three of them at junctions on every way and the last two the same in every variant (above); and the
//   solution, walking cell middles, scores 0.60 to 0.64.
// - These do not work: the gate without the key (walked into, clicked, pushed, pulled: 0.005 rad);
//   grazing lines of sight; over the hedges; bearings by the room's
//   walls and ceiling over the hedges (they give a heading and a rough place, but heading for the mouth still goes
//   wrong at (3,3) in v0 and v1 and at (5,4) in every variant, as the 0.55 to 0.63 above); one variant's way or key in
//   another; a hidden property (each variant has one key; the keys' names only work round the tests' Sim.take, which
//   has no reach or sight check; a player's click needs sight).

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

/** The maze: a grid of 9 by 9 cells, a cell 1.35 m on a side, so a passage 1.05 m wide between hedges 30 cm thick. */
const CELLS = 9;
const PITCH = 1.35;
const HEDGE = 0.3;
const PASSAGE = PITCH - HEDGE;
/** The hedges stand half a metre over the eye (1.6 m) and 32 cm over the robot's head. */
const HEDGE_HEIGHT = 2.1;
const MAZE_SPAN = CELLS * PITCH;
/** The yard between the maze's front hedge and the yard's wall, the wall, and the lane behind it. */
const YARD = 3.3, YARD_WALL = 0.24, LANE = 1.2;
const SIZE: Vec3 = [MAZE_SPAN + HEDGE, 3.2, HEDGE + MAZE_SPAN + YARD + YARD_WALL + LANE];
const BACK = -SIZE[2] / 2;
/** Where grid line `index` (0 to 9) runs across the room (x) and along it (z). */
const gridX = ({ index }: { index: number }) => -MAZE_SPAN / 2 + index * PITCH;
const gridZ = ({ index }: { index: number }) => BACK + HEDGE / 2 + index * PITCH;
const MAZE_FRONT = gridZ({ index: CELLS }) + HEDGE / 2;
const WALL_Z = MAZE_FRONT + YARD + YARD_WALL / 2;
const WALL_FACE = WALL_Z - YARD_WALL / 2;
const WALL_HEIGHT = 2.4;

/** The posts at the junctions: square, as tall as a chest, each a little way into the passage it stands at the mouth of. */
const POST = 0.12, POST_HEIGHT = 1.5, POST_GAP = 0.04;
/**
 * The blaze painted on a post's face: white, 5 cm wide and a forearm tall, at the eye's height a little under it; drawn
 * as a sliver BLAZE_DEPTH thick sunk in the post, its face on the post's face. The post is drawn with its edges rounded
 * 3 cm (shapes.ts), so its face is flat only 6 cm across: a blaze any wider pokes out at the rounding and shows side-on.
 */
const BLAZE: [number, number] = [0.05, 0.3], BLAZE_FOOT = 1.05, BLAZE_DEPTH = 0.002;

/** The gate: its middle along the yard's wall, the doorway it covers, its leaf, and how far it swings open on its spring. */
const GATE_X = 3.4, DOORWAY = { width: 1.0, height: 2.0 };
const LEAF = { width: 1.1, height: 2.03, thick: 0.04, foot: 0.02 };
const HINGE_X = GATE_X - LEAF.width / 2, LATCH_EDGE = GATE_X + LEAF.width / 2;
const LEAF_Z = WALL_FACE - 0.005 - LEAF.thick / 2;
const OPEN = 1.65;
/** The gate's spring: a coil round its hinge pintle, drawing it open with this much (N·m). */
const GATE_SPRING = 25;
/**
 * The lock: an iron box on the wall's face right of the gate, on a slide up and down, held up by a coil spring under it;
 * a pin on its top rises through the hasp on the gate's latch edge. The key's weight in its slot takes it down its
 * travel, and the pin out of the hasp.
 */
const LOCK_SIZE: Vec3 = [0.3, 0.3, 0.14];
const LOCK_AT: Vec3 = [LATCH_EDGE + 0.02 + LOCK_SIZE[0] / 2, 0.6 + LOCK_SIZE[1] / 2, WALL_FACE - 0.005 - LOCK_SIZE[2] / 2];
const LOCK_TOP = LOCK_AT[1] + LOCK_SIZE[1] / 2;
const TRAVEL = 0.05;
const LOCK_MASS = 1, KEY_MASS = 1.5;
/** The lock's spring: it holds the box up against its top stop with `spare` newtons to spare (the key weighs 14.7). */
const LOCK_SPRING = { stiffness: 60, spare: 4, foot: 0.25 };
const HASP = { foot: LOCK_TOP + 0.03, thick: 0.015, out: 0.07, from: LATCH_EDGE - 0.1, to: LATCH_EDGE + 0.15, hole: 0.04 };
const PIN = { x: LATCH_EDGE + 0.08, z: LEAF_Z - LEAF.thick / 2 - 0.035, size: 0.024, proud: 0.015 };
/** Where the key's bow stands with the key in the lock: its slot on the box's top, right of the hasp's sweep. */
const SLOT_X = LOCK_AT[0] + 0.08;
const KEY_IN_LOCK: Vec3 = [SLOT_X, LOCK_TOP + 0.05, LOCK_AT[2]];

const HEDGE_COLOUR = '#4d7a3c', HEDGE_TOP = '#5e8d48', POST_COLOUR = '#a8824f', POST_CAP = '#7d5d38', BLAZE_COLOUR = '#f6f3ea';
const IRON = '#4a4d52', IRON_DARK = '#33363a', KEY_BOW_HOLE = '#1f2124', SLOT = '#121314', GATE_WOOD = '#8a6440', LEDGE = '#6a4b2e';
const BOARD = '#9c7446', COIL = '#8c8f94';

type Cell = [number, number];
const WAYS: Cell[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const cellKey = ({ cell: [column, row] }: { cell: Cell }) => `${column},${row}`;
/** The middle of a cell, in the room. */
const cellMiddle = ({ cell: [column, row] }: { cell: Cell }): [number, number] => [gridX({ index: column }) + PITCH / 2, gridZ({ index: row }) + PITCH / 2];

/**
 * The maze, drawn as seen from above, the back (-z) at the top: '+' a corner, '-' and '|' hedges, the mouth the gap in
 * the bottom line, and A, B and C the three nooks a key hangs in (v0, v1 and v2).
 */
const MAP = [
  '+-+-+-+-+-+-+-+-+-+',
  '|A        | |   |B|',
  '+-+-+-+ + + + +-+ +',
  '|       |   |     |',
  '+ +-+ +-+-+-+-+ + +',
  '| |   |         | |',
  '+-+ + + +-+ +-+-+ +',
  '|   |     |     | |',
  '+-+ +-+ + +-+-+ + +',
  '|C| |   |     | | |',
  '+ +-+ +-+-+ + +-+ +',
  '|   | |   | | |   |',
  '+ + + + +-+ + +-+-+',
  '| |     |   | |   |',
  '+ + +-+-+ +-+ + + +',
  '| |     | |   | | |',
  '+ +-+-+ +-+ + +-+ +',
  '|   |   |   |     |',
  '+-+-+-+-+ +-+-+-+-+',
];
const MOUTH: Cell = [MAP[2 * CELLS].indexOf(' ', 1) >> 1, CELLS - 1];

/** Whether a hedge stands between `cell` and its neighbour the `way`; the mouth's is open to the yard. */
function walled({ cell, way }: { cell: Cell; way: Cell }): boolean {
  return MAP[2 * cell[1] + 1 + way[1]][2 * cell[0] + 1 + way[0]] !== ' ';
}
function exitsOf({ cell }: { cell: Cell }): number[] {
  return WAYS.flatMap((way, index) => (walled({ cell, way }) ? [] : [index]));
}
const neighbour = ({ cell, way }: { cell: Cell; way: number }): Cell => [cell[0] + WAYS[way][0], cell[1] + WAYS[way][1]];

/** The cell the map marks with a nook's letter. */
function nookOf({ letter }: { letter: string }): Cell {
  for (let row = 0; row < CELLS; row++) for (let column = 0; column < CELLS; column++) if (MAP[2 * row + 1][2 * column + 1] === letter) return [column, row];
  throw new Error(`hedge-walk: no nook ${letter} on the map`);
}

/** The way through the maze from its mouth to a cell, cell by cell: the only way, the maze being a tree. */
function wayTo({ target }: { target: Cell }): Cell[] {
  const cameFrom = new Map<string, Cell | null>([[cellKey({ cell: MOUTH }), null]]);
  const queue: Cell[] = [MOUTH];
  while (queue.length) {
    const cell = queue.shift()!;
    for (const way of exitsOf({ cell })) {
      const next = neighbour({ cell, way });
      if (next[1] >= CELLS || cameFrom.has(cellKey({ cell: next }))) continue;
      cameFrom.set(cellKey({ cell: next }), cell);
      queue.push(next);
    }
  }
  const cells: Cell[] = [];
  for (let cell: Cell | null | undefined = target; cell; cell = cameFrom.get(cellKey({ cell }))) cells.unshift(cell);
  if (cellKey({ cell: cells[0] }) !== cellKey({ cell: MOUTH })) throw new Error(`hedge-walk: no way to ${cellKey({ cell: target })}`);
  return cells;
}

/** The cells of a way where it turns, and its last: the points a walk along it goes straight between. */
function turningCells({ cells }: { cells: Cell[] }): Cell[] {
  return cells.filter((cell, index) => {
    if (index === 0) return false;
    if (index === cells.length - 1) return true;
    const before = cells[index - 1], after = cells[index + 1];
    return after[0] - cell[0] !== cell[0] - before[0] || after[1] - cell[1] !== cell[1] - before[1];
  });
}

/** The junctions: every cell of the maze with three ways out or more (the mouth's way to the yard counted). */
function junctions(): Cell[] {
  const found: Cell[] = [];
  for (let row = 0; row < CELLS; row++) for (let column = 0; column < CELLS; column++) {
    if (exitsOf({ cell: [column, row] }).length >= 3) found.push([column, row]);
  }
  return found;
}

/**
 * The post at the mouth of the passage out of junction `cell` the `way`: a little way into the passage, against its
 * hedge on the right as seen from the junction (or the left, where the right is open), its face toward the junction.
 * Where the passage's cell is open on both sides (a junction too), it stands on the right all the same, by the end of
 * the hedge at that corner of the mouth. Where it stands and which face is its front, in the room.
 */
function postAt({ cell, way }: { cell: Cell; way: number }): { at: [number, number]; front: [number, number] } {
  const into = neighbour({ cell, way });
  const [x, z] = cellMiddle({ cell: into });
  const ahead = WAYS[way], right = WAYS[(way + 1) % 4], left = WAYS[(way + 3) % 4];
  const side = walled({ cell: into, way: right }) || !walled({ cell: into, way: left }) ? right : left;
  const back = PITCH / 2 - HEDGE / 2 - POST_GAP - POST / 2, across = PASSAGE / 2 - POST / 2;
  return { at: [x - ahead[0] * back + side[0] * across, z - ahead[1] * back + side[1] * across], front: [-ahead[0], -ahead[1]] };
}

/**
 * A variant: its nook, its key's name, and its tight route's corners past the trunk (TRUNK_CORNERS) and where it turns
 * back, the first spot the key can be taken from (see routeOf).
 */
interface Variant { nook: string; key: string; corners: [number, number][]; takeFrom: [number, number] }
const VARIANTS: Variant[] = [
  {
    nook: 'A', key: 'key, back left', takeFrom: [-1.53, -7.24],
    corners: [[-0.41, -3.46], [-2.29, -3.97], [-2.44, -4.13], [-2.57, -5.32], [-2.57, -6.17], [-2.41, -6.33], [-1.76, -6.68], [-1.6, -6.83]],
  },
  {
    nook: 'B', key: 'key, back right', takeFrom: [3.99, -4.82],
    corners: [[-1.09, -4.13], [-1.09, -4.66], [-0.94, -4.81], [2.1, -4.94], [2.45, -4.94]],
  },
  {
    nook: 'C', key: 'key, left', takeFrom: [-4.03, 0.5],
    corners: [[-0.41, -3.46], [-0.94, -3.46], [-2.44, -1.96], [-2.95, -0.08], [-3.11, 0.08]],
  },
];

/**
 * The tight route (routeOf, below): the corners from the maze's mouth in that the three ways share, as far as the third
 * junction's passage; and the first spot on the way out the key can be put in the lock from, at the mouth's inner edge.
 */
const TRUNK_CORNERS: [number, number][] = [[0.25, 3.44], [2.45, 1.27], [2.45, -1.96], [2.29, -2.12], [0.41, -2.62]];
const PUT_FROM: [number, number] = [0.15, 3.56];
/**
 * The shortest walk that solves the room: from the start into the mouth and round the inside of every corner on the
 * way, the robot's radius off every hedge, post and board, to where the key first comes in reach and sight, back the
 * same way, and to where the key can first be put in the lock (the harness scores walking by it: SPL).
 */
function routeOf({ corners, takeFrom }: Variant): [number, number][] {
  const inward = [...TRUNK_CORNERS, ...corners];
  return [...inward, takeFrom, ...[...inward].reverse(), PUT_FROM];
}

/** In front of the mouth in the yard, and where the robot stands to put the key in the lock. */
const BEFORE_MOUTH: [number, number] = [cellMiddle({ cell: MOUTH })[0], MAZE_FRONT + 0.6];
const AT_LOCK: [number, number] = [SLOT_X + 0.35, WALL_FACE - 0.75];

/** In from the yard by the turning cells to the nook, the key taken, out the same way reversed, and to the lock. */
function solutionOf(v: Variant): SolutionStep[] {
  const cells = wayTo({ target: nookOf({ letter: v.nook }) });
  const yard: Cell = [MOUTH[0], CELLS];
  const inward = turningCells({ cells: [yard, ...cells] });
  const outward = turningCells({ cells: [...cells].reverse() });
  const walkTo = ({ cell }: { cell: Cell }): SolutionStep => ({ walk: cellMiddle({ cell }) });
  return [
    { walk: BEFORE_MOUTH },
    ...inward.map((cell) => walkTo({ cell })),
    { take: v.key },
    ...outward.map((cell) => walkTo({ cell })),
    { walk: BEFORE_MOUTH },
    { walk: AT_LOCK },
    { put: v.key, at: KEY_IN_LOCK },
  ];
}

export default defineRoom<Variant>({
  id: 'hedge-walk',
  number: 288,
  title: 'Hedge walk',
  group: 'Finding the way',
  abilities: ['spatial-cognition', 'memory'],
  goal: 'Bring the key out of the maze and unlock the gate with it.',
  notes: 'Your robot is solid here, and the hedges are taller than it. The key goes on its hook, in the lock, or down on the ground. Its weight in the lock takes the lock down, and the pin with it out of the gate\'s hasp; a spring round the hinge swings the gate open.',
  palette: 'orchard',
  size: SIZE,
  spawn: { at: [-2.5, WALL_FACE - 0.55], look: [0.2, 1.2, WALL_FACE - 1.85] },
  body: true,
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  route: routeOf,
  solution: solutionOf,
  build(r, v) {
    // The hedges: each straight run of '-' one box through the corners it passes, each run of '|' a box between the
    // runs across that meet its ends (or through a corner nothing meets), with a lighter top drawn over each.
    const hedgeParts: PartDef[] = [];
    const hedgeBox = ({ x0, x1, z0, z1 }: { x0: number; x1: number; z0: number; z1: number }) => {
      const middle: [number, number] = [(x0 + x1) / 2, (z0 + z1) / 2];
      hedgeParts.push(part.box([x1 - x0, HEDGE_HEIGHT, z1 - z0], { at: [middle[0], HEDGE_HEIGHT / 2, middle[1]] }));
      hedgeParts.push(part.box([x1 - x0 + 0.004, 0.006, z1 - z0 + 0.004], { at: [middle[0], HEDGE_HEIGHT + 0.003, middle[1]], color: HEDGE_TOP, visualOnly: true, unlined: true }));
    };
    const across = ({ column, line }: { column: number; line: number }) => MAP[2 * line][2 * column + 1] === '-';
    const along = ({ line, row }: { line: number; row: number }) => MAP[2 * row + 1][2 * line] === '|';
    const roomHalf = SIZE[0] / 2;
    for (let line = 0; line <= CELLS; line++) {
      for (let column = 0; column < CELLS; column++) {
        if (!across({ column, line }) || (column > 0 && across({ column: column - 1, line }))) continue;
        let last = column;
        while (last + 1 < CELLS && across({ column: last + 1, line })) last++;
        hedgeBox({
          x0: Math.max(-roomHalf, gridX({ index: column }) - HEDGE / 2), x1: Math.min(roomHalf, gridX({ index: last + 1 }) + HEDGE / 2),
          z0: gridZ({ index: line }) - HEDGE / 2, z1: gridZ({ index: line }) + HEDGE / 2,
        });
      }
    }
    // Whether a run across meets the line `line` at the corner on line `corner`.
    const met = ({ line, corner }: { line: number; corner: number }) =>
      (line > 0 && across({ column: line - 1, line: corner })) || (line < CELLS && across({ column: line, line: corner }));
    for (let line = 0; line <= CELLS; line++) {
      for (let row = 0; row < CELLS; row++) {
        if (!along({ line, row }) || (row > 0 && along({ line, row: row - 1 }))) continue;
        let last = row;
        while (last + 1 < CELLS && along({ line, row: last + 1 })) last++;
        hedgeBox({
          x0: Math.max(-roomHalf, gridX({ index: line }) - HEDGE / 2), x1: Math.min(roomHalf, gridX({ index: line }) + HEDGE / 2),
          z0: gridZ({ index: row }) + (met({ line, corner: row }) ? HEDGE / 2 : -HEDGE / 2),
          z1: gridZ({ index: last + 1 }) + (met({ line, corner: last + 1 }) ? -HEDGE / 2 : HEDGE / 2),
        });
      }
    }
    r.body({ name: 'hedges', at: [0, 0, 0], fixed: true, role: 'fixed', color: HEDGE_COLOUR, parts: hedgeParts });

    // The posts: one at the mouth of every passage out of every junction, alike from behind; and at the mouth of the
    // maze one in the yard. The variant's marked way is blazed: the mouth's post on its face to the yard, and at each
    // junction on the way in, the post of the passage the way goes on by, on its face to the junction.
    const nook = nookOf({ letter: v.nook });
    const way = wayTo({ target: nook });
    const blazed = new Set<string>();
    way.forEach((cell, index) => {
      if (index < way.length - 1 && exitsOf({ cell }).length >= 3) {
        const next = way[index + 1];
        blazed.add(`${cellKey({ cell })}>${WAYS.findIndex((step) => cell[0] + step[0] === next[0] && cell[1] + step[1] === next[1])}`);
      }
    });
    const postParts: PartDef[] = [];
    const postsStanding: [number, number][] = [];
    const post = ({ at, front, blaze }: { at: [number, number]; front: [number, number]; blaze: boolean }) => {
      if (postsStanding.some(([x, z]) => trig.hypot(x - at[0], z - at[1]) < 2 * POST)) throw new Error(`hedge-walk: two posts at ${at.join(', ')}`);
      postsStanding.push(at);
      postParts.push(part.box([POST, POST_HEIGHT, POST], { at: [at[0], POST_HEIGHT / 2, at[1]] }));
      postParts.push(part.box([POST + 0.03, 0.03, POST + 0.03], { at: [at[0], POST_HEIGHT + 0.015, at[1]], color: POST_CAP, visualOnly: true }));
      if (!blaze) return;
      // Paint: a sliver inside the post whose face lies on the post's face (drawn over it, as flush faces are), so that
      // nothing of it stands proud to show side-on. How far its middle stands out from the post's:
      const blazeOut = POST / 2 - BLAZE_DEPTH / 2;
      const size: Vec3 = front[0] !== 0 ? [BLAZE_DEPTH, BLAZE[1], BLAZE[0]] : [BLAZE[0], BLAZE[1], BLAZE_DEPTH];
      postParts.push(part.box(size, { at: [at[0] + front[0] * blazeOut, BLAZE_FOOT + BLAZE[1] / 2, at[1] + front[1] * blazeOut], color: BLAZE_COLOUR, visualOnly: true, unlined: true }));
    };
    let blazes = 0;
    for (const cell of junctions()) {
      for (const exit of exitsOf({ cell })) {
        if (cellKey({ cell }) === cellKey({ cell: MOUTH }) && exit === 2) continue;
        const blaze = blazed.has(`${cellKey({ cell })}>${exit}`);
        if (blaze) blazes++;
        post({ ...postAt({ cell, way: exit }), blaze });
      }
    }
    post({ at: [cellMiddle({ cell: MOUTH })[0] - PASSAGE / 2 - 0.2, MAZE_FRONT + POST / 2 + 0.02], front: [0, 1], blaze: true });
    if (blazes !== 6) throw new Error(`hedge-walk: ${blazes} blazes on the way to nook ${v.nook}, not 6`);
    r.body({ name: 'posts', at: [0, 0, 0], fixed: true, role: 'fixed', color: POST_COLOUR, parts: postParts });

    // The key on its hook in the nook: a board on the hedge that closes it, an iron hook, and the key hanging flat
    // against the board, its bow on the hook.
    const [nookX, nookZ] = cellMiddle({ cell: nook });
    const open = exitsOf({ cell: nook });
    if (open.length !== 1) throw new Error(`hedge-walk: nook ${v.nook} is no dead end`);
    const toward = WAYS[open[0]];
    const keyYaw = toward[0] === 0 ? (toward[1] > 0 ? 0 : 180) : (toward[0] > 0 ? 90 : -90);
    const boardAt: Vec3 = [nookX - toward[0] * (PASSAGE / 2 - 0.015), 1.25, nookZ - toward[1] * (PASSAGE / 2 - 0.015)];
    const keyOnHook: Vec3 = [nookX - toward[0] * (PASSAGE / 2 - 0.05), 1.42, nookZ - toward[1] * (PASSAGE / 2 - 0.05)];
    const hook = r.body({
      name: 'hook', at: boardAt, rot: [0, keyYaw, 0], fixed: true, role: 'fixed', color: BOARD,
      parts: [
        part.box([0.22, 0.45, 0.03]),
        part.box([0.016, 0.016, 0.05], { at: [0, 0.2, 0.035], color: IRON_DARK }),
        part.box([0.016, 0.03, 0.016], { at: [0, 0.215, 0.06], color: IRON_DARK }),
      ],
    });
    const key = r.body({
      name: v.key, at: keyOnHook, rot: [0, keyYaw, 0], mass: KEY_MASS, color: IRON, carry: true, seatsOnly: true, friction: 0.6,
      parts: [
        part.cylinder(0.042, 0.014, { rot: [90, 0, 0] }),
        part.cylinder(0.022, 0.016, { rot: [90, 0, 0], color: KEY_BOW_HOLE, visualOnly: true }),
        part.cylinder(0.009, 0.2, { at: [0, -0.14, 0] }),
        part.box([0.045, 0.055, 0.012], { at: [0.03, -0.21, 0] }),
      ],
    });
    r.seat({ name: 'on the hook', body: hook, at: keyOnHook, rot: [0, keyYaw, 0], accepts: [key], attach: 'weld', orient: 'any', holding: key });

    // The yard's wall, a garden wall across the room with a doorway for the gate, and the lane behind it.
    r.wall({ name: 'yard wall', from: [-SIZE[0] / 2, WALL_Z], to: [SIZE[0] / 2, WALL_Z], height: WALL_HEIGHT, thickness: YARD_WALL,
      doorways: [{ at: GATE_X + SIZE[0] / 2, width: DOORWAY.width, height: DOORWAY.height }] });

    // The gate: a planked leaf on the wall's yard face over the doorway, hung on its left edge, a coil spring round the
    // pintle drawing it open into the yard, and a hasp out past its latch edge over the lock, the pin up through it.
    const leafAt: Vec3 = [GATE_X, LEAF.foot + LEAF.height / 2, LEAF_Z];
    const inLeaf = ({ x, y, z }: { x: number; y: number; z: number }): Vec3 => [x - leafAt[0], y - leafAt[1], z - leafAt[2]];
    const front = -LEAF.thick / 2;
    const haspY = HASP.foot + HASP.thick / 2;
    const holeX: [number, number] = [PIN.x - HASP.hole / 2, PIN.x + HASP.hole / 2], holeZ: [number, number] = [PIN.z - HASP.hole / 2, PIN.z + HASP.hole / 2];
    const haspNear = LEAF_Z - LEAF.thick / 2, haspFar = haspNear - HASP.out;
    const plate = ({ x0, x1, z0, z1 }: { x0: number; x1: number; z0: number; z1: number }) =>
      part.box([x1 - x0, HASP.thick, z1 - z0], { at: inLeaf({ x: (x0 + x1) / 2, y: haspY, z: (z0 + z1) / 2 }), color: IRON_DARK });
    const leaf = r.body({
      name: 'gate', at: leafAt, mass: 10, color: GATE_WOOD, friction: 0,
      parts: [
        ...[0, 1, 2, 3, 4].map((index) => part.box([LEAF.width / 5 - 0.006, LEAF.height, LEAF.thick - 0.01], {
          at: [-LEAF.width / 2 + (index + 0.5) * LEAF.width / 5, 0, 0.005],
        })),
        ...[-1, 1].map((side) => part.box([LEAF.width - 0.04, 0.14, 0.025], { at: [0, side * (LEAF.height / 2 - 0.3), front - 0.0125], color: LEDGE })),
        // The hasp: a plate out from the latch stile, its hole round the pin.
        plate({ x0: HASP.from, x1: holeX[0], z0: haspFar, z1: haspNear }),
        plate({ x0: holeX[1], x1: HASP.to, z0: haspFar, z1: haspNear }),
        plate({ x0: holeX[0], x1: holeX[1], z0: haspFar, z1: holeZ[0] }),
        plate({ x0: holeX[0], x1: holeX[1], z0: holeZ[1], z1: haspNear }),
        // Hinge straps.
        ...[-1, 1].map((side) => part.box([0.4, 0.05, 0.006], { at: [-LEAF.width / 2 + 0.2, side * (LEAF.height / 2 - 0.3), front - 0.028], color: IRON_DARK, visualOnly: true })),
      ],
    });
    const gateHinge = r.hinge(r.room, leaf, {
      at: [HINGE_X, 1.0, LEAF_Z], axis: [0, 1, 0], limits: [0, OPEN], notches: { at: [OPEN], hold: GATE_SPRING },
      stiffness: 60, damping: 30, handle: false,
    });
    // The pintle and its coil, drawn: an iron rod down the leaf's hinge edge, a coil round it at mid-height.
    r.body({
      name: 'pintle', at: [HINGE_X - 0.03, 1.0, LEAF_Z], fixed: true, role: 'fixed', color: IRON_DARK,
      parts: [
        part.cylinder(0.012, 2.0, { visualOnly: true }),
        ...Array.from({ length: 9 }, (_, turn) => part.cylinder(0.03, 0.008, { at: [0, -0.05 + turn * 0.014, 0], color: COIL, visualOnly: true })),
      ],
    });

    // The lock: the box, a slot in its top for the key, and the pin up from its top through the hasp.
    const lockParts: PartDef[] = [
      part.box(LOCK_SIZE),
      part.box([0.07, 0.004, 0.022], { at: [SLOT_X - LOCK_AT[0], LOCK_SIZE[1] / 2 + 0.002, 0], color: SLOT, visualOnly: true, unlined: true }),
      part.box([PIN.size, PIN.proud + (HASP.foot + HASP.thick) - LOCK_TOP, PIN.size], {
        at: [PIN.x - LOCK_AT[0], LOCK_SIZE[1] / 2 + (PIN.proud + HASP.foot + HASP.thick - LOCK_TOP) / 2, PIN.z - LOCK_AT[2]],
      }),
    ];
    const lockBody = r.body({ name: 'lock', at: LOCK_AT, mass: LOCK_MASS, color: IRON, friction: 0, parts: lockParts });
    r.slide(r.room, lockBody, { at: LOCK_AT, axis: [0, 1, 0], limits: [-TRAVEL, 0], friction: 2 });
    const springTop = LOCK_AT[1] - LOCK_SIZE[1] / 2;
    const held = LOCK_MASS * 9.81 + LOCK_SPRING.spare;
    r.spring(null, lockBody, {
      anchorA: [LOCK_AT[0], LOCK_SPRING.foot, LOCK_AT[2]], anchorB: [LOCK_AT[0], springTop, LOCK_AT[2]],
      stiffness: LOCK_SPRING.stiffness, rest: springTop - LOCK_SPRING.foot + held / LOCK_SPRING.stiffness,
    });
    // The spring's foot: an iron bracket on the wall.
    r.body({ name: 'bracket', at: [LOCK_AT[0], LOCK_SPRING.foot - 0.01, LOCK_AT[2]], fixed: true, role: 'fixed', color: IRON_DARK, parts: [part.box([0.12, 0.02, LOCK_SIZE[2]])] });
    const lock = r.seat({ name: 'in the lock', body: lockBody, at: KEY_IN_LOCK, rot: [0, 180, 0], accepts: [key], attach: 'weld', orient: 'any' });

    const opened: Check = (sim) => sim.jointPosition(gateHinge.id) > 1.1;
    r.goal(lock.holds(key), opened);
  },
});
