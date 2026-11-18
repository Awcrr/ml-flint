//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shunting yard: a sliding-block board on a low table. The board is six cells across, in a frame with one gap, at the
// right end of the third row from the far side, and a ledge runs on beyond the gap between two low lips. On the board
// lie nine wooden blocks: the red one, two cells long, in the row of the gap; five more two cells long (yellow, blue,
// green, orange, pink) and three three cells long (teal, violet, grey). Each lies over a groove drawn down its own row
// or column and slides only along it, a cell a click (five with Shift): a left click slides it right, or away from the
// player, a right click back. A block stops against any block in its way. The goal is the red block slid out through
// the gap and along the ledge into its outline, its near end a cell past the board's edge, clear of the frame.
//
// The crux is Rush Hour's: the blocks lying across the red block's row can leave it only once others have moved out
// of their way, and those only once others have moved out of theirs, so the way out is planned back from the gap. In
// each layout the shortest answer is twelve moves (a move: one block slid any distance one way), each made possible
// by the ones before, and some take a block away from where it must end: v0's green block goes up into the red row
// first, to let the pink one by under it, and leaves the row upwards five moves later; v1's red block backs up a cell
// first, and its grey block goes up a cell before it can go down two; v2's violet block goes up two before it can
// come down three. In v0 and v1 the red block goes part way out and waits in the middle of the board while the blocks
// behind it move up into the room it left.
// The trap: in each layout one block across the red row can be cleared out of the row at once, by a single click
// (v0's orange block toward the player, v1's grey toward the player, v2's orange away), and that is on no shortest
// path: the block then stands where the chain needs room, and has to come back. So pushing the blocks across the row
// whichever way they will go at first jams them against others. Every move can be undone: a wrong one costs moves,
// never the room.
//
// Variants: three layouts of the same nine blocks (every block, its colour and its length in each; only where it lies
// and which way its groove runs differ), as a player sees them from the start, the far side at the top, the gap at the
// right end of the third row. The answers below are in clicks: + left clicks (right, or away), - right clicks.
//     v0               v1               v2
//     Y . B B T .      . . G T T T      . P P . . .
//     Y . . . T .      B B G Y . .      . . K K K O
//     R R O . T .  >   . R R Y . K  >   R R V . . O  >
//     . K O G P P      . O P P . K      . . V G Y Y
//     . K . G . .      . O V V V K      . . V G B .
//     . K V V V .      . . . . . .      T T T . B .
//   v0  G+2 O+1 P-2 T-1 B+2 G+1 O+1 R+2 K+1 V-1 T-2 R+5   (21 clicks)
//   v1  R-1 P+1 K+1 V+1 G-3 T-3 Y+1 R+3 G+1 V-1 K-2 R+4   (22 clicks)
//   v2  G-1 Y-1 O-2 P+2 K+1 V+2 Y-3 B+1 G+1 T+3 V-3 R+7   (27 clicks)
// Told apart at a glance, all in view from the start: in v0 the teal block stands upright across the red row near the
// gap and the violet lies along the near edge; in v1 the red block starts a cell in from the frame, the teal lies
// along the far edge and the near row is empty; in v2 the teal lies along the near edge and the violet stands upright
// against the red block. Then the board is read and planned as in any layout.
//
// The layouts come from a breadth-first search over block moves: some 1,900 random placements of the nine blocks, one
// to a row or column; for each, every position it can reach (11,000 to 27,000 for these three) and every position's
// distance to the goal, by a search back from the positions with the red block out; the farthest positions 8 to 12
// moves from the goal kept as starts (2,310). Of those, 47 have the red block in the first two columns, two or more
// blocks across its row, a trap as above, a shortest answer that does not begin with a block across the row, and 400
// shortest orders or fewer. These three, from different placements, have the fewest shortest orders of the twelve-move
// ones (48, 48 and 30 orders of the same twelve moves, independent moves taken either way round), and look unlike one
// another. No answer opens another layout, played on it as clicks; nor does any near miss of one: an answer with a step
// left out, a step a click longer or shorter, two neighbouring steps swapped, or any run of its consecutive steps; nor
// any two answers one after the other, on the third.
//
// How it is built:
// - One block to a groove: no two blocks share a row or a column, so a block is only ever held back side-on, by a
//   block lying across its groove, whose slide takes the push square to its travel. Held back end-on, by a block in
//   its own groove, the struck block's motor would give way: both motors have the same strength, and a block clicked
//   into one touching it end to end would shove it a whole cell (170 mm, a two-cell block into a two- or a three-cell
//   one), after which the struck block holds its new stop. `blocksOf` refuses a layout with two in a groove.
// - Each block is a box on a clicked slide from the board, its stops a cell apart: a horizontal block's stop k at
//   column k, a vertical one's at row (6 - length - k), so a left click goes away from the player. The red block's
//   stops run on from column 0 to 7, through the gap and along the ledge. Jointed to the board, a block does not
//   collide with it and rides 4 mm above it on its slide, so nothing rubs; the frame, ledge, lips and grooves are parts
//   of the board, never touched by a block, and the stops alone keep each block on the board. Blocks collide only with
//   one another, 12 mm apart when neighbours.
// - The motors are modest (maxForce 20 N, stiffness 2500, damping 700, on 0.25 kg a cell). A block held back moves its
//   12 mm, presses for half a second, gives up and eases back to its stop (the core's give-up rule); a click counts
//   from where the block stands, so clicks into a block held back never wind up.
// - The board lies at 0.6 m, low, so a player standing at the near edge looks down on it.
// - Held back side-on from touching, one click: the clicked block gives up 0.53 s after the click and holds its stop;
//   the struck block moves 0.25 mm at most and is back on its stop. A Shift click into a block three cells off, the
//   clicked block peaking at 2.15 m/s: 0.5 mm at most. Five quick clicks into a block: the block holds its stop, no
//   wind-up; one click back after a stall goes one stop back from where the block stands.
// - Two blocks clicked into one free cell at once, one along a row and one down a column, or the second up to half a
//   second later: the first takes the cell, the other gives up to its own stop.
// - Every click, held back by a block or not, leaves every block on the stop the board model's rule (a click goes as
//   far as the way is clear) says. A block not clicked is moved at most 2.5 mm for a moment (a Shift click arriving at
//   full speed) and stands within 0.8 mm of its stop once the room is at rest. A click comes to rest in 0.53 s
//   (median), 1.4 s at worst.
//
// Choices: one block to a groove (above); the red block's run goes three stops past the board, so it ends
// clear of the frame on a ledge; a block that can run a long way and leaves the row blocked is only in v2 (the pink
// block can run three cells along the far edge, and two is the answer), and there are no two blocks either of which
// seems to clear the row: the layouts are chosen for the trap, which each has, and for the depth of planning.
// Possible shortcuts: a click timed while another
// block is still moving, to leave a block between stops (two at once into one cell do not); one layout's answer, or a
// near miss of it, on another (none in the model).
//
// Bursts of two to five clicks 0 to 0.6 s apart, two
// blocks clicked into one cell or a block clicked as the one in its way leaves, and Shift clicks into held-back blocks
// leave every block on a stop and every unclicked block still (a struck block moves 1.8 mm at most; red never gets past
// a block across its row); no two blocks share a row or column end-on in any layout. No one-action change of any
// answer, clicks or Shift, opens another layout. Also known, and left:
// - v2 also opens in 26 clicks with pink one cell left instead of two right (G-1 Y-1 P-1 O-2 K+1 V+2 Y-3 B+1 G+1 T+3
//   V-3 R+7), so pink's long run is not the only answer.
// - Each layout's one-click clearing move is off every shortest path, as above, but costs only two clicks more (one
//   step out, one back): the trap is cheap to leave.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

// --- The board ------------------------------------------------------------------------------------------------------

const CELL = 0.17; // a cell's side
const CELLS = 6; // the board is six cells across
const EXIT_ROW = 2; // the row of the gap in the frame, counted from the far side
const RED_OUT = 7; // the red block's last stop: its near end a cell past the board's edge, clear of the frame
const CLEARANCE = 0.012; // between neighbouring blocks, and between a block and the frame
const BLOCK_HEIGHT = 0.07;
const RIDE = 0.004; // a block rides this far above the board, held up by its slide
const BOARD_TOP = 0.6;
const BOARD_THICKNESS = 0.04;
const BOARD_X = -0.25, BOARD_Z = -0.5; // the board's middle
const FRAME_WIDTH = 0.045, FRAME_HEIGHT = 0.05;
const LEDGE_LENGTH = (RED_OUT - CELLS + 2) * CELL + 0.03 - FRAME_WIDTH; // from the frame's outer face to past red's last stop
const GROOVE_WIDTH = 0.018;
const BLOCK_Y = BOARD_TOP + RIDE + BLOCK_HEIGHT / 2;
// Every block's motor: modest, so a block held back by another stalls against it and gives up.
const MOTOR = { maxForce: 20, stiffness: 2500, damping: 700 };
const MASS_PER_CELL = 0.25;

const WOOD = '#dcbf8f', FRAME = '#a37a4b', GROOVE = '#6f5133', TABLE = '#8c6a47';

/** The blocks by the letter a map draws them with: two cells long or three, each its own colour. */
const BLOCK_KINDS: Record<string, { name: string; length: number; color: string }> = {
  R: { name: 'red block', length: 2, color: '#d0453a' },
  Y: { name: 'yellow block', length: 2, color: '#ecc04a' },
  B: { name: 'blue block', length: 2, color: '#4f7fd6' },
  G: { name: 'green block', length: 2, color: '#76ad4c' },
  O: { name: 'orange block', length: 2, color: '#e8873a' },
  P: { name: 'pink block', length: 2, color: '#ec9cc0' },
  T: { name: 'teal block', length: 3, color: '#3aa39b' },
  V: { name: 'violet block', length: 3, color: '#8a62b8' },
  K: { name: 'grey block', length: 3, color: '#62666f' },
};

/**
 * A layout as the player sees it from the start, the far side at the top; letters are blocks (BLOCK_KINDS), dots empty
 * cells, and the gap is at the right end of the third row. `answer` is the shortest solution: each move a block and
 * how many clicks, left clicks (+) sliding it right or away from the player, right clicks (-) back.
 */
interface Variant { board: readonly string[]; answer: readonly string[] }

/** One block where a map puts it: along a row (horizontal) or a column, `line` that row or column, `position` its
 * leftmost column or its farthest row. */
interface Placed { letter: string; length: number; horizontal: boolean; line: number; position: number }

function blocksOf({ board }: { board: readonly string[] }): Placed[] {
  const cells = new Map<string, [number, number][]>();
  board.forEach((text, row) => text.split(' ').forEach((letter, column) => {
    if (letter !== '.') cells.set(letter, [...(cells.get(letter) ?? []), [row, column]]);
  }));
  const placed = [...cells].map(([letter, covered]) => {
    const kind = BLOCK_KINDS[letter];
    if (!kind || covered.length !== kind.length) throw new Error(`shunting-yard: block ${letter} covers ${covered.length} cells`);
    const horizontal = covered.every(([row]) => row === covered[0][0]);
    const along = covered.map(([row, column]) => (horizontal ? column : row));
    const position = Math.min(...along);
    if (!horizontal && !covered.every(([, column]) => column === covered[0][1])) throw new Error(`shunting-yard: block ${letter} is not straight`);
    if (Math.max(...along) - position !== kind.length - 1) throw new Error(`shunting-yard: block ${letter} has a hole`);
    return { letter, length: kind.length, horizontal, line: horizontal ? covered[0][0] : covered[0][1], position };
  });
  // One block to a groove: a block held back end-on, by another in its own groove, shoves it (see the header).
  const grooves = placed.map(({ horizontal, line }) => `${horizontal ? 'row' : 'column'} ${line}`);
  const shared = grooves.find((groove, index) => grooves.indexOf(groove) !== index);
  if (shared) throw new Error(`shunting-yard: two blocks lie in ${shared}`);
  if (placed.length !== Object.keys(BLOCK_KINDS).length) throw new Error('shunting-yard: every layout has every block');
  return placed;
}

/** The middle of a column, or of a row, on the board, in the room. */
const columnX = ({ column }: { column: number }) => BOARD_X + (column - (CELLS - 1) / 2) * CELL;
const rowZ = ({ row }: { row: number }) => BOARD_Z + (row - (CELLS - 1) / 2) * CELL;

const VARIANTS: Variant[] = [
  {
    board: [
      'Y . B B T .',
      'Y . . . T .',
      'R R O . T .',
      '. K O G P P',
      '. K . G . .',
      '. K V V V .',
    ],
    answer: ['G+2', 'O+1', 'P-2', 'T-1', 'B+2', 'G+1', 'O+1', 'R+2', 'K+1', 'V-1', 'T-2', 'R+5'],
  },
  {
    board: [
      '. . G T T T',
      'B B G Y . .',
      '. R R Y . K',
      '. O P P . K',
      '. O V V V K',
      '. . . . . .',
    ],
    answer: ['R-1', 'P+1', 'K+1', 'V+1', 'G-3', 'T-3', 'Y+1', 'R+3', 'G+1', 'V-1', 'K-2', 'R+4'],
  },
  {
    board: [
      '. P P . . .',
      '. . K K K O',
      'R R V . . O',
      '. . V G Y Y',
      '. . V G B .',
      'T T T . B .',
    ],
    answer: ['G-1', 'Y-1', 'O-2', 'P+2', 'K+1', 'V+2', 'Y-3', 'B+1', 'G+1', 'T+3', 'V-3', 'R+7'],
  },
];

export default defineRoom<Variant>({
  id: 'shunting-yard',
  number: 257,
  title: 'Shunting yard',
  group: 'Planning in tight spaces',
  abilities: ['spatial-cognition', 'planning'],
  goal: 'Slide the red block out through the gap in the frame.',
  notes: 'Each block slides only along its own groove, a cell a click, and stops against any block in its way. A click '
    + 'slides a block away from where you click it, as a push there would; a right click slides it the other way.',
  palette: 'orchard',
  size: [6, 3, 5],
  spawn: { at: [0, BOARD_Z + 1.2], look: [BOARD_X + 0.15, BOARD_TOP, BOARD_Z - 0.05] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => v.answer.map((move) => ({ click: BLOCK_KINDS[move[0]].name, times: Number(move.slice(1)) })),
  build(r, v) {
    const blocks = blocksOf({ board: v.board });
    const half = (CELLS / 2) * CELL;
    const outer = half + FRAME_WIDTH;

    // The table the board lies on, wide enough for the ledge beyond the gap.
    const tableLeft = BOARD_X - outer - 0.1, tableRight = BOARD_X + half + FRAME_WIDTH + LEDGE_LENGTH + 0.1;
    const tableTop = BOARD_TOP - BOARD_THICKNESS;
    const tableWidth = tableRight - tableLeft, tableDepth = 2 * outer + 0.2;
    r.body({
      name: 'table', at: [(tableLeft + tableRight) / 2, 0, BOARD_Z], fixed: true, color: TABLE,
      parts: [
        part.box([tableWidth, 0.04, tableDepth], { at: [0, tableTop - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.06, tableTop - 0.04, 0.06], {
          at: [sideX * (tableWidth / 2 - 0.07), (tableTop - 0.04) / 2, sideZ * (tableDepth / 2 - 0.07)],
        }))),
      ],
    });

    // The board: a plate, a frame round it with one gap, at the right end of the exit row, and a ledge beyond the gap
    // with a low lip either side. Each block's groove is drawn the length of its row or column; the red block's runs
    // on through the gap and along the ledge.
    const exitZ = (EXIT_ROW - (CELLS - 1) / 2) * CELL; // the exit row's middle, from the board's middle
    const ledgeX = half + FRAME_WIDTH + LEDGE_LENGTH / 2;
    const frameFar = exitZ - CELL / 2, frameNear = exitZ + CELL / 2; // the gap's sides
    const lipWidth = 0.025;
    const boardParts: PartDef[] = [
      part.box([2 * outer, BOARD_THICKNESS, 2 * outer], { at: [0, -BOARD_THICKNESS / 2, 0], color: WOOD }),
      // The frame: far and near rails, the left rail, and the right rail in two, either side of the gap.
      ...[-1, 1].map((side) => part.box([2 * outer, FRAME_HEIGHT, FRAME_WIDTH], { at: [0, FRAME_HEIGHT / 2, side * (half + FRAME_WIDTH / 2)], color: FRAME })),
      part.box([FRAME_WIDTH, FRAME_HEIGHT, 2 * half], { at: [-(half + FRAME_WIDTH / 2), FRAME_HEIGHT / 2, 0], color: FRAME }),
      part.box([FRAME_WIDTH, FRAME_HEIGHT, frameFar + half], { at: [half + FRAME_WIDTH / 2, FRAME_HEIGHT / 2, (frameFar - half) / 2], color: FRAME }),
      part.box([FRAME_WIDTH, FRAME_HEIGHT, half - frameNear], { at: [half + FRAME_WIDTH / 2, FRAME_HEIGHT / 2, (frameNear + half) / 2], color: FRAME }),
      // The ledge beyond the gap, its two lips, and a stop across its end.
      part.box([LEDGE_LENGTH, BOARD_THICKNESS, CELL + 2 * lipWidth], { at: [ledgeX, -BOARD_THICKNESS / 2, exitZ], color: WOOD }),
      ...[-1, 1].map((side) => part.box([LEDGE_LENGTH, FRAME_HEIGHT / 2, lipWidth], {
        at: [ledgeX, FRAME_HEIGHT / 4, exitZ + side * (CELL / 2 + lipWidth / 2)], color: FRAME,
      })),
      part.box([lipWidth, FRAME_HEIGHT / 2, CELL + 2 * lipWidth], { at: [half + FRAME_WIDTH + LEDGE_LENGTH - lipWidth / 2, FRAME_HEIGHT / 4, exitZ], color: FRAME }),
    ];
    const groove = ({ horizontal, line }: { horizontal: boolean; line: number }): PartDef => {
      const across = (line - (CELLS - 1) / 2) * CELL;
      return part.box(horizontal ? [2 * half, 0.002, GROOVE_WIDTH] : [GROOVE_WIDTH, 0.002, 2 * half], {
        at: horizontal ? [0, 0.0005, across] : [across, 0.0005, 0], color: GROOVE, visualOnly: true, unlined: true,
      });
    };
    boardParts.push(...blocks.map(groove));
    boardParts.push(part.box([FRAME_WIDTH + LEDGE_LENGTH - lipWidth, 0.002, GROOVE_WIDTH], {
      at: [half + (FRAME_WIDTH + LEDGE_LENGTH - lipWidth) / 2, 0.0005, exitZ], color: GROOVE, visualOnly: true, unlined: true,
    }));
    const board = r.body({ name: 'board', at: [BOARD_X, BOARD_TOP, BOARD_Z], fixed: true, color: FRAME, parts: boardParts });

    // The blocks, each on its own clicked slide along its groove, a stop a cell. Built on the board, a block does not
    // touch it (a jointed body does not collide with its partner) and rides on its slide just clear of it, so nothing
    // rubs; blocks collide only with one another. A left click slides a block right, or away from the player.
    let red: BodyRef | undefined;
    for (const placed of blocks) {
      const kind = BLOCK_KINDS[placed.letter];
      const middle = placed.position + (placed.length - 1) / 2;
      const at: Vec3 = placed.horizontal
        ? [columnX({ column: middle }), BLOCK_Y, rowZ({ row: placed.line })]
        : [columnX({ column: placed.line }), BLOCK_Y, rowZ({ row: middle })];
      const long = placed.length * CELL - CLEARANCE, wide = CELL - CLEARANCE;
      const body = r.box({
        name: kind.name, at, size: placed.horizontal ? [long, BLOCK_HEIGHT, wide] : [wide, BLOCK_HEIGHT, long],
        mass: MASS_PER_CELL * placed.length, color: kind.color, friction: 0.3, restitution: 0,
      });
      // Stops: every place along its row or column, and for the red block on through the gap to the ledge's end. A
      // horizontal block's stop k stands at column k; a vertical one's at row 6 - length - k, counting up from the near
      // side, so a left click (the next stop) takes it away from the player.
      const lastStop = placed.letter === 'R' ? RED_OUT : CELLS - placed.length;
      const start = placed.horizontal ? placed.position : CELLS - placed.length - placed.position;
      const stops = Array.from({ length: lastStop + 1 }, (_, stop) => (stop - start) * CELL);
      r.slide(board, body, {
        at, axis: placed.horizontal ? [1, 0, 0] : [0, 0, -1], stops, start, ...MOTOR,
        handle: { name: kind.name, along: placed.horizontal ? [1, 0, 0] : [0, 0, 1] },
      });
      if (placed.letter === 'R') red = body;
    }
    const redPlaced = blocks.find((block) => block.letter === 'R');
    if (!red || !redPlaced?.horizontal || redPlaced.line !== EXIT_ROW) throw new Error('shunting-yard: the red block lies along the exit row');

    // The goal: the red block on the ledge, clear of the frame, at its last stop.
    r.goal(r.outline(red, { at: [columnX({ column: RED_OUT + 0.5 }), BLOCK_Y, rowZ({ row: EXIT_ROW })] }));
  },
});
