//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Form board: five flat wooden pieces lying on a workshop bench, and beside them, on the bench, the square frame they
// were cut from, with a glass lid hinged along its back. Laid flat they fill the frame exactly, and the lid shuts.
//
// The frame is 40 cm square inside and 2.5 cm deep, a floor board and four sides of pale wood, on the right of the
// bench; its lid, a pane of glass 46 cm square in a dark wooden rim, is hinged on two brass knuckles along the frame's
// back and stands open, leaning back 105 degrees. On the left of the bench lie the five pieces, apart, each in its own
// colour: 2 cm thick, cut on a 10 cm grid from a 4 by 4 square, each of their squares drawn as a block of its own so a
// piece shows how many squares it has. A piece goes into the frame lying flat and square to its sides, on the grid; a
// click on the lid's grip swings it a third of the way shut, so three clicks shut it.
//
// The crux is mental tiling and turning flat shapes: work out how the five shapes fill the square, and lay each turned
// to fit. Two of the five pieces in each variant are not their own mirror image, and a flat piece turned over is its
// mirror image; one of the two lies on the bench turned over from how it goes in. So no tiling takes all five face up
// as they lie, and one of the two must be turned over (either: the tiling and its mirror image are both answers). Each
// dissection tiles the square in one way only, up to the square's own turns and mirror images, so there is no slack: a
// piece one square out, or turned the other way, leaves another proud. The search that shows it runs when the file is
// loaded (below), and the room is not built if it fails.
//
// The trap is laying the pieces as they lie, the largest first, without working out the tiling. Kept face up as they
// lie, the five never fill the frame: four of them go in 2,628, 3,756 and 4,776 ways (v0, v1, v2) that leave a hole of
// another shape than the fifth, and in only 8 that leave the fifth's mirror image, where it goes in turned over. A
// piece of five alone goes in 24, 32 and 24 ways, 8 of which begin a tiling. A piece that does not fit where it is
// aimed goes down loose there, on top of the others: it stands 1.5 cm proud, and the lid stops on it, at least 1.6
// degrees short of shut (1.3 cm at its front edge). Near the back row a wide piece is often refused instead (blocked:
// lifted clear it would meet the open lid and hinges).
//
// Variants: three dissections of the square, told apart by the pieces on the bench. Each picture runs row by row from
// the back of the frame, a letter a piece:
//   v0  BBCC / CCCE / DDEE / DDEA: a bar of two (yellow, B), an N of five (red, C), a square of four (purple, D), an S
//       of four (green, E) and a single square (orange, A). The N and the S each differ from their mirror image; the
//       S lies turned over, as a Z. The square of four goes in a corner in every tiling.
//   v1  EECC / BEEC / BEDD / BDDA: an F of five (red, E), an L of three (green, C), a bar of three (yellow, B), an S of
//       four (purple, D) and a single square. The F and the S have mirror images; the F lies turned over.
//   v2  BBED / CEED / CEDD / CEAD: a bar of two (yellow), a bar of three (green, C), an N of five (purple, E), a Y of
//       five (red, D) and a single square. The N and the Y have mirror images; the Y lies turned over.
// The goal, the frame, the lid and the count of pieces are the same in all three; the pieces' names are their colours,
// so each variant's solution is played on the others piece for piece: different shapes, it fills neither.
//
// How it is built:
// - The search. The 4 by 4 square can be cut into five connected pieces in 183,945 ways; they make 532 different sets
//   of five different shapes, and 70 of those sets tile the square in one way up to its symmetry (the eight turns and
//   mirror images of the one tiling, and no other). Every one of the 70 has a single square, and 19 of them two pieces
//   that are not their own mirror image (none has three). The variants are three of those 19; v1 and v2 are two of the
//   four others without a piece of six, sharing few pieces with v0 and with each other. At load the file lists, for
//   each piece, every place it can lie flat in the square (each outline it shows face up or turned over, at each
//   position), finds every tiling by exact cover, and checks that they are the picture's eight images and that each
//   needs some piece turned over from how it lies on the bench.
// - The pieces: a square-edged hull for each square (a box is drawn rounded), each set in 1.5 mm from the piece's
//   outline, so neighbours stand 3 mm apart and a piece 1.5 mm from the sides; the origin at the middle of the
//   piece's box, mid-thickness. 0.4 kg a square, heavier than wood, for the lid (below).
// - The seats: on the frame, one for every place each piece can lie flat in it, 97, 124 and 104 in the three variants.
//   Each takes only its piece, within 20 degrees of its turn or of any turn that brings the piece's squares onto
//   themselves (named, as orient's symmetry), and sets it square. So the S's places take the S face up and the Z's
//   (the S turned over) take it turned over; a seat compares turns, and these are all the turns. They are plain 'rest'
//   seats, so the frame holds a seated piece up by contact as it does a loose one (a seat's weld turns off contact with
//   the seat's body). A put goes into the nearest free seat that takes the piece as it is carried, within 6 cm of where
//   it is aimed, and where it is clear of the others; else down loose where aimed, so a piece that does not fit is laid
//   on top of the others, and one carried off square lies loose and off the grid until taken up again. The default 12
//   cm reaches the next place on the 10 cm grid: a piece aimed at a taken place goes into a free one beside it.
// - The lid: hinged to the knuckles, a fixed body of their own, not to the frame, so that it does not pass through the
//   frame's sides but rests on them shut (a jointed body does not collide with its partner). 0.8 kg, its motor 3 N m
//   (stiffness 800, damping 160), four stops 35 degrees apart, each click about 1.3 s. With a 2 kg lid at 12 N m and
//   0.15 kg squares, a single square laid on another piece would be pressed 7 mm into it, and the lid shut within 0.1
//   degrees (a contact gives as its lighter body).
// - The goal: the lid within half a degree of shut (its hinge's angle, as Sea chest judges its lid), and each piece's
//   middle inside the frame within 8 mm of lying flat on its floor, so a piece on top of another never counts.
//
// Why it is built so. 1) v0 has a bar of two, a square of four, an S of four and a single square: with those four, two
// sets of five tile the square one way, and only one with two pieces to turn over, v0, whose fifth is an N of five. 2)
// The pieces lie apart on the bench, not in a heap on a rack: in a heap some would hide others, and the variant is told
// apart by looking at them; and a piece lying tilted on another is carried off the 15 degree steps the seats take. 3)
// The frame is 2.5 cm deep: a piece on another then stands 1.5 cm proud, and the lid stops plainly short. 4) The pieces
// weigh more than wood and the lid less than glass, with a weak motor: a heavier lid on a light piece would press it
// into the one below and all but shut. 5) One way: with five different pieces, one tiling and its seven turns and
// mirror images, which the square's own symmetry makes the same tiling. 6) The distractors are the near misses above,
// counted rather than built: four pieces laid as they lie leaving the fifth's mirror image, and pieces that fit a
// corner and block the rest.
//
// No plan with one put a piece tiles two variants: they share at most their first one or two pieces. No piece put
// proud, 10 to 45 degrees off square, or face up where a piece must go turned over, then pushed and pulled, lets the
// lid past 103.3 degrees (shut is past 104.5): 10 and 15 degrees off seat square, as the seats' 20 allow; 21 and more,
// or face up, lie proud or are refused.
// Other ways in:
// - The pale copy does the turning, not the tiling. Over a hole it drops flat only when the piece is turned to fit, and
//   lies proud otherwise (in its own colours, not red), so which of its eight ways a piece goes, turned over or not, is
//   found for nothing by spinning it over the hole. It says nothing of whether a place leaves the rest fillable. The
//   copy is left open: the tiling is the room's idea, and the turn over is its smaller part. (Moulds and castings,
//   whose whole idea is the turn, closes the copy as Gauge plate does.)
// - In v0 the purple square of four seated a quarter turn round (carried at about 250 to 286 degrees) beside its
//   neighbours sits 9 mm high and tilted about 4 degrees; the lid presses it down and the goal is met. It is the same
//   square, so this is the answer, sitting badly.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

const CELL = 0.1; // the square is cut on a 10 cm grid
const SIDE = 4; // four cells each way: 40 cm square inside the frame
const INSIDE = SIDE * CELL;
const THICK = 0.02; // the pieces are 2 cm thick
const INSET = 0.0015; // a piece is set in this far from its cells' outline: 3 mm between neighbours, 1.5 from a side
const DEPTH = 0.025; // the frame's sides stand 2.5 cm above its floor, half a centimetre above a piece lying flat
const WALL = 0.03; // the frame's sides
const OUTSIDE = INSIDE + 2 * WALL;
const BOARD = 0.012; // the frame's floor board, on the bench
const BENCH_TOP = 0.8;
/** The middle of the frame's inside, on its floor. */
const FRAME: Vec3 = [0.45, BENCH_TOP + BOARD, -1.4];
const RIM = FRAME[1] + DEPTH;
const LID_OPEN = 105; // degrees the lid stands open, leaning back past upright
const LID_STOPS = 4;
const PANE = 0.006; // the lid's glass
const LID_MASS = 0.8, LID_FORCE = 3;
const CELL_MASS = 0.4; // kilograms a square
/** A seat catches a piece aimed within this of its point, short of the next place on the grid: it goes where aimed. */
const SEAT_RADIUS = 0.06;
const SIZE: Vec3 = [4, 2.6, 3.6];
const BENCH: Vec3 = [-0.1, BENCH_TOP, -1.46]; // the bench top's middle, its back against the back wall
const BENCH_SIZE: Vec3 = [1.7, 0.04, 0.66];
const WOOD = '#9c7a55', WOOD_DARK = '#7a5c3c', FRAME_WOOD = '#b38a5a', FRAME_FLOOR = '#d8c09a';

/** A cell of the square, [column, row]: columns from the left, rows from the back of the frame. */
type Cell = [number, number];

/** A piece of a dissection: its letter in the picture, and how it lies on the bench. */
interface Piece {
  letter: string;
  name: string;
  color: number;
  /** As it lies on the bench, from as it lies in the picture: turned over or not, then turned about the upright. */
  over: boolean;
  yaw: number;
  /** Where its middle lies on the bench, [x, z]. */
  bench: [number, number];
}
/** A dissection of the square into five pieces, and how they lie on the bench. */
interface Dissection {
  /** The square as its pieces tile it, row by row from the back of the frame, a letter for each piece. */
  picture: string[];
  pieces: Piece[];
}

const VARIANTS: Dissection[] = [
  // A single square, a bar of two, a square of four, an S of four and an N of five; the S lies turned over.
  {
    picture: ['BBCC', 'CCCE', 'DDEE', 'DDEA'],
    pieces: [
      { letter: 'C', name: 'red piece', color: 5, over: false, yaw: 180, bench: [-0.58, -1.6] },
      { letter: 'D', name: 'purple piece', color: 4, over: false, yaw: 0, bench: [-0.2, -1.6] },
      { letter: 'E', name: 'green piece', color: 2, over: true, yaw: 90, bench: [-0.6, -1.29] },
      { letter: 'B', name: 'yellow piece', color: 3, over: false, yaw: 90, bench: [-0.3, -1.29] },
      { letter: 'A', name: 'orange piece', color: 1, over: false, yaw: 0, bench: [-0.1, -1.28] },
    ],
  },
  // A single square, a bar of three, an L of three, an S of four and an F of five; the F lies turned over.
  {
    picture: ['EECC', 'BEEC', 'BEDD', 'BDDA'],
    pieces: [
      { letter: 'E', name: 'red piece', color: 5, over: true, yaw: 90, bench: [-0.62, -1.58] },
      { letter: 'D', name: 'purple piece', color: 4, over: false, yaw: 90, bench: [-0.27, -1.58] },
      { letter: 'C', name: 'green piece', color: 2, over: false, yaw: 180, bench: [-0.68, -1.28] },
      { letter: 'B', name: 'yellow piece', color: 3, over: false, yaw: 90, bench: [-0.37, -1.28] },
      { letter: 'A', name: 'orange piece', color: 1, over: false, yaw: 0, bench: [-0.1, -1.28] },
    ],
  },
  // A single square, a bar of two, a bar of three, a Y of five and an N of five; the Y lies turned over.
  {
    picture: ['BBED', 'CEED', 'CEDD', 'CEAD'],
    pieces: [
      { letter: 'D', name: 'red piece', color: 5, over: true, yaw: 90, bench: [-0.6, -1.6] },
      { letter: 'E', name: 'purple piece', color: 4, over: false, yaw: 270, bench: [-0.15, -1.6] },
      { letter: 'C', name: 'green piece', color: 2, over: false, yaw: 90, bench: [-0.65, -1.29] },
      { letter: 'B', name: 'yellow piece', color: 3, over: false, yaw: 90, bench: [-0.38, -1.29] },
      { letter: 'A', name: 'orange piece', color: 1, over: false, yaw: 0, bench: [-0.15, -1.28] },
    ],
  },
];

/** The cells of a piece in the picture. */
function cellsOf({ picture, letter }: { picture: string[]; letter: string }): Cell[] {
  return picture.flatMap((line, row) => [...line].flatMap((mark, column) => (mark === letter ? [[column, row] as Cell] : [])));
}

/** The middle of the cells' box, in cells from the square's back left corner. */
function middleOf({ cells }: { cells: Cell[] }): [number, number] {
  const columns = cells.map((cell) => cell[0]), rows = cells.map((cell) => cell[1]);
  return [(Math.min(...columns) + Math.max(...columns) + 1) / 2, (Math.min(...rows) + Math.max(...rows) + 1) / 2];
}

/** The eight turns that leave a flat piece lying flat: face up or turned over, then 0 to 3 quarter turns about the upright. */
const FLAT_TURNS: Vec3[] = [0, 180].flatMap((over) => [0, 90, 180, 270].map((yaw) => [over, yaw, 0] as Vec3));
const turnedOver = ({ turn }: { turn: Vec3 }) => turn[0] !== 0;

/** The middles of a piece's cells, from its own middle, in cells, [across, along] (x and z), it turned `turn`. */
function turnedCells({ cells, turn }: { cells: Cell[]; turn: Vec3 }): [number, number][] {
  const [middleColumn, middleRow] = middleOf({ cells });
  const rotation = quatFromEuler(turn);
  return cells.map(([column, row]) => {
    const turned = rotate(rotation, [column + 0.5 - middleColumn, 0, row + 0.5 - middleRow]);
    return [Math.round(turned[0] * 2) / 2 + 0, Math.round(turned[2] * 2) / 2 + 0];
  });
}
const shapeKey = ({ offsets }: { offsets: [number, number][] }) => offsets.map((offset) => offset.join(',')).sort().join(' ');

/** Where a piece can lie in the frame: the cells it fills, the turns that lay it so, and where its middle goes. */
interface Place { cells: Cell[]; mask: number; turns: Vec3[]; middle: [number, number] }

/** Every place a piece can lie flat in the square, one for each distinct outline and position. */
function placesOf({ cells }: { cells: Cell[] }): Place[] {
  const outlines = new Map<string, { offsets: [number, number][]; turns: Vec3[] }>();
  for (const turn of FLAT_TURNS) {
    const offsets = turnedCells({ cells, turn });
    const key = shapeKey({ offsets });
    const outline = outlines.get(key);
    if (outline) outline.turns.push(turn);
    else outlines.set(key, { offsets, turns: [turn] });
  }
  const places: Place[] = [];
  for (const { offsets, turns } of outlines.values()) {
    const width = Math.max(...offsets.map((offset) => offset[0])) - Math.min(...offsets.map((offset) => offset[0])) + 1;
    const depth = Math.max(...offsets.map((offset) => offset[1])) - Math.min(...offsets.map((offset) => offset[1])) + 1;
    for (let middleColumn = width / 2; middleColumn <= SIDE - width / 2; middleColumn++) {
      for (let middleRow = depth / 2; middleRow <= SIDE - depth / 2; middleRow++) {
        const placed = offsets.map(([across, along]) => [middleColumn + across - 0.5, middleRow + along - 0.5] as Cell);
        const mask = placed.reduce((bits, [column, row]) => bits | (1 << (row * SIDE + column)), 0);
        places.push({ cells: placed, mask, turns, middle: [middleColumn, middleRow] });
      }
    }
  }
  return places;
}

/** The turns (other than none) that bring a piece onto itself: a seat's symmetry. */
const symmetryOf = ({ cells }: { cells: Cell[] }): Vec3[] => FLAT_TURNS.slice(1)
  .filter((turn) => shapeKey({ offsets: turnedCells({ cells, turn }) }) === shapeKey({ offsets: turnedCells({ cells, turn: [0, 0, 0] }) }));

/** Every tiling of the square by the dissection's pieces, each laid flat any way round: for each piece, its place. */
function tilings({ dissection }: { dissection: Dissection }): Place[][] {
  const options = dissection.pieces.map((piece) => placesOf({ cells: cellsOf({ picture: dissection.picture, letter: piece.letter }) }));
  const full = (1 << (SIDE * SIDE)) - 1;
  const found: Place[][] = [];
  const chosen: (Place | null)[] = dissection.pieces.map(() => null);
  // Cover the first empty cell with each piece not yet laid that can lie over it, and go on.
  const fill = ({ used }: { used: number }): void => {
    if (used === full) { found.push(chosen.map((place) => place!)); return; }
    let first = 0;
    while (used & (1 << first)) first++;
    options.forEach((places, index) => {
      if (chosen[index]) return;
      for (const place of places) {
        if (!(place.mask & (1 << first)) || place.mask & used) continue;
        chosen[index] = place;
        fill({ used: used | place.mask });
        chosen[index] = null;
      }
    });
  };
  fill({ used: 0 });
  return found;
}

/** A tiling drawn as a picture, rows joined by slashes. */
function drawn({ dissection, tiling }: { dissection: Dissection; tiling: Place[] }): string {
  const rows = Array.from({ length: SIDE }, () => Array(SIDE).fill('.'));
  tiling.forEach((place, index) => place.cells.forEach(([column, row]) => { rows[row][column] = dissection.pieces[index].letter; }));
  return rows.map((row) => row.join('')).join('/');
}
/** The picture turned and mirrored by each of the square's eight symmetries, drawn as `drawn` draws a tiling. */
function images({ picture }: { picture: string[] }): Set<string> {
  const at = (column: number, row: number) => picture[row][column];
  const last = SIDE - 1;
  const symmetries: ((column: number, row: number) => string)[] = [
    (column, row) => at(column, row), (column, row) => at(row, last - column),
    (column, row) => at(last - column, last - row), (column, row) => at(last - row, column),
    (column, row) => at(last - column, row), (column, row) => at(column, last - row),
    (column, row) => at(row, column), (column, row) => at(last - row, last - column),
  ];
  return new Set(symmetries.map((symmetry) => Array.from({ length: SIDE }, (_, row) =>
    Array.from({ length: SIDE }, (_, column) => symmetry(column, row)).join('')).join('/')));
}

// Each dissection tiles the square in one way, up to the square's own symmetry, and no tiling lets every piece go in
// face up as it lies on the bench: the search over every place each piece can lie, turned over or not, finds exactly
// the eight turns and mirror images of the picture, and in each some piece must be turned over.
for (const [index, dissection] of VARIANTS.entries()) {
  const found = tilings({ dissection }), expected = images({ picture: dissection.picture });
  if (found.length !== expected.size || found.some((tiling) => !expected.has(drawn({ dissection, tiling })))) {
    throw new Error(`form-board v${index}: ${found.length} tilings, not the ${expected.size} turns of the picture`);
  }
  const asTheyLie = found.filter((tiling) => tiling.every((place, piece) =>
    place.turns.some((turn) => turnedOver({ turn }) === dissection.pieces[piece].over)));
  if (asTheyLie.length) throw new Error(`form-board v${index}: ${drawn({ dissection, tiling: asTheyLie[0] })} needs no piece turned over`);
}

/** Where a piece's middle goes lying flat in the frame, its middle `middle` cells from the frame's back left corner. */
const seatPoint = ({ middle }: { middle: [number, number] }): Vec3 =>
  [FRAME[0] + (middle[0] - SIDE / 2) * CELL, FRAME[1] + THICK / 2, FRAME[2] + (middle[1] - SIDE / 2) * CELL];

/** A flat piece's solid: a square-edged block for each cell, each set in from the piece's outline by INSET. */
function pieceParts({ cells }: { cells: Cell[] }): PartDef[] {
  const [middleColumn, middleRow] = middleOf({ cells });
  const has = (column: number, row: number) => cells.some((cell) => cell[0] === column && cell[1] === row);
  return cells.map(([column, row]) => {
    const west = (column - middleColumn) * CELL + (has(column - 1, row) ? 0 : INSET);
    const east = (column + 1 - middleColumn) * CELL - (has(column + 1, row) ? 0 : INSET);
    const back = (row - middleRow) * CELL + (has(column, row - 1) ? 0 : INSET);
    const front = (row + 1 - middleRow) * CELL - (has(column, row + 1) ? 0 : INSET);
    const corners: Vec3[] = [];
    for (const x of [west, east]) for (const y of [-THICK / 2, THICK / 2]) for (const z of [back, front]) corners.push([x, y, z]);
    return part.hull(corners);
  });
}

export default defineRoom<Dissection>({
  id: 'form-board',
  number: 253,
  title: 'Form board',
  group: 'Turning and folding',
  abilities: ['spatial-cognition'],
  goal: 'Lay the five pieces flat in the frame and shut its lid.',
  notes: 'The pieces lie in the frame square to its sides, each on the 10 cm squares it is cut on. The lid stops on anything standing above the frame\'s sides. A carried piece turns about the upright, and tilts or rolls over onto its other face.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [-0.15, -0.45], look: [-0.1, 0.8, -1.45] },
  variants: VARIANTS,
  solution: (dissection): SolutionStep[] => [
    ...dissection.pieces.flatMap((piece): SolutionStep[] => {
      const cells = cellsOf({ picture: dissection.picture, letter: piece.letter });
      return [{ take: piece.name }, { put: piece.name, at: seatPoint({ middle: middleOf({ cells }) }), rot: [0, 0, 0] }];
    }),
    { click: 'lid', times: LID_STOPS - 1 },
  ],
  build(r, dissection) {
    // The bench, along the back wall.
    r.body({
      name: 'bench', at: [BENCH[0], 0, BENCH[2]], fixed: true, color: WOOD,
      parts: [
        part.box(BENCH_SIZE, { at: [0, BENCH_TOP - BENCH_SIZE[1] / 2, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.06, BENCH_TOP - BENCH_SIZE[1], 0.06], {
          at: [sideX * (BENCH_SIZE[0] / 2 - 0.06), (BENCH_TOP - BENCH_SIZE[1]) / 2, sideZ * (BENCH_SIZE[2] / 2 - 0.06)], color: WOOD_DARK,
        }))),
        ...[-1, 1].map((sideZ) => part.box([BENCH_SIZE[0] - 0.12, 0.04, 0.03], { at: [0, 0.15, sideZ * (BENCH_SIZE[2] / 2 - 0.06)], color: WOOD_DARK })),
      ],
    });

    // The frame: a floor board and four sides, 40 cm square and 2.5 cm deep inside.
    const frame = r.body({
      name: 'frame', at: [FRAME[0], 0, FRAME[2]], fixed: true, color: FRAME_WOOD,
      parts: [
        part.box([OUTSIDE, BOARD, OUTSIDE], { at: [0, BENCH_TOP + BOARD / 2, 0], color: FRAME_FLOOR }),
        ...[-1, 1].map((side) => part.box([WALL, DEPTH, OUTSIDE], { at: [side * (INSIDE + WALL) / 2, RIM - DEPTH / 2, 0] })),
        ...[-1, 1].map((side) => part.box([INSIDE, DEPTH, WALL], { at: [0, RIM - DEPTH / 2, side * (INSIDE + WALL) / 2] })),
      ],
    });

    // The glass lid, hinged along the frame's back at its rim, built standing open; its own frame is the lid shut. It
    // is hinged to a pair of brass knuckles of their own, so that it rests on the frame's sides when shut.
    const hingeAt: Vec3 = [FRAME[0], RIM, FRAME[2] - OUTSIDE / 2];
    const knuckles = r.body({
      name: 'lid hinges', at: hingeAt, fixed: true, metal: true,
      parts: [-1, 1].map((side) => part.cylinder(0.006, 0.06, { at: [side * (OUTSIDE / 2 - 0.06), 0, -0.004], rot: [0, 0, 90] })),
    });
    const lid = r.body({
      name: 'lid', at: hingeAt, rot: [-LID_OPEN, 0, 0], mass: LID_MASS, color: WOOD_DARK, angularDamping: 0.5,
      parts: [
        part.box([OUTSIDE, PANE, OUTSIDE], { at: [0, PANE / 2, OUTSIDE / 2], clear: true }),
        ...[-1, 1].map((side) => part.box([0.025, 0.01, OUTSIDE], { at: [side * (OUTSIDE / 2 - 0.0125), PANE + 0.005, OUTSIDE / 2] })),
        ...[0, 1].map((end) => part.box([OUTSIDE - 0.05, 0.01, 0.025], { at: [0, PANE + 0.005, 0.0125 + end * (OUTSIDE - 0.025)] })),
      ],
    });
    const hinge = r.hinge(knuckles, lid, {
      at: hingeAt, axis: [1, 0, 0],
      stops: Array.from({ length: LID_STOPS }, (_, stop) => (stop * LID_OPEN * Math.PI) / (180 * (LID_STOPS - 1))),
      stiffness: 800, damping: 160, maxForce: LID_FORCE,
      handle: { name: 'lid', at: [0, PANE + 0.01, OUTSIDE], normal: [0, 0, 1], look: 'grip' },
    });

    // The pieces, lying flat on the bench, and a seat in the frame for every place each can lie flat.
    const pieces: BodyRef[] = dissection.pieces.map((piece) => {
      const cells = cellsOf({ picture: dissection.picture, letter: piece.letter });
      const body = r.body({
        name: piece.name, at: [piece.bench[0], BENCH_TOP + THICK / 2 + 0.001, piece.bench[1]], rot: [piece.over ? 180 : 0, piece.yaw, 0],
        mass: CELL_MASS * cells.length, color: piece.color, carry: true, friction: 0.6, restitution: 0, linearDamping: 0.3, angularDamping: 0.6,
        parts: pieceParts({ cells }),
      });
      const symmetry = symmetryOf({ cells });
      for (const place of placesOf({ cells })) {
        r.seat({
          name: `${piece.name} at ${place.middle.join(',')} ${place.turns[0].join(',')}`, body: frame, at: seatPoint({ middle: place.middle }),
          rot: place.turns[0], accepts: [body], radius: SEAT_RADIUS, orient: { tolerance: 20, symmetry },
        });
      }
      return body;
    });

    const inside = r.zone({ name: 'frame inside', at: [FRAME[0], FRAME[1] + THICK / 2, FRAME[2]], size: [INSIDE, 0.016, INSIDE], look: 'none' });
    // Shut: within half a degree of its last stop, where it rests on the frame's sides. A piece standing proud holds it
    // at least 1.6 degrees short.
    const shut: Check = (state) => state.jointPosition(hinge.id) > ((LID_OPEN - 0.5) * Math.PI) / 180;
    r.goal(shut, ...pieces.map((body) => inside.holds(body)));
  },
});
