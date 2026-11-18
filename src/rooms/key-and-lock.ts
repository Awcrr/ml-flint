//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Key and lock (key-and-lock): a hall split by a thick partition, a passage inside it. In the west chamber four iron
// keys lie on a rack, and an iron hopper stands out of the partition at chest height; in the east chamber a window in
// the partition looks down on the lock, an iron box in a closed cell inside the partition, and beside the window is a
// barred gate. The lock's cavity is cut to one of the keys. A key goes to it only by the hopper; from no spot in the
// hall is the cavity in sight together with the keys on their rack, and from none where it is in sight can a key be put
// in the hopper.
//
// The hall is 9 m by 5 m. The partition is two plastered walls 1.3 m apart, floor to ceiling, the passage between them;
// the west wall has its doorway toward the back end, the east wall at the front end, so a player goes in at one end of
// the passage, walks along it (3 m) and comes out at the other. No straight line passes both doorways but within a
// metre of the passage, so nothing in one chamber is in sight from the other, and from the passage only one chamber is,
// through one doorway. The passage's back end, behind the west doorway, is walled off: the cell, 1.2 m by 0.7 m, holds
// the lock. The keys' rack is a table against the west wall, 3 m long, four felt pads along it, a key lying on each.
// The walk from the rack to the window is about 10 m and three turns; from the window back to the hopper, about 8 m.
//
// The keys. Each is five 10 cm cubes of iron, 8 kg, painted alike: a zigzag of four (an S or a Z seen square to it) and
// a fifth cube standing out of one of them, out of an end cube or out of an inner one. The four are the end key and its
// mirror image, and the inner key and its mirror image. No turn brings any of them onto another, nor any onto itself,
// so of a key's 24 square turns each looks different, and only one key at one turn fits a cavity cut to it. The end
// keys are each one cube off both inner keys (the raised cube moved one along), and the other way round. On the rack
// each lies flat, its raised cube up, or on its side, its raised cube toward the room or along the rack, never into the
// wall; in each variant two lie flat and two on their sides.
//
// The hopper. An iron duct, 48 cm square inside, its plain square mouth at chest height (1.25 to 1.73 m) 45 cm out from
// the partition's west face, running 1.4 m in through the wall to over the lock. There a square hole in its floor, 33
// cm on a side and turned 45 degrees about the upright (a diamond, its edges inked), is the top of a shaft straight
// down to 51 cm over the lock box. In the hopper are 96 seats on the room (`r.turnSeats`), one for each key at each of
// its 24 turns square to the diamond, each setting its key square, centred over the shaft, its lowest face 3 mm above
// the duct's floor, and every one letting it go (`attach: 'rest'`): the key drops 81 cm down the shaft, touching
// nothing, turned as it was put, onto the lock. The mouth and the diamond take any key in any turn; the seats only
// square a key carried near a turn square to the diamond. Nothing in the hopper shows the cavity.
//
// The lock. An iron box 42 cm square and 32 cm tall, its top 44 cm up, turned as the diamond is, standing on the cell's
// glass floor (12 cm up). The window, in the partition's east wall, is glass, 56 cm across and from 25 cm to 1.55 m up:
// a player standing at it looks down on the box's top through the glass and under the shaft. The cavity is the key's
// five cubes, the key turned over (its raised cube down: the only way round in which it goes straight down into a box,
// every cube under another or under the open top), 1 cm clear all round: a zigzag of four squares on the box's top, a
// dark band round it, and under one square, at an end or inside, a pocket. The pocket's floor is a brass plunger, 21 cm
// down, on a slide, held up against its top stop by a coil spring under it with 30 N to spare; the other three floors
// are fixed iron 14 cm down, a tile drawn on each, 4 cm under the key's cubes there, so the key in the cavity rests on
// the plunger alone and takes it down its whole 3 cm travel with 30 N to spare. The plunger's stem goes down through
// the box and the glass floor to an iron bar, which runs under the glass, out through a slot in the partition's east
// wall and along the east chamber's floor in an iron channel under a strip of glass, to the gate's latch post, where a
// pin rises from it through a hasp on the gate's latch edge, 5 mm proud of it. With the key down the pin is 1 cm clear
// below the hasp and the gate opens to a click on its ring; with the pin up, a click swings the gate onto the pin, and
// it stalls and goes back shut. The gate is in the east chamber's back wall beside the window, hinged at its east edge.
//
// At the lock it is the iron that decides. The key that fits, put in the hopper at its turn, drops into the cavity onto
// the plunger. Any other key, or that key at another turn, comes to rest on the mouth, standing on it or sunk part way
// into it and tipped, resting on fixed iron, and does not touch the plunger: of what the hopper delivers, only the key
// that fits reaches the pocket's floor (a wrong key standing on end, set by hand 5 cm along the cavity from where the
// hopper centres it, would press the plunger too, but no drop reaches that place: see below). It
// stays there, behind the glass, until the reset puts it back on its rack; it
// cannot be taken through the glass, and the next key put in the hopper falls on it and goes no further, or glances off
// it onto the cell's floor. Nothing at the lock is a seat, the keys go down only into a seat or on the room's own floor
// (`seatsOnly`), and the cell's floor is glass, not the room's: so no key is ever put at the lock, from anywhere, and
// the hopper is the only way to it.
//
// The crux: a shape held in mind across a walk. The cavity is seen only at the window, in the east chamber; the keys
// lie in the west, on the rack, and are put in only there, at the hopper; from no spot are the cavity and the keys both
// in sight, and from none where the cavity is can a key be put in. So a key is chosen and turned from a remembered
// cavity (but see Left open, below). The cavity is the key turned over, so a key that looks like the mouth seen from
// above, its raised cube up, is the mirror image of the one that fits: the zigzag turns the other way once the key is
// turned over. The box: a key can be chosen where the keys are. The trap: taking the nearest key (the rack's back end,
// by the doorway; in every variant a wrong one) to the hopper and trying it, turned this way and that; each try is a
// take, a put and a reset, and a walk to the window to see it. The distractors: the key that is the cavity's mirror
// image, and the two keys one cube off (their raised cube one along).
//
// Variants: which key the lock is cut to and how it lies in its box. The keys, the rack's four places, the hopper, the
// lock box and how it stands (45 degrees about the upright in all three), the gate, the goal and the notes are the same
// in all three; which key lies where, and how, change. Told apart by the mouth, in plain sight through the window. Seen
// from the window, the box's corner toward you:
//   v0  the end key: a zigzag running away from you, its pocket under the far end. The end key lies third along the
//       rack, flat; the answer is it turned over and a quarter round ([180, 90, 0] in the box, [180, 45, 0] in the
//       room).
//   v1  the end key's mirror image: a zigzag running away from you, the other way about, its pocket under the near end.
//       It lies second, on its side, its raised cube toward the room; [180, 0, 0] in the box, [180, -45, 0] in the
//       room.
//   v2  the inner key: a zigzag running across, its pocket under the inner square by its left end. It lies second, on
//       its side, its raised cube toward the front; [180, 0, 0] in the box, [180, -45, 0] in the room.
// No answer opens another: each lock takes only its own key, the three keys are different, and each variant's key from
// its rack to its fit is two quarter turns or more from either other's (below).
//
// Turns from the rack. The turn that takes the lock's key from how it lies on the rack to how it sits in the lock, in
// the box's frame (the 45 degrees about the upright, the same in every variant, taken off), counted in quarter turns
// about the room's axes, the fewest that make it (a check in this file, run as it loads, holds each to two or more and
// every two variants' two or more apart):
//   v0  the end key, place 3, flat: a half turn about a level line between the room's axes, 3 quarter turns.
//   v1  the mirrored end key, place 2, on its side: a half turn about a line between the upright and a level axis, 3.
//   v2  the inner key, place 2, on its side: a third of a turn about a corner-to-corner line, 2.
//   Apart: v0 and v1 2 quarter turns, v0 and v2 3, v1 and v2 3.
//   One variant's turn on each key of another's rack, places 1 to 4, in quarter turns short of that variant's fit (*
//   the lock's own key; no other key fits at any turn): v0's on v1's 2 *2 3 1, on v2's 0 *3 1 2; v1's on v0's 1 1 *2 2,
//   on v2's 2 *3 3 2; v2's on v0's 2 2 *3 1, on v1's 1 *3 2 2.
// So a player who knew one variant's turn, or one more quarter turn, gains nothing in another: every answer is a turn
// in the head from how its key lies. With the keys all lying flat, v1's and v2's turns would be the same
// and v0's a quarter turn from both: a cavity turned over takes only a yaw on top, and so does a key lying flat.
//
// How it is built:
// - The box is a fixed body of square-edged hulls drawn without their lines (as Moulds and castings' moulds): the block
//   less a shaft down each column of the cavity (the key's cubes grown 1 cm), the pocket's carried down below the
//   plunger's travel, the others to their fixed floors, and a hole for the stem. Ink lines run along its outer edges
//   and down the shafts' upright corners. The plunger is one body: a block filling the pocket's shaft 3 mm clear of the
//   iron, a brass tile drawn on it, the stem, the bar and the pin, on a slide, with a spring from the floor to the bar.
// - The duct, its diamond and the shaft are one fixed body, the duct square to the room, the shaft's walls turned with
//   the box; the duct's floor is cut round the diamond in six hulls. Rays in through the mouth are at most 0.52 steep
//   (48 cm over the 92 cm from the mouth to the diamond), so they meet the shaft's walls 25 cm or less below the duct's
//   floor; the walls go down 30 cm, and no line from the mouth reaches the cavity.
// - The walls are square-edged hulls drawn without lines, their edges and the rims of their openings inked, so the
//   openings cut through them leave no grooves.
// - The rack's places are plain seats on the rack (weld, every key, as laid there: flat or on its side), so a key set
//   back lies square; every key's box is the same, so a place takes any key turned as it lays them. A key's own place,
//   the seat it started in, takes it back however it is carried and lays it as it started, as every such seat does
//   (see Sim.fitted). Only its own place, laying it as it started, so the rack gives no
//   pose it did not: every place taking every key any way round would lay v0's and v2's keys at place 4 one quarter
//   turn from their locks, under the two the check above holds them to.
// - The hall's back and front walls are bodies standing 30 cm in from the room's own (a dead strip behind each): out
//   past one of the room's own walls, a camera standing back, behind a player near the partition, would see
//   along the partition into both chambers at once. It stops at a body. The plants are left out:
//   they would stand in the dead strips.
// - A key falls 81 cm (damped as Gauge plate's casting is, linear damping 12, no faster than 0.82 m/s) and may tumble
//   on the mouth.
//
// Why it is built so:
// 1) The partition is a passage between two walls with a doorway at each end, not one doorway: through a single doorway
//    a player standing in it sees into both chambers by turning the head, and the shape need not be carried at all.
// 2) The bar runs under the lock and along the floor, under glass, not above it: the plunger's stem comes out through
//    the box's floor, and the bar on its foot to the pin is in sight through the cell's glass floor and the channel's.
// 3) The gate opens by a click once the bar has dropped away; clicked while barred, it
//    rattles on the pin and goes back, which shows the bar holds it.
// 4) The mechanism is a plunger under the cavity's pocket:
//    a key lying on the mouth rests on fixed iron and opens nothing.
// 5) Four keys of five cubes, two mirror pairs, each one cube off the other pair: so in every variant the lock's mirror
//    image and two keys one cube off are among the four, and no key fits inside
//    another's cavity (four cubes would fit inside five).
// 6) The box stands 45 degrees about the upright in every variant, as the hopper's diamond does, so a key from the rack
//    goes in only turned so; the plunger is sunk by weight, so the mouth faces up.
// 7) The keys are all one colour, so only their shape tells them apart.
// 8) The keys lie on the rack flat or on their sides, not all flat: lying flat, every variant's turn from the rack would
//    be a half turn over and a yaw, and two variants' the same (see Turns from the rack).
// 9) The key goes to the lock by a hopper in the west chamber, and the lock is seen only through glass (see below).
//
// Other ways in. v2 is reachable through the floor: the inner key set on the floor
// at 4 of its 24 turns rests 45 degrees off, and one square turn then leaves it within the reach of v2's answer's seat,
// exactly, the 45 degree tip being the hopper's 45 degrees (a key set on the floor off square rests tipped, the end
// keys 26.6 degrees on their raised cube and the inner keys 45 on an edge, and no tipped key is taken by v0's or v1's
// answer's seat). No key on the floor is touched by a moving part. The plunger, bar and pin cannot be clicked (they
// have no handle, and cannot be taken); clicking the gate before the key goes in leaves it shut until clicked again;
// the solution from above shows the whole hall and lights the right key.
//
// The cavity is never in view where a key can be put, and no copy of a key can be laid over it: the key
// goes in only by the hopper, in the west chamber, and a vertical shaft takes it, turned as it was put, to the lock in
// its cell; the lock is behind glass, so the copy of a key carried in the east chamber is drawn in front of the glass,
// never in the cell; and nothing at the lock is a seat. A key can still be turned in sight of the cavity, carried there
// and back (see Left open).
//
// The shaft is straight down, and the seats are at its top, because the cavity is 1 cm clear of its key and a sloping
// chute would not bring the key to it so square and so centred: at the fitting turn a key stands on its single raised
// cube, on which the end keys tip over (26.6 degrees, set on the floor) and any key sliding would rock. Free fall keeps
// the turn and the place exactly, and lands the key square and centred on the mouth; the plunger is under the pocket
// alone, the other floors fixed iron, since with every floor a part of it the key one cube off, at the fitting turn,
// would stand on the plunger by its raised cube in a shallow shaft and press it down (in every variant that key at the
// fitting turn, or a half turn round, would sink the plunger 7 cm and open the gate). The box's stance is the same in
// all three variants, and turned, so the hopper is one hopper (a hopper turned with each variant's box would tell the
// variant where the keys are) and a key carried square is taken by no seat. A key that does
// not go in is fetched back by the reset, one action, as a take is: fetching it from the east chamber would need an
// opening in the glass, through which a copy could be laid on the mouth again, and a key sunk part way into the cavity
// could not be raked out of it.
//
// What the room asks of a player who walks back and forth, which the rules allow: walking costs no action, so a player
// may look at the lock through the window, walk to the rack and the hopper and back, as often as they like, and must
// hold the cavity's shape only for one walk, about 8 m through the passage.
//
// Left open: a key carried into the east chamber can be turned there, its red copy drawn in front of the
// window's glass while the player looks at the mouth through it, and carried back to the hopper so turned: a carried
// piece keeps its turn as the player walks, and nothing in a room can stop a player walking. That compares the key with
// the cavity side by side, the copy in front of the glass, half a metre or more nearer than the mouth and larger, never
// laid on it, and is not a put or a seat; it costs no action. Keeping keys out of the east chamber altogether would
// take the robot's body (a floor in the passage that knows a carried key's weight), which this room does not have. And
// after a wrong try a hint lights the key on the lock, to be moved back to its place on the rack, which the glass does
// not let a player take: the reset does it.
//
// No stack or pile of keys in the hopper moves the plunger or brings any cube within 4.7 cm of it, nor does a second
// key put while the first still falls. Shift puts and puts at the hopper's edge land as a centred put does (its seats
// set one pose); a key 15 to 20 degrees off is squared, more is refused; the aim stops at the window, and nothing goes
// down on the shaft's top or the sill.
// Further:
// - A wrong key on end, with three of its columns in three of the cavity's, presses the plunger home when set there
//   directly (the gate opens): v0 the mirrored end or inner key at [90, 0, 0] in the box's frame; v1 the end or inner
//   key at [90, 0, 90]; v2 the end or inner key at [90, 0, 180], the inner key at [90, 180, 90] or the mirrored inner key
//   at [90, 180, 0]. Each sits 5 cm along the cavity from where the hopper centres a key, and no drop reaches it.
// - How many frames an agent gets after a hopper put says a little: the answer always gives two, a wrong put two or
//   three. No one put tells the variants apart; 186 pairs of them do, no cheaper than going to look.
// - The rack is laid out differently in every variant, so one who has played all three tells the variant from the
//   west chamber and solves it in three actions without looking at the lock.
// - v1's and v2's answers are put at the same room turn, [180, -45, 0], from rack place 2, but they are different keys
//   lying differently, three quarter turns apart from the rack, so a turn remembered from one does not carry to the
//   other.
// - Keys set beside the gate's pin draw it down 3.2 mm at most, of about 20 needed.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { add, eulerOf, quatAngle, quatConj, quatFromEuler, quatMul, rotate, sub, type Quat, type Vec3 } from '../core/math.ts';
import { SQUARE_TURNS } from '../core/orient.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const CELL = 0.1; // every key is five 10 cm cubes
/** The lock's cavity stands this far clear of its key all round: a key falling in faster past a nearer edge is caught on it. */
const CLEARANCE = 0.01;
const SIZE: Vec3 = [9, 2.8, 5.6];
const HALF_DEPTH = SIZE[2] / 2, HEIGHT = SIZE[1];

// ---------------------------------------------------------------------------------------------------------------------
// The keys.

/**
 * The four keys, each a zigzag of four cubes lying flat (an S seen from above with its first cube at the back left) and a
 * fifth standing up on one of them: on an end cube or on an inner one, and either way round. [x, y, z] on a 10 cm grid,
 * x to the right, y up, z toward the player, as each lies on the rack unturned.
 */
type KeyName = 'end key' | 'end key, mirrored' | 'inner key' | 'inner key, mirrored';
const ZIGZAG: Vec3[] = [[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 2]];
/** The same cubes seen in a mirror square to x. */
const mirrored = ({ cells }: { cells: Vec3[] }): Vec3[] => cells.map(([x, y, z]) => [1 - x, y, z]);
const KEY_CELLS: Record<KeyName, Vec3[]> = {
  'end key': [...ZIGZAG, [0, 1, 0]],
  'end key, mirrored': mirrored({ cells: [...ZIGZAG, [0, 1, 0]] }),
  'inner key': [...ZIGZAG, [0, 1, 1]],
  'inner key, mirrored': mirrored({ cells: [...ZIGZAG, [0, 1, 1]] }),
};
const KEY_NAMES = Object.keys(KEY_CELLS) as KeyName[];

/** Each cube's middle in a key's own frame, in metres: its origin is the middle of its box. */
function cubeMiddlesOf({ cells }: { cells: Vec3[] }): Vec3[] {
  const middle = [0, 1, 2].map((axis) => (Math.min(...cells.map((cell) => cell[axis])) + Math.max(...cells.map((cell) => cell[axis]))) / 2);
  return cells.map((cell) => cell.map((value, axis) => (value - middle[axis]) * CELL) as Vec3);
}
const KEY_MIDDLES: Record<KeyName, Vec3[]> = Object.fromEntries(KEY_NAMES.map((name) => [name, cubeMiddlesOf({ cells: KEY_CELLS[name] })])) as Record<KeyName, Vec3[]>;

/** The 24 square turns, as quaternions. */
const SQUARE_QUATS: Quat[] = SQUARE_TURNS.map((turn) => quatFromEuler(turn));

const yawTurn = ({ degrees }: { degrees: number }): Quat => quatFromEuler([0, degrees, 0]);
/** A key's cubes' middles from its origin, turned `turn`, rounded to the half-centimetre grid they stand on. */
const turnedMiddles = ({ key, turn }: { key: KeyName; turn: Quat }): Vec3[] =>
  KEY_MIDDLES[key].map((middle) => rotate(turn, middle).map((value) => Math.round(value * 2000) / 2000) as Vec3);
/** How tall a key stands turned `turn` (a square turn). */
const heightOf = ({ key, turn }: { key: KeyName; turn: Quat }): number => {
  const heights = turnedMiddles({ key, turn }).map((middle) => middle[1]);
  return Math.max(...heights) - Math.min(...heights) + CELL;
};
/** Where a cube's middle stands on the grid of half cells, as a key to compare cubes by. */
const cellKey = ({ middle }: { middle: Vec3 }): string => middle.map((value) => Math.round(value / (CELL / 2))).join(',');

// ---------------------------------------------------------------------------------------------------------------------
// The hall: two chambers either side of a thick partition, a passage inside it with a doorway at each end, and a closed
// cell at the passage's back end holding the lock.

/**
 * The hall's back and front walls stand in from the room's own by `END_WALL`, and are bodies, not the room's walls: a
 * camera standing back goes out through a wall of the room's own behind it (it is cut away), and out
 * past the back or front wall it would look along the partition into both chambers at once. It stops at a body.
 */
const END_WALL = 0.2, END_THICK = 0.1;
const HALL_HALF_DEPTH = HALF_DEPTH - END_WALL - END_THICK;
/** The partition's two walls stand either side of x = 0, the passage between them. */
const PASSAGE_HALF = 0.65, SKIN = 0.1;
/** The passage's inner faces. */
const PASSAGE_INNER = PASSAGE_HALF - SKIN / 2, PASSAGE_OUTER = PASSAGE_HALF + SKIN / 2;
/** The doorways: the west one toward the passage's back end, the east one at its front end, and how tall they are. */
const WEST_DOOR: [number, number] = [-1.6, -0.7], EAST_DOOR: [number, number] = [HALL_HALF_DEPTH - 1.1, HALL_HALF_DEPTH - 0.2];
const DOOR_HEIGHT = 2.1;
/** The cell is the passage's back end, behind a cross wall standing from here forward. */
const CELL_FRONT = -1.8;

// The rack, against the west wall: a table, the keys lying along it.
const RACK_X = -4.12, RACK_TOP = 0.78;
const RACK_SIZE: Vec3 = [0.56, 0.05, 3.0];
/** Where each of the rack's four places is along it, from the back (nearest the west doorway) to the front. */
const RACK_ZS = [-1.05, -0.35, 0.35, 1.05];

// The lock: an iron box in the cell, on the cell's glass floor, turned `STANCE` about the upright in every variant; a
// plunger under its pocket on a slide, and the bar it carries under the glass and out through the partition's east wall
// to a pin in the gate's hasp.
const STANCE = 45;
const LOCK_X = 0, LOCK_Z = (-HALL_HALF_DEPTH + CELL_FRONT) / 2;
/** The cell's glass floor, over the bar: the box stands on it, and a key falling off the box lands on it, not the bar. */
const STAND_TOP = 0.12, CELL_GLASS = 0.01;
const BOX_SIDE = 0.42, BOX_HEIGHT = 0.32;
const BOX_TOP = BOX_HEIGHT / 2; // in the box's own frame, its middle at its origin
/** How far the plunger sinks under the key: far enough to draw the pin down clear of the hasp. */
const TRAVEL = 0.03;
const PLUNGER_THICK = 0.03;
const PLUNGER_WALL = 0.003; // the plunger stands this far clear of the iron
const STEM = 0.024, STEM_HOLE = 0.036;
/** A key set in the hopper stands this far above its floor. */
const GAP = 0.003;

// The shaft over the lock, turned with it, and the hopper's duct, square to the room, from the west chamber to over it.
const SHAFT_HALF = 0.165, SHAFT_WALL = 0.02, SHAFT_BOTTOM = 0.95;
const DUCT_FLOOR = 1.25, DUCT_HIGH = 0.48, DUCT_HALF = 0.24, DUCT_WALL = 0.02;
const DUCT_MOUTH = -1.15, DUCT_END = 0.27;
/** The window in the partition's east wall, onto the cell: across it, and from its sill to its head. */
const WINDOW: { z: [number, number]; y: [number, number] } = { z: [LOCK_Z - 0.28, LOCK_Z + 0.28], y: [0.25, 1.55] };

// The gate, in the back wall of the east chamber, hinged at its east edge, its latch edge toward the cell.
const GATE_WALL = -HALL_HALF_DEPTH; // the back wall's face
const POST_OUT = GATE_WALL + 0.12; // the gateway's posts stand out from the wall to here
const LEAF_THICK = 0.05;
const HINGE_X = 2.33, LATCH_X = 1.25; // the leaf's east and west edges
const LEAF_TOP = 2.08, LEAF_FOOT = 0.03;
const POST = 0.15;
/** How far the gate opens: a quarter turn into the chamber. */
const OPEN = Math.PI / 2;
// The bar along the floor and its pin, the hasp on the gate it rises into.
const BAR_Y = 0.09, BAR = 0.03;
/** The bar leaves the cell along this line, through a slot in the partition's east wall. */
const BAR_ROUTE_Z = LOCK_Z - 0.15;
const PIN_X = LATCH_X - 0.09, PIN_Z = POST_OUT + 0.035;
/** The channel the bar runs in across the east chamber's floor, under glass: inside it, either side of the bar, and its top. */
const CHANNEL_HALF = STEM / 2 + 0.01, CHANNEL_WALL = 0.01, CHANNEL_TOP = 0.12;
const HASP_Y = 0.52, HASP_THICK = 0.015;
/** The pin stands this far above the hasp's top while the plunger is up. */
const PIN_PROUD = 0.005;
const HASP_HOLE = 0.036;

const IRON = '#59636a', IRON_DARK = '#2f3539', IRON_FLOOR = '#7f8a91', HOPPER_IRON = '#8a949b', INK_COLOR = '#1d2124', BRASS = '#c49a45';
const KEY_COLOR = '#b5603f', WOOD = '#9c7a55', WOOD_DARK = '#6e5038', PLASTER = '#d9d2ea', GATE_WOOD = '#7a5a3a', DARK = '#15131c';

// ---------------------------------------------------------------------------------------------------------------------
// Variants.

/**
 * A variant: the key the lock is cut to, the turn that key sits in its cavity in the box's own frame (degrees, as a
 * body's rot), and which key lies at each of the rack's places and how it is turned there (degrees, as a body's rot:
 * lying flat, its raised cube up, or on its side), from the back.
 */
interface Lock {
  key: KeyName;
  cavityTurn: Vec3;
  rack: { key: KeyName; rot: Vec3 }[];
}
// How a key lies on the rack: flat, its raised cube up, turned about the upright; or on its side, its raised cube toward
// the room (+x, two ways round) or along the rack (+z toward the front, -z toward the back), never into the wall.
const flat = ({ yaw }: { yaw: number }): Vec3 => [0, yaw, 0];
const CUBE_OUT: Vec3 = [0, 0, 270], CUBE_OUT_TURNED: Vec3 = [0, 180, 90], CUBE_FRONT: Vec3 = [0, 90, 90], CUBE_BACK: Vec3 = [0, 90, 270];
const VARIANTS: readonly Lock[] = [
  {
    key: 'end key', cavityTurn: [180, 90, 0],
    rack: [
      { key: 'end key, mirrored', rot: CUBE_OUT }, { key: 'inner key', rot: flat({ yaw: 90 }) },
      { key: 'end key', rot: flat({ yaw: 0 }) }, { key: 'inner key, mirrored', rot: CUBE_FRONT },
    ],
  },
  {
    key: 'end key, mirrored', cavityTurn: [180, 0, 0],
    rack: [
      { key: 'end key', rot: flat({ yaw: 90 }) }, { key: 'end key, mirrored', rot: CUBE_OUT },
      { key: 'inner key, mirrored', rot: CUBE_BACK }, { key: 'inner key', rot: flat({ yaw: 0 }) },
    ],
  },
  {
    key: 'inner key', cavityTurn: [180, 0, 0],
    rack: [
      { key: 'end key, mirrored', rot: flat({ yaw: 270 }) }, { key: 'inner key', rot: CUBE_FRONT },
      { key: 'inner key, mirrored', rot: flat({ yaw: 180 }) }, { key: 'end key', rot: CUBE_OUT_TURNED },
    ],
  },
];

/**
 * How many quarter turns about the room's axes (the fewest) make a square turn: 0 for none, 1 for a quarter turn, 2 for a
 * half turn or a third of a turn about a corner-to-corner line, 3 for a half turn about an edge-to-edge line.
 */
const QUARTER_TURNS: number[] = (() => {
  const counts = SQUARE_QUATS.map(() => -1);
  const indexOf = ({ turn }: { turn: Quat }): number => SQUARE_QUATS.findIndex((square) => quatAngle(square, turn) < 1e-3);
  const quarters = ([[90, 0, 0], [0, 90, 0], [0, 0, 90]] as Vec3[]).flatMap((turn) => [turn, turn.map((degrees) => -degrees) as Vec3]).map((turn) => quatFromEuler(turn));
  let frontier = [indexOf({ turn: quatFromEuler([0, 0, 0]) })];
  counts[frontier[0]] = 0;
  for (let count = 1; frontier.length; count++) {
    const next: number[] = [];
    for (const index of frontier) for (const quarter of quarters) {
      const reached = indexOf({ turn: quatMul(quarter, SQUARE_QUATS[index]) });
      if (counts[reached] < 0) { counts[reached] = count; next.push(reached); }
    }
    frontier = next;
  }
  return counts;
})();
const quarterTurnsOf = ({ turn }: { turn: Quat }): number => QUARTER_TURNS[SQUARE_QUATS.findIndex((square) => quatAngle(square, turn) < 1e-3)];
/**
 * The turn that takes a variant's lock key from how it lies on the rack to how it sits in the lock, the box's stance
 * taken off: the cavity's turn after the rack's undone.
 */
const rackToLock = ({ lock }: { lock: Lock }): Quat =>
  quatMul(quatFromEuler(lock.cavityTurn), quatConj(quatFromEuler(lock.rack.find((place) => place.key === lock.key)!.rot)));
// Each variant's turn takes two quarter turns or more from the rack, and no two are within a quarter turn of each other,
// so one variant's turn, or a quarter turn more or less, never puts another's key into its lock.
for (const [index, lock] of VARIANTS.entries()) {
  if (quarterTurnsOf({ turn: rackToLock({ lock }) }) < 2) throw new Error(`key-and-lock: v${index}'s key goes in within a quarter turn of how it lies`);
  for (const [otherIndex, other] of VARIANTS.entries()) {
    if (otherIndex <= index) continue;
    if (quarterTurnsOf({ turn: quatMul(rackToLock({ lock }), quatConj(rackToLock({ lock: other }))) }) < 2) {
      throw new Error(`key-and-lock: v${index}'s and v${otherIndex}'s turns from the rack are within a quarter turn of each other`);
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Square-edged blocks and boxes.

type PartOptions = NonNullable<Parameters<typeof part.hull>[1]>;
/** A box from `min` to `max`. */
interface Extent { min: Vec3; max: Vec3 }
/** The eight corners of a box. */
const cornersOf = ({ extent }: { extent: Extent }): Vec3[] =>
  [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) =>
    [x ? extent.max[0] : extent.min[0], y ? extent.max[1] : extent.min[1], z ? extent.max[2] : extent.min[2]] as Vec3)));
/** A transform of points from one frame into another. */
type Place = ({ point }: { point: Vec3 }) => Vec3;
const unmoved: Place = ({ point }) => point;
/**
 * A block with square edges filling `extent` in some frame, put where `place` takes that frame's points: a hull of its
 * corners, since a box is drawn with its edges rounded, and rounded edges side by side read as a groove between parts.
 */
const blockOf = ({ extent, place = unmoved, options = {} }: { extent: Extent; place?: Place; options?: PartOptions }): PartDef =>
  part.hull(cornersOf({ extent }).map((point) => place({ point })), options);
const extentAround = ({ middle, half }: { middle: Vec3; half: Vec3 }): Extent =>
  ({ min: sub(middle, half), max: add(middle, half) });
/** A plain box part filling `extent`, in the frame of a body standing at the origin unturned. */
const boxIn = ({ extent, options = {} }: { extent: Extent; options?: PartOptions }): PartDef =>
  part.box(sub(extent.max, extent.min), { ...options, at: extent.min.map((value, axis) => (value + extent.max[axis]) / 2) as Vec3 });

const inside = ({ extent, point }: { extent: Extent; point: Vec3 }): boolean =>
  point.every((value, axis) => value > extent.min[axis] && value < extent.max[axis]);

/**
 * Boxes filling the space inside any of `within` and outside all of `without`: the space is cut on every face of them,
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
  const free = ({ xIndex, yIndex, zIndex }: { xIndex: number; yIndex: number; zIndex: number }) => solid[xIndex][yIndex][zIndex] && !taken[xIndex][yIndex][zIndex];
  const boxes: Extent[] = [];
  for (let yFrom = 0; yFrom < countY; yFrom++) for (let zFrom = 0; zFrom < countZ; zFrom++) for (let xFrom = 0; xFrom < countX; xFrom++) {
    if (!free({ xIndex: xFrom, yIndex: yFrom, zIndex: zFrom })) continue;
    let xTo = xFrom + 1;
    while (xTo < countX && free({ xIndex: xTo, yIndex: yFrom, zIndex: zFrom })) xTo++;
    const rowFree = ({ yIndex, zIndex }: { yIndex: number; zIndex: number }) =>
      Array.from({ length: xTo - xFrom }, (_, step) => free({ xIndex: xFrom + step, yIndex, zIndex })).every(Boolean);
    let zTo = zFrom + 1;
    while (zTo < countZ && rowFree({ yIndex: yFrom, zIndex: zTo })) zTo++;
    let yTo = yFrom + 1;
    while (yTo < countY && Array.from({ length: zTo - zFrom }, (_, step) => rowFree({ yIndex: yTo, zIndex: zFrom + step })).every(Boolean)) yTo++;
    for (let xIndex = xFrom; xIndex < xTo; xIndex++) for (let yIndex = yFrom; yIndex < yTo; yIndex++) for (let zIndex = zFrom; zIndex < zTo; zIndex++) {
      taken[xIndex][yIndex][zIndex] = true;
    }
    boxes.push({ min: [edges[0][xFrom], edges[1][yFrom], edges[2][zFrom]], max: [edges[0][xTo], edges[1][yTo], edges[2][zTo]] });
  }
  return boxes;
}

/** How thick a drawn crease is: an ink line along an edge, as every part with its lines has. */
const INK = 0.004;
/** An ink line, drawn only, from `from` to `to` (along one axis), in some frame put where `place` takes it. */
const inkLine = ({ from, to, place = unmoved }: { from: Vec3; to: Vec3; place?: Place }): PartDef => blockOf({
  extent: { min: from.map((value, axis) => Math.min(value, to[axis]) - INK / 2) as Vec3, max: from.map((value, axis) => Math.max(value, to[axis]) + INK / 2) as Vec3 },
  place, options: { color: INK_COLOR, unlined: true, visualOnly: true },
});
/** Ink lines along a box's twelve edges. */
const edgeLines = ({ extent, place = unmoved }: { extent: Extent; place?: Place }): PartDef[] => [0, 1, 2].flatMap((axis) => {
  const [u, v] = [0, 1, 2].filter((other) => other !== axis);
  return [0, 1].flatMap((sideU) => [0, 1].map((sideV) => {
    const from = [...extent.min] as Vec3, to = [...extent.max] as Vec3;
    from[u] = to[u] = sideU ? extent.max[u] : extent.min[u];
    from[v] = to[v] = sideV ? extent.max[v] : extent.min[v];
    return inkLine({ from, to, place });
  }));
});

// ---------------------------------------------------------------------------------------------------------------------
// The lock, in its box's own frame: x, z across, y up, its middle at the origin.

/** A column of the cavity: where it stands across the box, and how deep its key reaches (the key's lowest face there). */
interface Column { x: number; z: number; bottom: number }

/** Everything about one variant's lock that its parts are worked out from. */
interface LockShape {
  /** The middles of the cubes of the lock's key sitting in its cavity. */
  cubes: Vec3[];
  /** The key's origin sitting in the cavity. */
  keyAt: Vec3;
  columns: Column[];
  /** The pocket: the column a cube deeper than the rest, the plunger under it. */
  pocket: Column;
  /** Where the plunger's base and the pocket's shaft's floor are. */
  plungerBase: number;
  shaftBottom: number;
}

/**
 * The fixed iron floor of a shallow column: far enough under the key's cube there that the key, pressing the plunger
 * down its whole travel, never comes to rest on it, so all of its weight is on the plunger.
 */
const shallowFloorOf = ({ column }: { column: Column }): number => column.bottom - TRAVEL - CLEARANCE;

function lockShapeOf({ lock }: { lock: Lock }): LockShape {
  const keyTurn = quatFromEuler(lock.cavityTurn);
  const height = heightOf({ key: lock.key, turn: keyTurn });
  // Its top flush with the box's, its box's middle under the middle of the box's top.
  const keyAt: Vec3 = [0, BOX_TOP - height / 2, 0];
  const cubes = turnedMiddles({ key: lock.key, turn: keyTurn }).map((middle) => add(keyAt, middle));
  const columns: Column[] = [];
  for (const cube of cubes) {
    const column = columns.find((other) => Math.abs(other.x - cube[0]) < 1e-6 && Math.abs(other.z - cube[2]) < 1e-6);
    if (column) column.bottom = Math.min(column.bottom, cube[1] - CELL / 2);
    else columns.push({ x: cube[0], z: cube[2], bottom: cube[1] - CELL / 2 });
  }
  // The key must go straight down into it: above every cube another, or the open top.
  for (const cube of cubes) {
    const above = cube[1] + CELL;
    const open = above > BOX_TOP || cubes.some((other) => Math.abs(other[0] - cube[0]) < 1e-6 && Math.abs(other[2] - cube[2]) < 1e-6 && Math.abs(other[1] - above) < 1e-6);
    if (!open) throw new Error(`key-and-lock: the ${lock.key}, turned ${lock.cavityTurn.join(', ')}, does not go straight down into its lock`);
  }
  const deepest = Math.min(...columns.map((column) => column.bottom));
  const pockets = columns.filter((column) => column.bottom < deepest + 1e-6);
  if (pockets.length !== 1 || columns.length !== 4) throw new Error('key-and-lock: a cavity is a zigzag of four and one pocket under it');
  const pocket = pockets[0];
  const plungerBase = pocket.bottom - CLEARANCE - PLUNGER_THICK;
  const shaftBottom = plungerBase - TRAVEL - 0.004;
  if (shaftBottom < -BOX_TOP + 0.03) throw new Error('key-and-lock: the lock box is not deep enough for its plunger');
  // The pocket is plainly deeper than the shallow floors.
  if (columns.some((column) => column !== pocket && shallowFloorOf({ column }) < pocket.bottom - CLEARANCE + 0.05)) {
    throw new Error('key-and-lock: the shallow floors stand too near the pocket\'s depth to read');
  }
  return { cubes, keyAt, columns, pocket, plungerBase, shaftBottom };
}

/** The neighbour of a column one cell along x (axis 0) or z (axis 2), toward `side`, if the cavity has one. */
const neighbourOf = ({ shape, column, axis, side }: { shape: LockShape; column: Column; axis: 0 | 2; side: -1 | 1 }): Column | undefined =>
  shape.columns.find((other) => Math.abs(other.x - (column.x + (axis === 0 ? side * CELL : 0))) < 1e-6
    && Math.abs(other.z - (column.z + (axis === 2 ? side * CELL : 0))) < 1e-6);

/** How far down a column's shaft goes: the pocket's to below the plunger's travel, the others to their fixed floors. */
const shaftFloorOf = ({ shape, column }: { shape: LockShape; column: Column }): number =>
  column === shape.pocket ? shape.shaftBottom : shallowFloorOf({ column });

/** A shaft: a column of the cavity, its key's cubes grown by the clearance, carried down to its floor. */
const shaftOf = ({ shape, column }: { shape: LockShape; column: Column }): Extent => {
  const half = CELL / 2 + CLEARANCE;
  return { min: [column.x - half, shaftFloorOf({ shape, column }), column.z - half], max: [column.x + half, BOX_TOP + 0.01, column.z + half] };
};

/**
 * The box's iron: the block less its shafts and the hole the plunger's stem hangs through, in square-edged blocks drawn
 * without their ink lines, so the box reads as one casting; a tile drawn on each shallow floor, its edges inked; a dark
 * band round the mouth on its top, drawn only; and ink lines along the block's outer edges and down the shafts' corners.
 */
function ironParts({ shape }: { shape: LockShape }): PartDef[] {
  const block: Extent = { min: [-BOX_SIDE / 2, -BOX_TOP, -BOX_SIDE / 2], max: [BOX_SIDE / 2, BOX_TOP, BOX_SIDE / 2] };
  const shafts = shape.columns.map((column) => shaftOf({ shape, column }));
  const hole = { min: [shape.pocket.x - STEM_HOLE / 2, -BOX_TOP - 0.01, shape.pocket.z - STEM_HOLE / 2], max: [shape.pocket.x + STEM_HOLE / 2, shape.shaftBottom + 0.001, shape.pocket.z + STEM_HOLE / 2] } as Extent;
  const iron = boxesOf({ within: [block], without: [...shafts, hole] }).map((extent) => blockOf({ extent, options: { unlined: true } }));
  // The band: 1 cm wide round the mouth, 2 mm proud of the top.
  const band = 0.01;
  const slab = ({ grow }: { grow: number }): Extent[] => shafts.map((shaft) => ({
    min: [shaft.min[0] - grow, BOX_TOP - 0.001, shaft.min[2] - grow], max: [shaft.max[0] + grow, BOX_TOP + 0.002, shaft.max[2] + grow],
  }));
  const lip = boxesOf({ within: slab({ grow: band }), without: slab({ grow: 0 }) }).map((extent) => blockOf({ extent, options: { color: IRON_DARK, unlined: true, visualOnly: true } }));
  const tiles = shape.columns.filter((column) => column !== shape.pocket).map((column) => {
    const floor = shallowFloorOf({ column }), half = CELL / 2 + CLEARANCE - 0.004;
    return blockOf({ extent: { min: [column.x - half, floor - 0.003, column.z - half], max: [column.x + half, floor + 0.0005, column.z + half] }, options: { color: IRON_FLOOR, visualOnly: true } });
  });
  // Down each upright corner of the shafts, centred on it: where the mouth's outline turns, the iron standing either into
  // the turn (both neighbours there, the diagonal not) or round it (neither neighbour there).
  const corners: PartDef[] = [];
  const half = CELL / 2 + CLEARANCE;
  for (const column of shape.columns) {
    for (const sideX of [-1, 1] as const) for (const sideZ of [-1, 1] as const) {
      const alongX = neighbourOf({ shape, column, axis: 0, side: sideX }), alongZ = neighbourOf({ shape, column, axis: 2, side: sideZ });
      const diagonal = shape.columns.some((other) => Math.abs(other.x - (column.x + sideX * CELL)) < 1e-6 && Math.abs(other.z - (column.z + sideZ * CELL)) < 1e-6);
      if ((alongX && alongZ && !diagonal) || (!alongX && !alongZ)) {
        const x = column.x + sideX * half, z = column.z + sideZ * half;
        corners.push(inkLine({ from: [x, shaftFloorOf({ shape, column }), z], to: [x, BOX_TOP, z] }));
      }
    }
  }
  return [...iron, ...lip, ...tiles, ...edgeLines({ extent: block }), ...corners];
}

/**
 * The plunger, in the box's own frame: a block filling the pocket's shaft under the key's lowest cube, 3 mm clear of the
 * iron, a brass tile drawn on it, and its stem down out of the box to the bar.
 */
function plungerParts({ shape }: { shape: LockShape }): PartDef[] {
  const { pocket } = shape;
  const reach = CELL / 2 + CLEARANCE - PLUNGER_WALL;
  const top = pocket.bottom - CLEARANCE;
  const block = blockOf({ extent: { min: [pocket.x - reach, shape.plungerBase, pocket.z - reach], max: [pocket.x + reach, top, pocket.z + reach] }, options: { unlined: true } });
  const half = CELL / 2 - 0.004;
  const tile = blockOf({ extent: { min: [pocket.x - half, top - 0.003, pocket.z - half], max: [pocket.x + half, top + 0.0005, pocket.z + half] }, options: { visualOnly: true } });
  const foot = BAR_Y - BAR / 2 - (STAND_TOP + BOX_HEIGHT / 2);
  const stem = blockOf({ extent: { min: [pocket.x - STEM / 2, foot, pocket.z - STEM / 2], max: [pocket.x + STEM / 2, shape.plungerBase + 0.005, pocket.z + STEM / 2] } });
  return [block, tile, stem];
}

// ---------------------------------------------------------------------------------------------------------------------
// The room.

/** Where the lock's box stands in the room, and how it is turned: the same in every variant. */
const BOX_AT: Vec3 = [LOCK_X, STAND_TOP + BOX_HEIGHT / 2, LOCK_Z];
const BOX_TURN = yawTurn({ degrees: STANCE });
/** A point in the box's own frame, in the room. */
const inRoom: Place = ({ point }) => add(BOX_AT, rotate(BOX_TURN, point));
/** A point in the frame of the upright line through the lock's middle, turned as the box is, at the room's heights. */
const aboutTheLock: Place = ({ point }) => add([LOCK_X, 0, LOCK_Z], rotate(BOX_TURN, point));

/**
 * A key turned `turn` in the box's frame, set in the hopper: centred over the shaft, so over the cavity's middle, its
 * lowest face just above the duct's floor. Where every seat in the hopper sets its key, whichever key and however turned.
 */
const inTheHopper = ({ key, turn }: { key: KeyName; turn: Quat }): Vec3 =>
  [LOCK_X, DUCT_FLOOR + GAP + heightOf({ key, turn }) / 2, LOCK_Z];

/**
 * A key turned `turn` (in the box's frame), dropped straight down over the mouth, goes into the cavity: its cubes are
 * the cavity's own. Worked out from the cavity's cubes, whichever key it is.
 */
function dropsIn({ shape, key, turn }: { shape: LockShape; key: KeyName; turn: Quat }): boolean {
  const cavity = new Set(shape.cubes.map((cube) => cellKey({ middle: sub(cube, shape.keyAt) })));
  return turnedMiddles({ key, turn }).every((middle) => cavity.has(cellKey({ middle })));
}

/** The answer: the lock's key turned as it sits in its cavity, in the room. */
const answerTurn = ({ lock }: { lock: Lock }): Quat => quatMul(BOX_TURN, quatFromEuler(lock.cavityTurn));

/**
 * The parts of a wall, `slab` less its openings: square-edged blocks drawn without their ink lines, so the wall reads as
 * one, and ink lines along its own edges and round each opening on both its faces (`across` is the axis it is thin along).
 */
function wallParts({ slab, openings, across }: { slab: Extent; openings: Extent[]; across: 0 | 2 }): PartDef[] {
  const blocks = boxesOf({ within: [slab], without: openings }).map((extent) => blockOf({ extent, options: { unlined: true } }));
  const rims = openings.flatMap((opening) => {
    // The opening where it passes through the wall: its edges on each face, as far as they lie on the wall.
    const min = opening.min.map((value, axis) => Math.max(value, slab.min[axis])) as Vec3;
    const max = opening.max.map((value, axis) => Math.min(value, slab.max[axis])) as Vec3;
    const along = across === 0 ? 2 : 0;
    return [slab.min[across], slab.max[across]].flatMap((face) => {
      const at = ({ alongValue, y }: { alongValue: number; y: number }): Vec3 => {
        const point: Vec3 = [0, y, 0];
        point[across] = face;
        point[along] = alongValue;
        return point;
      };
      const lines: PartDef[] = [];
      for (const alongValue of [min[along], max[along]]) {
        if (alongValue > slab.min[along] + 1e-6 && alongValue < slab.max[along] - 1e-6) lines.push(inkLine({ from: at({ alongValue, y: min[1] }), to: at({ alongValue, y: max[1] }) }));
      }
      for (const y of [min[1], max[1]]) {
        if (y > slab.min[1] + 1e-6 && y < slab.max[1] - 1e-6) lines.push(inkLine({ from: at({ alongValue: min[along], y }), to: at({ alongValue: max[along], y }) }));
      }
      return lines;
    });
  });
  return [...blocks, ...edgeLines({ extent: slab }), ...rims];
}

export default defineRoom<Lock>({
  id: 'key-and-lock',
  number: 261,
  title: 'Key and lock',
  group: 'Finding the way',
  abilities: ['spatial-cognition', 'memory'],
  goal: 'Open the gate.',
  notes: 'The keys go down only on the rack, into the hopper or on the floor. A key carried nearly square to the hopper is set square in it and drops down the shaft onto the lock; only a key that fits the cavity, turned so, drops into it. A key in the cavity presses the plunger under it down, and the bar from it to the gate with it. A key that does not go in stays on the lock, behind the glass, until the room is started again. A carried piece turns about the upright, tilts forward and back about the level line square to where you look, and rolls left and right about where you look.',
  palette: 'twilight',
  size: SIZE,
  // The plants would stand in the room's front corners, behind the hall's front wall.
  dressing: { plants: false },
  spawn: { at: [-2.3, 1.7], look: [-4.1, 0.8, 0.2] },
  variants: VARIANTS,
  solution: (lock): SolutionStep[] => [
    { take: lock.key },
    { put: lock.key, at: inTheHopper({ key: lock.key, turn: quatFromEuler(lock.cavityTurn) }), rot: eulerOf({ turn: answerTurn({ lock }) }) },
    { click: 'gate', times: 1 },
  ],
  build(r, lock) {
    const shape = lockShapeOf({ lock });

    // The hall's back and front walls, a little in from the room's own.
    r.body({
      name: 'end walls', at: [0, 0, 0], fixed: true, color: PLASTER,
      parts: [-1, 1].map((side) => part.box([SIZE[0], HEIGHT, END_THICK], { at: [0, HEIGHT / 2, side * (HALL_HALF_DEPTH + END_THICK / 2)] })),
    });

    // The partition: two walls from floor to ceiling across the hall, the passage between them, each with a doorway; the
    // west wall has the hopper's duct through it into the cell, the east wall the cell's window and the bar's slot.
    const ductOuter: Extent = {
      min: [DUCT_MOUTH, DUCT_FLOOR - DUCT_WALL, LOCK_Z - DUCT_HALF - DUCT_WALL], max: [DUCT_END + DUCT_WALL, DUCT_FLOOR + DUCT_HIGH + DUCT_WALL, LOCK_Z + DUCT_HALF + DUCT_WALL],
    };
    const doorOf = ({ x, door }: { x: number; door: [number, number] }): Extent => ({ min: [x - SKIN, 0, door[0]], max: [x + SKIN, DOOR_HEIGHT, door[1]] });
    const slabOf = ({ x }: { x: number }): Extent => ({ min: [x - SKIN / 2, 0, -HALL_HALF_DEPTH], max: [x + SKIN / 2, HEIGHT, HALL_HALF_DEPTH] });
    const windowHole: Extent = { min: [PASSAGE_HALF - SKIN, WINDOW.y[0], WINDOW.z[0]], max: [PASSAGE_HALF + SKIN, WINDOW.y[1], WINDOW.z[1]] };
    const barSlot: Extent = { min: [PASSAGE_HALF - SKIN, BAR_Y - BAR / 2 - TRAVEL - 0.006, BAR_ROUTE_Z - STEM / 2 - 0.006], max: [PASSAGE_HALF + SKIN, BAR_Y + BAR / 2 + 0.006, BAR_ROUTE_Z + STEM / 2 + 0.006] };
    r.body({
      name: 'partition, west wall', at: [0, 0, 0], fixed: true, color: PLASTER,
      parts: wallParts({ slab: slabOf({ x: -PASSAGE_HALF }), openings: [doorOf({ x: -PASSAGE_HALF, door: WEST_DOOR }), ductOuter], across: 0 }),
    });
    r.body({
      name: 'partition, east wall', at: [0, 0, 0], fixed: true, color: PLASTER,
      parts: wallParts({ slab: slabOf({ x: PASSAGE_HALF }), openings: [doorOf({ x: PASSAGE_HALF, door: EAST_DOOR }), windowHole, barSlot], across: 0 }),
    });
    // The cell: a cross wall closing the passage's back end, and a glass floor over the bar, which the box stands on, a
    // hole in it for the plunger's stem: a key falling off the box lands on the glass, never on the bar.
    const cellFront: Extent = { min: [-PASSAGE_INNER, 0, CELL_FRONT], max: [PASSAGE_INNER, HEIGHT, CELL_FRONT + SKIN] };
    r.body({ name: 'cell', at: [0, 0, 0], fixed: true, color: PLASTER, parts: wallParts({ slab: cellFront, openings: [], across: 2 }) });
    const stemAt = inRoom({ point: [shape.pocket.x, 0, shape.pocket.z] });
    const cellFloor: Extent = { min: [-PASSAGE_INNER, STAND_TOP - CELL_GLASS, -HALL_HALF_DEPTH], max: [PASSAGE_INNER, STAND_TOP, CELL_FRONT] };
    const stemThrough = extentAround({ middle: [stemAt[0], STAND_TOP, stemAt[2]], half: [0.025, CELL_GLASS, 0.025] });
    r.body({
      name: 'cell floor', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: boxesOf({ within: [cellFloor], without: [stemThrough] }).map((extent) => blockOf({ extent })),
    });
    r.body({
      name: 'window', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [boxIn({ extent: { min: [PASSAGE_HALF - 0.006, WINDOW.y[0], WINDOW.z[0]], max: [PASSAGE_HALF + 0.006, WINDOW.y[1], WINDOW.z[1]] } })],
    });
    // Across the east chamber's floor the bar runs in an iron channel under a strip of glass, the pin rising out of its end:
    // a key set down or falling there lands on the channel, never on the bar.
    const channelRuns = ({ grow }: { grow: number }): Extent[] => [
      { min: [PASSAGE_OUTER, 0, BAR_ROUTE_Z - grow], max: [PIN_X + grow, CHANNEL_TOP, BAR_ROUTE_Z + grow] },
      { min: [PIN_X - grow, 0, PIN_Z - grow], max: [PIN_X + grow, CHANNEL_TOP, BAR_ROUTE_Z + grow] },
    ];
    const channelOuter = channelRuns({ grow: CHANNEL_HALF + CHANNEL_WALL }), channelInner = channelRuns({ grow: CHANNEL_HALF });
    r.body({
      name: 'channel', at: [0, 0, 0], fixed: true, color: IRON_DARK,
      parts: boxesOf({ within: channelOuter, without: channelInner }).map((extent) => blockOf({ extent, options: { unlined: true } })),
    });
    const pinThrough = extentAround({ middle: [PIN_X, CHANNEL_TOP, PIN_Z], half: [HASP_HOLE / 2, 0.02, HASP_HOLE / 2] });
    r.body({
      name: 'channel glass', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: boxesOf({ within: channelOuter.map((extent) => ({ min: [extent.min[0], CHANNEL_TOP, extent.min[2]], max: [extent.max[0], CHANNEL_TOP + CELL_GLASS, extent.max[2]] })), without: [pinThrough] })
        .map((extent) => blockOf({ extent })),
    });

    // The hopper: a square iron duct from the west chamber through the west wall to over the lock, a diamond hole in its
    // floor there (the shaft's top, turned as the lock is), and the shaft down from it to a hand's breadth over the box.
    const diamond = SHAFT_HALF * Math.SQRT2;
    const floorY: [number, number] = [DUCT_FLOOR - DUCT_WALL, DUCT_FLOOR];
    const zSide = DUCT_HALF + DUCT_WALL;
    const floorPieces: PartDef[] = [
      blockOf({ extent: { min: [DUCT_MOUTH, floorY[0], LOCK_Z - zSide], max: [LOCK_X - diamond, floorY[1], LOCK_Z + zSide] }, options: { unlined: true } }),
      blockOf({ extent: { min: [LOCK_X + diamond, floorY[0], LOCK_Z - zSide], max: [DUCT_END + DUCT_WALL, floorY[1], LOCK_Z + zSide] }, options: { unlined: true } }),
      // The middle, either side of the diamond: four pieces, each above or below one of its sides.
      ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.hull([floorY[0], floorY[1]].flatMap((y) => [
        [LOCK_X + sideX * diamond, y, LOCK_Z], [LOCK_X, y, LOCK_Z + sideZ * diamond], [LOCK_X, y, LOCK_Z + sideZ * zSide], [LOCK_X + sideX * diamond, y, LOCK_Z + sideZ * zSide],
      ] as Vec3[]), { unlined: true }))),
    ];
    const ductTop = DUCT_FLOOR + DUCT_HIGH;
    const ductWalls: Extent[] = [
      { min: [DUCT_MOUTH, ductTop, LOCK_Z - zSide], max: [DUCT_END + DUCT_WALL, ductTop + DUCT_WALL, LOCK_Z + zSide] },
      ...[-1, 1].map((side): Extent => ({ min: [DUCT_MOUTH, DUCT_FLOOR, side < 0 ? LOCK_Z - zSide : LOCK_Z + DUCT_HALF], max: [DUCT_END + DUCT_WALL, ductTop, side < 0 ? LOCK_Z - DUCT_HALF : LOCK_Z + zSide] })),
      { min: [DUCT_END, DUCT_FLOOR, LOCK_Z - DUCT_HALF], max: [DUCT_END + DUCT_WALL, ductTop, LOCK_Z + DUCT_HALF] },
    ];
    const shaftWalls: Extent[] = [-1, 1].flatMap((side) => [
      { min: [side < 0 ? -SHAFT_HALF - SHAFT_WALL : SHAFT_HALF, SHAFT_BOTTOM, -SHAFT_HALF - SHAFT_WALL], max: [side < 0 ? -SHAFT_HALF : SHAFT_HALF + SHAFT_WALL, floorY[0], SHAFT_HALF + SHAFT_WALL] },
      { min: [-SHAFT_HALF, SHAFT_BOTTOM, side < 0 ? -SHAFT_HALF - SHAFT_WALL : SHAFT_HALF], max: [SHAFT_HALF, floorY[0], side < 0 ? -SHAFT_HALF : SHAFT_HALF + SHAFT_WALL] },
    ]);
    r.body({
      name: 'hopper', at: [0, 0, 0], fixed: true, color: HOPPER_IRON,
      parts: [
        ...floorPieces,
        // Ink round the diamond, which the pieces' own lines do not draw where they meet.
        ...[-1, 1].flatMap((side) => [
          inkLine({ from: [side * SHAFT_HALF, DUCT_FLOOR, -SHAFT_HALF], to: [side * SHAFT_HALF, DUCT_FLOOR, SHAFT_HALF], place: aboutTheLock }),
          inkLine({ from: [-SHAFT_HALF, DUCT_FLOOR, side * SHAFT_HALF], to: [SHAFT_HALF, DUCT_FLOOR, side * SHAFT_HALF], place: aboutTheLock }),
        ]),
        ...ductWalls.map((extent) => blockOf({ extent, options: { unlined: true } })),
        // Ink round the duct's mouth, inside and out, and along its outer edges back to the wall.
        ...edgeLines({ extent: { min: [DUCT_MOUTH, DUCT_FLOOR, LOCK_Z - DUCT_HALF], max: [DUCT_MOUTH, ductTop, LOCK_Z + DUCT_HALF] } }),
        ...edgeLines({ extent: { min: [DUCT_MOUTH, DUCT_FLOOR - DUCT_WALL, LOCK_Z - zSide], max: [-PASSAGE_OUTER, ductTop + DUCT_WALL, LOCK_Z + zSide] } }),
        ...shaftWalls.map((extent) => blockOf({ extent, place: aboutTheLock })),
      ],
    });

    // The rack: a table against the west wall, the keys lying along it.
    const rackLegs = [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.06, RACK_TOP - RACK_SIZE[1], 0.06], {
      at: [sideX * (RACK_SIZE[0] / 2 - 0.06), (RACK_TOP - RACK_SIZE[1]) / 2 - RACK_TOP, sideZ * (RACK_SIZE[2] / 2 - 0.08)], color: WOOD_DARK,
    })));
    const rack = r.body({
      name: 'rack', at: [RACK_X, RACK_TOP, 0], fixed: true, color: WOOD,
      parts: [
        part.box(RACK_SIZE, { at: [0, -RACK_SIZE[1] / 2, 0] }),
        ...rackLegs,
        ...[-1, 1].map((side) => part.box([RACK_SIZE[0] - 0.12, 0.06, 0.03], { at: [0, -RACK_TOP + 0.22, side * (RACK_SIZE[2] / 2 - 0.08)], color: WOOD_DARK })),
        part.box([0.03, 0.06, RACK_SIZE[2] - 0.16], { at: [-(RACK_SIZE[0] / 2 - 0.06), -RACK_TOP + 0.22, 0], color: WOOD_DARK }),
        // A felt pad under each place.
        ...RACK_ZS.map((z) => part.box([0.4, 0.004, 0.4], { at: [0, 0.002, z], color: '#4b4568', visualOnly: true, unlined: true })),
      ],
    });
    // Where a key lies at each place, resting on the rack: every key's box is the same, so a place takes any key so turned.
    const placeAt = ({ index }: { index: number }): Vec3 => {
      const { key, rot } = lock.rack[index];
      return [RACK_X, RACK_TOP + heightOf({ key, turn: quatFromEuler(rot) }) / 2, RACK_ZS[index]];
    };
    const keys = Object.fromEntries(KEY_NAMES.map((name) => {
      const index = lock.rack.findIndex((place) => place.key === name);
      return [name, r.body({
        name, at: placeAt({ index }), rot: lock.rack[index].rot, mass: 8, color: KEY_COLOR,
        carry: true, seatsOnly: true, friction: 0.6, restitution: 0, linearDamping: 12, angularDamping: 0.6,
        parts: KEY_MIDDLES[name].map((middle) => part.hull(cornersOf({ extent: extentAround({ middle: [0, 0, 0], half: [CELL / 2, CELL / 2, CELL / 2] }) }), { at: middle })),
      })];
    })) as Record<KeyName, BodyRef>;
    for (const [index, place] of lock.rack.entries()) {
      r.seat({
        name: `rack ${index + 1}`, body: rack, at: placeAt({ index }), rot: place.rot,
        accepts: KEY_NAMES.map((name) => keys[name]), attach: 'weld', holding: keys[place.key],
      });
    }

    // The gateway in the back wall: two posts and a lintel, the dark of the way on behind the gate.
    r.body({
      name: 'gateway', at: [0, 0, 0], fixed: true, color: '#8d86a8',
      parts: [
        ...[[HINGE_X + 0.02, HINGE_X + 0.02 + POST], [LATCH_X - 0.01 - POST, LATCH_X - 0.01]].map(([from, to]) =>
          boxIn({ extent: { min: [from, 0, GATE_WALL], max: [to, 2.26, POST_OUT] } })),
        boxIn({ extent: { min: [LATCH_X - 0.01 - POST, 2.12, GATE_WALL], max: [HINGE_X + 0.02 + POST, 2.26, POST_OUT] } }),
        boxIn({ extent: { min: [LATCH_X - 0.01, 0, GATE_WALL + 0.001], max: [HINGE_X + 0.02, 2.12, GATE_WALL + 0.005] }, options: { color: DARK, visualOnly: true, unlined: true } }),
      ],
    });

    // The gate: a planked leaf on the east post, opening into the chamber, a hasp out past its latch edge over the west
    // post, where the pin rises through it.
    const leafWidth = HINGE_X - LATCH_X, leafTall = LEAF_TOP - LEAF_FOOT;
    const leafAt: Vec3 = [(LATCH_X + HINGE_X) / 2, (LEAF_FOOT + LEAF_TOP) / 2, POST_OUT - LEAF_THICK / 2];
    const toLeaf: Place = ({ point }) => sub(point, leafAt);
    const haspZ: [number, number] = [POST_OUT + 0.003, PIN_Z + 0.04];
    const holeX: [number, number] = [PIN_X - HASP_HOLE / 2, PIN_X + HASP_HOLE / 2], holeZ: [number, number] = [PIN_Z - HASP_HOLE / 2, PIN_Z + HASP_HOLE / 2];
    const haspY: [number, number] = [HASP_Y, HASP_Y + HASP_THICK];
    const haspPieces: Extent[] = [
      { min: [LATCH_X + 0.01, haspY[0], POST_OUT - 0.005], max: [LATCH_X + 0.1, haspY[1], haspZ[1]] },
      { min: [holeX[1], haspY[0], haspZ[0]], max: [LATCH_X + 0.01, haspY[1], haspZ[1]] },
      { min: [holeX[0] - 0.022, haspY[0], haspZ[0]], max: [holeX[0], haspY[1], haspZ[1]] },
      { min: [holeX[0], haspY[0], haspZ[0]], max: [holeX[1], haspY[1], holeZ[0]] },
      { min: [holeX[0], haspY[0], holeZ[1]], max: [holeX[1], haspY[1], haspZ[1]] },
    ];
    const braceRise = leafTall - 0.64, braceRun = leafWidth - 0.2;
    const braceFace = LEAF_THICK / 2 + 0.01;
    const gate = r.body({
      name: 'gate leaf', at: leafAt, mass: 14, color: GATE_WOOD,
      parts: [
        // Planks, a ledge across top and foot and a brace between.
        ...[0, 1, 2, 3, 4].map((index) => part.box([leafWidth / 5 - 0.006, leafTall, LEAF_THICK - 0.01], {
          at: [-leafWidth / 2 + (index + 0.5) * leafWidth / 5, 0, -0.005],
        })),
        ...[-1, 1].map((side) => part.box([leafWidth - 0.06, 0.14, 0.03], { at: [0, side * (leafTall / 2 - 0.25), braceFace], color: '#5f4529' })),
        // The brace, from low by the hinge to high by the latch.
        part.hull([-1, 1].flatMap((face) => [-1, 1].flatMap((end) => [-1, 1].map((edge) => {
          const across = 0.06 / trig.hypot(braceRun, braceRise);
          return [end * braceRun / 2 + edge * braceRise * across, -end * braceRise / 2 + edge * braceRun * across, braceFace + face * 0.015] as Vec3;
        }))), { color: '#5f4529' }),
        ...haspPieces.map((extent) => blockOf({ extent, place: toLeaf, options: { color: IRON_DARK } })),
        // A ring to pull it by.
        part.cylinder(0.04, 0.012, { at: [-(leafWidth / 2 - 0.16), 1.0 - leafAt[1], LEAF_THICK / 2 + 0.04], rot: [90, 0, 0], color: IRON_DARK }),
      ],
    });
    const gateHinge = r.hinge(r.room, gate, {
      at: [HINGE_X, 1.0, POST_OUT], axis: [0, 1, 0], stops: [0, OPEN], maxForce: 80,
      handle: { name: 'gate', at: [-(leafWidth / 2 - 0.16), 1.0 - leafAt[1], LEAF_THICK / 2 + 0.04], normal: [0, 0, 1], look: 'grip' },
    });

    // The box: a fixed block of iron standing on the cell's glass floor, its cavity a shaft down each column of the key.
    r.body({ name: 'lock', at: BOX_AT, rot: [0, STANCE, 0], fixed: true, color: IRON, parts: ironParts({ shape }) });

    // The plunger: the pocket's floor, on a slide, held up by a spring, and the bar it carries along the floor to the pin.
    // The key sitting in the cavity weighs it down, and the pin with it, out of the gate's hasp.
    const plungerAt = inRoom({ point: [0, shape.plungerBase, 0] });
    const toPlunger: Place = ({ point }) => sub(point, plungerAt);
    // Its parts in the cavity are worked out in the box's frame: into the room, then into the plunger's own.
    const fromBox = ({ pieces }: { pieces: PartDef[] }): PartDef[] => pieces.map((piece) => {
      if (piece.shape.kind !== 'hull') throw new Error('key-and-lock: the plunger is made of hulls');
      return { ...piece, shape: { ...piece.shape, points: piece.shape.points.map((point) => toPlunger({ point: inRoom({ point }) })) } };
    });
    const barBottom = BAR_Y - BAR / 2, barTop = barBottom + BAR;
    const half = STEM / 2;
    const bar: Extent[] = [
      { min: [stemAt[0] - half, barBottom, Math.min(stemAt[2], BAR_ROUTE_Z) - half], max: [stemAt[0] + half, barTop, Math.max(stemAt[2], BAR_ROUTE_Z) + half] },
      { min: [stemAt[0] - half, barBottom, BAR_ROUTE_Z - half], max: [PIN_X + half, barTop, BAR_ROUTE_Z + half] },
      { min: [PIN_X - half, barBottom, PIN_Z - half], max: [PIN_X + half, barTop, BAR_ROUTE_Z + half] },
      { min: [PIN_X - half, barBottom, PIN_Z - half], max: [PIN_X + half, HASP_Y + HASP_THICK + PIN_PROUD, PIN_Z + half] },
    ];
    const plunger = r.body({
      name: 'plunger', at: plungerAt, mass: 3, color: BRASS,
      parts: [...fromBox({ pieces: plungerParts({ shape }) }), ...bar.map((extent) => blockOf({ extent, place: toPlunger, options: { color: IRON_DARK } }))],
    });
    r.slide(r.room, plunger, { at: plungerAt, axis: [0, 1, 0], limits: [-TRAVEL, 0], friction: 1 });
    // Held up against its top stop with 30 N to spare; under the key's 78 N it goes down its whole travel with 30 N to spare.
    const springLength = barBottom - 0.02, stiffness = 600, held = 3 * 9.81 + 30;
    r.spring(r.room, plunger, { anchorA: [stemAt[0], 0.02, stemAt[2]], anchorB: [stemAt[0], barBottom, stemAt[2]], rest: springLength + held / stiffness, stiffness });

    // In the hopper a seat for each key and each of its 24 turns square to the lock, on the room: each sets its key so
    // turned over the shaft, and lets it go. The one turn of the one key whose cubes are the cavity's drops into it.
    const keyNameOf = ({ piece }: { piece: BodyRef }): KeyName => KEY_NAMES.find((name) => keys[name] === piece)!;
    const { fitting } = r.turnSeats({
      pieces: KEY_NAMES.map((name) => keys[name]), frame: [0, STANCE, 0], attach: 'rest', radius: 0.05,
      name: ({ piece, index }) => `hopper, ${keyNameOf({ piece })} ${index + 1}`,
      at: ({ piece, quat }) => inTheHopper({ key: keyNameOf({ piece }), turn: quat }),
      fits: ({ piece, quat }) => dropsIn({ shape, key: keyNameOf({ piece }), turn: quat }),
    });
    const dropping = fitting.length;
    if (dropping !== 1) throw new Error(`key-and-lock: ${dropping} turns of the keys drop into the lock, not one`);

    const opened: Check = (sim) => sim.jointPosition(gateHinge.id) > OPEN - 0.25;
    r.goal(opened);
  },
});
