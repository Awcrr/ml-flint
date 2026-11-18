//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pierced shades: a tinsmith's workshop. A bench runs along the back wall from the left-hand wall: at its left end a
// bare lamp on a short stand, 1.6 m on a low wooden frame with one slot, 2.88 m on (1.8 times as far) a second, larger
// frame, and on the right-hand wall beyond, 5.57 m from the lamp, a white board 56 cm square in a dark frame, facing the
// lamp, painted all over in the goal's colour but for four bare squares. At the front of the room a rack, a table lined
// with felt, holds five square tin plates lying flat side by side, each pierced with square holes on a grid of 4 by 4,
// each with its own pattern: three small (22.5 cm across), made for the nearer frame, and two large (40.5 cm), made for
// the farther. A plate's pitch is the board's cell shrunk to its frame's distance from the lamp, so a plate set in its
// frame throws its holes on the board as spots of light, each spot one cell of the board's 4 by 4; with a plate in each
// frame, light reaches the board only where a hole in one lines up with a hole in the other as the lamp sees them. A
// plate goes into its slot any of eight ways round: a quarter turn at a time in its own plane, or face down. The goal:
// light falls on the four bare squares and nothing else on the board.
//
// The crux is mental superposition: no plate has the squares' pattern, so the player lays a small plate's pattern over
// a large one's in the mind, turning and turning over each, keeps only the holes both have, and finds the two plates and
// the two turns whose common holes are the four squares. The box: a plate's holes show where its light falls, so find the
// plate with the pattern. The trap: plate 1, six holes, the fewest, at one of its turns has holes over all
// four squares and two more, in every variant, and so looks most like the board; set in and turned about by trial it
// lights the squares and two more, and no large plate at any turn darkens both of the two without darkening a square. It
// is in no answer, and no plate of an answer lights the squares and two more alone. The distractors: those two extra
// spots; the other turns that light all four squares and more (4, 3 and 3 turns of the small plates and 5 of the large
// in each variant, the answer's two among them, so 20, 15 and 15 pairs to weigh, of which one has no extra hole in
// common); and pairs that light three of the four squares and nothing else (1, 1 and 0).
//
// Variants: the four bare squares (the board's painting), and so which two plates and which turns. The plates, the rack,
// the frames, the lamp, the board and the goal are the same in all three, and so are the counts (five plates, two
// frames, four squares); a variant is told apart by looking at the board. The plates, as they lie on the rack, seen from
// above from the front of the room (top row toward the back wall), left to right: plate 1 `...# / ###. / #... / ..#.`,
// plate 2 `#.## / .##. / #... / .##.` and plate 3 `#.## / ..## / ...# / .###`, small; plate 4 `.##. / ...# / #### /
// #..#` and plate 5 `#..# / #### / .#.. / .##.`, large. Each board as seen facing it, then its answer, as a body's rot in
// its slot:
//   v0  `#... / .#.. / .... / .##.`: plate 2 at [0, 0, 0] and plate 4 at [90, 0, 0].
//   v1  `...# / #.#. / ..#. / ....`: plate 2 at [90, 0, 0] and plate 5 at [0, 180, 0].
//   v2  `..#. / #... / #... / ...#`: plate 3 at [0, 180, 180] and plate 5 at [90, 0, 0].
// Each answer is a different pair, and a plate in two answers stands a different way in each; no two boards share more
// than one square. Each answer's turns are two or three quarter turns from how the plate lies (120 or 180 degrees), never
// one. No answer opens another: each board is lit by one setting only, of the
// 424 (each plate alone in its own slot at each of its 8 turns, and each small plate with each large at each of 64),
// which the build checks as it loads (`answerProblem`: one setting, of two plates; a plate alone, not in it, lighting
// the squares and two more, and neither of its own doing so; no answer turn a quarter turn from lying).
//
// How the plates are chosen: random sets of three small and two large plates
// of six to nine holes, none looking the same at two turns, tallying the light of every setting; kept where one plate is
// in no answer and lights each of three shapes and two more, where three four-square shapes, none looking the same at
// two turns, no two alike under turning and no two boards sharing more than one square, are each lit by one setting only,
// of two plates of seven holes or more, the three answers three different pairs, no plate's turn the same in two variants
// and no answer turn a quarter turn from lying. Of the sets found, this one has the most pairs of covering turns to weigh
// in its worst variant.
//
// How it is built:
// - A plate is one body of square-edged hulls (unlined): strips across it between the holes' edges, filled where no hole
//   is, so its shadow is every hole's light and nothing else; tin (`metal: 'tin'`, no circuit here), 3 mm thick, 0.4 kg
//   small and 0.9 kg large. Its pitch is the board's cell (14 cm) times its slot's distance from the lamp over the
//   board's (4.02 cm small, 7.24 cm large), its holes three quarters of the pitch and its border 0.8 of it, so a large
//   plate is a small one 1.8 times the size. It is built standing as at no turn in a slot, holes in rows along y and
//   columns along z; at the rack it lies at LYING ([0, 90, 270]), its slot face to the lamp face down, so that seen from
//   above from the front it reads as PLATES draws it.
// - The seats are `r.turnSeats`'s, every way held (weld), made for each size apart: on the rack's body, a seat at each of
//   its size's places for each plate of that size at each of its eight flat turns; on each frame's body, a seat in its
//   slot for each plate of its size at each of its eight upright turns. A small plate has no seat in the large frame,
//   nor a large in the small. Each takes a plate within 40 degrees, as Light sheet's do (a window of five 15 degree
//   turns): the eight ways are 90 degrees apart, so 40 never mistakes one for another. So the pale copy sits in a slot
//   the same at all eight ways and red at none, and only the light says which is right; a plate carried flat or edge on
//   to the lamp is refused by every slot alike. The plates go down only in a seat (`seatsOnly: 'strict'`), never on the
//   floor or loose (see below); a plate in a slot leaves its place on the rack free to take it back. Each plate
//   has one more seat, at its own place on the rack, that takes it any way round and lays it as it started (`orient:
//   'any'`), made after the place's turned seats, so a plate carried near a flat way still lies that way: a plate taken
//   out of its slot comes out upright, and without this seat it would go back on the rack only once turned flat again.
//   It lies as one of the eight flat ways a plate already lies at, so it gives no new resting pose (see below).
// - The light: the board is just the grid's light (the grid's square as the nearer slot's lamp-side face throws it), so
//   that one spot more or less moves the goal's measures by a share it can see. A plate alone shades the whole board but
//   its holes (its shadow is 78 cm across), so nothing else casts there, and both frames' cheeks and sills fall outside
//   the light to the board whether the other slot is filled or not. Each bare square is painted exactly where light
//   through a hole in both slots falls: the hole as each of the four faces of the two plates throws it, overlapped
//   (`spotOf`), so the answer lights the bare squares and nothing else exactly. The rest of the board is painted in
//   rectangles between the squares' edges (`paintedShape`).
// - The light runs 1.05 m up, the bench top 0.835 m. The bench runs to the left-hand wall and stands against the back
//   wall, and the lamp is on the bench's body (which casts no shadow, being all below the light) on a stand from its top,
//   40 cm from the wall: nobody stands behind the lamp or behind the bench (see below).
// - The frames' cheeks stop a third of the way up the plates, so a plate is set in from the front of the room as readily
//   as from either end.
//
// In each variant:
// - Of the 424 settings only the answer opens it, at cover 1.0000 and spill 0.0000. Of the rest, the best cover with
//   spill under 0.02 is 0.959 in each, and the least spill with cover over 0.98 is 0.041, 0.041 and 0.081: a spot
//   more or fewer than the answer's. So the goal is cover 0.98 and spill 0.02, halfway.
// - Every answer put can be made by hand: from the front of the bench before the slot, aim
//   6 degrees, window 5, two or three quarter turns with Shift.
// - From the start the lamp, the bench and both frames, the board with its four pale
//   squares and the rack with all five plates' holes read; from in front of the rack each pattern reads as PLATES draws
//   it, the felt dark through the holes; solved, the board's paint is in shadow and the four squares lit.
//
// Choices:
// 1) Two slots, two plates of five, one small and one large, each plate's pitch scaled so the grids meet on the board,
//    in place of slots face to face.
// 2) The decoy is one plate in every variant (plate 1, six holes), lighting each board's squares and two more at one
//    turn: the distractor, and the trap, the plate that looks most like the squares.
// 3) The board is only the grid's light, not a larger board, so that one spot wrong is 4% of the painted area and the
//    goal can sit halfway between.
// 4) The plates lie flat on a felt rack, any of their eight flat ways, rather than standing in a rack: their patterns
//    read from above, and standing one up in a slot is part of turning it.
// 5) No body: nothing needs the robot, and a robot in the light would darken the board by itself.
//
// The overlay must be made in the mind, not seen. The red copy of a
// put that cannot go is drawn pressed against the face the crosshair is on, centred where it points, so pressed against
// a set plate's middle, or lying on a plate on the rack, it would lie face to face with it, the same size. So:
// - The two slots stand 1.28 m apart along the light, the farther 1.8 times the nearer's distance from the lamp, and the
//   plates come in two sizes, each scaled to its slot, so the two grids meet on the board. Their holes line up only as
//   seen from the lamp's own point. The eye is always 1.6 m up and the light 1.05 m: from the board end the near
//   plate's grid looks at most 0.56 the size of the far one's (0.20 to 0.36 from where a player can stand there), and
//   from the lamp end, where the sizes nearly agree, the two grids stand four cells or more apart.
// - A copy is never the size of a plate it pairs with, so pressed against a set plate, or lying on a plate on the rack,
//   it is 1.8 times too large or too small.
// - The bench runs to the left-hand wall and stands against the back wall, the lamp on it 40 cm from the wall, so there
//   is no standing behind the lamp or behind the bench.
// Perspective is another way: a red copy is drawn wherever the crosshair lands, at any depth, so a copy pressed against
// a face part way along the line of sight to a resting plate of the other size can be made its apparent size.
// Where a plate can rest, and what stands at the depth where a copy of the other size would match it,
// close that:
// - A plate goes down only in a seat (`seatsOnly: 'strict'`): on the rack, flat, 0.9 m up, or upright in its slot. Never
//   on the floor or loose.
// - For a large plate on the rack the small copy's middle would have to be 1.6 - 0.70/1.8 = 1.21 m up, between the eye
//   and the plate, where nothing stands near the rack; for a small plate there the large copy would lie under the rack's
//   top. For the large plate in its slot the small copy's middle would have to be 1.6 - 0.55/1.8 = 1.29 m up, where
//   nothing stands either (the face would have to be behind the back wall to push a copy there off it); for the small
//   plate in its slot the large copy's middle 1.6 - 0.55 x 1.8 = 0.61 m up, at the back, under the bench top. The light
//   is 1.05 m up and the bench top 0.835 for this last: with the light at 1.15 m and the bench top only 6 cm above that
//   depth, a copy pushed off the back wall, or pressed on the lamp's stand, just over the bench could stand a row off
//   it; as it is, it would stand three rows off, still under the bench top, and no part of a copy's grid lines up.
// - No copy lines up: from any eye a player can reach, the nearest a copy's grid comes to a plate's of the other size
//   is 1.9 cells off (the small copy before the large plate in its slot) and 3.0 (the large copy behind the small
//   one), and none stands a whole number of cells off at the plate's size; no face stands within 26 cm of where a
//   small copy over a large plate on the rack would have to be, and every large copy at the depth of one behind a
//   small plate there (within 3 cells) is hidden by the rack's top. Known:
// - Finding each plate's covering turns in the mind, one pattern turned onto the board (or by setting each alone and
//   reading the board), then putting pairs of them and reading the board: 20, 15 and 15 pairs, 42, 32 and 32 actions on
//   average (47, 67 and 50 percent within 40).
//
// A tilted copy does not help: a flat copy looks its size over its depth across, in the direction in its plane
// square to the line of sight, whatever its tilt, so a small copy must still stand 1/1.8 of the way to a large plate and
// a large one 1.8 times beyond a small one, and parallel to it; with the eye at 1.6 m those places are open air (1.21 m
// up over the rack, 1.29 m over slot 2) or under the rack's or bench's top (0.35 and 0.61 m). The nearest face to the
// 1.29 m point is the 3 mm top edge of a small plate in slot 1 (an upright copy there 1.276 m up, 3 percent off in size),
// seen only from x -2.84, z -1.9 or nearer the wall, where the player cannot stand (-2.72, -1.62 at most), and any aim at
// a plate in slot 1 meets the taken slot, the copy drawn red in it. A copy on frame 1's post lies 2.7 to 6.8 cells off; a
// small copy tilted in 15-degree steps on a large rack plate is at its depth, about 0.55 its size; beside it, 3 cells or
// more off; on the top edge of the large plate in slot 2, at its depth. Everything set (both plates and their light on
// the board) is scaled about the lamp, and no eye comes within 0.55 m of it, so nothing set lines up with anything else
// (from the lamp end the two plates and the light look nearly one size but stand in a diagonal staircase about a plate
// apart; the large pale copy in slot 2 overlaps the light of slot 1 alone by one corner cell). A red copy away from a
// face is drawn only at a seat's point. Known: organised trial (covering turns: small plates 4, 3 and 3, the decoy
// plate 1 among them, large plates 5 in each; besides the decoy only plate 2 covers in v1 and only plate 3 in v2;
// found in the mind and tried in the best order, 29, 22 and 22 actions on average in a model); one plate set alone
// shows its turned pattern on the board, but reading two such readings over each other in memory costs about 24 actions
// and is still the overlay in the mind. No variant's answer or near miss opens another; no hidden property.

import { defineRoom, part } from '../core/builder.ts';
import { quatAngle, quatFromEuler, rotate, type Quat, type Vec3 } from '../core/math.ts';
import { SQUARE_TURNS } from '../core/orient.ts';
import type { PartDef, Point2, SolutionStep } from '../core/types.ts';

const SIZE: Vec3 = [6, 3, 5];

// A plate: a square of tin, its holes on a grid of 4 by 4, built standing as it would in a slot at no turn, its faces
// square to x, its rows along y (the top row at +y) and its columns along z (the first at -z). A plate is made for one
// slot: its pitch is the board's cell shrunk to that slot's distance from the lamp, and its hole and its border keep to
// the pitch, so a plate for the farther slot is the same plate as one for the nearer, larger.
const GRID = 4;
/** A hole's side, and the tin round the outermost holes' cells, each as a share of the plate's pitch. */
const HOLE_SHARE = 0.75, BORDER_SHARE = 0.8;
const PLATE_THICK = 0.003;

// The light runs along +x at LIGHT_Y, LIGHT_Z, over a bench against the back wall: the lamp at its left end, by the
// left-hand wall, then a frame with one slot, then another frame farther on, and the board on the right-hand wall,
// facing the lamp.
const LIGHT_Y = 1.05, LIGHT_Z = -2.17;
const LAMP_X = -2.6;
const BOARD_X = 2.97;
/** From the lamp to the board, along the light. */
const THROW = BOARD_X - LAMP_X;
/** A cell of the board's grid of 4 by 4: where a hole's light falls, a hole's pitch as the lamp throws it there. */
const BOARD_PITCH = 0.14;
/**
 * The two slots, as distances from the lamp along the light, nearer first: the farther 1.8 times as far as the nearer,
 * so that seen from anywhere but the lamp the two plates' grids are of different sizes (see the header).
 */
const SLOTS_ALONG = [1.6, 2.88];
const SLOTS_X = SLOTS_ALONG.map((along) => LAMP_X + along);
const BENCH_TOP = 0.835, BENCH_DEPTH = 0.6;
/** The bench's middle across the room: its back against the back wall. */
const BENCH_Z = -SIZE[2] / 2 + BENCH_DEPTH / 2;

// The rack the plates lie on, at the front of the room, out of the light: a place for each plate along x, the three
// small plates' places at the left and the two large plates' at the right.
const RACK_Z = 0.4, RACK_TOP = 0.9;
const RACK_PLACES_X = [-1.55, -1.21, -0.87, -0.4, 0.13];
const GAP = 0.001; // a plate on the rack lies this far above it
/** How far off one of its eight ways a plate may be carried and still go into a slot or onto the rack, set square. */
const TOLERANCE = 40;

const WOOD = '#9c7a55', WOOD_DARK = '#6e5238', FELT = '#3b4a43', BOARD_FRAME = '#5a4330', SOCKET = '#4d4944';

/**
 * The plates in their places on the rack, left to right: each its holes, seen from above from the front of the room,
 * and the slot it is made for (0 the nearer the lamp, its plates small; 1 the farther, its plates large).
 */
const PLATES: readonly { rows: string[]; slot: number }[] = [
  { rows: ['...#', '###.', '#...', '..#.'], slot: 0 },
  { rows: ['#.##', '.##.', '#...', '.##.'], slot: 0 },
  { rows: ['#.##', '..##', '...#', '.###'], slot: 0 },
  { rows: ['.##.', '...#', '####', '#..#'], slot: 1 },
  { rows: ['#..#', '####', '.#..', '.##.'], slot: 1 },
];

/** A variant: the four bare squares on the board, as seen facing it, top row first. */
interface Squares { rows: string[] }
const VARIANTS: readonly Squares[] = [
  { rows: ['#...', '.#..', '....', '.##.'] },
  { rows: ['...#', '#.#.', '..#.', '....'] },
  { rows: ['..#.', '#...', '#...', '...#'] },
];

type Cell = [number, number];
const cellKey = ({ cell: [row, column] }: { cell: Cell }): number => row * GRID + column;
/** The cells marked `#` in rows drawn top first. */
const cellsOf = ({ rows }: { rows: readonly string[] }): Cell[] =>
  rows.flatMap((row, rowIndex) => [...row].flatMap((mark, column): Cell[] => (mark === '#' ? [[rowIndex, column]] : [])));
/** A set of cells as a 16-bit mask. */
const maskOf = ({ cells }: { cells: Cell[] }): number => cells.reduce((mask, cell) => mask | (1 << cellKey({ cell })), 0);
/** How many cells a mask holds. */
const holeCount = ({ mask }: { mask: number }): number => { let total = 0; for (let rest = mask; rest; rest >>>= 1) total += rest & 1; return total; };

/** A plate's pitch for a slot: the board's cell shrunk to the slot's distance from the lamp. */
const pitchFor = ({ slot }: { slot: number }): number => BOARD_PITCH * SLOTS_ALONG[slot] / THROW;
/** A plate's side for a slot. */
const sideFor = ({ slot }: { slot: number }): number => (GRID + 2 * BORDER_SHARE) * pitchFor({ slot });
/** The top of a slot's sill: a plate stands in the slot just clear of it, its middle on the light. */
const sillTopFor = ({ slot }: { slot: number }): number => LIGHT_Y - sideFor({ slot }) / 2 - 0.002;

/** A hole's middle in the plate's own frame, for a plate of `pitch`. */
const holeMiddle = ({ cell: [row, column], pitch }: { cell: Cell; pitch: number }): Vec3 =>
  [0, ((GRID - 1) / 2 - row) * pitch, (column - (GRID - 1) / 2) * pitch];

/** The square turns that stand a plate upright in a slot, its faces to the lamp and the board: the eight ways round. */
const UPRIGHT: readonly Vec3[] = SQUARE_TURNS.filter((turn) => Math.abs(rotate(quatFromEuler(turn), [1, 0, 0])[0]) > 0.99);
/** The square turns that lay a plate flat: the eight ways it lies on the rack. */
const FLAT: readonly Vec3[] = SQUARE_TURNS.filter((turn) => Math.abs(rotate(quatFromEuler(turn), [1, 0, 0])[1]) > 0.99);
/**
 * How each plate lies on the rack: its slot face toward the lamp face down, its top row toward the back wall and its
 * first column at the left, so that seen from above from the front of the room its holes read as PLATES draws them.
 */
const LYING: Vec3 = FLAT.find((turn) => {
  const quat = quatFromEuler(turn);
  return rotate(quat, [1, 0, 0])[1] < -0.99 && rotate(quat, [0, 1, 0])[2] < -0.99;
})!;

/** The board's cells a plate turned `turn` in its slot lets light onto: its holes, carried to the board's grid. */
const litBy = ({ cells, turn }: { cells: Cell[]; turn: Vec3 }): number => {
  const quat = quatFromEuler(turn);
  return maskOf({
    cells: cells.map((cell) => {
      const [, up, right] = rotate(quat, holeMiddle({ cell, pitch: 1 }));
      return [Math.round((GRID - 1) / 2 - up), Math.round(right + (GRID - 1) / 2)] as Cell;
    }),
  });
};

/** One plate in its slot at one turn. */
interface Placed { plate: number; turn: Vec3 }
/** Every way of setting one plate in its slot, or a small and a large one in both, with the cells they light together. */
const SETTINGS: { placed: Placed[]; lit: number }[] = (() => {
  const singles = PLATES.flatMap(({ rows }, plate) => UPRIGHT.map((turn) => ({ plate, turn, lit: litBy({ cells: cellsOf({ rows }), turn }) })));
  const settings: { placed: Placed[]; lit: number }[] = singles.map(({ plate, turn, lit }) => ({ placed: [{ plate, turn }], lit }));
  for (const near of singles) for (const far of singles) {
    if (PLATES[near.plate].slot !== 0 || PLATES[far.plate].slot !== 1) continue;
    settings.push({ placed: [{ plate: near.plate, turn: near.turn }, { plate: far.plate, turn: far.turn }], lit: near.lit & far.lit });
  }
  return settings;
})();

/** The settings that light exactly the variant's squares. */
const answersOf = ({ rows }: Squares): Placed[][] => {
  const wanted = maskOf({ cells: cellsOf({ rows }) });
  return SETTINGS.filter((setting) => setting.lit === wanted).map((setting) => setting.placed);
};

/**
 * Why a variant would not do, or null: its squares must be lit by one setting only, of two plates; some plate not in
 * it, alone at some turn, must light the squares and two more (the trap), and neither of its own plates may (so the
 * plate that looks most like the squares is never one of them); and neither plate's turn may be a quarter turn or none
 * from how it lies on the rack.
 */
const answerProblem = (squares: Squares): string | null => {
  const answers = answersOf(squares), wanted = maskOf({ cells: cellsOf(squares) });
  const name = squares.rows.join('/');
  if (answers.length !== 1) return `${answers.length} settings light ${name}`;
  if (answers[0].length !== 2) return `one plate alone lights ${name}`;
  const lightsAndTwoMore = ({ lit }: { lit: number }) => (lit & wanted) === wanted && holeCount({ mask: lit }) === holeCount({ mask: wanted }) + 2;
  const alone = SETTINGS.filter((setting) => setting.placed.length === 1 && lightsAndTwoMore({ lit: setting.lit }));
  const inAnswer = ({ plate }: { plate: number }) => answers[0].some((placed) => placed.plate === plate);
  if (!alone.some((setting) => !inAnswer(setting.placed[0]))) return `no plate alone lights ${name} and two more`;
  if (alone.some((setting) => inAnswer(setting.placed[0]))) return `a plate lighting ${name} lights it and two more alone`;
  const lying = quatFromEuler(LYING);
  if (answers[0].some(({ turn }) => quatAngle(quatFromEuler(turn), lying) < Math.PI / 2 + 1e-6)) return `a plate lighting ${name} is a quarter turn from how it lies`;
  return null;
};

type PartOptions = NonNullable<Parameters<typeof part.hull>[1]>;
/** A block with square edges, `size` across, its middle at `at`: a hull of its corners (a box is drawn rounded). */
const squareBlock = ({ size, ...options }: { size: Vec3 } & PartOptions): PartDef =>
  part.hull([-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * size[0] / 2, y * size[1] / 2, z * size[2] / 2] as Vec3))), options);

type Span = [number, number];
/** What of `spans` the spans `cut` leave. */
const without = ({ spans, cut }: { spans: Span[]; cut: Span[] }): Span[] => cut.reduce((left, [cutFrom, cutTo]) =>
  left.flatMap(([from, to]): Span[] => ([[from, Math.min(to, cutFrom)], [Math.max(from, cutTo), to]] as Span[]).filter(([low, high]) => high - low > 1e-9)), spans);

/**
 * A plate's tin, for its slot: blocks filling the square but for its holes, in strips along z between every edge of a
 * hole across z, each filled along y where no hole is, neighbouring strips filled alike joined into one block.
 */
const plateParts = ({ cells, slot }: { cells: Cell[]; slot: number }): PartDef[] => {
  const pitch = pitchFor({ slot }), half = sideFor({ slot }) / 2, holeHalf = HOLE_SHARE * pitch / 2;
  const holes = cells.map((cell) => holeMiddle({ cell, pitch }));
  const edges = [...new Set([-half, half, ...holes.flatMap(([, , z]) => [z - holeHalf, z + holeHalf])].map((edge) => Math.round(edge * 1e6) / 1e6))].sort((lower, higher) => lower - higher);
  const strips: { from: number; to: number; spans: Span[] }[] = [];
  for (let index = 0; index + 1 < edges.length; index++) {
    const from = edges[index], to = edges[index + 1], middle = (from + to) / 2;
    const cut = holes.filter(([, , z]) => Math.abs(middle - z) < holeHalf).map(([, y]) => [y - holeHalf, y + holeHalf] as Span).sort((lower, higher) => lower[0] - higher[0]);
    const spans = without({ spans: [[-half, half]], cut });
    const last = strips[strips.length - 1];
    if (last && JSON.stringify(last.spans) === JSON.stringify(spans)) last.to = to;
    else strips.push({ from, to, spans });
  }
  return strips.flatMap(({ from, to, spans }) => spans.map(([low, high]) => squareBlock({
    size: [PLATE_THICK, high - low, to - from], at: [0, (low + high) / 2, (from + to) / 2], unlined: true,
  })));
};

/** How much the light through a plane `along` metres down the light from the lamp is enlarged on the board. */
const enlarged = ({ along }: { along: number }): number => THROW / along;
/** The faces of the two slots' plates: each its distance from the lamp along the light, and its plate's pitch. */
const FACES = SLOTS_ALONG.flatMap((slotAlong, slot) => [-1, 1].map((side) => ({ along: slotAlong + side * PLATE_THICK / 2, pitch: pitchFor({ slot }) })));
/** The board: the grid's square as the face that throws it largest throws it (the nearer slot's lamp side), every hole's light within it. */
const BOARD_SIDE = GRID * Math.max(...FACES.map(({ along, pitch }) => pitch * enlarged({ along })));

/**
 * Where light through a hole in both slots falls on the board, [right, up] from its middle: the hole as each of the
 * four faces throws it, overlapped.
 */
const spotOf = ({ cell }: { cell: Cell }): Point2[] => {
  const [, up, right] = holeMiddle({ cell, pitch: 1 });
  const span = ({ middle }: { middle: number }): Span => {
    const thrown = FACES.map(({ along, pitch }) => [(middle - HOLE_SHARE / 2) * pitch * enlarged({ along }), (middle + HOLE_SHARE / 2) * pitch * enlarged({ along })]);
    return [Math.max(...thrown.map(([low]) => low)), Math.min(...thrown.map(([, high]) => high))];
  };
  const [rightFrom, rightTo] = span({ middle: right }), [upFrom, upTo] = span({ middle: up });
  return [[rightFrom, upFrom], [rightTo, upFrom], [rightTo, upTo], [rightFrom, upTo]];
};

/**
 * The board painted all over but for the squares: rectangles between every edge of a square across and up, those
 * outside the squares joined along each row of them.
 */
const paintedShape = ({ squares }: { squares: Point2[][] }): Point2[][] => {
  const half = BOARD_SIDE / 2;
  const sorted = ({ values }: { values: number[] }) => [...new Set(values.map((value) => Math.round(value * 1e9) / 1e9))].sort((lower, higher) => lower - higher);
  const across = sorted({ values: [-half, half, ...squares.flatMap((square) => square.map(([right]) => right))] });
  const ups = sorted({ values: [-half, half, ...squares.flatMap((square) => square.map(([, up]) => up))] });
  const inSquare = ({ right, up }: { right: number; up: number }) => squares.some((square) =>
    right > square[0][0] && right < square[1][0] && up > square[0][1] && up < square[2][1]);
  const pieces: Point2[][] = [];
  for (let row = 0; row + 1 < ups.length; row++) {
    const low = ups[row], high = ups[row + 1];
    let from: number | null = null;
    for (let column = 0; column + 1 <= across.length; column++) {
      const left = across[column], right = across[column + 1];
      const painted = right !== undefined && !inSquare({ right: (left + right) / 2, up: (low + high) / 2 });
      if (painted && from === null) from = left;
      if (!painted && from !== null) {
        pieces.push([[from, low], [left, low], [left, high], [from, high]]);
        from = null;
      }
    }
  }
  return pieces;
};

export default defineRoom<Squares>({
  id: 'pierced-shades',
  number: 282,
  title: 'Pierced shades',
  group: 'Light and mirrors',
  abilities: ['spatial-cognition'],
  goal: 'Light the four bare squares on the board, and nothing else on it.',
  notes: 'A plate goes down only in the slot its size fits (a small plate in the frame nearer the lamp, a large one in the frame farther on) or on the rack, and a slot or the rack takes it any way round it fits. A plate in your hands casts no shadow; set in a slot, it does, and light reaches the board only through holes that line up, as the lamp sees them, in every plate in the frames. A carried piece turns about the upright, tilts forward and back about the level line square to where you look, and rolls left and right about where you look.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [-1.2, 2.1], look: [0.4, 0.95, -1.6] },
  variants: VARIANTS,
  solution: (squares): SolutionStep[] => answersOf(squares)[0].flatMap(({ plate, turn }): SolutionStep[] => {
    const slot = PLATES[plate].slot;
    return [
      { take: `plate ${plate + 1}` },
      { put: `plate ${plate + 1}`, at: [SLOTS_X[slot], sillTopFor({ slot }), LIGHT_Z], rot: turn },
    ];
  }),
  build(r, squares) {
    const problem = answerProblem(squares);
    if (problem) throw new Error(`pierced-shades: ${problem}`);

    // The bench, against the back wall, from the left-hand wall to past the farther frame, and on it at its left end the
    // lamp's short stand: so nothing stands behind the lamp, or behind the bench, for a player to look at past the plates.
    const benchFrom = -SIZE[0] / 2, benchTo = SLOTS_X[1] + 0.45, benchLength = benchTo - benchFrom, benchMiddleX = (benchFrom + benchTo) / 2;
    const standTop = LIGHT_Y - 0.085;
    const bench = r.body({
      name: 'bench', at: [benchMiddleX, 0, BENCH_Z], fixed: true, color: WOOD,
      parts: [
        part.box([benchLength, 0.05, BENCH_DEPTH], { at: [0, BENCH_TOP - 0.025, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.06, BENCH_TOP - 0.05, 0.06], {
          at: [sideX * (benchLength / 2 - 0.06), (BENCH_TOP - 0.05) / 2, sideZ * (BENCH_DEPTH / 2 - 0.05)], color: WOOD_DARK,
        }))),
        part.box([0.14, 0.02, 0.14], { at: [LAMP_X - benchMiddleX, BENCH_TOP + 0.01, LIGHT_Z - BENCH_Z], color: SOCKET }),
        part.box([0.035, standTop - BENCH_TOP, 0.035], { at: [LAMP_X - benchMiddleX, (BENCH_TOP + standTop) / 2, LIGHT_Z - BENCH_Z], color: SOCKET }),
        part.box([0.05, 0.05, 0.05], { at: [LAMP_X - benchMiddleX, LIGHT_Y - 0.06, LIGHT_Z - BENCH_Z], color: SOCKET }),
      ],
    });
    // A bare bulb on the stand: on the bench's body, which casts no shadow of its own (it is all below the light).
    const lamp = r.lamp({ name: 'lamp', at: [LAMP_X, LIGHT_Y, LIGHT_Z], body: bench });

    // A frame on the bench for each slot: a sill with a groove, and a low cheek at either end grooved to take a plate's
    // edges. The cheeks stop a third of the way up, so that a plate is set in from the front of the room as readily as
    // from either end. Each frame is sized to its plates, so a small plate will not stand in the large frame's slot.
    const frames = SLOTS_X.map((slotX, slot) => {
      const side = sideFor({ slot }), sillTop = sillTopFor({ slot });
      const postInside = side / 2 - 0.012, postSide = 0.04, postTop = sillTop + side / 3, frameDepth = 0.05;
      return r.body({
        name: `frame ${slot + 1}`, at: [slotX, BENCH_TOP, LIGHT_Z], fixed: true, color: WOOD_DARK,
        parts: [
          part.box([frameDepth, sillTop - BENCH_TOP, side + 2 * postSide], { at: [0, (sillTop - BENCH_TOP) / 2, 0] }),
          ...[-1, 1].map((sideZ) => part.box([frameDepth, postTop - sillTop, postSide], {
            at: [0, sillTop - BENCH_TOP + (postTop - sillTop) / 2, sideZ * (postInside + postSide / 2)],
          })),
          part.box([0.006, 0.002, side], { at: [0, sillTop - BENCH_TOP + 0.001, 0], color: '#2a2018', visualOnly: true, unlined: true }),
        ],
      });
    });

    // The board on the right-hand wall, facing the lamp, in a dark frame behind its face.
    const board = r.screen({
      name: 'board', lamp, at: [BOARD_X, LIGHT_Y, LIGHT_Z], facing: [-1, 0, 0], size: [BOARD_SIDE, BOARD_SIDE],
      shape: paintedShape({ squares: cellsOf(squares).map((cell) => spotOf({ cell })) }),
    });
    r.body({
      name: 'board frame', at: [BOARD_X + 0.02, LIGHT_Y, LIGHT_Z], fixed: true, color: BOARD_FRAME,
      parts: [part.box([0.02, BOARD_SIDE + 0.06, BOARD_SIDE + 0.06], { at: [0, 0, 0] })],
    });

    // The rack: a table at the front of the room, a felt-lined place on it for each plate, sized to it.
    const placeSides = PLATES.map(({ slot }) => sideFor({ slot }));
    const rackFrom = RACK_PLACES_X[0] - placeSides[0] / 2 - 0.08, rackTo = RACK_PLACES_X[RACK_PLACES_X.length - 1] + placeSides[placeSides.length - 1] / 2 + 0.08;
    const rackMiddleX = (rackFrom + rackTo) / 2, rackLength = rackTo - rackFrom, rackDepth = Math.max(...placeSides) + 0.12;
    const rack = r.body({
      name: 'rack', at: [rackMiddleX, 0, RACK_Z], fixed: true, color: WOOD,
      parts: [
        part.box([rackLength, 0.04, rackDepth], { at: [0, RACK_TOP - 0.02, 0] }),
        ...RACK_PLACES_X.map((placeX, index) => part.box([placeSides[index] + 0.02, 0.002, placeSides[index] + 0.02], {
          at: [placeX - rackMiddleX, RACK_TOP - 0.0009, 0], color: FELT, visualOnly: true, unlined: true,
        })),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, RACK_TOP - 0.04, 0.05], {
          at: [sideX * (rackLength / 2 - 0.05), (RACK_TOP - 0.04) / 2, sideZ * (rackDepth / 2 - 0.05)], color: WOOD_DARK,
        }))),
      ],
    });

    const lyingAt = ({ placeX }: { placeX: number }): Vec3 => [placeX, RACK_TOP + GAP + PLATE_THICK / 2, RACK_Z];
    const plates = PLATES.map(({ rows, slot }, index) => r.body({
      name: `plate ${index + 1}`, at: lyingAt({ placeX: RACK_PLACES_X[index] }), rot: LYING, mass: slot === 0 ? 0.4 : 0.9, metal: 'tin', carry: true,
      seatsOnly: 'strict', friction: 0.6, restitution: 0, parts: plateParts({ cells: cellsOf({ rows }), slot }),
    }));

    // For each size of plate: on the rack, a seat at each of its size's places for each such plate lying any of its eight
    // ways, held; in its frame, a seat for each such plate standing any of its eight ways, held. Every way goes in alike,
    // and only the light on the board says which is right.
    const lyingQuat: Quat = quatFromEuler(LYING);
    SLOTS_X.forEach((slotX, slot) => {
      const platesOfSize = plates.filter((_, index) => PLATES[index].slot === slot);
      const rackPlaces = RACK_PLACES_X.map((placeX, index) => ({ placeX, index })).filter(({ index }) => PLATES[index].slot === slot);
      r.turnSeats({
        pieces: platesOfSize, body: rack, turns: FLAT, places: rackPlaces,
        name: ({ piece, place, index }) => `rack ${place.index + 1}, ${piece.id} ${index + 1}`, tolerance: TOLERANCE,
        at: ({ place }) => lyingAt({ placeX: place.placeX }),
        holding: ({ piece, place, quat }) => piece.id === `plate ${place.index + 1}` && quatAngle(quat, lyingQuat) < 1e-6,
      });
      r.turnSeats({
        pieces: platesOfSize, body: frames[slot], turns: UPRIGHT,
        name: ({ piece, index }) => `slot ${slot + 1}, ${piece.id} ${index + 1}`, tolerance: TOLERANCE,
        at: () => [slotX, LIGHT_Y, LIGHT_Z],
      });
    });
    // A plate carried off all eight flat ways (stood up, as it comes out of its slot) still goes back to its own place on
    // the rack, lying as it started: a seat there that takes it any way round, made after the place's turned seats, so
    // that a plate carried near one of its flat ways lies that way, as before.
    plates.forEach((plate, index) => r.seat({
      name: `rack ${index + 1}, ${plate.id} any way`, body: rack, at: lyingAt({ placeX: RACK_PLACES_X[index] }), rot: LYING,
      accepts: [plate], attach: 'weld', orient: 'any',
    }));

    r.goal(board.fills({ cover: 0.98, spill: 0.02 }));
  },
});
