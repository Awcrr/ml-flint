//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Light sheet: a dark booth, and across it two lamps throwing level sheets of light over a stand: an iron chuck plate
// on a column rising out of a pedestal, raised and lowered a cube's height a click by a lift bar on the plate's front
// edge. The lamp at the stand's left stands on a fixed post, its sheet (yellow) a metre up; the lamp at its right rides
// a carriage up and down a post, a cube's height a click, from four cubes under the yellow sheet to four over it, its
// sheet (blue) built level with the yellow, the two one sheet until the lamp is clicked. On the booth's dark back
// board, behind the stand, two white plaques with a shape painted on each: the yellow sheet's on the left, on its
// lamp's side, over a yellow bar, the blue sheet's on the right over a blue bar. In the room's back right corner a
// wooden rack, set square to the corner (45 degrees to the walls), holds the casting.
//
// The casting is ten 12 cm cubes of red iron, 10 kg, cast with a fine seam between cubes. As it lies, in its own frame:
// five on the rack (two along x at z = 0, three along x at z = 2), a row of three along z over the middle of them (x =
// 1), its middle one on a dark chock, and two on top at z = 2 (x 0 and 1), the one at x = 0 out over a gap. It spans
// three cubes every way, so it stands three tall at every turn. It goes down only on its rack, as it lay there, or on
// the plate (seatsOnly 'strict'). The plate takes it standing any way up, any of its 24 square turns, centred and
// square, and holds it so (a chuck). The stand has six stops: built at the lowest, the plate 4.5 cubes under the yellow
// sheet; at stops 0 and 1 the sheet passes over the casting; each click up brings it a cube lower down the casting,
// through the middle of a layer of cubes, so at stops 2, 3 and 4 it cuts the top, middle and bottom layers; at stop 5
// the plate stands half a cube over the sheet, which cuts nothing (the column is only drawn). The blue sheet cuts the
// layer as many cubes over or under the yellow one as its lamp stands over or under the yellow lamp (a lamp under the
// casting's foot or over its top cuts nothing). Where a sheet meets a cube a lit line in its colour runs round its cut.
// Each sheet's cut is judged against its plaque (sheet.cuts() at its defaults: cover 0.95 of the shape, spill 0.05; a
// matching cut measures 0.975 cover and no spill, the seams taking the rest) by shape and turn, not by where it lies,
// and a shape is told from its mirror image; a plaque shows its shape as the sheet would be seen from above with the
// back board at the plaque's top. A carried piece is cut by no sheet, so a turn shows its cuts only once it is put on
// the plate, and each height only once clicked there.
//
// The crux is the cross-section, twice over: what each level plane cuts out of the casting at a turn and a height is
// the cubes of one layer, a different flat shape at each height, and the two plaques are two layers of one turn of the
// casting, found by turning the solid in the mind, together with which layer each is; the stand then brings the yellow
// sheet to its layer and the lamp the blue to the other. The trap: setting the casting so that its
// outline from above is a plaque's shape. In every variant some turn does so, and none of its layers is that shape
// (below). The distractors: the right layers with the casting turned round about the upright, the shapes turned round
// on the sheets; the casting the other way up, the same layers seen from below, the shapes' mirror images; and a turn
// with one of the two shapes for a layer, which lights one plaque's shape and not the other's (in each variant 17 such
// settings for the yellow sheet, 11 for the blue).
//
// Variants: the plaques' shapes, so which two layers of which turn, and so which stops. The casting, rack, stand,
// lamps, sheets and goal are the same in all three, and a variant is told apart by the plaques. The pictures are the
// plaques', top row at the top, yellow then blue. Each variant has its own stand stop and its own lamp stop: no two
// share either, and none is where the lamp starts.
//   v0  #.#  #.  The casting with its own +z up, rot [90, 180, 90]; the stand clicked 2 (yellow cuts the top
//       ###  ##  layer, six cubes), the lamp 2 down (blue two cubes under the yellow: the bottom layer, an L of
//       #..      three). The trap: the casting as it lies turned three quarters about the upright, rot [0, 270, 0],
//                whose outline from above is the yellow shape; its layers are five cubes in two pieces, a bar of
//                three and a domino.
//   v1  ###  #.#  The casting with its own -x up, rot [0, 180, 270]; the stand clicked 3 (yellow cuts the middle
//       .#.  ...  layer, six cubes), the lamp 1 up (blue a cube over: the top layer, three cubes none touching
//       .##  ..#  another). The trap: the casting as it lies turned a half, rot [0, 180, 0].
//   v2  #.#  .#  The casting with its own -z up, rot [90, 0, 90]; the stand clicked 4 (yellow cuts the bottom layer,
//       ###  ##  v0's top mirrored), the lamp 2 up (blue two cubes over: the top layer, v0's L mirrored). The trap:
//       ..#      the casting upside down and turned a quarter, rot [0, 90, 180].
// v0 and v2 are the casting either way up. No answer opens another: each pair of shapes is cut by one setting only, of
// the 24 turns at 6 stand stops and 9 lamp stops (1296 ways of setting the casting, stand and lamp), checked by the
// build (it throws otherwise, if two variants share a stop, and if an answer leaves the lamp where it starts). The
// three answers stand different ways up; none is the casting as it lies, squared either way, and none is another's
// trap.
//
// Why this casting. The casting is one of the castings of 8 to 10 cubes that fit a 3 x 3 x 3 box with three pairs of
// layers at these stops, one pair a variant, that only one setting cuts, the yellow shape four cubes or more and the
// blue three or more, each pair with a trap on one of its shapes, the three answers different ways up; no casting of 8
// or 9 cubes has such three, and this one has ten and lies flat on five.
//
// Why two sheets, and each variant its own stops. The second sheet rides its own lamp,
// and both sheets must cut their shapes at once. With every variant at the same stops, a player who had solved one
// would know every variant's heights and need only sweep the turn, within the budget; so each has its own. The lamp
// is built level with the yellow sheet, which no answer is, and reaches four cubes each way, so
// every answer needs a click of both.
//
// What it costs to watch instead of think (actions: takes, puts and clicks; the solutions take 6, 6 and 8, the budgets
// 60, 60 and 80). A watcher who clicks the blue lamp a cube under the yellow first, so that each of stand stops 2 and 3
// shows two neighbouring layers, puts the casting at turn after turn, clicks the stand between those stops, stops once
// one turn has shown both plaques' shapes and skips a turn once what it has shown rules it out, then sets the answer's
// stops: 31, 32 and 34 actions on average over random orders of turns, at worst 56 to 58 (other stops to watch from
// give 29 to 37 on average). Seeing every layer of every turn, zigzag, takes 75, and with the answer 78, 80 and 82. A
// player who turns in the mind only the flat shapes, one turn for each of the six ways up, sees every layer in 21 (24,
// 26 and 28 with the answer); one for each axis, taking the other way up as the mirror image, 12 (16, 16 and 18).
//
// How it is built:
// - The plate's seats are Gauge plate's per-turn seats (`r.turnSeats`), on the stand: 40 degrees (so a put has five 15
//   degree turns' room, as the put budget asks), setting the casting centred on the plate, its lowest face 1 mm above
//   it, and every turn held ('weld'): square however its cubes overhang (resting, it would topple at most turns).
//   A seat is offered at all 24 square turns, none red, so the pale copy says nothing of which turn cuts what;
//   carried 45 degrees off square, none. Puts 15, 30 and 39 degrees off square about the upright, a tilt or a roll go
//   in square, within 0.02 degrees, at every turn. The stand, stiffness 40,000, stands within 3.9 mm of its stop under
//   the casting, the lamp's carriage (8,000) within 2.5 mm of its own: far inside the 6 cm from a layer's middle to its
//   face.
// - The stand's column is only drawn (visualOnly): long enough to stay in the 40 cm pedestal at the top stop, it runs
//   under the floor at the lowest, where a solid one would meet the floor. So the lift bar is on the plate's edge,
//   which is always in sight.
// - The seams: each cube is 1.5 mm under a cell across. Flush cubes would measure 1.0000 cover and no spill at every
//   answer, only the answers opening; the seams show the casting's cubes and run each sheet's lit line round each
//   cube's cut, as the plaques paint cells. Seamed, every answer measures 0.9752 cover and spill 0 on both sheets; the
//   best setting that is not an answer has its worse sheet at 0.37, 0.32 and 0.37 cover less spill.
// - The casting starts on its rack, not on the plate, so no turn's cuts come for nothing; the stand starts two stops
//   under the layers and the blue lamp level with the yellow, both over the casting there, so nothing is cut at the
//   start and every answer needs clicks of the stand and of the lamp.
// - The plaques are fixed 50 cm boards (the same in every variant); a shape is painted in whole 12 cm cells, the cut's
//   own size. The booth is a dark board over the back wall, the rest the palette's.
//
// Other ways in:
// - All 1296 settings a variant open only at the answers. Moving one variant's turn or stops to another never opens it:
//   at worst one plaque is lit.
// - The hints: a piece in a seat turned more than 20 degrees from the solution's, as its shape shows, is out of place
//   (src/play/solution.ts), so the hint says to take the casting and turn it as its copy is turned; from the casting
//   put a quarter turn off, about the upright or a level line, the hints open every variant in four (take, put, the
//   stand, the lamp).
// - Clicking the stand (or the lamp) keeps the casting square.
// - Watching (sweeping turns, above) is trying, and allowed.
// - v1's blue shape of three cubes reads clearly as three corners of a 3 x 3 on its plaque, and is judged fairly, cut
//   and plaque lined up by their area centres.
// - The three blue shapes look the same turned over as turned round, so only the yellow plaque tells the casting from
//   its upside-down turn.
//
// In short: 1) the stops, then the casting and the variants' shapes, as above; 2) two sheets, the second's lamp
// clicked; 3) each variant its own stand and lamp
// stops, none shared and none where the lamp starts, so one variant's heights tell nothing of another's and every
// answer needs both; 4) the stand two stops under the layers and one over, the lamp four each way from level with the
// yellow sheet, so the answers lie inside the travel; 5) the rack at 45 degrees and the casting strict; 6) the seams,
// for reading; 7) the column only drawn, the lift bar on the plate; 8) the plaques read as their sheets from above, the
// back wall at their top, each on its lamp's side over a bar of its light; 9) welds, not resting seats, on the plate;
// 10) first person only: nothing here relies on another view.

import { defineRoom, part } from '../core/builder.ts';
import { quatAngle, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { SQUARE_TURNS } from '../core/orient.ts';
import type { PartDef, Point2, SolutionStep } from '../core/types.ts';

const CELL = 0.12; // the casting is ten 12 cm cubes
/**
 * The seam between two of the casting's cubes (metres): each is cast this much under a cell across, so the casting
 * reads as cubes and a sheet's lit line runs round each cube's cut.
 */
const SEAM = 0.0015;
const SIZE: Vec3 = [4.4, 2.6, 4];

/**
 * The casting's cubes as it lies on its rack, [x, y, z] on the grid, in its own frame (the rack's): five on the rack
 * (two along x at z = 0, three along x at z = 2), a row of three along z over the middle of them (x = 1), its middle
 * one over nothing, and two on top at z = 2 (x 0 and 1), the one at x = 0 out over a gap.
 */
const CUBES: Vec3[] = [[0, 0, 0], [1, 0, 0], [0, 0, 2], [1, 0, 2], [2, 0, 2], [1, 1, 0], [1, 1, 1], [1, 1, 2], [0, 2, 2], [1, 2, 2]];
/** The middle of the cubes' box, on the grid: the casting's origin. */
const MIDDLE: Vec3 = [0, 1, 2].map((axis) => (Math.min(...CUBES.map((cube) => cube[axis])) + Math.max(...CUBES.map((cube) => cube[axis]))) / 2) as Vec3;
/** Each cube's middle in the casting's own frame, in metres. */
const CUBE_MIDDLES: Vec3[] = CUBES.map((cube) => cube.map((value, axis) => (value - MIDDLE[axis]) * CELL) as Vec3);

// The fixed (yellow) sheet of light: level, a metre up, across the stand, its lamp on a post at the stand's left.
const SHEET_Y = 1.0;
const STAND_X = 0, STAND_Z = -0.85;
const SHEET_SIZE: [number, number] = [0.8, 0.8];
const LAMP_X = STAND_X - 0.56;
const FIXED_LIGHT = '#ffe36e';

// The stand: a chuck plate on a column rising out of a pedestal, clicked up a cube's height a click. At its lowest stop
// (where it is built) the plate stands 4.5 cubes under the fixed sheet, so a casting three tall clears it by two cubes;
// each click up brings the sheet a cube lower down the casting, through the middle of each layer of cubes in turn, and
// the last brings the plate half a cube over the sheet.
const STOPS = 6;
/** The layer (from the bottom) the fixed sheet would cut at the stand's lowest stop: at stop s it cuts layer LOWEST - s. */
const LOWEST = 4;
const PLATE_TOP = SHEET_Y - (LOWEST + 0.5) * CELL;
const PLATE_SIDE = 0.46, PLATE_THICK = 0.03;
// The column is only drawn: long enough to stay in the pedestal at the top stop, it runs under the floor at the lowest.
const COLUMN = 0.1, COLUMN_LENGTH = (STOPS - 1) * CELL + 0.12;
const PEDESTAL: Vec3 = [0.3, 0.4, 0.3];
const GAP = 0.001; // a seated casting's lowest face stands this far above the plate
const STAND_MASS = 6, CASTING_MASS = 10;

// The second (blue) sheet: level, across the stand too, its lamp on a carriage that rides a post at the stand's right,
// clicked a cube's height a click from four cubes under the fixed sheet to four over it, and built level with it, so
// that every answer needs a click of it.
/** The second sheet's stops, in cubes over the fixed sheet. */
const LAMP_STOPS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const LAMP_START = LAMP_STOPS.indexOf(0);
const LAMP2_X = STAND_X + 0.56;
// The post stands behind the lamp, so the carriage's face meets the back of the lamp's housing (11 cm deep).
const POST_X = LAMP2_X + 0.15, POST_SIDE = 0.04, POST_TOP = SHEET_Y + 4.6 * CELL;
const CARRIAGE: Vec3 = [0.08, 0.1, 0.08];
const CARRIAGE_MASS = 2;
const MOVING_LIGHT = '#8fd8ff';

// The rack, in the room's back right corner, set square to the corner (45 degrees to the walls).
const RACK_X = 1.55, RACK_Z = -1.35, RACK_TOP = 0.7, RACK_YAW = 45;
const RACK_SIDE = 0.56;

// The booth's back board and the two plaques on it, behind the stand: the fixed sheet's on the left, on its lamp's
// side, the second sheet's on the right, each over a bar in its sheet's light.
const BACK_Z = -SIZE[2] / 2;
const BOARD_THICK = 0.02;
const PLAQUE_Y = 1.55, PLAQUE_SIDE = 0.5, PLAQUE_X = 0.38;

const IRON = '#5a5f66', IRON_DARK = '#3d4147', WOOD = '#9c7a55', WOOD_DARK = '#6e5236', BOOTH = '#2f2c3d';
const CASTING_COLOR = '#c0533e';

type PartOptions = NonNullable<Parameters<typeof part.hull>[1]>;
/**
 * A block with square edges, `size` across, its middle at `at`: a hull of its corners, since a box is drawn with its
 * edges rounded, and the lit line round a cut would stand off a rounded edge (as Gauge plate's cubes).
 */
const squareBlock = ({ size, ...options }: { size: Vec3 } & PartOptions): PartDef =>
  part.hull([-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * size[0] / 2, y * size[1] / 2, z * size[2] / 2] as Vec3))), options);

/** Half a cell, the unit cubes' middles are counted in, so that every middle lies on a whole number. */
const half = (metres: number): number => Math.round(metres / (CELL / 2));
/** Where the cubes' middles stand from the casting's origin, the casting turned `turn`, in half cells. */
const turnedMiddles = ({ turn }: { turn: Vec3 }): Vec3[] => CUBE_MIDDLES.map((middle) => rotate(quatFromEuler(turn), middle).map(half) as Vec3);
/** How tall the casting stands turned `turn` (metres). */
const heightOf = ({ turn }: { turn: Vec3 }): number => {
  const heights = turnedMiddles({ turn }).map((middle) => middle[1]);
  return (Math.max(...heights) - Math.min(...heights)) * CELL / 2 + CELL;
};

/** A flat shape of cells, [right, up] in the sheet (right along x, up along -z, toward the back wall), as a key. */
const shapeKey = ({ cells }: { cells: [number, number][] }): string => {
  const rights = cells.map((cell) => cell[0]), ups = cells.map((cell) => cell[1]);
  return [...new Set(cells.map(([right, up]) => `${right - Math.min(...rights)},${up - Math.min(...ups)}`))].sort().join(' ');
};
/** The cells under the cubes' middles given (half cells), in the sheet, as whole cells. */
const sheetCells = ({ middles }: { middles: Vec3[] }): [number, number][] => middles.map(([x, , z]) => [x / 2, -z / 2]);
/** The casting's layers turned `turn`, bottom first: the cut of each, as a key. */
const layersOf = ({ turn }: { turn: Vec3 }): string[] => {
  const middles = turnedMiddles({ turn });
  const heights = [...new Set(middles.map((middle) => middle[1]))].sort((a, b) => a - b);
  return heights.map((height) => shapeKey({ cells: sheetCells({ middles: middles.filter((middle) => middle[1] === height) }) }));
};
/** The casting's outline from above, turned `turn`, as a key. */
const outlineOf = ({ turn }: { turn: Vec3 }): string => shapeKey({ cells: sheetCells({ middles: turnedMiddles({ turn }) }) });

/** A picture of a shape, rows from the back (the top of the plaque) down, '#' a cell: its cells [right, up]. */
const pictureCells = ({ picture }: { picture: string[] }): [number, number][] =>
  picture.flatMap((row, index) => [...row].flatMap((mark, right) => (mark === '#' ? [[right, picture.length - 1 - index] as [number, number]] : [])));

/**
 * Every way of setting the casting on the plate, the stand and the second lamp, with the cuts of the two sheets: the
 * fixed sheet cuts the layer `LOWEST - stop` from the bottom (none at stops 0, 1 and 5), the second the layer its
 * stop's cubes over that one; a sheet under the casting's foot or over its top cuts nothing (the column is only drawn).
 * Neither then matches a painted shape.
 */
const SETTINGS = SQUARE_TURNS.flatMap((turn) => {
  const layers = layersOf({ turn });
  return Array.from({ length: STOPS }, (_, stop) => stop).flatMap((stop) => LAMP_STOPS.map((above, lamp) => {
    const fixed = LOWEST - stop, moving = fixed + above;
    return { turn, stop, lamp, fixed: fixed >= 0 ? layers[fixed] ?? null : null, moving: fixed >= 0 && moving >= 0 ? layers[moving] ?? null : null };
  }));
});
/** The settings whose cuts are the two shapes. */
const cutsOf = ({ fixed, moving }: { fixed: string; moving: string }) => SETTINGS.filter((setting) => setting.fixed === fixed && setting.moving === moving);
/** The turns whose outline from above is the shape, none of whose layers is: the trap. */
const trapsOf = ({ key }: { key: string }): Vec3[] =>
  SQUARE_TURNS.filter((turn) => outlineOf({ turn }) === key && !layersOf({ turn }).includes(key));

/** A variant: the shapes painted on the plaques, the fixed sheet's and the second sheet's. */
interface Section { fixed: string[]; moving: string[] }
const VARIANTS: readonly Section[] = [
  { fixed: ['#.#', '###', '#..'], moving: ['#.', '##'] },
  { fixed: ['###', '.#.', '.##'], moving: ['#.#', '...', '..#'] },
  { fixed: ['#.#', '###', '..#'], moving: ['.#', '##'] },
];

/** Each variant's answer (turn, stand stop, lamp stop) and traps, checked. */
const PLANS = VARIANTS.map((section, index) => {
  const fixed = shapeKey({ cells: pictureCells({ picture: section.fixed }) }), moving = shapeKey({ cells: pictureCells({ picture: section.moving }) });
  const answers = cutsOf({ fixed, moving });
  if (answers.length !== 1) throw new Error(`light-sheet v${index}: ${answers.length} settings cut its two shapes, not one`);
  const traps = [...trapsOf({ key: fixed }), ...trapsOf({ key: moving })];
  if (!traps.length) throw new Error(`light-sheet v${index}: no turn has one of its shapes for its outline from above`);
  // No answer is the casting as it lies on its rack, squared to the plate either way.
  const asItLies = [0, 90, 180, 270].map((yaw) => quatFromEuler([0, yaw, 0]));
  if (asItLies.some((lying) => quatAngle(lying, quatFromEuler(answers[0].turn)) < 1e-6)) throw new Error(`light-sheet v${index}: its answer is the casting as it lies`);
  return { fixed, moving, traps, answer: answers[0] };
});
// No variant's answer cuts another's shapes, no two share a stand stop or a lamp stop, and none leaves the lamp where
// it starts.
for (const [index, plan] of PLANS.entries()) {
  for (const [other, { answer }] of PLANS.entries()) {
    if (other === index) continue;
    if (answer.fixed === plan.fixed && answer.moving === plan.moving) throw new Error(`light-sheet: v${other}'s answer opens v${index}`);
    if (answer.stop === plan.answer.stop || answer.lamp === plan.answer.lamp) throw new Error(`light-sheet: v${other} and v${index} share a stop`);
  }
  // Every answer needs a click of the lamp, as of the stand.
  if (plan.answer.lamp === LAMP_START) throw new Error(`light-sheet v${index}: its answer is the lamp where it starts`);
}

/** The painted cells of a picture, as squares [right, up] in the sheet, centred. */
const paintedShape = ({ picture }: { picture: string[] }): Point2[][] => {
  const cells = pictureCells({ picture });
  const rights = cells.map((cell) => cell[0]), ups = cells.map((cell) => cell[1]);
  const middle: Point2 = [(Math.min(...rights) + Math.max(...rights) + 1) / 2, (Math.min(...ups) + Math.max(...ups) + 1) / 2];
  return cells.map(([right, up]) => {
    const [u, v] = [(right + 0.5 - middle[0]) * CELL, (up + 0.5 - middle[1]) * CELL];
    return [[u - CELL / 2, v - CELL / 2], [u + CELL / 2, v - CELL / 2], [u + CELL / 2, v + CELL / 2], [u - CELL / 2, v + CELL / 2]];
  });
};

export default defineRoom<Section>({
  id: 'light-sheet',
  number: 265,
  title: 'Light sheet',
  group: 'Light and mirrors',
  abilities: ['spatial-cognition'],
  goal: 'Set the casting so that each sheet of light cuts it in the shape painted on the wall on its lamp\'s side.',
  notes: 'The casting goes down only on its rack, as it lay there, or on the stand\'s plate. The plate takes it standing any way up, turned square to the plate, and holds it so. Each click raises or lowers the stand, or the right-hand lamp on its post, by the height of one of the casting\'s cubes. A sheet of light cuts only what stands in it: the carried casting is out of the light. A carried piece turns about the upright, tilts forward and back about the level line square to where you look, and rolls left and right about where you look.',
  palette: 'twilight',
  size: SIZE,
  spawn: { at: [0.75, 1.1], look: [0.25, 0.95, -0.95] },
  dressing: { plants: false },
  variants: VARIANTS,
  solution: (section): SolutionStep[] => {
    const { answer } = PLANS[VARIANTS.indexOf(section)];
    return [
      { take: 'casting' },
      { put: 'casting', at: [STAND_X, PLATE_TOP, STAND_Z], rot: answer.turn },
      { click: 'lift', times: answer.stop },
      { click: 'lamp', times: answer.lamp - LAMP_START },
    ];
  },
  build(r, section) {
    // The booth: a dark board over the back wall behind the stand, and under each plaque a bar in its sheet's light.
    r.body({
      name: 'booth', at: [STAND_X, 0, BACK_Z + BOARD_THICK / 2], fixed: true, color: BOOTH,
      parts: [
        part.box([1.9, 2.2, BOARD_THICK], { at: [0, 1.1, 0] }),
        ...[[-PLAQUE_X, FIXED_LIGHT], [PLAQUE_X, MOVING_LIGHT]].map(([x, color]) => part.box([PLAQUE_SIDE, 0.03, 0.01], {
          at: [x as number, PLAQUE_Y - PLAQUE_SIDE / 2 - 0.04, BOARD_THICK / 2 + 0.005], color: color as string,
        })),
      ],
    });
    const plaqueAt = (x: number): Vec3 => [STAND_X + x, PLAQUE_Y, BACK_Z + BOARD_THICK + 0.0125];

    // The fixed sheet of light, its lamp on a post at the stand's left, and its shape on the left plaque.
    const fixedSheet = r.sheet({
      name: 'sheet', at: [STAND_X, SHEET_Y, STAND_Z], normal: [0, 1, 0], size: SHEET_SIZE, from: [LAMP_X, SHEET_Y, STAND_Z],
      shape: paintedShape({ picture: section.fixed }), color: FIXED_LIGHT,
      plaque: { at: plaqueAt(-PLAQUE_X), facing: [0, 0, 1], size: [PLAQUE_SIDE, PLAQUE_SIDE] },
    });

    // The second sheet: its lamp on a carriage riding a post at the stand's right, clicked up and down a cube a click,
    // built a cube above the fixed sheet; its shape on the right plaque.
    const post = r.body({
      name: 'lamp post', at: [POST_X, 0, STAND_Z], fixed: true, color: IRON_DARK,
      parts: [
        part.box([POST_SIDE, POST_TOP, POST_SIDE], { at: [0, POST_TOP / 2, 0] }),
        part.box([0.16, 0.03, 0.16], { at: [0, 0.015, 0] }),
      ],
    });
    const lampY = SHEET_Y + LAMP_STOPS[LAMP_START] * CELL;
    const carriage = r.body({
      name: 'lamp carriage', at: [POST_X, lampY, STAND_Z], mass: CARRIAGE_MASS, color: IRON, role: 'worked',
      parts: [part.box(CARRIAGE)],
    });
    r.slide(post, carriage, {
      name: 'lamp slide', at: [POST_X, lampY, STAND_Z], axis: [0, 1, 0],
      stops: LAMP_STOPS.map((above) => (above - LAMP_STOPS[LAMP_START]) * CELL), start: LAMP_START,
      stiffness: 8000, damping: 400, maxForce: 300,
      handle: { name: 'lamp', at: [0, 0, CARRIAGE[2] / 2], normal: [0, 0, 1], along: [1, 0, 0] },
    });
    const movingSheet = r.sheet({
      name: 'second sheet', at: [STAND_X, lampY, STAND_Z], normal: [0, 1, 0], size: SHEET_SIZE, from: [LAMP2_X, lampY, STAND_Z], body: carriage,
      shape: paintedShape({ picture: section.moving }), color: MOVING_LIGHT,
      plaque: { at: plaqueAt(PLAQUE_X), facing: [0, 0, 1], size: [PLAQUE_SIDE, PLAQUE_SIDE] },
    });

    // The stand: a pedestal on the floor, and the column and plate that rise out of it.
    const pedestal = r.body({
      name: 'pedestal', at: [STAND_X, 0, STAND_Z], fixed: true, color: IRON_DARK,
      parts: [
        part.box(PEDESTAL, { at: [0, PEDESTAL[1] / 2, 0] }),
        part.box([PEDESTAL[0] + 0.12, 0.04, PEDESTAL[2] + 0.12], { at: [0, 0.02, 0] }),
      ],
    });
    const stand = r.body({
      name: 'stand', at: [STAND_X, PLATE_TOP, STAND_Z], mass: STAND_MASS, color: IRON, role: 'worked',
      parts: [
        squareBlock({ size: [PLATE_SIDE, PLATE_THICK, PLATE_SIDE], at: [0, -PLATE_THICK / 2, 0] }),
        part.box([COLUMN, COLUMN_LENGTH, COLUMN], { at: [0, -PLATE_THICK - COLUMN_LENGTH / 2, 0], color: IRON_DARK, visualOnly: true }),
      ],
    });
    r.slide(pedestal, stand, {
      name: 'stand slide', at: [STAND_X, PLATE_TOP, STAND_Z], axis: [0, 1, 0],
      stops: Array.from({ length: STOPS }, (_, stop) => stop * CELL),
      stiffness: 40000, damping: 1500, maxForce: 900,
      handle: { name: 'lift', at: [0, -PLATE_THICK / 2, PLATE_SIDE / 2], normal: [0, 0, 1], along: [1, 0, 0] },
    });

    // The casting, on its rack in the corner, turned square to the rack.
    const rackRot: Vec3 = [0, RACK_YAW, 0];
    const castingAt: Vec3 = [RACK_X, RACK_TOP + MIDDLE[1] * CELL + CELL / 2 + GAP, RACK_Z];
    const casting = r.body({
      name: 'casting', at: castingAt, rot: rackRot, mass: CASTING_MASS, color: CASTING_COLOR, carry: true, seatsOnly: 'strict',
      friction: 0.6, restitution: 0, angularDamping: 0.6,
      parts: CUBE_MIDDLES.map((at) => squareBlock({ size: [CELL - SEAM, CELL - SEAM, CELL - SEAM], at })),
    });
    // The rack: a top on four legs, and chocks on it under each column of cubes that stands over nothing as the casting
    // lies (a cube over a gap in a column that stands on the rack is held by its neighbours).
    const chockCells = CUBES.filter(([x, y, z]) => y > 0 && !CUBES.some((other) => other[0] === x && other[2] === z && other[1] < y))
      .flatMap(([x, y, z]) => Array.from({ length: y }, (_, below) => [x, below, z] as Vec3));
    const castingFoot = castingAt[1] - RACK_TOP; // from the rack top to the casting's origin
    r.body({
      name: 'rack', at: [RACK_X, 0, RACK_Z], rot: rackRot, fixed: true, color: WOOD,
      parts: [
        part.box([RACK_SIDE, 0.04, RACK_SIDE], { at: [0, RACK_TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, RACK_TOP - 0.04, 0.05], {
          at: [sideX * (RACK_SIDE / 2 - 0.05), (RACK_TOP - 0.04) / 2, sideZ * (RACK_SIDE / 2 - 0.05)], color: WOOD_DARK,
        }))),
        ...chockCells.map(([x, y, z]) => squareBlock({
          size: [CELL - 0.004, CELL, CELL - 0.004], color: WOOD_DARK,
          at: [(x - MIDDLE[0]) * CELL, RACK_TOP + castingFoot + (y - MIDDLE[1]) * CELL - GAP, (z - MIDDLE[2]) * CELL],
        })),
      ],
    });
    r.seat({ name: 'on the rack', body: null, at: castingAt, rot: rackRot, accepts: [casting], attach: 'weld', holding: casting, orient: { tolerance: 40 } });

    // A seat on the plate for every square turn, each setting the casting so turned centred on the plate, its lowest
    // face on it, and holding it there: its pale copy sits there alike for every turn, and only the sheets show the
    // cuts.
    r.turnSeats({
      pieces: [casting], body: stand, tolerance: 40, name: ({ index }) => `on the plate ${index + 1}`,
      at: ({ turn }) => [STAND_X, PLATE_TOP + GAP + heightOf({ turn }) / 2, STAND_Z],
    });

    r.goal(fixedSheet.cuts(), movingSheet.cuts());
  },
});
