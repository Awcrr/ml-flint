//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gauge plate: a cast-iron block of six cubes on a rack on a workshop bench, and beside the bench a gauge, a steel
// plate on four legs with one opening cut through it in the shape of one of the block's views, and a bin under it.
//
// The casting is six 10 cm cubes painted red, 10 kg: a stair of five standing in one plane (two cubes at its foot, two
// on the step above set back by one, one on top set back again) and a sixth cube standing out square to the stair from
// the back cube of the middle step. It stands on a wooden rack on a bench on the left of the room, the stair upright
// along the bench and climbing toward the back wall, the sixth cube pointing out into the room, a dark chock under the
// step where it overhangs. As it lies, its view from above is an L of four (the stair's three cubes along the bench,
// the sixth beside the far end); from beneath, the same L the other way about; from its end, along the bench, a T (one
// cube of each level in a column, the sixth out of its middle); from the side, across the bench, the stair itself, five
// squares stepping up corner to corner. The gauge's plate is 72 cm square and 2 cm thick, its top 70 cm up, so a player
// standing beside it looks straight down on the opening; the opening is one of those views, 1 cm clear all round, a
// dark lip drawn round its edge. Under it stands a wooden bin, 58 cm square inside, its floor 32 cm up. The casting
// goes down only on its rack or over the opening. On its rack it lies as it started however it is carried (the rack
// takes it any way round, being where it is kept, not where it is turned). Over the opening it is set as it is carried,
// square, centred on the opening and just clear of the plate, whichever way round it is: its pale copy sits there the
// same for every turn. Turned so that its outline from above is the opening's, it then drops through into the bin;
// turned any other way it stays where it was set, across the opening, plainly not through, and must be taken off again
// to try another turn.
//
// The crux is mental rotation and projection: read the opening as a view of the casting, find which side of it shows
// that outline, which way round, and bring that side to face down. The trap is turning the casting about the upright as
// it lies and offering it at each turn: its outline from above is the L at every turn, which never fits (for the T the
// L's odd cube is at the end of the row, not the middle; the stair has no three in a row; and the L from beneath is the
// L from above in a mirror, which no turn about the upright makes). The distractor is turning it over: upside down it
// shows the mirror L, the opening only in the variant cut to the view from beneath. Each wrong try costs a put and a
// take, so the actions a player spends count the turns they tried rather than read.
//
// Variants: which view the opening is cut to, and which way round it lies in the plate. Each answer is the take and one
// put, the casting turned two or three quarter turns from how it lies on the rack.
//   v0  the view from the end, a T, its stem (the sixth cube) toward the back wall: the casting stood on end, either
//       end down, the sixth cube toward the back wall. Two turns pass, since the T looks the same turned over about its
//       stem: tipped a quarter turn toward or away from the player, then a quarter turn about the upright.
//   v1  the view from the side, the stair, stepping from the back left to the front right: the casting laid flat, the
//       sixth cube up or down. Two turns pass, since the stair looks the same turned over about the line through its
//       corners.
//   v2  the view from beneath, the mirror L, its row of three across the back of the opening and its odd square at the
//       front left: the casting turned over, then a quarter turn about the upright. One turn passes.
// A player tells them apart by the opening's shape, in plain sight from beside the gauge. No answer opens another: each
// view is a different shape, and of the casting's 24 square turns exactly 2, 2 and 1 drop through, none of them in two
// openings, and none of the four turns of the casting as it lies (about the upright). The bench, the rack, the casting,
// the bin and the goal are the same in all three.
//
// How it is built:
// - The opening is worked out from the variant's turn: its squares are the outline from above of the casting's cubes
//   turned so. Over it are the seats of `r.turnSeats`, one for each of the 24 square turns (the casting has no turn
//   that looks the same), setting the casting centred on the opening with its lowest face 2 mm above the plate's top;
//   a turn fits where its outline, so centred, lies inside the opening. The turns that do not fit are held, not left to
//   rest: on the plate's edges a casting that does not fit tips into the opening and wedges there, up to 50 degrees off
//   square, which no player can square again by 15 degree steps without a struggle; held, it stays square, and taken
//   off the plate it goes back on the rack or over the opening at once.
//   Nothing held can be nudged.
// - With the casting carried at each of the 24 square turns, or 15 degrees off one about an axis, and put over the
//   opening: v0 drops [90, 0, 270] and [90, 180, 270], v1 [0, 90, 270] and [0, 180, 90], v2 [0, 90, 180], each from
//   all their 15 degree misses too, and every other put stays over the opening, square. A casting carried 30 or 45
//   degrees off every square turn is taken by no seat, and its pale copy is red there, which says nothing of which
//   square turn passes.
// - A casting falling fast past the opening's edges meets them early, across the clearance, as the engine sees contacts
//   coming, and is turned aside and hangs in the plate: a cube's foot passing the plate's top edge at 0.78 m/s with 6
//   mm to spare is caught. So the opening is 1 cm clear, and the casting falls no faster than 0.82 m/s (linear damping
//   12).
// - A put aimed through the opening at the bin's floor is within reach (0.6 m up) of every seat over the opening, 6.8
//   cm to spare, so it is caught there, whichever the turn.
// - The casting is seatsOnly and welded to its rack, so it is never set down loose, nudged off the bench or tumbled
//   into a turn, and is carried on its square turns until it has dropped into the bin: taken back out of the bin it
//   comes well off square (26 to 56 degrees), which opens and closes nothing.
// - The plate's blocks and the casting's cubes are hulls with square edges: a box is drawn with its edges rounded, and
//   rounded edges side by side read as grooves across the plate, and as gaps between the cubes.
//
// Why it is built so. 1) Six cubes, not five. Each two cubes that touch hide a square in the view along the line they
// share, so five cubes show 11 squares at most over the three views: one view has three squares or fewer, and such a
// view fits inside most bigger ones. Of the 29 shapes of five cubes, none has openings that only turns showing their
// own view pass: at best two of the three also take turns showing another view (2, 4 and 4 turns). Of the shapes of
// six, only this one and its mirror image have openings each passed by its own view's turns alone, two at most. 2) Two
// turns pass the end and side openings, not one, since those views look the same turned over. 3) The pale copy does not
// go red over the opening for a turn that will not pass: it would tell a player which of the 24 turns passes for
// nothing, by turning the casting over the opening and watching. Every square turn is set over the opening, and only a
// put shows whether it drops.

import { defineRoom, part } from '../core/builder.ts';
import { quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const CELL = 0.1; // the casting is six 10 cm cubes
const CLEARANCE = 0.010; // the opening stands this far clear of the casting's outline all round
const SIZE: Vec3 = [5, 2.6, 4.4];

/**
 * The casting's cubes as it lies on its rack, [x, y, z] on a 10 cm grid: a stair of five standing in a plane
 * square to x (two cubes at the foot, two above them a step back, one on top), and a sixth cube standing out of the
 * middle step's back cube toward +x.
 */
const CUBES: Vec3[] = [[0, 0, 1], [0, 0, 2], [0, 1, 0], [0, 1, 1], [0, 2, 0], [1, 1, 0]];
/** The middle of the cubes' box, on the grid: the casting's origin. */
const MIDDLE: Vec3 = [0, 1, 2].map((axis) => (Math.min(...CUBES.map((cube) => cube[axis])) + Math.max(...CUBES.map((cube) => cube[axis]))) / 2) as Vec3;
/** Each cube's middle in the casting's own frame, in metres. */
const CUBE_MIDDLES: Vec3[] = CUBES.map((cube) => cube.map((value, axis) => (value - MIDDLE[axis]) * CELL) as Vec3);

// The bench, along z on the left, and the rack on it.
const BENCH_X = -1.45, BENCH_Z = -0.55, BENCH_TOP = 0.86;
const BENCH_SIZE: Vec3 = [0.62, 0.06, 1.7];
const RACK_BASE = 0.03; // the rack's base board, on the bench top
const RACK_AT: Vec3 = [BENCH_X, BENCH_TOP + RACK_BASE + (MIDDLE[1] + 0.5) * CELL, BENCH_Z - 0.15];

// The gauge: a level steel plate on four legs, the opening at its middle, and a bin under it.
const GAUGE_X = 0.35, GAUGE_Z = -0.75;
const PLATE_TOP = 0.7, PLATE_THICK = 0.02, PLATE_SIDE = 0.72;
const GAP = 0.002; // set over the opening, the casting's lowest face stands this far above the plate's top
const LEG = 0.04;
// The bin: a box 52 cm tall, its floor 32 cm up, so that a put aimed through the opening at its floor is within reach
// (0.6 m up) of the seats over the opening, and the casting lying in it is clear of the plate.
const BIN_INSIDE: Vec3 = [0.58, 0.2, 0.58];
const BIN_FLOOR = 0.32, BIN_WALL = 0.02;

const STEEL = '#9aa6ad', STEEL_DARK = '#5d676d', BENCH_WOOD = '#9c7a55', BENCH_DARK = '#7a5c3c', BIN_WOOD = '#c49a62';
const CASTING_COLOR = '#c0533e';

type PartOptions = NonNullable<Parameters<typeof part.hull>[1]>;
/**
 * A block with square edges, `size` across, its middle at `at`: a hull of its corners, since a box is drawn with its
 * edges rounded, and rounded edges side by side read as a groove between two parts, or as a gap between two cubes.
 */
const squareBlock = ({ size, ...options }: { size: Vec3 } & PartOptions): PartDef =>
  part.hull([-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * size[0] / 2, y * size[1] / 2, z * size[2] / 2] as Vec3))), options);

/**
 * A variant: which of the casting's views the opening is cut to, and the turn (degrees, as a body's rot) the casting
 * passes through it in, the solution's. The opening is that turn's outline from above.
 */
interface Cut { view: 'end' | 'side' | 'beneath'; turn: Vec3 }
const VARIANTS: readonly Cut[] = [
  { view: 'end', turn: [90, 0, 270] },
  { view: 'side', turn: [0, 90, 270] },
  { view: 'beneath', turn: [0, 90, 180] },
];

/** Where the cubes' middles stand, from the casting's origin, with the casting turned `turn`. */
const turnedMiddles = ({ turn }: { turn: Vec3 }): Vec3[] => CUBE_MIDDLES.map((middle) => rotate(quatFromEuler(turn), middle));
/** Half a cell, the unit an outline's squares are counted in, so that every square's middle lies on a whole number. */
const half = (metres: number): number => Math.round(metres / (CELL / 2));
/** The squares of the casting's outline from above, turned `turn`: each square's middle [x, z] in half cells from its origin. */
const outlineOf = ({ turn }: { turn: Vec3 }): [number, number][] => {
  const keys = new Set(turnedMiddles({ turn }).map((middle) => `${half(middle[0])},${half(middle[2])}`));
  return [...keys].map((key) => key.split(',').map(Number) as [number, number]);
};
/** How tall the casting stands turned `turn`. */
const heightOf = ({ turn }: { turn: Vec3 }): number => {
  const heights = turnedMiddles({ turn }).map((middle) => middle[1]);
  return Math.max(...heights) - Math.min(...heights) + CELL;
};

/** The casting turned `turn`, centred on the opening (squares in half cells from its middle), would drop through it. */
const fits = ({ turn, opening }: { turn: Vec3; opening: [number, number][] }): boolean => {
  const inOpening = new Set(opening.map(([x, z]) => `${x},${z}`));
  return outlineOf({ turn }).every(([x, z]) => inOpening.has(`${x},${z}`));
};

type Span = [number, number];

/** Spans along z, sorted and joined where they meet or overlap. */
function joined({ spans }: { spans: Span[] }): Span[] {
  const out: Span[] = [];
  for (const [from, to] of [...spans].sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && from <= last[1] + 1e-9) last[1] = Math.max(last[1], to);
    else out.push([from, to]);
  }
  return out;
}

/** The parts of `spans` that `cut` leaves. */
function without({ spans, cut }: { spans: Span[]; cut: Span[] }): Span[] {
  let left = spans;
  for (const [cutFrom, cutTo] of cut) {
    left = left.flatMap(([from, to]): Span[] => [[from, Math.min(to, cutFrom)], [Math.max(from, cutTo), to]].filter(([a, b]) => b - a > 1e-9) as Span[]);
  }
  return left;
}

/** Where along z, at `x`, the opening's squares (middles in metres) reach when each is `halfSide` from its middle each way. */
function openAt({ squares, x, halfSide }: { squares: [number, number][]; x: number; halfSide: number }): Span[] {
  return joined({ spans: squares.filter(([middleX]) => Math.abs(x - middleX) < halfSide).map(([, z]) => [z - halfSide, z + halfSide] as Span) });
}

/**
 * Square-edged blocks filling a flat region, `thick` deep from `top` down: strips along z between every edge across x (`edges`), each
 * filled where `spansAt` says at its middle, and neighbouring strips filled alike joined into one block.
 */
function regionParts({ edges, spansAt, top, thick, options }: {
  edges: number[]; spansAt: (x: number) => Span[]; top: number; thick: number; options: PartOptions;
}): PartDef[] {
  const sorted = [...new Set(edges.map((edge) => Math.round(edge * 1e6) / 1e6))].sort((a, b) => a - b);
  const strips: { from: number; to: number; spans: Span[] }[] = [];
  for (let index = 0; index + 1 < sorted.length; index++) {
    const from = sorted[index], to = sorted[index + 1];
    const spans = spansAt((from + to) / 2);
    const last = strips[strips.length - 1];
    if (last && last.to === from && JSON.stringify(last.spans) === JSON.stringify(spans)) last.to = to;
    else if (spans.length) strips.push({ from, to, spans });
  }
  return strips.flatMap(({ from, to, spans }) => spans.map(([zFrom, zTo]) => squareBlock({
    size: [to - from, thick, zTo - zFrom], ...options, at: [(from + to) / 2, top - thick / 2, (zFrom + zTo) / 2],
  })));
}

/**
 * The plate, cut by the opening: blocks filling the square plate but for the squares of the opening (middles in metres
 * from the plate's middle), each 10 cm and the clearance more all round, square-edged so that the plate reads as one
 * piece; and a lip round the opening's edge, a drawn dark band 8 mm wide on the plate, so that its outline reads at a
 * glance.
 */
function plateParts({ squares }: { squares: [number, number][] }): PartDef[] {
  const halfSquare = CELL / 2 + CLEARANCE, halfPlate = PLATE_SIDE / 2, lip = 0.008;
  const edges = squares.flatMap(([x]) => [x - halfSquare, x + halfSquare]);
  const plate = regionParts({
    edges: [-halfPlate, halfPlate, ...edges], top: 0, thick: PLATE_THICK, options: { unlined: true },
    spansAt: (x) => without({ spans: [[-halfPlate, halfPlate]], cut: openAt({ squares, x, halfSide: halfSquare }) }),
  });
  const lips = regionParts({
    edges: [...edges, ...squares.flatMap(([x]) => [x - halfSquare - lip, x + halfSquare + lip])],
    top: 0.002, thick: 0.002, options: { color: STEEL_DARK, unlined: true, visualOnly: true },
    spansAt: (x) => without({ spans: openAt({ squares, x, halfSide: halfSquare + lip }), cut: openAt({ squares, x, halfSide: halfSquare }) }),
  });
  return [...plate, ...lips];
}

export default defineRoom<Cut>({
  id: 'gauge-plate',
  number: 231,
  title: 'Gauge plate',
  group: 'Building and stacking',
  abilities: ['spatial-cognition'],
  goal: 'Put the casting in the bin under the gauge plate.',
  notes: 'The casting goes down only on its rack or in the opening in the gauge plate. The opening takes it only turned so that it passes, and it drops through into the bin. A carried piece turns about the upright, tilts forward and back about the level line square to where you look, and rolls left and right about where you look.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [0.3, 1.2], look: [-0.6, 0.75, -0.7] },
  variants: VARIANTS,
  solution: (cut): SolutionStep[] => [
    { take: 'casting' },
    { put: 'casting', at: [GAUGE_X, PLATE_TOP, GAUGE_Z], rot: cut.turn },
  ],
  build(r, cut) {
    // The bench: a thick top on four legs, rails along both sides low down, and a shelf.
    r.body({
      name: 'bench', at: [BENCH_X, 0, BENCH_Z], fixed: true, color: BENCH_WOOD,
      parts: [
        part.box(BENCH_SIZE, { at: [0, BENCH_TOP - BENCH_SIZE[1] / 2, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.07, BENCH_TOP - BENCH_SIZE[1], 0.07], {
          at: [sideX * (BENCH_SIZE[0] / 2 - 0.06), (BENCH_TOP - BENCH_SIZE[1]) / 2, sideZ * (BENCH_SIZE[2] / 2 - 0.08)], color: BENCH_DARK,
        }))),
        ...[-1, 1].map((sideX) => part.box([0.04, 0.08, BENCH_SIZE[2] - 0.2], { at: [sideX * (BENCH_SIZE[0] / 2 - 0.06), 0.2, 0], color: BENCH_DARK })),
        part.box([BENCH_SIZE[0] - 0.16, 0.025, BENCH_SIZE[2] - 0.24], { at: [0, 0.2 + 0.0525, 0], color: BENCH_DARK }),
      ],
    });

    // The rack: a base board on the bench, and a chock across under the casting's middle step where it overhangs (the
    // step's back cube and the cube standing out of it), so that every face of it that looks down rests on wood.
    const rackBaseTop = BENCH_TOP + RACK_BASE;
    const overhanging = CUBE_MIDDLES.filter((middle) => middle[1] > -MIDDLE[1] * CELL + 1e-6
      && !CUBE_MIDDLES.some((other) => Math.abs(other[0] - middle[0]) < 1e-6 && Math.abs(other[2] - middle[2]) < 1e-6 && Math.abs(other[1] - (middle[1] - CELL)) < 1e-6));
    const chockXs = overhanging.map((middle) => middle[0]);
    const chockTop = Math.min(...overhanging.map((middle) => middle[1])) - CELL / 2;
    const chockFoot = rackBaseTop - RACK_AT[1];
    const rack = r.body({
      name: 'rack', at: RACK_AT, fixed: true, color: BIN_WOOD,
      parts: [
        part.box([0.34, RACK_BASE, 0.4], { at: [0.05, chockFoot - RACK_BASE / 2, 0] }),
        part.box([Math.max(...chockXs) - Math.min(...chockXs) + CELL, chockTop - chockFoot, 0.04], {
          at: [(Math.max(...chockXs) + Math.min(...chockXs)) / 2, (chockTop + chockFoot) / 2, overhanging[0][2]], color: BENCH_DARK,
        }),
      ],
    });

    // Damped so that it falls no faster than 0.82 m/s: faster, a cube passing the opening's edge meets it early, across
    // the clearance, and the casting is turned aside and hangs in the plate.
    const casting = r.body({
      name: 'casting', at: RACK_AT, mass: 10, color: CASTING_COLOR, carry: true, seatsOnly: true,
      friction: 0.6, restitution: 0, linearDamping: 12, angularDamping: 0.6,
      parts: CUBE_MIDDLES.map((middle) => squareBlock({ size: [CELL, CELL, CELL], at: middle })),
    });
    r.seat({ name: 'on the rack', body: rack, at: RACK_AT, accepts: [casting], attach: 'weld', holding: casting, orient: 'any' });

    // The gauge: the plate, cut to the casting's outline from above turned as the variant's answer turns it.
    const opening = outlineOf({ turn: cut.turn });
    const squares = opening.map(([x, z]) => [x * CELL / 2, z * CELL / 2] as [number, number]);
    const legInset = PLATE_SIDE / 2 - LEG / 2 - 0.01;
    r.body({
      name: 'gauge plate', at: [GAUGE_X, PLATE_TOP, GAUGE_Z], fixed: true, color: STEEL,
      parts: [
        ...plateParts({ squares }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([LEG, PLATE_TOP - PLATE_THICK, LEG], {
          at: [sideX * legInset, -PLATE_THICK - (PLATE_TOP - PLATE_THICK) / 2, sideZ * legInset], color: STEEL_DARK,
        }))),
        // An angle-iron frame under the plate's edges.
        ...[-1, 1].map((side) => part.box([PLATE_SIDE - 0.02, 0.04, 0.02], { at: [0, -PLATE_THICK - 0.02, side * (PLATE_SIDE / 2 - 0.02)], color: STEEL_DARK })),
        ...[-1, 1].map((side) => part.box([0.02, 0.04, PLATE_SIDE - 0.02], { at: [side * (PLATE_SIDE / 2 - 0.02), -PLATE_THICK - 0.02, 0], color: STEEL_DARK })),
      ],
    });

    // The bin under the plate, on the floor between the legs: four sides from the floor to its rim, and its bottom.
    const binOutside: Vec3 = [BIN_INSIDE[0] + 2 * BIN_WALL, 0, BIN_INSIDE[2] + 2 * BIN_WALL];
    const binRim = BIN_FLOOR + BIN_INSIDE[1];
    r.body({
      name: 'bin', at: [GAUGE_X, 0, GAUGE_Z], fixed: true, color: BIN_WOOD,
      parts: [
        part.box([BIN_INSIDE[0], 0.03, BIN_INSIDE[2]], { at: [0, BIN_FLOOR - 0.015, 0] }),
        ...[-1, 1].map((side) => part.box([BIN_WALL, binRim, binOutside[2]], { at: [side * (BIN_INSIDE[0] + BIN_WALL) / 2, binRim / 2, 0] })),
        ...[-1, 1].map((side) => part.box([BIN_INSIDE[0], binRim, BIN_WALL], { at: [0, binRim / 2, side * (BIN_INSIDE[2] + BIN_WALL) / 2] })),
      ],
    });

    // Over the opening a seat for every square turn, the casting centred on it, its lowest face just above the plate's
    // top: a turn whose outline lies inside the opening drops through, and any other is held square across it.
    r.turnSeats({
      pieces: [casting], name: ({ index }) => `over the opening ${index + 1}`,
      at: ({ turn }) => [GAUGE_X, PLATE_TOP + GAP + heightOf({ turn }) / 2, GAUGE_Z],
      fits: ({ turn }) => fits({ turn, opening }),
    });

    const inside = r.zone({ name: 'bin inside', at: [GAUGE_X, BIN_FLOOR + BIN_INSIDE[1] / 2, GAUGE_Z], size: BIN_INSIDE });
    r.goal(inside.holds(casting));
  },
});
