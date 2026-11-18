//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Moulds and castings (mirror-twins): a workshop bench with a cast-iron mould at each end, square blocks each with a
// cavity cut into its top, and on a rack between them two castings of five cubes, one the mirror image of the other.
//
// The castings are five 10 cm cubes painted red, 8 kg each: a T of four lying flat (a row of three, a stem out of the
// row's middle) and a fifth cube standing on one end of the row. Seen from above with its stem toward you, the left-hand
// casting has its raised cube on the left end of the row, the right-hand one on the right. No turn brings one onto the
// other (of the 24 square turns), and no turn but the null one brings either onto itself, so each fits one mould one
// way. They lie on a wooden board in the middle of the bench, one on each half: the left half lays a casting flat, on
// its T of four with the raised cube up, the right half on its back, on its row and raised cube with the stem up, each
// turned its own way in each variant, so they look like one piece lying two ways. Either half takes either casting,
// laid as that half lays it, and a casting's own half takes it back however it is carried, lying as it started. A
// casting goes down only on the rack, on a mould, or on the room's floor.
//
// The moulds are iron blocks 44 cm square and 26 cm tall. Each has a cavity open at its top: the shape of one casting
// sitting in it, 6 mm clear all round, the casting's top face flush with the block's. A dark band round the mouth and ink
// lines along the cavity's inside creases show its outline and its depths. The left mould is cut to the left-hand
// casting, the right mould to the right-hand one, each a way round the variant gives (below). Put on a mould, a casting
// is set on the mould's mouth turned as it is carried, squared to the turn square to the mould within 20 degrees: if
// that way round fills the cavity it sinks into it; any other way round, and the twin any way round, it stays on the
// mouth, square, until taken off again.
// Its pale copy shows it on the mouth at every square turn, either casting, so only a put shows whether it goes in.
//
// How a mould takes its casting and refuses the twin (the seats are `r.turnSeats`'s, which Rotated copy, Key and lock,
// Gauge plate, Light sheet and Shadow play make too):
// - The mould is a fixed body of its own: the block less the cavity, cut into square-edged blocks (9 or 10; `boxesOf`).
//   The cavity is the casting's five cubes as they sit in it, each grown 6 mm every way (their union is 6 mm clear of
//   every face, edge and inside corner). It must be one its casting goes straight down into: above each of its cubes
//   another, or the open top (the build throws otherwise). Of each casting's 24 turns, 8 go straight down two cubes deep.
// - Over the mouth, for each casting and each of the 24 turns square to the mould, a seat holding it there ('weld'),
//   its origin (the middle of its box) centred over the cavity's middle with its lowest face 2 mm above the mould's top
//   (`mouthPose`): where it would rest if it did not go in. 48 seats a mould.
// - For the one way round of the 48 whose five cubes, set at the cavity's middle, are the cavity's five (`fillsCavity`;
//   the build throws unless exactly one does), a 49th seat at the same pose (`letGo`), made just before that turn's
//   holding seat, letting the casting go only within 1 degree of the turn. The sim (seatsNear's stable sort) and a
//   player's put (seatsAimedAt) take the first made, so square at that turn the casting is let go there, and drops in;
//   15 degrees off it, only the holding seat takes it, and holds it on the mouth square.
// - The casting sinks, its linear damping 30 (0.33 m/s at most): falling faster, its bottom edges would meet the
//   mouth's top edges early, across the clearance, as the engine sees contacts coming, and it would be turned aside and
//   wedge. Undamped, the drop goes home from the seat's own pose every time, but jogs up to 2 mm and 0.6 degrees off it
//   as it is let go, and may wedge; damped so, it seldom wedges, landing within 0.7 degrees of square on the cavity's
//   floor.
// - The goal is a zone 3 cm across (look 'none') at the cavity's middle holding the mould's casting: its origin can be
//   there only if it went in. A 'rest' seat does not count a piece as held once it is more than 12 cm off the seat's
//   point, as a casting that has sunk into its cavity is, so the seat's `holds` would not do.
// - `accepts` is the only way to give each casting its own 24 seats, and here it is not hidden logic: each seat models
//   that casting's own fit, worked out from the cavity's cells, as Gauge plate's seats model which turn passes its
//   opening, and what a player sees is what the iron would do. The twin rests on the mouth because none of its turns
//   fills the cavity (it fills 4 of the 5 cells at most); the right casting turned wrong rests there because that turn
//   does not fill it. The one seat that lets a casting in takes it only within a degree of its turn, inside the cavity's
//   slack, so it lets in nothing the walls would not. A plain seat that compares only the turn and takes either casting
//   would let the twin in at the answer's turn.
// - The cavity's slack, measured with a 'keep' seat at the cavity's middle that takes a casting only where Sim.clear
//   finds it overlapping no iron: 1.9 to 4.6 degrees off the fitting turn, by the axis turned about (2.3 to 3.5 about the
//   mould's own three).
// - Why not that 'keep' seat: it refuses every turn but the fitting one, so the pale copy over a mould would be red at
//   every turn but that one, and since turning a carried piece is free, a player (or an agent, with the shifted piece
//   tokens) would find the fitting turn, and that the twin fits nowhere, by a free tour of 23 quarter turns, never
//   turning anything in the mind. Here the copy sits on the mouth at every square turn, both castings, every variant,
//   none red, the copy's middle 0.20 m above the cavity's middle for each of the 16 turns two cubes tall, 0.25 m for
//   the 8 three tall. Carried 30 or 45 degrees off every square turn of a mould, as at any turn square
//   to the room over a mould turned 45 degrees, the copy is red, which says nothing of which turn goes in.
// - Of the six chiral pairs of pentacubes, four have no turn onto themselves (so exactly one turn fits); for every turn
//   of those that goes straight down, the twin fills 4 of the cavity's 5 cells at most, at any turn and shift. This
//   pair, a T and which end of it has the cube, is the most readable of the four.
//
// The crux is handedness, then mental rotation. Which mould is a casting's is a decision about which hand it is, and the
// turn that brings it to its mould's cavity is a turn in three dimensions (stood on its stem, or turned over, and then
// round). The trap: the two look like one piece lying two ways, so a player takes the casting nearer a
// mould to it and turns it every way; no turn goes in, and each try costs a put and a take. The distractors: one turn
// of the twin would put 4 of its cubes in the other mould's cavity cells and the fifth in the iron, another turn 3; and
// the twin turned over shows the T mouth from above exactly (v0 and v1's right mould, v2's left), its pocket cube under
// the wrong end of the row.
//
// Variants: how the moulds stand and how their cavities are cut, which casting lies on which half of the rack, and how
// each half lays it. The castings, the moulds' blocks, the rack and the goal are the same in all three. The answers, as
// a body's rot, left mould then right, and each casting's key: the turn from how it lies to its answer.
//   v0  square to the room. The left mould cut to the left-hand casting stood on its stem: its mouth an L of four (a row
//       of three across the block, one square in front of the row's left end), a pocket a cube deeper under the row's
//       middle. The right mould cut to the right-hand casting turned over and a quarter round: its mouth a T of four (a
//       row of three running front to back, the stem to the right), a pocket under the row's front end. On the rack's
//       left half the right-hand casting, flat, its row running front to back, the stem to the left, the raised cube on
//       the row's front end; on the right half the left-hand one on its back, its row across, the raised cube lying
//       toward the player off the row's right end. So each casting's nearer mould is the wrong one. Answers [90, 0, 0]
//       and [180, 90, 0]; keys of 2 and 2 quarter turns.
//   v1  v0's moulds both turned 45 degrees about the upright, anticlockwise seen from above. On the left half the
//       left-hand casting, flat, its row front to back, the stem to the left, the raised cube on the row's back end; on
//       the right half the right-hand one on its back, its row front to back, the raised cube lying left of the row's
//       back end. So the nearer mould is the right one. Answers [90, 0, -45] and [180, 45, 0]; keys of 2 and 2 quarter
//       turns, each with three 15 degree turns about the upright as well.
//   v2  square to the room, each cavity cut a quarter tilt over from v0's. The left mould to the left-hand casting
//       turned over: its mouth a T of four (a row of three across the front of the block, the stem toward the back), a
//       pocket under the row's left end. The right mould to the right-hand casting stood on its stem: its mouth an L of
//       four (a row of three running front to back, one square left of its front end), a pocket under the row's middle.
//       On the left half the right-hand casting, flat, its row front to back, the stem to the right, the raised cube on
//       the row's back end; on the right half the left-hand one on its back, its row front to back, the raised cube
//       lying right of the row's back end. Answers [180, 0, 0] and [90, 0, 90] (as poses, v0's with one more quarter turn
//       about a level line, the left a tilt about the room's x, the right a roll about its z); keys of 2 and 3 quarter
//       turns.
// No variant's keys carry to another's. Were each half to lay its casting the same way in every variant, v1's keys
// would be v0's but for the forced 45 degree stance, and v2's v0's with one quarter turn more, so a player who knew v0
// would solve v1 with no mental rotation and v2 in a few tries. So the castings lie differently in each variant.
// Measured from the room as built (each casting's rot on the rack, the solution's put), the angle between every two
// keys of different variants, either casting, the least over taking off a 45 degree turn about the upright before,
// after or both where two variants' stances differ (degrees):
//                  v0 L   v0 R   v1 L   v1 R   v2 L   v2 R
//         v0 L       -      -    98.4   98.4   120    180
//         v0 R       -      -    98.4   98.4   120    180
//         v1 L     98.4   98.4     -      -    148.6  148.6
//         v1 R     98.4   98.4     -      -    135    148.6
//         v2 L     120    120    148.6  135      -      -
//         v2 R     180    180    148.6  148.6    -      -
// So no key is the same turn as, or within a quarter turn of, another variant's for either casting: no variant's key
// sequence fits any casting of another. Each key needs 2 quarter turns at least (v2's right-hand 3), the stance taken
// off; the room's build throws if any of this fails (`keysApart`). Told apart
// by the moulds' stance, their mouths' outlines and how the castings lie, in plain sight. No answer opens another:
// each mould lets in one turn only, and each variant's is another (on the other variants an answer is held on the
// mouth, or, carried 45 degrees off a mould, refused).
//
// How it is built:
// - The mould's blocks are hulls drawn without their ink lines, as Gauge plate's plate is: lined, every seam between two
//   blocks would be inked across the faces. Instead, 4 mm ink bars, drawn only, run along the block's outer edges and the
//   cavity's creases (an edge of the cubes' grid with one, three, or two facing of its four cells open, moved off the
//   grid by the clearance toward the iron); the mouth's rim is the band. Each bar runs 6 mm past both ends of its edge,
//   to meet the next round a corner; where a crease meets another end-on, that shows as a small tick (at the pockets'
//   back corners).
// - The rack's halves are plain seats on the rack (weld, accepts both, 20 degree tolerance), each at the variant's turn
//   for that half, so a casting set back on either lies square as that half lays it, and is carried on exact square
//   turns when taken again. A casting's own half, the seat it started in, takes it back however it is carried and lays
//   it as it started, as every such seat does (see Sim.fitted). It lies as it started, a pose the rack gave already, so
//   no key gets shorter: from either half's pose, each variant's answer for either casting is 120 degrees or more away,
//   two quarter turns or more.
// - Over each mould, only the mould's own casting at its turn sinks in; every other put, square to the mould or 15
//   degrees off, stays on the mouth, square to within 0.5 degrees and within 3 mm of where it was set, cannot be
//   nudged (a seat-only piece is never pushed about, and a welded one never moves), and can be taken off again.
// - The floor (seatsOnly true, as every seat-only piece may go there): set down at each of the 24 square turns, a
//   casting stays as set at 20 (0.06 degrees off square at most, so it still goes into its mould from there, within the
//   seat's degree); turned over onto its raised cube (4 turns), it leans on that cube and the row's far end, 26.6
//   degrees off square. Taken up so, one tilt or roll of 15 degrees brings it within 20 degrees of a square turn, where
//   every square mould's mouth takes it and sets it square (a 45 degree mould's after three turns), and the rack once
//   it is within 20 degrees of how a half lays it; it goes
//   into its own mould only if a run of free turns brings it within a degree of the fitting turn, and then square, as
//   the walls would take it: none of 6 or fewer about the axes a player turns it about, and 6 to 9 about any of its own
//   axes.
// - v2's answers are square to the room, as v0's; v1's need 45 degrees. Every put
//   of each answer can be made by a player, and a casting set on the floor taken back.
// - The cavities read from beside a mould (from the spawn only their mouths), and the solved castings sit flush in
//   their mouths.
//
// Choices:
// 1) The title is "Moulds and castings", not "Mirror twins": the rules have a title name the scene, never the trick, and
//    "mirror twins", the id, is the insight itself.
// 2) A casting may also go down on the floor, as the engine lets every seat-only piece; see the floor above. 'strict'
//    would close that, at the cost of a player's being able to set one down anywhere but the rack.
// 3) The shape: the T and cube, chosen of the four chiral pentacubes with no turn onto themselves.
//    The two moulds are cut to different turns (stood on its stem, turned over), not mirror images of each other, so
//    solving one does not hand over the other by reflection.
// 4) The 45 degree variant turns both moulds the same way. The castings swap halves between variants, with one
//    arrangement in two variants (there are three variants and two arrangements), and lie differently
//    in each, so that no variant's keys carry to another's (above).
// 5) Not a 'keep' seat, which tells the fitting turn for free (above), but a seat for each casting at each turn
//    square to the mould, setting it on the mouth, and one more letting the one that fills the cavity sink in.
// 6) v2's moulds stand upright with their cavities cut a quarter tilt over, not laid on their sides with their mouths
//    toward the player. A put sets a casting on the mouth, and from a mouth facing the player nothing but a push would
//    carry it into a level cavity; tipped back part way so it might slide in (turned 75, 60 or 45 degrees about the
//    room's x, not 90), a casting set on the mouth would fall off its lower rim, but for one of two at
//    45. Cut over, the cavities keep the variant's idea (its answer poses v0's with a quarter tilt more), and the left
//    one its answer; how the castings lie keeps its keys far from v0's.
//
// The pale copy is offered at every square turn, both castings, every variant, its pose and shadow the same for every
// turn of one height (0.102 m over the mouth two cubes tall, 0.152 three); the fitting seat takes its turn 0.9 degrees
// off and not 1.1. A put of the other casting onto a held casting is refused, and a held casting does not move. Every
// key goes in carried exactly, as a person or as agent tokens; no key or one-press near miss on another variant's
// castings comes within 20 degrees of a fit. A casting toppled on the floor (26.57 degrees) comes no nearer than 3.43
// degrees in five presses, so it needs a squaring put and take first. Also known, and left:
// - The copy is a free picture to match against the mouth. Of the 48 (casting by turn), 2 show an L mouth's outline
//   from above and 4 a T mouth's, and the fit is the one whose low cube hangs over the pocket: found by turning in the
//   hand and looking, at no cost in actions, as any carried piece may be, but not told by the copy. The twin shows
//   an L mouth's outline too (v0's left mould, the right-hand casting's turn 21), not only the T's.
// - In v0 both castings' keys are the same turn, a half roll about the line of sight, so the first gives the second
//   away.
// - A casting carried 1 to 20 degrees off its fit is shown square at the fitting turn but held on the mouth; taken
//   back, it comes up square, and the same put drops it in. In v1, four 15-degree turns about the upright in place of
//   three do this: the copy looks right, the put holds it, the take squares it.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { add, eulerOf, quatAngle, quatConj, quatFromEuler, quatMul, rotate, type Quat, type Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const CELL = 0.1; // each casting is five 10 cm cubes
const CLEARANCE = 0.006; // a mould's cavity stands this far clear of its casting all round
const GAP = 0.002; // set on a mould's mouth, a casting's lowest face stands this far above the mould's top
// The most a casting may be carried off its fitting turn and still be let into the cavity (degrees): less than the
// least the cavity's clearance lets it go in turned (1.9 degrees), so the seat lets in nothing the iron would not.
const FIT_TOLERANCE = 1;
// How damped a casting's fall is: it sinks into its cavity no faster than 0.33 m/s. Falling faster, it meets the mouth's
// edges early, across the clearance, as the engine sees contacts coming, and is turned aside and wedges.
const SINKING = 30;
const SIZE: Vec3 = [5, 2.6, 4.4];

/** Which of the twins: seen from above with its stem toward you, the left-hand casting has its raised cube on the left. */
type Hand = 'left-hand' | 'right-hand';
const HANDS: Hand[] = ['left-hand', 'right-hand'];
const castingName = ({ hand }: { hand: Hand }): string => `${hand} casting`;

/**
 * The left-hand casting's cubes, [x, y, z] on a 10 cm grid, as it lies unturned: a T of four lying flat, its row of three
 * along x and its stem toward +z, and a fifth cube standing on the row's -x end.
 */
const LEFT_HAND_CELLS: Vec3[] = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 0, 1], [0, 1, 0]];
/** The right-hand casting: the left-hand one seen in a mirror square to x. No turn brings one onto the other. */
const RIGHT_HAND_CELLS: Vec3[] = LEFT_HAND_CELLS.map(([x, y, z]) => [2 - x, y, z]);
/** The middle of both castings' box on the grid: each casting's origin. */
const BOX_MIDDLE: Vec3 = [1, 0.5, 0.5];
/** Each cube's middle in a casting's own frame, in metres. */
const cubeMiddlesOf = ({ cells }: { cells: Vec3[] }): Vec3[] =>
  cells.map((cell) => cell.map((value, axis) => (value - BOX_MIDDLE[axis]) * CELL) as Vec3);
const CUBE_MIDDLES: Record<Hand, Vec3[]> = {
  'left-hand': cubeMiddlesOf({ cells: LEFT_HAND_CELLS }),
  'right-hand': cubeMiddlesOf({ cells: RIGHT_HAND_CELLS }),
};

// The bench along the back wall, the moulds on it either side and the rack between them.
const BENCH_TOP = 0.74, BENCH_Z = -1.78;
const BENCH_SIZE: Vec3 = [2.7, 0.06, 0.72];
const BENCH_FRONT = BENCH_Z + BENCH_SIZE[2] / 2;
const RACK_BOARD: Vec3 = [0.92, 0.03, 0.44];
const RACK_Z = BENCH_Z + 0.02;
const RACK_TOP = BENCH_TOP + RACK_BOARD[1];

/** The rack's two places, left and right of its middle: where a casting's origin goes along the rack. */
interface Spot { name: string; x: number }
const SPOTS: Spot[] = [
  { name: 'rack, left', x: -0.21 },
  { name: 'rack, right', x: 0.23 },
];

/**
 * A mould: a square block of iron, `MOULD_SIDE` square and `MOULD_HEIGHT` tall, with a cavity open at its top that its
 * casting fills turned as the variant cuts it (see Stance), its top face flush with the block's.
 */
interface Mould { name: string; hand: Hand; x: number }
const MOULD_SIDE = 0.44, MOULD_HEIGHT = 0.26;
const MOULDS: Mould[] = [
  { name: 'left mould', hand: 'left-hand', x: -0.86 },
  { name: 'right mould', hand: 'right-hand', x: 0.86 },
];

/**
 * A variant: how both moulds stand on the bench (degrees, as a body's rot); each mould's cavity, as the turn its casting
 * fills it at in the block's own frame (left mould, then right); which casting lies on the rack's left; and how a
 * casting lies on each half of the rack (its turn, as a body's rot, left half then right). The left half lays a casting
 * flat, on its T of four with the raised cube up, the right half on its back, on the row and the raised cube with the
 * stem up, each turned its own way in each variant (see the variants in the header).
 */
interface Stance { stance: 'square' | 'turned' | 'cut over'; mouldTurn: Vec3; cuts: Vec3[]; onTheLeft: Hand; rack: Vec3[] }
// The cavities of v0 and v1. The left-hand casting stood on its stem: the left mould's mouth an L of four (a row of three
// across the block, one square in front of the row's left end), a pocket a cube deeper under the row's middle. The
// right-hand casting turned over and a quarter round: the right mould's mouth a T of four (a row of three running front
// to back, the stem to the right), a pocket a cube deeper under the row's front end.
const SQUARE_CUTS: Vec3[] = [[90, 0, 0], [0, 90, 180]];
// v2's, each a quarter tilt from those. The left-hand casting turned over: the mouth a T of four (a row of three across
// the front of the block, the stem toward the back), a pocket under the row's left end. The right-hand casting stood on
// its stem: the mouth an L of four (a row of three running front to back, one square left of its front end), a pocket
// under the row's middle.
const TILTED_CUTS: Vec3[] = [[180, 0, 0], [90, 0, 90]];
const VARIANTS: readonly Stance[] = [
  { stance: 'square', mouldTurn: [0, 0, 0], cuts: SQUARE_CUTS, onTheLeft: 'right-hand', rack: [[0, 270, 0], [90, 180, 0]] },
  { stance: 'turned', mouldTurn: [0, 45, 0], cuts: SQUARE_CUTS, onTheLeft: 'left-hand', rack: [[0, 270, 0], [90, 180, 270]] },
  { stance: 'cut over', mouldTurn: [0, 0, 0], cuts: TILTED_CUTS, onTheLeft: 'right-hand', rack: [[0, 90, 0], [90, 180, 90]] },
];

const IRON = '#59636a', IRON_DARK = '#2f3539', INK_COLOR = '#1d2124', BENCH_WOOD = '#9c7a55', BENCH_DARK = '#7a5c3c', RACK_WOOD = '#c49a62';
const CASTING_COLOR = '#c0533e';

type PartOptions = NonNullable<Parameters<typeof part.hull>[1]>;
/**
 * A block with square edges, `size` across, its middle at `at`: a hull of its corners, since a box is drawn with its
 * edges rounded, and rounded edges side by side read as a groove between two parts, or as a gap between two cubes.
 */
const squareBlock = ({ size, ...options }: { size: Vec3 } & PartOptions): PartDef =>
  part.hull([-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * size[0] / 2, y * size[1] / 2, z * size[2] / 2] as Vec3))), options);

/** A box from `min` to `max`. */
interface Extent { min: Vec3; max: Vec3 }
const inside = ({ extent, point }: { extent: Extent; point: Vec3 }): boolean =>
  point.every((value, axis) => value > extent.min[axis] && value < extent.max[axis]);

/**
 * Boxes filling the room inside any of `within` and outside all of `without`: the space is cut on every face of them,
 * each cell kept or not by its middle, and neighbouring cells kept merged greedily into boxes, along x, then z, then y.
 */
function boxesOf({ within, without }: { within: Extent[]; without: Extent[] }): Extent[] {
  const edges = [0, 1, 2].map((axis) => [...new Set([...within, ...without]
    .flatMap((extent) => [extent.min[axis], extent.max[axis]]).map((value) => Math.round(value * 1e7) / 1e7))].sort((a, b) => a - b));
  const [countX, countY, countZ] = edges.map((list) => list.length - 1);
  const kept = ({ xIndex, yIndex, zIndex }: { xIndex: number; yIndex: number; zIndex: number }): boolean => {
    const point: Vec3 = [xIndex, yIndex, zIndex].map((index, axis) => (edges[axis][index] + edges[axis][index + 1]) / 2) as Vec3;
    return within.some((extent) => inside({ extent, point })) && !without.some((extent) => inside({ extent, point }));
  };
  const solid = Array.from({ length: countX }, (_, xIndex) => Array.from({ length: countY }, (_, yIndex) =>
    Array.from({ length: countZ }, (_, zIndex) => kept({ xIndex, yIndex, zIndex }))));
  const taken = solid.map((plane) => plane.map((row) => row.map(() => false)));
  const free = (xIndex: number, yIndex: number, zIndex: number) => solid[xIndex][yIndex][zIndex] && !taken[xIndex][yIndex][zIndex];
  const boxes: Extent[] = [];
  for (let yFrom = 0; yFrom < countY; yFrom++) for (let zFrom = 0; zFrom < countZ; zFrom++) for (let xFrom = 0; xFrom < countX; xFrom++) {
    if (!free(xFrom, yFrom, zFrom)) continue;
    let xTo = xFrom + 1;
    while (xTo < countX && free(xTo, yFrom, zFrom)) xTo++;
    const rowFree = (yIndex: number, zIndex: number) => Array.from({ length: xTo - xFrom }, (_, step) => free(xFrom + step, yIndex, zIndex)).every(Boolean);
    let zTo = zFrom + 1;
    while (zTo < countZ && rowFree(yFrom, zTo)) zTo++;
    let yTo = yFrom + 1;
    while (yTo < countY && Array.from({ length: zTo - zFrom }, (_, step) => rowFree(yTo, zFrom + step)).every(Boolean)) yTo++;
    for (let xIndex = xFrom; xIndex < xTo; xIndex++) for (let yIndex = yFrom; yIndex < yTo; yIndex++) for (let zIndex = zFrom; zIndex < zTo; zIndex++) {
      taken[xIndex][yIndex][zIndex] = true;
    }
    boxes.push({ min: [edges[0][xFrom], edges[1][yFrom], edges[2][zFrom]], max: [edges[0][xTo], edges[1][yTo], edges[2][zTo]] });
  }
  return boxes;
}

const blockOf = ({ extent, options }: { extent: Extent; options: PartOptions }): PartDef => squareBlock({
  size: [0, 1, 2].map((axis) => extent.max[axis] - extent.min[axis]) as Vec3,
  at: [0, 1, 2].map((axis) => (extent.max[axis] + extent.min[axis]) / 2) as Vec3, ...options,
});

/** Where the middle of a mould's cavity is, in the block's own frame: under the middle of its top face, two cubes deep. */
const CAVITY_MIDDLE: Vec3 = [0, MOULD_HEIGHT / 2 - CELL, 0];

/** The middles of the cubes of a mould's casting sitting in its cavity, in the block's own frame. */
const cavityCubes = ({ mould, stance }: { mould: Mould; stance: Stance }): Vec3[] =>
  CUBE_MIDDLES[mould.hand].map((middle) => add(CAVITY_MIDDLE, rotate(cavityTurnOf({ mould, stance }), middle)));

/**
 * A mould's parts, in its own frame: the block of iron less its cavity, which is each cube of its casting sitting in it
 * grown by the clearance every way (so 6 mm clear of every face, edge and inside corner), in square-edged blocks drawn
 * without their ink lines, so the block reads as one casting; a dark band round the mouth on the top face, drawn only,
 * so its outline reads at a glance; and ink bars, drawn only, along the cavity's creases and the block's outer edges.
 */
function mouldParts({ mould, stance }: { mould: Mould; stance: Stance }): PartDef[] {
  const half = CELL / 2 + CLEARANCE;
  const cubes = cavityCubes({ mould, stance });
  // The casting must go straight down into it: above every cube of it in the cavity, another, or the open top.
  const top = MOULD_HEIGHT / 2;
  for (const cube of cubes) {
    const above = cube[1] + CELL;
    const open = above > top || cubes.some((other) => Math.abs(other[0] - cube[0]) < 1e-6 && Math.abs(other[2] - cube[2]) < 1e-6 && Math.abs(other[1] - above) < 1e-6);
    if (!open) throw new Error(`${mould.name}: its casting, turned ${eulerOf({ turn: cavityTurnOf({ mould, stance }) }).join(', ')}, does not go straight down into it`);
  }
  const holes: Extent[] = cubes.map((middle) => ({ min: middle.map((value) => value - half) as Vec3, max: middle.map((value) => value + half) as Vec3 }));
  const block: Extent = { min: [-MOULD_SIDE / 2, -MOULD_HEIGHT / 2, -MOULD_SIDE / 2], max: [MOULD_SIDE / 2, MOULD_HEIGHT / 2, MOULD_SIDE / 2] };
  const iron = boxesOf({ within: [block], without: holes }).map((extent) => blockOf({ extent, options: { unlined: true } }));
  // The band: 1 cm wide round the mouth, 2 mm proud of the top face.
  const band = 0.01;
  const mouth = cubes.filter((middle) => middle[1] > top - CELL);
  const slab = (grow: number): Extent[] => mouth.map((middle) => ({
    min: [middle[0] - half - grow, top - 0.001, middle[2] - half - grow], max: [middle[0] + half + grow, top + 0.002, middle[2] + half + grow],
  }));
  const lip = boxesOf({ within: slab(band), without: slab(0) })
    .map((extent) => blockOf({ extent, options: { color: IRON_DARK, unlined: true, visualOnly: true } }));
  return [...iron, ...lip, ...creaseLines({ cubes, top }), ...blockEdges()];
}

/** How thick a drawn crease is: an ink line along an edge, as every part with its lines has. */
const INK = 0.004;
const inkBar = ({ middle, axis, along }: { middle: Vec3; axis: number; along: number }): PartDef => squareBlock({
  size: [0, 1, 2].map((index) => (index === axis ? along : INK)) as Vec3, at: middle, color: INK_COLOR, unlined: true, visualOnly: true,
});

/**
 * Ink lines along the cavity's creases, below the mouth: where its floors meet its walls and where a deeper pocket's
 * edge meets a shallower floor, so its depths read from above as the other parts' edges do. The blocks are drawn
 * without their lines, which would also run along every seam between them. Each crease is an edge of the cubes' grid
 * with one, three or two facing of the four cells round it open (a cavity cube, or above the block's top), moved off
 * the grid by the clearance toward the iron, as the cavity is.
 */
function creaseLines({ cubes, top }: { cubes: Vec3[]; top: number }): PartDef[] {
  const halfCells = (point: Vec3): Vec3 => point.map((value) => Math.round(value / (CELL / 2))) as Vec3;
  const keyOf = (cell: Vec3) => cell.join(',');
  const open = new Set(cubes.map((middle) => keyOf(halfCells(middle))));
  const topHalfCells = Math.round(top / (CELL / 2));
  const isOpen = (cell: Vec3) => open.has(keyOf(cell)) || cell[1] > topHalfCells;
  const seen = new Set<string>();
  const lines: PartDef[] = [];
  for (const cube of cubes.map(halfCells)) {
    for (let axis = 0; axis < 3; axis++) {
      const [u, v] = [0, 1, 2].filter((other) => other !== axis);
      for (const signU of [-1, 1]) for (const signV of [-1, 1]) {
        const edge = [...cube] as Vec3;
        edge[u] += signU;
        edge[v] += signV;
        const key = `${axis}:${keyOf(edge)}`;
        // The mouth's rim is drawn by the band round it.
        if (seen.has(key) || (axis !== 1 && edge[1] === topHalfCells)) continue;
        seen.add(key);
        const quadrants = [-1, 1].flatMap((quarterU) => [-1, 1].map((quarterV) => {
          const cell = [...edge] as Vec3;
          cell[u] += quarterU;
          cell[v] += quarterV;
          return { quarterU, quarterV, open: isOpen(cell) };
        }));
        const openCount = quadrants.filter((quadrant) => quadrant.open).length;
        // Where the crease runs: at the corner of the one closed cell (three open), or of the two (two open facing), each
        // moved into its cell by the clearance; or, one open, at that cell's corner moved out of it by the clearance.
        const corners = openCount === 3 ? quadrants.filter((quadrant) => !quadrant.open)
          : openCount === 1 ? quadrants.filter((quadrant) => quadrant.open).map((quadrant) => ({ ...quadrant, quarterU: -quadrant.quarterU, quarterV: -quadrant.quarterV }))
          : openCount === 2 && quadrants[0].open === quadrants[3].open ? quadrants.filter((quadrant) => !quadrant.open) : [];
        for (const corner of corners) {
          const middle = edge.map((value) => (value * CELL) / 2) as Vec3;
          middle[u] += corner.quarterU * CLEARANCE;
          middle[v] += corner.quarterV * CLEARANCE;
          // Running a clearance past each end, to meet the next crease round a corner, but no higher than the top.
          const low = middle[axis] - CELL / 2 - CLEARANCE, high = Math.min(middle[axis] + CELL / 2 + CLEARANCE, axis === 1 ? top : Infinity);
          middle[axis] = (low + high) / 2;
          lines.push(inkBar({ middle, axis, along: high - low }));
        }
      }
    }
  }
  return lines;
}

/** Ink lines along the block's twelve outer edges. */
function blockEdges(): PartDef[] {
  const half: Vec3 = [MOULD_SIDE / 2, MOULD_HEIGHT / 2, MOULD_SIDE / 2];
  return [0, 1, 2].flatMap((axis) => {
    const [u, v] = [0, 1, 2].filter((other) => other !== axis);
    return [-1, 1].flatMap((signU) => [-1, 1].map((signV) => {
      const middle: Vec3 = [0, 0, 0];
      middle[u] = signU * half[u];
      middle[v] = signV * half[v];
      return inkBar({ middle, axis, along: 2 * half[axis] + INK });
    }));
  });
}

/** Where a mould's middle stands, turned `turn`: its front face 5 cm behind the bench's front edge, resting on the bench. */
function mouldPlace({ mould, turn }: { mould: Mould; turn: Quat }): Vec3 {
  const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) =>
    rotate(turn, [x * MOULD_SIDE / 2, y * MOULD_HEIGHT / 2, z * MOULD_SIDE / 2]))));
  return [mould.x, BENCH_TOP - Math.min(...corners.map((corner) => corner[1])), BENCH_FRONT - 0.05 - Math.max(...corners.map((corner) => corner[2]))];
}

/** How a mould's cavity is cut in this variant: its casting's turn in it, in the block's own frame. */
const cavityTurnOf = ({ mould, stance }: { mould: Mould; stance: Stance }): Quat => quatFromEuler(stance.cuts[MOULDS.indexOf(mould)]);

/** A cube's middle on the half-cell grid, as a key, so that sets of cubes can be compared. */
const cellKey = (middle: Vec3): string => middle.map((value) => Math.round(value / (CELL / 2))).join(',');

/**
 * Whether a casting turned `turn` (in a mould's own frame), set at the middle of the mould's cavity, fills it: its five
 * cubes there are the cavity's five. Since the cavity is cut to one casting one way round, and neither casting has a turn
 * onto itself or onto the other, of the 48 ways round exactly one fills it (the build checks); the twin fills 4 of the
 * 5 at most. A casting goes straight down into its cavity, so a way round that fills it is one that goes in.
 */
function fillsCavity({ mould, stance, hand, turn }: { mould: Mould; stance: Stance; hand: Hand; turn: Quat }): boolean {
  const cavity = new Set(cavityCubes({ mould, stance }).map(cellKey));
  return CUBE_MIDDLES[hand].every((middle) => cavity.has(cellKey(add(CAVITY_MIDDLE, rotate(turn, middle)))));
}

/** Where a mould's casting sits in it, and turned how. */
function cavityPose({ mould, stance }: { mould: Mould; stance: Stance }): { at: Vec3; turn: Quat } {
  const turn = quatFromEuler(stance.mouldTurn);
  return { at: add(mouldPlace({ mould, turn }), rotate(turn, CAVITY_MIDDLE)), turn: quatMul(turn, cavityTurnOf({ mould, stance })) };
}

/**
 * Where a casting turned `turn` square to a mould (in the mould's own frame) is set on the mould's mouth, and turned
 * how: centred over the cavity, square, its lowest face (lowest in the mould's frame) just above the mould's top, as it
 * would rest there if it did not go in. Turned as its cavity is, it lies just over the cavity, and drops into it.
 */
function mouthPose({ mould, stance, hand, turn }: { mould: Mould; stance: Stance; hand: Hand; turn: Quat }): { at: Vec3; turn: Quat } {
  const mouldTurn = quatFromEuler(stance.mouldTurn);
  const above = Math.max(...CUBE_MIDDLES[hand].map((middle) => rotate(turn, middle)[1])) + CELL / 2;
  const local: Vec3 = [CAVITY_MIDDLE[0], MOULD_HEIGHT / 2 + GAP + above, CAVITY_MIDDLE[2]];
  return { at: add(mouldPlace({ mould, turn: mouldTurn }), rotate(mouldTurn, local)), turn: quatMul(mouldTurn, turn) };
}

/** Which casting lies on each of the rack's places in this variant. */
const handOn = ({ spot, stance }: { spot: Spot; stance: Stance }): Hand =>
  (spot === SPOTS[0]) === (stance.onTheLeft === 'left-hand') ? 'left-hand' : 'right-hand';
/** How a casting lies on a place of the rack in this variant. */
const spotTurn = ({ spot, stance }: { spot: Spot; stance: Stance }): Vec3 => stance.rack[SPOTS.indexOf(spot)];
/**
 * Each casting's key in a variant: the turn, in the room's frame, from how it lies on the rack to how it fits its mould.
 */
const keyOf = ({ stance, hand }: { stance: Stance; hand: Hand }): Quat => {
  const mould = MOULDS.find((candidate) => candidate.hand === hand)!;
  const spot = SPOTS.find((candidate) => handOn({ spot: candidate, stance }) === hand)!;
  return quatMul(quatMul(quatFromEuler(stance.mouldTurn), cavityTurnOf({ mould, stance })), quatConj(quatFromEuler(spotTurn({ spot, stance }))));
};
/**
 * How far apart two keys are (degrees): the angle between them, the least over taking off a 45 degree turn about the
 * upright, either way, before, after or both, where the two variants' moulds stand differently, since that turn is forced
 * and plain to see. Against the null key, how far a key is from no turn at all.
 */
function keysApart({ first, second }: { first: { key: Quat; stance: Stance }; second: { key: Quat; stance: Stance } }): number {
  const same = quatAngle(quatFromEuler(first.stance.mouldTurn), quatFromEuler(second.stance.mouldTurn)) < 1e-6;
  const discounts: Quat[] = same ? [[0, 0, 0, 1]] : [0, 45, -45].map((degrees) => quatFromEuler([0, degrees, 0]));
  let least = Infinity;
  for (const before of discounts) for (const after of discounts) least = Math.min(least, quatAngle(first.key, quatMul(after, quatMul(second.key, before))));
  return (least * 180) / Math.PI;
}
// No variant's keys carry to another's: every key more than a quarter turn from every key of another variant, of either
// casting, and from none (so each needs two quarter turns or more). The build throws otherwise.
for (const [index, stance] of VARIANTS.entries()) for (const hand of HANDS) {
  const own = { key: keyOf({ stance, hand }), stance };
  if (keysApart({ first: own, second: { key: [0, 0, 0, 1], stance: VARIANTS[0] } }) <= 90 + 1e-6) throw new Error(`v${index}: the ${castingName({ hand })}'s key is a quarter turn or less`);
  for (const [otherIndex, other] of VARIANTS.entries()) for (const otherHand of HANDS) {
    if (otherIndex === index) continue;
    const apart = keysApart({ first: own, second: { key: keyOf({ stance: other, hand: otherHand }), stance: other } });
    if (apart <= 90 + 1e-6) throw new Error(`v${index}'s ${castingName({ hand })} key is ${apart.toFixed(1)} degrees from v${otherIndex}'s ${castingName({ hand: otherHand })}'s`);
  }
}

/** Where a casting's origin is, lying on a place of the rack: its lowest face on the board. */
const spotAt = ({ spot, stance }: { spot: Spot; stance: Stance }): Vec3 => {
  const turn = quatFromEuler(spotTurn({ spot, stance }));
  const below = -Math.min(...CUBE_MIDDLES['left-hand'].map((middle) => rotate(turn, middle)[1])) + CELL / 2;
  return [spot.x, RACK_TOP + below, RACK_Z];
};

export default defineRoom<Stance>({
  id: 'mirror-twins',
  number: 249,
  title: 'Moulds and castings',
  group: 'Turning and folding',
  abilities: ['spatial-cognition'],
  goal: 'Put each casting in its mould.',
  notes: 'The castings go down only on the rack, on a mould or on the floor. On a mould a casting is set on its mouth, square to it, turned as it is carried: if it fits the cavity so, it drops in, and if not it stays on the mouth until taken off again. A carried piece turns about the upright, tilts forward and back about the level line square to where you look, and rolls left and right about where you look.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [0, 0.3], look: [0, 0.85, -1.75] },
  variants: VARIANTS,
  solution: (stance): SolutionStep[] => MOULDS.flatMap((mould): SolutionStep[] => {
    const { at, turn } = mouthPose({ mould, stance, hand: mould.hand, turn: cavityTurnOf({ mould, stance }) });
    return [{ take: castingName({ hand: mould.hand }) }, { put: castingName({ hand: mould.hand }), at, rot: eulerOf({ turn }) }];
  }),
  build(r, stance) {
    // The bench: a thick top on four legs, rails low down, and a shelf.
    r.body({
      name: 'bench', at: [0, 0, BENCH_Z], fixed: true, color: BENCH_WOOD,
      parts: [
        part.box(BENCH_SIZE, { at: [0, BENCH_TOP - BENCH_SIZE[1] / 2, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.07, BENCH_TOP - BENCH_SIZE[1], 0.07], {
          at: [sideX * (BENCH_SIZE[0] / 2 - 0.08), (BENCH_TOP - BENCH_SIZE[1]) / 2, sideZ * (BENCH_SIZE[2] / 2 - 0.06)], color: BENCH_DARK,
        }))),
        ...[-1, 1].map((sideZ) => part.box([BENCH_SIZE[0] - 0.2, 0.08, 0.04], { at: [0, 0.2, sideZ * (BENCH_SIZE[2] / 2 - 0.06)], color: BENCH_DARK })),
        part.box([BENCH_SIZE[0] - 0.24, 0.025, BENCH_SIZE[2] - 0.16], { at: [0, 0.2 + 0.0525, 0], color: BENCH_DARK }),
      ],
    });

    // The rack: a board on the bench between the moulds, a casting lying on each half.
    const rack = r.body({
      name: 'rack', at: [0, BENCH_TOP, RACK_Z], fixed: true, color: RACK_WOOD,
      parts: [part.box(RACK_BOARD, { at: [0, RACK_BOARD[1] / 2, 0] })],
    });
    const castings = Object.fromEntries(HANDS.map((hand) => {
      const spot = SPOTS.find((candidate) => handOn({ spot: candidate, stance }) === hand)!;
      return [hand, r.body({
        name: castingName({ hand }), at: spotAt({ spot, stance }), rot: spotTurn({ spot, stance }), mass: 8, color: CASTING_COLOR, carry: true, seatsOnly: true,
        friction: 0.6, restitution: 0, angularDamping: 0.6, linearDamping: SINKING,
        parts: CUBE_MIDDLES[hand].map((middle) => squareBlock({ size: [CELL, CELL, CELL], at: middle })),
      })];
    })) as Record<Hand, ReturnType<typeof r.body>>;
    for (const spot of SPOTS) {
      r.seat({
        name: spot.name, body: rack, at: spotAt({ spot, stance }), rot: spotTurn({ spot, stance }), accepts: HANDS.map((hand) => castings[hand]), attach: 'weld',
        holding: castings[handOn({ spot, stance })],
      });
    }

    // The moulds, each a fixed body of its own, and over each mouth a seat for each casting at each of the 24 turns
    // square to the mould, holding it square on the mouth; and before the one way round that fills the cavity, a seat
    // that takes it only within a degree of that turn and lets it drop in.
    const mouldTurn = quatFromEuler(stance.mouldTurn);
    const cavityZones = MOULDS.map((mould) => {
      r.body({ name: mould.name, at: mouldPlace({ mould, turn: mouldTurn }), rot: stance.mouldTurn, fixed: true, color: IRON, parts: mouldParts({ mould, stance }) });
      const handOf = ({ casting }: { casting: BodyRef }): Hand => HANDS.find((hand) => castings[hand] === casting)!;
      // The let-go seat is made first, so that of the two seats setting the casting alike it is the one that takes it.
      const { fitting } = r.turnSeats({
        pieces: HANDS.map((hand) => castings[hand]), frame: stance.mouldTurn,
        name: ({ piece, index }) => `on the ${mould.name}, ${castingName({ hand: handOf({ casting: piece }) })} ${index + 1}`,
        at: ({ piece, quat }) => mouthPose({ mould, stance, hand: handOf({ casting: piece }), turn: quat }).at,
        fits: ({ piece, quat }) => fillsCavity({ mould, stance, hand: handOf({ casting: piece }), turn: quat }),
        letGo: { name: () => `into the ${mould.name}`, tolerance: FIT_TOLERANCE },
      });
      const waysThatFill = fitting.length;
      if (waysThatFill !== 1) throw new Error(`${mould.name}: ${waysThatFill} ways round of the castings fill its cavity, not 1`);
      return r.zone({ name: `in the ${mould.name}`, at: cavityPose({ mould, stance }).at, size: [0.03, 0.03, 0.03], look: 'none' });
    });

    // Each casting's origin within 1.5 cm of where it sits in its own mould's cavity: only dropped in can it be there.
    r.goal(...MOULDS.map((mould, index) => cavityZones[index].holds(castings[mould.hand])));
  },
});
