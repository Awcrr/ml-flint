//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Frieze: seven square boards in a row along a workshop wall, each a grid of three by three sockets; the first five,
// under glass, set with blocks of three colours, the last two empty, and a crate of loose blocks on a bench below.
//
// The scene. On the back wall, at chest height (their middles 1.3 m up), hang seven boards 31 cm square, 6 cm apart: a
// dark walnut backing behind an oak lattice of nine square cells, 7.6 cm across and 9 cm apart, each a socket a 7 cm
// cube sits half into. The first five stand in one oak case under a pane of glass, set with fixed cubes of red, blue
// and yellow; the last two are open and empty. Under the open two stands a bench with a crate of 24 cells, a block in
// each: a row of red, one of yellow, one of blue and one of white, front to back, six of each, in every variant. The
// goal: "Set the two empty boards as the frieze goes on."
//
// The crux: induction of a sequence rule, carried beyond the next step. From each board to the next the blocks change
// by a rule, one for each colour; the sixth board is one step on from the fifth and the seventh two, so the seventh is
// found by applying the rule twice, not by copying the sixth. The box: the next board is the last one with one small
// change, and that is all there is to do. The trap: setting the sixth board one step on and the seventh the same as the
// sixth; it opens no variant, and nor does the sixth set right and the seventh as the sixth should be. Distractors: the
// white blocks in the crate, which no board uses (white rather than green, so that a player who cannot tell red from
// green is not caught by them); and a rule that fits the first three boards and breaks on the fourth: v0's yellow,
// which steps right along the middle row on boards 1 to 3 and then goes back. In v2 the row also comes round again to
// the top on board 4, so a rule read off the first three alone fails there too, and in v1 the red row is emptied twice
// (boards 2 and 5).
//
// Variants: the rules. The boards as seen facing the wall, rows top to bottom, R red, B blue, Y yellow, '.' empty;
// boards 6 and 7, after the bar, are the answer:
//   v0, steps      RB.  .R.  ..R  ...  .B.  |  ...  ...
//                  Y..  .YB  ..Y  BYR  Y..  |  .YB  ..Y
//                  ...  ...  .B.  ...  ..R  |  .R.  RB.
//     red steps one socket clockwise round the edge, blue two (a quarter round the middles of the sides), and yellow
//     goes back and forth along the middle row.
//   v1, a count    Y..  ..Y  Y..  ..Y  Y..  |  ..Y  Y..
//                  ...  B..  B..  B..  BB.  |  BB.  BB.
//                  RR.  ...  R..  RR.  ...  |  R..  RR.
//     one more each board, 2 to 8: the red blocks along the bottom row are the ones, and when the row would take a
//     third it is emptied and a blue block set in the middle row, as a count carries (in threes); yellow goes from one
//     end of the top row to the other each board.
//   v2, mirrored   RYB  ...  ...  BYR  ...  |  ...  RYB
//                  ...  BYR  ...  ...  RYB  |  ...  ...
//                  ...  ...  RYB  ...  ...  |  BYR  ...
//     a row of red, yellow and blue, mirrored on every other board, and a row lower each board, coming round again
//     from the top.
// The answers take 6, 9 and 6 blocks. None holds another's (so none lies on the way to another); v0's and v1's share
// one block and differ in eleven sockets, and v2's shares none with either (11 and 13 sockets differ). The boards, the
// glass, the crate and its 24 blocks, and the goal are the same in all three, and so is the count of blocks on the five
// shown boards (15); where they stand is the variant's question, and a variant is told apart by looking at them.
//
// Why it is built so:
// - A count of blue blocks in the middle column growing by one each board cannot be kept in three sockets for seven
//   boards. The growing count is a variant of its own (v1), kept within a board by carrying, as a count is written; in
//   the stepping variant blue steps two sockets at a time, and yellow is its distractor.
// - The mirrored variant also steps a row each board. Mirrored and nothing else, the seventh board would be the fifth
//   and the sixth the fourth: copying, with no rule carried on.
// - The first five boards are under glass, their blocks fixed and their empty sockets taking nothing. Without the glass
//   a socket there that refused a block would refuse it for no reason a player could see; with it, nothing on those
//   boards can be moved or added to, which can be seen.
// - The crate is a crate of cells, so that every block has a place to go back to: six of each colour, 24 in all, more
//   than any variant needs of each (v1 needs four blue). The blocks are seat-only, strict: they go into a socket of
//   the open boards or a cell of the crate, never onto the floor or the bench, and with a cell for every block a
//   block in hand always has somewhere to go.
// - The goal draws nothing: no outline on the open boards, which would draw the answer. It reads the seats.
// - The numbers: 7 cm cubes, sockets 9 cm apart, the frieze 2.5 m long, seen whole from the spawn 1.9 m off the wall,
//   where a cube is about 22 pixels across in an agent's 1024 by 640 frame.
//
// Other readings, and other ways in:
// - The other readings that fit the first boards break on a later one (v0's red in reading order breaks on board 4;
//   v1's blue growing every board breaks on board 3; v2's row going back and forth breaks on board 4): none fits all
//   five and gives another answer. A second reading that fits all five and gives another answer would be a
//   fault of the room, not the player's.
// - A carry shown only once would not tie the blue to the red row rather than to the board's number: a count from 1
//   carried in fours, with yellow stepping along the top row and round again, also reads as blue counting yellow's
//   rounds. So v1 counts from 2 in threes: the red row is emptied and a blue added on boards 2 and 5, both shown,
//   and the answer takes no carry; and yellow alternates, so anything it does on a board where a blue is added it also
//   does on one where none is (a blue for yellow at the right, as on board 2, breaks on board 4; for yellow back at the
//   left, as on board 5, on board 3). The readings found for v1's boards all give its answer: a blue when the red row
//   empties, a blue every third board from the second, blue as the count's threes; and those that do not are refuted on
//   the shown boards (a blue added once and kept, by board 5; the rows filling in turn, red and then blue, by board 3;
//   blue growing every board, by board 3). The five shown boards hold 15 blocks in every variant.
// - The hint lights each block and then its socket, in turn, as in any room: hints show the answer.
// - The goal is only the two open boards: what is in the crate, and where, is never judged.
// - Each of the 18 sockets may be empty or hold one of four colours: nearly 4 million million fillings (5^18, a little
//   fewer with six blocks of a colour), of which one is right.
//
// How it is built. Each board is one fixed body, built in world coordinates: the backing, the lattice (a border and
// four bars, solid) and, on the five shown boards, the variant's cubes as its parts. The boards are made by frieze(),
// which runs the variant's rule over all seven boards and refuses one that puts two blocks in a socket, so the answer
// is the rule's own sixth and seventh boards and the shown ones its first five. The glass is a clear fixed pane 1.2 cm
// in front of the shown cubes, in an oak case from the wall. Each socket of the open boards is a seat (weld, orient
// 'any', since a cube looks the same every way round, radius 5 cm, nearest wins, accepting every block), and so is each
// crate cell, holding its block as built. The seats weld the block in: a block in an upright board is held by nothing
// else, and welded it does not collide with the board it is in. The goal is eighteen checks, each socket of the open
// boards holding any block of the colour the rule puts there, or nothing.

import { any, defineRoom, not, part, type BodyRef, type SeatRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

const WALL_Z = 2.2; // the frieze hangs on the back wall, at -WALL_Z
const CEILING = 3;

// A block: a cube. A socket: a square cell of a board's lattice, the block's back half in it.
const CUBE = 0.07, BLOCK_MASS = 0.15;
const CELL = 0.076, BAR = 0.014, BORDER = 0.025;
const PITCH = CELL + BAR; // between neighbouring sockets
const BOARD_SIDE = 3 * CELL + 2 * BAR + 2 * BORDER;
const BACKING_THICK = 0.02, BOARD_OFF_WALL = 0.01, LATTICE_DEPTH = 0.025;
/** The backing plank's face, the lattice's face, and where a seated block's middle stands. */
const BACKING_FACE = -WALL_Z + BOARD_OFF_WALL + BACKING_THICK;
const LATTICE_FACE = BACKING_FACE + LATTICE_DEPTH;
const SEATED_Z = BACKING_FACE + CUBE / 2;
const BLOCK_FRONT = SEATED_Z + CUBE / 2;

// Seven boards in a row along the wall, at chest height; the first five behind glass, the last two open.
const BOARDS = 7, SHOWN = 5;
const BOARD_GAP = 0.06, BOARD_STEP = BOARD_SIDE + BOARD_GAP;
const BOARD_Y = 1.3;
const boardX = ({ board }: { board: number }): number => (board - (BOARDS - 1) / 2) * BOARD_STEP;

// The glass case over the first five: a pane in front of their blocks, in a frame from the wall.
const CASE_MARGIN = 0.015, CASE_RAIL = 0.03, GLASS_THICK = 0.006;
const GLASS_Z = BLOCK_FRONT + 0.012 + GLASS_THICK / 2;
const CASE_FRONT = GLASS_Z + GLASS_THICK / 2 + 0.006;

// The bench under the two open boards, and the crate on it: six cells across and four deep, a block in each.
const BENCH_TOP = 0.72, BENCH_LENGTH = 1.0, BENCH_DEPTH = 0.5;
const BENCH_X = (boardX({ board: 5 }) + boardX({ board: 6 })) / 2;
const BENCH_Z = -WALL_Z + 0.02 + BENCH_DEPTH / 2;
const CRATE_COLUMNS = 6, CRATE_ROWS = 4, CRATE_CELL = 0.08, CRATE_DIVIDER = 0.01, CRATE_PITCH = CRATE_CELL + CRATE_DIVIDER;
const CRATE_FLOOR = 0.015, CRATE_WALL = 0.05, CRATE_DIVIDER_HEIGHT = 0.035;
const CRATE_FLOOR_TOP = BENCH_TOP + CRATE_FLOOR;
const CRATE_Z = BENCH_Z;

type Colour = 'red' | 'blue' | 'yellow' | 'white';
const PAINT: Record<Colour, string> = { red: '#d6342a', blue: '#2b5fc9', yellow: '#f2c418', white: '#f7f5ef' };
/** The crate's rows, front (toward the room) to back, a colour to a row: the same in every variant. */
const CRATE_ORDER: readonly Colour[] = ['red', 'yellow', 'blue', 'white'];

/** A block on a board: its socket, by row (0 the top) and column (0 the left, as seen facing the wall). */
interface Placed { colour: Colour; row: number; column: number }
type Board = readonly Placed[];
interface Variant { rule: string; boards: readonly Board[] }

/** The eight sockets round a board's edge, clockwise from the top left, as [row, column]. */
const RING: readonly (readonly [number, number])[] = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]];
const atRing = ({ colour, step }: { colour: Colour; step: number }): Placed => {
  const [row, column] = RING[((step % RING.length) + RING.length) % RING.length];
  return { colour, row, column };
};

/** The seven boards a rule sets, the first board 0; a rule that puts two blocks in one socket is refused. */
function frieze({ rule }: { rule: (board: number) => Placed[] }): Board[] {
  return Array.from({ length: BOARDS }, (_, board) => {
    const placed = rule(board);
    const taken = new Set(placed.map(({ row, column }) => `${row},${column}`));
    if (taken.size !== placed.length) throw new Error(`frieze: board ${board + 1} has two blocks in one socket`);
    return placed;
  });
}

const VARIANTS: readonly Variant[] = [
  {
    // Red steps one socket clockwise round the edge; blue two (round the middles of the sides); yellow goes back and
    // forth along the middle row.
    rule: 'steps',
    boards: frieze({
      rule: (board) => [
        atRing({ colour: 'red', step: board }),
        atRing({ colour: 'blue', step: 1 + 2 * board }),
        { colour: 'yellow', row: 1, column: [0, 1, 2, 1][board % 4] },
      ],
    }),
  },
  {
    // A count, one more each board, from two on the first: red blocks along the bottom row are the ones, and a third
    // is carried as a blue block in the middle row, so the carry is seen twice (boards 2 and 5); yellow goes from one
    // end of the top row to the other and back each board.
    rule: 'count',
    boards: frieze({
      rule: (board) => {
        const count = board + 2, ones = count % 3, threes = Math.floor(count / 3);
        return [
          ...Array.from({ length: ones }, (_, column): Placed => ({ colour: 'red', row: 2, column })),
          ...Array.from({ length: threes }, (_, column): Placed => ({ colour: 'blue', row: 1, column })),
          { colour: 'yellow', row: 0, column: board % 2 === 0 ? 0 : 2 },
        ];
      },
    }),
  },
  {
    // A row of red, yellow and blue, mirrored on every other board, and a row lower each board, coming round again
    // from the top.
    rule: 'mirror',
    boards: frieze({
      rule: (board) => {
        const row = board % 3;
        const motif: Colour[] = board % 2 === 0 ? ['red', 'yellow', 'blue'] : ['blue', 'yellow', 'red'];
        return motif.map((colour, column) => ({ colour, row, column }));
      },
    }),
  },
];

const blockName = ({ colour, index }: { colour: Colour; index: number }): string => `${colour} block ${index + 1}`;
/** A seated block's middle: board 0 the left, row 0 the top, column 0 the left as seen facing the wall. */
const socketAt = ({ board, row, column }: { board: number; row: number; column: number }): Vec3 =>
  [boardX({ board }) + (column - 1) * PITCH, BOARD_Y + (1 - row) * PITCH, SEATED_Z];
const crateAt = ({ crateRow, crateColumn }: { crateRow: number; crateColumn: number }): Vec3 =>
  [BENCH_X + (crateColumn - (CRATE_COLUMNS - 1) / 2) * CRATE_PITCH, CRATE_FLOOR_TOP + CUBE / 2, CRATE_Z + (crateRow - (CRATE_ROWS - 1) / 2) * -CRATE_PITCH];

/** A board's backing plank and lattice, in world coordinates; the blocks shown on it, if any, as parts of it too. */
const boardParts = ({ board, shown }: { board: number; shown: Board }): PartDef[] => {
  const x = boardX({ board }), backingZ = BACKING_FACE - BACKING_THICK / 2, latticeZ = BACKING_FACE + LATTICE_DEPTH / 2;
  const innerSide = BOARD_SIDE - 2 * BORDER;
  const walnut = '#5e4632', oak = '#b8915f';
  return [
    part.box([BOARD_SIDE, BOARD_SIDE, BACKING_THICK], { at: [x, BOARD_Y, backingZ], color: walnut }),
    // The border, round the outside.
    ...[-1, 1].map((side) => part.box([BOARD_SIDE, BORDER, LATTICE_DEPTH], { at: [x, BOARD_Y + side * (BOARD_SIDE - BORDER) / 2, latticeZ], color: oak })),
    ...[-1, 1].map((side) => part.box([BORDER, innerSide, LATTICE_DEPTH], { at: [x + side * (BOARD_SIDE - BORDER) / 2, BOARD_Y, latticeZ], color: oak })),
    // The bars between the cells.
    ...[-1, 1].map((side) => part.box([innerSide, BAR, LATTICE_DEPTH], { at: [x, BOARD_Y + side * PITCH / 2, latticeZ], color: oak })),
    ...[-1, 1].map((side) => part.box([BAR, innerSide, LATTICE_DEPTH], { at: [x + side * PITCH / 2, BOARD_Y, latticeZ], color: oak })),
    ...shown.map((placed) => part.box([CUBE, CUBE, CUBE], { at: socketAt({ board, ...placed }), color: PAINT[placed.colour] })),
  ];
};

export default defineRoom<Variant>({
  id: 'frieze',
  number: 274,
  title: 'Frieze',
  group: 'Patterns and rules',
  abilities: ['induction'],
  goal: 'Set the two empty boards as the frieze goes on.',
  notes: 'The five boards under glass are fixed. A block goes only into a socket: one of the two open boards\', or one of the crate\'s.',
  palette: 'sherbet',
  size: [5, CEILING, 2 * WALL_Z],
  spawn: { at: [0.15, -0.3], look: [0.15, 1.1, -WALL_Z] },
  variants: VARIANTS,
  solution: (variant = VARIANTS[0]): SolutionStep[] => {
    const used: Record<Colour, number> = { red: 0, blue: 0, yellow: 0, white: 0 };
    return [SHOWN, SHOWN + 1].flatMap((board) => variant.boards[board].flatMap((placed): SolutionStep[] => {
      const name = blockName({ colour: placed.colour, index: used[placed.colour]++ });
      return [{ take: name }, { put: name, at: socketAt({ board, ...placed }) }];
    }));
  },
  build(r, variant = VARIANTS[0]) {
    const oak = '#b8915f', darkOak = '#8a6a44';

    // The seven boards: the first five set with the variant's blocks, fixed, the last two empty.
    const boards: BodyRef[] = Array.from({ length: BOARDS }, (_, board) => r.body({
      name: `board ${board + 1}`, at: [0, 0, 0], fixed: true,
      parts: boardParts({ board, shown: board < SHOWN ? variant.boards[board] : [] }),
    }));

    // The glass case over the first five boards.
    const caseLeft = boardX({ board: 0 }) - BOARD_SIDE / 2 - CASE_MARGIN, caseRight = boardX({ board: SHOWN - 1 }) + BOARD_SIDE / 2 + CASE_MARGIN;
    const caseBottom = BOARD_Y - BOARD_SIDE / 2 - CASE_MARGIN, caseTop = BOARD_Y + BOARD_SIDE / 2 + CASE_MARGIN;
    const caseDepth = CASE_FRONT + WALL_Z, caseZ = (CASE_FRONT - WALL_Z) / 2;
    const caseWidth = caseRight - caseLeft, caseX = (caseLeft + caseRight) / 2;
    r.body({
      name: 'case', at: [0, 0, 0], fixed: true, color: oak, parts: [
        ...[caseBottom - CASE_RAIL / 2, caseTop + CASE_RAIL / 2].map((y) => part.box([caseWidth + 2 * CASE_RAIL, CASE_RAIL, caseDepth], { at: [caseX, y, caseZ] })),
        ...[caseLeft - CASE_RAIL / 2, caseRight + CASE_RAIL / 2].map((x) => part.box([CASE_RAIL, caseTop - caseBottom, caseDepth], { at: [x, BOARD_Y, caseZ] })),
      ],
    });
    r.body({
      name: 'glass', at: [0, 0, 0], fixed: true, role: 'glass', parts: [
        part.box([caseWidth, caseTop - caseBottom, GLASS_THICK], { at: [caseX, BOARD_Y, GLASS_Z], clear: true }),
      ],
    });

    // The bench under the two open boards, and the crate on it.
    r.body({
      name: 'bench', at: [0, 0, 0], fixed: true, color: oak, parts: [
        part.box([BENCH_LENGTH, 0.04, BENCH_DEPTH], { at: [BENCH_X, BENCH_TOP - 0.02, BENCH_Z] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, BENCH_TOP - 0.04, 0.05], {
          at: [BENCH_X + sideX * (BENCH_LENGTH / 2 - 0.05), (BENCH_TOP - 0.04) / 2, BENCH_Z + sideZ * (BENCH_DEPTH / 2 - 0.05)],
        }))),
      ],
    });
    const crateLength = CRATE_COLUMNS * CRATE_PITCH + CRATE_DIVIDER, crateDepth = CRATE_ROWS * CRATE_PITCH + CRATE_DIVIDER;
    const crate = r.body({
      name: 'crate', at: [0, 0, 0], fixed: true, color: darkOak, parts: [
        part.box([crateLength, CRATE_FLOOR, crateDepth], { at: [BENCH_X, BENCH_TOP + CRATE_FLOOR / 2, CRATE_Z] }),
        ...[-1, 1].map((side) => part.box([crateLength, CRATE_WALL, CRATE_DIVIDER], { at: [BENCH_X, CRATE_FLOOR_TOP + CRATE_WALL / 2, CRATE_Z + side * (crateDepth - CRATE_DIVIDER) / 2] })),
        ...[-1, 1].map((side) => part.box([CRATE_DIVIDER, CRATE_WALL, crateDepth], { at: [BENCH_X + side * (crateLength - CRATE_DIVIDER) / 2, CRATE_FLOOR_TOP + CRATE_WALL / 2, CRATE_Z] })),
        ...Array.from({ length: CRATE_COLUMNS - 1 }, (_, k) => part.box([CRATE_DIVIDER, CRATE_DIVIDER_HEIGHT, crateDepth - 2 * CRATE_DIVIDER], {
          at: [BENCH_X + (k + 1 - CRATE_COLUMNS / 2) * CRATE_PITCH, CRATE_FLOOR_TOP + CRATE_DIVIDER_HEIGHT / 2, CRATE_Z],
        })),
        ...Array.from({ length: CRATE_ROWS - 1 }, (_, k) => part.box([crateLength - 2 * CRATE_DIVIDER, CRATE_DIVIDER_HEIGHT, CRATE_DIVIDER], {
          at: [BENCH_X, CRATE_FLOOR_TOP + CRATE_DIVIDER_HEIGHT / 2, CRATE_Z + (k + 1 - CRATE_ROWS / 2) * CRATE_PITCH],
        })),
      ],
    });

    // The blocks, a row of the crate to a colour, each in a cell.
    const blocks = new Map<Colour, BodyRef[]>();
    const crateSeats: { at: Vec3; block: BodyRef }[] = [];
    CRATE_ORDER.forEach((colour, crateRow) => {
      blocks.set(colour, Array.from({ length: CRATE_COLUMNS }, (_, crateColumn) => {
        const at = crateAt({ crateRow, crateColumn });
        const block = r.body({
          name: blockName({ colour, index: crateColumn }), at, mass: BLOCK_MASS, carry: true, seatsOnly: 'strict', friction: 0.6,
          parts: [part.box([CUBE, CUBE, CUBE], { color: PAINT[colour] })],
        });
        crateSeats.push({ at, block });
        return block;
      }));
    });
    const everyBlock = [...blocks.values()].flat();
    crateSeats.forEach(({ at, block }, index) => r.seat({
      name: `crate cell ${index + 1}`, body: crate, at, attach: 'weld', radius: 0.05, accepts: everyBlock, orient: 'any', holding: block,
    }));

    // The two open boards' sockets, each taking any block, set square in its cell.
    const sockets: SeatRef[][][] = [SHOWN, SHOWN + 1].map((board) => [0, 1, 2].map((row) => [0, 1, 2].map((column) => r.seat({
      name: `board ${board + 1} socket ${row + 1}-${column + 1}`, body: boards[board], at: socketAt({ board, row, column }),
      attach: 'weld', radius: 0.05, accepts: everyBlock, orient: 'any',
    }))));

    // The goal: each socket of the two open boards holds a block of the colour the rule puts there, or nothing.
    const checks: Check[] = sockets.flatMap((boardSockets, k) => {
      const wanted = variant.boards[SHOWN + k];
      return boardSockets.flatMap((rowSockets, row) => rowSockets.map((socket, column) => {
        const colour = wanted.find((placed) => placed.row === row && placed.column === column)?.colour;
        return colour ? any(...blocks.get(colour)!.map((block) => socket.holds(block))) : not(socket.holds());
      }));
    });
    r.goal(...checks);
  },
});
