//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tracery: a mason's banker in a sunroom, along the back wall. On its left lies a slab of pale stone, a carved panel 89
// by 65 cm, its face cut with a tracery of dark grooves: fifteen polygons (triangles, quadrilaterals, a pentagon) and
// three circles, drawn over each other so that they cross and share sides. On its right, on a board, lie three brass
// templates, each the outline of a simple shape in thin bar: a triangle, a kite and a pentagon, a knob on the face of
// each and short pegs under its corners and along its sides, so that each stands a peg's length (2.5 cm) above whatever
// it lies on.
//
// A template set on the panel goes down square to the panel's sides, its corners on the grid the grooves are cut along,
// face up. Wherever any part of its outline lies off the grooves it stands there on its pegs, plainly not in. At the
// one place where every one of its edges runs along a groove, at the one turn that fits, its pegs drop into the grooves
// and it lies flush on the stone. The goal is all three lying flush.
//
// The crux is disembedding: finding a simple figure inside a complex
// pattern. Each template's outline is traced whole in exactly one place, but never as a shape of its own: its sides are
// pieces of the sides of two or more of the drawn shapes, running on past its corners and crossed by others, so it is
// found only by following edges, not by the shapes the pattern first groups into. The trap is trying each template on
// the drawn shapes it most resembles, and those are its distractors: in every variant the panel has the triangle's
// mirror image, the kite at twice its size and the pentagon's mirror image drawn whole (the kite is its own mirror
// image). Turned over, a template has its knob underneath and goes down nowhere, so no mirror image ever takes it. And
// there are near misses everywhere, places where all of an outline but one side is traced (the counts are below). Each
// wrong place costs a put and a take.
//
// Variants: the tracing, which hides each template's outline somewhere else. The templates, the board, the goal and the
// counts (fifteen polygons, three circles, three templates) are the same in all three. The grid is ten cells across by
// seven deep, 8 cm a cell, columns 0 to 10 from the left and rows 0 to 7 from the back; each answer is the template's
// turn from how it lies on the board (a quarter turn is to the left, anticlockwise from above) and its box's back left
// crossing:
//   v0  triangle a half turn at column 3, row 3 (left of the middle, its long side at the front); kite a half turn at
//       7, 3 (right of the middle, its blunt end at the front); pentagon as it lies at 5, 0 (against the back border).
//   v1  triangle as it lies at 6, 3 (right of the middle); kite three quarter turns at 1, 4 (front left, its blunt end
//       to the right); pentagon a quarter turn at 3, 0 (back, left of the middle).
//   v2  triangle three quarter turns at 8, 2 (at the right border, its long side along it); kite as it lies at 6, 4
//       (front, right of the middle, its blunt end at the back); pentagon three quarter turns at 2, 2 (left).
// Told apart by looking at the panel. No answer is another variant's: each template's answer is at another turn in each
// variant, and at another place, so every variant's solution leaves the others' templates standing on their pegs.
//
// How it is built:
// - The pattern. Every groove runs between crossings of the grid one of eight ways: along a cell's side, corner to
//   corner across one, or a knight's move across two. A groove is kept as its steps from crossing to crossing, and a
//   template's outline at a place is traced whole when every step of every side is a groove's. The three tracings come
//   from a search (not in the file): place the three answers apart; draw the three distractors where they open no other
//   place; draw, for each side of each answer, a shape with a side along it that runs on past at least one of its ends;
//   then draw more shapes, each opening no place but the answers, up to about 130 steps of groove; keep those whose
//   answers each have four or more steps of groove inside them and the grooves running on past four or more of their
//   sides' ends, by most near misses. The circles are not part of the search, and are only drawn.
// - At load the file checks each variant: each template traced whole at exactly one place, the one `answers` names,
//   which is no drawn shape; and that at every place the template's pegs say what its sides say. The pegs stand under
//   each corner, under each crossing along a side and 3/7 of the way along each step, which no groove of another way
//   passes within 5 mm of; a peg drops in where its middle is within 2 mm of a groove's line (the groove 11 mm wide,
//   the peg 7). A circle is a groove too, for the pegs. So the seats model the grooves' fit, as Gauge plate's model
//   its opening, and the grooves are painted, a mark on the face (`unlined`, drawn only).
// - The seats are `r.turnSeats`'s, one call for each template at each quarter turn about the upright, with `places`
//   every place on the grid the outline fits inside the panel at that turn: 186 for the triangle and the kite, 160 for
//   the pentagon, and four on the board for each, 544 in all. Each holds the template (a weld) standing on its pegs,
//   its middle 2.8 cm over the face, but the answer's seat, which lets it go there, and it drops flush in a tenth of a
//   second. So the pale copy sits the same over every place at every square turn, and only a put shows whether a place
//   fits; a seat at every place on the grid, not only where the corners meet crossings, so that where the copy snaps
//   says nothing either. The copy is red only carried off square (30 or 45 degrees) or turned over, at every place
//   alike. Within 20 degrees of a square turn the seat squares it, so the answer goes in from its 15 degree misses too.
// - The template's origin is the middle of its box, the seat's point, so the copy goes to the place whose middle is
//   nearest the line of sight. Its solid parts are its bars and its knob; the bosses at its corners and the pegs are
//   drawn only. The knob makes it no turn of itself turned over (`shapeSymmetry` looks at solid parts only), so the
//   kite, flat and symmetric, is not taken turned over and set face up for the player. It goes down only in a seat
//   (`seatsOnly: 'strict'`): on the floor its pegs would stand in the boards.
// - The goal is a zone, thin, over the panel at a flush template's middle, 4 mm either way: standing on its pegs a
//   template's middle is 2.5 cm higher.
//
// Measured:
// - Put at any seat on the panel, at a seat's turn or 15 degrees off it, a template lies flush only at the answers'
//   three seats, and stands on its pegs at every other, within 0.04 mm of its seat and 0.02 degrees of square. Every
//   put of the solution can be made by a player, aimed within 2 degrees of the place's middle: the next place is 8 cm
//   off.
// - Near misses (places where all of the outline but one side is traced; in brackets, those whose missing side is
//   partly traced): v0 31 (7), 17 and 7 for the triangle, kite and pentagon; v1 26 (6), 12 and 8; v2 24 (3), 10 and 5
//   (1). Places whose corners all stand where two grooves cross, which a player trying places one by one might keep to
//   (an answer's always do): v0 55, 43 and 26; v1 67, 57 and 35; v2 87, 63 and 44. Tried in a random order, that is 64,
//   81 and 99 puts on average in v0, v1 and v2, each with a take, against the solution's three; over every place, 268.
// - The seats' cost: a step at rest 107 µs, against 93 µs with only the board's seats. While a template is carried,
//   each frame asks the Sim for its open seats (0.18 ms); aimed at none, for those that would take it but for one thing
//   (`refusingSeats`, 1.8 ms for the triangle: a shape test of each solid part at each of its 186 seats), which would
//   cost 2.9 ms with its corner bosses solid, so they are drawn only.
//
// Why it is built so. 1) The grooves are painted lines, not cut: a template's
// bars lie on the face, its pegs down in the grooves, so "flush" is lying flat on the stone. 2) Each template has a
// knob on its face: without it the kite, flat and symmetric, is itself turned over about its length (`shapeSymmetry`
// finds that half turn), and its seats would take it so and set it face up; with the knob, turned over, it goes
// nowhere, and no mirror image is ever a way in. 3) Seats at every place on the grid at every quarter turn, not only
// where the corners land on crossings, so that the copy snapping to a place says nothing. 4) The kite's distractor is
// the kite at twice its size, since its mirror image is itself; the triangle's and the pentagon's are their mirror
// images. 5) The templates go down only on their board or the panel.
//
// Known, and left: the copy is an overlay. Carried over the panel, a template's pale copy lies over each place as the
// crosshair moves, and turning is free, so a player can sweep the copy over every place at every turn, looking at each
// for the one where all its edges lie on grooves, without a put. That is still looking for the figure, one place at a
// time, against the near misses, and costs no actions, as Gauge plate's copy over its opening does.
//
// Known: the copy tells nothing: at every place and quarter turn in all three variants, it stands as high (2.8 cm
// over the face), snaps alike, and is never refused at a square turn, at the answer as at every near miss; turned
// over, on edge or off square it is refused everywhere alike. In the browser its bars hide the grooves they would lie
// on, and floating 2.5 to 3.1 cm up it sits by parallax half a cell off the grooves from where a person starts, a
// quarter from the bench's front. A sweep is about 530 looks over the three templates, each judged by eye, so it
// stays known, as above. Also known: trying each template at each variant's answer in turn solves
// v0, v1 and v2 in 3, 6 and 9 puts (trying each variant's answer is working it out by trying, which the rules allow);
// one variant's answer opens no other (at most 4 of 5 sides are traced, v2's pentagon answer in v1, and every answer
// stands at another turn in each variant). None of these gives a way in: trying only places whose corners all sit on
// crossings where three or more grooves meet (about 52, 59 and 56 puts on average) or the busiest crossings first
// (49, 55 and 34); the hidden 8 cm grid (the seats are alike in every variant, and it shows nothing the grooves do
// not); a template perched on another's bar (an odd state the reset recovers); the one ungrooved step that runs along
// a circle (v1, (7,3) to (7,4), 9.4 mm off at its ends, completing no outline).

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const SIZE: Vec3 = [5.2, 2.8, 4.4];

// The grid the panel is drawn on, which nothing marks: crossings 8 cm apart, ten cells across and seven deep. Every
// groove runs from crossing to crossing, along a cell's side, across a cell corner to corner, or across two cells (a
// knight's move), so every template's corner lands on a crossing at a quarter turn.
const CELL = 0.08;
const COLUMNS = 10, ROWS = 7;

// The banker, a mason's bench along the back wall, the panel on its left and the templates' board on its right.
const BENCH_X = 0.2, BENCH_Z = -1.5, BENCH_TOP = 0.74;
const BENCH_SIZE: Vec3 = [2.1, 0.06, 0.8];
const PANEL_X = -0.34, PANEL_Z = BENCH_Z;
const SLAB = 0.05, BORDER = 0.045; // the panel's stone, and its plain border round the grid
const FACE = BENCH_TOP + SLAB; // the panel's carved face
const GRID_X = PANEL_X - (COLUMNS * CELL) / 2, GRID_Z = PANEL_Z - (ROWS * CELL) / 2; // crossing [0, 0], at the back left
const GROOVE = 0.011; // a groove's width
const BOARD_X = 0.7, BOARD_TOP = BENCH_TOP + 0.02;
const BOARD_SIZE: Vec3 = [0.96, 0.02, 0.36];
const HOMES_X = [0.38, 0.7, 1.02]; // the templates' places on the board, left to right

// The templates: brass bar 9 mm wide and 6 mm deep, a knob on the front, and pegs 2.5 cm long under the back. Standing
// on its pegs, a template's bars are a peg's length off the stone; flush, they lie on it.
const BAR = 0.009, BAR_DEPTH = 0.006, PEG = 0.025, PEG_RADIUS = 0.0035;
const KNOB_RADIUS = 0.007, KNOB_HIGH = 0.01;
const PROUD = PEG + BAR_DEPTH / 2; // a template's middle over the stone (or the board) standing on its pegs
const FLUSH = BAR_DEPTH / 2; // and lying on it
/** How far a peg's middle may be from a groove's line and still drop into it, in cells: the groove's clearance round it. */
const PEG_GIVE = (GROOVE / 2 - PEG_RADIUS) / CELL;

const STONE = '#ddd1b6', STONE_EDGE = '#c9bb9c', GROOVE_COLOR = '#5b4b3b';
const WOOD = '#a77b52', WOOD_DARK = '#7d5a3a', BOARD_WOOD = '#c69c68';

/** A crossing of the grid, [column, row]: column 0 at the left, row 0 at the back. */
type Crossing = [number, number];
type TemplateName = 'triangle' | 'kite' | 'pentagon';

/** Each template's outline as it lies on the board, crossings from its box's back left corner. */
const TEMPLATES: { name: TemplateName; corners: Crossing[] }[] = [
  { name: 'triangle', corners: [[0, 0], [3, 0], [1, 2]] },
  { name: 'kite', corners: [[1, 0], [2, 1], [1, 3], [0, 1]] },
  { name: 'pentagon', corners: [[0, 0], [2, 0], [3, 1], [2, 3], [0, 2]] },
];

/**
 * A variant: the panel's tracing. `shapes` are the drawn polygons, each its corners in order; the grooves are their
 * sides. The first three are the distractors: the triangle's mirror image, the kite at twice its size and the
 * pentagon's mirror image. `circles` are drawn circles, a middle and a radius in cells, which no template's edge runs
 * along. `answers` says where each template's outline is traced whole: its quarter turns about the upright (a quarter
 * turn left, seen from above, each) from how it lies on the board, and the back left crossing of its box there. The
 * file checks at load that each is the only place it is.
 */
interface Tracing {
  shapes: Crossing[][];
  circles: { at: [number, number]; radius: number }[];
  answers: Record<TemplateName, { quarters: number; corner: Crossing }>;
}

const VARIANTS: readonly Tracing[] = [
  {
    shapes: [
      [[6, 0], [6, 3], [8, 1]], [[6, 7], [4, 5], [6, 1], [8, 5]], [[8, 3], [6, 3], [5, 4], [6, 6], [8, 5]],
      [[3, 0], [5, 4], [8, 4], [10, 0]], [[1, 5], [3, 1], [8, 6], [3, 6]], [[4, 1], [6, 5], [10, 1]],
      [[2, 7], [4, 5], [8, 3], [6, 7]], [[1, 3], [3, 1], [9, 4], [9, 7]], [[0, 2], [0, 5], [7, 5], [2, 0]],
      [[6, 5], [7, 7], [9, 5], [9, 2]], [[6, 5], [6, 7], [8, 3], [8, 1]], [[2, 3], [5, 0], [5, 6]],
      [[1, 3], [3, 5], [9, 2], [7, 0]], [[6, 2], [7, 4], [10, 7], [8, 3]], [[0, 7], [2, 6], [5, 3], [6, 1]],
    ],
    circles: [{ at: [5, 5], radius: 1 }, { at: [7.5, 4.5], radius: 2 }, { at: [1.5, 3.5], radius: 1 }],
    answers: { triangle: { quarters: 2, corner: [3, 3] }, kite: { quarters: 2, corner: [7, 3] }, pentagon: { quarters: 0, corner: [5, 0] } },
  },
  {
    shapes: [
      [[5, 2], [5, 5], [7, 3]], [[9, 3], [7, 5], [3, 3], [7, 1]], [[6, 2], [6, 4], [7, 5], [9, 4], [8, 2]],
      [[3, 0], [3, 6], [6, 0]], [[1, 3], [1, 5], [5, 7], [3, 3]], [[1, 3], [1, 5], [4, 2], [4, 0]],
      [[1, 3], [7, 3], [10, 6], [7, 6]], [[2, 3], [6, 3], [8, 5], [6, 7]], [[2, 2], [2, 7], [5, 4], [6, 2]],
      [[1, 5], [6, 0], [9, 0], [7, 2]], [[4, 5], [6, 1], [8, 3], [6, 5]], [[0, 3], [6, 3], [8, 7]],
      [[4, 7], [6, 6], [9, 3], [7, 4]], [[2, 3], [2, 5], [9, 5], [9, 3]], [[1, 0], [1, 3], [10, 3], [4, 0]],
    ],
    circles: [{ at: [6, 3.5], radius: 1 }, { at: [7.5, 4], radius: 1 }, { at: [3.5, 2], radius: 1.5 }],
    answers: { triangle: { quarters: 0, corner: [6, 3] }, kite: { quarters: 3, corner: [1, 4] }, pentagon: { quarters: 1, corner: [3, 0] } },
  },
  {
    shapes: [
      [[1, 7], [4, 7], [2, 5]], [[8, 1], [10, 3], [8, 7], [6, 3]], [[0, 6], [2, 6], [3, 5], [2, 3], [0, 4]],
      [[6, 3], [6, 5], [10, 5], [10, 1]], [[1, 1], [4, 1], [7, 7]], [[5, 1], [5, 5], [7, 3], [7, 0]],
      [[3, 4], [4, 2], [10, 2], [6, 4]], [[2, 2], [3, 4], [5, 5], [5, 2]], [[0, 3], [1, 1], [3, 2], [8, 7]],
      [[5, 6], [8, 3], [10, 4], [10, 6]], [[6, 3], [8, 2], [10, 6], [8, 5]], [[7, 0], [7, 7], [9, 3], [9, 0]],
      [[1, 6], [4, 0], [6, 2], [5, 4]], [[1, 2], [4, 5], [10, 5], [5, 0]], [[3, 6], [5, 4], [8, 4], [6, 6]],
    ],
    circles: [{ at: [6.5, 2.5], radius: 2 }, { at: [3.5, 4.5], radius: 2 }, { at: [8, 4], radius: 1 }],
    answers: { triangle: { quarters: 3, corner: [8, 2] }, kite: { quarters: 0, corner: [6, 4] }, pentagon: { quarters: 3, corner: [2, 2] } },
  },
];

// ---------------------------------------------------------------------------------------------------------------------
// The grid's geometry, in cells.

const greatestDivisor = ({ first, second }: { first: number; second: number }): number =>
  (second === 0 ? Math.abs(first) : greatestDivisor({ first: second, second: first % second }));
/** The ways a groove may run: along a side, corner to corner, or a knight's move, each either way. */
const GROOVE_WAYS: Crossing[] = [[1, 0], [0, 1], [1, 1], [1, -1], [1, 2], [2, 1], [1, -2], [2, -1]];
/** A step of a groove from one crossing to the next along its line, the same whichever end it is named from. */
const stepKey = ({ from, to }: { from: Crossing; to: Crossing }): string =>
  (from[0] < to[0] || (from[0] === to[0] && from[1] < to[1]) ? `${from}|${to}` : `${to}|${from}`);
/** The steps from crossing to crossing along a straight run between two crossings; throws if no groove runs that way. */
function stepsAlong({ from, to }: { from: Crossing; to: Crossing }): string[] {
  const across = to[0] - from[0], down = to[1] - from[1];
  const count = greatestDivisor({ first: across, second: down });
  const way: Crossing = [across / count, down / count];
  if (!GROOVE_WAYS.some(([wayAcross, wayDown]) => (wayAcross === way[0] && wayDown === way[1]) || (wayAcross === -way[0] && wayDown === -way[1]))) {
    throw new Error(`tracery: no groove runs from ${from} to ${to}`);
  }
  return Array.from({ length: count }, (_, index) => stepKey({
    from: [from[0] + index * way[0], from[1] + index * way[1]], to: [from[0] + (index + 1) * way[0], from[1] + (index + 1) * way[1]],
  }));
}
const sidesOf = <Corner,>({ corners }: { corners: Corner[] }): [Corner, Corner][] =>
  corners.map((corner, index) => [corner, corners[(index + 1) % corners.length]]);

/** The middle of a template's box as it lies on the board, in cells from its back left corner: its origin. */
const middleOf = ({ corners }: { corners: Crossing[] }): [number, number] =>
  [0, 1].map((axis) => (Math.min(...corners.map((corner) => corner[axis])) + Math.max(...corners.map((corner) => corner[axis]))) / 2) as [number, number];

/** A template's corners in cells from its origin, turned `quarters` quarter turns about the upright as a body is. */
function turnedCorners({ corners, quarters }: { corners: Crossing[]; quarters: number }): [number, number][] {
  const middle = middleOf({ corners });
  const turn = quatFromEuler([0, 90 * quarters, 0]);
  return corners.map(([column, row]) => {
    const turned = rotate(turn, [column - middle[0], 0, row - middle[1]]);
    return [Math.round(turned[0] * 2) / 2 + 0, Math.round(turned[2] * 2) / 2 + 0];
  });
}

/** Where a template can lie on the panel: at a quarter turn, its corners on crossings, its origin at `middle` (cells). */
interface Place { quarters: number; middle: [number, number]; corners: Crossing[] }
function placesOf({ corners }: { corners: Crossing[] }): Place[] {
  const places: Place[] = [];
  for (let quarters = 0; quarters < 4; quarters++) {
    const offsets = turnedCorners({ corners, quarters });
    for (let column = 0; column <= 2 * COLUMNS; column++) for (let row = 0; row <= 2 * ROWS; row++) {
      const middle: [number, number] = [column / 2, row / 2];
      const placed = offsets.map(([across, down]) => [middle[0] + across, middle[1] + down] as Crossing);
      if (placed.every(([placedColumn, placedRow]) => Number.isInteger(placedColumn) && Number.isInteger(placedRow)
        && placedColumn >= 0 && placedColumn <= COLUMNS && placedRow >= 0 && placedRow <= ROWS)) {
        places.push({ quarters, middle, corners: placed });
      }
    }
  }
  return places;
}

/**
 * Where a template's pegs stand, in cells (wherever its corners are counted from): under each corner, under each
 * crossing along a side, and 3/7 of the way along each step between crossings, a point no groove of another way passes
 * nearer than 5 mm (the nearest, a knight's move across a step the other knight's way, passes 1/7 of a cell over root 5).
 */
function pegsOf({ corners }: { corners: [number, number][] }): [number, number][] {
  return sidesOf({ corners }).flatMap(([from, to]) => {
    const steps = greatestDivisor({ first: Math.round(to[0] - from[0]), second: Math.round(to[1] - from[1]) });
    return Array.from({ length: steps }, (_, index) => [0, 3 / 7].map((share): [number, number] => {
      const along = (index + share) / steps;
      return [from[0] + along * (to[0] - from[0]), from[1] + along * (to[1] - from[1])];
    })).flat();
  });
}

/** The panel's grooves: every step of every drawn shape's sides, and the straight runs they join into. */
interface Grooves { steps: Set<string>; runs: [Crossing, Crossing][] }
function groovesOf({ tracing }: { tracing: Tracing }): Grooves {
  const steps = new Set(tracing.shapes.flatMap((corners) => sidesOf({ corners }).flatMap(([from, to]) => stepsAlong({ from, to }))));
  // Join steps along one line that meet end to end into one run.
  const lines = new Map<string, { at: number; from: Crossing; to: Crossing }[]>();
  for (const step of steps) {
    const [from, to] = step.split('|').map((crossing) => crossing.split(',').map(Number) as Crossing);
    const way: Crossing = [to[0] - from[0], to[1] - from[1]];
    const line = `${way}:${from[0] * way[1] - from[1] * way[0]}`;
    if (!lines.has(line)) lines.set(line, []);
    lines.get(line)!.push({ at: (from[0] * way[0] + from[1] * way[1]) / (way[0] * way[0] + way[1] * way[1]), from, to });
  }
  const runs: [Crossing, Crossing][] = [];
  for (const line of lines.values()) {
    line.sort((first, second) => first.at - second.at);
    let run = line[0], end = line[0];
    for (const step of line.slice(1)) {
      if (Math.abs(step.at - end.at - 1) < 1e-9) end = step;
      else { runs.push([run.from, end.to]); run = step; end = step; }
    }
    runs.push([run.from, end.to]);
  }
  return { steps, runs };
}

/** Every side of the outline at this place runs along grooves, from end to end. */
const tracedWhole = ({ place, grooves }: { place: Place; grooves: Grooves }): boolean =>
  sidesOf({ corners: place.corners }).every(([from, to]) => stepsAlong({ from, to }).every((step) => grooves.steps.has(step)));

/** How far a point is from a straight run, in cells. */
function distanceToRun({ point, run }: { point: [number, number]; run: [Crossing, Crossing] }): number {
  const [[fromX, fromZ], [toX, toZ]] = run;
  const alongX = toX - fromX, alongZ = toZ - fromZ;
  const share = Math.max(0, Math.min(1, ((point[0] - fromX) * alongX + (point[1] - fromZ) * alongZ) / (alongX * alongX + alongZ * alongZ)));
  return trig.hypot(point[0] - fromX - share * alongX, point[1] - fromZ - share * alongZ);
}
/** Every peg of the outline at this place stands in a groove, a straight one or a circle's, with room round it. */
function pegsAllIn({ place, grooves, tracing }: { place: Place; grooves: Grooves; tracing: Tracing }): boolean {
  return pegsOf({ corners: place.corners }).every((peg) => grooves.runs.some((run) => distanceToRun({ point: peg, run }) <= PEG_GIVE)
    || tracing.circles.some((circle) => Math.abs(trig.hypot(peg[0] - circle.at[0], peg[1] - circle.at[1]) - circle.radius) <= PEG_GIVE));
}

/** World coordinates of a point on the panel's face, in cells. */
const onPanel = ({ cells, over }: { cells: [number, number]; over: number }): Vec3 => [GRID_X + cells[0] * CELL, FACE + over, GRID_Z + cells[1] * CELL];

/** What the file works out for a variant, and checks: its grooves, each template's places, and the one it fits. */
interface Worked { grooves: Grooves; places: Record<TemplateName, Place[]>; fits: Record<TemplateName, Place> }
function worked({ tracing, index }: { tracing: Tracing; index: number }): Worked {
  const grooves = groovesOf({ tracing });
  const places = {} as Record<TemplateName, Place[]>, fits = {} as Record<TemplateName, Place>;
  for (const template of TEMPLATES) {
    places[template.name] = placesOf({ corners: template.corners });
    for (const place of places[template.name]) {
      // The seats go by the grooves' steps, the pegs by where they stand: the two must agree everywhere.
      if (tracedWhole({ place, grooves }) !== pegsAllIn({ place, grooves, tracing })) {
        throw new Error(`tracery v${index}: the ${template.name} at ${place.corners.join(' ')} fits by its sides but not by its pegs, or the other way`);
      }
    }
    const fitting = places[template.name].filter((place) => tracedWhole({ place, grooves }));
    const answer = tracing.answers[template.name];
    const expected = fitting.length === 1 && fitting[0].quarters === answer.quarters
      && Math.min(...fitting[0].corners.map((corner) => corner[0])) === answer.corner[0]
      && Math.min(...fitting[0].corners.map((corner) => corner[1])) === answer.corner[1];
    if (!expected) throw new Error(`tracery v${index}: the ${template.name} is traced whole at ${fitting.map((place) => place.corners.join(' ')).join('; ') || 'no place'}`);
    const sameCorner = ([column, row]: Crossing) => fitting[0].corners.some(([answerColumn, answerRow]) => answerColumn === column && answerRow === row);
    if (tracing.shapes.some((shape) => shape.length === fitting[0].corners.length && shape.every(sameCorner))) {
      throw new Error(`tracery v${index}: the ${template.name}'s answer is drawn as a shape of its own`);
    }
    fits[template.name] = fitting[0];
  }
  return { grooves, places, fits };
}
const WORKED: Worked[] = VARIANTS.map((tracing, index) => worked({ tracing, index }));

// ---------------------------------------------------------------------------------------------------------------------
// Parts.

/** A flat bar `width` wide and `high` deep, lying from `from` to `to` (metres, [x, z]), its middle `y` up. */
function barBetween({ from, to, width, high, y, options }: {
  from: [number, number]; to: [number, number]; width: number; high: number; y: number; options: NonNullable<Parameters<typeof part.box>[1]>;
}): PartDef {
  const alongX = to[0] - from[0], alongZ = to[1] - from[1];
  const length = trig.hypot(alongX, alongZ);
  return part.box([length, high, width], {
    ...options, at: [(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2], rot: [0, (trig.atan2(-alongZ, alongX) * 180) / Math.PI, 0],
  });
}

/** The grooves painted on the panel's face (its body's origin): the straight runs, capped, and the circles in short chords. */
function grooveParts({ tracing, grooves }: { tracing: Tracing; grooves: Grooves }): PartDef[] {
  const mark = { color: GROOVE_COLOR, unlined: true, visualOnly: true };
  const local = ({ cells: [column, row] }: { cells: [number, number] }): [number, number] => [(column - COLUMNS / 2) * CELL, (row - ROWS / 2) * CELL];
  const straight = grooves.runs.map(([from, to]) => {
    const [fromX, fromZ] = local({ cells: from }), [toX, toZ] = local({ cells: to });
    const length = trig.hypot(toX - fromX, toZ - fromZ), unitX = (toX - fromX) / length, unitZ = (toZ - fromZ) / length;
    const cap = GROOVE / 2;
    return barBetween({
      from: [fromX - unitX * cap, fromZ - unitZ * cap], to: [toX + unitX * cap, toZ + unitZ * cap], width: GROOVE, high: 0.002, y: -0.0002, options: mark,
    });
  });
  const round = tracing.circles.flatMap(({ at, radius }) => {
    const [middleX, middleZ] = local({ cells: at }), metres = radius * CELL, chords = Math.max(24, Math.round(radius * 20));
    return Array.from({ length: chords }, (_, index) => {
      const from = (2 * Math.PI * (index - 0.04)) / chords, to = (2 * Math.PI * (index + 1.04)) / chords;
      return barBetween({
        from: [middleX + metres * trig.cos(from), middleZ + metres * trig.sin(from)], to: [middleX + metres * trig.cos(to), middleZ + metres * trig.sin(to)],
        width: GROOVE, high: 0.002, y: -0.0002, options: mark,
      });
    });
  });
  return [...straight, ...round];
}

/** A template's parts about its origin, as it lies on the board: its bars, a boss at each corner, the knob, and its pegs. */
function templateParts({ corners }: { corners: Crossing[] }): PartDef[] {
  const metres = turnedCorners({ corners, quarters: 0 }).map(([x, z]) => [x * CELL, z * CELL] as [number, number]);
  const sides = sidesOf({ corners: metres });
  const bars = sides.map(([from, to]) => barBetween({ from, to, width: BAR, high: BAR_DEPTH, y: 0, options: {} }));
  // Drawn only: each solid part is a query whenever a put weighs a seat (see Sim.clear), and a template has hundreds.
  const bosses = metres.map(([x, z]) => part.cylinder(BAR / 2, BAR_DEPTH, { at: [x, 0, z], visualOnly: true }));
  // The knob on the front, at the middle of the longest side, so that the template has a face and a back.
  const sideLength = ({ side: [from, to] }: { side: [number, number][] }) => trig.hypot(to[0] - from[0], to[1] - from[1]);
  const longest = sides.reduce((best, side) => (sideLength({ side }) > sideLength({ side: best }) + 1e-9 ? side : best));
  const knob = part.cylinder(KNOB_RADIUS, KNOB_HIGH, { at: [(longest[0][0] + longest[1][0]) / 2, BAR_DEPTH / 2 + KNOB_HIGH / 2, (longest[0][1] + longest[1][1]) / 2] });
  const pegs = pegsOf({ corners: turnedCorners({ corners, quarters: 0 }) }).map(([x, z]) => part.cylinder(PEG_RADIUS, PEG, {
    at: [x * CELL, -BAR_DEPTH / 2 - PEG / 2, z * CELL], visualOnly: true,
  }));
  return [...bars, ...bosses, knob, ...pegs];
}

export default defineRoom<Tracing>({
  id: 'tracery',
  number: 279,
  title: 'Tracery',
  group: 'Turning and folding',
  abilities: ['spatial-cognition'],
  goal: 'Set each brass template flush into the carved panel.',
  notes: 'A template goes down only on its board or on the carved panel, face up. On the panel it goes square to the panel\'s sides with its corners on the grid the grooves are cut along, and stands on its pegs, but where every one of its edges runs along a groove: there its pegs drop in and it lies flush. A carried piece turns about the upright, and tilts or rolls over.',
  palette: 'sunroom',
  size: SIZE,
  spawn: { at: [0.1, -0.35], look: [0.05, 0.72, -1.5] },
  variants: VARIANTS,
  solution: (tracing): SolutionStep[] => {
    const { fits } = WORKED[VARIANTS.indexOf(tracing)];
    return TEMPLATES.flatMap(({ name }): SolutionStep[] => [
      { take: name },
      { put: name, at: onPanel({ cells: fits[name].middle, over: 0 }), rot: [0, 90 * fits[name].quarters, 0] },
    ]);
  },
  build(r, tracing) {
    const { grooves, places, fits } = WORKED[VARIANTS.indexOf(tracing)];

    // The banker: a thick top on four legs, a rail along each side low down and a shelf under it.
    r.body({
      name: 'banker', at: [BENCH_X, 0, BENCH_Z], fixed: true, color: WOOD,
      parts: [
        part.box(BENCH_SIZE, { at: [0, BENCH_TOP - BENCH_SIZE[1] / 2, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.08, BENCH_TOP - BENCH_SIZE[1], 0.08], {
          at: [sideX * (BENCH_SIZE[0] / 2 - 0.08), (BENCH_TOP - BENCH_SIZE[1]) / 2, sideZ * (BENCH_SIZE[2] / 2 - 0.08)], color: WOOD_DARK,
        }))),
        ...[-1, 1].map((sideZ) => part.box([BENCH_SIZE[0] - 0.24, 0.07, 0.04], { at: [0, 0.18, sideZ * (BENCH_SIZE[2] / 2 - 0.08)], color: WOOD_DARK })),
        part.box([BENCH_SIZE[0] - 0.24, 0.025, BENCH_SIZE[2] - 0.2], { at: [0, 0.23, 0], color: WOOD_DARK }),
      ],
    });

    // The panel: a slab of pale stone, its face carved with the variant's grooves.
    const panel = r.body({
      name: 'panel', at: [PANEL_X, FACE, PANEL_Z], fixed: true, color: STONE,
      parts: [
        part.box([COLUMNS * CELL + 2 * BORDER, SLAB, ROWS * CELL + 2 * BORDER], { at: [0, -SLAB / 2, 0] }),
        // A chamfer-coloured band round the slab's foot, so that its edge reads against the bench.
        part.box([COLUMNS * CELL + 2 * BORDER + 0.006, 0.012, ROWS * CELL + 2 * BORDER + 0.006], { at: [0, -SLAB + 0.006, 0], color: STONE_EDGE }),
        ...grooveParts({ tracing, grooves }),
      ],
    });

    // The templates' board, and a mallet and a chisel at the back of the bench.
    const board = r.body({
      name: 'board', at: [BOARD_X, BOARD_TOP - BOARD_SIZE[1] / 2, BENCH_Z], fixed: true, color: BOARD_WOOD,
      parts: [part.box(BOARD_SIZE)],
    });
    r.body({
      name: 'mallet', at: [BENCH_X + 0.92, BENCH_TOP + 0.045, BENCH_Z - 0.3], rot: [0, 30, 0], fixed: true, color: WOOD_DARK,
      parts: [part.cylinder(0.045, 0.13, { at: [0, 0, 0], rot: [90, 0, 0], color: '#b48a5e' }), part.cylinder(0.014, 0.24, { at: [0.12, -0.03, 0], rot: [0, 0, 90] })],
    });
    r.body({
      name: 'chisel', at: [BENCH_X + 0.62, BENCH_TOP + 0.01, BENCH_Z - 0.33], rot: [0, -12, 0], fixed: true, color: '#8f979c',
      parts: [part.box([0.16, 0.012, 0.016], { at: [0, 0, 0] }), part.cylinder(0.011, 0.1, { at: [-0.13, 0, 0], rot: [0, 0, 90], color: WOOD_DARK })],
    });

    // The templates, each on its place on the board, standing on its pegs.
    const templates = TEMPLATES.map(({ name, corners }, index) => {
      const home: Vec3 = [HOMES_X[index], BOARD_TOP + PROUD, BENCH_Z];
      const template: BodyRef = r.body({
        name, at: home, mass: 0.35, metal: true, carry: true, seatsOnly: 'strict', friction: 0.8, restitution: 0,
        linearDamping: 2, angularDamping: 2, parts: templateParts({ corners }),
      });
      // Its place on the board takes it back at any quarter turn.
      r.turnSeats({
        pieces: [template], body: board, turns: [0, 1, 2, 3].map((quarters) => [0, 90 * quarters, 0] as Vec3),
        name: ({ index: turn }) => `${name} on the board ${turn + 1}`, at: () => home, holding: ({ index: turn }) => turn === 0,
      });
      // On the panel, a seat at every place it can lie, at each quarter turn: standing on its pegs, held, at every one
      // but the place where its whole outline is traced, where it is let go and drops flush.
      for (let quarters = 0; quarters < 4; quarters++) {
        r.turnSeats({
          pieces: [template], body: panel, turns: [[0, 90 * quarters, 0]], places: places[name].filter((place) => place.quarters === quarters),
          name: ({ place }) => `${name} at ${place.middle.join(',')} ${90 * quarters}`, at: ({ place }) => onPanel({ cells: place.middle, over: PROUD }),
          fits: ({ place }) => place === fits[name],
        });
      }
      return template;
    });

    const flush = r.zone({
      name: 'flush in the panel', at: [PANEL_X, FACE + FLUSH, PANEL_Z], size: [COLUMNS * CELL + 0.04, 0.008, ROWS * CELL + 0.04], look: 'none',
    });
    r.goal(...templates.map((template) => flush.holds(template)));
  },
});
