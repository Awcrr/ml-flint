//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Iron mould (rotated-copy): a workshop bench along the back wall, on its left a wooden rack with four castings lying
// on it, on its right a cast-iron mould with one cavity cut into its top.
//
// The castings are 10 cm cubes painted red, 1.6 kg a cube, all lying two cubes high, each on one of the rack's four
// places (low strips of wood between them). One is the casting the mould is cut to; one is its mirror image; one is it
// with a cube moved to another face; one is it with a cube added (six cubes). Each lies in a turn of its own. A casting
// goes down only on a free place of the rack (turned as it lay there), on the mould, or on the floor.
//
// The mould is an iron block 44 cm square and 26 cm tall. Its cavity, open at its top, is its casting sitting in it with
// its top face flush: a mouth of four squares (a tetromino) and under one of them a pocket a cube deeper, 1 cm clear all
// round. A dark band round the mouth and ink lines along the cavity's inside creases show its outline and its depths.
// How the mould stands is the variant's: square on the bench, turned 45 degrees about the upright, or tipped 30 degrees
// toward the player in a wooden cradle, its mouth facing up and forward.
//
// How the mould takes a casting, as Gauge plate's plate does (and Moulds and castings', mirror-twins):
// - Over the mouth are the seats of `r.turnSeats`, square to the mould: one for each casting at each square turn it can
//   be told apart in (24, or 12 for v0's moved casting, which has a half turn onto itself), each setting it centred on
//   the mouth, its lowest face 2 mm above the top, and holding it there. The mould's casting at the turn whose cubes
//   are the cavity's own is let go, and drops into the cavity, which is the goal (a zone at the cavity's middle, not
//   drawn); the build throws unless the mould's casting fits at exactly one turn and every other casting at none. What
//   the player sees is what the iron would do, less one thing: a casting that would sink part way (the mirror image
//   turned over has the mouth's very outline, its pocket's cube standing up, and would sink a layer) is held on the
//   mouth like any other, since a copy sunk part way would show for nothing which layer of which casting matches.
// - Why not a 'keep' seat on the room that sets a casting in the cavity turned as carried if it overlaps no iron
//   there: its pale copy would be red at every turn but the fitting one.
//   The copy is red only 30 or 45 degrees off every square turn of the mould (and, in v1 and v2, carried square to the
//   room), which says nothing of which turn fits; within 20 degrees of one, the seat squares it.
// - A casting carried 15 degrees off a square turn is taken by that turn's seat and squared; so the right casting goes
//   in from all six of its 15 degree misses too.
//
// The crux is mental rotation with distractors, one of them a mirror image: which of the four is the cavity's casting
// turned, decided by turning each in the mind against the cavity, not in the hand at the mould. The box:
// the piece that looks most like the cavity as it lies is the mirror image, which in every variant lies with the mouth's
// exact outline on the rack and its pocket's cube standing on it, so it looks like the cavity's casting lifted out and
// set down the other way up; turned over, its outline is the mouth's mirror image, and no turn fits. The other
// distractor is a casting one cube off, which fits all but a cube: the mouth right and the pocket under another of its
// squares (the row's far end instead of the foot in v0, a middle square instead of an end in v1, an end instead of a
// middle square in v2). The cube added is a sixth cube on it (the row lengthened, the pocket two wide, the pocket two
// deep). The right casting lies on its side in v1 and v2, looking least like the cavity. In v0 it lies turned over
// beside the mirror image, the mouth's L flipped front to back with the pocket's cube standing on its foot, the two
// lying as mirror twins: of the two that look like the cavity, the right one is the one whose outline is not the
// mouth's. The trap: carrying each to the mould and turning it
// there until one goes in, a put and a take for every try.
//
// Variants: the shape of the casting, which rack place holds it (and which the others), and how the mould stands. The
// answers, from how the casting lies (turns about the room's axes as a player gives them, the player facing the bench;
// the keys in brackets, Shift for a quarter turn, without it 15 degrees):
//   v0  An L at the mouth, the pocket under its foot; the mould square. On place 3 (of 1 to 4, left to right): turned
//       over, half a turn about the level line square to where you look (Shift-tilt away twice). Moved, mirror,
//       casting, added.
//   v1  An S, the pocket under an end; the mould turned 45 degrees anticlockwise seen from above. On place 1: a quarter
//       turn left about the upright, rolled a quarter to the right, then the mould's 45 degrees left about the upright
//       (Shift-turn left, Shift-roll right, turn left three times). Casting, added, mirror, moved.
//   v2  The other S, the pocket under a middle cube; the mould tipped 30 degrees toward the player. On place 4: tilted a
//       quarter away, rolled a quarter to the left, then tilted 30 degrees toward you, as the mould is (Shift-tilt away,
//       Shift-roll left, tilt toward you twice). Mirror, moved, added, casting.
// No answer is one quarter turn from how its casting lies: each needs two (v0's half
// a turn about one level line; v1's and v2's a third of a turn about a line through opposite corners, a quarter turn
// about each of two axes), and v1's and v2's are off the room's square besides (45 degrees about the upright, 30 about
// a level line), which no quarter turn gives. Measured against the mould (the turn from how the casting lies on the
// rack to its fit, less the mould's stance), no two answers are the same turn nor one quarter turn apart: each pair is a
// third of a turn apart, 120 degrees, and so with a player's tilt and roll swapped (as from beside the mould, or after
// v1's 45 degrees). So no variant's keys, with its own stance's steps or the other mould's, fit any casting of another
// (see below). Told apart by the castings and the mould in plain sight. The goal text, the counts (four
// castings, five cubes but one of six) and the rack are the same in all three. No answer opens another: each variant's
// casting, mould and places differ.
//
// How it is built:
// - Of the 29 pentacubes, 8 are four mirror pairs with no turn onto themselves, so their mould fits one turn only and
//   never the twin. mirror-twins uses the fourth (a T with a cube on an end); here the other three: an L with a cube on
//   its foot (v0), an S with a cube on an end (v1), an S with a cube on a middle cube (v2), each cut two deep, mouth up.
//   The moved and added castings are one-cube changes chosen so that none can sit in the cavity with more
//   than three of its cubes in it and the rest standing proud of the top (two for v0's and for the added ones), at any
//   turn or half-cube shift: so no distractor half fits the mould as the mirror image's mouth layer does.
// - The mould is mirror-twins': a fixed body of square-edged iron blocks round the cavity (each cube grown by the
//   clearance; `boxesOf`), drawn without their own ink lines, with ink bars along its edges and creases.
// - The castings fall into the cavity slowly (linear damping 12, as Gauge plate's: no faster than 0.82 m/s), so a
//   cube passing an edge is not met early across the clearance. Square and turned, the casting drops straight in. Tipped,
//   it slides in along the cavity: tipped 45 degrees it never does (it enters pocket first, and its pocket cube slides
//   downhill through the mouth into the next square, or the casting tips 23 degrees and wedges), nor at 30 degrees
//   with the cut facing three of its four ways in the block; this way, its pocket in the downhill row with no mouth
//   square below it, it goes in.
//   With the castings' linear damping anywhere from 4 to 24, friction 0.3 to 0.9 and angular damping 0.2 to 2, the
//   solution's put goes in on all three variants.
// - In every variant only the mould's casting goes in, at its one turn and all six of its 15 degree misses; every
//   other put square to the mould or 15 degrees off is held on the mouth, does not move, cannot be nudged, and is
//   taken back square; every 30 and 45 degree put, and in v1 and v2 every put square to the room, is
//   refused.
// - The rack's places are plain seats on the rack (weld, accepts all four), unturned, and take a casting any way round
//   (`orient: 'any'`): a casting goes back on any free place as it lay, however it is carried, and is carried on exact
//   square turns when taken again. Every casting lies unturned, as the places set it, so a place gives no pose the rack
//   does not.
// - The floor (seatsOnly true, as the engine lets every seat-only piece): set down at each of the 24 square turns, a
//   casting stays as set at 68, 84 and 72 of the 96 (four castings) in v0, v1, v2; at
//   the rest it falls over onto an edge, 26.6 or 45 degrees off square, and taken up so goes on no seat of the rack, nor
//   of v0's and v1's mould, until one or two 15 degree tilts or rolls bring it within 20 degrees of square. On v2's
//   tipped mould 8 of the 24 go on a held seat as taken up (3.4 or 15 degrees off it); none comes within 20 degrees of
//   the fit, nor after one to three quarter turns. A cost, not a trap; the reset mends it.
// - Each answer's put can be made by a player, and a casting set on the floor taken back by one.
// - From the spawn the four castings and the mould's mouth read; the pocket's creases read from beside the mould; the
//   solved casting sits in the cavity 1 cm below the top, as the clearance lets it down.
//
// Choices:
// 1) The title is "Iron mould", not "Rotated copy": a title names the scene, never the trick, and "rotated copy", the
//    id, is the insight.
// 2) The mould is Gauge plate's seats over the mouth, not a 'keep' seat (above).
// 3) The mould is tipped 30 degrees toward the player, not laid on its side. On its side, its mouth facing the player,
//    a casting set at the mouth cannot go in by its own weight, and a seat that put it inside would show by its pale
//    copy which casting fits. Tipped 45 degrees the casting would not slide in (above); 30 still asks for a tilt (a
//    casting carried square to the room is 30 degrees off every seat, refused), which 15 degree steps give.
// 4) The shapes, the cuts, the distractors and how each lies, as above; the casting has five cubes and the added one
//    six. The mirror image lies with the mouth's own outline, the first distractor.
// 5) The castings may go down on the floor too, as mirror-twins' may.
//
// No two answers are the same turn against the mould, nor one quarter turn apart. If they were, a player who knew one
// variant's answer could solve another by trying the four castings with its keys, with no turning in the mind: with
// v0's and v1's the same (half a turn about a slant line in the upright plane square to where you look, v1 adding only
// the mould's 45 degrees, which its stance forces and shows), v1 from v0's answer in 2 to 14 actions, v0 from v1's in
// up to 10, against a budget of 20. So v0's and v1's castings lie on the rack as they do: v0's turned over, v1's on
// its side, so that each answer is two quarter turns from the rack and, against the mould, each pair a third of a turn
// apart (120 degrees, and so with tilt and roll swapped), none the same as another nor one quarter turn from it (the
// variants, above). No variant's keys on another's castings, as given or with its stance's steps traded for the other
// mould's, put any in; nor does any answer's turn, with its tilt and roll swapped or not, on the other's mould or as it
// is in the room, nor any of those with a quarter turn about an axis of the room before or after it, on any casting of
// another variant. Also known, and left:
// - The pale copy is the same for every casting at every turn and every aim across the mould's top: held on the mouth
//   at the same height for each, or refused for each. A casting three cubes tall as carried may be caught 2.5 cm
//   nearer the player, which shows only its height; no casting's copy differs from another of its height.
// - Turning a carried casting over the mouth is free, so its copy can be matched against the mouth by eye at each turn
//   before a put. That still takes looking: each turn compared with the cut, the pocket's place in it too.
// - No way to knock a held casting into the cavity: nudged, it does not move.
// - The floor topples a casting at some turns (above); none so taken up goes in.
// - Each answer's keys as given above put it in from in front of the mould (0.6 to 1.1 m in front of the mouth, up to
//   0.5 m to either side), but for v2's from 40 degrees to the side, which a player's tilt and roll take as 45 (they
//   go by the view in 15 degree steps), where the two swap axes.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { add, eulerOf, quatFromEuler, quatMul, rotate, type Vec3 } from '../core/math.ts';
import { SQUARE_TURNS } from '../core/orient.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const CELL = 0.1; // every casting is made of 10 cm cubes
const CLEARANCE = 0.01; // the mould's cavity stands this far clear of its casting all round
const GAP = 0.002; // held on the mould, a casting's lowest face stands this far above the mouth
const SIZE: Vec3 = [5.6, 2.6, 4.4];

/** What a casting is to the mould's: the casting itself, its mirror image, it with a cube moved, it with a cube added. */
type Role = 'the casting' | 'its mirror image' | 'a cube moved' | 'a cube added';
/** A casting as it lies on the rack: its cubes [x, y, z] on a 10 cm grid, y up, two cubes high. */
interface Piece { role: Role; cells: Vec3[] }

/**
 * A variant: how the mould stands (degrees, as a body's rot), the cubes of its casting as they sit in its cavity (in the
 * mould's own frame, y 1 the layer at the mouth, y 0 the pocket a cube deeper), and the castings on the rack's four
 * places, left to right, each as it lies there.
 */
interface Variant { stance: 'square' | 'turned' | 'tipped'; mouldTurn: Vec3; cavity: Vec3[]; places: Piece[] }

const VARIANTS: readonly Variant[] = [
  {
    // An L of four at the mouth (a row of three running front to back, its foot at the back to the right), the pocket
    // under the foot.
    stance: 'square', mouldTurn: [0, 0, 0],
    cavity: [[0, 1, 0], [1, 1, 0], [0, 1, 1], [0, 1, 2], [1, 0, 0]],
    places: [
      // The pocket under the row's front end instead of under the foot: a row of three along the rack, its foot going
      // back from the right end, a cube on the left end.
      { role: 'a cube moved', cells: [[2, 0, 0], [0, 0, 1], [1, 0, 1], [2, 0, 1], [0, 1, 1]] },
      // The cavity's casting seen in a mirror under the mouth: the mouth's L lying on the rack just as it is cut, the
      // pocket's cube standing on the foot.
      { role: 'its mirror image', cells: [[0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 0, 2], [1, 1, 0]] },
      // Turned over, front to back: the mouth's L lying on the rack with its foot at the front to the right, the
      // pocket's cube standing on the foot; beside the mirror image, its mirror twin.
      { role: 'the casting', cells: [[0, 0, 0], [0, 0, 1], [0, 0, 2], [1, 0, 2], [1, 1, 2]] },
      // The row grown to four, its foot second from the end: four along the rack at the back, the foot in front of the
      // second, the pocket's cube standing on it.
      { role: 'a cube added', cells: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [1, 0, 1], [1, 1, 1]] },
    ],
  },
  {
    // An S of four at the mouth, the pocket under its front end.
    stance: 'turned', mouldTurn: [0, 45, 0],
    cavity: [[1, 1, 0], [0, 1, 1], [1, 1, 1], [0, 1, 2], [0, 0, 2]],
    places: [
      // Lying on its side: two cubes along the rack at the back, one in front of the left one, a cube standing on the
      // right one and another to the right of that one.
      { role: 'the casting', cells: [[0, 0, 0], [0, 0, 1], [1, 0, 0], [1, 1, 0], [2, 1, 0]] },
      // Two cubes under the S's front end: lying on its side, a square of four on the rack, a cube standing on its front
      // left cube and another to the left of that one.
      { role: 'a cube added', cells: [[1, 0, 0], [2, 0, 0], [1, 0, 1], [2, 0, 1], [0, 1, 1], [1, 1, 1]] },
      // The mouth's S lying on the rack as it is cut, the pocket's cube standing on its front end.
      { role: 'its mirror image', cells: [[1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 0, 2], [0, 1, 2]] },
      // The pocket under one of the S's middle cubes instead of its end: lying on its side, two along the rack in front,
      // one behind the left one, a cube standing on the left front one and another to the left of that.
      { role: 'a cube moved', cells: [[1, 0, 0], [1, 0, 1], [2, 0, 1], [0, 1, 1], [1, 1, 1]] },
    ],
  },
  {
    // The other S at the mouth, a row of two at the back to the right and a row of two in front to the left, its pocket
    // under the front row's right cube, one of the S's middle two.
    stance: 'tipped', mouldTurn: [30, 0, 0],
    cavity: [[1, 1, 0], [2, 1, 0], [0, 1, 1], [1, 1, 1], [1, 0, 1]],
    places: [
      // The mouth's S lying on the rack as it is cut, the pocket's cube standing on its middle.
      { role: 'its mirror image', cells: [[1, 0, 0], [2, 0, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1]] },
      // The pocket under one of the S's ends instead of a middle cube: an S along the rack, a cube on its back left end.
      { role: 'a cube moved', cells: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [2, 0, 1], [0, 1, 0]] },
      // The pocket two cubes deep: lying on its side, a row of three along the rack, a cube in front of its right end, a
      // cube standing on that end and another behind it.
      { role: 'a cube added', cells: [[0, 0, 1], [1, 0, 1], [2, 0, 1], [2, 0, 2], [2, 1, 1], [2, 1, 0]] },
      // Lying on its side: two cubes along the rack and one in front of the right one, a cube standing on the right one
      // and another behind it.
      { role: 'the casting', cells: [[0, 0, 1], [1, 0, 1], [1, 0, 2], [1, 1, 0], [1, 1, 1]] },
    ],
  },
];

const castingName = ({ place }: { place: number }): string => `casting ${place + 1}`;

/** The middle of a set of cells' box, on the grid. */
const boxMiddleOf = ({ cells }: { cells: Vec3[] }): Vec3 =>
  [0, 1, 2].map((axis) => (Math.min(...cells.map((cell) => cell[axis])) + Math.max(...cells.map((cell) => cell[axis]))) / 2) as Vec3;
/** Each cube's middle from the middle of the cells' box, in metres: a casting's cubes, from its origin. */
const cubeMiddlesOf = ({ cells }: { cells: Vec3[] }): Vec3[] => {
  const middle = boxMiddleOf({ cells });
  return cells.map((cell) => cell.map((value, axis) => (value - middle[axis]) * CELL) as Vec3);
};
const heightOf = ({ middles }: { middles: Vec3[] }): number =>
  Math.max(...middles.map((middle) => middle[1])) - Math.min(...middles.map((middle) => middle[1])) + CELL;
const keyOf = ({ middles }: { middles: Vec3[] }): string =>
  middles.map((middle) => middle.map((value) => Math.round(value * 1000) + 0).join(',')).sort().join(' ');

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

// The mould: a square block of iron with its cavity cut into the middle of its top, two cubes deep.
const MOULD_SIDE = 0.44, MOULD_HEIGHT = 0.26;
const MOULD_TOP = MOULD_HEIGHT / 2;
/** Where the middle of the cavity's box is, in the block's own frame. */
const CAVITY_MIDDLE: Vec3 = [0, MOULD_TOP - CELL, 0];

/** The middles of the cubes of the mould's casting sitting in its cavity, in the block's own frame. */
const cavityCubes = ({ variant }: { variant: Variant }): Vec3[] =>
  cubeMiddlesOf({ cells: variant.cavity }).map((middle) => add(CAVITY_MIDDLE, middle));

/**
 * The mould's parts, in its own frame: the block of iron less its cavity, which is each cube of its casting sitting in
 * it grown by the clearance every way, in square-edged blocks drawn without their ink lines, so the block reads as one
 * casting; a dark band round the mouth on the top face, drawn only, so its outline reads at a glance; and ink bars,
 * drawn only, along the cavity's creases and the block's outer edges.
 */
function mouldParts({ variant }: { variant: Variant }): PartDef[] {
  const half = CELL / 2 + CLEARANCE;
  const cubes = cavityCubes({ variant });
  // The casting must go straight down into it: above every cube of it in the cavity, another, or the open top.
  for (const cube of cubes) {
    const above = cube[1] + CELL;
    const open = above > MOULD_TOP || cubes.some((other) => Math.abs(other[0] - cube[0]) < 1e-6 && Math.abs(other[2] - cube[2]) < 1e-6 && Math.abs(other[1] - above) < 1e-6);
    if (!open) throw new Error(`the ${variant.stance} mould: its casting does not go straight down into it`);
  }
  const holes: Extent[] = cubes.map((middle) => ({ min: middle.map((value) => value - half) as Vec3, max: middle.map((value) => value + half) as Vec3 }));
  const block: Extent = { min: [-MOULD_SIDE / 2, -MOULD_HEIGHT / 2, -MOULD_SIDE / 2], max: [MOULD_SIDE / 2, MOULD_HEIGHT / 2, MOULD_SIDE / 2] };
  const iron = boxesOf({ within: [block], without: holes }).map((extent) => blockOf({ extent, options: { unlined: true } }));
  // The band: 1 cm wide round the mouth, 2 mm proud of the top face.
  const band = 0.01;
  const mouth = cubes.filter((middle) => middle[1] > MOULD_TOP - CELL);
  const slab = (grow: number): Extent[] => mouth.map((middle) => ({
    min: [middle[0] - half - grow, MOULD_TOP - 0.001, middle[2] - half - grow], max: [middle[0] + half + grow, MOULD_TOP + 0.002, middle[2] + half + grow],
  }));
  const lip = boxesOf({ within: slab(band), without: slab(0) })
    .map((extent) => blockOf({ extent, options: { color: IRON_DARK, unlined: true, visualOnly: true } }));
  return [...iron, ...lip, ...creaseLines({ cubes }), ...blockEdges()];
}

/** How thick a drawn crease is: an ink line along an edge, as every part with its lines has. */
const INK = 0.004;
const inkBar = ({ middle, axis, along }: { middle: Vec3; axis: number; along: number }): PartDef => squareBlock({
  size: [0, 1, 2].map((index) => (index === axis ? along : INK)) as Vec3, at: middle, color: INK_COLOR, unlined: true, visualOnly: true,
});

/**
 * Ink lines along the cavity's creases, below the mouth: where its floors meet its walls and where the pocket's edge
 * meets the shallower floor, so its depths read from above as the other parts' edges do. The blocks are drawn without
 * their lines, which would also run along every seam between them. Each crease is an edge of the cubes' grid with one,
 * three or two facing of the four cells round it open (a cavity cube, or above the block's top), moved off the grid by
 * the clearance toward the iron, as the cavity is.
 */
function creaseLines({ cubes }: { cubes: Vec3[] }): PartDef[] {
  const halfCells = (point: Vec3): Vec3 => point.map((value) => Math.round(value / (CELL / 2))) as Vec3;
  const cellKey = (cell: Vec3) => cell.join(',');
  const open = new Set(cubes.map((middle) => cellKey(halfCells(middle))));
  const topHalfCells = Math.round(MOULD_TOP / (CELL / 2));
  const isOpen = (cell: Vec3) => open.has(cellKey(cell)) || cell[1] > topHalfCells;
  const seen = new Set<string>();
  const lines: PartDef[] = [];
  for (const cube of cubes.map(halfCells)) {
    for (let axis = 0; axis < 3; axis++) {
      const [u, v] = [0, 1, 2].filter((other) => other !== axis);
      for (const signU of [-1, 1]) for (const signV of [-1, 1]) {
        const edge = [...cube] as Vec3;
        edge[u] += signU;
        edge[v] += signV;
        const key = `${axis}:${cellKey(edge)}`;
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
          const low = middle[axis] - CELL / 2 - CLEARANCE, high = Math.min(middle[axis] + CELL / 2 + CLEARANCE, axis === 1 ? MOULD_TOP : Infinity);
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

// The bench along the back wall: the rack on its left, the mould on its right.
const BENCH_TOP = 0.74, BENCH_Z = -1.78;
const BENCH_SIZE: Vec3 = [3.2, 0.06, 0.72];
const BENCH_FRONT = BENCH_Z + BENCH_SIZE[2] / 2;
const PLACE_XS = [-1.2, -0.7, -0.2, 0.3];
const PLACE_SPACING = 0.5;
const RACK_BOARD: Vec3 = [PLACE_SPACING * PLACE_XS.length + 0.04, 0.03, 0.48];
const RACK_X = (PLACE_XS[0] + PLACE_XS[PLACE_XS.length - 1]) / 2;
const RACK_Z = BENCH_Z + 0.02;
const RACK_TOP = BENCH_TOP + RACK_BOARD[1];
const MOULD_X = 1.08;
/** How far the tipped mould's lowest edge stands above the bench, in its cradle. */
const CRADLE_LIFT = 0.04;

const IRON = '#59636a', IRON_DARK = '#2f3539', INK_COLOR = '#1d2124', BENCH_WOOD = '#9c7a55', BENCH_DARK = '#7a5c3c', RACK_WOOD = '#c49a62';
const CASTING_COLOR = '#c0533e';

/** Where the mould's middle stands, turned as the variant stands it: its front 5 cm behind the bench's front edge. */
function mouldPlace({ variant }: { variant: Variant }): Vec3 {
  const turn = quatFromEuler(variant.mouldTurn);
  const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) =>
    rotate(turn, [x * MOULD_SIDE / 2, y * MOULD_HEIGHT / 2, z * MOULD_SIDE / 2]))));
  const lift = variant.stance === 'tipped' ? CRADLE_LIFT : 0;
  return [MOULD_X, BENCH_TOP + lift - Math.min(...corners.map((corner) => corner[1])), BENCH_FRONT - 0.05 - Math.max(...corners.map((corner) => corner[2]))];
}

/** A point in the mould's own frame, in the room. */
const inRoom = ({ variant, point }: { variant: Variant; point: Vec3 }): Vec3 =>
  add(mouldPlace({ variant }), rotate(quatFromEuler(variant.mouldTurn), point));

/**
 * Where a casting goes over the mould, turned `turn` square to the mould (degrees, in the mould's frame): centred on
 * the mouth, its lowest face just clear of the top; and whether it is the mould's casting turned so that it fits the
 * cavity.
 */
function overTheMouth({ variant, piece, turn }: { variant: Variant; piece: Piece; turn: Vec3 }): { at: Vec3; rot: Vec3; fits: boolean } {
  const middles = cubeMiddlesOf({ cells: piece.cells }).map((middle) => rotate(quatFromEuler(turn), middle));
  return {
    at: inRoom({ variant, point: [0, MOULD_TOP + GAP + heightOf({ middles }) / 2, 0] }),
    rot: eulerOf({ turn: quatMul(quatFromEuler(variant.mouldTurn), quatFromEuler(turn)) }),
    fits: keyOf({ middles }) === keyOf({ middles: cubeMiddlesOf({ cells: variant.cavity }) }),
  };
}

/** The turn (degrees, in the mould's frame) that brings the variant's casting into its cavity. */
function answerTurn({ variant }: { variant: Variant }): Vec3 {
  const casting = variant.places.find((piece) => piece.role === 'the casting')!;
  return SQUARE_TURNS.find((turn) => overTheMouth({ variant, piece: casting, turn }).fits)!;
}

const spotAt = ({ place }: { place: number }): Vec3 => [PLACE_XS[place], RACK_TOP + CELL, RACK_Z];

export default defineRoom<Variant>({
  id: 'rotated-copy',
  number: 260,
  title: 'Iron mould',
  group: 'Turning and folding',
  abilities: ['spatial-cognition'],
  goal: 'Put the casting that fits into the mould.',
  notes: 'The castings go down only on the rack, on the mould or on the floor. Set on the mould, a casting is squared to it and centred on its mouth, turned as it is carried to the nearest quarter turn; if it then fits the cavity it drops in, and if not it stays there on the mouth, to be taken off again. A carried piece turns about the upright, tilts forward and back about the level line square to where you look, and rolls left and right about where you look.',
  palette: 'twilight',
  size: SIZE,
  spawn: { at: [0, 0.3], look: [0, 0.85, -1.75] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    const place = variant.places.findIndex((piece) => piece.role === 'the casting');
    const name = castingName({ place });
    const { rot } = overTheMouth({ variant, piece: variant.places[place], turn: answerTurn({ variant }) });
    return [{ take: name }, { put: name, at: inRoom({ variant, point: [0, MOULD_TOP, 0] }), rot }];
  },
  build(r, variant) {
    for (const piece of variant.places) {
      if (heightOf({ middles: cubeMiddlesOf({ cells: piece.cells }) }) !== 2 * CELL) throw new Error(`${piece.role}: a casting lies two cubes high on the rack`);
      const fitting = SQUARE_TURNS.filter((turn) => overTheMouth({ variant, piece, turn }).fits).length;
      if (fitting !== (piece.role === 'the casting' ? 1 : 0)) throw new Error(`${piece.role}: fits the ${variant.stance} mould at ${fitting} turns`);
    }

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

    // The rack: a board on the bench with four places, low strips between them, a casting lying on each.
    const rack = r.body({
      name: 'rack', at: [RACK_X, BENCH_TOP, RACK_Z], fixed: true, color: RACK_WOOD,
      parts: [
        part.box(RACK_BOARD, { at: [0, RACK_BOARD[1] / 2, 0] }),
        ...PLACE_XS.slice(1).map((x, index) => part.box([0.02, 0.012, RACK_BOARD[2] - 0.04], {
          at: [(x + PLACE_XS[index]) / 2 - RACK_X, RACK_BOARD[1] + 0.006, 0], color: BENCH_DARK,
        })),
      ],
    });
    // Damped so that it falls no faster than 0.82 m/s, as Gauge plate's casting: faster, a cube passing an edge of the
    // cavity meets it early, across the clearance, and the casting is turned aside.
    const castings = variant.places.map((piece, place) => r.body({
      name: castingName({ place }), at: spotAt({ place }), mass: 1.6 * piece.cells.length, color: CASTING_COLOR, carry: true, seatsOnly: true,
      friction: 0.6, restitution: 0, linearDamping: 12, angularDamping: 0.6,
      parts: cubeMiddlesOf({ cells: piece.cells }).map((middle) => squareBlock({ size: [CELL, CELL, CELL], at: middle })),
    }));
    PLACE_XS.forEach((_, place) => r.seat({
      name: `rack, place ${place + 1}`, body: rack, at: spotAt({ place }), accepts: castings, attach: 'weld', holding: castings[place], orient: 'any',
    }));

    // The mould, a fixed body of its own, and for the tipped one a wooden cradle under its two lower faces.
    r.body({ name: 'mould', at: mouldPlace({ variant }), rot: variant.mouldTurn, fixed: true, color: IRON, parts: mouldParts({ variant }) });
    if (variant.stance === 'tipped') {
      // Two arms meeting under the block's lowest edge, each under one of the faces that meet there, as far up it as
      // `reach`, and standing on the bench.
      const turn = quatFromEuler(variant.mouldTurn);
      const lowest = inRoom({ variant, point: [0, -MOULD_HEIGHT / 2, MOULD_SIDE / 2] });
      const below = 0.0015, halfWidth = 0.18;
      const arm = ({ along, reach }: { along: Vec3; reach: number }): PartDef => {
        const way = rotate(turn, along);
        const top: [number, number] = [lowest[1] - below + reach * way[1], lowest[2] + reach * way[2]];
        return part.hull([-1, 1].flatMap((side) => ([
          [lowest[1] - below, lowest[2]], top, [BENCH_TOP, top[1]], [BENCH_TOP, lowest[2]],
        ] as [number, number][]).map(([y, z]) => [side * halfWidth, y, z] as Vec3)));
      };
      r.body({
        name: 'cradle', at: [MOULD_X, 0, 0], fixed: true, color: BENCH_DARK,
        parts: [arm({ along: [0, 1, 0], reach: 0.15 }), arm({ along: [0, 0, -1], reach: 0.2 })],
      });
    }

    // Over the mouth, a seat for every casting at every square turn it can be told apart in, square to the mould: the
    // mould's casting turned to fit drops into the cavity, and every other is held square on the mouth.
    const overTheMouthOf = ({ casting, turn }: { casting: BodyRef; turn: Vec3 }) =>
      overTheMouth({ variant, piece: variant.places[castings.indexOf(casting)], turn });
    r.turnSeats({
      pieces: castings, frame: variant.mouldTurn,
      name: ({ piece, turn }) => `on the mould, ${castingName({ place: castings.indexOf(piece) })} at ${turn.join(' ')}`,
      at: ({ piece, turn }) => overTheMouthOf({ casting: piece, turn }).at,
      fits: ({ piece, turn }) => overTheMouthOf({ casting: piece, turn }).fits,
    });

    const castingPlace = variant.places.findIndex((piece) => piece.role === 'the casting');
    const cavity = r.zone({ name: 'in the cavity', at: inRoom({ variant, point: CAVITY_MIDDLE }), size: [0.06, 0.06, 0.06], look: 'none' });
    r.goal(cavity.holds(castings[castingPlace]));
  },
});
