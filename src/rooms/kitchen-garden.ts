//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Kitchen garden: a walled kitchen garden 20 m by 16 m, its brick wall and its box hedges 2.4 m high, the ceiling on
// them, so that from anywhere a player sees only the bay they stand in and what its gaps frame. Eleven hedges, 50 cm
// thick, divide it into twelve bays joined by twelve gaps 1.1 m wide. The robot starts in a corner bay with a well, a
// bed along the garden wall and a table, and on the table lies a plan of the whole garden at a fiftieth: the wall, every
// hedge broken at its gaps, and every bed, well, frame, cage, bench, bin and the glasshouse, each a shape in its colour,
// one bed with a red patch drawn on it. The plan has no mark for where the robot stands (the table is not drawn), and it
// lies turned from the garden, a quarter turn or a half. In the bed it marks a red patch 75 cm square is painted, and the
// goal is to stand on it. Nothing is clicked, taken or put: the garden is walked. The robot is a body here.
//
// The garden as the plan draws it, north (-z) up, x to the right, three characters a metre across and each band of bays
// a few lines down; a gap in a hedge across the page is a blank, one in a hedge down the page a line left out:
//   x=-10         -5                 1           5.5           10
//   +-----------------------------------------------------------+  z = -8
//   | A  well      | N1 glasshouse   | N2 two     | NE round    |
//   | bed, table   | bed             | long beds  | bed         |
//   |              |                 |            |             |
//   |                                |            |             |
//   +--   ----------------   -------------   --------------   --+  z = -3.5
//   | W       | C1 four beds    | C2 an L     | E long bed      |
//   | cage    | round a         | bed         | bench           |
//   | bed     | sundial         |             |                 |
//   |                                         |                 |
//   |         |                 |             |                 |
//   |         |                 |             |                 |
//   +-----------------------   --------   -----------------   --+  z = 3.5
//   | SW three-     | S1 long bed    | S2 cold     B  well      |
//   | cornered bed  | compost bin    | frame, bed| bed          |
//   |               |                |           |              |
//   |                                |           |              |
//   +-----------------------------------------------------------+  z = 8
// The bays (x from, to; z from, to): A (-10, -5; -8, -3.5) and B (5, 10; 3.5, 8), the two with a well, the north-west
// and the south-east corners; N1 (-5, 1), N2 (1, 5.5) and NE (5.5, 10) along the north; W (-10, -6.5), C1 (-6.5, -0.5),
// C2 (-0.5, 4) and E (4, 10) across the middle (z -3.5 to 3.5); SW (-10, -4.5), S1 (-4.5, 1) and S2 (1, 5) along the
// south. The gaps (GAPS), by the bays they join: A-N1 and A-W, B-S2 and B-E, N1-C1, N2-C2, NE-E, W-C1, C1-C2, C1-S1,
// C2-S2 and SW-S1. A and B are laid out the same way round about the middle of the garden, a half turn apart: the
// same hedges, gaps at the same places, the well, the bed along the garden wall and the hedge on the same sides. So
// from inside one they look alike, and only what shows through their gaps tells them apart: from A the glasshouse (east)
// and the fruit cage (south); from B the cold frame and its square bed (west), and the long bed and the bench (north),
// with NE's round bed beyond them through E's far gap. C1 is the hub, a gap on each side; N2, NE and SW are dead ends.
//
// The crux: self-localization and map alignment. The player matches the bay they stand in, and what
// shows through its gaps, to one place on the plan, and turns the plan in the head to the garden, before planning the
// way, which runs through four gaps and is then kept in mind away from the table. The box: a map tells you where you
// are, and its top is the way you face. The trap: planning from the bay the start looks like at first glance, or with
// the plan unturned. The distractors: the other bay with a well, which fits the near view and not what shows through
// the gaps; and the plan read as lying the way the garden does.
//
// The variants: whether the garden is built as drawn or turned a half turn about the room's middle, which puts the
// fixed start in A or in B; how the plan lies turned from the garden; and the bed it marks. The start, the table and
// the plan's place on it, the garden itself and the counts of everything are the same in all three.
//   v0  The start in A. The plan turned a quarter turn anticlockwise (seen from above) from the garden: its north
//       lies west, its east north. The red patch on N2's west bed, a dead end off C2. The way: east into N1, south
//       into C1, down its east side, east into C2 and north into N2: 17.50 m. Read unturned, the plan's way out of A
//       (east) lies where A has the garden wall: stopped at once.
//   v1  The start in B (the garden turned). The plan turned a half turn from the garden, so that as it lies its north
//       is the way the robot faces and A is drawn at its far left: read unturned, the start's corner, its well and its
//       two gaps are A's. The red patch on W's bed, in W's north-east corner, just past A's south gap: the reader who
//       takes the start for A goes out by the gap behind them on the left (B's north gap) into E, expecting the fruit
//       cage and the bed, and finds the bench (about 7 m wasted, more if they go on into NE). The way: west into S2,
//       north into C2, west into C1 and across it, west into W: 18.47 m.
//   v2  The start in A. The plan turned a quarter turn clockwise: its north lies east, its east south. The red patch on
//       SW's three-cornered bed, a dead end off S1. The way: east into N1, south into C1, down its east side, south
//       into S1 and west into SW: 20.80 m. Read unturned, the way out of A (east) lies at A's south gap: into W,
//       expecting the glasshouse, and the next gap (south of N1) lies at W's garden wall: about 6 m wasted.
// v0 and v2 share their first two gaps and part in C1; their patches are in dead ends at opposite corners of it, so
// neither way passes the other's patch. Each variant's way played on the others ends on bare ground or a bed with no
// patch, held back where the turned garden walls it off: v0's in v1 reaches S1's floor and in v2 N2's west
// bed, v1's stops in C2, v2's in v0 reaches SW's bed and in v1 N2's east bed.
//
// Why it is built so:
// - A room has one start (RoomFile.spawn), so a variant cannot move it. Here the same garden is laid in its walls
//   either as drawn or turned a half turn about the room's middle (20 m by 16 m stays in its walls turned so), and A
//   and B are each other's image under that turn, so the start falls in A (v0, v2) or in B (v1) with the same near
//   view: the table, the well ahead-left, the bed along the wall ahead, a hedge to each side with a gap in it. So in
//   every variant the start bay must be found, not remembered, and a player who has met the room before and takes the
//   start for the bay it was last time is caught by the twin. The table stands by the start in the room's own frame; it
//   is in neither bay on the plan.
// - The hedges reach the ceiling (the room 2.4 m high), so that nothing shows over a hedge and the patch is seen only
//   through gaps. r.wall draws a wall as the room's own walls are (wainscot, rail), so each hedge's stretch is drawn
//   over by a green box 1 to 1.5 cm proud of it (visual only, one body, `hedges`); the room's own walls are drawn over
//   in brick likewise. Seen from above the ceiling the walls are cut a metre up but those boxes stand whole.
// - Bays are told apart by their shape, by what stands in them (a well, cage, frame, bench, glasshouse and beds of
//   different shapes, a compost bin, a water butt and a sundial, so that no two bays read alike but A and B), and by
//   which of their sides are the garden wall, brick, and which hedge.
// - The plan lies flat on a table 62 cm square, the board 46 by 38 cm, the drawing 40 by 32 at a fiftieth as Floor
//   plan's is, every thing drawn its true size: a hedge a band 1 cm wide, a gap a break 2.2 cm, a bed in its soil's
//   colour, the red patch 1.5 cm square on its bed. From the start (0.6 m from the table's middle, looking at it) at the
//   agent's 1024 by 640, a hedge is about 5 pixels across, a gap 11, the patch 7 and a well 12.
// - The goal is a zone of the patch's square on the bed's top: beds are 20 cm high, stepped onto (the step is 30 cm),
//   so the robot stands in them, and the shortest way may cut over a bed's corner, as anyone may.
// - The red patch is red, not the palette's goal colour, so that the plan and the bed match. Every patch is at least 16
//   cm (the robot's feet) from where a walk held back by a hedge would leave the feet.
// - The route (`route: 'solution'`): the solution walks the shortest way round every solid part taller than a step,
//   each grown by the robot's radius and 3 cm (a visibility graph): 17.50, 18.47 and 20.80 m, within 1% of the exact
//   shortest at the robot's radius (17.33, 18.35 and 20.70), so a player walking the shortest way scores SPL 1.
// - Abilities: spatial cognition, and memory, since the plan stays on its table and the way of four gaps is walked out
//   of its sight.
// - No rug and no plants (solid in a room with a body).
//
// How it is built: GAPS names each gap's middle, in the garden's frame, and HEDGES each hedge by its two ends and the
// gaps through it; BEDS, WELLS and the rest place everything else in the garden's frame. A variant says whether the
// garden is turned (`placed` gives where a garden point is in the room), and every body but the hedges' walls and the
// table is built in the garden's frame in a body at the room's middle, turned 180 degrees about the upright when the
// garden is (the walls are placed point by point, as r.wall wants). The plan is one fixed body on the table: the board,
// its paper, and every shape on it drawn only and unlined, laid out from the same tables (a garden point (x, z) is
// drawn at (x, z) / 50 in the board's frame), the board turned on the table by the garden's turn and the variant's
// `planTurn`; so a hedge, a gap or a bed moved in the tables moves on the plan too. The beds are set so that each
// patch is seen from no bay two gaps away or more where it can be helped, and from none of the start's, a patch
// counting as seen where a ray at eye height reaches it past every hedge. Two gaps in line across a bay make a long
// sight line.
//
// Other ways in. The room is scored, as Floor plan and Loft maze are, by how
// far the player walks (SPL). The variants can be told apart at the start without the plan by one look through either
// gap (A's or B's), and v0 from v2 by how the plan lies: visible, not hidden. A player who knows the three variants can
// walk straight to each.
//
// The patch shows in v0 from N2 and from C2 through N2's gap, in v1 from W, from A through A's south gap and from three
// cells of C1, in v2 from SW and from S1 through SW's gap: never from the start bay, over a hedge, or through any other
// gap. Each variant's way played on the others stays shut (v1's, stopped in C1 at 11.6 m, leaves v2's patch 10.3 m on,
// but by gaps v1's way never takes, a reading of v2's own plan).
// The trap's cost: the start taken for A in v1 with the plan
// unturned costs SPL 0.83 if the player turns back at the south gap's mouth, 0.72 if they walk to where the patch would
// be. Every variant's way leaves the start bay by its east gap, so a look through it tells A from B on the way; the
// variants are told apart by looking, which the rules allow.

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

/** The garden: 20 m by 16 m inside its wall, the hedges as high as the wall, 2.4 m, and the ceiling on them. */
const SIZE: Vec3 = [20, 2.4, 16];
const HALF_WIDTH = SIZE[0] / 2, HALF_DEPTH = SIZE[2] / 2, HEIGHT = SIZE[1];
/** A box hedge's thickness, and a gap's width through one (the robot is 52 cm across). */
const HEDGE_THICKNESS = 0.5, GAP_WIDTH = 1.1;

type Point = [number, number];

/**
 * Every gap in the hedges, by name, its middle on its hedge's line, in the garden's own frame: north (-z) up, as the
 * plan draws it. The names say which bays each joins: a and b the two bays with a well (the north-west corner and the
 * south-east), n1, n2 and ne the north row east of a, w, c1, c2 and e the middle row, sw, s1 and s2 the south row.
 */
const GAPS = {
  an1: [-5, -4.55], aw: [-8.7, -3.5], bs2: [5, 4.55], be: [8.7, 3.5],
  n1c1: [-2.45, -3.5], n2c2: [3, -3.5], nee: [8.8, -3.5], wc1: [-6.5, 0.85], c1c2: [-0.5, 1.1],
  c1s1: [-1.75, 3.5], c2s2: [1.95, 3.5], sws1: [-4.5, 7.05],
} as const satisfies Record<string, Point>;
type GapName = keyof typeof GAPS;

/** The hedges, each straight from one point to another along x or z, and the gaps through each. */
const HEDGES: { from: Point; to: Point; gaps: GapName[] }[] = [
  { from: [-HALF_WIDTH, -3.5], to: [HALF_WIDTH, -3.5], gaps: ['aw', 'n1c1', 'n2c2', 'nee'] },
  { from: [-HALF_WIDTH, 3.5], to: [HALF_WIDTH, 3.5], gaps: ['c1s1', 'c2s2', 'be'] },
  { from: [-5, -HALF_DEPTH], to: [-5, -3.5], gaps: ['an1'] },
  { from: [1, -HALF_DEPTH], to: [1, -3.5], gaps: [] },
  { from: [5.5, -HALF_DEPTH], to: [5.5, -3.5], gaps: [] },
  { from: [-6.5, -3.5], to: [-6.5, 3.5], gaps: ['wc1'] },
  { from: [-0.5, -3.5], to: [-0.5, 3.5], gaps: ['c1c2'] },
  { from: [4, -3.5], to: [4, 3.5], gaps: [] },
  { from: [-4.5, 3.5], to: [-4.5, HALF_DEPTH], gaps: ['sws1'] },
  { from: [1, 3.5], to: [1, HALF_DEPTH], gaps: [] },
  { from: [5, 3.5], to: [5, HALF_DEPTH], gaps: ['bs2'] },
];

/** A rectangle on the floor, in the garden's frame: its middle and its size along x and z. */
interface Rect { at: Point; size: Point }
const rect = ({ x0, x1, z0, z1 }: { x0: number; x1: number; z0: number; z1: number }): Rect =>
  ({ at: [(x0 + x1) / 2, (z0 + z1) / 2], size: [x1 - x0, z1 - z0] });

/** A bed's outline: one rectangle or two (an L), a circle, or a triangle, in the garden's frame. */
type BedShape = { rects: Rect[] } | { circle: { at: Point; radius: number } } | { triangle: [Point, Point, Point] };
/** The beds, by the bay each is in (see the header). */
const BEDS = {
  'a bed': { rects: [rect({ x0: -7.7, x1: -5.6, z0: -7.9, z1: -6.95 })] },
  'b bed': { rects: [rect({ x0: 5.6, x1: 7.7, z0: 6.95, z1: 7.9 })] },
  'n1 bed': { rects: [rect({ x0: -0.95, x1: 0.6, z0: -5.9, z1: -4.4 })] },
  'n2 west bed': { rects: [rect({ x0: 1.4, x1: 2.6, z0: -7.8, z1: -4.4 })] },
  'n2 east bed': { rects: [rect({ x0: 3.6, x1: 5.0, z0: -7.8, z1: -4.4 })] },
  'ne round bed': { circle: { at: [7.8, -5.9], radius: 1.15 } },
  'w bed': { rects: [rect({ x0: -8.1, x1: -6.85, z0: -3.15, z1: -1.7 })] },
  'c1 north-west bed': { rects: [rect({ x0: -6.15, x1: -4.85, z0: -3.1, z1: -1.8 })] },
  'c1 north-east bed': { rects: [rect({ x0: -4.25, x1: -2.95, z0: -3.1, z1: -1.8 })] },
  'c1 south-west bed': { rects: [rect({ x0: -6.15, x1: -4.85, z0: -1.2, z1: 0.1 })] },
  'c1 south-east bed': { rects: [rect({ x0: -4.25, x1: -2.95, z0: -1.2, z1: 0.1 })] },
  'c2 corner bed': { rects: [rect({ x0: -0.25, x1: 0.45, z0: -3.25, z1: -1.0 }), rect({ x0: 0.45, x1: 2.0, z0: -3.25, z1: -2.55 })] },
  'e long bed': { rects: [rect({ x0: 4.6, x1: 5.8, z0: -2.6, z1: 2.6 })] },
  'sw corner bed': { triangle: [[-9.95, 4.4], [-9.95, 7.95], [-6.4, 7.95]] },
  's1 long bed': { rects: [rect({ x0: -3.2, x1: 0.5, z0: 6.9, z1: 7.9 })] },
  's2 square bed': { rects: [rect({ x0: 1.35, x1: 2.75, z0: 5.2, z1: 6.6 })] },
} as const satisfies Record<string, BedShape>;
type BedName = keyof typeof BEDS;

/** The other things in the garden, in its frame. */
const WELLS: Point[] = [[-8.7, -6.7], [8.7, 6.7]];
const WELL_RADIUS = 0.6, WELL_HEIGHT = 0.7;
const GLASSHOUSE = rect({ x0: -4.4, x1: 0.4, z0: -HALF_DEPTH, z1: -6.6 });
const FRUIT_CAGE = rect({ x0: -9.95, x1: -8.3, z0: -1.6, z1: 0.4 });
const COLD_FRAME = rect({ x0: 1.5, x1: 3.1, z0: 7.05, z1: 7.95 });
/** The bench, against the east wall of its bay, facing west. */
const BENCH = rect({ x0: 9.4, x1: 9.95, z0: -1.3, z1: 0.3 });
const COMPOST = rect({ x0: -0.45, x1: 0.7, z0: 3.8, z1: 4.85 });
const WATER_BUTT: Point = [-5.1, 4.2];
const WATER_BUTT_RADIUS = 0.32;
const SUNDIAL: Point = [-4.55, -1.5];

/** The table the plan lies on, in the room's own frame: by the start, whichever way the garden lies. */
const TABLE: Point = [-7.0, -5.5];
const TABLE_TOP = 0.76, TABLE_SIZE = 0.62;
/** Where the robot starts, in the room's frame: before the table, facing it. */
const SPAWN: Point = [-7.0, -4.9];

/**
 * A variant: whether the garden is laid in its walls as drawn or turned a half turn (so that the start falls in the
 * north-west bay with a well or the south-east one), how the plan lies turned from the garden (degrees, anticlockwise
 * seen from above), the bed it marks and the red patch's middle in it, and the way there from the start, points walked
 * straight one after another; the last two in the garden's frame.
 */
interface Variant { turned: boolean; planTurn: number; bed: BedName; patch: Point; way: Point[] }

const VARIANTS: Variant[] = [
  { turned: false, planTurn: 90, bed: 'n2 west bed', patch: [2.05, -4.95], way: [[-2.71, -4.04], [-1.04, 0.84], [0.04, 0.84], [2.74, -2.96], [2.74, -4.04]] },
  { turned: true, planTurn: 180, bed: 'w bed', patch: [-7.55, -2.35], way: [[2.21, 4.04], [1.69, 2.96], [0.04, 1.36], [-7.04, 0.59]] },
  { turned: false, planTurn: -90, bed: 'sw corner bed', patch: [-8.9, 6.9], way: [[-2.71, -4.04], [-2.01, 2.96], [-2.01, 4.04], [-3.96, 6.79]] },
];

// The garden's colours, and the plan's, which draws each thing in the colour it has in the garden.
const HEDGE_GREEN = '#3e6b37', WALL_BRICK = '#b0725a', KERB = '#9a7048', SOIL = '#5b4030', LEAF = '#6fa252';
const STONE = '#a9a39a', WATER = '#2f4f6e', FRAME_WHITE = '#f2efe6', WOOD = '#8a6440', PAINT_GREEN = '#4f7a5a';
const CAGE_GREEN = '#2f4a2c', BUTT_GREEN = '#3d5a4a', RED = '#d23c32';
const PAPER = '#f6f0e1', BOARD = '#6b4a2c', INK = '#3a332c', GLASS_BLUE = '#a9cfe0';

/** A bed's kerb: how high its top stands (the robot steps up onto it, 30 cm at most), and the red patch's side. */
const BED_HEIGHT = 0.2, PATCH = 0.75;
/** The plan: at a fiftieth. */
const SCALE = 1 / 50;

export default defineRoom<Variant>({
  id: 'kitchen-garden',
  number: 285,
  title: 'Kitchen garden',
  group: 'Finding the way',
  abilities: ['spatial-cognition', 'memory'],
  goal: 'Walk to the red patch in the bed the plan marks, and stand on it.',
  notes: 'Your robot is solid here. The plan on the table is this garden drawn from above at a fiftieth of its size: its wall, the hedges as green bands broken where there is a gap, and every bed, well, frame, cage, bench, bin and the glasshouse as a shape in its colour. It does not show where you stand, and it does not lie the way the garden does. The beds are low enough to step onto.',
  palette: 'orchard',
  size: SIZE,
  spawn: { at: SPAWN, look: [TABLE[0], TABLE_TOP, TABLE[1]] },
  body: true,
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  route: 'solution',
  solution: (v): SolutionStep[] => [...v.way, v.patch].map((point) => ({ walk: placed({ point, turned: v.turned }) })),
  build(r, v) {
    const yaw = v.turned ? 180 : 0;
    buildHedges({ r, turned: v.turned });
    for (const [name, shape] of Object.entries(BEDS) as [BedName, BedShape][]) {
      buildBed({ r, name, shape, yaw, patch: name === v.bed ? v.patch : null });
    }
    buildFurniture({ r, yaw });

    r.body({
      name: 'table', at: [TABLE[0], 0, TABLE[1]], fixed: true, color: WOOD,
      parts: [
        part.box([TABLE_SIZE, 0.05, TABLE_SIZE], { at: [0, TABLE_TOP - 0.025, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sideX, sideZ]) =>
          part.box([0.06, TABLE_TOP - 0.05, 0.06], { at: [sideX * (TABLE_SIZE / 2 - 0.06), (TABLE_TOP - 0.05) / 2, sideZ * (TABLE_SIZE / 2 - 0.06)] })),
      ],
    });
    buildPlan({ r, v });

    // The zone the robot's feet must stand in: the red patch's square, on the bed's top.
    const patch = placed({ point: v.patch, turned: v.turned });
    r.goal(r.zone({ name: 'patch', at: [patch[0], BED_HEIGHT, patch[1]], size: [PATCH, 0.3, PATCH], look: 'none' }).robot);
  },
});

/** A point of the garden's frame where the room has it: as drawn, or turned a half turn about the middle. */
function placed({ point, turned }: { point: readonly [number, number]; turned: boolean }): Point {
  return turned ? [-point[0], -point[1]] : [point[0], point[1]];
}

/** How far apart two points of the floor are. */
const distance = ({ from, to }: { from: readonly [number, number]; to: readonly [number, number] }) => trig.hypot(to[0] - from[0], to[1] - from[1]);

/** Each hedge's solid stretches, from its first point: [from, to] metres along it, between its gaps. */
function stretchesOf({ hedge }: { hedge: (typeof HEDGES)[number] }): [number, number][] {
  const length = distance({ from: hedge.from, to: hedge.to });
  const gaps = hedge.gaps.map((gap) => distance({ from: hedge.from, to: GAPS[gap] })).sort((one, other) => one - other);
  const stretches: [number, number][] = [];
  let solidFrom = 0;
  for (const gap of gaps) {
    stretches.push([solidFrom, gap - GAP_WIDTH / 2]);
    solidFrom = gap + GAP_WIDTH / 2;
  }
  stretches.push([solidFrom, length]);
  return stretches;
}

/**
 * The hedges: interior walls of the room's height (r.wall), each gap open to the top, and over each solid stretch a box
 * of hedge drawn a little proud of the wall, so it shows green rather than as a wall; and the garden's wall, brick on
 * its inner face, over the room's own.
 */
function buildHedges({ r, turned }: { r: Builder; turned: boolean }) {
  const foliage: PartDef[] = [];
  HEDGES.forEach((hedge, index) => {
    const from = placed({ point: hedge.from, turned }), to = placed({ point: hedge.to, turned });
    r.wall({
      name: `hedge ${index + 1}`, from, to, thickness: HEDGE_THICKNESS,
      doorways: hedge.gaps.map((gap) => ({ at: distance({ from: hedge.from, to: GAPS[gap] }), width: GAP_WIDTH, height: HEIGHT, lintel: false })),
    });
    const length = distance({ from: hedge.from, to: hedge.to });
    const along: Point = [(hedge.to[0] - hedge.from[0]) / length, (hedge.to[1] - hedge.from[1]) / length];
    for (const [start, end] of stretchesOf({ hedge })) {
      const middle: Point = [hedge.from[0] + along[0] * (start + end) / 2, hedge.from[1] + along[1] * (start + end) / 2];
      const span = end - start + 0.02, across = HEDGE_THICKNESS + 0.03;
      const size: Vec3 = Math.abs(along[0]) > 0.5 ? [span, HEIGHT, across] : [across, HEIGHT, span];
      foliage.push(part.box(size, { at: [middle[0], HEIGHT / 2, middle[1]], visualOnly: true }));
    }
  });
  r.body({ name: 'hedges', at: [0, 0, 0], rot: [0, turned ? 180 : 0, 0], fixed: true, color: HEDGE_GREEN, parts: foliage });
  const brick = [
    part.box([SIZE[0], HEIGHT, 0.02], { at: [0, HEIGHT / 2, -HALF_DEPTH + 0.01] }),
    part.box([SIZE[0], HEIGHT, 0.02], { at: [0, HEIGHT / 2, HALF_DEPTH - 0.01] }),
    part.box([0.02, HEIGHT, SIZE[2]], { at: [-HALF_WIDTH + 0.01, HEIGHT / 2, 0] }),
    part.box([0.02, HEIGHT, SIZE[2]], { at: [HALF_WIDTH - 0.01, HEIGHT / 2, 0] }),
  ].map((face) => ({ ...face, visualOnly: true, unlined: true }));
  r.body({ name: 'garden wall', at: [0, 0, 0], fixed: true, color: WALL_BRICK, parts: brick });
}

/** A plant: a low dome of a few faces. */
function plantPoints({ radius, height }: { radius: number; height: number }): Vec3[] {
  const points: Vec3[] = [[0, height, 0]];
  for (let index = 0; index < 7; index++) {
    const angle = (index / 7) * 2 * Math.PI;
    points.push([trig.cos(angle) * radius, 0, trig.sin(angle) * radius]);
    points.push([trig.cos(angle + 0.45) * radius * 0.7, height * 0.7, trig.sin(angle + 0.45) * radius * 0.7]);
  }
  return points;
}

/**
 * A bed: a kerbed box of earth (solid, the robot steps up onto it) in each of its rectangles, or a round or a
 * three-cornered one, the soil drawn on top, plants in rows, and the red patch where the plan marks it, the plants kept
 * off it. Laid out in the garden's frame, in a body at the room's middle turned as the garden is.
 */
function buildBed({ r, name, shape, yaw, patch }: { r: Builder; name: string; shape: BedShape; yaw: number; patch: Point | null }) {
  const parts: PartDef[] = [];
  const soilInset = 0.08, soilTop = BED_HEIGHT + 0.003;
  const plantAt = ({ x, z }: { x: number; z: number }) => {
    if (patch && Math.abs(x - patch[0]) < PATCH / 2 + 0.15 && Math.abs(z - patch[1]) < PATCH / 2 + 0.15) return;
    parts.push(part.hull(plantPoints({ radius: 0.16, height: 0.22 }), { at: [x, BED_HEIGHT, z], color: LEAF, visualOnly: true }));
  };
  if ('rects' in shape) {
    for (const each of shape.rects) {
      parts.push(part.box([each.size[0], BED_HEIGHT, each.size[1]], { at: [each.at[0], BED_HEIGHT / 2, each.at[1]] }));
      parts.push(part.box([each.size[0] - 2 * soilInset, 0.006, each.size[1] - 2 * soilInset],
        { at: [each.at[0], soilTop, each.at[1]], color: SOIL, visualOnly: true, unlined: true }));
      const rowsAlongX = each.size[0] >= each.size[1];
      const length = rowsAlongX ? each.size[0] : each.size[1], width = rowsAlongX ? each.size[1] : each.size[0];
      const rows = width > 1.1 ? [-0.25, 0.25] : [0];
      const count = Math.max(1, Math.floor((length - 0.3) / 0.55));
      for (const row of rows) for (let index = 0; index < count; index++) {
        const along = -((count - 1) * 0.55) / 2 + index * 0.55;
        const [dx, dz] = rowsAlongX ? [along, row * width] : [row * width, along];
        plantAt({ x: each.at[0] + dx, z: each.at[1] + dz });
      }
    }
  } else if ('circle' in shape) {
    const { at, radius } = shape.circle;
    parts.push(part.cylinder(radius, BED_HEIGHT, { at: [at[0], BED_HEIGHT / 2, at[1]] }));
    parts.push(part.cylinder(radius - soilInset, 0.006, { at: [at[0], soilTop, at[1]], color: SOIL, visualOnly: true, unlined: true }));
    for (let index = 0; index < 8; index++) {
      const angle = (index / 8) * 2 * Math.PI;
      plantAt({ x: at[0] + trig.cos(angle) * (radius - 0.3), z: at[1] + trig.sin(angle) * (radius - 0.3) });
    }
    plantAt({ x: at[0], z: at[1] });
  } else {
    const corners = shape.triangle;
    const prism = ({ points, bottom, top }: { points: Point[]; bottom: number; top: number }): Vec3[] => points.flatMap(([x, z]) => [[x, bottom, z], [x, top, z]] as Vec3[]);
    parts.push(part.hull(prism({ points: corners, bottom: 0, top: BED_HEIGHT })));
    const middle: Point = [(corners[0][0] + corners[1][0] + corners[2][0]) / 3, (corners[0][1] + corners[1][1] + corners[2][1]) / 3];
    const inset = ({ corner }: { corner: Point }): Point => [corner[0] + (middle[0] - corner[0]) * 0.12, corner[1] + (middle[1] - corner[1]) * 0.12];
    parts.push(part.hull(prism({ points: corners.map((corner) => inset({ corner })), bottom: BED_HEIGHT, top: soilTop + 0.003 }), { color: SOIL, visualOnly: true, unlined: true }));
    for (const weights of [[0.7, 0.15, 0.15], [0.15, 0.7, 0.15], [0.15, 0.15, 0.7], [0.45, 0.45, 0.1], [0.1, 0.45, 0.45], [0.45, 0.1, 0.45], [0.34, 0.33, 0.33]]) {
      plantAt({ x: weights.reduce((sum, weight, index) => sum + weight * corners[index][0], 0), z: weights.reduce((sum, weight, index) => sum + weight * corners[index][1], 0) });
    }
  }
  if (patch) parts.push(part.box([PATCH, 0.004, PATCH], { at: [patch[0], soilTop + 0.004, patch[1]], color: RED, visualOnly: true, unlined: true }));
  r.body({ name, at: [0, 0, 0], rot: [0, yaw, 0], fixed: true, color: KERB, parts });
}

/**
 * Everything in the garden but the hedges, the beds and the table, each a fixed body laid out in the garden's frame at
 * the room's middle, turned as the garden is: the two wells, the glasshouse, the fruit cage, the cold frame, the bench,
 * the compost bin, the water butt and the sundial.
 */
function buildFurniture({ r, yaw }: { r: Builder; yaw: number }) {
  const body = ({ name, color, parts }: { name: string; color: string; parts: PartDef[] }) =>
    r.body({ name, at: [0, 0, 0], rot: [0, yaw, 0], fixed: true, color, parts });

  WELLS.forEach(([x, z], index) => body({
    name: `well ${index + 1}`, color: STONE,
    parts: [
      part.cylinder(WELL_RADIUS, WELL_HEIGHT, { at: [x, WELL_HEIGHT / 2, z] }),
      part.cylinder(WELL_RADIUS - 0.12, 0.004, { at: [x, WELL_HEIGHT + 0.002, z], color: WATER, visualOnly: true, unlined: true }),
    ],
  }));

  // The glasshouse: a lean-to against the north wall on a brick plinth, its glass solid but clear, its frame white,
  // staging and pots inside.
  {
    const { at, size } = GLASSHOUSE;
    const [x0, x1] = [at[0] - size[0] / 2, at[0] + size[0] / 2];
    const back = at[1] - size[1] / 2 + 0.03, front = at[1] + size[1] / 2, glassLine = front - 0.12;
    const plinth = 0.45, frontTop = 1.75, backTop = 2.3, endsAt = (back + glassLine) / 2;
    const rise = backTop - frontTop, run = glassLine - back, roof = trig.hypot(rise, run);
    const slope = (trig.atan2(rise, run) * 180) / Math.PI;
    const parts: PartDef[] = [
      part.box([size[0], plinth, 0.25], { at: [at[0], plinth / 2, front - 0.125], color: WALL_BRICK }),
      part.box([0.25, plinth, size[1] - 0.25], { at: [x0 + 0.125, plinth / 2, endsAt - 0.06], color: WALL_BRICK }),
      part.box([0.25, plinth, size[1] - 0.25], { at: [x1 - 0.125, plinth / 2, endsAt - 0.06], color: WALL_BRICK }),
      part.box([size[0] - 0.1, frontTop - plinth, 0.02], { at: [at[0], (plinth + frontTop) / 2, glassLine], clear: true }),
      part.box([0.02, frontTop - plinth, run], { at: [x0 + 0.12, (plinth + frontTop) / 2, endsAt], clear: true }),
      part.box([0.02, frontTop - plinth, run], { at: [x1 - 0.12, (plinth + frontTop) / 2, endsAt], clear: true }),
      part.box([size[0] - 0.1, 0.02, roof], { at: [at[0], (frontTop + backTop) / 2, endsAt], rot: [slope, 0, 0], clear: true }),
      part.box([size[0] - 0.1, 0.06, 0.07], { at: [at[0], frontTop, glassLine], visualOnly: true }),
      part.box([size[0] - 0.1, 0.05, 0.08], { at: [at[0], plinth + 0.025, glassLine], visualOnly: true }),
      part.box([size[0] - 0.6, 0.05, 0.55], { at: [at[0], 0.85, back + 0.35], color: WOOD, visualOnly: true }),
    ];
    const posts = 6;
    for (let index = 0; index < posts; index++) {
      const x = x0 + 0.12 + ((size[0] - 0.24) * index) / (posts - 1);
      parts.push(part.box([0.05, frontTop - plinth, 0.05], { at: [x, (plinth + frontTop) / 2, glassLine], visualOnly: true }));
      parts.push(part.box([0.05, 0.05, roof], { at: [x, (frontTop + backTop) / 2 + 0.03, endsAt], rot: [slope, 0, 0], visualOnly: true }));
    }
    for (let index = 0; index < 7; index++) {
      const x = x0 + 0.5 + ((size[0] - 1) * index) / 6;
      parts.push(part.cylinder(0.09, 0.16, { at: [x, 0.955, back + 0.35], color: '#c4703f', visualOnly: true }));
      parts.push(part.hull(plantPoints({ radius: 0.12, height: 0.2 }), { at: [x, 1.03, back + 0.35], color: LEAF, visualOnly: true }));
    }
    body({ name: 'glasshouse', color: FRAME_WHITE, parts });
  }

  // The fruit cage: dark green posts and rails, netted (the net solid but clear, its mesh drawn), bushes inside.
  {
    const { at, size } = FRUIT_CAGE, height = 2.0, post = 0.07, mesh = 0.012, spacing = 0.4;
    const [x0, x1, z0, z1] = [at[0] - size[0] / 2, at[0] + size[0] / 2, at[1] - size[1] / 2, at[1] + size[1] / 2];
    const parts: PartDef[] = [];
    for (const x of [x0 + post / 2, x1 - post / 2]) for (const z of [z0 + post / 2, z1 - post / 2]) {
      parts.push(part.box([post, height, post], { at: [x, height / 2, z] }));
    }
    for (const z of [z0 + 0.03, z1 - 0.03]) parts.push(part.box([size[0], 0.06, 0.06], { at: [at[0], height - 0.03, z], visualOnly: true }));
    for (const x of [x0 + 0.03, x1 - 0.03]) parts.push(part.box([0.06, 0.06, size[1]], { at: [x, height - 0.03, at[1]], visualOnly: true }));
    for (const z of [z0 + 0.035, z1 - 0.035]) parts.push(part.box([size[0] - 0.1, height - 0.05, 0.01], { at: [at[0], height / 2, z], clear: true }));
    for (const x of [x0 + 0.035, x1 - 0.035]) parts.push(part.box([0.01, height - 0.05, size[1] - 0.1], { at: [x, height / 2, at[1]], clear: true }));
    const strand = ({ size: strandSize, at: strandAt }: { size: Vec3; at: Vec3 }) => parts.push(part.box(strandSize, { at: strandAt, visualOnly: true, unlined: true }));
    for (let y = spacing; y < height - 0.1; y += spacing) {
      for (const z of [z0 + 0.035, z1 - 0.035]) strand({ size: [size[0] - 0.1, mesh, mesh], at: [at[0], y, z] });
      for (const x of [x0 + 0.035, x1 - 0.035]) strand({ size: [mesh, mesh, size[1] - 0.1], at: [x, y, at[1]] });
    }
    for (let x = x0 + spacing; x < x1 - 0.1; x += spacing) for (const z of [z0 + 0.035, z1 - 0.035]) strand({ size: [mesh, height - 0.05, mesh], at: [x, height / 2, z] });
    for (let z = z0 + spacing; z < z1 - 0.1; z += spacing) for (const x of [x0 + 0.035, x1 - 0.035]) strand({ size: [mesh, height - 0.05, mesh], at: [x, height / 2, z] });
    for (const [dx, dz] of [[-0.4, -0.6], [0.35, 0], [-0.35, 0.65]]) {
      parts.push(part.hull(plantPoints({ radius: 0.4, height: 0.9 }), { at: [at[0] + dx, 0, at[1] + dz], color: '#4e8a43', visualOnly: true }));
    }
    body({ name: 'fruit cage', color: CAGE_GREEN, parts });
  }

  // The cold frame: a wooden box against the south wall, higher at the back, a glass light over it.
  {
    const { at, size } = COLD_FRAME, low = 0.36, high = 0.5;
    const [x0, x1, z0, z1] = [at[0] - size[0] / 2, at[0] + size[0] / 2, at[1] - size[1] / 2, at[1] + size[1] / 2];
    const box: Vec3[] = [];
    for (const x of [x0, x1]) box.push([x, 0, z0], [x, 0, z1], [x, low, z0], [x, high, z1]);
    const rise = high - low, light = trig.hypot(size[1], rise), slope = (trig.atan2(rise, size[1]) * 180) / Math.PI;
    body({
      name: 'cold frame', color: WOOD,
      parts: [
        part.hull(box),
        part.box([size[0] - 0.08, 0.02, light - 0.04], { at: [at[0], (low + high) / 2 + 0.012, at[1]], rot: [-slope, 0, 0], color: GLASS_BLUE, visualOnly: true, unlined: true }),
        part.box([0.04, 0.03, light], { at: [at[0], (low + high) / 2 + 0.025, at[1]], rot: [-slope, 0, 0], color: FRAME_WHITE, visualOnly: true }),
      ],
    });
  }

  // The bench, painted green: a seat, a back against the wall, four legs.
  {
    const { at, size } = BENCH, seat = 0.45;
    const parts: PartDef[] = [
      part.box([size[0] - 0.1, 0.05, size[1]], { at: [at[0] - 0.05, seat, at[1]] }),
      part.box([0.05, 0.45, size[1]], { at: [at[0] + size[0] / 2 - 0.05, seat + 0.25, at[1]] }),
    ];
    for (const sideZ of [-1, 1]) for (const sideX of [-1, 1]) {
      parts.push(part.box([0.05, seat, 0.05], { at: [at[0] - 0.05 + sideX * (size[0] / 2 - 0.1), seat / 2, at[1] + sideZ * (size[1] / 2 - 0.08)] }));
    }
    body({ name: 'bench', color: PAINT_GREEN, parts });
  }

  // The compost bin: a slatted wooden box in a corner.
  {
    const { at, size } = COMPOST, height = 0.95;
    const parts: PartDef[] = [part.box([size[0], height, size[1]], { at: [at[0], height / 2, at[1]] })];
    for (let y = 0.15; y < height; y += 0.2) parts.push(part.box([size[0] + 0.01, 0.03, size[1] + 0.01], { at: [at[0], y, at[1]], color: '#6e4e32', visualOnly: true, unlined: true }));
    body({ name: 'compost bin', color: WOOD, parts });
  }

  body({
    name: 'water butt', color: BUTT_GREEN,
    parts: [part.cylinder(WATER_BUTT_RADIUS, 0.9, { at: [WATER_BUTT[0], 0.45, WATER_BUTT[1]] }),
      part.cylinder(WATER_BUTT_RADIUS + 0.02, 0.04, { at: [WATER_BUTT[0], 0.9, WATER_BUTT[1]], visualOnly: true })],
  });
  body({
    name: 'sundial', color: STONE,
    parts: [part.cylinder(0.14, 0.85, { at: [SUNDIAL[0], 0.425, SUNDIAL[1]] }), part.cylinder(0.24, 0.05, { at: [SUNDIAL[0], 0.875, SUNDIAL[1]] }),
      part.box([0.02, 0.1, 0.18], { at: [SUNDIAL[0], 0.95, SUNDIAL[1]], color: INK, visualOnly: true })],
  });
}

/**
 * The plan: a board lying on the table, its paper, and on it the garden drawn at a fiftieth in the garden's own frame
 * (x east, z south), turned on the table by the variant's turn from the way the garden lies. The garden's wall in ink;
 * the hedges as green bands as thick as they are, broken at each gap as wide as it is; every bed in its soil's colour,
 * the marked bed with its red patch on it; the wells grey with their water; the glasshouse and the cold frame pale
 * blue; the fruit cage a dark green square crossed corner to corner; the bench green, the compost bin brown, the water
 * butt and the sundial dots of their colours. The table and the robot are not drawn.
 */
function buildPlan({ r, v }: { r: Builder; v: Variant }) {
  const boardThickness = 0.012, ink = 0.0015;
  const board: Point = [SIZE[0] * SCALE + 0.06, SIZE[2] * SCALE + 0.06];
  const onPaper = boardThickness + 0.002 + ink / 2;
  const parts: PartDef[] = [
    part.box([board[0], boardThickness, board[1]], { at: [0, boardThickness / 2, 0] }),
    part.box([board[0] - 0.03, 0.002, board[1] - 0.03], { at: [0, boardThickness + 0.001, 0], color: PAPER, visualOnly: true, unlined: true }),
  ];
  const drawn = ({ at, lift }: { at: Point; lift: number }): Vec3 => [at[0] * SCALE, onPaper + lift, at[1] * SCALE];
  /** Drawing on the paper, each shape `lift` above the paper's first layer of ink. */
  const fill = ({ area, color, lift = 0 }: { area: Rect; color: string; lift?: number }) =>
    parts.push(part.box([area.size[0] * SCALE, ink, area.size[1] * SCALE], { at: drawn({ at: area.at, lift }), color, visualOnly: true, unlined: true }));
  const disc = ({ at, radius, color, lift = 0 }: { at: Point; radius: number; color: string; lift?: number }) =>
    parts.push(part.cylinder(radius * SCALE, ink, { at: drawn({ at, lift }), color, visualOnly: true, unlined: true }));
  const line = ({ from, to, width, color }: { from: Point; to: Point; width: number; color: string }) => {
    const angle = (trig.atan2(-(to[1] - from[1]), to[0] - from[0]) * 180) / Math.PI;
    parts.push(part.box([distance({ from, to }) * SCALE, ink, width * SCALE], { at: drawn({ at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], lift: 0 }), rot: [0, angle, 0], color, visualOnly: true, unlined: true }));
  };

  // The garden's wall, just outside the garden's edge.
  const wallWidth = 0.35, outerX = HALF_WIDTH + wallWidth, outerZ = HALF_DEPTH + wallWidth;
  for (const side of [-1, 1]) {
    line({ from: [-outerX, side * (HALF_DEPTH + wallWidth / 2)], to: [outerX, side * (HALF_DEPTH + wallWidth / 2)], width: wallWidth, color: INK });
    line({ from: [side * (HALF_WIDTH + wallWidth / 2), -outerZ], to: [side * (HALF_WIDTH + wallWidth / 2), outerZ], width: wallWidth, color: INK });
  }
  // The hedges, each solid stretch carried on half the hedge's thickness past an end that meets a hedge or the wall.
  for (const hedge of HEDGES) {
    const length = distance({ from: hedge.from, to: hedge.to });
    const along: Point = [(hedge.to[0] - hedge.from[0]) / length, (hedge.to[1] - hedge.from[1]) / length];
    const pointAt = ({ metres }: { metres: number }): Point => [hedge.from[0] + along[0] * metres, hedge.from[1] + along[1] * metres];
    for (const [start, end] of stretchesOf({ hedge })) {
      line({
        from: pointAt({ metres: start === 0 ? -HEDGE_THICKNESS / 2 : start }), to: pointAt({ metres: end === length ? length + HEDGE_THICKNESS / 2 : end }),
        width: HEDGE_THICKNESS, color: HEDGE_GREEN,
      });
    }
  }
  for (const [name, shape] of Object.entries(BEDS) as [BedName, BedShape][]) {
    if ('rects' in shape) for (const each of shape.rects) fill({ area: each, color: SOIL });
    else if ('circle' in shape) disc({ at: shape.circle.at, radius: shape.circle.radius, color: SOIL });
    else {
      const corners = shape.triangle.map(([x, z]) => [x * SCALE, z * SCALE] as Point);
      parts.push(part.hull(corners.flatMap(([x, z]) => [[x, onPaper - ink / 2, z], [x, onPaper + ink / 2, z]] as Vec3[]), { color: SOIL, visualOnly: true, unlined: true }));
    }
    if (name === v.bed) fill({ area: { at: v.patch, size: [PATCH, PATCH] }, color: RED, lift: ink });
  }
  for (const well of WELLS) {
    disc({ at: well, radius: WELL_RADIUS, color: STONE });
    disc({ at: well, radius: WELL_RADIUS - 0.18, color: WATER, lift: ink });
  }
  fill({ area: GLASSHOUSE, color: GLASS_BLUE });
  fill({ area: COLD_FRAME, color: GLASS_BLUE });
  const [cageX0, cageX1] = [FRUIT_CAGE.at[0] - FRUIT_CAGE.size[0] / 2, FRUIT_CAGE.at[0] + FRUIT_CAGE.size[0] / 2];
  const [cageZ0, cageZ1] = [FRUIT_CAGE.at[1] - FRUIT_CAGE.size[1] / 2, FRUIT_CAGE.at[1] + FRUIT_CAGE.size[1] / 2];
  const cageLines: [Point, Point][] = [
    [[cageX0, cageZ0], [cageX1, cageZ0]], [[cageX0, cageZ1], [cageX1, cageZ1]], [[cageX0, cageZ0], [cageX0, cageZ1]],
    [[cageX1, cageZ0], [cageX1, cageZ1]], [[cageX0, cageZ0], [cageX1, cageZ1]], [[cageX1, cageZ0], [cageX0, cageZ1]],
  ];
  for (const [from, to] of cageLines) line({ from, to, width: 0.12, color: CAGE_GREEN });
  fill({ area: BENCH, color: PAINT_GREEN });
  fill({ area: COMPOST, color: WOOD });
  disc({ at: WATER_BUTT, radius: WATER_BUTT_RADIUS, color: BUTT_GREEN });
  disc({ at: SUNDIAL, radius: 0.25, color: STONE });

  r.body({ name: 'plan', at: [TABLE[0], TABLE_TOP, TABLE[1]], rot: [0, (v.turned ? 180 : 0) + v.planTurn, 0], fixed: true, color: BOARD, parts });
}
