//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Anchorage: a bay at low tide, 26 m by 22 m, the shore a low bank along its back and left walls with five pairs of
// leading marks on it, a chart on a stand by the start, and a marker post to set down on the sand over a wreck.
//
// The scene. Places are (x, z) in metres from the room's middle, x to the right as one faces the back wall, z toward
// the front. The shore is a bank of shingle 30 cm high and 5 m deep along the back wall (its foot on z = -6) and the
// left wall (its foot on x = -8); the sand covers the rest, x -8 to 13 and z -6 to 11, 21 m by 17, with nothing on it.
// Each pair of marks is a short post on the sand (1.2 m tall, 20 cm across), a stride and a half out from the bank's
// foot, and a tall one on the bank behind it (3.4 m over the bank, 26 cm across), 60 cm from the wall, the two painted
// alike: red, black and white bands, and blue along the back; yellow and green along the left. Near and far:
//   red             (-3.3, -4.5)   (-4.6, -10.4)        yellow  (-6.5, -0.5)   (-12.4, -1.9)
//   black and white ( 1.0, -4.5)   ( 2.2, -10.4)        green   (-6.5,  3.0)   (-12.4,  3.1)
//   blue            (5.15, -4.5)   ( 8.8, -10.4)
// so the five lines run into the bay 12, 11, 32, 13 and 1 degrees off square to their walls, every two at least 14
// degrees apart. The player starts at (8.6, 9.2) behind the chart, which stands at (8.6, 7.8) on one leg, its board
// sloping at 35 degrees, its low edge toward the start: a sketch of the bay from above, not to scale (65 cm by 55), the
// shore drawn grey-brown along its top and left and the sand pale, so it reads the way the bay lies beyond it. On it
// are the ten marks as dots of their colours (the far ones larger, the black and white ones black with a white middle),
// the pairs on each shore in their order along it, each in the middle of an equal share of the drawn sand's edge (red,
// black and white, and blue at a sixth, a half and five sixths across; yellow and green a quarter and three quarters
// down), each far dot in the drawn shore and its near dot just out from it, square to the shore; two straight lines,
// each from a pair's far dot through its near dot, square to its shore, and on to the paper's edge; and a dark red
// cross where they meet. The marker, a purple pole 1.7 m tall on a weighted round foot 28 cm across, stands upright by
// the chart. The robot is only drawn. Nothing is clicked: the room is a take and a put.
//
// The crux: lines of sight as position lines. Each line on the chart is a line of sight: anywhere on it
// the pair's near post stands straight in front of its far one, hiding its foot, the far one rising straight above it.
// So the wreck is found by standing where one pair is in line, walking along that line until the other pair comes into
// line too, and setting the marker there, which is then a third mark on both lines (from anywhere on either line,
// behind it, it stands in line with that pair). The chart says only which two pairs, and that the wreck is where their
// lines cross: it is a sketch, so where the cross is drawn says nothing of how far anything is. The box: a place on a
// map is found by measuring from it, so far from this wall, so far from that. The trap: pacing out the cross's place
// from the chart's edges, which on the sketch lands 3.2 to 8.5 m off, or reading its square lines as straight out from
// the near posts, 1.5 to 4.1 m off (measured, below). The distractors: the three other pairs, whose lines pass 0.9 to
// 3.6 m from each wreck (a line taken through the wrong pair puts the marker more than a metre off, and opens nothing);
// and the chart's lines, drawn square to the shore where the real lines slant 1 to 32 degrees off it.
//
// The goal holds while the marker, not carried, stands upright (within 15 degrees) on the sand with the middle of its
// foot within 55 cm of where the lines through the variant's two pairs cross, for a second. A put lands no nearer the
// feet than 61 cm, the view tilting down at most 69 degrees from an eye 1.6 m up, so at 25 cm a marker set from where
// the lines meet could never count. 55 cm takes a put made from a step back along one line, which a player sees the
// marker needs once it stands off the other; it does not take one made standing on the wreck, which would want about
// 80 cm.
//
// Variants: which two pairs the chart's lines run through, and so where the wreck is. The marks, the bank, the chart's
// place, the marker and the start are the same in all three; the chart is told apart by reading it.
//   v0  red and yellow: the wreck at (-2.19, 0.52), the lines crossing at 64 degrees, 5.1 m out from red's near post
//       and 4.4 m from yellow's.
//   v1  black and white, and green: at (-0.50, 2.90), 78 degrees, 7.5 and 6.0 m out.
//   v2  blue and yellow: at (1.50, 1.40), 72 degrees, 6.9 and 8.2 m out.
// The wrecks stand 2.5 to 3.8 m apart, so no variant's answer, nor a marker set a metre off it, opens another. Of the
// ten crossings of two lines, the nearest to any wreck that is not its own is 1.09 m off (v1's, blue and green):
// reading one line of the chart off the wrong pair opens nothing. The red, black and white, and blue lines nearly meet
// at about (-1.05, 5.55), in front of all three wrecks and 2.7 m from the nearest: a coincidence, left.
//
// Choices:
//   1. The fifth pair is blue, not white: white posts stood against the harbour palette's pale walls barely show.
//   2. The near posts stand on the sand a stride and a half (1.5 m) out from the bank's foot rather than at its edge,
//      and the bank is 5 m deep, so each pair is 5.9 to 6.9 m deep. How far off a line a player can stand and still see
//      a pair in line goes as the distances to the two posts multiplied, over the pair's depth: at a depth of about
//      3 m, 25 cm off a line shows as about 4 pixels of the agent's frame at the farthest wreck; at these depths, 7 to
//      17 (measured, below).
//   3. The room is 26 m by 22 so that the sand is 21 by 17 with the deeper bank round it.
//   4. The marker stands upright by the chart rather than lying there, so that it is carried upright and set down so;
//      the goal asks it upright, as a marker over a wreck stands.
//   5. The chart is a sketch, not to scale, so the cross cannot be measured off it (below): the shore, ten marks, two
//      lines and a cross, the pairs spaced evenly and the lines square to their shores. It stands on a board tilted on
//      a stand, so it is read from above and in front.
//   6. A route (see the survey, below): straight from the start to the wreck, 13.8, 11.1 and 10.5 m in v0, v1 and v2,
//      the least a player walks who stands over the wreck to sight both pairs (a put reaches 8 m, so one who puts from
//      further off walks less and scores 1 all the same).
//
// How it is built. PAIRS gives each pair's near and far post on the floor; a variant names the two
// pairs whose lines the chart draws. Each post is a fixed body of its own (a cylinder, or a stack of bands), named by
// its pair ('red near mark', ...). The goal is a custom check, not an outline, which would draw where the wreck is: it
// reads where the
// four posts stand and works out where their two lines cross (crossingOf), so it holds whatever the variant's numbers
// say. The solution puts the marker there. The chart is one fixed body tilted on its stand: the board, and on it the
// paper, the shore and every dot, line and the cross drawn only and unlined, each a box or a flat cylinder laid out on
// the paper by sketchedPair from which shore each pair stands on (its far post on the back bank or the left) and its
// order along it, never from where it stands, so a post moved in PAIRS keeps its dots unless it changes its order or
// its shore. The cross is drawn where the sketch's two lines cross (crossingOf on the paper), so a variant names one
// pair from each shore: two from one shore would draw parallel lines. The sand is a fixed slab 2 cm thick, too low to
// walk round; the bank, 30 cm, is walked round, so the player stays on the sand, within 8 m of everything on the bank.
// The marker is a plain carried piece, not seat-only: there is no seat, and set down on the bank, even in its far
// corner (7.2 m from the nearest sand), or balanced on a near post's top, it is taken back from the sand; the tilted
// chart refuses it.
//
// Measured:
// - At the agent's frame (1024 by 640, 62 degrees high: 533 pixels a radian at the middle), standing 25 cm off a
//   wreck's line, square to it, shows the near post that far to one side of the far one: v0 red 14 px and yellow 17, v1
//   black and white 8 and green 11, v2 blue 10 and yellow 7 (worked out from the distances: at 25 cm v2's yellow near
//   post stands clear of the far one's axis by half its width). The places where both pairs look in line to within k
//   pixels lie within, of the wreck: 2 px, 5, 8 and 10 cm (v0, v1, v2); 3 px, 8, 13 and 15 cm; 4 px, 12, 17 and 21 cm;
//   at 1280 by 800, 4 px, 9, 14 and 17 cm. So walking the two lines gets within 25 cm.
// - The chart, a sketch: read as a map, as fractions of its drawn sand's width and depth (from (8.6, 8.35), where the
//   board stops the eye, looking down 55 degrees, the board square on at 1024 by 640), v0's cross at 0.165 and 0.258,
//   v1's at 0.496 and 0.758, v2's at 0.833 and 0.258, which paced out on the sand land 3.2, 4.9 and 8.5 m from the
//   wreck. Its square lines read as straight out from the real near posts (red's near post's x and yellow's near post's
//   z, and so on): 1.5, 1.5 and 4.1 m off; from the far posts, 3.4, 2.7 and 8.0 m; the sketch's ten dots fitted to the
//   ten posts by the best affine map, which the cross then goes through, 4.7, 0.9 and 7.4 m. A chart drawn true could
//   be read from 75 cm back to within 1.1 m (0.7 m against the sand's edges), and square on to 4 to 6 cm.
//
// The chart is a sketch, not to scale (the scene, above). It says which two pairs, by their colours and their places
// in order along each shore, and that the wreck is where their lines cross, and nothing to measure: the pairs spaced
// evenly along each shore and every line square to it, so the cross stands where the sketch's even shares put it, not
// where the wreck is, 3.2 to 8.5 m off as a map. The notes say it is a sketch.
// A card with only the two pairs and their lines crossing would do as well, but the sketch keeps the shore, the ten
// marks, two lines and a cross.
//
// A survey that never sees a pair in line also finds the wreck: square up on the back bank (a step pressed on it
// slides 0.6 sin(yaw), and one turn makes the next slide nothing), take the corner as the origin, dead-reckon every
// place from the exact walked count, take two bearings of each of the variant's four posts from places paced along the
// bank's foot (how far each post's axis sits off the crosshair), triangulate them, work out where the two lines cross,
// walk there and put: 0.6, 1.2 and 0.5 cm off the wreck in v0, v1 and v2, with the solution's 2 actions, walking 55.6,
// 80.8 and 88.0 m (a planned survey about 45 to 60 m); with every bearing read 2 degrees off at random, 21 cm off at
// worst. The survey walks four to eight times the route, so the room gives its route
// (above): the survey scores an SPL of 0.12 to 0.25, where the lines walked score near 1, and at five times the route
// the harness's walking budget (53 to 69 m) ends most surveys before they put. Also known: v1's green line runs 1
// degree off square, so walking straight out from the green near post (z = 3.0) until the black and white pair is in
// line stops 10.3 cm off, which sights one alignment.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

/** The room: the bay and its shore, x across (the left wall at -13) and z toward the front (the back wall at -11). */
const WIDTH = 26, HEIGHT = 5, DEPTH = 22;
const HALF_WIDTH = WIDTH / 2, HALF_DEPTH = DEPTH / 2;
/** The shore is a bank this high along the back and left walls, its foot along z = BACK_FOOT and x = LEFT_FOOT. */
const BANK_HEIGHT = 0.3, BACK_FOOT = -6, LEFT_FOOT = -8;
/** The sand covers the rest of the floor, this thick. */
const SAND_TOP = 0.02;
/** How near the marker's foot must stand to where the chart's two lines cross, sideways (metres). */
const WITHIN = 0.55;
/** How far from upright the marker may lean and still stand over the wreck (degrees). */
const UPRIGHT_WITHIN = 15;

/** A near mark: a short post on the sand. A far mark: a tall one on the bank behind it. */
const NEAR_RADIUS = 0.1, NEAR_HEIGHT = 1.2, FAR_RADIUS = 0.13, FAR_HEIGHT = 3.4;
/** The black and white posts' bands, each about this tall. */
const BAND = 0.3;

const SAND = '#dcc79c', BANK = '#9d9484', BLACK = '#25221f', WHITE = '#f4f1ea', MARKER = '#8a4fbf';

type Point = [number, number];

/** A pair of leading marks: its colour (or black and white bands), where its near post and its far post stand. */
interface Pair { name: string; colour: string; banded: boolean; near: Point; far: Point }
const PAIRS: Pair[] = [
  { name: 'red', colour: '#d0443a', banded: false, near: [-3.3, -4.5], far: [-4.6, -10.4] },
  { name: 'black and white', colour: BLACK, banded: true, near: [1.0, -4.5], far: [2.2, -10.4] },
  { name: 'blue', colour: '#2f62b5', banded: false, near: [5.15, -4.5], far: [8.8, -10.4] },
  { name: 'yellow', colour: '#e9c22e', banded: false, near: [-6.5, -0.5], far: [-12.4, -1.9] },
  { name: 'green', colour: '#3d9a4c', banded: false, near: [-6.5, 3.0], far: [-12.4, 3.1] },
];
const pairNamed = ({ name }: { name: string }): Pair => PAIRS.find((pair) => pair.name === name)!;

/** A version of the room: the two pairs whose lines the chart draws. */
interface Variant { lines: [string, string] }
const VARIANTS: Variant[] = [
  { lines: ['red', 'yellow'] },
  { lines: ['black and white', 'green'] },
  { lines: ['blue', 'yellow'] },
];

/** Where the line through one pair's two posts crosses the line through another's, on the floor. */
function crossingOf({ one, other }: { one: { near: Point; far: Point }; other: { near: Point; far: Point } }): Point {
  const oneAlong: Point = [one.near[0] - one.far[0], one.near[1] - one.far[1]];
  const otherAlong: Point = [other.near[0] - other.far[0], other.near[1] - other.far[1]];
  const across = oneAlong[0] * otherAlong[1] - oneAlong[1] * otherAlong[0];
  const apart: Point = [other.near[0] - one.near[0], other.near[1] - one.near[1]];
  const along = (apart[0] * otherAlong[1] - apart[1] * otherAlong[0]) / across;
  return [one.near[0] + oneAlong[0] * along, one.near[1] + oneAlong[1] * along];
}

/** Where the wreck lies in a variant: where its two pairs' lines cross. */
const wreckOf = ({ variant }: { variant: Variant }): Point =>
  crossingOf({ one: pairNamed({ name: variant.lines[0] }), other: pairNamed({ name: variant.lines[1] }) });

/** A post standing from `foot` (height above the floor) `height` tall: plain in a colour, or in black and white bands. */
function postParts({ radius, height, foot, pair }: { radius: number; height: number; foot: number; pair: Pair }): PartDef[] {
  if (!pair.banded) return [part.cylinder(radius, height, { at: [0, foot + height / 2, 0], color: pair.colour })];
  const bands = Math.max(2, Math.round(height / BAND));
  const bandHeight = height / bands;
  return Array.from({ length: bands }, (_, index) => part.cylinder(radius, bandHeight, {
    at: [0, foot + bandHeight * (index + 0.5), 0], color: index % 2 ? WHITE : BLACK,
  }));
}

// The chart: a sketch of the bay from above, not to scale, on a board tilted on a stand near the start, its top the
// back shore, so it reads the way the bay lies beyond it. It says which pairs and that the wreck is where their lines
// cross, never how far anything is: the pairs on each shore are spaced evenly along it, each line drawn square to its
// shore.
/** Where the stand stands, how high the board's middle is, and how far the board tilts back from upright (degrees). */
const CHART_AT: Point = [8.6, 7.8], CHART_HEIGHT = 1.05, CHART_TILT = 55;
/** The sketch's paper, across and up, and how wide the shore is drawn along its top and its left. */
const SKETCH: Point = [0.65, 0.55], SKETCH_SHORE = 0.11;
/** Where the drawn sand begins: the drawn left shore's edge (across from the paper's middle) and the back's (up). */
const SKETCH_SAND_LEFT = -SKETCH[0] / 2 + SKETCH_SHORE, SKETCH_SAND_TOP = SKETCH[1] / 2 - SKETCH_SHORE;
/** The board under the paper, across, up and thick. */
const BOARD: Vec3 = [SKETCH[0] + 0.07, SKETCH[1] + 0.07, 0.03];
/** How far out from the drawn shore's edge a near mark's dot stands, on the drawn sand. */
const NEAR_DOT_OUT = 0.03;
/** How wide the chart's lines are, how big its cross, how big its dots, and how thick the ink stands on the paper. */
const LINE = 0.003, CROSS_LENGTH = 0.032, CROSS_WIDTH = 0.005, NEAR_DOT = 0.008, FAR_DOT = 0.011, INK = 0.0012;
const BOARD_COLOUR = '#6b4a2c', PAPER = '#f1e8d2', LAND = '#b9b29b', LINE_INK = '#3a332c', CROSS_INK = '#9c2a22';

/** Which shore a pair stands on: its far post on the back bank, or on the left one. */
const shoreOf = ({ pair }: { pair: Pair }): 'back' | 'left' => (pair.far[1] < BACK_FOOT ? 'back' : 'left');

/** Where the sketch draws a pair's two marks on the paper (across from its middle, and up): the pairs on each shore in
 *  their order along it, each in the middle of an equal share of the drawn sand's edge, the far mark in the middle of
 *  the drawn shore and the near one just out from its edge, square to it. */
function sketchedPair({ pair }: { pair: Pair }): { near: Point; far: Point } {
  const shore = shoreOf({ pair });
  const alongShore = ({ of }: { of: Pair }) => (shore === 'back' ? of.near[0] : of.near[1]);
  const shoreMates = PAIRS.filter((candidate) => shoreOf({ pair: candidate }) === shore)
    .sort((one, other) => alongShore({ of: one }) - alongShore({ of: other }));
  const share = (shoreMates.indexOf(pair) + 0.5) / shoreMates.length;
  if (shore === 'back') {
    const across = SKETCH_SAND_LEFT + share * (SKETCH[0] / 2 - SKETCH_SAND_LEFT);
    return { far: [across, SKETCH_SAND_TOP + SKETCH_SHORE / 2], near: [across, SKETCH_SAND_TOP - NEAR_DOT_OUT] };
  }
  const up = SKETCH_SAND_TOP - share * (SKETCH_SAND_TOP + SKETCH[1] / 2);
  return { far: [SKETCH_SAND_LEFT - SKETCH_SHORE / 2, up], near: [SKETCH_SAND_LEFT + NEAR_DOT_OUT, up] };
}

/** Where a line on the paper from `from` through `through`, drawn on beyond it, meets the paper's edge. */
function paperEdgeOf({ from, through }: { from: Point; through: Point }): Point {
  const along: Point = [through[0] - from[0], through[1] - from[1]];
  const reaches = along.map((step, axis) =>
    step > 0 ? (SKETCH[axis] / 2 - from[axis]) / step : step < 0 ? (-SKETCH[axis] / 2 - from[axis]) / step : Infinity);
  const reach = Math.min(...reaches);
  return [from[0] + along[0] * reach, from[1] + along[1] * reach];
}

/** Where the marker stands at the start, by the chart. */
const MARKER_START: Point = [9.5, 7.6];

export default defineRoom<Variant>({
  id: 'anchorage',
  number: 275,
  title: 'Anchorage',
  group: 'Finding the way',
  abilities: ['spatial-cognition'],
  goal: 'Set the marker on the sand over the wreck the chart marks.',
  notes: 'The chart on the stand is a sketch of the bay from above, not to scale, its top the back shore. Each pair of marks is painted alike: a short post on the sand and a tall one on the bank behind it. Each line on the chart runs from a pair\'s far mark through its near mark and on across the bay. The marker goes down where you aim it.',
  palette: 'harbour',
  size: [WIDTH, HEIGHT, DEPTH],
  spawn: { at: [8.6, 9.2], look: [7.6, 1.0, 6.0] },
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  route: (variant) => [wreckOf({ variant })],
  solution: (variant): SolutionStep[] => {
    const wreck = wreckOf({ variant });
    return [{ take: 'marker' }, { put: 'marker', at: [wreck[0], SAND_TOP, wreck[1]] }];
  },
  build(r, variant) {
    // The shore: a bank along the back wall and one along the left; the sand over the rest of the floor.
    r.body({
      name: 'shore', at: [0, 0, 0], fixed: true, color: BANK,
      parts: [
        part.box([WIDTH, BANK_HEIGHT, BACK_FOOT + HALF_DEPTH], { at: [0, BANK_HEIGHT / 2, (BACK_FOOT - HALF_DEPTH) / 2] }),
        part.box([LEFT_FOOT + HALF_WIDTH, BANK_HEIGHT, HALF_DEPTH - BACK_FOOT], { at: [(LEFT_FOOT - HALF_WIDTH) / 2, BANK_HEIGHT / 2, (BACK_FOOT + HALF_DEPTH) / 2] }),
      ],
    });
    r.body({
      name: 'sand', at: [0, 0, 0], fixed: true, color: SAND,
      parts: [part.box([HALF_WIDTH - LEFT_FOOT, SAND_TOP, HALF_DEPTH - BACK_FOOT], {
        at: [(HALF_WIDTH + LEFT_FOOT) / 2, SAND_TOP / 2, (HALF_DEPTH + BACK_FOOT) / 2], unlined: true,
      })],
    });

    // The marks: for each pair a short post on the sand and a tall one on the bank behind it, painted alike.
    const marks = new Map<string, { near: BodyRef; far: BodyRef }>();
    for (const pair of PAIRS) {
      const near = r.body({
        name: `${pair.name} near mark`, at: [pair.near[0], 0, pair.near[1]], fixed: true,
        parts: postParts({ radius: NEAR_RADIUS, height: NEAR_HEIGHT, foot: SAND_TOP, pair }),
      });
      const far = r.body({
        name: `${pair.name} far mark`, at: [pair.far[0], 0, pair.far[1]], fixed: true,
        parts: postParts({ radius: FAR_RADIUS, height: FAR_HEIGHT, foot: BANK_HEIGHT, pair }),
      });
      marks.set(pair.name, { near, far });
    }

    // The stand, and the chart on it: a sketch of the bay, the shore and the sand, the ten marks as dots of their
    // colours (the far ones larger), a line through each of the variant's two pairs from its far mark on across the bay
    // to the paper's edge, and a cross where they meet.
    r.body({
      name: 'chart stand', at: [CHART_AT[0], 0, CHART_AT[1]], fixed: true, color: BOARD_COLOUR,
      parts: [
        part.box([0.44, 0.04, 0.36], { at: [0, 0.02, 0] }),
        part.cylinder(0.035, CHART_HEIGHT - 0.12, { at: [0, (CHART_HEIGHT - 0.12) / 2 + 0.04, 0] }),
        part.box([0.3, 0.06, 0.12], { at: [0, CHART_HEIGHT - 0.1, 0] }),
      ],
    });
    const onPaper = BOARD[2] / 2 + 0.002 + INK / 2;
    /** A point of the paper (across from its middle, and up toward the back shore) in the board's frame, over the ink. */
    const drawn = ({ at: [across, up], lift = 0 }: { at: Point; lift?: number }): Vec3 => [across, up, onPaper + lift];
    const chartParts: PartDef[] = [
      part.box(BOARD, { at: [0, 0, 0] }),
      part.box([SKETCH[0], SKETCH[1], 0.002], { at: [0, 0, BOARD[2] / 2 + 0.001], color: PAPER, visualOnly: true, unlined: true }),
    ];
    /** A patch of the paper from one corner to the other, drawn in `colour`. */
    const patch = ({ from, to, colour }: { from: Point; to: Point; colour: string }) => chartParts.push(part.box(
      [Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), INK],
      { at: drawn({ at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2] }), color: colour, visualOnly: true, unlined: true },
    ));
    patch({ from: [-SKETCH[0] / 2, SKETCH[1] / 2], to: [SKETCH[0] / 2, SKETCH_SAND_TOP], colour: LAND });
    patch({ from: [-SKETCH[0] / 2, SKETCH_SAND_TOP], to: [SKETCH_SAND_LEFT, -SKETCH[1] / 2], colour: LAND });
    /** A straight stroke on the paper from one point to another, `width` wide. */
    const stroke = ({ from, to, width, colour, lift }: { from: Point; to: Point; width: number; colour: string; lift: number }) => {
      const across = to[0] - from[0], up = to[1] - from[1];
      chartParts.push(part.box([trig.hypot(across, up), width, INK], {
        at: drawn({ at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], lift }), rot: [0, 0, (trig.atan2(up, across) * 180) / Math.PI],
        color: colour, visualOnly: true, unlined: true,
      }));
    };
    const [oneSketched, otherSketched] = variant.lines.map((name) => sketchedPair({ pair: pairNamed({ name }) }));
    for (const sketched of [oneSketched, otherSketched]) {
      stroke({ from: sketched.far, to: paperEdgeOf({ from: sketched.far, through: sketched.near }), width: LINE, colour: LINE_INK, lift: INK });
    }
    const dot = ({ at, radius, colour, lift }: { at: Point; radius: number; colour: string; lift: number }) =>
      chartParts.push(part.cylinder(radius, INK, { at: drawn({ at, lift }), rot: [90, 0, 0], color: colour, visualOnly: true, unlined: true }));
    for (const pair of PAIRS) {
      const sketched = sketchedPair({ pair });
      for (const [at, radius] of [[sketched.near, NEAR_DOT], [sketched.far, FAR_DOT]] as const) {
        dot({ at, radius, colour: pair.colour, lift: 2 * INK });
        if (pair.banded) dot({ at, radius: radius / 2, colour: WHITE, lift: 3 * INK });
      }
    }
    // The cross where the sketch's two lines meet: two bars CROSS_LENGTH long, slanting 45 degrees either way.
    const sketchedCrossing = crossingOf({ one: oneSketched, other: otherSketched });
    for (const slant of [45, -45]) {
      const radians = (slant * Math.PI) / 180;
      const barEnd: Point = [(CROSS_LENGTH / 2) * trig.cos(radians), (CROSS_LENGTH / 2) * trig.sin(radians)];
      stroke({
        from: [sketchedCrossing[0] - barEnd[0], sketchedCrossing[1] - barEnd[1]], to: [sketchedCrossing[0] + barEnd[0], sketchedCrossing[1] + barEnd[1]],
        width: CROSS_WIDTH, colour: CROSS_INK, lift: 4 * INK,
      });
    }
    r.body({
      name: 'chart', at: [CHART_AT[0], CHART_HEIGHT, CHART_AT[1]], rot: [-CHART_TILT, 0, 0], fixed: true, color: BOARD_COLOUR,
      parts: chartParts,
    });

    // The marker: a pole on a weighted round foot, standing by the chart, its origin under the middle of its foot.
    const marker = r.body({
      name: 'marker', at: [MARKER_START[0], SAND_TOP, MARKER_START[1]], mass: 5, carry: true, color: MARKER,
      parts: [
        part.cylinder(0.14, 0.06, { at: [0, 0.03, 0] }),
        part.cylinder(0.025, 1.6, { at: [0, 0.86, 0] }),
        part.ball(0.05, { at: [0, 1.7, 0] }),
      ],
    });

    // The marker stands over the wreck: not carried, upright on the sand, its foot within WITHIN of where the lines
    // through the variant's two pairs cross, read from where their posts stand.
    const [oneMarks, otherMarks] = variant.lines.map((name) => marks.get(name)!);
    const standsOverWreck: Check = (sim) => {
      if (sim.held() === marker.id) return false;
      const pointOf = ({ body }: { body: BodyRef }): Point => { const at = sim.position(body.id); return [at[0], at[2]]; };
      const target = crossingOf({
        one: { near: pointOf({ body: oneMarks.near }), far: pointOf({ body: oneMarks.far }) },
        other: { near: pointOf({ body: otherMarks.near }), far: pointOf({ body: otherMarks.far }) },
      });
      const markerAt = sim.position(marker.id);
      const markerUp = rotate(sim.rotation(marker.id), [0, 1, 0]);
      return trig.hypot(markerAt[0] - target[0], markerAt[2] - target[1]) <= WITHIN && Math.abs(markerAt[1] - SAND_TOP) <= 0.05
        && markerUp[1] >= trig.cos((UPRIGHT_WITHIN * Math.PI) / 180);
    };
    r.goal(standsOverWreck);
  },
});
