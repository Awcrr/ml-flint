//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Peep box: a showman's peep box, a closed cabinet 1.2 m square and 40 cm high inside, standing on legs so that a slit
// through the middle of each of its four sides is at the eye. Inside, nine sockets on a 3 by 3 grid, and in six of them
// a square post 10 cm across and 32 cm tall, square-edged, each its own colour (red, blue, green, yellow, white,
// black); three are empty. The cabinet's front, the side toward where the player starts, is painted purple; its other
// three sides are plain oak. To its right stands a bench, and on it a board with nine sockets on the same 3 by 3 grid,
// turned a quarter from the cabinet: its one purple edge faces the room's right wall. Six pegs in the posts' colours
// wait in a rack at the bench's near end. The goal: each peg in the board's socket that matches where the post of its
// colour stands in the box. Nothing is clicked: the room is six takes and six puts, and walking round the cabinet to
// look.
//
// The crux: putting four partial views together, each turned by the side it is seen from. The posts stand
// so close that they touch, so through a slit the nearest post in each line hides the posts behind it: each slit shows
// three of the six, the nearest in each of the three lines it looks along, a post set back behind an empty socket
// narrower than one at the front and the near post beside it showing its side. Each view is turned by where it is
// taken: through the front slit the cabinet's left is on the left, through the back slit on the right (the front's
// view mirrored), through the right side's slit the cabinet's front is on the left, through the left side's its back.
// The plan, put together in the cabinet's own frame (its front the purple side), is carried to the board turned as the
// board is: the board's purple edge stands for the cabinet's front. The box: what one slit shows is how the posts
// stand. The trap: copying one view, or each view as it is seen without turning it, onto the board, or laying a right
// plan on the board as the board lies before the player (its near edge for the cabinet's front) rather than by its
// purple edge, which turns the answer a quarter. The distractors: the front slit alone shows three
// posts and leaves the other three anywhere behind them; the back slit's view copied as seen is the layout mirrored;
// the board's frame, a quarter from the cabinet's, carries a right layout to a wrong one.
//
// Variants: three layouts of the six posts, of two shapes: in v0 and v2 the middle socket and the two corners of one
// side are empty (the left side in v0, the front in v2), in v1 a diagonal. They are three of the only six shapes, of
// the 84 six posts can stand in, through every slit of which the room as drawn shows the nearest post in each line and
// nothing of any other (How the posts hide each other, below). A cell is (column, row): column -1 the cabinet's left
// (-x) to 1 its right, row -1 its back (-z) to 1 its front. Each slit's view, left to right as seen through it, a post
// standing back behind an empty socket marked (b):
//   v0  white (0,-1), green (1,-1), red (-1,0), black (1,0), yellow (0,1), blue (1,1).
//       front: red (b), yellow, blue. right: blue, black, green. back: green, white, red (b). left: white (b), red,
//       yellow (b).
//   v1  red (0,-1), blue (1,-1), yellow (-1,0), white (1,0), black (-1,1), green (0,1).
//       front: black, green, white (b). right: green (b), white, blue. back: blue, red, yellow (b). left: red (b),
//       yellow, black.
//   v2  black (-1,-1), yellow (0,-1), white (1,-1), green (-1,0), red (1,0), blue (0,1).
//       front: green (b), blue, red (b). right: blue (b), red, white. back: white, yellow, black. left: black, green,
//       blue (b).
// Every slit hides three posts in every variant. No colour's socket is the same in two variants, so one variant's
// answer leaves all six pegs wrong in another, and a near miss of it (two pegs swapped, a peg a socket off) leaves at
// least four. The goal, the cabinet, the board and its turn, the rack and the pegs are the same in all three; a player
// tells them apart by looking through the slits.
//
// How far the slits tell. The layouts a set of slits leaves open, for a player who reads which row each post it shows
// stands in (from its width) and knows that six posts of six colours stand in nine sockets (counted over every layout,
// two looking alike through a slit when it shows the same posts in the same sockets):
//   v0  one slit 24 to 120; front and back 2, right and left 1; the front or the back with either side 3 or 6; any
//       three slits 1, but back, left and front 2.
//   v1  one slit 60; front and back 1, right and left 1; the front with the right, or the back with the left, 12; the
//       front with the left, or the back with the right, 2; any three 1.
//   v2  one slit 24 to 120; front and back 1, right and left 2; a slit and its neighbour 3 or 6; any three 1, but
//       front, right and left 2.
// So in each variant an opposite pair of slits shows all six posts (left and right in v0, front and back in v2, both
// pairs in v1), which a player cannot know before looking, and its two views are each other's mirror image, so it still
// takes turning one of them. That comes of six posts in nine sockets, not of these layouts: of the 84 shapes six posts
// can stand in, every one is settled by some pair of slits, 22 by one pair only, 50 by two and 12 by four. In v0 and v2
// one post is seen through one slit only (v0's black from the right, v2's yellow from the back), and its row is read
// against the posts beside it; in v1 every post is seen through two slits.
//
// Choices:
// 1. The slits are 30 cm wide. The eye keeps 28 cm from the cabinet (RADIUS in src/play/player.ts), and
//    from there a slit 40 cm wide lets it look in up to 40 degrees from square, far enough to see past the edges of
//    near posts: from where a player can stand, slivers up to 0.64 degrees across (9 pixels of 1280) of
//    posts the near ones hide, in every variant. 34 cm let through 0.2 degrees, 30 cm nothing at all.
// 2. The posts touch, each 0.4 mm into its neighbours (OVERLAP says why): the grid's pitch is 10 cm. With 2 mm between
//    them a slit shows slivers of hidden posts 0.16 degrees across, with 4 mm 0.32, with 1 cm 0.84.
// 3. The posts are 32 cm tall, so that no line of sight through a slit passes over any post in the grid:
//    the steepest, through the slit's top edge from 28 cm out, is 1.737 m up at the grid's back, under their tops at
//    1.74. The eye, 1.6 m up, is below the tops, so no post is seen from above either.
// 4. The board's sockets are 14 cm apart, not 10: the same 3 by 3 grid, larger, so that a peg goes easily into the
//    socket meant (each socket's seat catches within 7 cm, so no two overlap).
// 5. The board is turned a quarter anticlockwise seen from above, its purple edge to the room's right wall, in every
//    variant; only the layouts vary.
// 6. The pegs are round, 5.2 cm across with a knob on top, not models of the square posts: a round peg goes into its
//    socket at any turn, and nothing about the answer is a turn.
//
// How it is built:
// - The cabinet is one fixed body: the floor, four walls each of two layers (2 cm of oak outside, painted on the front,
//   and a grey lining 1 cm thick inside, drawn only), each layer cut by its slit into four boxes (wallLayer: under the
//   slit, over it, and a cheek either side), the lid, four legs and a stretcher between each two. The front and back
//   walls run across the side walls' ends. The slit runs from 1.56 to 1.64 m, its middle at the eye's 1.6 (EYE in
//   src/play/player.ts, which no room imports). The player walks round the footprint of every solid part from ankle to
//   eye height (Player.refreshBoxes), here the walls under the slits, the cheeks and the legs, so the eye keeps 28 cm
//   out from the outer faces, and sees through a slit from there or further.
// - Each post is a fixed body of its own, standing on the cabinet's floor at its cell, named by its colour: one hull
//   through the eight corners of its box (postPart), which the view draws with square edges, 10.04 cm across so that
//   it runs 0.4 mm into each neighbour (OVERLAP). A box part the view would draw with its edges rounded (geometryOf
//   rounds every box a quarter of its least side, at most 3 cm, unless that side is under 1 cm), 2.5 cm on a post, and
//   two posts touching only at a corner would leave a channel between them.
// - The board is a fixed body turned BOARD_TURN about the upright, a socket drawn dark on it for each cell; each socket
//   is a plain seat (attach 'rest', taking any peg upright, any way round), set by boardSocket from the cell in the
//   board's own frame, its purple edge its front (+z), so the cabinet's cell (column, row) is the board's. The rack
//   has a seat for each peg, holding it at the start, that takes any peg however it is carried and stands it upright
//   (`orient: 'any'`). The pegs are seat-only: they go down
//   only in a socket or on the room's floor, never loose on the bench or the cabinet.
// - The goal is the six board seats the layout names, each holding the peg of its colour, for a second.
// - slitView works out what a slit shows from the layout: the nearest post in each line, left to right as seen.
//   checkViews holds the room as drawn to it. drawnOutline draws a part in plan as the view does (geometryOf's
//   rounding, each rounded corner through RoundedBoxGeometry's seven points, and outlineOf's ink line, a back-faced
//   copy grown 4 mm on every side); drawnViews takes points 0.5 mm apart round each post's outline and round its ink
//   line, and works out exactly the directions from each out through each slit (its cheeks in both layers, ink lines
//   and all) past everything drawn in the way: a solid part, or an ink line the line of sight leaves (a back-faced
//   shell is drawn where a line leaves it); a post's solid part hides only 0.05 mm in from its edges (SEAM), as two
//   posts that only touch leave a crack, and a point on a face where two posts touch is not hidden by the touching
//   alone. The room throws as it is built unless each slit shows, so, the posts slitView names, each from 5 cm of its
//   outline or more, and no point of any other post; unless every post is seen through some slit; and unless no line of
//   sight through a slit passes over or under a post, or where a post or a cheek is drawn rounded off, so that the plan
//   holds (the steepest, from 28 cm out under the slit's ink line, spans 1.472 to 1.728 m up at the far side of the
//   grid, where the posts' sides are square from 1.416 to 1.744 m with their ink lines). It runs once for each layout,
//   about 0.3 s.
// - In the level plane through the eye, at the room's measures each post a slit shows is seen across 6.6 to 8.6
//   degrees, and each it hides across none. The counts above come of that: two layouts look alike through a slit when
//   it shows the same posts in the same cells. That models the posts square and without ink lines; how they are drawn
//   is below.
// - Each slit shows what slitView says, a post set back about 70 pixels wide against 84 for one at the front; seen
//   askew a slit shows the same posts, their sides, and the slit opposite with the room beyond it.
// - The room has no body. Six pegs in nine sockets are 60,480 ways.
//
// How the posts hide each other, as drawn:
// - Box parts would not do: the view draws them rounded, 2.5 cm on a 10 cm post, so two posts touching only at a
//   corner would leave a channel about 2 cm wide (1.2 cm with their ink lines) through which the cells behind show:
//   hidden colours in 7 of the 12 slit views, the widest about 23 cm to one side of a slit's middle at 28 cm out. A
//   check that models the posts square misses that. These fail: over or under the posts,
//   corners, getting closer, far off, and the board's near edge (a turned answer; trying four turns is trying).
// - The posts are hulls, drawn square-edged; with their ink lines two posts touching at a corner overlap 8 mm each
//   way, and there are no channels. Where a hidden post's corner meets the line along which two shown posts meet, seen
//   through an empty socket the slit sees into, the three meet on one line, and a frame would show a column of the
//   hidden post a pixel wide and full height. Posts all of one size meet so however much they overlap, so of the 84
//   shapes only six show, as drawn, the nearest post in each line through every slit and nothing more (the rest show a
//   hidden post at such a corner, or along an empty row past the near posts): the middle socket and two corners of one
//   side empty, four ways round, and the two diagonals. v0's layout is one; v1 is a diagonal and v2 v0's shape a
//   quarter turned, each colour in a socket of its own in each variant. And where two posts only touch, a sample of a
//   frame now and then falls through the crack between their faces, drawn as separate meshes, onto the post behind: so
//   the posts overlap 0.4 mm.
// - checkViews models what is drawn (How it is built, above). Given the posts as box parts it reports their rounded
//   tops and the channels; given hulls that only touch, the corners above and cracks.
// - In frames at the agent's 1024 by 640, each post a slit shows covers 780 pixels or more from in front of it. The
//   room as drawn hides every hidden post, and the multisampling of the renderer (SwiftShader here) lets a face seen
//   edge on win one sample of four on the line where it meets the faces in front: a quarter-strength fringe one pixel
//   wide on an edge between two shown posts, wherever a post's face is seen edge on beside a crease, the same at any
//   edge in any room, and left (below). Drawn without antialiasing (src/play/stage.ts with antialias off) there is
//   none.
//
// Known, and left:
// - One opposite pair of slits, and at most one try more, solves every variant (14 actions against 12), one
//   of its views still turned: front and back settle v1 and v2 and leave two layouts in v0, left and right settle v0
//   and v1 and leave two in v2. That comes of six posts in nine sockets (How far the slits tell, above).
// - In v0 and v2 one post is seen through one slit only, which comes of their shape; in v1 every post is seen through
//   two.
// - The renderer's quarter-strength fringe (above): a hidden post's colour, a quarter strong, in
//   one pixel column on an edge between two shown posts, each seen only from within a few
//   millimetres of one place. Drawing without antialiasing removes it (src/play/stage.ts, the WebGLRenderer's
//   antialias), for every room, at the cost of ragged edges everywhere; it is not a room's to change.
// - Trying layouts on the board is working it out by trying, which the rules allow; each try is up to twelve actions,
//   and the board says nothing until all six pegs are right.
// - A player who has solved one variant knows how the board is turned, not the answer: every post moves.
//
// The antialiasing fringe is known and of no use: level, it is one pixel column on a seam between two shown posts, at
// most 40 of 255 off the frame with the hidden posts' colours swapped round (50 in the agent's JPEG at 0.85, which
// strips most of the hue); turned down 10 degrees from 28 cm out and 4.4 to 5.5 cm aside it is a dotted
// line of 2 to 9 pixels down the seam (turned 28 degrees and aside, up to 38 pixels, 79 strong). At its plainest (v1's
// back slit, 28 cm out, 4.7 cm left, turned down 10 degrees: 8 pixels of (100,88,138) on the blue and red seam with
// white behind, against (61,49,99)) it shows only in a 12 times crop beside its swapped copy, not at size; the seam's
// own antialiasing and ink dashes look the same; an agent cannot place its eye to the centimetre (0.6 m steps, never
// told where it stands); and read perfectly it names a hidden colour one or two cells behind either post at the seam,
// not its row. Known: one opposite pair plus a retry (front and back in v0, left and right in v2, leave two layouts, the
// second one post, v0's black or v2's yellow, moved into the middle socket; 14 actions against 12, one view still
// turned); the middle socket is empty in all six allowed shapes, so a player who notices needs no retry; knowing the six
// shapes, one slit leaves 6 to 12 layouts (from 24 to 120) and any two leave 1 or 2 (v0 front with right 3 to 1, v1
// front with right 12 to 2), and trying one slit's layouts at 4 to 12 actions a try never beats looking, which is free;
// v1's answer laid a quarter turn (the board's own trap) puts 4 of 6 pegs right in v2 and v2's turned back the same in
// v1, 5 with one swap, but the board says nothing until all six are right ("all six pegs wrong" above holds only for an
// answer laid unturned). Failed: over or under the posts (the
// eye fixed at 1.6 m; turned frames show only the seam's dots); corners and far off (no line through a slit reaches a
// post from further aside than 15 cm plus 0.625 times the distance); the 0.4 mm overlaps (no depth fighting shows a
// hidden post); hidden properties (the posts are not clicked, no peg tells, no shadows); one variant's answer or a near
// miss of it in another, laid unturned.

import { defineRoom, part, type SeatRef } from '../core/builder.ts';
import { add, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const SIZE: Vec3 = [6, 3, 6];
/** The player's eye, over the floor (EYE in src/play/player.ts): the slits are cut at its height. */
const EYE_HEIGHT = 1.6;

// --- The cabinet: a closed box on legs, its middle at (BOX_X, BOX_Z), 1.2 m square and 40 cm high inside. Its walls
// are 2 cm of oak lined with 1 cm more inside, and through the middle of each a slit SLIT_WIDE across and SLIT_HIGH
// tall, centred on the eye's height.
const BOX_X = -0.6, BOX_Z = -0.4;
const INSIDE = 1.2;
const WOOD = 0.02, LINING = 0.01;
const FLOOR_TOP = 1.42, CEILING = FLOOR_TOP + 0.4, BOTTOM = FLOOR_TOP - 0.03;
const LID = 0.04;
const SLIT_WIDE = 0.3, SLIT_HIGH = 0.08;
const SLIT_LOW = EYE_HEIGHT - SLIT_HIGH / 2, SLIT_TOP = EYE_HEIGHT + SLIT_HIGH / 2;
const LEG = 0.06, STRETCHER_HEIGHT = 0.28;

// --- The posts inside: square, POST across and POST_HIGH tall, standing in a 3 by 3 grid of sockets PITCH apart about
// the cabinet's middle, each OVERLAP into its neighbours. Each post is drawn as a mesh of its own, and two faces that
// only meet at an edge leave a crack along it that a sample of a frame can fall through, showing the post behind; the
// overlap closes it, and is under the half millimetre the view takes for one plane (FLUSH in src/view/layers.ts), so
// that neither post is lifted over the other.
const PITCH = 0.1, OVERLAP = 0.0004, POST = PITCH + OVERLAP, POST_HIGH = 0.32;

// --- The bench to the cabinet's right, the board on it (turned BOARD_TURN degrees about the upright from the
// cabinet's frame, its front edge painted as the cabinet's front is), and the rack the pegs wait in.
const BENCH_X = 1.75, BENCH_Z = -0.4, BENCH_TOP = 0.78;
const BOARD_Z = -0.75, BOARD_TURN = 90, BOARD_PITCH = 0.14, BOARD_THICK = 0.03, BOARD_SIZE = 0.48, BOARD_EDGE = 0.035;
const RACK_Z = 0.02, RACK_SPACING = 0.08, RACK_HIGH = 0.05;
const PEG_RADIUS = 0.026, PEG_HIGH = 0.09;

const OAK = '#a8774c', OAK_DARK = '#7d5636', LINING_GREY = '#9a97ae', FRONT_PAINT = '#6c44a8', BENCH_WOOD = '#8a6446';
const BOARD_WOOD = '#c39a6b', SOCKET_DARK = '#4b3a2e';

const COLOURS = ['red', 'blue', 'green', 'yellow', 'white', 'black'] as const;
type Colour = (typeof COLOURS)[number];
const PAINT: Record<Colour, string> = {
  red: '#d2382f', blue: '#2f5fd0', green: '#2f9a45', yellow: '#f0c22c', white: '#f4f1ea', black: '#26242a',
};

/** A cell of the grid: its column (-1 at the cabinet's left, -x, to 1 at its right) and row (-1 at its back, -z, to 1 at its front). */
type Cell = readonly [column: number, row: number];
/** A version of the room: the socket each colour's post stands in. */
interface Layout { cells: Record<Colour, Cell> }

const VARIANTS: readonly Layout[] = [
  { cells: { white: [0, -1], green: [1, -1], red: [-1, 0], black: [1, 0], yellow: [0, 1], blue: [1, 1] } },
  { cells: { red: [0, -1], blue: [1, -1], yellow: [-1, 0], white: [1, 0], black: [-1, 1], green: [0, 1] } },
  { cells: { black: [-1, -1], yellow: [0, -1], white: [1, -1], green: [-1, 0], red: [1, 0], blue: [0, 1] } },
];

type Side = 'front' | 'right' | 'back' | 'left';
const SIDES: readonly Side[] = ['front', 'right', 'back', 'left'];

/**
 * The cell a slit looks into: the `line`th of the three lines it looks along, counted from the left as seen through it,
 * and `depth` cells in from the side it is in. Through the front the cabinet's left is on the left; through the back on
 * the right; through the right side the cabinet's front is on the left, and through the left side its back.
 */
function cellSeen({ side, line, depth }: { side: Side; line: number; depth: number }): Cell {
  switch (side) {
    case 'front': return [line - 1, 1 - depth];
    case 'right': return [1 - depth, 1 - line];
    case 'back': return [1 - line, depth - 1];
    case 'left': return [depth - 1, line - 1];
  }
}

/** What a slit shows: in each line it looks along, left to right, the nearest post and how many cells in it stands. */
function slitView({ layout, side }: { layout: Layout; side: Side }): { colour: Colour; depth: number }[] {
  const colourAt = ({ cell }: { cell: Cell }): Colour | undefined =>
    COLOURS.find((colour) => layout.cells[colour][0] === cell[0] && layout.cells[colour][1] === cell[1]);
  return [0, 1, 2].flatMap((line) => {
    for (const depth of [0, 1, 2]) {
      const colour = colourAt({ cell: cellSeen({ side, line, depth }) });
      if (colour) return [{ colour, depth }];
    }
    return [];
  });
}

/**
 * A post: one part, in its own frame, a hull through the eight corners of its box, which the view draws square. Drawn
 * as a box part, its upright edges would be rounded 2.5 cm, and two posts touching only at a corner would leave a
 * channel between them that the posts behind show through.
 */
const postPart = (): PartDef => part.hull([-1, 1].flatMap((signX) => [-1, 1].flatMap((signY) => [-1, 1].map((signZ): Vec3 => [
  (signX * POST) / 2, (signY * POST_HIGH) / 2, (signZ * POST) / 2,
]))));

// --- How the view draws a part, for checkViews (no room imports src/view): geometryOf (src/view/shapes.ts) rounds a
// box part's edges by a quarter of its least side, at most 3 cm, unless that side is under 1 cm (SQUARE there), each
// rounded corner drawn through seven points (RoundedBoxGeometry, three segments), and draws a hull as it is; outlineOf
// (src/view/style.ts) inks every part of a body, unless it is unlined, with a back-faced copy of it grown
// CONTACT_OUTLINE, 4 mm, on every side about its middle.
const ROUNDING_SHARE = 0.25, ROUNDING_MOST = 0.03, SQUARE_UNDER = 0.01, INK = 0.004;
/** The directions from a rounded corner's centre to the points it is drawn through, in the quarter where x and z grow. */
const CORNER_TURNS: readonly (readonly [number, number])[] = [[3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3]]
  .map(([along, across]) => [along / trig.hypot(along, across), across / trig.hypot(along, across)] as const);
/** How far the eye keeps from any solid part (RADIUS in src/play/player.ts). */
const EYE_CLEARANCE = 0.28;
/** Narrower than this (radians, a two-thousandth of a pixel in the agent's frame), an opening is no opening. */
const GLIMPSE = 1e-6;
/** Closer than this (metres), a point is on an edge; a point checkViews takes on an outline it sets a tenth of this out. */
const TOUCHING = 1e-9;
/** How far apart (metres) checkViews takes the points of a post's outline it looks out from. */
const OUTLINE_STEP = 0.0005;
/**
 * How far in from its edges (metres) a post's solid part, drawn as a mesh of its own, is taken to hide what is behind
 * it where a line of sight passes another post's: two posts that only touch leave a crack between them.
 */
const SEAM = 0.00005;
/** The least of its outline (metres) a post a slit shows must be seen from. */
const SHOWN_ALONG = PITCH / 2;

/** A point in plan: x and z. */
type Spot = readonly [x: number, z: number];
/** A part as drawn, in plan: its outline (convex, corners in order round it), and the heights between which it is all of that. */
interface Outline { corners: Spot[]; low: number; high: number }

/**
 * A part as the view draws it, in plan in its body's frame: the solid part, or with `inked` the ink line round it. A
 * box is rounded as geometryOf rounds it; a hull must be a box's eight corners, as a post's is, and is drawn square.
 */
function drawnOutline({ drawn, inked }: { drawn: PartDef; inked: boolean }): Outline {
  if (drawn.rot.some((angle) => angle !== 0)) throw new Error('peep-box: checkViews draws only parts square to their body');
  const { shape } = drawn;
  let size: Vec3, middle: Vec3, rounding: number;
  if (shape.kind === 'box') {
    size = shape.size;
    middle = drawn.at;
    const least = Math.min(...size);
    rounding = least < SQUARE_UNDER ? 0 : Math.min(ROUNDING_MOST, least * ROUNDING_SHARE);
  } else if (shape.kind === 'hull') {
    const lows = [0, 1, 2].map((axis) => Math.min(...shape.points.map((point) => point[axis])));
    const highs = [0, 1, 2].map((axis) => Math.max(...shape.points.map((point) => point[axis])));
    const boxLike = shape.points.length === 8 && shape.points.every((point) => point.every((value, axis) => value === lows[axis] || value === highs[axis]));
    if (!boxLike) throw new Error('peep-box: checkViews draws only a hull that is a box');
    size = [0, 1, 2].map((axis) => highs[axis] - lows[axis]) as unknown as Vec3;
    middle = [0, 1, 2].map((axis) => drawn.at[axis] + (lows[axis] + highs[axis]) / 2) as unknown as Vec3;
    rounding = 0;
  } else throw new Error(`peep-box: checkViews cannot draw a ${shape.kind}`);
  const ink = inked && !drawn.unlined ? INK : 0;
  const [growX, growY, growZ] = size.map((side) => (side + 2 * ink) / side);
  const quarters = [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const;
  const corners = quarters.flatMap(([signX, signZ]) => {
    const turns = signX * signZ > 0 ? CORNER_TURNS : [...CORNER_TURNS].reverse();
    return turns.map(([turnX, turnZ]): Spot => [
      middle[0] + growX * signX * (size[0] / 2 - rounding + rounding * turnX),
      middle[2] + growZ * signZ * (size[2] / 2 - rounding + rounding * turnZ),
    ]);
  }).filter((corner, index, all) => {
    const next = all[(index + 1) % all.length];
    return trig.hypot(corner[0] - next[0], corner[1] - next[1]) > 1e-12;
  });
  const straight = (size[1] / 2 - rounding) * growY;
  return { corners, low: middle[1] - straight, high: middle[1] + straight };
}

const shifted = ({ outline, by }: { outline: Outline; by: Spot }): Outline =>
  ({ ...outline, corners: outline.corners.map(([x, z]): Spot => [x + by[0], z + by[1]]) });

/** An outline drawn in `by` from its edges each way, about its middle. */
function shrunk({ outline, by }: { outline: Outline; by: number }): Outline {
  const [lowX, highX, lowZ, highZ] = [0, 1].flatMap((axis) => [
    Math.min(...outline.corners.map((corner) => corner[axis])), Math.max(...outline.corners.map((corner) => corner[axis])),
  ]);
  const [middleX, middleZ] = [(lowX + highX) / 2, (lowZ + highZ) / 2];
  const [scaleX, scaleZ] = [(highX - lowX) / 2, (highZ - lowZ) / 2].map((half) => (half - by) / half);
  return { ...outline, corners: outline.corners.map(([x, z]): Spot => [middleX + (x - middleX) * scaleX, middleZ + (z - middleZ) * scaleZ]) };
}

/**
 * How far a point is inside a convex outline (metres), the least of its distances in from the outline's edges: less
 * than nothing outside it, nothing on its edge.
 */
function depthIn({ spot, outline }: { spot: Spot; outline: Outline }): number {
  const { corners } = outline;
  let least = Infinity;
  for (let index = 0; index < corners.length; index++) {
    const [fromX, fromZ] = corners[index], [toX, toZ] = corners[(index + 1) % corners.length];
    const inward = ((toX - fromX) * (spot[1] - fromZ) - (toZ - fromZ) * (spot[0] - fromX)) / trig.hypot(toX - fromX, toZ - fromZ);
    least = Math.min(least, inward);
  }
  return least;
}

/** A slit's side in plan: `out` the way out through it, `along` square to that. */
const SIDE_FRAMES: Record<Side, { out: Spot; along: Spot }> = {
  front: { out: [0, 1], along: [1, 0] }, back: { out: [0, -1], along: [-1, 0] },
  right: { out: [1, 0], along: [0, -1] }, left: { out: [-1, 0], along: [0, 1] },
};

/**
 * What each slit shows of each post as drawn, in plan, from any eye outside: for each side and each post, how much of
 * its outline (metres; the solid part's, and then its ink line's) is seen through that side's slit from somewhere, and
 * the widest opening (radians) any of those points sees out by. A point of a post is seen when some line from it runs
 * out through the slit to the eye with nothing drawn on it before the point: no solid part, and no ink line that the
 * line leaves (a back-faced shell is drawn where a line leaves it), so another post's ink line hides the point unless
 * the point is inside it, and then the other post's solid part does, all but SEAM in from its edges. The slit is its
 * two cheeks in each layer, ink lines and all. Points are taken OUTLINE_STEP apart along every edge of a post that faces
 * the slit's wall or runs square to it, and from each the directions out are worked out exactly, as the angles each
 * outline in the way spans.
 */
function drawnViews({ layout }: { layout: Layout }): Record<Side, Record<Colour, { solidAlong: number; inkAlong: number; widest: number }>> {
  const cabinet = cabinetParts();
  const posts = COLOURS.map((colour) => {
    const by: Spot = [layout.cells[colour][0] * PITCH, layout.cells[colour][1] * PITCH];
    const [solid, ink] = [false, true].map((inked) => shifted({ outline: drawnOutline({ drawn: postPart(), inked }), by }));
    return { colour, solid, ink, sealed: shrunk({ outline: solid, by: SEAM }) };
  });
  const outerFace = INSIDE / 2 + LINING + WOOD;
  const views = {} as Record<Side, Record<Colour, { solidAlong: number; inkAlong: number; widest: number }>>;
  for (const side of SIDES) {
    const { out, along } = SIDE_FRAMES[side];
    const dot = (spot: Spot, axis: Spot): number => spot[0] * axis[0] + spot[1] * axis[1];
    const cheeks = cabinet.map((drawn) => drawnOutline({ drawn, inked: true }))
      .filter((outline) => outline.low <= EYE_HEIGHT && outline.high >= EYE_HEIGHT)
      .filter((outline) => outline.corners.every((corner) => dot(corner, out) > INSIDE / 2 - 2 * INK));
    /** The angle (from straight out, toward `along`) of the direction from one spot to another. */
    const angle = ({ from, to }: { from: Spot; to: Spot }): number => {
      const offset: Spot = [to[0] - from[0], to[1] - from[1]];
      return trig.atan2(dot(offset, along), dot(offset, out));
    };
    /** The directions from `from` that meet an outline it is outside: least and greatest angle. */
    const span = ({ from, outline }: { from: Spot; outline: Outline }): [number, number] => {
      const middle = outline.corners.reduce<Spot>((sum, corner) => [sum[0] + corner[0] / outline.corners.length, sum[1] + corner[1] / outline.corners.length], [0, 0]);
      const towardMiddle = angle({ from, to: middle });
      let least = Infinity, greatest = -Infinity;
      for (const corner of outline.corners) {
        const turn = angle({ from, to: corner }) - towardMiddle;
        const wrapped = turn - 2 * Math.PI * Math.round(turn / (2 * Math.PI));
        least = Math.min(least, wrapped);
        greatest = Math.max(greatest, wrapped);
      }
      return [towardMiddle + least, towardMiddle + greatest];
    };
    /** The openings out through the slit from a point, given what is in the way: each its width (radians). */
    const openings = ({ from, spans }: { from: Spot; spans: [number, number][] }): number[] => {
      const blocked = spans.flatMap(([least, greatest]) => [-2 * Math.PI, 0, 2 * Math.PI]
        .map((turn): [number, number] => [Math.max(least + turn, -Math.PI / 2), Math.min(greatest + turn, Math.PI / 2)])
        .filter(([start, end]) => end > start)).sort((first, second) => first[0] - second[0]);
      const found: number[] = [];
      let reached = -Math.PI / 2;
      for (const [start, end] of [...blocked, [Math.PI / 2, Math.PI / 2] as [number, number]]) {
        if (start - reached > GLIMPSE) {
          const middle = (start + reached) / 2;
          const crossing = dot(from, along) + ((outerFace - dot(from, out)) / trig.cos(middle)) * trig.sin(middle);
          if (Math.abs(crossing) < SLIT_WIDE / 2) found.push(start - reached);
        }
        reached = Math.max(reached, end);
      }
      return found;
    };
    views[side] = {} as Record<Colour, { solidAlong: number; inkAlong: number; widest: number }>;
    for (const post of posts) {
      const others = posts.filter((other) => other !== post);
      const seen = { solidAlong: 0, inkAlong: 0, widest: 0 };
      for (const inked of [false, true]) {
        const { corners } = inked ? post.ink : post.solid;
        corners.forEach((start, index) => {
          const end = corners[(index + 1) % corners.length];
          const length = trig.hypot(end[0] - start[0], end[1] - start[1]);
          // Outward, square to the edge: the corners run anticlockwise in a plan with x to the right and z up.
          const outward: Spot = [(end[1] - start[1]) / length, -(end[0] - start[0]) / length];
          if (dot(outward, out) < -1e-9) return;
          const steps = Math.max(1, Math.ceil(length / OUTLINE_STEP));
          for (let step = 0; step <= steps; step++) {
            const from: Spot = [
              start[0] + ((end[0] - start[0]) * step) / steps + outward[0] * TOUCHING / 10,
              start[1] + ((end[1] - start[1]) * step) / steps + outward[1] * TOUCHING / 10,
            ];
            // A point inside another post is hidden by it. One on another post's face, where two posts touch, is hidden
            // only as the outlines in the way hide it: where a post's corner meets the line along which two others meet,
            // the depth buffer cannot tell them apart there, and a frame shows a column of the corner a pixel wide.
            if (others.some((other) => depthIn({ spot: from, outline: other.solid }) > TOUCHING)) continue;
            const spans = [
              ...cheeks.map((outline) => span({ from, outline })),
              ...others.map((other) => span({ from, outline: depthIn({ spot: from, outline: other.ink }) > 0 ? other.sealed : other.ink })),
              span({ from, outline: post.solid }),
            ];
            // Seen on its ink line, the post's shell is left there: a line out from the point runs back into it.
            if (inked) {
              const straightOut = trig.atan2(dot(outward, along), dot(outward, out));
              spans.push([straightOut - Math.PI / 2, straightOut + Math.PI / 2]);
            }
            const widths = openings({ from, spans });
            if (!widths.length) continue;
            seen.widest = Math.max(seen.widest, ...widths);
            if (inked) seen.inkAlong += length / steps;
            else seen.solidAlong += length / steps;
          }
        });
      }
      views[side][post.colour] = seen;
    }
  }
  return views;
}

/** Layouts already checked: a layout is the same every time the room is built. */
const checkedLayouts = new WeakSet<Layout>();

/**
 * Throws unless the slits show, as drawn, what slitView says, every slit hiding at least two posts and every post seen
 * through some slit; and unless no line of sight through a slit passes over or under a post, or where a post or a
 * cheek of the slit is drawn rounded off, so that the plan holds.
 */
function checkViews({ layout }: { layout: Layout }): void {
  if (checkedLayouts.has(layout)) return;
  const problems: string[] = [];
  // The steepest line of sight: from the eye kept EYE_CLEARANCE out, under the slit's top as drawn, ink and all, to
  // the inside of its oak (so steeper than it can be), and on as far as the farthest post's ink line.
  const slitHalf = SLIT_HIGH / 2 - INK;
  const farthest = INSIDE / 2 + LINING + WOOD + Math.max(...COLOURS.flatMap((colour) => drawnOutline({ drawn: postPart(), inked: true }).corners
    .map(([x, z]) => Math.max(Math.abs(x + layout.cells[colour][0] * PITCH), Math.abs(z + layout.cells[colour][1] * PITCH)))));
  const rise = (slitHalf * (EYE_CLEARANCE + farthest)) / (EYE_CLEARANCE + WOOD);
  const postHeight = FLOOR_TOP + POST_HIGH / 2;
  for (const inked of [false, true]) {
    const { low, high } = drawnOutline({ drawn: postPart(), inked });
    if (postHeight + low > EYE_HEIGHT - rise || postHeight + high < EYE_HEIGHT + rise) {
      problems.push(`lines of sight through a slit reach from ${(EYE_HEIGHT - rise).toFixed(3)} to ${(EYE_HEIGHT + rise).toFixed(3)} m up, where a post${inked ? "'s ink line" : ''} is drawn whole only from ${(postHeight + low).toFixed(3)} to ${(postHeight + high).toFixed(3)}`);
    }
  }
  for (const drawn of cabinetParts()) {
    const { low, high } = drawnOutline({ drawn, inked: true });
    if (low <= EYE_HEIGHT && high >= EYE_HEIGHT && (low > EYE_HEIGHT - slitHalf || high < EYE_HEIGHT + slitHalf)) {
      problems.push(`a slit's cheek is drawn whole only from ${low.toFixed(3)} to ${high.toFixed(3)} m up`);
    }
  }

  const drawnView = drawnViews({ layout });
  const seen = new Set<Colour>();
  for (const side of SIDES) {
    const view = slitView({ layout, side });
    if (view.length > COLOURS.length - 2) problems.push(`the ${side} slit shows ${view.length} posts`);
    for (const colour of COLOURS) {
      const { solidAlong, inkAlong, widest } = drawnView[side][colour];
      const shown = view.some((post) => post.colour === colour);
      if (shown && solidAlong < SHOWN_ALONG) problems.push(`the ${side} slit shows the ${colour} post from only ${(solidAlong * 100).toFixed(1)} cm of it`);
      if (!shown && solidAlong + inkAlong > 0) {
        problems.push(`the ${side} slit shows the hidden ${colour} post, from ${(solidAlong * 100).toFixed(2)} cm of it and ${(inkAlong * 100).toFixed(2)} cm of its ink line, by openings up to ${(widest * 180 / Math.PI).toPrecision(3)} degrees`);
      }
      if (shown) seen.add(colour);
    }
  }
  const unseen = COLOURS.filter((colour) => !seen.has(colour));
  if (unseen.length) problems.push(`no slit shows the ${unseen.join(', ')} post`);
  if (problems.length) throw new Error(`peep-box: ${problems.join('; ')}`);
  checkedLayouts.add(layout);
}

/**
 * One layer of a wall with the slit through it, in the cabinet's frame: under the slit, over it, and a cheek either
 * side of it. `out` is how far the layer's middle stands from the cabinet's middle, `length` how long it runs.
 */
function wallLayer({ side, out, thick, length, low, high, color, visualOnly }: {
  side: Side; out: number; thick: number; length: number; low: number; high: number; color: string; visualOnly: boolean;
}): PartDef[] {
  const alongX = side === 'front' || side === 'back';
  const sign = side === 'front' || side === 'right' ? 1 : -1;
  const piece = ({ along, middle, span, tall }: { along: number; middle: number; span: number; tall: number }): PartDef =>
    part.box(alongX ? [span, tall, thick] : [thick, tall, span], {
      at: alongX ? [along, middle, sign * out] : [sign * out, middle, along], color, visualOnly,
    });
  const cheek = (length - SLIT_WIDE) / 2;
  return [
    piece({ along: 0, middle: (low + SLIT_LOW) / 2, span: length, tall: SLIT_LOW - low }),
    piece({ along: 0, middle: (SLIT_TOP + high) / 2, span: length, tall: high - SLIT_TOP }),
    ...[-1, 1].map((end) => piece({ along: end * (SLIT_WIDE + cheek) / 2, middle: EYE_HEIGHT, span: cheek, tall: SLIT_HIGH })),
  ];
}

/** The cabinet in its own frame: floor, walls and their lining, lid, legs and stretchers. Its front is painted. */
function cabinetParts(): PartDef[] {
  const half = INSIDE / 2, legAt = half - LEG / 2;
  return [
    part.box([INSIDE + 2 * LINING, FLOOR_TOP - BOTTOM, INSIDE + 2 * LINING], { at: [0, (FLOOR_TOP + BOTTOM) / 2, 0], color: LINING_GREY }),
    ...SIDES.flatMap((side) => {
      const acrossEnds = side === 'front' || side === 'back';
      return [
        ...wallLayer({
          side, out: half + LINING + WOOD / 2, thick: WOOD, length: INSIDE + 2 * LINING + (acrossEnds ? 2 * WOOD : 0),
          low: BOTTOM, high: CEILING, color: side === 'front' ? FRONT_PAINT : OAK, visualOnly: false,
        }),
        ...wallLayer({
          side, out: half + LINING / 2, thick: LINING, length: INSIDE + (acrossEnds ? 2 * LINING : 0),
          low: FLOOR_TOP, high: CEILING, color: LINING_GREY, visualOnly: true,
        }),
      ];
    }),
    part.box([INSIDE + 2 * (LINING + WOOD) + 0.04, LID, INSIDE + 2 * (LINING + WOOD) + 0.04], { at: [0, CEILING + LID / 2, 0], color: OAK_DARK }),
    ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([LEG, BOTTOM, LEG], { at: [sideX * legAt, BOTTOM / 2, sideZ * legAt], color: OAK_DARK }))),
    ...[-1, 1].flatMap((side) => [
      part.box([2 * legAt, 0.05, 0.025], { at: [0, STRETCHER_HEIGHT, side * legAt], color: OAK_DARK }),
      part.box([0.025, 0.05, 2 * legAt], { at: [side * legAt, STRETCHER_HEIGHT, 0], color: OAK_DARK }),
    ]),
  ];
}

/** Where a cell of the board is, in the world: the middle of its socket on the board's top. */
const boardSocket = ({ cell }: { cell: Cell }): Vec3 =>
  add([BENCH_X, BENCH_TOP, BOARD_Z], rotate(quatFromEuler([0, BOARD_TURN, 0]), [cell[0] * BOARD_PITCH, BOARD_THICK, cell[1] * BOARD_PITCH]));
/** Where the rack holds peg k: the middle of its foot. */
const rackSocket = ({ index }: { index: number }): Vec3 => [BENCH_X, BENCH_TOP + RACK_HIGH, RACK_Z + (index - 2.5) * RACK_SPACING];

const pegName = ({ colour }: { colour: Colour }): string => `${colour} peg`;
const ALL_CELLS: readonly Cell[] = [-1, 0, 1].flatMap((row) => [-1, 0, 1].map((column) => [column, row] as const));
const cellName = ({ cell }: { cell: Cell }): string => `${['back', 'middle', 'front'][cell[1] + 1]} ${['left', 'middle', 'right'][cell[0] + 1]}`;

export default defineRoom<Layout>({
  id: 'peep-box',
  number: 276,
  title: 'Peep box',
  group: 'Maps and models',
  abilities: ['spatial-cognition', 'memory'],
  goal: "Set each peg in the board's socket that matches where the post of its colour stands in the box.",
  notes: "The box and its posts are fixed. The box's front is its painted side, and the board's front its painted edge. A peg goes down only in a socket, on the board or in the rack, or on the floor.",
  palette: 'twilight',
  size: SIZE,
  spawn: { at: [0.35, 2.3], look: [0.25, 1.1, -0.4] },
  variants: VARIANTS,
  solution: (layout): SolutionStep[] => COLOURS.flatMap((colour) => [
    { take: pegName({ colour }) },
    { put: pegName({ colour }), at: boardSocket({ cell: layout.cells[colour] }) },
  ]),
  build(r, layout) {
    checkViews({ layout });

    // The cabinet, and the posts standing inside it.
    r.body({ name: 'cabinet', at: [BOX_X, 0, BOX_Z], fixed: true, color: OAK, parts: cabinetParts() });
    for (const colour of COLOURS) {
      const [column, row] = layout.cells[colour];
      r.body({
        name: `${colour} post`, at: [BOX_X + column * PITCH, FLOOR_TOP + POST_HIGH / 2, BOX_Z + row * PITCH], fixed: true,
        color: PAINT[colour], parts: [postPart()],
      });
    }

    // The bench, and on it the board, turned from the cabinet, and the rack.
    r.body({
      name: 'bench', at: [BENCH_X, 0, BENCH_Z], fixed: true, color: BENCH_WOOD,
      parts: [
        part.box([0.6, 0.04, 1.4], { at: [0, BENCH_TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, BENCH_TOP - 0.04, 0.05], {
          at: [sideX * 0.25, (BENCH_TOP - 0.04) / 2, sideZ * 0.62],
        }))),
      ],
    });
    const board = r.body({
      name: 'board', at: [BENCH_X, BENCH_TOP, BOARD_Z], rot: [0, BOARD_TURN, 0], fixed: true, color: BOARD_WOOD,
      parts: [
        part.box([BOARD_SIZE, BOARD_THICK, BOARD_SIZE - BOARD_EDGE], { at: [0, BOARD_THICK / 2, -BOARD_EDGE / 2] }),
        part.box([BOARD_SIZE, BOARD_THICK, BOARD_EDGE], { at: [0, BOARD_THICK / 2, (BOARD_SIZE - BOARD_EDGE) / 2], color: FRONT_PAINT }),
        ...ALL_CELLS.map((cell) => part.cylinder(PEG_RADIUS + 0.008, 0.002, {
          at: [cell[0] * BOARD_PITCH, BOARD_THICK + 0.001, cell[1] * BOARD_PITCH], color: SOCKET_DARK, visualOnly: true, unlined: true,
        })),
      ],
    });
    const rack = r.body({
      name: 'rack', at: [BENCH_X, BENCH_TOP, RACK_Z], fixed: true, color: OAK_DARK,
      parts: [part.box([0.09, RACK_HIGH, RACK_SPACING * 6 + 0.02], { at: [0, RACK_HIGH / 2, 0] })],
    });

    const pegs = COLOURS.map((colour, index) => r.body({
      name: pegName({ colour }), at: rackSocket({ index }), mass: 0.12, carry: true, seatsOnly: true, color: PAINT[colour],
      parts: [part.cylinder(PEG_RADIUS, PEG_HIGH, { at: [0, PEG_HIGH / 2, 0] }), part.ball(PEG_RADIUS * 0.8, { at: [0, PEG_HIGH, 0] })],
    }));
    pegs.forEach((peg, index) => r.seat({ name: `rack socket ${index + 1}`, body: rack, at: rackSocket({ index }), accepts: pegs, holding: peg, radius: 0.05, orient: 'any' }));
    const boardSeats = new Map<string, SeatRef>(ALL_CELLS.map((cell) => [
      cellName({ cell }), r.seat({ name: `board ${cellName({ cell })}`, body: board, at: boardSocket({ cell }), accepts: pegs, radius: 0.07 }),
    ]));

    // Each peg in the board's socket for the cell its post stands in.
    r.goal(...COLOURS.map((colour, index) => boardSeats.get(cellName({ cell: layout.cells[colour] }))!.holds(pegs[index])));
  },
});
