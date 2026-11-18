//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sorter's bench: a sorting bench in a seed merchant's. Two open crates stand on a long bench against the back wall,
// each holding six wooden pieces already sorted by some rule, and six more lie on the bench between them, in front of a
// spring balance. The goal: "Put each piece on the bench into the crate it belongs in."
//
// The scene. A room 6.4 by 5 m. The bench is 3.6 m long and 0.9 m deep, its top of pale scrubbed wood 80 cm up. At
// either end of it stands a shallow slatted crate, 1.07 by 0.63 m, its sides 4.5 cm high, so that what lies in it is
// seen from across the room. In the middle, at the back, the spring balance: an iron post to the left of a brass pan
// (34 by 28 cm, a low rim) that hangs by a bail from a coil spring under the post's arm, and on the hook an iron
// pointer reaching right to a cream board banded every 2 cm down from where the empty pan's pointer stands, a dark line
// every fifth band. The six on the bench lie in two rows of three in front of the balance. Shelves of seed jars and
// tins above, and sacks on the floor, are dressing, fixed.
//
// The pieces vary in colour (ochre, blue), size (small, 15.5 cm long and 9 wide; large, 22 by 13) and shape (a block,
// 6.5 or 9 cm high; a ridge, a three-sided bar lying on its broad face, 7.8 or 11 cm to its ridge). Each crate holds
// three of each size and three of each shape, and five of the left crate's six are ochre and five of the right's blue:
// size and shape sort nothing, colour sorts ten of the twelve. The six on the bench are three of each colour, size and
// shape. Every piece can be taken up, turned in the hand and set down again, the examples too; there are no seats, and
// nothing is clicked. Each lies flat on its underside, which no eye in the room sees (the robot's eye is 1.6 m up).
//
// The crux: induction of a concept from positive and negative examples, where the feature that decides is
// found only by handling. Take the examples up, turn them over or weigh them, find what holds of every piece in one
// crate and of none in the other, and sort the six by it. The box: that what sorts them is what can be seen from where
// they lie. The trap: sorting by colour, which the examples nearly bear out, five of six; it puts two of the six in the
// wrong crate in v0 and four in v1 and v2. The distractors: colour, nearly; size and shape, evenly split.
//
// Variants: what sorts them, every piece in the left crate having it and none in the right; and so where each of the
// six goes. The six, left to right, back row first: ochre small block, blue large ridge, ochre large block, blue small
// ridge, ochre small ridge, blue large block.
//   v0  a hole bored up into the underside, toward one end (a dark round 4.2 or 5.8 cm across), against none: the six
//       go left, left, right, right, left, right.
//   v1  hollow, against solid: a hollow piece weighs a third of a solid one of its size and shape, which the balance
//       shows; no piece has a mark: right, left, left, left, right, right.
//   v2  a stopped groove along the middle of the underside, against one across it toward one end; every piece has one:
//       left, right, right, left, right, left.
// The pieces' colours, sizes, shapes and places, the crates, the balance, the goal and the notes are the same in all
// three, and each sends three of the six each way. Any two variants send four of the six to different crates, two swaps
// apart, so no variant's sorting opens another and none is a single swap from another's. None is sorted by
// colour, size or shape: the colour sort (ochre to the left, as the crates have it) is two, four and four pieces off
// them, and a sort by size or by shape, either way round, two or four off each. A variant is told apart by handling:
// the undersides (holes on half the pieces, grooves on all, or nothing), and the balance.
//
// v1 is relational. The pan sinks 14 cm for each kilogram in it; for a solid piece and a hollow one it sinks (cm):
// small ridge 3.8 and 1.3, small block 6.4 and 2.1, large ridge 11.0 and 3.7, large block 18.0 and 6.0. Each piece in
// the left crate reads a third of its twin in the right; but weight alone does not sort, since a hollow large piece
// reads about as a solid small one of its shape (3.7 against 3.8, 6.0 against 6.4). On the bench, the first (a solid
// small block) and the third (a hollow large block) both read about 6 cm and go to different crates, as do the second
// (hollow large ridge) and the fifth (solid small ridge) at about 3.7. So the rule is light for its size and shape,
// which is what hollow is, and a sorter by weight alone gets v1 wrong. In v0 and v2 every piece is solid, and the
// balance shows only size and shape.
//
// What a piece turned in the hand shows. The carried piece is drawn only as its pale copy, where it would land: paled
// and 45% opaque. Turned over (two quarter tilts, Shift-T twice, or the agent's
// stilt_piece_forward twice) and aimed at the bench top, the copy shows a hole as a darker round with an inked rim, and
// a groove as a darker strip: from the robot standing at the bench, readable but faint. Set down turned over, the
// piece itself shows them plainly, a black
// round or strip on ochre or blue (a ridge set down so falls onto a sloping face, its underside toward the player).
// Unturned, the copy can show its underside's mark too (below). The hole and the groove across
// stand 24% of the piece's length off its middle, because the crosshair stands over the middle of the copy of a piece
// aimed at a flat top, and its ring hid a hole there.
//
// How it is built:
// - The marks are drawn parts (visualOnly), inked, 2 mm thick, set 1.8 mm proud of the underside, all within the
//   piece's footprint. A piece rests on its solid part, so its mark lies inside whatever it rests on (a crate's floor,
//   the bench, the pan's floor, another piece) and is hidden. No hole or groove is built of solid parts: a piece of
//   several parts is inked along the seams between them on its top and sides, which would tell a holed piece at a
//   glance.
// - Masses: solid wood at 500 kg/m3 (0.27 to 1.29 kg), hollow a third of that. The pan, 0.3 kg, is on a passive slide,
//   up and down, 22.5 cm down to its stop and 4 mm up, damped (friction 4); it hangs on r.spring from the arm,
//   stiffness g / 0.14 m (70 N/m), its rest length short of the built length by the empty pan's stretch, so the empty
//   pan hangs where it is built and its pointer at the board's top. The heaviest piece settles within 2.6 s, the
//   lightest in 0.7.
// - The goal: every one of the eighteen with its centre in its crate's zone (the crate's inside, 44 cm high), the
//   examples too. The zones are not drawn: the crates show where.
// - The file checks, as it loads, that each variant sends three each way, that any two differ on four of the six, that
//   none is a colour, size or shape sort, the crates' counts of colours, sizes and shapes, and that the places the
//   solution puts the six into are free.
//
// Why it is built so:
// 1) Hollow is light for its size and shape, not light: two sizes and two shapes make the pieces' volumes span 4.7 to
//    1, so a wooden shell light enough to keep every hollow piece under every solid one would weigh under a fifth of
//    its solid twin. A third keeps the twins three times apart on the board (2.5 cm or more), and makes v1 a relation
//    to find, as above.
// 2) The hole stands toward one end of the underside, and the groove across too, for the pale copy (above).
// 3) The numbers: pieces 15.5 and 22 cm long, so that the pale copy turned over shows its mark at a readable size;
//    shallow crates with 4.5 cm sides, so that their front walls do not hide their pieces from across the room; the
//    bench top pale, against which the see-through copy's dark mark reads.
// 4) No third crate.
// 5) Labelled induction and experimentation: the rule found from examples, and the feature that decides
//    found by handling and weighing.
//
// Known:
// - A player who has played all three tells the variant from the first underside seen (a hole or none, a groove, or a
//   blank that the balance must then settle) and then knows the six's crates from their places. That is the variant
//   told apart by handling, as the rules have it; the six still have to be looked under or weighed one by one by anyone
//   who has not kept the three answers.
// - A sorting two swaps off another variant's opens nothing.
// - A piece left in a crate turned over, or stacked on another, still counts: the zones judge only where its middle is.
// - Weighing in the harness: how many frames an agent is sent after a put on the pan grows with the piece's weight. It
//   is the weighing itself.
//
// v1 by weight alone fails: no single cut-off sorts the examples, since the left crate's hollow large block
// (6.0 cm) outweighs the right's solid small ridges (3.8). No other rule sorts the six in any variant: in v1, a weight
// cut-off for each size, or for each shape, sorts them as hollow does. Known, and left:
// - The pale copy shows a mark unturned. It is 45% see-through, and each mark is a mesh of its own that can draw before
//   the piece's body, so a piece taken and aimed at the bench from in front, unturned, shows the hole as a dark oval
//   and the groove across as a dark strip (the groove along faintly), at the angle a piece is picked up at, since every
//   mark stands toward the piece's +x end; a half turn about the vertical and it mostly does not. It still takes
//   handling and the rule, so turning over becomes
//   optional, not the crux skipped. Closing it would be a change to how the view draws a pale copy's marks, not to the
//   room.
// - Specks of at most 30 pixels where a mark bleeds through a piece's edge: too small to use.

import { defineRoom, part, type BodyRef, type ZoneRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

const ROOM_SIZE: Vec3 = [6.4, 3, 5];
const GRAVITY = 9.81;

// The bench, along the back wall.
const BENCH_TOP = 0.8, BENCH_LENGTH = 3.6, BENCH_DEPTH = 0.9, BENCH_THICK = 0.04;
const BENCH_BACK = -ROOM_SIZE[2] / 2 + 0.05;
const BENCH_Z = BENCH_BACK + BENCH_DEPTH / 2;

// The two crates on the bench, shallow and open: a floor board and four low sides.
const CRATE_WIDTH = 1.07, CRATE_DEPTH = 0.63, CRATE_FLOOR = 0.02, CRATE_SIDE = 0.045, CRATE_WALL = 0.015;
const CRATE_X = 1.2, CRATE_Z = BENCH_BACK + 0.03 + CRATE_DEPTH / 2;
const CRATE_INSIDE_FLOOR = BENCH_TOP + CRATE_FLOOR;
const INSIDE_WIDTH = CRATE_WIDTH - 2 * CRATE_WALL, INSIDE_DEPTH = CRATE_DEPTH - 2 * CRATE_WALL;
/** A crate's inside is laid out, for building and for the solution, as four columns by three rows of places. */
const COLUMNS = 4, ROWS = 3;

// The pieces: two sizes, two shapes, two colours.
type Size = 'small' | 'large';
type Shape = 'block' | 'ridge';
type Colour = 'ochre' | 'blue';
const COLOURS: Record<Colour, string> = { ochre: '#d9a441', blue: '#5b82bd' };
/** A piece's length (x), width (z), and height: a block's, and a ridge's to its ridge. */
const DIMENSIONS: Record<Size, { length: number; width: number; block: number; ridge: number }> = {
  small: { length: 0.155, width: 0.09, block: 0.065, ridge: 0.078 },
  large: { length: 0.22, width: 0.13, block: 0.09, ridge: 0.11 },
};
/** Solid wood, and what a hollow piece weighs against a solid one of its size and shape. */
const SOLID_DENSITY = 500, HOLLOW_SHARE = 1 / 3;
const MARK = '#120c08';

// The spring balance, on the bench between the crates: a pan hung on a spring from a gallows, its post to the left,
// and a pointer on its hanger against a banded board to the right.
const BALANCE_X = 0, SPRING_Z = BENCH_BACK + 0.32, POST_X = BALANCE_X - 0.26;
const ARM_Y = 1.78, POST_SIZE = 0.045;
/** The pan: its floor's middle, how wide (x) and deep (z), its rim, its mass. */
const PAN_Y = 1.07, PAN_WIDTH = 0.34, PAN_DEPTH = 0.28, PAN_FLOOR = 0.012, PAN_RIM = 0.022, PAN_KG = 0.3;
/** The hook the pan's bail hangs from, above the pan's floor, and the spring's two ends. */
const HOOK_ABOVE = 0.33;
const SPRING_TOP: Vec3 = [BALANCE_X, ARM_Y - 0.02, SPRING_Z];
const SPRING_FOOT: Vec3 = [BALANCE_X, PAN_Y + HOOK_ABOVE, SPRING_Z];
/** How far the pan sinks for each kilogram in it (metres), and so the spring's stiffness. */
const SINK_PER_KG = 0.14;
const SPRING_STIFFNESS = GRAVITY / SINK_PER_KG;
/** How far the pan may sink, to its stop, and the slide's damping. */
const PAN_TRAVEL = 0.225, PAN_DAMPING = 4;
/** The board the pointer reads against, to the right of the hanger, banded every 2 cm (a seventh of a kilogram). */
const BOARD_X = BALANCE_X + 0.27, BOARD_WIDTH = 0.1, BAND = 0.02, BANDS = 12;
const POINTER_REACH = BOARD_X - BOARD_WIDTH / 2 + 0.03 - BALANCE_X;

// Where the six pieces lie on the bench, in two rows of three in front of the balance, left to right, back row first.
const BENCH_FRONT = BENCH_BACK + BENCH_DEPTH;
const BENCH_PLACES: [number, number][] = [-1, 0, 1].map((column): [number, number] => [column * 0.3, BENCH_FRONT - 0.34])
  .concat([-1, 0, 1].map((column): [number, number] => [column * 0.3, BENCH_FRONT - 0.14]));

const WOOD = '#9c7a55', WOOD_DARK = '#7a5c3c', BENCH_WOOD = '#e2d2ae', CRATE_WOOD = '#c9a878', IRON = '#4a4d55', BRASS = '#c99a45';
const CREAM = '#efe8d8', TAN = '#cdb58c', RED = '#c8463a', CANVAS = '#cdb68c';

type Crate = 'left' | 'right';
/** A piece as it is seen: its colour, size and shape. */
interface Look { colour: Colour; size: Size; shape: Shape }
const look = ({ colour, size, shape }: Look): Look => ({ colour, size, shape });

/**
 * The examples: each crate's six, by the place (column, row; rows from the back) each lies in and its turn (degrees).
 * Five of each crate's six share a colour, ochre on the left and blue on the right, and each crate has three of each
 * size and three of each shape.
 */
const EXAMPLES: Record<Crate, { look: Look; column: number; row: number; turn: number }[]> = {
  left: [
    { look: look({ colour: 'ochre', size: 'small', shape: 'block' }), column: 0, row: 0, turn: 7 },
    { look: look({ colour: 'ochre', size: 'large', shape: 'ridge' }), column: 2, row: 0, turn: -9 },
    { look: look({ colour: 'blue', size: 'large', shape: 'ridge' }), column: 1, row: 1, turn: 4 },
    { look: look({ colour: 'ochre', size: 'small', shape: 'ridge' }), column: 3, row: 1, turn: -12 },
    { look: look({ colour: 'ochre', size: 'large', shape: 'block' }), column: 0, row: 2, turn: -5 },
    { look: look({ colour: 'ochre', size: 'small', shape: 'block' }), column: 2, row: 2, turn: 11 },
  ],
  right: [
    { look: look({ colour: 'blue', size: 'large', shape: 'block' }), column: 1, row: 0, turn: -6 },
    { look: look({ colour: 'blue', size: 'small', shape: 'ridge' }), column: 3, row: 0, turn: 10 },
    { look: look({ colour: 'blue', size: 'small', shape: 'block' }), column: 0, row: 1, turn: -11 },
    { look: look({ colour: 'ochre', size: 'small', shape: 'ridge' }), column: 2, row: 1, turn: 6 },
    { look: look({ colour: 'blue', size: 'large', shape: 'ridge' }), column: 1, row: 2, turn: 9 },
    { look: look({ colour: 'blue', size: 'large', shape: 'block' }), column: 3, row: 2, turn: -4 },
  ],
};
/** The six on the bench, left to right, the back row first: three of each colour, size and shape. */
const BENCH_PIECES: { look: Look; turn: number }[] = [
  { look: look({ colour: 'ochre', size: 'small', shape: 'block' }), turn: 5 },
  { look: look({ colour: 'blue', size: 'large', shape: 'ridge' }), turn: -8 },
  { look: look({ colour: 'ochre', size: 'large', shape: 'block' }), turn: 3 },
  { look: look({ colour: 'blue', size: 'small', shape: 'ridge' }), turn: 9 },
  { look: look({ colour: 'ochre', size: 'small', shape: 'ridge' }), turn: -6 },
  { look: look({ colour: 'blue', size: 'large', shape: 'block' }), turn: -3 },
];

/**
 * What sorts the pieces: in the left crate every piece has it and in the right none does. A hole bored up into the
 * underside (against none); hollow, and so light for its size (against solid); a groove along the underside (against
 * one across it).
 */
type Feature = 'hole' | 'hollow' | 'groove';
interface Variant {
  feature: Feature;
  /** The crate each of the bench's six belongs in, left to right along the bench. */
  bench: Crate[];
}
const LEFT: Crate = 'left', RIGHT: Crate = 'right';
const VARIANTS: Variant[] = [
  { feature: 'hole', bench: [LEFT, LEFT, RIGHT, RIGHT, LEFT, RIGHT] },
  { feature: 'hollow', bench: [RIGHT, LEFT, LEFT, LEFT, RIGHT, RIGHT] },
  { feature: 'groove', bench: [LEFT, RIGHT, RIGHT, LEFT, RIGHT, LEFT] },
];
/** The places in each crate the solution puts the bench's pieces into, in turn: free of the examples. */
const FREE_PLACES: Record<Crate, [number, number][]> = {
  left: [[1, 2], [3, 2], [0, 1]],
  right: [[0, 2], [2, 2], [1, 1]],
};

// Checked as the file loads: each variant sends three of the six each way; any two variants differ on four of the six,
// so neither's sorting comes within a piece of the other's; and no variant is sorted by colour, size or shape.
const differences = ({ first, second }: { first: Crate[]; second: Crate[] }) => first.filter((crate, index) => crate !== second[index]).length;
const sortedBy = ({ attribute }: { attribute: keyof Look }) => {
  const firstValue = BENCH_PIECES[0].look[attribute];
  return BENCH_PIECES.map((piece): Crate => (piece.look[attribute] === firstValue ? LEFT : RIGHT));
};
for (const [index, variant] of VARIANTS.entries()) {
  if (variant.bench.filter((crate) => crate === LEFT).length !== 3) throw new Error(`sorters-bench v${index}: three of the six go in each crate`);
  for (const attribute of ['colour', 'size', 'shape'] as const) {
    if (differences({ first: variant.bench, second: sortedBy({ attribute }) }) % 6 === 0) throw new Error(`sorters-bench v${index} is sorted by ${attribute}`);
  }
  for (const [other, otherVariant] of VARIANTS.entries()) {
    if (other > index && differences({ first: variant.bench, second: otherVariant.bench }) < 4) throw new Error(`sorters-bench v${index} and v${other} sort alike`);
  }
}
for (const crate of [LEFT, RIGHT]) {
  const examples = EXAMPLES[crate];
  const majority = crate === LEFT ? 'ochre' : 'blue';
  if (examples.filter((example) => example.look.colour === majority).length !== 5) throw new Error(`sorters-bench: five of the ${crate} crate's six are ${majority}`);
  for (const [attribute, value] of [['size', 'small'], ['shape', 'block']] as const) {
    if (examples.filter((example) => example.look[attribute] === value).length !== 3) throw new Error(`sorters-bench: the ${crate} crate's ${attribute}s split three and three`);
  }
  const taken = new Set(examples.map((example) => `${example.column},${example.row}`));
  if (FREE_PLACES[crate].some(([column, row]) => taken.has(`${column},${row}`))) throw new Error(`sorters-bench: a free place in the ${crate} crate is taken`);
}

/** The middle of a place in a crate, on its floor. */
const placeAt = ({ crate, column, row }: { crate: Crate; column: number; row: number }): Vec3 => {
  const crateX = crate === LEFT ? -CRATE_X : CRATE_X;
  return [
    crateX - INSIDE_WIDTH / 2 + (column + 0.5) * (INSIDE_WIDTH / COLUMNS),
    CRATE_INSIDE_FLOOR,
    CRATE_Z - INSIDE_DEPTH / 2 + (row + 0.5) * (INSIDE_DEPTH / ROWS),
  ];
};

const heightOf = ({ size, shape }: { size: Size; shape: Shape }) => DIMENSIONS[size][shape];
/** What a piece weighs: solid wood, or a third of that hollow. */
const massOf = ({ size, shape, hollow }: { size: Size; shape: Shape; hollow: boolean }) => {
  const { length, width } = DIMENSIONS[size];
  const volume = length * width * heightOf({ size, shape }) * (shape === 'ridge' ? 0.5 : 1);
  return volume * SOLID_DENSITY * (hollow ? HOLLOW_SHARE : 1);
};

/**
 * A piece's parts, its origin at the middle of its box: a block, or a ridge (a three-sided bar lying on its broad
 * face, its ridge along its length); and on its underside, drawn, a hole's dark mouth or a stopped groove.
 */
const pieceParts = ({ size, shape, colour, underside }: Look & { underside: 'hole' | 'along' | 'across' | 'plain' }): PartDef[] => {
  const { length, width } = DIMENSIONS[size];
  const height = heightOf({ size, shape });
  const halfLength = length / 2, halfWidth = width / 2, halfHeight = height / 2;
  const body: PartDef = shape === 'block'
    ? part.box([length, height, width])
    : part.hull([
      [-halfLength, -halfHeight, -halfWidth], [halfLength, -halfHeight, -halfWidth],
      [-halfLength, -halfHeight, halfWidth], [halfLength, -halfHeight, halfWidth],
      [-halfLength, halfHeight, 0], [halfLength, halfHeight, 0],
    ]);
  const parts: PartDef[] = [{ ...body, color: COLOURS[colour] }];
  const markThick = 0.002, markY = -halfHeight - markThick / 2 + 0.0002;
  const markOpts = { color: MARK, visualOnly: true } as const;
  // The hole and the groove across stand toward one end, off the middle, where the crosshair stands over the pale copy
  // of a piece carried turned over, so that the copy shows them beside it.
  const offMiddle = length * 0.24;
  if (underside === 'hole') parts.push(part.cylinder(size === 'small' ? 0.021 : 0.029, markThick, { at: [offMiddle, markY, 0], ...markOpts }));
  const grooveWidth = size === 'small' ? 0.018 : 0.024, stopShort = 0.014;
  if (underside === 'along') parts.push(part.box([length - 2 * stopShort, markThick, grooveWidth], { at: [0, markY, 0], ...markOpts }));
  if (underside === 'across') parts.push(part.box([grooveWidth, markThick, width - 2 * stopShort], { at: [offMiddle, markY, 0], ...markOpts }));
  return parts;
};

const exampleName = ({ crate, index }: { crate: Crate; index: number }) => `${crate} crate piece ${index + 1}`;
const benchName = ({ index }: { index: number }) => `bench piece ${index + 1}`;

export default defineRoom<Variant>({
  id: 'sorters-bench',
  number: 281,
  title: "Sorter's bench",
  group: 'Patterns and rules',
  abilities: ['induction', 'experimentation'],
  goal: 'Put each piece on the bench into the crate it belongs in.',
  notes: 'Every piece can be taken up, turned in the hand and set down again, the sorted ones too. The pan hangs on a spring and sinks the further the heavier what is in it; the pointer on its hanger shows how far, against the banded board.',
  palette: 'orchard',
  size: ROOM_SIZE,
  spawn: { at: [0, -0.1], look: [0, 0.8, BENCH_Z] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    const used: Record<Crate, number> = { left: 0, right: 0 };
    return variant.bench.flatMap((crate, index): SolutionStep[] => {
      const [column, row] = FREE_PLACES[crate][used[crate]++];
      return [{ take: benchName({ index }) }, { put: benchName({ index }), at: placeAt({ crate, column, row }) }];
    });
  },
  build(r, variant) {
    // The bench: a thick top on four legs and a rail, against the back wall.
    r.body({
      name: 'bench', at: [0, 0, BENCH_Z], fixed: true, color: WOOD,
      parts: [
        part.box([BENCH_LENGTH, BENCH_THICK, BENCH_DEPTH], { at: [0, BENCH_TOP - BENCH_THICK / 2, 0], color: BENCH_WOOD }),
        ...[-1, 1].flatMap((side) => [-1, 1].map((end) => part.box([0.07, BENCH_TOP - BENCH_THICK, 0.07], {
          at: [side * (BENCH_LENGTH / 2 - 0.08), (BENCH_TOP - BENCH_THICK) / 2, end * (BENCH_DEPTH / 2 - 0.08)], color: WOOD_DARK,
        }))),
        part.box([BENCH_LENGTH - 0.2, 0.06, 0.03], { at: [0, 0.18, -BENCH_DEPTH / 2 + 0.08], color: WOOD_DARK }),
        part.box([0.03, 0.06, BENCH_DEPTH - 0.2], { at: [-BENCH_LENGTH / 2 + 0.08, 0.18, 0], color: WOOD_DARK }),
        part.box([0.03, 0.06, BENCH_DEPTH - 0.2], { at: [BENCH_LENGTH / 2 - 0.08, 0.18, 0], color: WOOD_DARK }),
      ],
    });

    // The crates: a floor board and four low sides, slatted, a hand hole in each end.
    const zones = {} as Record<Crate, ZoneRef>;
    for (const crate of [LEFT, RIGHT]) {
      const crateX = crate === LEFT ? -CRATE_X : CRATE_X;
      const sideY = CRATE_FLOOR + CRATE_SIDE / 2;
      r.body({
        name: `${crate} crate`, at: [crateX, BENCH_TOP, CRATE_Z], fixed: true, color: CRATE_WOOD,
        parts: [
          part.box([CRATE_WIDTH, CRATE_FLOOR, CRATE_DEPTH], { at: [0, CRATE_FLOOR / 2, 0] }),
          ...[-1, 1].map((end) => part.box([CRATE_WIDTH, CRATE_SIDE, CRATE_WALL], { at: [0, sideY, end * (CRATE_DEPTH / 2 - CRATE_WALL / 2)] })),
          ...[-1, 1].map((side) => part.box([CRATE_WALL, CRATE_SIDE, CRATE_DEPTH - 2 * CRATE_WALL], { at: [side * (CRATE_WIDTH / 2 - CRATE_WALL / 2), sideY, 0] })),
          // The joins between its floor's slats, and its sides' slats.
          ...[-1, 0, 1].map((across) => part.box([0.004, 0.001, INSIDE_DEPTH], { at: [across * INSIDE_WIDTH / 4, CRATE_FLOOR + 0.0005, 0], color: WOOD_DARK, visualOnly: true, unlined: true })),
          ...[-1, 1].map((end) => part.box([CRATE_WIDTH - 0.01, 0.004, 0.001], { at: [0, sideY, end * (CRATE_DEPTH / 2 + 0.0005)], color: WOOD_DARK, visualOnly: true, unlined: true })),
          ...[-1, 1].map((side) => part.box([0.001, 0.016, 0.1], { at: [side * (CRATE_WIDTH / 2 + 0.0005), sideY, 0], color: WOOD_DARK, visualOnly: true, unlined: true })),
        ],
      });
      zones[crate] = r.zone({
        name: `${crate} crate's inside`, look: 'none',
        at: [crateX, BENCH_TOP + 0.22, CRATE_Z], size: [INSIDE_WIDTH, 0.44, INSIDE_DEPTH],
      });
    }

    // The pieces, each lying on its broad face, its underside drawn with the variant's feature where it has one.
    const goal: Check[] = [];
    const undersideOf = ({ crate }: { crate: Crate }): 'hole' | 'along' | 'across' | 'plain' => {
      if (variant.feature === 'hole') return crate === LEFT ? 'hole' : 'plain';
      if (variant.feature === 'groove') return crate === LEFT ? 'along' : 'across';
      return 'plain';
    };
    const addPiece = ({ name, pieceLook, crate, at, turn }: { name: string; pieceLook: Look; crate: Crate; at: Vec3; turn: number }): BodyRef => {
      const hollow = variant.feature === 'hollow' && crate === LEFT;
      const piece = r.body({
        name, at: [at[0], at[1] + heightOf(pieceLook) / 2 + 0.0005, at[2]], rot: [0, turn, 0], carry: true,
        mass: massOf({ ...pieceLook, hollow }), parts: pieceParts({ ...pieceLook, underside: undersideOf({ crate }) }),
      });
      goal.push(zones[crate].holds(piece));
      return piece;
    };
    for (const crate of [LEFT, RIGHT]) {
      EXAMPLES[crate].forEach((example, index) => addPiece({
        name: exampleName({ crate, index }), pieceLook: example.look, crate, turn: example.turn,
        at: placeAt({ crate, column: example.column, row: example.row }),
      }));
    }
    BENCH_PIECES.forEach((benchPiece, index) => addPiece({
      name: benchName({ index }), pieceLook: benchPiece.look, crate: variant.bench[index], turn: benchPiece.turn,
      at: [BENCH_PLACES[index][0], BENCH_TOP, BENCH_PLACES[index][1]],
    }));

    // The balance's gallows: a post on a foot to the left of the pan, an arm out over it.
    const armLength = BALANCE_X - POST_X + 0.04;
    const gallows = r.body({
      name: 'balance post', at: [POST_X, BENCH_TOP, SPRING_Z], fixed: true, color: IRON,
      parts: [
        part.box([0.14, 0.015, 0.16], { at: [0, 0.0075, 0] }),
        part.box([POST_SIZE, ARM_Y - BENCH_TOP + 0.02, POST_SIZE], { at: [0, (ARM_Y - BENCH_TOP + 0.02) / 2, 0] }),
        part.box([armLength, 0.04, 0.04], { at: [armLength / 2 - 0.02, ARM_Y - BENCH_TOP, 0] }),
        part.cylinder(0.012, 0.03, { at: [BALANCE_X - POST_X, ARM_Y - BENCH_TOP - 0.03, 0], color: BRASS, visualOnly: true }),
      ],
    });

    // The pan: a square tray with a low rim, hung by a bail from the hook at the spring's foot; the pointer reaches
    // from the hook to the board.
    const bailFoot = PAN_WIDTH / 2 - 0.004, bailRise = HOOK_ABOVE - PAN_RIM;
    const bailLength = trig.hypot(bailFoot, bailRise), bailTilt = (trig.atan2(bailFoot, bailRise) * 180) / Math.PI;
    const pan = r.body({
      name: 'pan', at: [BALANCE_X, PAN_Y, SPRING_Z], mass: PAN_KG, color: BRASS,
      parts: [
        part.box([PAN_WIDTH, PAN_FLOOR, PAN_DEPTH]),
        ...[-1, 1].map((end) => part.box([PAN_WIDTH, PAN_RIM, 0.008], { at: [0, PAN_RIM / 2, end * (PAN_DEPTH / 2 - 0.004)] })),
        ...[-1, 1].map((side) => part.box([0.008, PAN_RIM, PAN_DEPTH - 0.016], { at: [side * (PAN_WIDTH / 2 - 0.004), PAN_RIM / 2, 0] })),
        ...[-1, 1].map((side) => part.box([0.006, bailLength, 0.006], {
          at: [side * bailFoot / 2, PAN_RIM + bailRise / 2, 0], rot: [0, 0, side * bailTilt], color: IRON, visualOnly: true,
        })),
        part.cylinder(0.012, 0.012, { at: [0, HOOK_ABOVE, 0], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.box([POINTER_REACH, 0.006, 0.006], { at: [POINTER_REACH / 2, HOOK_ABOVE, 0], color: IRON, visualOnly: true }),
        part.wedge([0.03, 0.014, 0.008], { at: [POINTER_REACH + 0.012, HOOK_ABOVE, 0], color: RED, visualOnly: true }),
      ],
    });
    r.slide(r.room, pan, { at: [BALANCE_X, PAN_Y, SPRING_Z], axis: [0, 1, 0], limits: [-PAN_TRAVEL, 0.004], friction: PAN_DAMPING });
    // The spring is built at the length the empty pan hangs at, so the empty pan's pointer stands at the board's top.
    const builtLength = SPRING_TOP[1] - SPRING_FOOT[1];
    r.spring(gallows, pan, {
      anchorA: SPRING_TOP, anchorB: SPRING_FOOT, stiffness: SPRING_STIFFNESS, damping: 2,
      rest: builtLength - (PAN_KG * GRAVITY) / SPRING_STIFFNESS,
    });

    // The board the pointer reads against: banded every 2 cm down from where the empty pan's pointer stands, a dark
    // line every fifth band, on its own upright standing on the bench.
    const boardTop = SPRING_FOOT[1] + 0.02, boardBottom = SPRING_FOOT[1] - BANDS * BAND - 0.01;
    const boardZ = SPRING_Z - 0.02, boardHeight = boardTop - boardBottom;
    r.body({
      name: 'balance board', at: [BOARD_X, BENCH_TOP, boardZ], fixed: true, color: WOOD_DARK,
      parts: [
        part.box([0.1, 0.012, 0.08], { at: [0, 0.006, -0.01] }),
        part.box([0.025, boardBottom - BENCH_TOP, 0.025], { at: [0, (boardBottom - BENCH_TOP) / 2, -0.01] }),
        part.box([BOARD_WIDTH, boardHeight, 0.01], { at: [0, (boardTop + boardBottom) / 2 - BENCH_TOP, -0.01], color: CREAM }),
        ...Array.from({ length: BANDS }, (_, band) => part.box([BOARD_WIDTH - 0.012, BAND, 0.002], {
          at: [0, SPRING_FOOT[1] - (band + 0.5) * BAND - BENCH_TOP, -0.004], color: band % 2 ? CREAM : TAN, visualOnly: true, unlined: true,
        })),
        ...Array.from({ length: BANDS / 5 + 1 }, (_, line) => part.box([BOARD_WIDTH - 0.004, 0.003, 0.003], {
          at: [0, SPRING_FOOT[1] - line * 5 * BAND - BENCH_TOP, -0.003], color: IRON, visualOnly: true, unlined: true,
        })),
      ],
    });

    // The seed merchant's: shelves on the back wall above the bench, with jars and tins of seed; sacks on the floor.
    const shelfDepth = 0.24;
    r.body({
      name: 'shelves', at: [0, 0, -ROOM_SIZE[2] / 2 + shelfDepth / 2], fixed: true, color: WOOD,
      parts: [
        ...[2.0, 2.4].map((height) => part.box([3.2, 0.03, shelfDepth], { at: [0, height, 0] })),
        ...[-1.6, 1.6].map((x) => part.box([0.03, 0.55, shelfDepth], { at: [x, 2.2, 0], color: WOOD_DARK })),
        ...[-1.3, -0.95, -0.6, 0.55, 0.9, 1.25].map((x, index) => part.cylinder(0.07, 0.2, {
          at: [x, 2.115, 0], color: ['#c7d6cf', '#d8cfb4', '#cfd8c0'][index % 3],
        })),
        ...[-1.2, -0.7, -0.2, 0.3, 0.8, 1.3].map((x, index) => part.box([0.16, 0.14, 0.14], {
          at: [x, 2.485, 0], color: ['#b5664f', '#6f8f5a', '#c8a24e'][index % 3],
        })),
      ],
    });
    for (const [x, z, turn] of [[-2.6, -1.9, 20], [-2.75, -1.25, -15], [2.65, -1.8, -25]] as const) {
      r.body({
        name: `sack ${x}`, at: [x, 0.3, z], rot: [0, turn, 0], fixed: true, color: CANVAS,
        parts: [
          part.box([0.5, 0.6, 0.38]),
          part.box([0.36, 0.08, 0.26], { at: [0, 0.33, 0], color: '#bfa57a' }),
          part.cylinder(0.05, 0.06, { at: [0, 0.39, 0], color: '#8a7350', visualOnly: true }),
        ],
      });
    }

    r.goal(...goal);
  },
});
