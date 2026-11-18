//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pattern rack (pattern-rack): a foundry's pattern rack against the back wall, left of the middle: a wooden cabinet of
// nine square cubbies in three rows of three on a plinth, each cubby 38 cm wide, 34 tall and 36 deep, its floor (at
// 0.33, 0.69 and 1.06 m, below the eye, so every floor is seen from above) with a shallow seat in it, a darker square,
// alike in all nine. Eight cubbies hold an iron casting each, fixed, centred on its floor; the bottom right one is
// empty. Along the wall to the rack's right a bench, its top 76 cm up, with six castings lying on it in a row, each
// turned 15, 30 or 45 degrees off square about the upright, some flat and some standing on edge.
//
// Every casting is a flat iron plate of square cells, 7.5 cm a side and 4.5 cm thick, cast in an L: a foot, the corner,
// and an arm of two or three more cells (an L of four, or of five). In v0 and v1 some cells have a short round stud on
// the casting's top face (3.8 cm across, lighter steel); in v2 none has, and some cells have a band of yellow paint round
// them instead. Along each row of the rack the castings change by one rule, and down each column by another; the
// casting the two rules make for the empty cubby is one of the six on the bench.
//
// The crux is induction: two rules found from eight examples, one along the rows and one down the columns, and applied
// together to the corner, which no casting in the rack shows (none is the corner's casting standing the corner's way);
// which rule decides how the casting stands, and which what it carries, is part of what is found, since v1 has them the
// other way round to v0 and v2. Then spatial: the answer told from five castings that each differ from it in one thing,
// its mirror image among them in v0 and v1, and turned in the hand from how it lies to how the rules stand it. The box:
// the answer is the casting most like its neighbours. The traps: copying a neighbour whole (the casting above the
// empty cubby is on the bench in v0 and v2 as a distractor, and is the answer's own casting in v1,
// turned otherwise), and setting the right casting in as it lay.
//
// How the empty cubby takes a casting (`r.turnSeats`): a seat for each of the six castings at
// each of the 24 square turns (the L has no turn that looks like another), setting it centred on the cubby's floor, its
// lowest face 2 mm above it, and holding it there (welded). Any casting goes in at any square turn alike, its pale copy
// sits there the same for every one of them and is red only more than 20 degrees off them (30 or 45 in 15 degree
// steps, as every casting lies on the bench but the 15 degree ones), so nothing tells a right turn from a wrong one but
// the rules; a wrong try costs a put and a take. The goal is the answer's seat at its turn holding the answer: nothing
// is drawn, so the goal never shows the answer (the hint's lit copy does, as in any room). The answer carried within 20
// degrees of its turn goes in squared, so all six of its 15 degree misses open the room. The castings in the rack are
// fixed bodies; the six on the bench go down only on the bench (a place takes any of them back as it lay there, and
// its own casting however it is carried, lying as it started), in the empty cubby, or on the floor (seatsOnly, as the
// engine lets every seat-only piece).
//
// Variants: the shape, the two rules and which way round they run, so the corner's casting and how it stands, which
// place on the bench holds it, and how each casting lies. The rack, the bench, the counts (eight castings in the rack,
// six on the bench) and the goal are the same in all three. In the rack, left to right and top to bottom; on the bench,
// places 1 to 6 left to right, each with how far it lies off square (degrees, + anticlockwise seen from above).
//   v0  An L of four with studs. Along each row a quarter turn clockwise seen from above: its arm points to the back
//       wall, to the right, to the player. Down each column a stud more, from the arm's end: one (the end), two (and the
//       middle), three (and the corner). The corner: three studs, its arm toward the player, its foot at the back left;
//       the bottom row's casting turned as the right column's. Bench: two studs (the casting above's), flat, -15; the
//       mirror image with three studs, standing on edge, +30; the answer, flat, lying as the bottom left one does, +30;
//       an L of five with three studs from the arm's end, standing, -45; four studs, flat, +15; three studs from the foot
//       (foot, corner, middle), flat, -30. Its keys, facing the bench: square it (a 15 degree turn clockwise, or two),
//       then a half turn about the upright.
//   v1  An L of five with one stud. Along each row the stud a place along the casting from its foot: on the foot, on the
//       corner, on the first cell past the corner. Down each column a quarter turn anticlockwise seen from above: its arm
//       points to the right, to the back wall, to the left. The rules run the other way round to v0's: the corner is the
//       right column's casting turned as the bottom row's, its stud on the first cell past the corner, its arm to the
//       left, its foot at the back right. Bench: its stud on the corner (the left neighbour's casting), flat, +30; two
//       studs (the corner and the next), standing, -15; an L of four with its stud past the corner, flat, +45; the mirror
//       image, standing, -30; the answer, standing up like a letter L facing the player, its stud toward them, +30; its
//       stud a place too far, flat, +15. Its keys: square it, tilt it a quarter away (onto its back, stud up), then a
//       quarter turn anticlockwise seen from above.
//   v2  An L of four, plain, with bands. Along each row tipped a quarter toward the player about the level line along
//       the wall: lying with its arm to the left and its foot to the back; standing on edge, its top toward the player,
//       its foot up at the right; lying turned over, its foot toward the player: the third column is the first turned
//       end over end. Down each column a band more, from the arm's end: one, two, three. The corner: three bands, its arm
//       to the left, its foot toward the player at the right. Bench: the answer, flat, its arm to the right and its foot
//       toward the player (the corner's mirror image as it lies, which only turning it over makes the corner; turned
//       about the upright it is at best the bottom left one), -30; four bands, standing, +45; an L of five with three
//       bands, flat, +15; two bands (the casting above's), flat, -15; three bands with the corner's skipped for the foot,
//       standing, +30; three bands from the foot, flat, -45. Its keys: square it, then a half turn about the line from
//       you to the wall (two quarter rolls).
// Told apart by looking: the rack's castings and the bench's differ in every variant. No answer opens another: each
// variant's answer is a different casting on a different place, and only it, at one turn, opens its room (below).
//
// How it is built:
// - Each casting is described in its own frame (cells along its L from the foot, studs, bands) and turned to how it
//   stands; its cells are hulls with square edges, drawn with their ink lines so the cells, and so the places along the
//   L, can be counted; its studs are cylinders; its bands are boxes 2 mm proud of the cell's faces, drawn only, round
//   the line along the L there (where the foot meets the corner, the band's side is inside the foot). A casting's look
//   at a turn is keyed by its cells', studs' and bands' boxes, turned square, so the build checks (and throws
//   otherwise) that the corner the rules make is the answer on the bench at exactly one turn, that no other casting on
//   the bench is it at any, that the answer as it lies is not it and lies more than 22.5 degrees off square, and that
//   every casting fits its bench place as it lies and the cubby, 2 cm clear, at every turn.
// - A bench casting is built in its own frame as it lies square, and turned off square by its body's rot, so that the
//   cubby's seats (whose turns are a body's rot) set it at the turn named, and its place on the bench takes it back only
//   so turned (a plain seat, 20 degrees).
// - Every casting carried at any of the 24 square turns and put at the cubby's floor goes in, centred, and only the
//   answer at its turn opens the room; the answer's 6 misses of 15 degrees open it, and its 12 of 30 and 45 are
//   refused. Measured from how it lies squared, the answer turns a half turn about the upright in v0, a third of a
//   turn about a line through opposite corners in v1, and a half turn about the line toward the wall in v2: 120, 180
//   and 120 degrees apart, none the same as another nor a quarter turn from it (before or after), so no variant's
//   keys, nor a quarter turn either side of them, on any casting of another variant, opens it.
// - Off square, no quarter turn squares a casting, and a put into the cubby is refused until it is squared by 15
//   degree turns. Each answer's put can be made by a player, and a casting set down on the floor can be taken
//   back by one.
// - From the spawn the rack and the bench are both in view. The studs, the bands, the ink lines between cells and how
//   each casting lies read in every cubby, the bottom row's from above; the standing castings show their faces to the
//   player.
//
// Choices:
// 1) The bench stands beside the rack, not under it: a rack low enough to look down into every cubby, as reading the
//    studs and bands needs, leaves no room under it for a bench.
// 2) A distractor "the right shape and studs and the turn wrong" is no casting of its own, since a casting's
//    turn is the player's to give: it is the trap of setting the right casting in as it lay, or turned as a neighbour.
//    In v0 the distractors "studs one too few" and "a copy of the casting above" are one casting, as its rules make
//    them. The other one-offs on the bench are each variant's own: a stud too many, a stud added, a band skipped, a
//    cell longer or shorter.
// 3) The rules. In v1 they run the other way from v0's: the turn down the columns and the stud along the rows,
//    so that "turned as the one above, cast as the one beside", which opens v0 and v2, does not open it. Each turn rule
//    goes by quarter steps: a half turn and end over end, rules of period two, would make the corner the first
//    casting of its row again, turned as it is, a case the rack shows; v2's third column is still the first turned end
//    over end, in two quarter tips.
// 4) v2's plain plates are their own mirror images turned over, so v2 has no mirror distractor; and it has bands, not
//    studs, so that a casting turned over still shows what it carries.
// 5) Only Ls (of four and of five), not a T or a bar: a T plate turned over about its stem, and a bar turned end
//    for end, look as they did, which would let two turns of a banded casting share a seat; an L has no such turn.
// 6) The bench's castings lie off square, by 15 to 45 degrees (the answers 30), and a few stand on edge, so that
//    how a casting lies does not single out v1's standing answer.
//    The abilities are induction and spatial cognition, which the room asks for as built.
//
// Known:
// - In v0 the answer lies, but for its 30 degrees, as the bottom left casting stands: the only casting on its bench that
//   is a rack casting's twin. It is the bottom row's casting, as the rules say; its turn still has to be found.
// - Turning is free, and the pale copy in the cubby can be matched by eye against the rack at each square turn before a
//   put. That still takes the rules: the copy shows only the turn chosen.
//
// No variant has a second pair of rules. Also known, and left:
// - The bench holds both mixes of two rack castings: one's design with the other's turn (the bottom row's design with
//   the right column's turn in v0 and v2, the other way round in v1). Each of the corner's two attributes
//   is shown twice, in its own row and its own column, so applying the rules is copying; only the combination is never
//   shown.
// - Picking the bench casting that matches a rack casting picks the answer's casting in v0 (not its turn), a
//   distractor in v2 (two bands, lying, but for its 15 degrees, as the middle row's left one stands), and nothing in v1.
// - A casting tipped a quarter turn onto the floor falls flat and square there, and can be taken up and put in so.
// - Every answer at every square turn opens its room only at its one turn (v0 0 180 0, v1 90 180 270, v2 0 0 180);
//   every bench casting at every turn that copies a rack casting leaves it shut; the pale copy looks the same at every
//   square turn.
// - Other readings tried all give the same answer: every row and column holding all three values, addition, union,
//   diagonals, v1's stud moving in a fixed direction in the room, and v2's turned-over castings read as mirrored.

import { defineRoom, part, type BodyRef, type SeatRef } from '../core/builder.ts';
import { eulerOf, quatConj, quatFromEuler, quatMul, rotate, type Quat, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import { SQUARE_TURNS } from '../core/orient.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

// Every casting is a flat plate of square cells, 7.5 cm a side and 4.5 cm thick; a stud is a short round boss on a
// cell's top face, and a band a ring of paint round a cell.
const CELL = 0.075, PLATE = 0.045;
const STUD_RADIUS = 0.019, STUD_HEIGHT = 0.02;
const BAND_WIDTH = 0.026, BAND_PROUD = 0.002;
/** Set in a cubby or on the bench, a casting's lowest face stands this far above the board under it. */
const GAP = 0.002;

/** A cell of a casting's plate, [along x, along z] in its own frame, in cells. */
type Cell = [number, number];
/**
 * A casting as cast, in its own frame: its plate's cells in order along it, from the foot round the corner to the end of
 * its arm (the arm along +x from the corner, the foot toward +z), the cells with a stud on top (indices into `cells`,
 * the studs on +y), and the cells with a band of paint round them.
 */
interface Design { cells: Cell[]; studs: number[]; bands: number[] }

/** An L of four: a foot, the corner, and two more cells along the arm. */
const L_FOUR: Cell[] = [[0, 1], [0, 0], [1, 0], [2, 0]];
/** An L of five: the arm a cell longer. */
const L_FIVE: Cell[] = [[0, 1], [0, 0], [1, 0], [2, 0], [3, 0]];
/** The same cells seen in a mirror: the foot on the other side of the arm. */
const mirrored = ({ cells }: { cells: Cell[] }): Cell[] => cells.map(([along, across]) => [along, -across]);

/** A turn as a quaternion, from degrees as a body's rot. */
const turnOf = ({ euler }: { euler: Vec3 }): Quat => quatFromEuler(euler);
/** `first` and then `then`, both turns about the room's axes. */
const turnedThen = ({ first, then }: { first: Quat; then: Quat }): Quat => quatMul(then, first);

/** A casting, cast to `design`, standing turned `pose` from its own frame. */
interface Placed { design: Design; pose: Quat }
/** What a casting on the bench is to the one that belongs in the empty cubby. */
type Role =
  | 'the answer' | 'a stud too few' | 'a stud too many' | 'its studs from the foot' | 'its mirror image' | 'a cell longer'
  | 'its stud a place back' | 'its stud a place too far' | 'a stud added' | 'a cell shorter'
  | 'a band too few' | 'a band too many' | 'its bands from the foot' | 'a band skipped';
interface BenchCasting extends Placed { role: Role }
/**
 * A variant: the rack's castings, row by row from the top and column by column from the left (the bottom right, the
 * empty cubby's, as the rules make it: the answer), the six castings on the bench, left to right, each as it lies
 * square, and how far each lies turned off square about the upright (degrees, anticlockwise seen from above).
 */
interface Variant { rules: string; rack: Placed[][]; bench: BenchCasting[]; askew: readonly number[] }

const turnAbout = ({ axis, degrees }: { axis: 'x' | 'y' | 'z'; degrees: number }): Quat =>
  turnOf({ euler: [axis === 'x' ? degrees : 0, axis === 'y' ? degrees : 0, axis === 'z' ? degrees : 0] });
/**
 * Turned `degrees` about the upright and then stood on edge, its top face toward the player: a casting turned so that
 * its foot points to the back wall stands with its foot up.
 */
const standingUp = ({ degrees }: { degrees: number }): Quat =>
  turnedThen({ first: turnAbout({ axis: 'y', degrees }), then: turnAbout({ axis: 'x', degrees: 90 }) });
/** The castings of a rack of three rows of three, each made by `castingAt`. */
const rackOf = ({ castingAt }: { castingAt: (o: { row: number; column: number }) => Placed }): Placed[][] =>
  [0, 1, 2].map((row) => [0, 1, 2].map((column) => castingAt({ row, column })));
/** A casting with studs on the cells given. */
const studded = ({ cells, studs }: { cells: Cell[]; studs: number[] }): Design => ({ cells, studs, bands: [] });
/** A plain casting with bands round the cells given. */
const banded = ({ cells, bands }: { cells: Cell[]; bands: number[] }): Design => ({ cells, studs: [], bands });
/** Lying flat as cast, turned `degrees` about the upright. */
const flat = ({ degrees }: { degrees: number }): Quat => turnAbout({ axis: 'y', degrees });

// v0: along each row a quarter turn clockwise, seen from above; down each column a stud more, from the arm's end.
const STUDS_ADDED = [[3], [3, 2], [3, 2, 1]];
// v1: along each row the one stud moved a place along the casting, from its foot; down each column a quarter turn
// anticlockwise, seen from above.
const STUD_MOVED = [0, 1, 2];
// v2: along each row tipped a quarter toward the player, about the level line along the wall; down each column a band
// more, from the arm's end.
const BANDS_ADDED = [[3], [3, 2], [3, 2, 1]];
/** v1's answer from how it lies to the corner: tilted a quarter away from the player, then a quarter anticlockwise. */
const V1_KEYS = turnedThen({ first: turnAbout({ axis: 'x', degrees: -90 }), then: turnAbout({ axis: 'y', degrees: 90 }) });

const VARIANTS: readonly Variant[] = [
  {
    rules: 'along the rows a quarter turn clockwise; down the columns a stud more',
    rack: rackOf({ castingAt: ({ row, column }) => ({
      design: studded({ cells: L_FOUR, studs: STUDS_ADDED[row] }), pose: flat({ degrees: 90 - 90 * column }),
    }) }),
    bench: [
      { role: 'a stud too few', design: studded({ cells: L_FOUR, studs: [3, 2] }), pose: flat({ degrees: 180 }) },
      {
        role: 'its mirror image', design: studded({ cells: mirrored({ cells: L_FOUR }), studs: [3, 2, 1] }),
        pose: standingUp({ degrees: 0 }),
      },
      // As the bottom left one lies: a half turn about the upright from the corner's.
      { role: 'the answer', design: studded({ cells: L_FOUR, studs: [3, 2, 1] }), pose: flat({ degrees: 90 }) },
      { role: 'a cell longer', design: studded({ cells: L_FIVE, studs: [4, 3, 2] }), pose: standingUp({ degrees: 180 }) },
      { role: 'a stud too many', design: studded({ cells: L_FOUR, studs: [3, 2, 1, 0] }), pose: flat({ degrees: 0 }) },
      { role: 'its studs from the foot', design: studded({ cells: L_FOUR, studs: [2, 1, 0] }), pose: flat({ degrees: 90 }) },
    ],
    askew: [-15, 30, 30, -45, 15, -30],
  },
  {
    rules: 'along the rows the stud a place along; down the columns a quarter turn anticlockwise',
    rack: rackOf({ castingAt: ({ row, column }) => ({
      design: studded({ cells: L_FIVE, studs: [STUD_MOVED[column]] }), pose: flat({ degrees: 90 * row }),
    }) }),
    bench: [
      { role: 'its stud a place back', design: studded({ cells: L_FIVE, studs: [1] }), pose: flat({ degrees: 270 }) },
      { role: 'a stud added', design: studded({ cells: L_FIVE, studs: [1, 2] }), pose: standingUp({ degrees: 180 }) },
      { role: 'a cell shorter', design: studded({ cells: L_FOUR, studs: [2] }), pose: flat({ degrees: 90 }) },
      {
        role: 'its mirror image', design: studded({ cells: mirrored({ cells: L_FIVE }), studs: [2] }),
        pose: standingUp({ degrees: 0 }),
      },
      // Standing up like a letter L, its stud toward the player: a third of a turn from the corner's.
      {
        role: 'the answer', design: studded({ cells: L_FIVE, studs: [2] }),
        pose: turnedThen({ first: flat({ degrees: 180 }), then: quatConj(V1_KEYS) }),
      },
      { role: 'its stud a place too far', design: studded({ cells: L_FIVE, studs: [3] }), pose: flat({ degrees: 90 }) },
    ],
    askew: [30, -15, 45, -30, 30, 15],
  },
  {
    rules: 'along the rows a quarter tip toward the player; down the columns a band more',
    rack: rackOf({ castingAt: ({ row, column }) => ({
      design: banded({ cells: L_FOUR, bands: BANDS_ADDED[row] }),
      pose: turnedThen({ first: flat({ degrees: 180 }), then: turnAbout({ axis: 'x', degrees: 90 * column }) }),
    }) }),
    bench: [
      // Flat, a half turn about the line from the wall to the player from the corner's.
      { role: 'the answer', design: banded({ cells: L_FOUR, bands: [3, 2, 1] }), pose: flat({ degrees: 0 }) },
      { role: 'a band too many', design: banded({ cells: L_FOUR, bands: [3, 2, 1, 0] }), pose: standingUp({ degrees: 180 }) },
      { role: 'a cell longer', design: banded({ cells: L_FIVE, bands: [4, 3, 2] }), pose: flat({ degrees: -90 }) },
      { role: 'a band too few', design: banded({ cells: L_FOUR, bands: [3, 2] }), pose: flat({ degrees: 180 }) },
      { role: 'a band skipped', design: banded({ cells: L_FOUR, bands: [3, 2, 0] }), pose: standingUp({ degrees: 180 }) },
      { role: 'its bands from the foot', design: banded({ cells: L_FOUR, bands: [2, 1, 0] }), pose: flat({ degrees: 180 }) },
    ],
    askew: [-30, 45, 15, -15, 30, -45],
  },
];

/**
 * A box of a casting: a cell of its plate, a stud, or a band of paint (drawn only, so no part of its solid), its middle
 * and its half size along each axis.
 */
interface CastingBox { kind: 'cell' | 'stud' | 'band'; middle: Vec3; half: Vec3 }

const cellMiddle = ({ cell }: { cell: Cell }): Vec3 => [cell[0] * CELL, 0, cell[1] * CELL];
const studMiddle = ({ cell }: { cell: Cell }): Vec3 => [cell[0] * CELL, PLATE / 2 + STUD_HEIGHT / 2, cell[1] * CELL];
/** Whether the line along a casting at one of its cells runs along x: toward the next cell, or from the one before. */
const runsAlongX = ({ design, index }: { design: Design; index: number }): boolean =>
  (design.cells[index + 1] ?? design.cells[index - 1])[1] === design.cells[index][1];
/** A band's half size: a ring a little proud of the cell's faces, round the line along the casting there. */
const bandHalf = ({ design, index }: { design: Design; index: number }): Vec3 => (runsAlongX({ design, index })
  ? [BAND_WIDTH / 2, PLATE / 2 + BAND_PROUD, CELL / 2 + BAND_PROUD]
  : [CELL / 2 + BAND_PROUD, PLATE / 2 + BAND_PROUD, BAND_WIDTH / 2]);

/** A casting in its own frame: each cell of its plate, each stud and each band, as a box. */
const designBoxes = ({ design }: { design: Design }): CastingBox[] => [
  ...design.cells.map((cell) => ({ kind: 'cell' as const, middle: cellMiddle({ cell }), half: [CELL / 2, PLATE / 2, CELL / 2] as Vec3 })),
  ...design.studs.map((index) => ({
    kind: 'stud' as const, middle: studMiddle({ cell: design.cells[index] }), half: [STUD_RADIUS, STUD_HEIGHT / 2, STUD_RADIUS] as Vec3,
  })),
  ...design.bands.map((index) => ({
    kind: 'band' as const, middle: cellMiddle({ cell: design.cells[index] }), half: bandHalf({ design, index }),
  })),
];

/** A box turned by a square turn, which leaves it a box square to the room. */
const turnedBox = ({ box, turn }: { box: CastingBox; turn: Quat }): CastingBox => ({
  kind: box.kind, middle: rotate(turn, box.middle), half: rotate(turn, box.half).map(Math.abs) as Vec3,
});

/** The least and most of the solid of a set of boxes (its cells and studs) along each axis. */
function extentOf({ boxes }: { boxes: CastingBox[] }): { min: Vec3; max: Vec3 } {
  const solid = boxes.filter((box) => box.kind !== 'band');
  const along = (axis: number, sign: 1 | -1) => solid.map((box) => box.middle[axis] + sign * box.half[axis]);
  return {
    min: [0, 1, 2].map((axis) => Math.min(...along(axis, -1))) as Vec3,
    max: [0, 1, 2].map((axis) => Math.max(...along(axis, 1))) as Vec3,
  };
}
const middleOf = ({ boxes }: { boxes: CastingBox[] }): Vec3 => {
  const { min, max } = extentOf({ boxes });
  return [0, 1, 2].map((axis) => (min[axis] + max[axis]) / 2) as Vec3;
};
const sizeOf = ({ boxes }: { boxes: CastingBox[] }): Vec3 => {
  const { min, max } = extentOf({ boxes });
  return [0, 1, 2].map((axis) => max[axis] - min[axis]) as Vec3;
};

/** A casting as it stands, turned `pose`, moved so that the middle of the box round its solid is its origin. */
function standingBoxes({ placed }: { placed: Placed }): CastingBox[] {
  const turned = designBoxes({ design: placed.design }).map((box) => turnedBox({ box, turn: placed.pose }));
  const middle = middleOf({ boxes: turned });
  return turned.map((box) => ({ ...box, middle: box.middle.map((value, axis) => value - middle[axis]) as Vec3 }));
}

/** What a casting standing so looks like, as a key: the same for two castings only where they look alike standing so. */
const keyOf = ({ boxes }: { boxes: CastingBox[] }): string => boxes
  .map((box) => `${box.kind} ${[...box.middle, ...box.half].map((value) => Math.round(value * 1e4) + 0).join(',')}`).sort().join(' ');

type PartOptions = NonNullable<Parameters<typeof part.hull>[1]>;
/**
 * A block with square edges, `size` across, its middle at `at`, turned `turn`: a hull of its corners, since a box is
 * drawn with its edges rounded, and rounded edges side by side read as a groove between two cells.
 */
const squareBlock = ({ size, at, turn, ...options }: { size: Vec3; at: Vec3; turn: Quat } & PartOptions): PartDef =>
  part.hull([-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => {
    const corner = rotate(turn, [x * size[0] / 2, y * size[1] / 2, z * size[2] / 2]);
    return [corner[0] + at[0], corner[1] + at[1], corner[2] + at[2]] as Vec3;
  }))), options);

const IRON = '#59636a', STUD = '#a3adb4', BAND = '#e9d27a';
const WOOD = '#c49a62', WOOD_DARK = '#8f6a42', WOOD_INSIDE = '#d8b98c', BENCH_WOOD = '#9c7a55', BENCH_DARK = '#7a5c3c';

/**
 * A casting's parts as it stands, turned `pose`, its origin the middle of the box round its solid: each cell a
 * square-edged block, each stud a short cylinder, each band a ring of paint (drawn only) a little proud of the cell's
 * faces, round the line along the casting there.
 */
function castingParts({ placed }: { placed: Placed }): PartDef[] {
  const { design, pose } = placed;
  const turned = designBoxes({ design }).map((box) => turnedBox({ box, turn: pose }));
  const middle = middleOf({ boxes: turned });
  const at = (point: Vec3): Vec3 => rotate(pose, point).map((value, axis) => value - middle[axis]) as Vec3;
  const rot = eulerOf({ turn: pose });
  const cells = design.cells.map((cell) => squareBlock({ size: [CELL, PLATE, CELL], at: at(cellMiddle({ cell })), turn: pose, color: IRON }));
  const studs = design.studs.map((index) => part.cylinder(STUD_RADIUS, STUD_HEIGHT, {
    at: at(studMiddle({ cell: design.cells[index] })), rot, color: STUD,
  }));
  const bands = design.bands.map((index) => part.box(bandHalf({ design, index }).map((half) => 2 * half) as Vec3, {
    at: at(cellMiddle({ cell: design.cells[index] })), rot, color: BAND, visualOnly: true, unlined: true,
  }));
  return [...cells, ...studs, ...bands];
}

// The pattern rack: a cabinet of three rows of three cubbies against the back wall, on a plinth.
const SIZE: Vec3 = [5.4, 2.8, 4.2];
const BACK_WALL = -SIZE[2] / 2;
const BOARD = 0.025, BACK_BOARD = 0.02;
const CUBBY: Vec3 = [0.38, 0.34, 0.36];
const PLINTH = 0.3;
const RACK_X = -0.85;
const RACK_WIDTH = 3 * CUBBY[0] + 4 * BOARD;
const RACK_HEIGHT = PLINTH + 3 * CUBBY[1] + 4 * BOARD;
const RACK_DEPTH = CUBBY[2] + BACK_BOARD;
const RACK_Z = BACK_WALL + RACK_DEPTH / 2;

/** The middle of a cubby's floor (its top face), row 0 at the top and column 0 at the left. */
const cubbyFloor = ({ row, column }: { row: number; column: number }): Vec3 => [
  RACK_X - RACK_WIDTH / 2 + BOARD + column * (CUBBY[0] + BOARD) + CUBBY[0] / 2,
  PLINTH + BOARD + (2 - row) * (CUBBY[1] + BOARD),
  BACK_WALL + BACK_BOARD + CUBBY[2] / 2,
];
const EMPTY = { row: 2, column: 2 };

// The bench, along the back wall right of the rack, with six places in a row.
const BENCH_TOP = 0.76;
const BENCH_SIZE: Vec3 = [2.3, 0.05, 0.6];
const BENCH_X = 1.25, BENCH_Z = BACK_WALL + 0.04 + BENCH_SIZE[2] / 2;
const PLACE_SPACING = 0.36;
const placeX = ({ place }: { place: number }): number => BENCH_X + (place - 2.5) * PLACE_SPACING;

const castingName = ({ place }: { place: number }): string => `casting ${place + 1}`;

/** Where a casting standing so sits on a board whose top face's middle is `floor`: its box's middle over it. */
const sittingAt = ({ floor, boxes }: { floor: Vec3; boxes: CastingBox[] }): Vec3 =>
  [floor[0], floor[1] + GAP + sizeOf({ boxes })[1] / 2, floor[2]];

/** The square turns (degrees, as a body's rot) at which a casting, as it lies square, looks as the empty cubby's should. */
function cornerTurns({ variant, placed }: { variant: Variant; placed: Placed }): Vec3[] {
  const corner = keyOf({ boxes: standingBoxes({ placed: variant.rack[EMPTY.row][EMPTY.column] }) });
  const lying = standingBoxes({ placed });
  return SQUARE_TURNS.filter((turn) => keyOf({ boxes: lying.map((box) => turnedBox({ box, turn: quatFromEuler(turn) })) }) === corner);
}

/** The square turn (degrees, as a body's rot) that brings the answer, as it lies on the bench, to the empty cubby's. */
function answerTurn({ variant }: { variant: Variant }): Vec3 {
  const turns = cornerTurns({ variant, placed: variant.bench.find((casting) => casting.role === 'the answer')! });
  if (turns.length !== 1) throw new Error(`the answer goes in the empty cubby at ${turns.length} turns`);
  return turns[0];
}

export default defineRoom<Variant>({
  id: 'pattern-rack',
  number: 286,
  title: 'Pattern rack',
  group: 'Patterns and rules',
  abilities: ['induction', 'spatial-cognition'],
  goal: 'Set in the empty cubby the casting that belongs there.',
  notes: 'The castings in the rack are fixed. The castings on the bench go down only on the bench, as they lay there, in the empty cubby or on the floor. Set in the cubby, a casting is squared to it and centred, turned as it is carried to the nearest quarter turn, and stays so until it is taken out again. A carried piece turns about the upright, tilts forward and back about the level line square to where you look, and rolls left and right about where you look.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [0.4, 0.6], look: [0.4, 0.7, -2.0] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    const name = castingName({ place: variant.bench.findIndex((casting) => casting.role === 'the answer') });
    return [{ take: name }, { put: name, at: cubbyFloor(EMPTY), rot: answerTurn({ variant }) }];
  },
  build(r, variant) {
    // Checked as built: the corner as the rules make it is the answer on the bench, at one turn only, and no other
    // casting on the bench is it at any turn; the answer set in as it lay is not it.
    variant.bench.forEach((casting, place) => {
      const lying = standingBoxes({ placed: casting });
      const turns = cornerTurns({ variant, placed: casting });
      const isAnswer = casting.role === 'the answer';
      if (turns.length !== (isAnswer ? 1 : 0)) throw new Error(`${casting.role}: is the corner's casting at ${turns.length} turns`);
      if (isAnswer && turns[0].every((degrees) => degrees === 0)) throw new Error('the answer as it lies is the corner\'s');
      // The answer lies further off square than a seat in the cubby takes it, so that it must be squared to go in.
      const offSquare = Math.abs(((variant.askew[place] % 90) + 135) % 90 - 45);
      if (isAnswer && offSquare <= 22.5) throw new Error('the answer lies too near square');
      // Clear of its neighbours on the bench, turned as it lies, and at every turn inside a cubby with 2 cm to spare
      // every way.
      const [width, , depth] = sizeOf({ boxes: lying });
      const askew = (variant.askew[place] * Math.PI) / 180;
      const across = Math.abs(width * trig.cos(askew)) + Math.abs(depth * trig.sin(askew));
      const deep = Math.abs(width * trig.sin(askew)) + Math.abs(depth * trig.cos(askew));
      if (across > PLACE_SPACING - 0.03 || deep > BENCH_SIZE[2] - 0.08) throw new Error(`${casting.role}: does not fit its place on the bench`);
      for (const turn of SQUARE_TURNS) {
        const size = sizeOf({ boxes: lying.map((box) => turnedBox({ box, turn: quatFromEuler(turn) })) });
        if (size.some((extent, axis) => extent > CUBBY[axis] - 0.04)) throw new Error(`${casting.role}: does not fit the cubby at ${turn.join(' ')}`);
      }
    });

    // The rack: a plinth, a back board, sides and two uprights between the columns, and four boards across, the
    // bottom one and two shelves and a top, the cubbies' floors; and in each floor a shallow seat, a darker square
    // (drawn only), alike in all nine.
    const seatMats = [0, 1, 2].flatMap((row) => [0, 1, 2].map((column) => {
      const floor = cubbyFloor({ row, column });
      return part.box([CUBBY[0] - 0.08, 0.003, CUBBY[2] - 0.08], {
        at: [floor[0] - RACK_X, floor[1], floor[2] - RACK_Z], color: WOOD_DARK, visualOnly: true, unlined: true,
      });
    }));
    const rack = r.body({
      name: 'pattern rack', at: [RACK_X, 0, RACK_Z], fixed: true, color: WOOD,
      parts: [
        part.box([RACK_WIDTH, PLINTH, RACK_DEPTH - 0.04], { at: [0, PLINTH / 2, -0.02], color: WOOD_DARK }),
        part.box([RACK_WIDTH, RACK_HEIGHT - PLINTH, BACK_BOARD], {
          at: [0, (PLINTH + RACK_HEIGHT) / 2, -RACK_DEPTH / 2 + BACK_BOARD / 2], color: WOOD_INSIDE,
        }),
        ...[0, 1, 2, 3].map((index) => part.box([BOARD, RACK_HEIGHT - PLINTH, CUBBY[2]], {
          at: [-RACK_WIDTH / 2 + BOARD / 2 + index * (CUBBY[0] + BOARD), (PLINTH + RACK_HEIGHT) / 2, BACK_BOARD / 2],
        })),
        ...[0, 1, 2, 3].map((index) => part.box([RACK_WIDTH, BOARD, CUBBY[2]], {
          at: [0, PLINTH + BOARD / 2 + index * (CUBBY[1] + BOARD), BACK_BOARD / 2],
        })),
        ...seatMats,
      ],
    });

    // The eight castings in the rack, each fixed in its cubby, centred on its floor.
    variant.rack.forEach((row, rowIndex) => row.forEach((placed, columnIndex) => {
      if (rowIndex === EMPTY.row && columnIndex === EMPTY.column) return;
      r.body({
        name: `pattern, row ${rowIndex + 1}, column ${columnIndex + 1}`, fixed: true,
        at: sittingAt({ floor: cubbyFloor({ row: rowIndex, column: columnIndex }), boxes: standingBoxes({ placed }) }),
        parts: castingParts({ placed }),
      });
    }));

    // The bench: a top on four legs and a rail.
    r.body({
      name: 'bench', at: [BENCH_X, 0, BENCH_Z], fixed: true, color: BENCH_WOOD,
      parts: [
        part.box(BENCH_SIZE, { at: [0, BENCH_TOP - BENCH_SIZE[1] / 2, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.06, BENCH_TOP - BENCH_SIZE[1], 0.06], {
          at: [sideX * (BENCH_SIZE[0] / 2 - 0.07), (BENCH_TOP - BENCH_SIZE[1]) / 2, sideZ * (BENCH_SIZE[2] / 2 - 0.06)],
          color: BENCH_DARK,
        }))),
        ...[-1, 1].map((sideZ) => part.box([BENCH_SIZE[0] - 0.2, 0.07, 0.035], {
          at: [0, 0.22, sideZ * (BENCH_SIZE[2] / 2 - 0.06)], color: BENCH_DARK,
        })),
      ],
    });

    // The six castings on the bench, each welded in its place as it lies, turned off square as the variant has it;
    // built so, a casting's own frame is how it lies square, and a place takes any of them back as it lay.
    const benchFloor = ({ place }: { place: number }): Vec3 => [placeX({ place }), BENCH_TOP, BENCH_Z];
    const askewOf = ({ place }: { place: number }): Vec3 => [0, variant.askew[place], 0];
    const benchSpot = ({ place }: { place: number }): Vec3 =>
      sittingAt({ floor: benchFloor({ place }), boxes: standingBoxes({ placed: variant.bench[place] }) });
    const castings: BodyRef[] = variant.bench.map((casting, place) => r.body({
      name: castingName({ place }), at: benchSpot({ place }), rot: askewOf({ place }),
      mass: 0.6 * casting.design.cells.length, carry: true, seatsOnly: true, friction: 0.6, restitution: 0, angularDamping: 0.6,
      parts: castingParts({ placed: casting }),
    }));
    variant.bench.forEach((_, place) => r.seat({
      name: `bench, place ${place + 1}`, at: benchSpot({ place }), rot: askewOf({ place }),
      accepts: castings, attach: 'weld', holding: castings[place],
    }));
    // Each casting's own place, the seat it started in, takes it back however it is carried, lying as it started (see
    // Sim.fitted); only its own: every place taking every casting any way round would lay one at another place's
    // slant, 15 degrees off square where it lay 30 or 45, so near enough square for the cubby without the turns its
    // own place leaves it needing.

    // The empty cubby: a seat for every casting at every square turn, each setting it so turned centred on the
    // cubby's floor and holding it there, so that the pale copy sits there alike at every turn.
    const lyingBoxes = variant.bench.map((casting) => standingBoxes({ placed: casting }));
    const { seats } = r.turnSeats({
      pieces: castings, body: rack,
      name: ({ piece, turn }) => `in the empty cubby, ${piece.id} at ${turn.join(' ')}`,
      at: ({ piece, quat }) => sittingAt({
        floor: cubbyFloor(EMPTY), boxes: lyingBoxes[castings.indexOf(piece)].map((box) => turnedBox({ box, turn: quat })),
      }),
    });
    const answerPlace = variant.bench.findIndex((casting) => casting.role === 'the answer');
    const answerSeatName = `in the empty cubby, ${castingName({ place: answerPlace })} at ${answerTurn({ variant }).join(' ')}`;
    const answerSeat: SeatRef | undefined = seats.find((seat) => seat.id === answerSeatName);
    if (!answerSeat) throw new Error(`no seat ${answerSeatName}`);
    r.goal(answerSeat.holds(castings[answerPlace]));
  },
});
