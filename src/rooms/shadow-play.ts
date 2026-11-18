//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shadow play: a bare lamp on a post at the left of the room shines along a table onto a white screen on a stand at the
// right, facing it. A shape of squares is painted on the screen. On the table stand four glass cradles one behind
// another along the light, and on a shelf at the front, a small table, lies a block of six cubes. Set in a cradle, the
// block casts its shadow on the screen; nothing else in the room does.
//
// The block is six 10 cm cubes, 4 kg, plum: an F of five standing in one plane and a sixth cube behind the F's right
// arm. Square on, the side of the F without the sixth cube (its face) shows the F, the side with it (its back) the F
// turned over, two other sides an L of four and the L turned over, and the two ends a T of four. It lies on its shelf
// flat, its face down and the sixth cube on top, the F's top toward the lamp: seen from above it shows the F turned
// over. The block goes down only in a cradle, on its shelf or on the floor. A cradle and the shelf each take it in any
// of its 24 square turns, set centred on the tray, its lowest face just above it, and held there (weld). The cradles
// are glass, which casts no shadow, 2.4, 3.0, 3.6 and 4.2 m from the bulb, the screen 5.4 m: the shadow of a block in
// the nearest cradle is 2.25 times its size, in the farthest 1.29 times (1.8 and 1.5 between). The lamp stands level
// with the middle of a block three cubes tall, so a shadow is the block seen square on from the lamp, enlarged.
//
// The crux is projection: the shadow is the block seen from the lamp. Which face must face the lamp, which way up and
// which way round for that view to be the shape; and which cradle, by how much bigger than the block the shape is. The
// trap is turning the block until it looks like the shape from where the player stands, at the front of
// the room, square to the light. Seen so, it casts another view. The distractors: the block turned half round about the
// upright casts the shape's mirror image; most other turns cast shapes of four or five squares, the shape's area or
// near it, the wrong shape; and in v2 the block as it lies, seen from above, is the shape itself, so it looks right as
// it is (set in a cradle so, it casts an L).
//
// Variants: which of the block's views the shape is, and which cradle casts it that big. The block, its shelf, the
// cradles, the lamp, the screen and the goal are the same in all three. Answers as a body's rot, and as the block
// stands:
//   v0  the face, the F a quarter round (`#.. / ### / .#.`), at the second cradle (1.8 times): [90, 0, 0], its face
//       toward the lamp, the F's stem lying across the light with its top toward the front of the room, the sixth
//       cube's arm pointing down.
//   v1  an L of four standing three squares tall (`## / #. / #.`), at the farthest cradle (1.29 times): [90, 180, 90],
//       the F upright along the light, the sixth cube toward the front of the room, the stem's foot toward the lamp and
//       the sixth cube's arm up.
//   v2  the back, the F turned over (`..# / ### / .#.`), at the nearest cradle (2.25 times): [90, 0, 180], the sixth
//       cube toward the lamp, the F's stem across the light with its top toward the back wall, the sixth cube's arm
//       down.
// Each answer is two or three quarter turns from how the block lies (120, 180 and 120 degrees), none one quarter turn,
// and the three are each 180 degrees from the others. Told apart by the shape
// and its size, in plain sight. No answer opens another: each shape is cast by one turn of the 24 in one cradle of the
// four. The build throws if a shape is cast by more or fewer than one turn, if its turn is within a quarter turn of how
// the block lies, or if the block so turned looks like the shape from the front (`answerProblem`).
//
// How it is built:
// - The seats are `r.turnSeats`'s, at the shelf and each cradle, every turn held. The block's origin is the middle of
//   its cubes' box, so every square turn's seat centres the box on the tray and the shadow on the light's line; each
//   seat stands its turn's height over the tray. The cubes are hulls with square edges (rounded boxes side by side read
//   as grooves). The shape is worked out from the variant's rows: each square cast from the bulb through the cradle's
//   upright middle plane, so the painted squares are the shadows of the face of the block that the lamp sees, at that
//   plane. Of the 24 turns exactly one casts each variant's rows (on the grid, seen from far off). Of the 166 hexacubes
//   (a shape and its mirror image counted apart) none has more than two of its three views each cast by one turn alone;
//   this one's are the F and the L, which read at a glance, and its third, the T, is cast by two, since the T looks the
//   same turned over.
// - The block carried at any of the 24 square turns and put in any cradle goes in, set exactly (0.00 degrees, 0.000 m
//   off its seat). The answer: cover 0.9998, 0.9992 and 0.9991,
//   spill 0.074, 0.050 and 0.027 (the cubes nearer the lamp cast a little larger). Every other turn in the answer's
//   cradle covers 0.81 at most (v0 0.803, v1 0.760, v2 0.804), some with spill as low as 0.04 (four of the five
//   squares); the answer's turn in a neighbouring cradle covers 0.98 with spill 0.46 or more, or covers 0.64 to 0.72.
//   Every put but the answer that covers 0.85 or more spills 0.46 or more, and every one that spills 0.2 or less covers
//   0.81 at most. So the goal is cover 0.92, spill 0.2: 0.08 clear of the answers and 0.12 of the nearest misses by
//   cover, 0.13 and 0.26 by spill. Welded to the room, a seated block does not move: over 60 s its cover and spill do
//   not change in the fifth decimal, nor it by a micrometre.
// - The trap, the turn that looks like the shape from the front: v0 [90, 0, 270], cover 0.41 and spill 0.45; v1 [90,
//   180, 180], 0.51 and 0.80; v2 [90, 0, 90], 0.42 and 0.41. The mirror image, the answer half round about the upright:
//   0.80 and 0.22, 0.50 and 0.52, 0.80 and 0.29.
// - The carried block and its pale copy cast nothing, so a shadow shows only after a put, and each try costs a put and
//   a take. Put as a player puts it, the block carried square or 15 degrees off goes into the cradle aimed at in its
//   own turn's seat; from beside the lamp, looking along the table, the line of sight meets the nearer cradle's seat
//   first, and a put at the third or fourth cradle can go into the second or third, as their pale copies show; carried
//   30 or 45 degrees off, it goes nowhere at all, every cradle alike. So no turn's put is
//   refused, set otherwise or shown otherwise than another's.
// - Each answer's put can be made by a player, and the block set on the
//   floor taken back by one. Each solution's hints light each action from where the room stood before it, and its
//   actions play again exactly.
// - The view: from the start the lamp, the table and its cradles, the screen and the block on its shelf are all in
//   sight, the screen's shape read 54 degrees off square; from behind the lamp the solved block's outline lies over its
//   shadow.
// - A fault in the core, worked round here: where an edge of a shadow lay within a float's width of an edge of the
//   painted shape, Sim.overlap read the answer's cover 0.943 where it is 1 (sampled on a grid). overlapOf cuts each
//   shadow polygon to each piece of the shape (clipToConvex), which leaves a sliver 3e-8 m wide beside a piece it only
//   touches, and unionOutline keeps an edge such a sliver shares with another polygon twice, as the sliver is thinner
//   than SIDE (1e-6 m), the step it looks across an edge by: a whole strip's area is lost (or a cover of 1.002
//   read). The shape is painted 0.2 mm off the grid (OFF_GRID), so no shadow's edge lies on its edges.
//
// Choices:
// 1) Four cradles along the light, not one, each taking the block in any square turn, and the goal says "a cradle".
//    The cradle the
//    shape's size asks for is the room's insight, the block seen from the lamp enlarged: the nearer the lamp, the
//    bigger. One put shows a player whether the shadow is too big or too small.
// 2) The variants are the face, the L and the back (the F turned over), not the T: two turns cast the T. The T is
//    still a shadow a player meets, four squares where the L is.
// 3) The block's shelf takes it back any way round, as a cradle does, since a seat-only block can go down nowhere else
//    but the floor; it lies on the shelf, held, as set.
// 4) No body: nothing in the room needs the robot, and a robot in the light would darken the screen by itself.
// 5) First person only, as play will be: the trap is the view from the front of the room, where a player stands.
// 6) Known, and left: from behind the lamp a player sees the block's pale copy in a cradle very nearly as the lamp does
//    (the eye 0.53 m above the bulb), so the view can be matched there by turning the carried block at no cost in
//    actions. That is the insight carried out, as Gauge plate's copy over its opening is.
//
// Every put (each variant, all 24 turns, all four cradles) goes in and is set square; each variant has one passing
// put, its own answer, and none passes another's: the nearest misses cover 0.80 within the spill, or spill 0.46 with
// cover over 0.85; the answer one cradle nearer covers 0.98 but spills 0.46 to 0.73, one farther covers 0.64 to 0.72.
// 15 degrees off about the upright, a tilt or a roll (and 19 about the upright) goes in square; 21 degrees and more
// is refused as the wrong way round for every turn alike. A floor put along the light casts nothing on the screen.
// The shape painted off the grid keeps the core's sliver fault out. Also known, and left:
// - The pale copy from behind the lamp (from about (-4.3, -0.7)) reads exactly as the painted shape at the answer turn,
//   nearly at its size, at no cost: the insight carried out, since from the front it is the trap and nothing colours it
//   right or wrong. In v1, the farthest cradle, the copy is small there and hard to read. From straight behind the lamp
//   a put aimed at cradle 4's tray lands in cradle 2, and one at cradle 2's in cradle 1 (25 cm aside, cradle 4's reaches
//   only cradle 3): one aimed at the fourth can land two cradles nearer, not one as said above.

import { defineRoom, part } from '../core/builder.ts';
import { quatAngle, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { SQUARE_TURNS } from '../core/orient.ts';
import type { PartDef, Point2, SolutionStep } from '../core/types.ts';

const CELL = 0.1; // the block is six 10 cm cubes
const SIZE: Vec3 = [9, 3, 6];

/**
 * The block's cubes, [x, y, z] on a 10 cm grid, in its own frame: an F of five standing in the plane x = 0 (seen along
 * +x, rows from the top `.#.`, `.##`, `##.`, z to the right) and a sixth cube behind the F's right arm, at x = 1.
 */
const CUBES: Vec3[] = [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 2], [0, 2, 1], [1, 1, 2]];
/** The middle of the cubes' box, on the grid: the block's origin, so that a seat centres its box any way round. */
const MIDDLE: Vec3 = [0, 1, 2].map((axis) => (Math.min(...CUBES.map((cube) => cube[axis])) + Math.max(...CUBES.map((cube) => cube[axis]))) / 2) as Vec3;
/** Each cube's middle in the block's own frame, in metres. */
const CUBE_MIDDLES: Vec3[] = CUBES.map((cube) => cube.map((value, axis) => (value - MIDDLE[axis]) * CELL) as Vec3);

// The light runs along +x at z = LIGHT_Z: the lamp at the left, the cradles along a table in the middle of the room,
// the screen at the right facing the lamp.
const LIGHT_Z = -0.7;
const LAMP_X = -4.0, SCREEN_X = 1.4;
/** The cradles' middles along the light, nearest the lamp first. */
const CRADLES_X = [-1.6, -1.0, -0.4, 0.2];
const TABLE_TOP = 0.66, TABLE_DEPTH = 0.5;
const CRADLE_TOP = 0.92; // each glass cradle's tray, on the table
const GAP = 0.002; // set in a cradle, the block's lowest face stands this far above its tray
const LAMP_Y = CRADLE_TOP + GAP + 1.5 * CELL; // level with the middle of a block three cubes tall
const SCREEN_Y = LAMP_Y, SCREEN_SIZE: [number, number] = [1.0, 0.9];
/** How much the shadow of a point in a cradle's upright plane is enlarged on the screen. */
const enlarged = ({ cradle }: { cradle: number }): number => (SCREEN_X - LAMP_X) / (CRADLES_X[cradle] - LAMP_X);

// Where the block is kept: a small table at the front, out of the light.
const SHELF_X = 0.2, SHELF_Z = 1.1, SHELF_TOP = 0.8;
/** How the block lies on its shelf: the F flat, the sixth cube on top. */
const KEPT: Vec3 = [0, 0, 90];

const WOOD = '#b98a66', WOOD_DARK = '#8a6249', BLOCK_COLOR = '#7b5a8e', STAND_COLOR = '#d9c7bf';

/** Where the cubes' middles stand, from the block's origin, with the block turned `turn`. */
const turnedMiddles = ({ turn }: { turn: Vec3 }): Vec3[] => CUBE_MIDDLES.map((middle) => rotate(quatFromEuler(turn), middle));
/** How tall the block stands turned `turn`. */
const heightOf = ({ turn }: { turn: Vec3 }): number => {
  const heights = turnedMiddles({ turn }).map((middle) => middle[1]);
  return Math.max(...heights) - Math.min(...heights) + CELL;
};
/**
 * The block turned `turn` and set in a cradle, seen square on from far off along the light (`across` 2: right is +z, as
 * the lamp sees it, which is its shadow) or from the front of the room (`across` 0: right is +x, as the player sees it
 * from the front): each square's middle [right, up] in cells, right from the middle of the block's box and up from its
 * lowest face.
 */
const viewOf = ({ turn, across }: { turn: Vec3; across: 0 | 2 }): Point2[] => {
  const middles = turnedMiddles({ turn });
  const lowest = Math.min(...middles.map((middle) => middle[1]));
  const keys = new Set(middles.map((middle) => `${Math.round(middle[across] / CELL * 2) / 2},${Math.round((middle[1] - lowest) / CELL) + 0.5}`));
  return [...keys].map((key) => key.split(',').map(Number) as Point2);
};
/** The two views are the same squares, wherever the box's middle is (a view's squares from its box's corner). */
const sameView = ({ view, other }: { view: Point2[]; other: Point2[] }): boolean => {
  const fromCorner = ({ squares }: { squares: Point2[] }) => {
    const least = Math.min(...squares.map(([right]) => right));
    return new Set(squares.map(([right, up]) => `${right - least},${up}`));
  };
  const first = fromCorner({ squares: view }), second = fromCorner({ squares: other });
  return first.size === second.size && [...first].every((key) => second.has(key));
};

/**
 * A shape drawn as rows of `#` and `.`, top first, seen facing the screen: its squares' middles [right, up] in cells,
 * as viewOf gives them.
 */
const squaresOf = ({ rows }: { rows: string[] }): Point2[] => {
  const width = Math.max(...rows.map((row) => row.length));
  return rows.flatMap((row, index) => [...row].flatMap((mark, column): Point2[] => mark === '#' ? [[column - (width - 1) / 2, rows.length - 1 - index + 0.5]] : []));
};

/**
 * A variant: which of the block's views the screen's shape is, drawn as it is painted (rows from the top, seen facing
 * the screen), and the cradle (from the lamp's end, 0 to 3) whose shadow is that big. The square turn that casts it is
 * worked out from the cubes.
 */
interface View { view: 'face' | 'top' | 'back'; rows: string[]; cradle: number }
const VARIANTS: readonly View[] = [
  { view: 'face', rows: ['#..', '###', '.#.'], cradle: 1 },
  { view: 'top', rows: ['##', '#.', '#.'], cradle: 3 },
  { view: 'back', rows: ['..#', '###', '.#.'], cradle: 0 },
];

/** The square turns whose shadow is the variant's shape. */
const answersOf = ({ rows }: { rows: string[] }): Vec3[] => {
  const shape = squaresOf({ rows });
  return SQUARE_TURNS.filter((turn) => sameView({ view: viewOf({ turn, across: 2 }), other: shape }));
};

/**
 * Why a variant's answer would not do, or null: the shape must be cast by exactly one square turn; the turn must not
 * be one quarter turn or none from how the block lies on its shelf; and the block so
 * turned must not look like the shape from the front of the room, where the player stands, which is the trap.
 */
const answerProblem = ({ rows }: { rows: string[] }): string | null => {
  const answers = answersOf({ rows });
  if (answers.length !== 1) return `${answers.length} turns cast ${rows.join('/')}`;
  if (quatAngle(quatFromEuler(answers[0]), quatFromEuler(KEPT)) < Math.PI / 2 + 1e-6) return `the turn casting ${rows.join('/')} is a quarter turn from how the block lies`;
  if (sameView({ view: viewOf({ turn: answers[0], across: 0 }), other: squaresOf({ rows }) })) return `the block casting ${rows.join('/')} looks like it from the front`;
  return null;
};

/**
 * How far the painted shape is set off the grid its shadow's edges fall on, right and up (metres): too little to see,
 * and enough that no edge of a shadow lies within a float's width of an edge of the shape. Where one did, the screen's
 * overlap (unionOutline, in core/shadows.ts) counted an edge of a sliver left by the cut twice, and the answer's cover
 * read 0.943 where it is 1.
 */
const OFF_GRID = 0.0002;

/**
 * The shape painted on the screen: each square of the variant's shadow, cast from the lamp through its cradle's upright
 * plane, as [right, up] corners in metres from the screen's middle.
 */
const paintedShape = ({ rows, cradle }: { rows: string[]; cradle: number }): Point2[][] => squaresOf({ rows }).map(([right, up]) => {
  const scale = enlarged({ cradle });
  const middleRight = right * CELL * scale + OFF_GRID;
  const middleUp = (CRADLE_TOP + GAP + up * CELL - LAMP_Y) * scale + LAMP_Y - SCREEN_Y + OFF_GRID;
  const half = CELL * scale / 2;
  return [[middleRight - half, middleUp - half], [middleRight + half, middleUp - half], [middleRight + half, middleUp + half], [middleRight - half, middleUp + half]];
});

type PartOptions = NonNullable<Parameters<typeof part.hull>[1]>;
/** A block with square edges, `size` across, its middle at `at`: a hull of its corners (a box is drawn rounded). */
const squareBlock = ({ size, ...options }: { size: Vec3 } & PartOptions): PartDef =>
  part.hull([-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * size[0] / 2, y * size[1] / 2, z * size[2] / 2] as Vec3))), options);

export default defineRoom<View>({
  id: 'shadow-play',
  number: 263,
  title: 'Shadow play',
  group: 'Light and mirrors',
  abilities: ['spatial-cognition'],
  goal: 'Set the block in a cradle so that its shadow fills the shape on the screen.',
  notes: 'The block goes down only in one of the glass cradles, on its shelf, or on the floor. A cradle or the shelf takes it in any of its square turns. A block in your hands casts no shadow; set in a cradle, it does. A carried piece turns about the upright, tilts forward and back about the level line square to where you look, and rolls left and right about where you look.',
  palette: 'sherbet',
  size: SIZE,
  spawn: { at: [-1.0, 2.6], look: [-1.0, 0.95, LIGHT_Z] },
  variants: VARIANTS,
  solution: (view): SolutionStep[] => [
    { take: 'block' },
    { put: 'block', at: [CRADLES_X[view.cradle], CRADLE_TOP, LIGHT_Z], rot: answersOf(view)[0] },
  ],
  build(r, view) {
    const problem = answerProblem(view);
    if (problem) throw new Error(`shadow-play: ${problem}`);

    // The lamp: a bare bulb on a post, at the left, level with the middle of a block standing three cubes tall.
    const lamp = r.lamp({ name: 'lamp', at: [LAMP_X, LAMP_Y, LIGHT_Z] });

    // The screen: a white board on a stand at the right, facing the lamp, the shape painted on it.
    const standBoard = 0.02, screenFoot = SCREEN_Y - SCREEN_SIZE[1] / 2;
    const stand = r.body({
      name: 'screen stand', at: [SCREEN_X, 0, LIGHT_Z], fixed: true, color: STAND_COLOR,
      parts: [
        part.box([standBoard, SCREEN_SIZE[1] + 0.06, SCREEN_SIZE[0] + 0.06], { at: [0.004 + standBoard / 2, SCREEN_Y, 0] }),
        ...[-1, 1].map((side) => part.box([0.04, screenFoot, 0.04], { at: [0.03, screenFoot / 2, side * (SCREEN_SIZE[0] / 2 - 0.05)], color: WOOD_DARK })),
        ...[-1, 1].map((side) => part.box([0.4, 0.03, 0.06], { at: [0.03, 0.015, side * (SCREEN_SIZE[0] / 2 - 0.05)], color: WOOD_DARK })),
      ],
    });
    const screen = r.screen({ name: 'screen', lamp, body: stand, at: [SCREEN_X, SCREEN_Y, LIGHT_Z], facing: [-1, 0, 0], size: SCREEN_SIZE, shape: paintedShape(view) });

    // The table along the light, and on it the glass cradles, each a tray on a stem, which cast no shadow.
    const tableFrom = CRADLES_X[0] - 0.35, tableTo = CRADLES_X[CRADLES_X.length - 1] + 0.35, tableLength = tableTo - tableFrom;
    r.body({
      name: 'table', at: [(tableFrom + tableTo) / 2, 0, LIGHT_Z], fixed: true, color: WOOD,
      parts: [
        part.box([tableLength, 0.04, TABLE_DEPTH], { at: [0, TABLE_TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, TABLE_TOP - 0.04, 0.05], {
          at: [sideX * (tableLength / 2 - 0.06), (TABLE_TOP - 0.04) / 2, sideZ * (TABLE_DEPTH / 2 - 0.05)], color: WOOD_DARK,
        }))),
      ],
    });
    const traySide = 0.34, trayThick = 0.02, stem = CRADLE_TOP - trayThick - TABLE_TOP;
    for (const [index, cradleX] of CRADLES_X.entries()) {
      r.body({
        name: `cradle ${index + 1}`, at: [cradleX, TABLE_TOP, LIGHT_Z], fixed: true, role: 'glass',
        parts: [
          part.box([0.16, stem, 0.16], { at: [0, stem / 2, 0], clear: true }),
          part.box([traySide, trayThick, traySide], { at: [0, stem + trayThick / 2, 0], clear: true }),
        ],
      });
    }

    // The block, kept on its shelf, a small table at the front, which takes it back any way round.
    r.body({
      name: 'shelf', at: [SHELF_X, 0, SHELF_Z], fixed: true, color: WOOD,
      parts: [
        part.box([0.5, 0.04, 0.44], { at: [0, SHELF_TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.04, SHELF_TOP - 0.04, 0.04], {
          at: [sideX * 0.2, (SHELF_TOP - 0.04) / 2, sideZ * 0.17], color: WOOD_DARK,
        }))),
      ],
    });
    const keptAt: Vec3 = [SHELF_X, SHELF_TOP + GAP + heightOf({ turn: KEPT }) / 2, SHELF_Z];
    const block = r.body({
      name: 'block', at: keptAt, rot: KEPT, mass: 4, color: BLOCK_COLOR, carry: true, seatsOnly: true, friction: 0.6, restitution: 0,
      parts: CUBE_MIDDLES.map((middle) => squareBlock({ size: [CELL, CELL, CELL], at: middle })),
    });

    // A seat on the shelf and in each cradle for every square turn, each setting the block so turned centred over the
    // tray, its lowest face just above it, and holding it there: every turn goes in alike, and only the shadow says
    // which is the shape.
    const shelf = { name: 'on the shelf', at: [SHELF_X, SHELF_TOP, SHELF_Z] as Vec3 };
    const places = [shelf, ...CRADLES_X.map((cradleX, cradle) => ({ name: `in cradle ${cradle + 1},`, at: [cradleX, CRADLE_TOP, LIGHT_Z] as Vec3 }))];
    r.turnSeats({
      pieces: [block], places, name: ({ place, index }) => `${place.name} ${index + 1}`,
      at: ({ place, turn }) => [place.at[0], place.at[1] + GAP + heightOf({ turn }) / 2, place.at[2]],
      holding: ({ place, quat }) => place === shelf && quatAngle(quat, quatFromEuler(KEPT)) < 1e-6,
    });

    r.goal(screen.fills({ cover: 0.92, spill: 0.2 }));
  },
});
