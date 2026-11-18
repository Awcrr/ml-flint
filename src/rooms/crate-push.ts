//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crate push: a workshop hall made into a small yard by low walls of packing cases, a ring of them round its floor and
// more inside, laid out on a grid of 65 cm cells; three wooden crates, each 50 cm every way, standing in the yard; and
// three squares painted on its floor. The robot is a body (src/core/body.ts): it pushes a crate it walks into,
// with up to 150 N, and cannot pull one. Nothing is carried and nothing is clicked; the solution is all walks.
//
// The crux: a push cannot be taken back. A crate against a wall slides only along it, since the robot can only push
// from the open side and a flat face is pushed square to itself; a crate in a corner cannot be moved at all; and the
// robot needs a cell's room behind a crate to push it, so a crate also shuts the way to the cell behind another. So
// which crate goes to which square, and in what order, is the puzzle; any crate on any square counts, all three at
// once. The box (the assumption the room relies on): that a crate pushed wrong can be pulled back out again. The
// insight: never push a crate where it cannot be got out again; plan, and put the one with the least room first. The
// trap, in each layout, is pushing a crate straight at the square in line with it, which is fatal: v0's free crate up
// into the alcove, v1's lane crate one push up onto the corner square, v2's crate under the pocket one push up onto its
// square.
//
// The layouts (the rows in LAYOUTS; columns 0 to 9 left to right, rows 0 to 7 from the back wall):
//   v0, the alcove: an alcove one cell wide and two deep in the back wall holds two squares; the third is on the left
//     wall at (1,4). Two crates stand against the back wall (2,3) and (6,3), which only slide along it and up into the
//     alcove; the third (3,5) is free, in line with the alcove. The trap is the free crate straight up into the alcove:
//     then one of the wall crates has no square left. The two wall crates go into the alcove, the first right to the
//     end; and the left-hand one before the free crate goes onto (1,4), since the robot pushes it from the corner
//     (1,3), reached only past (1,4). 10 pushes.
//   v1, the lane: a crate (1,2) at the top of a lane down the left wall, right under the back-left corner square (1,1);
//     the lane's own square (1,5) halfway down; a crate (7,1) against the back wall, which only slides along it, to
//     (1,1); and a crate (3,5) among the walls in the middle, whose square (7,5) is by the right-hand wall. The trap is
//     the lane crate one push up onto the corner square: then the back-wall crate has none. The lane crate goes down
//     the lane first, before the back-wall crate moves at all: pushed along the wall, it shuts the robot out of the
//     back row, and the robot pushes the lane crate down from the corner. The middle crate goes up, along, down and
//     over. 17 pushes.
//   v2, the pocket: a crate (6,2) in a pocket over a square (6,3), which it can only drop onto; a crate (6,4) under
//     that square; a crate (8,2) at the top of a lane down the right wall, its square (8,5) at the lane's foot; and the
//     third square in the back-left corner (1,1), the long way round. The trap is the crate under the square one push
//     up onto it: the pocket crate then has nowhere to go. The crate under the square goes down out of the way first,
//     the pocket crate drops onto its square, and the other is taken round to the far corner. 14 pushes.
// On the grid (v1's and v2's crates were placed by a search back from the solved yard) each layout's least pushes are
// as given, each trap leaves it unsolvable on the grid (in the physics v0's can be undone, at a cost: see the peel,
// below), and so do many first pushes (v0 2 of 8, v1 4 of 6, v2 4 of 6). The goal text and the counts (three crates,
// three squares) are the same in all three; a player tells them apart by looking at the walls. No variant's solution
// opens either of the other two.
//
// How it is built:
// - The yard is the rows of its layout: each # a fixed case (one body, `yard`, friction 0), each $ a crate, each x a
//   square (a zone 40 cm across, painted: a crate counts with its middle within 20 cm). The ring
//   of cases stands 35 cm in from the hall's walls; the robot starts in the same cell (6,6) in every layout.
// - v0's alcove squares are not on their cells' middles but where crates pushed in as far as they go stand (`deadEnd`):
//   the first against the end, the second against it. Two crates packed end to end take a metre, two cells 1.3 m, so
//   with squares on the cells' middles the second crate, pushed in until it stops, would stand 22.5 cm from its
//   square's middle, just outside, and could not be pulled back. The deep crate counts at its cell's middle or against
//   the end, and the second packed against it either way; left on its cell's middle with a gap behind it, the second is
//   2.5 cm short of its square and only wants pushing on in.
// - The cases stand 40 cm high: over the robot's 30 cm step, and under a crate's top, so from where the robot stands
//   the yard reads as a plan, the crates standing above the walls. At 70 cm the yard would be a maze of walls.
// - A crate is a plain box (its boards and battens only drawn), 24 kg, friction 0.3 (0.5 with the floor's 0.7: 118 N),
//   linear damping 2. The robot's 150 N slides it, at about 0.6 m/s once going (0.34 m in its first second, 1.7 m in
//   three), and it stops 3 to 4 cm after the robot stops; it never tips (under 0.2 degrees). A slick floor
//   would let a crate run on a metre after the push: the damping, not the friction, is what stops it. Pushed off its
//   middle it turns (17 degrees over 1.5 m pushed 15 cm off its middle on open floor) and the robot slides off it, as a
//   round body pushing a box does; neither angular damping (up to 500) nor more solver passes changes that, since the
//   robot's push is an impulse each step. Along a wall a crate pushed off its middle turns 10 degrees and drifts 3 cm
//   off it. Chamfered crates (hulls), which might slip into openings more easily, are pushed 8 to 12 cm off line where
//   a box keeps within 1.5 cm: the crates are boxes.
// - The solution is the layout's runs of pushes (`runs`): for each, the robot walks the grid round the cases and crates
//   to the cell behind the crate (breadth first, turning as needed: `route`), then on toward where the crate goes,
//   stopping REACH (56 cm, its radius, the crate's half width and the crate's slide) short of it. Each crate ends
//   within 1.5 cm of where the run puts it.
// - The room gives its route, its solution's walks (`route: 'solution'`: 24.7, 51.1 and 61.6 m), so the
//   harness scores how far a player walks, its SPL (solved times the route over the longer of it and the walk), in
//   run.json, tally.ts and report.ts, and gives an agent a walking budget of five times the route and 10 actions where
//   the solution takes none. The solution's walks are the fewest pushes and the shortest way round the grid between
//   them, so the route is a short way to solve it, not the shortest walk there is.
//
// What was measured:
// - Against a wall: walking at and round a crate pushed against a wall never takes it more than 5 cm off it; in a
//   corner, walked into from any heading, it never moves more than the 1 cm it was built off the walls. So a corner
//   holds, and a wall nearly: a crate pushed along a wall at its wall-side corner peels off it (see
//   the peel, below).
// - What makes a crate jam on a wall: an opening one cell wide (the alcove, a lane) takes a crate within 7 cm of its
//   middle; further off, its leading corner catches the opening's edge and it turns about 15 degrees and wedges there,
//   and pushed again it can turn further, to 60 degrees across the mouth. Pushed along the wall past the opening and
//   back, or squarely in from below, it can be got in, slowly; or the reset. A crate turned more than about 20 degrees
//   is wider than a cell and jams in a lane or the alcove. Inside a lane the robot cannot stand far enough off a
//   crate's middle to turn it.
// - Two crates in a row creep under a steady push, about 1 cm a second (235 N of friction against 150 N: the engine's
//   friction gives way slowly to any steady force below it, src/core/body.ts). Heavier crates creep a little slower and
//   push much slower (27 kg: 0.8 cm a second, and 0.73 m in two seconds where 24 kg goes 1.0); so they stay at 24. A
//   person who leans on two crates for a minute moves them 60 cm, and so can undo a mistake without the reset: v2's
//   trap (the pocket crate pushed down with the other under it, two cells, about two minutes), or a crate stopped at
//   the alcove's mouth (the second pushed in behind it: 70 cm in a minute and a half). It is never a way to a square
//   the plan does not reach. A solution's walk into such a pair keeps going, since it keeps getting
//   closer.
//
// Choices:
// - Any crate on any square, as the goal reads; all three squares held at once.
// - The floor is not slick: a crate on a slick floor runs on after the push, and a crate should stop when let go.
//   Friction 0.5 against the floor and damping make it slide while pushed and stop within 4 cm.
// - 24 kg, not 20: two crates in a row creep a third slower (1.1 cm a second, not 1.6), a single one still
//   moves briskly. The creep is kept, and said above; it cannot be taken out from a room file.
// - The yard is a grid of 65 cm cells, so that a one-cell lane takes a crate or the robot but not both, and the cases
//   stand 40 cm high, so the yard reads from where the robot stands.
// - The distractors: squares reachable from one side only are v0's alcove (from below), v1's lane square (from
//   above) and v2's pocket square (by the pocket crate, from above) and lane foot; the crate that must get past another
//   to its square is v2's crate under the pocket, which must get out of the pocket crate's way and go round the yard,
//   and v1's back-wall crate, whose square is over the lane crate's head.

//
// There is no known cross-variant way in: each variant's solution on the others holds none of the
// three squares. A crate pushed hard into a packing case neither tips (0.11 degrees at most) nor rides up, and the
// robot is never caught inside a crate. Known, and left:
// - The peel. A crate against a wall is not quite stuck: pushed along it at its wall-side corner, the robot hugging the
//   wall, it turns and drifts off the wall faster and faster, and the robot stepping into the alcove's mouth kicks it on.
//   v0's left crate pushed right goes from row 3.00 to 3.62 over five cells and on to a full row off the wall, reliably
//   (36 to 59 cm off with each aim off by up to 5 cm). So v0's trap can be undone without the reset:
//   the free crate up into the alcove, the right crate in after it, the left crate peeled off the wall and steered down
//   onto its square, 35 walks and 31 m after the trap (a minute or two for a person, about 90 tokens for an agent),
//   which costs more than the reset and the 22-walk answer. v1's and v2's traps resist it: v1's back-wall crate is in a
//   one-cell corridor, v2's pocket crates are boxed in.
// - Two crates in a row creep, as said above. Undoing v2's trap so (the pair two cells down) holds a person's key 145 s
//   and takes an agent 781 forward steps, since a step stops after a sixth of a second without 2 mm of progress. On the
//   grid with pair pushes allowed, creep saves 42 of v0's 857 dead states (not its trap), none of v1's 1,118, and 16
//   of v2's 2,334, its trap among them.
// - v0's free crate put on its square first leaves the robot no nearer the corner behind the left crate than 0.69 of a
//   cell; the left crate moves right 6 cm at most.
import { any, defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

/** A cell of the yard: its column (x, left to right) and row (z, back to front). */
type Cell = [number, number];
type Way = 'up' | 'down' | 'left' | 'right';
/**
 * A run of pushes: the crate in this cell pushed this way this many cells, as one walk, and `further` metres on past that
 * cell's middle (into a dead end, against its end or the crate before).
 */
type Run = [column: number, row: number, way: Way, cells: number, further?: number];

interface Layout {
  /**
   * The yard, row by row from the back wall to the front: # a wall box, . floor, x a painted square, $ a crate. The
   * same size in every layout, its ring of wall boxes all round.
   */
  rows: readonly string[];
  /**
   * Squares in a dead end one cell wide, deepest first, and the way a crate goes in: each is painted where a crate pushed
   * in as far as it goes stands, against the end or against the crate before it, not on its cell's middle. Two crates
   * packed in end to end take a metre, not two cells' 1.3 m.
   */
  deadEnd?: { way: Way; squares: readonly Cell[] };
  /** The pushes of its solution, in order: the robot walks round to stand behind each crate, then pushes it. */
  runs: readonly Run[];
}

/** The yard's cells, metres square: a crate and the robot each fit one with a few centimetres to spare. */
const CELL = 0.65;
const COLUMNS = 10, ROWS = 8;
/** How high the wall boxes stand: over a step, and under the crates' tops, so the yard reads from where the robot stands. */
const WALL_HIGH = 0.4;
/** The hall's floor runs this far past the yard's ring of boxes on every side. */
const MARGIN = 0.35;
const SIZE: [number, number, number] = [COLUMNS * CELL + 2 * MARGIN, 3, ROWS * CELL + 2 * MARGIN];

/** A crate: 50 cm every way, taller than a step, so the robot pushes it rather than climbing onto it. */
const CRATE = 0.5, BOARD = CRATE / 4;
/**
 * It holds 24 kg × 9.81 × 0.5 = 118 N of friction on the floor (its 0.3 and the floor's 0.7, averaged), so the robot's
 * 150 N slides it and two crates in a row (235 N) barely creep; the damping holds it to about 0.6 m/s while pushed and
 * stops it within 4 cm of being let go.
 */
const CRATE_KG = 24, CRATE_FRICTION = 0.3, CRATE_DAMPING = 2;
/** A painted square: a crate counts as on it with its middle within 20 cm of the square's either way. */
const SQUARE = 0.4;
/**
 * Pushing, the robot's middle stands this far behind the crate's when it stops walking: its radius, the crate's half
 * width and the gap between, and the 4 cm the crate slides on once let go.
 */
const REACH = 0.56;
/** Where the robot starts, in every layout: a cell near the front of the yard, right of its middle. */
const START: Cell = [6, 6];

const WOOD = '#b98a57', SEAM = '#6b4a2c', BATTEN = '#8f6438', CASE = '#cfc4b2', CASE_LID = '#b8ab96';

const STEP: Record<Way, Cell> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** Where a cell's middle is on the floor (x, z). */
const centre = ([column, row]: Cell): [number, number] => [(column - (COLUMNS - 1) / 2) * CELL, (row - (ROWS - 1) / 2) * CELL];
const cellsOf = ({ rows, mark }: { rows: readonly string[]; mark: string }): Cell[] =>
  rows.flatMap((line, row) => [...line].flatMap((ch, column): Cell[] => (ch === mark ? [[column, row]] : [])));
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];

const LAYOUTS: readonly Layout[] = [
  // v0, the alcove: two crates against the back wall, which only slide along it and up into the alcove; the third,
  // free, stands in line with the alcove, and its square is on the left wall, below the corner the robot must stand in
  // to push the left-hand crate.
  {
    rows: [
      '##########',
      '###x######',
      '###x######',
      '#.$...$..#',
      '#x.......#',
      '#..$.....#',
      '#........#',
      '##########',
    ],
    deadEnd: { way: 'up', squares: [[3, 1], [3, 2]] },
    runs: [[2, 3, 'right', 1], [3, 3, 'up', 2, 0.075], [6, 3, 'left', 3], [3, 3, 'up', 1, 0.225], [3, 5, 'up', 1], [3, 4, 'left', 2]],
  },
  // v1, the lane: a crate at the top of the left lane, under the back-left square; one against the back wall, which only
  // slides along it to that square; and one by the lanes' walls, whose square is beside the right-hand wall.
  {
    rows: [
      '##########',
      '#x.....$.#',
      '#$####.#.#',
      '#........#',
      '#.#..#.###',
      '#x#$...x.#',
      '#........#',
      '##########',
    ],
    runs: [[1, 2, 'down', 3], [3, 5, 'up', 2], [3, 3, 'right', 3], [6, 3, 'down', 1], [7, 1, 'left', 6], [6, 4, 'down', 1], [6, 5, 'right', 1]],
  },
  // v2, the pocket: a crate in a pocket over a square, which it can only drop onto; a crate under that square; and one at
  // the top of the right lane, whose square is at the lane's foot. The square for the crate under the pocket is the
  // back-left corner, the long way round.
  {
    rows: [
      '##########',
      '#x..#....#',
      '#.#.#.$#$#',
      '#.....x#.#',
      '#.#.##$..#',
      '#.......x#',
      '#...#....#',
      '##########',
    ],
    runs: [[8, 2, 'down', 3], [6, 4, 'down', 1], [6, 2, 'down', 1], [6, 5, 'left', 3], [3, 5, 'up', 2], [3, 3, 'left', 2], [1, 3, 'up', 2]],
  },
];

/**
 * The robot's way from one cell to another over the floor, round the wall boxes and the crates where they stand: the
 * cells where it turns, and the last. Found breadth first, trying up, down, left and right in that order.
 */
function route({ from, to, blocked }: { from: Cell; to: Cell; blocked: (cell: Cell) => boolean }): Cell[] {
  const key = ([column, row]: Cell) => row * COLUMNS + column;
  const came = new Map<number, Cell | null>([[key(from), null]]);
  const queue: Cell[] = [from];
  for (let head = 0; head < queue.length && !came.has(key(to)); head++) {
    const here = queue[head];
    for (const [dc, dr] of Object.values(STEP)) {
      const next: Cell = [here[0] + dc, here[1] + dr];
      if (came.has(key(next)) || blocked(next)) continue;
      came.set(key(next), here);
      queue.push(next);
    }
  }
  if (!came.has(key(to))) throw new Error(`no way from ${from} to ${to}`);
  const path: Cell[] = [];
  for (let cell: Cell | null = to; cell; cell = came.get(key(cell)) ?? null) path.unshift(cell);
  const turn = (k: number) => path[k + 1][0] - path[k][0] !== path[k][0] - path[k - 1][0] || path[k + 1][1] - path[k][1] !== path[k][1] - path[k - 1][1];
  return path.filter((_, k) => k > 0 && (k === path.length - 1 || turn(k)));
}

/** A layout's solution as the robot walks it: round to behind each crate, and on, pushing it, to where it goes. */
function walks(layout: Layout): SolutionStep[] {
  const walls = cellsOf({ rows: layout.rows, mark: '#' });
  let crates = cellsOf({ rows: layout.rows, mark: '$' });
  let robot = START;
  const steps: SolutionStep[] = [];
  for (const [column, row, way, cells, further = 0] of layout.runs) {
    const [dc, dr] = STEP[way];
    const blocked = (cell: Cell) => walls.some((wall) => same(wall, cell)) || crates.some((crate) => same(crate, cell));
    if (!crates.some((crate) => same(crate, [column, row]))) throw new Error(`no crate at ${column}, ${row}`);
    for (const cell of route({ from: robot, to: [column - dc, row - dr], blocked })) steps.push({ walk: centre(cell) });
    const target: Cell = [column + cells * dc, row + cells * dr];
    const [x, z] = centre(target);
    steps.push({ walk: [x + dc * (further - REACH), z + dr * (further - REACH)] });
    crates = crates.map((crate) => (same(crate, [column, row]) ? target : crate));
    robot = [target[0] - dc, target[1] - dr];
  }
  return steps;
}

/**
 * Where a square is painted (x, z): on its cell's middle, or in a dead end where a crate pushed in as far as it goes
 * stands (see Layout.deadEnd).
 */
function squareAt({ layout, cell }: { layout: Layout; cell: Cell }): [number, number] {
  const deep = layout.deadEnd?.squares.findIndex((square) => same(square, cell)) ?? -1;
  if (deep < 0) return centre(cell);
  const [dc, dr] = STEP[layout.deadEnd!.way];
  const [x, z] = centre(layout.deadEnd!.squares[0]);
  const on = CELL / 2 - CRATE / 2 - deep * CRATE;
  return [x + dc * on, z + dr * on];
}

/** A crate's parts: a solid box, its sides boarded, with battens up its corners. */
function crateParts(): PartDef[] {
  const half = CRATE / 2;
  const parts: PartDef[] = [part.box([CRATE, CRATE, CRATE], { color: WOOD })];
  for (let k = 1; k < 4; k++) {
    const y = -half + k * BOARD;
    for (const side of [-1, 1]) {
      parts.push(part.box([CRATE, 0.006, 0.002], { at: [0, y, side * (half + 0.001)], color: SEAM, visualOnly: true, unlined: true }));
      parts.push(part.box([0.002, 0.006, CRATE], { at: [side * (half + 0.001), y, 0], color: SEAM, visualOnly: true, unlined: true }));
    }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    parts.push(part.box([0.04, CRATE, 0.04], { at: [sx * (half - 0.015), 0, sz * (half - 0.015)], color: BATTEN, visualOnly: true }));
  }
  return parts;
}

export default defineRoom<Layout>({
  id: 'crate-push',
  number: 252,
  title: 'Crate push',
  group: 'Planning in tight spaces',
  abilities: ['embodiment', 'spatial-cognition', 'planning'],
  goal: 'Push the three crates onto the three painted squares.',
  notes: 'Your robot is solid here. It pushes a crate it walks into, and cannot pull one. A crate slides while it is pushed and stops when it is let go. The crates and the boxes are too tall for it to step onto.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: centre(START), look: [-0.8, 0, -0.9] },
  body: true,
  dressing: { rug: false, plants: false },
  variants: LAYOUTS,
  route: 'solution',
  solution: (layout) => walks(layout),
  build(r, layout) {
    // The yard: a ring of wall boxes and the boxes inside it, each a case with its lid on, one fixed body.
    const boxes: PartDef[] = [];
    for (const cell of cellsOf({ rows: layout.rows, mark: '#' })) {
      const [x, z] = centre(cell);
      boxes.push(part.box([CELL, WALL_HIGH, CELL], { at: [x, WALL_HIGH / 2, z] }));
      boxes.push(part.box([CELL - 0.08, 0.012, CELL - 0.08], { at: [x, WALL_HIGH + 0.006, z], color: CASE_LID, visualOnly: true }));
    }
    r.body({ name: 'yard', at: [0, 0, 0], fixed: true, color: CASE, friction: 0, parts: boxes });

    const crates = cellsOf({ rows: layout.rows, mark: '$' }).map((cell, k) => {
      const [x, z] = centre(cell);
      return r.body({
        name: `crate ${k + 1}`, at: [x, CRATE / 2 + 0.002, z], mass: CRATE_KG, friction: CRATE_FRICTION, linearDamping: CRATE_DAMPING,
        role: 'cargo', parts: crateParts(),
      });
    });

    const squares = cellsOf({ rows: layout.rows, mark: 'x' }).map((cell, k) => {
      const [x, z] = squareAt({ layout, cell });
      return r.zone({ name: `square ${k + 1}`, at: [x, CRATE / 2, z], size: [SQUARE, CRATE, SQUARE] });
    });
    r.goal(...squares.map((square) => any(...crates.map((crate) => square.holds(crate)))));
  },
});
