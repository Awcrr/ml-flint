//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Loft maze: a hall 9 m square and 4.4 m high, nearly all of it a maze of board walls 1.9 m high, passages a metre wide
// between them, roofed with glass just over the walls' tops. In the back left corner a loft stands 2.25 m up, a deck 2.3
// m square railed along its two open edges, with a stair of nine 25 cm rises up to it from the start, a pen along the
// back wall, and another stair down from it along the left wall, in a stairwell, to the maze's mouth. Deep inside the
// maze one dead-end bay is painted green: its floor, where the patch is (a zone the robot's feet must stand in), and its
// walls, inside and along their tops. Nothing else is in the room. The robot is a body here (body.ts).
//
// The crux: survey knowledge against route knowledge. From the loft the maze is a plan: every wall's top is capped in
// dark wood, so each wall reads as a line, and the painted bay shows among them. From the floor the walls stand 30 cm
// over the eye and nothing shows but the passage the robot is in. So the player looks from the loft, traces the way
// from the foot of the stair down to the bay, keeps its turns, and walks it. The box: a goal that is seen can be walked
// straight to. The trap: walking at where the bay looked to be from the loft, which the walls turn aside. A walk
// straight at the patch, sliding along whatever wall it meets as the robot does, gets there from the mouth in no
// variant: in v0 from 10 of the 54 other maze cells, in v1 from 6 and in v2 from 8, all round the fork and its pockets
// at the right.
//
// The variants: three mazes that share their first stretch and part only deep in, each with its bay at the end of a
// pocket of its own, and the same loft, stairs, pen, mouth and hall. Cells are counted as the maps below draw them,
// column then row from the loft's corner (0, 0); the mouth is (0, 4). From the mouth the three ways are one for 14 cells,
// the trunk: east two, south, east, south two to the front wall, east along it to the right-hand corner, north three up
// the right wall and west one, to a fork at (6, 4) where three pockets part. In each maze the other two pockets end at a
// wall a cell short of the cells that are the bays in the other mazes, and those cells open off a side passage instead.
//   v0  The bay at (5, 1), toward the back wall right of the middle, 3.9 m from the loft's corner and 6.6 m from the
//       mouth; it opens east. Its pocket runs north from the fork three cells and turns west into it: the shortest way is
//       18 cells (20.3 m) with 8 turns; following the left-hand wall from the mouth takes 50 cells (56 m, 2.8 times as
//       far), the right-hand wall 46 (2.6 times). The lure: v2's pocket, a dead end at (5, 3) running north at the bay
//       and stopping a cell short of it.
//   v1  The bay at (4, 6), front middle, 5.7 m from the loft's corner; it opens east, and the trunk passes on the other
//       side of its west wall. Its pocket runs south two cells and west two into it: 18 cells (20.3 m), 8 turns; either
//       hand 48 cells (54 m, 2.7 times). The lure: a dead end at (2, 6) whose passage runs east at the bay and stops a
//       cell short, the trunk between.
//   v2  The bay at (4, 3), the middle, 3.2 m from the loft's corner; it opens east. Its pocket, the shortest, runs west
//       one, north one and west into it: 17 cells (19.1 m), 8 turns; the left hand 49 cells (55 m, 2.9 times), the right
//       43 (48 m, 2.5 times). The lure: a dead end at (2, 3) whose passage runs east at the bay and stops a cell short.
// From the start, the way up over the loft and down to the mouth is 9.4 m more in every variant: 29 to 30 m to the
// patch by the shortest way, 58 to 66 m by a wall. Each maze has 3 loops (a spanning tree of its 55 cells and three
// openings more), no open square of four cells, and the same 45 lengths of wall. Any two mazes differ in 6 to 8 of
// them, none on the trunk and none along the pockets but at their ends: where the bays open, and where each maze has
// its loops. So they are told apart by the paint, seen from the loft, or by walking them. Each variant's walk played
// on the others stays shut: it goes all the way down its pocket there and is walled off at its last step, into the bay.
//
// What walking for free means here. Walking counts no action, and nothing in the room is clicked, taken or put, so
// every solve takes no actions at all: the counter reads 0 for the player who planned from the loft and for one who
// followed a wall blind, and the room never tells them apart by actions. A wall-follower gets there in every variant
// (the distractor), but walks 2.5 to 2.9 times as far. So the room tests a player only by how far they walk, which the
// recording keeps (its walking and the camera's path), and by what that costs them: for a person, time on the clock
// (the shortest way is about 10 s at a walk from the start, a wall about 20 s, and a person lost without a plan walks
// far longer than either); for an agent, steps of 0.6 m (or 1.08 m with Shift), about 50 from the start by the shortest
// way against about 100 by a wall, each a turn of the model with its tokens and time, besides the turns to look. A
// fixed plan that needs no looking at the plan does solve it: keeping a hand on a wall, which costs the walk. A bay
// inside a loop, where no wall from the mouth reaches it, would leave only the plan or a walk that keeps track of where
// it has been, the room's own crux, but the wall-follower is meant to get there, so it does. The room gives its route,
// its solution's walks (`route: 'solution'`: 29.7 m from the start in v0 and v1 and 28.6 m in v2, the shortest way up
// over the loft and through the maze), so the harness scores how far a player walks: its SPL, solved times the route
// over the longer of it and the walk (a wall-follower 0.44 to 0.50), in run.json, tally.ts and report.ts. It gives an
// agent a walking budget of five times the route, and 10 actions where its solution takes none.
//
// Why it is built so:
// - The robot starts in a pen at the foot of the stair up, not on the loft. The engine stands a body's feet on the
//   floor where the room starts it (Body's constructor in src/core/body.ts takes x and z, and checkRoom wants the start
//   clear of every part from the floor up; the reset puts it back there), so it cannot start on a deck. The pen is
//   walled off from the maze: its only way out is up over the loft and down the other stair, so every player stands on
//   the loft before walking into the maze. A start on the loft needs the body to land on the highest top under the
//   spawn (Body's constructor, which Sim.buildBody calls at the start and on every reset, and checkRoom's start check);
//   the spawn here would then be one line to change.
// - The loft stands 2.25 m up (nine rises), and the walls 1.9 m: the eye on the deck is 1.95 m over the walls' tops.
//   With a 1.5 m loft and 2 m walls (1.1 m), the maze from the loft would be a jumble of near faces with the far half
//   pressed into slivers; at these heights its walls can be traced out to 6 m or so, and the far rows thin out. The
//   hall keeps its 4.4 m; the robot's head clears the ceiling by 37 cm on the deck. 1.9 m is still 30 cm over the eye
//   and 12 cm over the head.
// - The patch's bay is painted, walls and all, not only its floor. A patch on the floor of a passage a metre wide cannot
//   be seen from any loft: to see the floor a metre past a wall's top the sight must fall 1.9 m in that metre, 62 degrees,
//   which from the deck reaches only the cells under the loft's own edge. The bay's tops and the inside of its far walls
//   show from the loft; from the floor they show only looking into the bay, where the patch shows too.
// - The walls' tops are capped in dark wood (drawn only): with the caps the same pale colour as the faces, the plan
//   would not read. The caps are on every wall, so they say nothing but where the walls are.
// - Glass over the maze (drawn only, 1.1 cm over the walls' tops), and panes of it just outside the hall's walls. A
//   camera standing back stops short of any part drawn, so under the glass it stays down among the walls: it rises at
//   most 4.2 mm over their tops, under the caps' tops, too little to see over. With the glass stopping at the hall's
//   walls, a camera backed out through one (cut away, as a camera is let out through a hall's wall) under the glass's
//   edge would rise outside to 2.7 m and look down over the walls. So a pane stands 5 cm outside each hall wall, floor
//   to ceiling, and the camera stops against it, inside the wall's trim (so the wall is still cut away and the camera
//   still sees only the room); the glass runs over the whole tops of the start's two walls, so that no line of sight
//   slips out over a cap under its edge. Over the pen, the stair up and the loft there is no glass: the camera rises
//   there, where the robot is out of the maze and may look anyway.
// - The wall beside the stair up stands 2.75 m, half a metre over the deck: a 1.9 m wall beside a tread 1.75 or 2 m up
//   would be a step onto the walls' tops. The stair down is a stairwell: its wall beside the maze runs to the ceiling,
//   and over the doorway at its foot a bulkhead hangs from the glass's height to the ceiling, 12.5 cm into the mouth,
//   past where a head stepping off the last tread is still that high (to 11.6 cm), with the stairwell's wall carried
//   over the glass to meet it (both drawn only; nothing reaches them). Open beside the maze with a 2.75 m wall, the
//   stair would let a camera backed up it from the mouth or the cells by it rise over that wall or the glass's edge, to
//   as much as 4.25 m over the maze's first cells. The stair down shows the maze only through its doorway: the plan is
//   the loft's. Rails on the deck's open edges keep the robot from walking off it into the maze. Nowhere can the robot
//   get onto a wall.
// - The patch is a dead-end bay, so that its paint marks one cell plainly from above.
//
// How it is built:
// - Each maze is a map (below): 17 lines of 17 characters, '+' at the corners of the 8 by 8 grid of cells (1.125 m
//   apart, so a passage is a metre between boards 12.5 cm thick), '-' and '|' for walls, the letters in the cells that are
//   not maze (L loft, U and D the stairs, S the start) and T where the patch is. The hall's own walls are the maze's edge.
//   build() makes the walls from it: each straight run of '-' one box through the corners it passes, each run of '|' a
//   box between the walls across that meet it (or through a corner nothing meets), stopped at the loft's faces; the stair
//   walls, the bulkhead and the loft are built apart. The solution is worked out from the map too (route, turns): the
//   shortest way from the mouth, walked straight from one turning cell's middle to the next, after the walk up over the
//   loft (by the deck's front corner, where the plan is best seen) and down to the mouth.
// - The three maps share the trunk and the three pockets; each maze's loops, and where its other two bays open, lie
//   three cells or more along the maze from the trunk and pockets, and every map meets these terms: shortest ways of 17
//   or 18 cells, a hand on a wall at 2.5 times or more, a lure, three loops, no open square and a follower who skips
//   seen dead ends at 1.5 times or more. In v0 the passage along the back wall hangs off (7, 1), not off its pocket's
//   end, so that the camera does not see into v0's bay that way from outside the back wall.
// - Everything is fixed: the maze one body of 29 to 32 solid boxes, with its caps, paint, glass and bulkhead drawn only;
//   the loft one block and its rail; each stair's treads blocks from the floor (25 cm deep). No rug or plants: the
//   plants, solid in a room with a body, would stand in the front corner cells.
// - The patch is a zone 80 cm square and 30 cm high on the bay's floor: only feet on the floor, in the bay, count.
//
// Other ways in:
// - A camera standing back does not see over the walls from inside the maze. Against a hall wall, looking away from it
//   about 30 degrees down, with the glass stopping at the walls, it would go out through the cut-away wall under the
//   glass's edge and rise to about 2.7 m, showing the wall caps and the green bay (from v0's front wall at (-0.56,
//   4.22), v1's at (1.69, 4.22) and v2's right wall at (4.22, -1.69)). With the panes outside the hall's walls, the
//   glass run over the start's walls' tops, and the stairwell (above), at those three spots the camera stops at 1.83 m,
//   8 cm short of the wall, close behind the robot's head. Glass run on 3.5 m past the walls would keep the camera down
//   but let it see from out there into the bay round corners the robot cannot see round (in v0 and v2), so it stands no
//   further out than the wall. The camera never stands out past a hall wall; over the maze's cells it never rises over
//   the caps' tops (1.905 m) but in the head of the mouth's doorway (between the glass and the bulkhead, to 3.84 m), and
//   the most it stands over the walls' own tops is 4.2 mm (1.9042 m, against a pane). Higher, it is backed into the
//   stairwell or that doorway's head, from the mouth and the cells that see the doorway, or, from (6, 1) in v1 and v2,
//   slipped along the 3 mm groove where two of the start's rounded walls meet into the strip of the stair up or the pen
//   (to 2.06 m). From none of these does a line of sight reach the maze's floor over a wall, and none stands outside to
//   see into the bay, but for a few poses by the mouth in v0 and v1, where the camera reaches the deck's edge (the last
//   item below).
// - Wall-following in the physics: 50 and 46 cells in v0, 48 and 48 in v1, 49 and 43 in v2 (56.3 and 51.8 m from the
//   mouth, 54.0 and 54.0, 55.1 and 48.4). A follower who skips straight dead ends whose end he can see, and walks to
//   the bay once it is in sight down a straight passage, walks 1.78 to 2.11 times the shortest way.
// - Each variant's walk on the others stays shut.
// - At the mouth the camera stands back up the stairwell, where it sees the stair and the doorway, and from the mouth's
//   back edge as far as the deck's edge, where it sees what the loft shows (in v0 and v1, not in v2: the robot within
//   21 cm of the stair's foot, in the mouth or the west end of the cell beside it, looking south 23 degrees down, and
//   the camera backed up the stairwell onto the deck's edge, 2.84 m up, sees floor across the maze over the walls,
//   through the rail).

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const SIZE: Vec3 = [9, 4.4, 9];
const HALF = SIZE[0] / 2;
/** The maze is a grid of 8 by 8 cells, a cell 1.125 m on a side: a passage a metre wide between walls a board thick. */
const CELLS = 8;
const PITCH = SIZE[0] / CELLS;
const WALL = 0.125;
const WALL_HEIGHT = 1.9;
/**
 * The wall beside the stair up, half a metre over the deck, so that no tread is a step from a wall's top; the one beside
 * the stair down runs to the ceiling, a stairwell.
 */
const STAIR_WALL = 2.75;
/** The stairs' rises and treads, and how many rises: the loft's deck stands RISE * RISES up. */
const RISE = 0.25, RISES = 9, DECK = RISE * RISES;
const TREAD = 0.25;
/** The loft's two faces toward the maze, flush with a wall's face on the grid line between the second and third cells. */
const LOFT_FACE = -HALF + 2 * PITCH + WALL / 2;
/** The rail round the loft's open edges: its posts and rails, and how high its top rail stands over the deck. */
const RAIL = 0.05, RAIL_HEIGHT = 1;
/** The dark caps on the walls' tops, the paint on the bay's tops over them, and the glass over both. */
const CAP = 0.005, GLASS = 0.01, GLASS_Y = WALL_HEIGHT + 2 * CAP + 0.001 + GLASS / 2;
/**
 * How far out past each of the hall's walls a pane of glass stands, floor to ceiling, against which a camera backing out
 * through the wall (cut away) stops: still inside the wall's trim, so the wall is cut away all the same, and never out
 * past it, where it would see the room from where the robot cannot stand.
 */
const PANE_OUT = 0.05;
/**
 * How far into the mouth from the grid line at the stair's foot the bulkhead over its doorway stands (its stair-side
 * face): past where the robot's head, stepping off the lowest tread, is still over the glass's height (to 11.6 cm), so it
 * never meets it.
 */
const BULKHEAD = 0.125;

const WALL_COLOUR = '#dfd3ba', CAP_COLOUR = '#6b4a2c', DECK_COLOUR = '#c9a46e', FACE_COLOUR = '#a8794a', RAIL_COLOUR = '#8f6438';
/** The bay's paint: the palette's goal colour, as the patch on its floor is drawn. */
const PAINT = '#4fa86a';

/** Where grid line `index` (0 to 8) runs, across or along the hall; and the middle of cell `index`. */
const gridLine = (index: number) => -HALF + index * PITCH;
const cellMiddle = (index: number) => -HALF + (index + 0.5) * PITCH;
type Cell = [number, number];
const cellKey = ([column, row]: Cell) => `${column},${row}`;
const WAYS: Cell[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** The cells that are not maze: the loft, the stair up to it from the start, and the stair down from it to the mouth. */
const LOFT = new Set(['0,0', '1,0', '0,1', '1,1']);
const STAIR_UP = new Set(['2,0', '3,0']), STAIR_DOWN = new Set(['0,2', '0,3']);
/** The maze's mouth, where the stair down comes into it. */
const MOUTH: Cell = [0, 4];
/** The strip each stair climbs along, between the hall's wall and the stair's own wall; and its middle line. */
const STRIP: [number, number] = [-HALF, gridLine(1) - WALL / 2];
const STRIP_MIDDLE = (STRIP[0] + STRIP[1]) / 2;

/**
 * A variant: its maze, drawn as the plan seen from above (x across, z down the page; '+' a corner, '-' and '|' walls, L
 * the loft, U and D the stairs, S the start, T the patch's bay).
 */
interface Plan { map: string[] }

const VARIANTS: Plan[] = [
  {
    map: [
      '+-+-+-+-+-+-+-+-+',
      '|L L U U S|     |',
      '+ + +-+-+-+-+-+ +',
      '|L L|     |T  | |',
      '+ +-+ +-+ +-+ + +',
      '|D|         |   |',
      '+ + +-+ + +-+ +-+',
      '|D|     | | | | |',
      '+ + +-+ +-+ + + +',
      '|         |     |',
      '+-+ + +-+ +-+ + +',
      '|   |   |   | | |',
      '+-+ +-+ + +-+ + +',
      '| |   | | |   | |',
      '+ + +-+ +-+-+-+ +',
      '|     |         |',
      '+-+-+-+-+-+-+-+-+',
    ],
  },
  {
    map: [
      '+-+-+-+-+-+-+-+-+',
      '|L L U U S|     |',
      '+ + +-+-+-+-+ + +',
      '|L L|       | | |',
      '+ +-+ +-+-+-+ + +',
      '|D|   |     |   |',
      '+ + +-+ + +-+ +-+',
      '|D|     | | | | |',
      '+ + +-+ +-+ + + +',
      '|         |     |',
      '+-+ + +-+ +-+ + +',
      '|   |   |   | | |',
      '+ + +-+ +-+-+ + +',
      '| |   | |T    | |',
      '+ + +-+ +-+-+-+ +',
      '|     |         |',
      '+-+-+-+-+-+-+-+-+',
    ],
  },
  {
    map: [
      '+-+-+-+-+-+-+-+-+',
      '|L L U U S|     |',
      '+ + +-+-+-+-+ + +',
      '|L L|       | | |',
      '+ +-+ +-+-+-+ + +',
      '|D|         |   |',
      '+ + +-+ +-+-+ +-+',
      '|D|   | |T  | | |',
      '+ + +-+ +-+ + + +',
      '|         |     |',
      '+-+ + +-+ +-+ + +',
      '|   |   |   | | |',
      '+ + +-+ + +-+ + +',
      '| |   | | |   | |',
      '+ + +-+ +-+-+-+ +',
      '|     |         |',
      '+-+-+-+-+-+-+-+-+',
    ],
  },
];

/** Whether the map has a wall (or the hall's) between `cell` and its neighbour the `way` (a step of one cell). */
function walled({ map, cell, way }: { map: string[]; cell: Cell; way: Cell }): boolean {
  return map[2 * cell[1] + 1 + way[1]][2 * cell[0] + 1 + way[0]] !== ' ';
}

/** The cell the map marks T. */
function patchOf({ map }: { map: string[] }): Cell {
  for (let row = 0; row < CELLS; row++) for (let column = 0; column < CELLS; column++) if (map[2 * row + 1][2 * column + 1] === 'T') return [column, row];
  throw new Error('no patch on the map');
}

/** The shortest way through the maze from its mouth to the patch, cell by cell. */
function route({ map }: { map: string[] }): Cell[] {
  const patch = patchOf({ map });
  const cameFrom = new Map<string, Cell | null>([[cellKey(MOUTH), null]]);
  const queue: Cell[] = [MOUTH];
  while (queue.length) {
    const cell = queue.shift()!;
    if (cellKey(cell) === cellKey(patch)) break;
    for (const way of WAYS) {
      const next: Cell = [cell[0] + way[0], cell[1] + way[1]];
      if (next.some((index) => index < 0 || index >= CELLS) || cameFrom.has(cellKey(next)) || walled({ map, cell, way })) continue;
      if (LOFT.has(cellKey(next)) || STAIR_DOWN.has(cellKey(next))) continue;
      cameFrom.set(cellKey(next), cell);
      queue.push(next);
    }
  }
  const cells: Cell[] = [];
  for (let cell: Cell | null | undefined = patch; cell; cell = cameFrom.get(cellKey(cell))) cells.unshift(cell);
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

export default defineRoom<Plan>({
  id: 'loft-maze',
  number: 256,
  title: 'Loft maze',
  group: 'Finding the way',
  abilities: ['spatial-cognition', 'memory'],
  goal: 'Walk to the painted patch inside the maze and stand on it.',
  notes: 'Your robot is solid here. It steps up onto a top no more than 30 cm above where it stands, and anything taller is in its way. The maze is roofed with glass just over its walls.',
  palette: 'orchard',
  size: SIZE,
  spawn: { at: [0.55, STRIP_MIDDLE], look: [-3, 2.9, STRIP_MIDDLE] },
  body: true,
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  route: 'solution',
  solution: (v): SolutionStep[] => {
    const steps: SolutionStep[] = [
      // Up the stair onto the loft, to its corner over the maze, along to the head of the other stair and down it.
      { walk: [-2.9, STRIP_MIDDLE] },
      { walk: [-2.55, -2.55] },
      { walk: [STRIP_MIDDLE, -2.55] },
      { walk: [STRIP_MIDDLE, cellMiddle(MOUTH[1])] },
    ];
    for (const [column, row] of turningCells({ cells: route({ map: v.map }) })) steps.push({ walk: [cellMiddle(column), cellMiddle(row)] });
    return steps;
  },
  build(r, v) {
    const map = v.map;
    const parts: PartDef[] = [];
    const paint = ({ size, at }: { size: Vec3; at: Vec3 }) => parts.push(part.box(size, { at, color: PAINT, visualOnly: true, unlined: true }));
    /** A wall from x0 to x1 and z0 to z1, and its dark cap. */
    const wallBox = ({ x0, x1, z0, z1, height = WALL_HEIGHT }: { x0: number; x1: number; z0: number; z1: number; height?: number }) => {
      const middle: [number, number] = [(x0 + x1) / 2, (z0 + z1) / 2];
      parts.push(part.box([x1 - x0, height, z1 - z0], { at: [middle[0], height / 2, middle[1]] }));
      parts.push(part.box([x1 - x0, CAP, z1 - z0], { at: [middle[0], height + CAP / 2, middle[1]], color: CAP_COLOUR, visualOnly: true, unlined: true }));
    };
    const inLoft = (column: number, row: number) => LOFT.has(`${column},${row}`);
    // A wall across (along x) on grid line `line` in column `column`, and one along (along z) on grid line `line` in row
    // `row`: as the map draws them, but for the loft's own faces and the stairs' walls, built apart.
    const across = (column: number, line: number) => line > 0 && line < CELLS && map[2 * line][2 * column + 1] === '-'
      && !inLoft(column, line - 1) && !inLoft(column, line) && !STAIR_UP.has(`${column},${line - 1}`);
    const along = (line: number, row: number) => line > 0 && line < CELLS && map[2 * row + 1][2 * line] === '|'
      && !inLoft(line - 1, row) && !inLoft(line, row) && !STAIR_DOWN.has(`${line - 1},${row}`);
    // Walls across, each run one box through the corners it passes.
    for (let line = 1; line < CELLS; line++) {
      for (let column = 0; column < CELLS; column++) {
        if (!across(column, line) || (column > 0 && across(column - 1, line))) continue;
        let last = column;
        while (last + 1 < CELLS && across(last + 1, line)) last++;
        let x0 = Math.max(-HALF, gridLine(column) - WALL / 2);
        const x1 = Math.min(HALF, gridLine(last + 1) + WALL / 2);
        if (gridLine(line) < LOFT_FACE && x0 < LOFT_FACE) x0 = LOFT_FACE;
        wallBox({ x0, x1, z0: gridLine(line) - WALL / 2, z1: gridLine(line) + WALL / 2 });
      }
    }
    // Walls along, each run one box between the walls across that meet its ends, or through a corner nothing meets.
    const met = (line: number, corner: number) => corner <= 0 || corner >= CELLS || (line > 0 && across(line - 1, corner)) || across(line, corner);
    for (let line = 1; line < CELLS; line++) {
      for (let row = 0; row < CELLS; row++) {
        if (!along(line, row) || (row > 0 && along(line, row - 1))) continue;
        let last = row;
        while (last + 1 < CELLS && along(line, last + 1)) last++;
        let z0 = row === 0 ? -HALF : gridLine(row) + (met(line, row) ? WALL / 2 : -WALL / 2);
        const z1 = last + 1 === CELLS ? HALF : gridLine(last + 1) + (met(line, last + 1) ? -WALL / 2 : WALL / 2);
        if (gridLine(line) < LOFT_FACE && z0 < LOFT_FACE) z0 = LOFT_FACE;
        wallBox({ x0: gridLine(line) - WALL / 2, x1: gridLine(line) + WALL / 2, z0, z1 });
      }
    }
    // The walls beside the stairs: along the stair up as far as the start's own wall, and along the stair down to the
    // mouth, that one to the ceiling. Over the mouth's doorway, a little into the mouth, a bulkhead from the glass to the
    // ceiling, and the wall beside the stair carried on over the glass to meet it (both drawn only: no head reaches
    // them). The stair down is a stairwell: a camera backed up it from the mouth sees the stair and down through the
    // doorway, not the maze over its walls.
    wallBox({ x0: LOFT_FACE, x1: gridLine(4) - WALL / 2, z0: gridLine(1) - WALL / 2, z1: gridLine(1) + WALL / 2, height: STAIR_WALL });
    const mouthEnd = met(1, 4) || along(1, 4) ? gridLine(4) - WALL / 2 : gridLine(4) + WALL / 2;
    wallBox({ x0: gridLine(1) - WALL / 2, x1: gridLine(1) + WALL / 2, z0: LOFT_FACE, z1: mouthEnd, height: SIZE[1] });
    const doorway = GLASS_Y - GLASS / 2 - 0.001, bulkhead = { z0: gridLine(4) + BULKHEAD, z1: gridLine(4) + BULKHEAD + WALL };
    const overDoorway = ({ x0, x1, z0, z1 }: { x0: number; x1: number; z0: number; z1: number }) => parts.push(part.box(
      [x1 - x0, SIZE[1] - doorway, z1 - z0], { at: [(x0 + x1) / 2, (SIZE[1] + doorway) / 2, (z0 + z1) / 2], visualOnly: true }));
    overDoorway({ x0: -HALF, x1: gridLine(1) - WALL / 2, ...bulkhead });
    overDoorway({ x0: gridLine(1) - WALL / 2, x1: gridLine(1) + WALL / 2, z0: mouthEnd, z1: bulkhead.z1 });

    // The patch's bay: its walls painted inside and along their tops (over the caps).
    const patch = patchOf({ map });
    for (const way of WAYS) {
      if (!walled({ map, cell: patch, way })) continue;
      const [acrossWay, alongWay] = way;
      const line = acrossWay !== 0 ? patch[0] + (acrossWay > 0 ? 1 : 0) : patch[1] + (alongWay > 0 ? 1 : 0);
      // Against the hall's own wall there is no wall top to paint.
      const hallWall = line === 0 || line === CELLS;
      const face = hallWall ? gridLine(line) : gridLine(line) - (acrossWay + alongWay) * WALL / 2;
      const inside = PITCH - WALL;
      const topY = WALL_HEIGHT + 1.5 * CAP;
      if (acrossWay !== 0) {
        paint({ size: [0.005, WALL_HEIGHT, inside], at: [face - acrossWay * 0.0025, WALL_HEIGHT / 2, cellMiddle(patch[1])] });
        if (!hallWall) paint({ size: [WALL + 0.004, CAP, PITCH + WALL], at: [face + acrossWay * WALL / 2, topY, cellMiddle(patch[1])] });
      } else {
        paint({ size: [inside, WALL_HEIGHT, 0.005], at: [cellMiddle(patch[0]), WALL_HEIGHT / 2, face - alongWay * 0.0025] });
        if (!hallWall) paint({ size: [PITCH + WALL, CAP, WALL + 0.004], at: [cellMiddle(patch[0]), topY, face + alongWay * WALL / 2] });
      }
    }

    // The glass over the maze, which keeps a camera standing back down among the walls: over every
    // cell but the loft's, the stairs' and the start's, and over the whole tops of the start's two walls (so that no line
    // of sight slips out over a cap under the glass's edge). And panes just outside the hall's walls, which keep a camera
    // backed out through a wall (cut away) from standing out past it, where it would rise from under the glass's edge
    // and look down over the walls, or see into a passage the robot cannot see into (see PANE_OUT).
    const glass = ({ x0, x1, z0, z1 }: { x0: number; x1: number; z0: number; z1: number }) =>
      parts.push(part.box([x1 - x0, GLASS, z1 - z0], { at: [(x0 + x1) / 2, GLASS_Y, (z0 + z1) / 2], visualOnly: true, clear: true }));
    const penFace = gridLine(1) - WALL / 2;
    glass({ x0: gridLine(5) - WALL / 2, x1: HALF, z0: -HALF, z1: penFace });
    glass({ x0: LOFT_FACE, x1: HALF, z0: penFace, z1: gridLine(4) });
    glass({ x0: gridLine(1), x1: LOFT_FACE, z0: LOFT_FACE, z1: gridLine(4) });
    glass({ x0: -HALF, x1: HALF, z0: gridLine(4), z1: HALF });
    const pane = ({ size, at }: { size: Vec3; at: Vec3 }) => parts.push(part.box(size, { at, visualOnly: true, clear: true }));
    for (const side of [-1, 1]) {
      pane({ size: [GLASS, SIZE[1], SIZE[2] + 2 * (PANE_OUT + GLASS)], at: [side * (HALF + PANE_OUT + GLASS / 2), SIZE[1] / 2, 0] });
      pane({ size: [SIZE[0] + 2 * (PANE_OUT + GLASS), SIZE[1], GLASS], at: [0, SIZE[1] / 2, side * (HALF + PANE_OUT + GLASS / 2)] });
    }
    r.body({ name: 'maze', at: [0, 0, 0], fixed: true, role: 'fixed', color: WALL_COLOUR, parts });

    // The loft: one block from the floor to its deck in the corner, and a rail round its two open edges.
    const loftSpan = LOFT_FACE + HALF;
    const loftMiddle = LOFT_FACE - loftSpan / 2;
    const inLoftBody = (x: number, y: number, z: number): Vec3 => [x - loftMiddle, y - DECK / 2, z - loftMiddle];
    const loftParts: PartDef[] = [
      part.box([loftSpan, DECK - 0.03, loftSpan], { at: [0, -0.015, 0], color: FACE_COLOUR }),
      part.box([loftSpan, 0.03, loftSpan], { at: [0, DECK / 2 - 0.015, 0], color: DECK_COLOUR }),
    ];
    // The rail runs from the stair walls' faces to the deck's front corner, on both open edges: a top rail, a middle
    // rail and three posts each.
    const railFrom = gridLine(1) + WALL / 2, railMiddle = (railFrom + LOFT_FACE) / 2, railLine = LOFT_FACE - RAIL / 2;
    for (const height of [DECK + RAIL_HEIGHT - RAIL / 2, DECK + RAIL_HEIGHT / 2]) {
      loftParts.push(part.box([RAIL, RAIL, LOFT_FACE - railFrom], { at: inLoftBody(railLine, height, railMiddle), color: RAIL_COLOUR }));
      loftParts.push(part.box([LOFT_FACE - railFrom, RAIL, RAIL], { at: inLoftBody(railMiddle, height, railLine), color: RAIL_COLOUR }));
    }
    for (const post of [railFrom + RAIL / 2, railMiddle, railLine]) {
      loftParts.push(part.box([RAIL, RAIL_HEIGHT, RAIL], { at: inLoftBody(railLine, DECK + RAIL_HEIGHT / 2, post), color: RAIL_COLOUR }));
      if (post !== railLine) loftParts.push(part.box([RAIL, RAIL_HEIGHT, RAIL], { at: inLoftBody(post, DECK + RAIL_HEIGHT / 2, railLine), color: RAIL_COLOUR }));
    }
    r.body({ name: 'loft', at: [loftMiddle, DECK / 2, loftMiddle], fixed: true, role: 'fixed', color: FACE_COLOUR, parts: loftParts });

    // The two stairs, each tread a block from the floor: up along the back wall from the start, down along the left wall.
    const upParts: PartDef[] = [], downParts: PartDef[] = [];
    for (let below = 1; below < RISES; below++) {
      const height = DECK - below * RISE;
      const from = LOFT_FACE + (below - 1) * TREAD;
      upParts.push(part.box([TREAD, height, STRIP[1] - STRIP[0]], { at: [from + TREAD / 2, height / 2, STRIP_MIDDLE], color: DECK_COLOUR }));
      downParts.push(part.box([STRIP[1] - STRIP[0], height, TREAD], { at: [STRIP_MIDDLE, height / 2, from + TREAD / 2], color: DECK_COLOUR }));
    }
    r.body({ name: 'stair up', at: [0, 0, 0], fixed: true, role: 'fixed', parts: upParts });
    r.body({ name: 'stair down', at: [0, 0, 0], fixed: true, role: 'fixed', parts: downParts });

    r.goal(r.zone({ name: 'patch', at: [cellMiddle(patch[0]), 0.15, cellMiddle(patch[1])], size: [0.8, 0.3, 0.8] }).robot);
  },
});
