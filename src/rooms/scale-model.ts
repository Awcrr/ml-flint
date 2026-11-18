//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scale model: a workshop 7 m square with a stove, a bench, a pillar and a cupboard standing about its middle, and on a
// table against the back wall a model of the room at one tenth, set turned on the table. Two pegs stand on the model's
// floor, and two crates of the same colours stand by the door.
//
// The room. Its floor is laid in tiles 50 cm square, 14 by 14, their joints drawn dark. The four things stand about the
// middle, each on whole tiles and each with a front: the black box stove (one tile, 1.25 m left of the middle and 0.75
// m back) with its door and ember window facing the front of the room and its pipe rising from its back to the
// ceiling; the oak bench (three tiles long, running across the room, behind the stove's row and to the right) with its
// back rail behind it; the round stone pillar, floor to ceiling on a square plinth (one tile, just right of and in front
// of the middle); and the tall mahogany cupboard (two tiles, front to back, at the left front) with its two doors facing
// into the room.
// The door is in the front wall, to the right: a green leaf with two panels, brass knob, in a frame. The red crate
// stands left of it and the blue right, cubes 40 cm, 8 kg. The table stands against the back wall, to the left. The
// robot is only drawn, and nothing is clicked: the room is two takes and two puts.
//
// The model, on the table: a board 74 cm square, its floor the room's at a tenth, tiles 5 cm and all; low walls round
// it (6 cm, cut down so its floor shows), the door standing in its front wall at full height; and the four things, each
// built from the same parts as in the room at a tenth the size, where they stand in the room. It does not show the
// table it stands on, nor the crates. The model is turned on the table about its middle, a quarter, a half or three
// quarters, anticlockwise seen from above. The red and the blue peg (a turned peg 5 cm high) stand on tiles' middles.
//
// The crux: a map as a model of the room, turned from it. A peg's place has to be read against the model's own walls,
// door and furniture, turned back through the model's turn and made ten times as far: counted in tiles, the same count
// on the room's floor. The box: reading the model as the room is seen from where one stands, its far side the back
// wall. The trap: setting a crate where the peg would be if the model were not turned, which is the answer turned by
// the model's turn about the room's middle; in every variant both crates' traps land on bare floor, where a crate goes
// down and nothing opens. The distractor: the colours, which only say which crate goes to which peg.
//
// Variants: how far the model is turned, and where the pegs stand. The room, the model's furniture, the crates, the
// goal and the counts of everything are the same in all three. Places are (x, z) in metres from the room's middle, x
// to the right as one faces the back wall, z toward the front (the door).
//   v0  a quarter turn: the model's left wall is nearest the front of the table, and its door wall is on the right.
//       Red (-1.75, -1.25), the tile diagonally behind the stove's left; blue (2.25, 1.25), open floor right of the
//       pillar, on the third tile from the right wall. Traps: red (-1.25, 1.75), before the cupboard's
//       doors; blue (1.25, -2.25), behind the bench.
//   v1  a half turn: the model's door wall is at its far side, against the back wall. Red (-0.75, 0.75), between the
//       cupboard and the pillar; blue (2.25, -0.75), two tiles in front of the bench and one past its right end. Traps:
//       red (0.75, -0.75); blue (-2.25, 0.75).
//   v2  three quarters: the model's right wall is nearest the front of the table, its door wall on the left. Red (0.75,
//       1.75), two tiles in front of the pillar and one to its right; blue (-0.25, -1.25), between the stove and the
//       bench. Traps: red (-1.75, 0.75), behind the cupboard's back end; blue (1.25, -0.25).
// The six answers stand at least 1.5 m apart, and each at least 1 m from every other variant's traps, so no answer, nor
// a crate set 25 cm off one, opens another variant: each variant's answer on another sets both crates a metre and more
// from where that one's pegs say. The answer turned by a quarter, a half or three quarters about the room's middle (one
// of them the trap, the model's own turn; the other two, the turn misread) opens no variant. A player
// tells the variants apart by looking at the model: which wall its door stands in, where its stove, bench, pillar and
// cupboard stand on the table, and where the pegs are.
//
// The turn reads one way only. The four things differ in shape, height and colour, and each but the pillar has a front
// that shows in the model: the stove's door and ember window, the bench's back rail, the cupboard's doors and knobs. They
// stand at (-1.25, -0.75), (1.25, -1.75), (0.25, 0.75) and (-1.75, 1.5): no quarter, half or three-quarter turn about
// the room's middle brings any of them onto the place where any of the four stood, and the door, in the model too,
// stands in one wall only. So only the model's own turn lays all five over the room.
//
// No outline. The goal is worked out from where things stand (standsForPeg), so the room draws no ghost and nothing on
// the floor marks the spot: the pegs on the model are the only sign of it. A hint, at a put, lights an amber copy of the
// crate where the room's own solution set it down, on the answer tile's middle, and says "Put it where the lit copy is"
// (the copy is the solution's put, played out of sight, src/play/solution.ts); the solution seen from above shows the
// same copy while the crate is carried. Both show the answer, as any hint does: nothing about how it was read.
//
// Choices:
//   1. The floor is laid in tiles, in the room and in the model, and the pegs stand on tiles' middles. A 20 cm
//      tolerance is 2 cm on the model; by eye alone, from a model 70 cm across, that is a guess, and a player who
//      read the turn right would still miss. Counted in tiles, a crate set square inside its tile is within 7 cm. The
//      grid is square, so it says nothing about the turn: the furniture and the door do. The goal takes 25 cm,
//      half a tile: a crate with its middle on the answer tile counts, but near the tile's corners.
//   2. The model shows the room's walls and its door, as a model of a room does, besides the four things; the
//      insight reads the model against its own walls. The shell draws no door, so the room has one, drawn: a fixed body
//      against the front wall that does nothing.
//   3. The model leaves out the table and the crates, and the room has no rug or plants: the room and the model show the
//      same things. The table stands against the back wall, so a player looks at the model from its front or its sides,
//      never from behind it: in v1 no side lines the model up with the room.
//   4. The quarter turn is anticlockwise seen from above (the model's left wall toward the player at the table's
//      front); the half and three-quarter turns are the other two variants.
//   5. The pegs are bodies of their own, fixed on the model's floor, and the goal reads where they and the model stand,
//      so it holds whatever the variant's numbers say.
//
// How it is built:
// - Each of the four things, and the door, is one list of parts about where it stands (a Furnishing). The room builds it
//   as a fixed body there; the model takes the same parts at a tenth the size about the room's middle (modelPart), drawn
//   only, so the model is the room at a tenth part for part. A part under 12 mm across at that size is drawn without
//   its ink line, which would swamp it.
// - The model is one fixed body on the table, its origin the middle of its floor (MODEL_AT), turned by the variant; only
//   its board is solid. The pegs stand at MODEL_AT plus the answer at a tenth, turned by the model's turn.
// - The goal: for each crate, the peg's offset from the model's origin, turned back by the model's rotation and made ten
//   times as long, is a place on the room's floor; the crate, not carried, stands with its middle within 25 cm of it
//   sideways and 15 to 25 cm up (on the floor). Both for a second.
// - The crates are seat-only with no seat anywhere, so they go down only flat on the room's own floor: never on the
//   bench, the stove, the table, the model or each other. Aimed elsewhere, the note under
//   the crosshair says "It goes only in its place, or on the floor" (src/play/hud.ts), which is the engine's wording.
// - The tile lines are drawn only, a fixed body with no solid part: 2.2 cm wide and 2 mm proud in the room, 2.5 mm and
//   0.8 mm in the model. A put aimed at a line goes down on the floor under it, since the engine's floor test is a ray
//   against solids.
// - Each variant's solution opens it, the crates resting at the answers; each variant's answer on the others leaves
//   them shut. Each variant's answer turned by a quarter, a half or three quarters about the room's middle opens no
//   variant (in v0 the three-quarter turn sets the red crate into the bench, and is refused). The red crate set 24 cm
//   off its answer, straight across the room or on the diagonal, opens the room; 26 cm, not.
// - A hint at each step of the solution, from the room at rest: take the lit piece, then put it where the lit copy is,
//   the copy on the answer, for each crate in every variant.
// - A player can make every put of the solution, and takes back a crate set down anywhere on the floor.
//
// A player who has solved one variant knows the trick, not the answer: the pegs move.
//
// Each variant's answer pair turned a quarter, a half and three quarters, colours as given and swapped, set off by up
// to 30 cm in any direction, opens only its own variant and only within 19 cm; no turn or mirror image of any pair
// comes within 50 cm of another variant's answer on both crates. A crate set down anywhere on the floor never moves
// more than a centimetre as it settles, so none slips into its circle off the furniture. Also known,
// and left:
// - Standing at the table's right end facing left in v0 (about x -1.1, z -3.0), or at its left end facing right in v2,
//   the model's door wall is nearest and it reads as the room does, unturned. In v1 that place is behind the table, out
//   of reach. It still takes the insight: the model's front found by its door, its far wall mapped to the room's back,
//   a walk in place of a turn in the head.
// - v0's red answer stands tight against the stove's back-left corner: the crate is refused 13 cm or more along the
//   diagonal toward the stove, so part of its 25 cm circle cannot be used.
// - v0's answer pair is nearly symmetric through the room's middle: turned a half with the colours swapped, both crates
//   land 0.5 m from v0's answers. Shut, but the nearest any wrong reading comes.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { add, quatConj, quatFromEuler, rotate, scale, sub, type Vec3 } from '../core/math.ts';
import type { Check, PartDef, Shape, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

/** The room is ROOM metres square and HEIGHT high; its floor is drawn in tiles TILE across. */
const ROOM = 7, HEIGHT = 3, TILE = 0.5;
/** The model is the room at this scale. */
const SCALE = 0.1;
/** How near a crate's middle must stand to where its peg says, sideways (metres). */
const WITHIN = 0.25;
/** A crate is a cube this big. */
const CRATE = 0.4;

const IRON = '#3b3a3f', OAK = '#c4955a', STONE = '#b8ad9b', MAHOGANY = '#8b5a43', BRASS = '#c99a45';
const DOOR_GREEN = '#3e6b4f', LINE = '#6f604b', FLOOR = '#8e7c62', MODEL_WALL = '#ddd3c2', TABLE_WOOD = '#6e5038';
const RED = '#c4473b', RED_BATTEN = '#963127', BLUE = '#3f6fb8', BLUE_BATTEN = '#2b4f8c';

/** A thing in the room that the model shows too: where it stands on the floor, its colour and its parts about there. */
interface Furnishing { name: string; at: Vec3; color: string; parts: PartDef[] }

/** A box stove on four legs, its door facing the front of the room (+z), its pipe rising from the back to the ceiling. */
const STOVE: Furnishing = {
  name: 'stove', at: [-1.25, 0, -0.75], color: IRON,
  parts: [
    ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, 0.1, 0.05], { at: [sideX * 0.19, 0.05, sideZ * 0.16] }))),
    part.box([0.46, 0.46, 0.4], { at: [0, 0.33, 0] }),
    part.box([0.5, 0.03, 0.44], { at: [0, 0.575, 0] }),
    part.cylinder(0.06, HEIGHT - 0.59, { at: [0, 0.59 + (HEIGHT - 0.59) / 2, -0.1] }),
    part.cylinder(0.08, 0.06, { at: [0, 0.62, -0.1], visualOnly: true }),
    part.box([0.26, 0.22, 0.02], { at: [0, 0.32, 0.205], color: '#29282c', visualOnly: true }),
    part.box([0.16, 0.06, 0.006], { at: [0, 0.36, 0.217], color: '#e0793a', visualOnly: true, unlined: true }),
    part.box([0.025, 0.07, 0.025], { at: [0.1, 0.3, 0.225], color: BRASS, visualOnly: true }),
  ],
};

/** A bench along the room, its seat facing the front (+z) and its back rail behind (-z). */
const BENCH: Furnishing = {
  name: 'bench', at: [1.25, 0, -1.75], color: OAK,
  parts: [
    ...[-1, 1].map((side) => part.box([0.05, 0.42, 0.34], { at: [side * 0.62, 0.21, 0.02] })),
    part.box([1.44, 0.05, 0.36], { at: [0, 0.445, 0.02] }),
    part.box([1.2, 0.05, 0.04], { at: [0, 0.12, 0.02] }),
    ...[-1, 1].map((side) => part.box([0.05, 0.42, 0.04], { at: [side * 0.62, 0.68, -0.17] })),
    part.box([1.44, 0.14, 0.03], { at: [0, 0.82, -0.17] }),
  ],
};

/** A round stone pillar from floor to ceiling, on a square plinth under a square capital. */
const PILLAR: Furnishing = {
  name: 'pillar', at: [0.25, 0, 0.75], color: STONE,
  parts: [
    part.box([0.42, 0.14, 0.42], { at: [0, 0.07, 0] }),
    part.cylinder(0.15, HEIGHT - 0.28, { at: [0, HEIGHT / 2, 0] }),
    part.box([0.42, 0.14, 0.42], { at: [0, HEIGHT - 0.07, 0] }),
  ],
};

/** A tall cupboard, its two doors facing into the room (+x). */
const CUPBOARD: Furnishing = {
  name: 'cupboard', at: [-1.75, 0, 1.5], color: MAHOGANY,
  parts: [
    part.box([0.42, 0.08, 0.92], { at: [0, 0.04, 0] }),
    part.box([0.44, 1.78, 0.94], { at: [0, 0.97, 0] }),
    part.box([0.48, 0.06, 0.98], { at: [-0.01, 1.89, 0] }),
    ...[-1, 1].map((side) => part.box([0.015, 1.56, 0.43], { at: [0.2275, 0.98, side * 0.225], color: '#a0694e', visualOnly: true })),
    ...[-1, 1].map((side) => part.ball(0.022, { at: [0.25, 1.0, side * 0.04], color: BRASS, visualOnly: true })),
  ],
};

/** The door, in the front wall (z = +3.5) to the right: a green leaf with two panels in a frame. */
const DOOR: Furnishing = {
  name: 'door', at: [2.25, 0, ROOM / 2], color: DOOR_GREEN,
  parts: [
    part.box([0.86, 2.0, 0.04], { at: [0, 1.0, -0.02] }),
    ...[0.55, 1.45].map((y) => part.box([0.6, 0.7, 0.01], { at: [0, y, -0.044], color: '#335a42', visualOnly: true })),
    ...[-1, 1].map((side) => part.box([0.08, 2.08, 0.03], { at: [side * 0.47, 1.04, -0.015], color: '#7d6c58' })),
    part.box([1.02, 0.08, 0.03], { at: [0, 2.08, -0.015], color: '#7d6c58' }),
    part.ball(0.035, { at: [-0.33, 1.0, -0.07], color: BRASS, visualOnly: true }),
  ],
};

const FURNISHINGS = [STOVE, BENCH, PILLAR, CUPBOARD];

/** The table the model stands on, against the back wall to the left, and the model's middle on it. */
const TABLE_AT: Vec3 = [-2.0, 0, -ROOM / 2 + 0.48];
const TABLE_TOP = 0.78;
const MODEL_BASE = 0.025;
/** The model's origin: the middle of its floor, where the room's is, one tenth the size. */
const MODEL_AT: Vec3 = [TABLE_AT[0], TABLE_TOP + MODEL_BASE, TABLE_AT[2]];

/** A version of the room: how far the model is turned on its table (degrees about the vertical), and where in the room each peg says. */
interface Variant { turn: number; red: [number, number]; blue: [number, number] }
// Each peg stands on a tile's middle. The trap, each peg read as it is seen from the table as if the model were not
// turned, is the answer turned by as much about the room's middle; it lands on bare floor in every variant.
const VARIANTS: Variant[] = [
  { turn: 90, red: [-1.75, -1.25], blue: [2.25, 1.25] },
  { turn: 180, red: [-0.75, 0.75], blue: [2.25, -0.75] },
  { turn: 270, red: [0.75, 1.75], blue: [-0.25, -1.25] },
];

/** The same shape `factor` times as big, and its largest measure at that size (metres). */
function scaledShape({ shape, factor }: { shape: Shape; factor: number }): { shape: Shape; largest: number } {
  switch (shape.kind) {
    case 'box': return { shape: { kind: 'box', size: scale(shape.size, factor) }, largest: Math.max(...shape.size) * factor };
    case 'cylinder': return { shape: { kind: 'cylinder', radius: shape.radius * factor, height: shape.height * factor }, largest: Math.max(2 * shape.radius, shape.height) * factor };
    case 'ball': return { shape: { kind: 'ball', radius: shape.radius * factor }, largest: 2 * shape.radius * factor };
    default: throw new Error(`the model has no ${shape.kind} parts`);
  }
}

/**
 * A part of a thing in the room as the model has it: one tenth the size, where the thing stands in the room scaled down
 * to the model's floor, drawn only. A part too small at that size to take an ink line is drawn without one.
 */
function modelPart({ thing, piece }: { thing: Furnishing; piece: PartDef }): PartDef {
  const { shape, largest } = scaledShape({ shape: piece.shape, factor: SCALE });
  return {
    ...piece, shape, at: scale(add(thing.at, piece.at), SCALE), color: piece.color ?? thing.color, visualOnly: true,
    unlined: piece.unlined || largest < 0.012,
  };
}

/** Lines along the tiles' edges across a floor `size` square, `width` wide, standing `height` proud of it at `level`. */
function tileLines({ size, tile, width, height, level }: { size: number; tile: number; width: number; height: number; level: number }): PartDef[] {
  const count = Math.round(size / tile) - 1;
  const offsets = Array.from({ length: count }, (_, index) => (index + 1) * tile - size / 2);
  return offsets.flatMap((offset) => [
    part.box([size, height, width], { at: [0, level + height / 2, offset], color: LINE, visualOnly: true, unlined: true }),
    part.box([width, height, size], { at: [offset, level + height / 2, 0], color: LINE, visualOnly: true, unlined: true }),
  ]);
}

/** A crate: a cube with a batten round each edge of its sides. */
function crateParts({ batten }: { batten: string }): PartDef[] {
  const half = CRATE / 2, thick = 0.05, out = half + 0.004 - thick / 2;
  return [
    part.box([CRATE, CRATE, CRATE]),
    ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([thick, CRATE + 0.006, thick], { at: [sideX * out, 0, sideZ * out], color: batten, visualOnly: true }))),
    ...[-1, 1].flatMap((sideY) => [-1, 1].flatMap((side) => [
      part.box([CRATE - 2 * thick, thick, thick], { at: [0, sideY * out, side * out], color: batten, visualOnly: true }),
      part.box([thick, thick, CRATE - 2 * thick], { at: [side * out, sideY * out, 0], color: batten, visualOnly: true }),
    ])),
  ];
}

export default defineRoom<Variant>({
  id: 'scale-model',
  number: 247,
  title: 'Scale model',
  group: 'Maps and models',
  abilities: ['spatial-cognition', 'memory', 'quantitative-reasoning'],
  goal: "Set the red crate where the model's red peg stands, and the blue crate where its blue peg stands.",
  notes: 'The model on the table is this room at a tenth of its size, with the same four things in it and its door. The crates go down only on the floor.',
  palette: 'workshop',
  size: [ROOM, HEIGHT, ROOM],
  spawn: { at: [2.7, 2.6], look: [-1.2, 0.6, -1.4] },
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    { take: 'red crate' }, { put: 'red crate', at: [variant.red[0], 0, variant.red[1]] },
    { take: 'blue crate' }, { put: 'blue crate', at: [variant.blue[0], 0, variant.blue[1]] },
  ],
  build(r, variant) {
    // The room's floor in tiles, and the four things standing on it, and the door.
    r.body({ name: 'floor lines', at: [0, 0, 0], fixed: true, parts: tileLines({ size: ROOM, tile: TILE, width: 0.022, height: 0.002, level: 0 }) });
    for (const thing of [...FURNISHINGS, DOOR]) r.body({ name: thing.name, at: thing.at, fixed: true, color: thing.color, parts: thing.parts });

    // The table, against the back wall.
    r.body({
      name: 'table', at: TABLE_AT, fixed: true, color: TABLE_WOOD,
      parts: [
        part.box([1.0, 0.04, 0.9], { at: [0, TABLE_TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.06, TABLE_TOP - 0.04, 0.06], { at: [sideX * 0.45, (TABLE_TOP - 0.04) / 2, sideZ * 0.39] }))),
        part.box([0.84, 0.08, 0.02], { at: [0, TABLE_TOP - 0.08, 0.42], visualOnly: true }),
      ],
    });

    // The model: a board with the room's floor on it in tiles, low walls round it with the door standing in the front
    // one, and the four things, each a tenth the size, where they stand in the room. Turned on the table by the variant.
    const doorGap = DOOR.parts[0].shape.kind === 'box' ? DOOR.parts[0].shape.size[0] * SCALE : 0;
    const doorX = DOOR.at[0] * SCALE, inside = (ROOM / 2) * SCALE, wallThick = 0.01, wallHigh = 0.06;
    const wall = ({ from, to, z }: { from: number; to: number; z: number }) =>
      part.box([to - from, wallHigh, wallThick], { at: [(from + to) / 2, wallHigh / 2, z], color: MODEL_WALL, visualOnly: true });
    const edge = inside + wallThick;
    r.body({
      name: 'model', at: MODEL_AT, rot: [0, variant.turn, 0], fixed: true, color: FLOOR,
      parts: [
        part.box([2 * edge, MODEL_BASE, 2 * edge], { at: [0, -MODEL_BASE / 2, 0] }),
        ...tileLines({ size: ROOM * SCALE, tile: TILE * SCALE, width: 0.0025, height: 0.0008, level: 0 }),
        // The back wall and the two side walls, whole; the front wall either side of the door.
        wall({ from: -edge, to: edge, z: -inside - wallThick / 2 }),
        part.box([wallThick, wallHigh, 2 * edge], { at: [-inside - wallThick / 2, wallHigh / 2, 0], color: MODEL_WALL, visualOnly: true }),
        part.box([wallThick, wallHigh, 2 * edge], { at: [inside + wallThick / 2, wallHigh / 2, 0], color: MODEL_WALL, visualOnly: true }),
        wall({ from: -edge, to: doorX - doorGap / 2, z: inside + wallThick / 2 }),
        wall({ from: doorX + doorGap / 2, to: edge, z: inside + wallThick / 2 }),
        ...[...FURNISHINGS, DOOR].flatMap((thing) => thing.parts.map((piece) => modelPart({ thing, piece }))),
      ],
    });

    // The pegs, standing on the model's floor where the variant's answers are, scaled down and turned with the model.
    const modelTurn = quatFromEuler([0, variant.turn, 0]);
    const peg = ({ name, at, color }: { name: string; at: [number, number]; color: string }): BodyRef => r.body({
      name, at: add(MODEL_AT, rotate(modelTurn, [at[0] * SCALE, 0, at[1] * SCALE])), fixed: true, color,
      parts: [part.cylinder(0.011, 0.03, { at: [0, 0.015, 0] }), part.ball(0.014, { at: [0, 0.036, 0] })],
    });
    const redPeg = peg({ name: 'red peg', at: variant.red, color: RED });
    const bluePeg = peg({ name: 'blue peg', at: variant.blue, color: BLUE });

    // The crates, by the door, one either side of it.
    const crate = ({ name, at, color, batten }: { name: string; at: [number, number]; color: string; batten: string }): BodyRef =>
      r.body({ name, at: [at[0], CRATE / 2, at[1]], mass: 8, carry: true, seatsOnly: true, color, parts: crateParts({ batten }) });
    const redCrate = crate({ name: 'red crate', at: [1.25, 3.1], color: RED, batten: RED_BATTEN });
    const blueCrate = crate({ name: 'blue crate', at: [3.05, 3.1], color: BLUE, batten: BLUE_BATTEN });

    // A crate stands where its peg says: the peg's place on the model's floor, turned back as the model is turned and
    // made ten times as far from the model's middle, is a place on the room's floor, and the crate stands on the floor
    // with its middle within WITHIN of it. Read from where the model and the peg stand, not from the variant.
    const standsForPeg = ({ crateBody, pegBody }: { crateBody: BodyRef; pegBody: BodyRef }): Check => (sim) => {
      if (sim.held() === crateBody.id) return false;
      const model = sim.position('model');
      const inModel = rotate(quatConj(sim.rotation('model')), sub(sim.position(pegBody.id), model));
      const target = scale(inModel, 1 / SCALE);
      const at = sim.position(crateBody.id);
      return trig.hypot(at[0] - target[0], at[2] - target[2]) <= WITHIN && Math.abs(at[1] - CRATE / 2) <= 0.05;
    };
    r.goal(standsForPeg({ crateBody: redCrate, pegBody: redPeg }), standsForPeg({ crateBody: blueCrate, pegBody: bluePeg }));
  },
});
