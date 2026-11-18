//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Light well: a lamp shines level across a cellar, a light well rises through the ceiling off to one side of the beam
// with the target at its top, and a round mirror set in a cup on a stand in the beam must face halfway between the lamp
// and the well, turned and tipped up both, to send the beam up it.
//
// The cellar is 6 m wide and 5.6 deep, under a ceiling of dark boards 2.5 m up. A lamp on a post by the left wall shines
// level across it to the right, 1.25 m up and 0.5 m behind the room's middle. Halfway across, in the beam, stands an iron
// stand: a post on a square foot with a cup on top, just under the beam. The mirror lies face up on a table to the right,
// near where the player starts: a round board 30 cm across with the glass on its face and, on its back, an iron ball on
// a short stem. Its ball sits in a hole in the table's top, or in the stand's cup, where the mirror stays turned and
// tilted just as it was carried, any heading and any tilt, so long as its face looks upward (facing more than a few
// degrees down, its board would go through the post, and it is refused). Through the ceiling, off the beam's line, is
// the light well: a square mouth 70 cm across in a timber curb, whitewashed walls rising 30 cm from the mouth to a lid,
// and under the lid the target, a disc 12 cm across facing down. Where the well opens, seen from the stand, is the
// variant.
//
// The crux: a mirror sends a beam on as if its face looked halfway between where the beam comes from and where it is to
// go. The lamp is level with the mirror and the well's top is above it and off to one side, so the glass must look up
// part way toward the lamp's side and be turned toward the well's side, both at once: a turn about the upright and a
// tilt, worked out from where the lamp and the well are. Each answer is a whole number of 15 degree steps each way from
// the mirror as it lies: tipped from face up by 45 or 60 degrees, and its face turned 15 or 30 degrees from the lamp
// toward the well's side. Take, turn and tilt, put.
//
// The trap and the near misses. Upright, the mirror turned about the upright sends the beam round the walls at its own
// height, and it never rises. Tipped up facing the lamp, it sends the beam up in the lamp's own upright plane, over the
// beam's line: straight up when tipped 45 degrees, on ahead when tipped 30, back over the lamp when tipped 60, never
// into a well off the line. Turning the upright mirror to face the well's side and then tipping it toward the lamp gives
// one or the other, not both. A 15 degree step of the mirror swings the beam 15 to 30 degrees, so the target, 1.6 to 2
// m from the glass, takes only the answer: every neighbour of it one step away, turned about the upright or tilted about
// any level line at a 15 degree heading (a tilt or a roll from wherever the player stands), either way, leaves it dark,
// its beam ending 35 cm or more from the target's middle. Some go into the mouth and end on the well's walls: 11 of the
// 50 in v0, whose well is nearest the stand, and 2 in each of the others.
//
// Variants: where the well opens, and so how the glass must face. The player starts at the front of the room, looking
// toward the back wall, with the lamp on the left.
//   v0: the well's middle 0.4 m from the stand, toward the back wall, nearly over it: the mouth's near edge is 4 cm off
//       the beam's line, seen from above. The glass tipped 45 degrees and turned 15 from the lamp toward the back wall;
//       the beam leaves it 75 degrees up. Tipped 45 facing the lamp, the beam goes straight up onto the curb at the
//       mouth's edge, 4 cm short.
//   v1: 0.86 m from the stand, toward the front (0.76 m) and a little on along the beam (0.39 m). The glass tipped 45
//       degrees and turned 30 from the lamp toward the front; the beam leaves it 60 degrees up.
//   v2: 1.35 m from the stand, toward the back wall (1.32 m) and a little back toward the lamp (0.31 m). The glass
//       tipped 60 degrees and turned 30 from the lamp toward the back wall; the beam leaves it 49 degrees up.
// A player tells them apart by looking: the well's mouth is in plain sight in the ceiling from where the player starts,
// a pale square in the dark boards, and its three places are 1 to 2.2 m apart. No answer opens another or lies on the
// way to one: each answer's beam ends on the bare boards in the other two, 34 cm or more outside their mouths. The lamp,
// the stand, the table, the mirror, the well, the goal and the notes are the same in all three.
//
// How it is built:
// - The room's own ceiling stops every beam and cannot have a hole in it, so the cellar is 3.2 m tall and its ceiling
//   is a body of boards 2.5 m up, cut round the well's mouth; the well's walls and lid stand on it in the dark above.
//   The builder's target faces level on a post to the floor, so this room makes its own disc facing down under the lid
//   and adds it to r.receivers, as Signal lamp does.
// - The ball socket is a ball on the mirror's back sitting in a cup on the stand: the cup is a seat that keeps the turn
//   (orient 'keep') and welds the mirror there. It holds it without drifting (not a hundred-thousandth of a degree in
//   30 s), so taken and put back it lights the target again. The mirror goes down only in seats (seatsOnly): the cup,
//   and the hole in the table, a plain seat that takes it face up within 20 degrees at any heading (spin about the
//   upright) and sets it square. So it is never set down loose and taken up a few degrees off its 15 degree steps, and
//   every turn a player gives it is a whole number of steps from face up.
// - The cup is a body of its own and the post another, since a seat ignores its own body when it checks a fit: the
//   post refuses the mirror facing more than 4 degrees down, and every turn facing upward goes in. The beam runs 2.5 cm
//   over the ball's middle, clear over the cup's rim: with the cup empty it crosses the room to the right wall, and
//   with the mirror face up, it stops on the stem under the board.
// - The glass is a flat plate of 24 sides (a hull), so it shows the room in it, on a wooden board whose back and edge
//   stop the beam: only the face reflects, and the player must get it the right way out as well as round. The glass's
//   face stands 4.6 cm out from the ball along its normal, and the beam meets it 1.5 to 2.5 cm from its middle at the
//   answers; each well is built where the beam leaving that point at the answer reaches the target's height.
// - The well is wide (70 cm) and shallow (30 cm from mouth to target), not a narrow shaft, because a beam leaving 49
//   degrees up crosses 26 cm sideways inside it on the way to the target in the middle of the top. The target, not the
//   well, tells the answers apart, and the well's breadth shows a near miss going in.
// - v0 and v1 share their tilt, 45 degrees, rather than each variant having its own. The tilts that send the beam up a
//   ceiling well at a usable slope are 30, 45 and 60 degrees. The target is small (12 cm across).
// - Every facing 4 degrees or more down is refused, and the target lights only in one patch round each variant's
//   answer, at most 1.8 degrees from it in v0 and v1 and 1.2 in v2; no facing lights two variants, and the nearest a
//   lit facing comes to another's answer is 17.5 degrees. A player's turns, tilts and rolls in 15 degree steps, from
//   any heading, face every way densely: besides the answer, some of three tilts from nearby headings land in the patch
//   (v0: roll at heading 0, tilt at 60 and at 75), and each still takes the idea. Every answer is two quarter turns
//   from face up (v0: a quarter tilt at heading 30, a quarter roll at 75). None of the 196 one-press neighbours of an
//   answer lights its own target or another's; their beams end 40 cm or more from the target's middle. v0's and v2's
//   answers are two presses apart (a turn and a tilt), which is trying another answer.

import { defineRoom, part } from '../core/builder.ts';
import { add, dot, normalize, scale, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const ROOM_SIZE: Vec3 = [6, 3.2, 5.6];
const CEILING_UNDERSIDE = 2.5;
const CEILING_THICKNESS = 0.1;
const BOARD_COUNT = 14; // the ceiling's boards, each 40 cm wide
const WELL_INSIDE_HALF = 0.35; // the well is 70 cm square inside
const WELL_WALL_HEIGHT = 0.2; // above the ceiling's top, to the well's lid
const WELL_WALL_THICKNESS = 0.06;
const WELL_LID_UNDERSIDE = CEILING_UNDERSIDE + CEILING_THICKNESS + WELL_WALL_HEIGHT;
const TARGET_RADIUS = 0.06;
const TARGET_THICKNESS = 0.03;
const TARGET_FACE_Y = WELL_LID_UNDERSIDE - TARGET_THICKNESS;

const BEAM_HEIGHT = 1.25;
const BEAM_Z = -0.5;
const LAMP_X = -2.75;
const STAND_X = 0;
/** The middle of the ball on the mirror's back, in the stand's cup: under the beam, so the beam meets the glass near its middle. */
const SOCKET: Vec3 = [STAND_X, BEAM_HEIGHT - 0.025, BEAM_Z];

// The mirror, in its own frame: the ball at its origin, a stem up its Y to the back of a round board, and the silvered
// glass on the board's face, so the glass faces along its own +Y.
const BALL_RADIUS = 0.022;
const STEM_LENGTH = 0.03;
const BOARD_RADIUS = 0.15;
const BOARD_THICKNESS = 0.012;
const GLASS_RADIUS = 0.148;
const GLASS_THICKNESS = 0.004;
const GLASS_FACE = STEM_LENGTH + BOARD_THICKNESS + GLASS_THICKNESS; // from the ball's middle
const MIRROR_MASS = 0.6;

const TABLE_TOP = 0.8;
const TABLE_AT: Vec3 = [2.0, 0, 0.5];
/** Where the mirror lies on the table, face up, its ball in a hole in the top. */
const TABLE_SEAT: Vec3 = [TABLE_AT[0], TABLE_TOP - STEM_LENGTH, TABLE_AT[2]];

const IRON = '#4d5560';
const BRASS = '#c9a24a';
const WOOD = '#8a6040';
const CEILING_BOARDS = '#5b4b40';
const WHITEWASH = '#eeeaf4';
const CURB = '#7a5c44';

/** A variant: how the glass must face, its elevation (degrees up from level) and its turn from facing the lamp. */
interface Facing { elevation: number; turn: number }
const VARIANTS: Facing[] = [
  { elevation: 45, turn: -15 },
  { elevation: 45, turn: 30 },
  { elevation: 30, turn: -30 },
];

/** The mirror's turn (a body's rot) for a facing: tilted back from face up, then turned about the upright. */
const mirrorRot = ({ elevation, turn }: Facing): Vec3 => [0, turn, 90 - elevation];

/** Which way the glass faces. */
function glassNormal({ elevation, turn }: Facing): Vec3 {
  const elevationRadians = (elevation * Math.PI) / 180, turnRadians = (turn * Math.PI) / 180;
  return [-trig.cos(elevationRadians) * trig.cos(turnRadians), trig.sin(elevationRadians), trig.cos(elevationRadians) * trig.sin(turnRadians)];
}

/** Where the lamp's beam meets the glass, and which way it leaves it, for a facing. */
function reflection(facing: Facing): { point: Vec3; direction: Vec3 } {
  const normal = glassNormal(facing);
  const glassMiddle = add(SOCKET, scale(normal, GLASS_FACE));
  const beamFrom: Vec3 = [LAMP_X, BEAM_HEIGHT, BEAM_Z];
  const along: Vec3 = [1, 0, 0];
  const distance = dot(sub(glassMiddle, beamFrom), normal) / dot(along, normal);
  const point = add(beamFrom, scale(along, distance));
  const direction = normalize(sub(along, scale(normal, 2 * dot(along, normal))));
  return { point, direction };
}

/** The middle of the target's face, where the reflected beam reaches the target's height. */
function targetMiddle(facing: Facing): Vec3 {
  const { point, direction } = reflection(facing);
  return add(point, scale(direction, (TARGET_FACE_Y - point[1]) / direction[1]));
}

export default defineRoom<Facing>({
  id: 'light-well',
  number: 233,
  title: 'Light well',
  group: 'Light and mirrors',
  abilities: ['spatial-cognition'],
  goal: 'Light the target at the top of the light well.',
  notes: 'The mirror is silvered on its face only. It goes down only in the hole in the table, face up, or in the cup on the stand, and in the cup it stays turned and tilted just as it is carried. The walls of the well are not silvered.',
  palette: 'twilight',
  size: ROOM_SIZE,
  dressing: { rug: false, plants: false },
  spawn: { at: [2.2, 2.4], look: [-0.3, 1.6, -0.8] },
  variants: VARIANTS,
  solution: (facing) => [
    { take: 'mirror' },
    { put: 'mirror', at: SOCKET, rot: mirrorRot(facing) },
  ],
  build(r, facing) {
    const [roomWidth, , roomDepth] = ROOM_SIZE;
    const wellMiddle = targetMiddle(facing);
    const [wellX, wellZ] = [wellMiddle[0], wellMiddle[2]];

    r.emitter({ name: 'lamp', at: [LAMP_X, BEAM_HEIGHT, BEAM_Z], dir: [1, 0, 0] });

    // The ceiling: boards from wall to wall along the room, cut round the well's square mouth.
    const left = -roomWidth / 2, right = roomWidth / 2, back = -roomDepth / 2;
    const mouthLeft = wellX - WELL_INSIDE_HALF, mouthRight = wellX + WELL_INSIDE_HALF;
    const mouthBack = wellZ - WELL_INSIDE_HALF, mouthFront = wellZ + WELL_INSIDE_HALF;
    const board = ({ fromX, toX, fromZ, toZ }: { fromX: number; toX: number; fromZ: number; toZ: number }): PartDef =>
      part.box([toX - fromX, CEILING_THICKNESS, toZ - fromZ], { at: [(fromX + toX) / 2, 0, (fromZ + toZ) / 2], unlined: true });
    const boards: PartDef[] = [];
    for (let index = 0; index < BOARD_COUNT; index++) {
      const boardBack = back + (index * roomDepth) / BOARD_COUNT, boardFront = back + ((index + 1) * roomDepth) / BOARD_COUNT;
      const cutBack = Math.max(boardBack, mouthBack), cutFront = Math.min(boardFront, mouthFront);
      if (cutFront <= cutBack) {
        boards.push(board({ fromX: left, toX: right, fromZ: boardBack, toZ: boardFront }));
        continue;
      }
      // A board the mouth cuts: whole beside the mouth, and either side of it across the mouth.
      if (cutBack > boardBack) boards.push(board({ fromX: left, toX: right, fromZ: boardBack, toZ: cutBack }));
      if (cutFront < boardFront) boards.push(board({ fromX: left, toX: right, fromZ: cutFront, toZ: boardFront }));
      boards.push(board({ fromX: left, toX: mouthLeft, fromZ: cutBack, toZ: cutFront }));
      boards.push(board({ fromX: mouthRight, toX: right, fromZ: cutBack, toZ: cutFront }));
    }
    const curbWidth = 0.05, curbDepth = 0.03, curbY = -CEILING_THICKNESS / 2 - curbDepth / 2;
    r.body({
      name: 'ceiling', at: [0, CEILING_UNDERSIDE + CEILING_THICKNESS / 2, 0], fixed: true, color: CEILING_BOARDS,
      parts: [
        ...boards,
        // A timber curb round the mouth.
        ...[-1, 1].map((side) => part.box([2 * (WELL_INSIDE_HALF + curbWidth), curbDepth, curbWidth], { at: [wellX, curbY, wellZ + side * (WELL_INSIDE_HALF + curbWidth / 2)], color: CURB })),
        ...[-1, 1].map((side) => part.box([curbWidth, curbDepth, 2 * WELL_INSIDE_HALF], { at: [wellX + side * (WELL_INSIDE_HALF + curbWidth / 2), curbY, wellZ], color: CURB })),
      ],
    });

    // The well: four walls up from the ceiling and a lid, the target under the lid facing down.
    const wallMiddleY = WELL_WALL_HEIGHT / 2;
    const outside = WELL_INSIDE_HALF + WELL_WALL_THICKNESS;
    r.body({
      name: 'well', at: [wellX, CEILING_UNDERSIDE + CEILING_THICKNESS, wellZ], fixed: true, color: WHITEWASH,
      parts: [
        ...[-1, 1].map((side) => part.box([WELL_WALL_THICKNESS, WELL_WALL_HEIGHT, 2 * outside], { at: [side * (WELL_INSIDE_HALF + WELL_WALL_THICKNESS / 2), wallMiddleY, 0] })),
        ...[-1, 1].map((side) => part.box([2 * WELL_INSIDE_HALF, WELL_WALL_HEIGHT, WELL_WALL_THICKNESS], { at: [0, wallMiddleY, side * (WELL_INSIDE_HALF + WELL_WALL_THICKNESS / 2)] })),
        part.box([2 * outside, 0.05, 2 * outside], { at: [0, WELL_WALL_HEIGHT + 0.025, 0] }),
      ],
    });
    const target = r.body({
      name: 'target', at: [wellX, TARGET_FACE_Y + TARGET_THICKNESS / 2, wellZ], fixed: true, role: 'fixed',
      parts: [part.cylinder(TARGET_RADIUS, TARGET_THICKNESS)],
    });
    r.receivers.push({ id: target.id, body: target.id });

    // The stand: an iron post on a foot, and the cup the mirror's ball sits in, a body of its own.
    const cupHeight = 0.03, cupTop = SOCKET[1] - BALL_RADIUS * 0.5;
    r.body({
      name: 'stand', at: [STAND_X, 0, BEAM_Z], fixed: true, color: IRON,
      parts: [
        part.box([0.32, 0.03, 0.32], { at: [0, 0.015, 0] }),
        part.box([0.04, cupTop - cupHeight - 0.03, 0.04], { at: [0, 0.03 + (cupTop - cupHeight - 0.03) / 2, 0] }),
      ],
    });
    const cup = r.body({
      name: 'cup', at: [STAND_X, cupTop - cupHeight / 2, BEAM_Z], fixed: true, color: IRON,
      parts: [part.cylinder(0.032, cupHeight)],
    });

    // The table the mirror lies on.
    const legHeight = TABLE_TOP - 0.04;
    const table = r.body({
      name: 'table', at: TABLE_AT, fixed: true, color: WOOD,
      parts: [
        part.box([0.6, 0.04, 0.5], { at: [0, TABLE_TOP - 0.02, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sideX, sideZ]) => part.box([0.05, legHeight, 0.05], { at: [sideX * 0.25, legHeight / 2, sideZ * 0.2] })),
      ],
    });

    // The mirror: a round board with the silvered glass on its face and a ball on a stem on its back.
    const glassPoints: Vec3[] = [];
    for (let corner = 0; corner < 24; corner++) {
      const angle = (corner * Math.PI) / 12;
      for (const height of [-GLASS_THICKNESS / 2, GLASS_THICKNESS / 2]) glassPoints.push([GLASS_RADIUS * trig.cos(angle), height, GLASS_RADIUS * trig.sin(angle)]);
    }
    const mirror = r.body({
      name: 'mirror', at: TABLE_SEAT, mass: MIRROR_MASS, carry: true, seatsOnly: true, color: BRASS,
      parts: [
        part.hull(glassPoints, { at: [0, GLASS_FACE - GLASS_THICKNESS / 2, 0], mirror: true }),
        part.cylinder(BOARD_RADIUS, BOARD_THICKNESS, { at: [0, STEM_LENGTH + BOARD_THICKNESS / 2, 0], color: WOOD }),
        part.cylinder(0.009, STEM_LENGTH, { at: [0, STEM_LENGTH / 2, 0], color: IRON }),
        part.ball(BALL_RADIUS, { color: IRON }),
      ],
    });
    r.seat({ name: 'table hole', body: table, at: TABLE_SEAT, accepts: [mirror], attach: 'weld', orient: { spin: [0, 1, 0] }, holding: mirror });
    r.seat({ name: 'socket', body: cup, at: SOCKET, accepts: [mirror], attach: 'weld', orient: 'keep' });

    r.goal((s) => s.lit(target.id));
  },
});
