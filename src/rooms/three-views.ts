//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Three views: a workshop, 7 by 6 m and 4 m high. In its back left corner stands a brass frame, posts and rails round a
// block of 27 places, three by three by three, 10.2 cm apart, over three glass grates, a square hole under each place;
// the lowest places' bottoms are 0.5 m up. Three white boards stand round it: on the back wall behind it (0.5 m from
// the places), on the left wall beside it (0.9 m) and on the floor under it. Three bare lamps light them, each from the
// far side of the frame on the line through the places' middle square to its board: one on a post in front (3.0 m from
// the middle), one on a post to the right (3.1 m), one hung from the ceiling above (3.2 m). On each board a shape is
// painted in the goal's colour, cells of a 3 by 3. Ten green cubes, 10 cm, stand on a bench in two rows of five places.
// A cube set in a place of the frame casts its shadow on all three boards; each shape reads pale where it is lit and
// dark where a shadow covers it, and a shadow outside a shape is plain shadow on the board. The goal: set cubes in the
// frame so that each shadow fills its painted shape, and nothing else.
//
// The crux is mental synthesis of a solid from its orthographic projections. A cube in a place darkens one cell of each
// board at once: the back board's cell across and up, the left board's cell out and up, the floor's cell across and
// out. So a cube may stand only where all three shapes have their cell, and the cubes together must darken every cell
// of all three: where two shapes share a row, a column or a line out, one cube serves both. In every variant the least
// answer is six cubes for 15 or 16 painted cells, and each of the six is the only cube on some cell of two of the
// shapes.
//
// The trap is building one shadow at a time. Built on its own as a flat wall, one cube a cell all the same distance
// from its board, each of the nine shapes casts outside another shape, at each of the three distances (checked as the
// file loads); so does any wall laid against another, and the cubes it took have to come out again. Nor does stacking
// from the bottom answer: every answer has a cube over an empty place, which the frame holds there as it holds any.
//
// What the goal takes is the shadows, not a structure: on each board the shadow covering at least 0.9 of the shape and
// spilling outside it no more than 0.11 of the shape's area (screen.fills), held a second. Any set of cubes whose three
// shadows are the three shapes meets it. The places a cube may stand number 7, 8 and 8 (v0, v1, v2), and the sets of
// them that cast every cell 2, 4 and 4: each variant's least answer of six, alone or with one or both of the other
// places added (v0: the six, and the six and the middle place; v1 and v2: the six, the six and either other place, and
// all eight). None needs more than eight cubes, so every answer leaves a cube or more on the bench. In every answer at
// least two cubes are each the only one on a cell of two shapes (all six in the least answers).
//
// Variants, each shape as seen facing its board, top row first (the left board's right runs toward the back wall, the
// floor board's top row lies toward it), # a painted cell; then the least answer, places as across (from the left), up
// (from the bottom) and out (from the back), each 0 to 2:
//   v0  back #../###/.#.  left .#./.##/##.  floor .##/##./.#.   three F pentominoes, 5 cells each.
//       Least: 1,1,0 2,1,0 1,0,1 0,1,1 0,2,1 1,0,2; the middle place 1,1,1 may be added.
//   v1  back ##./#../###  left .##/.#./##.  floor #../##./.##   a hexomino like a C, a Z and a W.
//       Least: 0,2,0 0,0,1 0,1,1 1,2,1 1,0,2 2,0,2; 1,0,1 and 0,2,1 may be added.
//   v2  back ##./.##/..#  left ###/#.#/..#  floor .##/.#./##.   a W, a hexomino like a hook, and a Z.
//       Least: 2,0,0 2,1,0 1,2,0 1,2,1 1,1,2 0,2,2; 1,1,0 and 1,2,2 may be added.
// The goal, the frame, the lamps, the boards, the bench and the ten cubes are the same in all three; every board shows
// another shape in each, so a glance at any board tells them apart. The least answers share at most two places, and any
// answer of one variant is at least six cubes set or taken from any of another's.
//
// How it is built:
// - The search (not in the file). A shape is one of the 111 sets of cells of the 3 by 3, joined edge to edge,
//   that use every row and column, so its board's square is its 3 by 3. Of the 111 cubed triples, those whose allowed
//   places cast exactly the three shapes, with every flat wall spilling and 9 allowed places at most (so no answer
//   takes all ten cubes), need six cubes at least, and 568 of them exactly six: 37 kinds under the frame's 16 turns and
//   mirrorings, their shapes all F, W and Z pentominoes and seven hexominoes. The variants are three kinds with no
//   shape in common on any board, in turns that keep every board's shape different. As the file loads it lists each
//   variant's answers (every set of its allowed places that casts every cell) and checks the claims above: a least
//   answer of six and only one, none of ten, two cubes or more serving two shapes in each, a cube over an empty place
//   in each, every flat wall spilling, and answers of two variants six cubes apart or more; the room is not built if
//   one fails.
// - The light. Each lamp stands on the line through the places' middle square to its board, so each board's 3 by 3 is
//   square on it. A lamp near the frame enlarges the near layer's shadows more than the far layer's: here a near
//   cube's shadow reaches about a tenth of a cell past a far one's at the block's outer edge.
//   Each shape's cell is the square of a middle-layer place cast from its lamp, cells side by side sharing an edge.
//   On the engine's polygons, over every answer of every variant the shadow covers at least 0.960 of each
//   shape and spills at most 0.072 (v2's floor); over every set of cubes whatsoever, judged board by board, a shape
//   with a cell left dark is covered 0.841 at most, and a cell lit outside a shape spills 0.155 at least. Hence 0.9 and
//   0.11, about halfway, rather than fills()'s 0.95 and 0.05, which would refuse answers that spill up to 0.072. No
//   near miss of an answer (an answer less a cube, plus a cube, or with a cube moved one place) meets the goal: the
//   best cover of those spilling under 0.11 is 0.831, and the least spill of those covering 0.9 is 0.21.
// - The boards are cut to the shadows of all 27 places (42, 46 and 41 cm square, the shadows and 1.5 cm all round), and
//   the frame's posts and rails stand 9 cm outside the places, so the frame's own shadow, and the lamps', falls beside
//   the boards: with the frame empty all three are bare. The grates are glass and only drawn, and glass casts no shadow
//   here. The robot is only drawn (no body), so it casts none either: standing in a lamp's light changes nothing.
// - The places are 27 seats on the frame taking any cube, any way round (orient 'any': a cube looks the same every
//   way), and welding it there, over an empty place too. The cubes go only into places, the frame's or the bench's, or
//   onto the room's own floor (seatsOnly), where nothing casts on a board: no cube can be laid on a rail, a board or
//   another cube. The bench, lamps and posts are all clear of the three lamps' light to the boards.
// - The grates are bars, not panes. A drawn part stops the crosshair as a solid one does, and a pane over each layer
//   would stop every aim from above at the layer under it: the bottom middle places could be aimed at within 0.25
//   degrees at best. Bars 4 mm across, etched along their middles so they show, let an aim pass between them. And the
//   frame stands 0.9 m from the left wall so that a player can stand beside it there: from the front and the right
//   only, v1's left bottom middle place (0,0,1) could be aimed at within 1 degree at best.
//
// Measured. Every put of each solution can be made by a player: from the best place to stand within 4 m each has an
// aim window of 1.5 degrees or more, most 2: the places are a dense block, and a put goes into the free place whose
// middle is nearest the line of sight, the pale copy showing which before the click. The budget's own measure, from
// the four places nearest, gives 1 degree for six puts and 0 for v1's last (2,0,2), from beside the frame looking
// steeply down past its rail; a person steps back. A seat-only cube set on the floor can be taken back. A step costs
// 0.1 ms at rest, as without the light (a welded cube is still), and 0.9 to 1.0 ms the step after a cube is set or
// taken.
//
// Why it is built so:
// 1) The frame casts no shadow on the boards: its brass stands outside the light that reaches them, and its grates are
//    glass. Only the cubes' shadows land on the boards, since a frame's own shadow, its rails across every board, would
//    spill outside every shape.
// 2) The screens are boards on the back wall, the left wall and the floor, cut to the places' shadows, rather than
//    whole walls: off the boards nothing is drawn, and a board no larger than the places' shadows keeps the frame's off
//    it.
// 3) The boards stand apart from the frame (0.5 and 0.9 m, and the floor 0.5 m below the places) so that a player can
//    see each shadow past the frame from where they stand; and the lamps stand 3.0 to 3.2 m off, which the measured
//    margins allow, rather than across the room, so that from the start all three lamps, the frame and the boards are
//    in view.
// 4) The goal's thresholds are 0.9 and 0.11 (see The light). The shapes need not be matched by any one structure: the
//    goal takes any set of cubes whose shadows are the shapes, which the counts above list in full.
// 5) The least answer is six cubes in every variant, not fewer: with each shape using all three rows and columns, every
//    triple whose flat walls all spill needs six at least.
// 6) A place holds a cube over an empty place (a weld), and each grate shows a layer's places; the cubes are seat-only,
//    so none can be laid loose in the light.
// 7) The distractors are the cubes an answer leaves on the bench (four for the least, two at the fewest), and the places
//    that light a cell of one shape and spill outside another (18, 17 and 17 of the 27; two more in each light no cell
//    at all).
// 8) No body, and first person only: the robot casts nothing, and every board and the frame are seen from where a
//    player stands (from the start; best from 1 to 1.5 m in front and to the right of the frame, where all three show
//    at once; the left board also from beside the frame).
//
// Each variant's answers come no nearer than 0.3 of passing on the others. A cube turned 15 degrees in the hand goes
// into its place square. Cubes set loose round the frame cast nothing on any board; puts on the floor board, a grate, a
// rail or the bench are refused. Nothing here depends on the core's sliver fault: no shadow's corner comes within 36
// micrometres of another's edge. Known, and left:
// - The hints: the places are 10.2 cm apart (14.4 diagonally), and a piece in a seat is in place only in the same seat
//   (or one setting it within 2 cm), so the hints move a cube set a place off, and with cube 1 a place off along the
//   rows they open each variant in 11 or 12 hints; and the cubes, alike, stand for one another, so cube 2 put where the
//   solution puts cube 1 is cube 1 there, and the hints open each variant from it in 10.

import { defineRoom, part, type BodyRef, type Builder } from '../core/builder.ts';
import { add, dot, scale, sub, type Vec3 } from '../core/math.ts';
import type { PartDef, Point2, SolutionStep } from '../core/types.ts';

const SIZE: Vec3 = [7, 4, 6];
const CUBE = 0.1; // each cube 10 cm across
const PITCH = 0.102; // the frame's places 10.2 cm apart: 2 mm between cubes side by side
const HALF = (3 * PITCH) / 2; // half the frame's 3 by 3 by 3 places, across
const BOARD = 0.012; // a screen of its own is a board this thick behind its face
const LEFT_GAP = 0.9, BACK_GAP = 0.5; // from the left and back walls' boards to the places' outer faces
const LIFT = 0.5; // the bottom of the lowest places above the floor
/** The middle of the frame's 27 places: in the back left corner, the lowest places' bottoms 0.5 m up. */
const MIDDLE: Vec3 = [-SIZE[0] / 2 + BOARD + LEFT_GAP + HALF, LIFT + HALF, -SIZE[2] / 2 + BOARD + BACK_GAP + HALF];
/** The three lamps, each on the line through the frame's middle square to its screen. */
const FRONT_LAMP: Vec3 = [MIDDLE[0], MIDDLE[1], 0.65];
const SIDE_LAMP: Vec3 = [0.65, MIDDLE[1], MIDDLE[2]];
const TOP_LAMP: Vec3 = [MIDDLE[0], 3.85, MIDDLE[2]];
/** The frame's posts and rails stand this far from the places' middle, outside the light that reaches the boards. */
const POST = HALF + 0.09;
const ROD = 0.016;
const BAR = 0.004; // the glass grates' bars, across
const BENCH_TOP = 0.75;
const BENCH: Vec3 = [0.5, BENCH_TOP, -1.0]; // the middle of the bench's top
const CUBES = 10;
/** What the goal takes for a shadow filling its shape: see the header for how far answers and near misses lie from these. */
const COVER = 0.9, SPILL = 0.11;
const BRASS = '#b8913a', WOOD = '#9c7a55', WOOD_DARK = '#7a5c3c', ETCH = '#f4f1e8';

/** A screen: its face's middle, the way it faces, its right and up as seen facing it, and the lamp that lights it. */
interface Screen { at: Vec3; normal: Vec3; right: Vec3; up: Vec3; lamp: Vec3 }
const SCREENS = {
  back: { at: [MIDDLE[0], MIDDLE[1], -SIZE[2] / 2 + BOARD], normal: [0, 0, 1], right: [1, 0, 0], up: [0, 1, 0], lamp: FRONT_LAMP },
  left: { at: [-SIZE[0] / 2 + BOARD, MIDDLE[1], MIDDLE[2]], normal: [1, 0, 0], right: [0, 0, -1], up: [0, 1, 0], lamp: SIDE_LAMP },
  floor: { at: [MIDDLE[0], BOARD, MIDDLE[2]], normal: [0, 1, 0], right: [1, 0, 0], up: [0, 0, -1], lamp: TOP_LAMP },
} satisfies Record<string, Screen>;
type ScreenName = keyof typeof SCREENS;
const SCREEN_NAMES: ScreenName[] = ['back', 'left', 'floor'];

/**
 * A variant's three shapes, each as seen facing its screen, top row first, # a cell painted: the back wall's (lit from
 * the front), the left wall's (lit from the right: its right is toward the back wall) and the floor's (lit from above,
 * seen from the front: its top row is toward the back wall).
 */
interface Views { back: string[]; left: string[]; floor: string[] }

const VARIANTS: Views[] = [
  { back: ['#..', '###', '.#.'], left: ['.#.', '.##', '##.'], floor: ['.##', '##.', '.#.'] },
  { back: ['##.', '#..', '###'], left: ['.##', '.#.', '##.'], floor: ['#..', '##.', '.##'] },
  { back: ['##.', '.##', '..#'], left: ['###', '#.#', '..#'], floor: ['.##', '.#.', '##.'] },
];

/** A place in the frame: across from the left (0 to 2), up from the bottom, and out from the back. */
type Place = [number, number, number];
const PLACES: Place[] = [];
for (let out = 0; out < 3; out++) for (let up = 0; up < 3; up++) for (let across = 0; across < 3; across++) PLACES.push([across, up, out]);
const placeKey = ({ place }: { place: Place }) => place.join(',');

/** The cell of each screen's picture a cube in `place` casts on: [column, row], the row from the top. */
function castOn({ place }: { place: Place }): Record<ScreenName, [number, number]> {
  const [across, up, out] = place;
  return { back: [across, 2 - up], left: [2 - out, 2 - up], floor: [across, out] };
}
const painted = ({ picture, cell }: { picture: string[]; cell: [number, number] }) => picture[cell[1]][cell[0]] === '#';
const cellKey = ({ name, cell }: { name: ScreenName; cell: [number, number] }) => `${name} ${cell.join(',')}`;

/** The places whose cube casts inside all three shapes: every answer is made of these, and only these. */
const allowedOf = ({ views }: { views: Views }): Place[] =>
  PLACES.filter((place) => SCREEN_NAMES.every((name) => painted({ picture: views[name], cell: castOn({ place })[name] })));

/** Every painted cell, on all three screens. */
function paintedCells({ views }: { views: Views }): string[] {
  return SCREEN_NAMES.flatMap((name) => views[name].flatMap((line, row) =>
    [...line].flatMap((mark, column) => (mark === '#' ? [cellKey({ name, cell: [column, row] })] : []))));
}

/** Every set of cubes whose three shadows are exactly the three shapes: each a set of allowed places covering every cell. */
function answersOf({ views }: { views: Views }): Place[][] {
  const allowed = allowedOf({ views }), cells = paintedCells({ views });
  const answers: Place[][] = [];
  for (let chosen = 1; chosen < 1 << allowed.length; chosen++) {
    const places = allowed.filter((_, index) => chosen & (1 << index));
    const cast = new Set(places.flatMap((place) => SCREEN_NAMES.map((name) => cellKey({ name, cell: castOn({ place })[name] }))));
    if (cells.every((cell) => cast.has(cell))) answers.push(places);
  }
  return answers;
}

/**
 * In an answer, the cubes that are the only one casting on some cell of two of the shapes: each serves two shadows,
 * and no other cube in the answer stands in for it in either.
 */
function servingTwo({ answer }: { answer: Place[] }): Place[] {
  return answer.filter((place) => SCREEN_NAMES.filter((name) => {
    const mine = castOn({ place })[name].join(',');
    return answer.filter((other) => castOn({ place: other })[name].join(',') === mine).length === 1;
  }).length >= 2);
}

/**
 * Each shape built on its own as a flat wall of cubes, one a cell, all the same distance from its screen: the place of
 * each cube of the wall built `depth` out from the screen.
 */
function flatWall({ views, name, depth }: { views: Views; name: ScreenName; depth: number }): Place[] {
  return PLACES.filter((place) => {
    const [across, up, out] = place;
    const fromScreen = name === 'back' ? out : name === 'left' ? across : up;
    return fromScreen === depth && painted({ picture: views[name], cell: castOn({ place })[name] });
  });
}

// The search's claims, checked as the file loads: each variant has answers, the least of 6 cubes and only one of them,
// none of all ten cubes on the bench; in every answer at least two cubes each serve two shadows; every answer has a cube
// over an empty place, so none is built up from the bottom; every shape built on its own as a flat wall, at any distance
// from its screen, casts outside another shape; and any answer of one variant is six cubes or more from any of another's.
for (const [index, views] of VARIANTS.entries()) {
  const allowed = new Set(allowedOf({ views }).map((place) => placeKey({ place })));
  const answers = answersOf({ views });
  const fail = (what: string) => { throw new Error(`three-views v${index}: ${what}`); };
  if (!answers.length) fail('no set of cubes casts the three shapes');
  const least = Math.min(...answers.map((answer) => answer.length));
  if (least !== 6 || answers.filter((answer) => answer.length === least).length !== 1) fail(`the least answer is not one of 6 cubes`);
  if (answers.some((answer) => answer.length >= CUBES)) fail('an answer needs every cube on the bench');
  if (answers.some((answer) => servingTwo({ answer }).length < 2)) fail('an answer has fewer than two cubes serving two shadows');
  if (answers.some((answer) => answer.every(([across, up, out]) => up === 0 || answer.some((other) => placeKey({ place: other }) === placeKey({ place: [across, up - 1, out] }))))) {
    fail('an answer is built up from the bottom');
  }
  for (const name of SCREEN_NAMES) for (const depth of [0, 1, 2]) {
    if (flatWall({ views, name, depth }).every((place) => allowed.has(placeKey({ place })))) fail(`the ${name} shape built flat at ${depth} spills nowhere`);
  }
  for (const other of VARIANTS.slice(index + 1)) {
    for (const answer of answers) for (const otherAnswer of answersOf({ views: other })) {
      const mine = new Set(answer.map((place) => placeKey({ place }))), theirs = new Set(otherAnswer.map((place) => placeKey({ place })));
      const apart = [...mine].filter((place) => !theirs.has(place)).length + [...theirs].filter((place) => !mine.has(place)).length;
      if (apart < 6) fail(`an answer is ${apart} cubes from another variant's`);
    }
  }
}

/** The middle of a place, in the room. */
const centreOf = ({ place }: { place: Place }): Vec3 => add(MIDDLE, scale([place[0] - 1, place[1] - 1, place[2] - 1], PITCH));

/** Where a point's shadow falls on a screen, [right, up] from its middle: the lamp is on the line through its middle. */
function castAt({ screen, point }: { screen: Screen; point: Vec3 }): Point2 {
  const offset = sub(point, screen.at);
  const depth = dot(sub(screen.lamp, screen.at), screen.normal), height = dot(offset, screen.normal);
  const stretch = depth / (depth - height);
  return [dot(offset, screen.right) * stretch, dot(offset, screen.up) * stretch];
}

/**
 * A shape painted on its screen: for each cell, the square a place of the frame's middle layer (the middle of the
 * three out from the screen) fills, projected from the lamp. Cells side by side share an edge.
 */
function shapeOf({ name, picture }: { name: ScreenName; picture: string[] }): Point2[][] {
  const screen = SCREENS[name];
  return picture.flatMap((line, row) => [...line].flatMap((mark, column): Point2[][] => {
    if (mark !== '#') return [];
    const middle = add(MIDDLE, add(scale(screen.right, (column - 1) * PITCH), scale(screen.up, (1 - row) * PITCH)));
    const corner = (right: number, up: number) => castAt({ screen, point: add(middle, add(scale(screen.right, (right * PITCH) / 2), scale(screen.up, (up * PITCH) / 2))) });
    return [[corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)]];
  }));
}

/** A screen's board: square, as large as the shadows of all 27 places' cubes and 1.5 cm more all round. */
function boardSize({ name }: { name: ScreenName }): [number, number] {
  let reach = 0;
  for (const place of PLACES) {
    for (const corner of [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z] as Vec3)))) {
      const [right, up] = castAt({ screen: SCREENS[name], point: add(centreOf({ place }), scale(corner, CUBE / 2)) });
      reach = Math.max(reach, Math.abs(right), Math.abs(up));
    }
  }
  const side = 2 * (reach + 0.015);
  return [side, side];
}

/** A variant's solution: its least answer, each cube taken from the bench in turn and set in its place. */
function answerSteps({ views }: { views: Views }): SolutionStep[] {
  const least = answersOf({ views }).reduce((best, answer) => (answer.length < best.length ? answer : best));
  // Furthest from the front right corner above first, so each cube is set where none already set stands in the way.
  const order = [...least].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]) || a[2] - b[2] || a[1] - b[1]);
  return order.flatMap((place, index): SolutionStep[] => [{ take: `cube ${index + 1}` }, { put: `cube ${index + 1}`, at: centreOf({ place }) }]);
}

/** The bench's ten places: two rows of five along its top. */
const benchPlace = ({ index }: { index: number }): Vec3 =>
  [BENCH[0] + ((index % 5) - 2) * 0.2, BENCH_TOP + CUBE / 2 + 0.001, BENCH[2] + (index < 5 ? -0.1 : 0.1)];

/** The frame: brass posts and rails clear of the light, glass shelves under each layer of places, etched in squares. */
function buildFrame({ r }: { r: Builder }): BodyRef {
  const top = MIDDLE[1] + POST, bottom = MIDDLE[1] - POST, postHeight = top + ROD / 2;
  const parts: PartDef[] = [];
  for (const x of [-POST, POST]) for (const z of [-POST, POST]) parts.push(part.box([ROD, postHeight, ROD], { at: [x, postHeight / 2, z], color: BRASS }));
  for (const y of [top, bottom]) {
    for (const side of [-POST, POST]) {
      parts.push(part.box([2 * POST, ROD, ROD], { at: [0, y, side], color: BRASS }));
      parts.push(part.box([ROD, ROD, 2 * POST], { at: [side, y, 0], color: BRASS }));
    }
  }
  // A glass grate under each layer, a square hole under each place, only drawn: it holds nothing up (each place holds
  // its cube), casts no shadow, as glass casts none here, and is held to the posts by glass tabs. Each bar is etched
  // along its middle so it shows. A grate's bars stop the crosshair as any drawn part does, so they are bars and not a
  // pane: a pane over each layer would stop every aim from above at the layer below (a window of 0.25 degrees at best
  // for the bottom middle places); between bars the aim passes.
  const span = 3 * PITCH + BAR, tab = Math.SQRT2 * (POST - ROD / 2 - span / 2) + 0.02;
  for (let layer = 0; layer < 3; layer++) {
    const y = MIDDLE[1] + (layer - 1) * PITCH - CUBE / 2 - 0.0025;
    for (const line of [-1.5, -0.5, 0.5, 1.5]) {
      parts.push(part.box([BAR, 0.003, span], { at: [line * PITCH, y, 0], clear: true, visualOnly: true }));
      parts.push(part.box([span, 0.003, BAR], { at: [0, y, line * PITCH], clear: true, visualOnly: true }));
      parts.push(part.box([0.0015, 0.001, span], { at: [line * PITCH, y + 0.002, 0], color: ETCH, visualOnly: true, unlined: true }));
      parts.push(part.box([span, 0.001, 0.0015], { at: [0, y + 0.002, line * PITCH], color: ETCH, visualOnly: true, unlined: true }));
    }
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      const reach = (span / 2 + POST - ROD / 2) / 2;
      parts.push(part.box([tab, 0.003, 0.02], { at: [x * reach, y, z * reach], rot: [0, x * z > 0 ? -45 : 45, 0], clear: true, visualOnly: true }));
    }
  }
  return r.body({ name: 'frame', at: [MIDDLE[0], 0, MIDDLE[2]], fixed: true, color: BRASS, parts });
}

export default defineRoom<Views>({
  id: 'three-views',
  number: 264,
  title: 'Three views',
  group: 'Turning and folding',
  abilities: ['spatial-cognition'],
  goal: 'Set cubes in the frame so that each shadow fills its painted shape, and nothing else.',
  notes: 'The frame has 27 places, three by three by three, and holds a cube set in any of them, over an empty place too. The lamp in front lights the back wall\'s board, the lamp on the right the left wall\'s, and the lamp above the floor\'s, and each shows the shadow of every cube in the frame. A cube in the hand casts none: a shadow shows only once the cube is set.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [0.9, 1.0], look: [MIDDLE[0], 1.3, MIDDLE[2]] },
  dressing: { plants: false },
  variants: VARIANTS,
  solution: (views) => answerSteps({ views }),
  build(r, views) {
    const frame = buildFrame({ r });

    // The lamps: two on posts, at the height of the frame's middle, and one hung from the ceiling over it.
    const front = r.lamp({ name: 'front lamp', at: FRONT_LAMP });
    const side = r.lamp({ name: 'side lamp', at: SIDE_LAMP });
    const hanger = r.body({
      name: 'lamp hanger', at: [TOP_LAMP[0], 0, TOP_LAMP[2]], fixed: true, color: WOOD_DARK,
      parts: [
        part.cylinder(0.07, 0.02, { at: [0, SIZE[1] - 0.01, 0] }),
        part.cylinder(0.006, SIZE[1] - TOP_LAMP[1] - 0.07, { at: [0, (SIZE[1] + TOP_LAMP[1] + 0.07) / 2 - 0.01, 0] }),
        part.box([0.05, 0.05, 0.05], { at: [0, TOP_LAMP[1] + 0.06, 0] }),
      ],
    });
    const above = r.lamp({ name: 'lamp above', at: TOP_LAMP, body: hanger });

    // The three boards, each with its shape.
    const lamps = { back: front, left: side, floor: above };
    const screens = SCREEN_NAMES.map((name) => r.screen({
      name: `${name} board`, lamp: lamps[name], at: SCREENS[name].at, facing: SCREENS[name].normal,
      size: boardSize({ name }), shape: shapeOf({ name, picture: views[name] }),
    }));

    // The bench, its top clear of all three lamps' light, and the ten cubes on it, each in a place of its own.
    r.body({
      name: 'bench', at: [BENCH[0], 0, BENCH[2]], fixed: true, color: WOOD,
      parts: [
        part.box([1.2, 0.04, 0.5], { at: [0, BENCH_TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((x) => [-1, 1].map((z) => part.box([0.05, BENCH_TOP - 0.04, 0.05], { at: [x * 0.53, (BENCH_TOP - 0.04) / 2, z * 0.2], color: WOOD_DARK }))),
      ],
    });
    const cubes = Array.from({ length: CUBES }, (_, index) => r.box({
      name: `cube ${index + 1}`, at: benchPlace({ index }), size: [CUBE, CUBE, CUBE], mass: 0.4, color: 2,
      carry: true, seatsOnly: true, friction: 0.6, restitution: 0,
    }));
    cubes.forEach((cube, index) => r.seat({ name: `bench place ${index + 1}`, at: benchPlace({ index }), accepts: cubes, radius: 0.06, orient: 'any', holding: cube }));

    // The frame's 27 places: each holds a cube set in it where it is put, over an empty place too.
    for (const place of PLACES) {
      r.seat({ name: `place ${place.join(',')}`, body: frame, at: centreOf({ place }), accepts: cubes, attach: 'weld', radius: 0.05, orient: 'any' });
    }

    r.goal(...screens.map((screen) => screen.fills({ cover: COVER, spill: SPILL })));
  },
});
