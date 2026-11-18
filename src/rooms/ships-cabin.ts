//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ship's cabin: a ship's cabin built on a slipway in a shed, heeled over: its floor, walls, deckhead, bunk, table,
// locker, rack, porthole and door all square to each other and turned together about the fore-and-aft line, in a
// shed whose floor and walls are level. The robot is a body here (body.ts) and comes up into the cabin out of a
// companion hatch. On the fore wall a shelf board rests on a bracket whose ledge is square to the wall; on a rack on
// the starboard wall lie five wedges, thin at one end, of 4, 8, 12, 16 and 20 degrees; over the table a lamp hangs on
// its chain from the deckhead, and on the table stand a glass basin of water and a red ball, resting against the
// table's fiddle on the low side. The goal: make the ball rest on the shelf, which has no lip.
//
// The crux is the true vertical against a tilted frame (the rod-and-frame test, the tilted room). Everything that
// looks like a level or a plumb in the cabin is square to the cabin, so turned with it; what gravity sets is the
// lamp's chain, the water's surface, the ball lying against the low fiddle, and through the porthole the shed's own
// posts and girts. The shelf is level only with the wedge whose slope matches the heel under it, thick end on the low
// side. The player's own view stays level (the view never rolls), so the screen's frame is true as well: what is
// asked is not to notice that the cabin is tilted but to judge by how much, and which way, against the wedges.
//
// The trap: trusting the cabin's frame. The board as it is lies square to the cabin and looks level; set on it, the
// ball rolls off (in 0.9 to 1.8 s). Distractors, in every variant: the right wedge the wrong way round, which doubles
// the tilt (16 to 32 degrees off); the wedges either side of the right one, 4 degrees off, on which the ball creeps off
// in 3.3 s (8 degrees off, 1.8 s); and the cabin's own lines, the deckhead's beams, the rail round the walls, the
// table, the porthole's rim and the door's frame, all of which say the bare shelf is level.
//
// Variants: how far the cabin heels and which way, and so which wedge, thick end which way. The room, the wedges, the
// goal and every count are the same in all three.
//   v0  12 degrees, port side down: the 12 degree wedge (wedge 3), thick end to port.
//   v1  16 degrees, starboard side down: the 16 degree wedge (wedge 4), thick end to starboard.
//   v2  8 degrees, port side down: the 8 degree wedge (wedge 2), thick end to port.
// Told apart by looking: the lamp hangs 1.35 m times the sine of the heel off the line square to the table through
// its middle (19, 28 and 37 cm), the water stands across the basin at the heel against its brass rim, the ball lies
// on the low side, and the shed's posts through the porthole lean by the heel against its rim. By trying: a board 4
// degrees off sends the ball off in about three seconds. No variant's answer opens another: another variant's wedge,
// set its way, leaves the board 4 to 28 degrees off level (v2's in v0 and v0's in v2, 4; every other pair 24 or 28).
//
// Choices:
// - The robot starts in a companion hatch on the cabin's middle line, aft, standing on the shed's floor, and walks up
//   two treads into the cabin. A body always starts on the shed's floor (y = 0; checkRoom wants it clear of every
//   part), and a cabin heeled either way puts its floor at that height only along the line it heels about; so the
//   heel's axis runs through the hatch, the floor is 52 cm up there, and the shed's floor shows at the hatch's foot,
//   besides through the porthole. That is a level patch, under the robot, and it is honest.
// - The porthole's glass shows the shed's wall, which above its rail is blank, so the shed's port wall carries
//   plumb posts and level girts (a fixed body of its own, outside the cabin): through the porthole a true line.
// - The board must come off for a wedge to go under it, and a carried piece is one at a time, so the board also goes
//   on edge in a slot along the bunk's inboard edge (its lee board's slot), or down anywhere it rests, as the wedges
//   do. A wedge laid on the board as a stop for the ball does nothing for a board that is not level, which the goal
//   wants.
// - The goal asks, besides the ball on the board's top (within its outline, resting on it to 8 mm), that the board be
//   level within 1.5 degrees, wherever it is. With loose puts a board levelled on the cabin's floor on a wedge, the
//   ball resting on it, would otherwise leave the room unsolved with nothing to say why. So a level board anywhere is
//   taken, the shed's
//   floor at the hatch's foot included, which is level and needs no wedge. A ball
//   on a board 4 degrees off takes over three seconds to leave it, past the goal's one second; "rest" is the ball on a
//   level board. Every wrong way of seating a wedge leaves the board 4 degrees off or more, so 1.5 decides nothing
//   but that. The robot cannot stop the ball either: the locker under the shelf keeps it 21 cm from the board.
// - The ball rolls a little stiffly (angular damping 20): the engine has no rolling resistance, and on a board level
//   to its few thousandths of a degree a free ball would creep off in seconds. So damped it rolls off a board 4 degrees
//   off at about 9 cm a second, and down the cabin's floor at 17 to 34 cm a second.
// - Wedges and board seats: on the bracket every wedge goes either way across it (two seats each, 40 degrees' play, as
//   they are 180 apart), the board on any wedge's slope; in the rack every cubby takes every wedge either way along it.
//   The wedges lie fore and aft in the rack, so every one needs a quarter turn before the bracket takes it, and the
//   turn either way is a choice of which end goes where. Seated on the bracket a wedge is welded, and the board welded
//   on its slope: resting there by contact it would stand up to 0.07 degrees off and rock. The wedges weigh 3 kg each,
//   as the weld holding the board sags with the board's weight against the wedge's: 1.5 kg on 3 kg leaves the board
//   0.008 degrees off at the answer (1.3 kg wedges would leave it 0.017 to 0.027), and the ball creeps 7 mm in 30 s.
// - The angles: 8, 12 and 16 degrees, with wedges every 4 degrees, so that a near miss is 4
//   degrees off, plain once the ball is on, and the heel's three sizes are told apart by eye against the cabin.
//
// How it is built:
// - The cabin is one fixed body, its parts in its own frame (x athwartships, z fore and aft, y up from its floor's
//   top), turned by the heel about z through the floor's middle line, 52 cm up. Everything else the cabin holds is
//   placed by composing poses in that frame (cabinPose, compose, placedInShed): the wedges in their cubbies, the seats,
//   the tank, the lamp's hook, the solution's points. A wedge on the ledge is at onLedge, the board on a wedge at
//   boardOnWedge in the wedge's own frame (part.wedge's slope runs through its middle, down from -x), so the board's
//   seat on each wedge is given where that wedge is built and moves with it.
// - The hatch's sides and treads go down to 80 cm under the floor, below the shed's floor at every heel; the hatch is
//   1.12 m across so that the robot, upright, clears its leaning sides by 4 cm at 16 degrees (checkRoom's test is by
//   each part's box). The treads rise 17 cm each at the middle, 25 at most under the robot's foot, which steps 30.
// - The lamp is 1.5 kg, damped (2, 4), on a rope from a hook under the second beam, built plumb under it. The table is
//   built against the port wall with a cupboard to the floor, the locker and bunk are solid, so a ball that rolls off
//   ends in sight against the low wall or a piece of furniture, and can be taken again.
// - The basin is an open glass box with a tank in it (9.8 L, 9 cm deep standing level), 2.9 cm under its low rim at
//   16 degrees; a brass rim round its mouth and foot is what the water's line is read against.
// - The solution first walks the robot up out of the hatch to stand before the locker: at the hatch's foot its eye is
//   1.1 m over the cabin's floor and the shelf's top is out of its sight. Walking straight across the hatch's mouth,
//   the robot can come to stand on a coaming's top edge over the opening; a step on and it drops into the hatch and
//   walks up the treads again. And the deckhead is a body, so the solution seen from above, which cuts away the
//   shed's ceiling, sees only the deckhead.
//
// At rest for 60 s the board on its bracket moves 0.1 mm and the ball against its fiddle 2 mm. The robot walks up the
// treads and about the floor, and back down into the hatch. With any wedge either way under the board, in every
// variant, the ball set on the board stays only at the answer, and leaves the board in 3.3 s at 4 degrees off, 1.8 s
// at 8, 1.2 s on the bare shelf at 12 and 0.85 s at 16. The board is refused on any wedge in the rack, and a wedge
// refused on the bracket under the board, or carried as it was taken. Every put of the solution can be made by a
// player.
//
// Every one of the 30 ways to set a wedge, in every variant: only the answer opens, the board
// 0.006 degrees off level; every other leaves it 4 to 36 degrees off, and on a 4-degree near miss the ball leaves in
// 3.0 s and the goal never holds over 10 s. A wrong wedge shows which way it is off (the ball leaves by the low end
// if it is too thin, the high end if
// too thick) and how far by how fast (3.0 s at 4 degrees off, 1.6 s at 8, 1.2 s at 12), and the ball's place against
// the low fiddle gives the side for nothing. The ball on the
// bare board leaves in 1.17, 0.93 and 1.63 s, telling the heel's size to one who times it.
// These fail: the wedge pulled from under the board (the board drops loose onto the ledge at the heel and goes
// back to its slot, or anywhere it rests); the board on a wedge still in its rack (refused, "taken"); pieces set down
// elsewhere (they go down loose as well as to their seats, and nothing loose holds the ball on a board that is not
// level); the robot on either coaming (it walks back, gaining nothing); a rolled-off ball (it ends on the low side, in
// sight, and is taken again).
//
// So the room can be played with its goal hidden, the board carries a round spot in the goal's colour in the
// middle of each face, drawn only. Without the words nothing would say the ball belongs on the shelf: the basin, or
// levelling the table, would be as likely. Not a painted zone, which is a level patch and would give a true horizontal
// right at the shelf, nor a ghost of the ball, whose height would name the wedge: the spot rides with the board,
// square to it, so it says where the ball goes and nothing about the heel. It is on both faces, so it shows whichever
// way the board faces standing on edge in its slot.

import { defineRoom, part, type BodyRef, type Builder } from '../core/builder.ts';
import { add, deg, eulerOf, quatAxisAngle, quatConj, quatFromEuler, quatMul, rotate, sub, type Quat, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

// --- The variants: how far the cabin heels, and which way (degrees about the fore-and-aft line: + its port side down,
// - its starboard side down).
interface Heel { degrees: number }
const VARIANTS: readonly Heel[] = [{ degrees: 12 }, { degrees: -16 }, { degrees: 8 }];

// --- The wedges, top of the rack to bottom: the angle of each one's slope (degrees). The same five in every variant.
const WEDGE_ANGLES = [4, 8, 12, 16, 20] as const;
const WEDGE_LENGTH = 0.42, WEDGE_DEPTH = 0.18;
/**
 * Every wedge weighs this (kg), and the board less: the weld that holds the board on a wedge's slope sags with the
 * board's weight against the wedge's, so a heavy wedge keeps the board level to 0.008 degrees (see the header).
 */
const WEDGE_MASS = 3, BOARD_MASS = 1.5;
const wedgeName = ({ index }: { index: number }) => `wedge ${index + 1}`;
const wedgeHeight = ({ angle }: { angle: number }) => WEDGE_LENGTH * trig.tan(deg(angle));

// --- The cabin, in its own frame: x athwartships (port -x, starboard +x), z fore and aft (fore -z), y up from the top
// of its floor; its origin is the middle of the floor, on the line it heels about.
const INSIDE_HALF = 1.7; // the inside, x and z, from the middle to the walls' faces
const INSIDE_HEIGHT = 2.2; // the floor's top to the deckhead's underside
const WALL = 0.08;
const FLOOR = 0.06;
const OUTSIDE_HALF = INSIDE_HALF + WALL;
/** Where the floor's top stands over the line the cabin heels about, in the shed: enough for the low side at 16°. */
const AXIS_HEIGHT = 0.52;
const CABIN_AT: Vec3 = [0, AXIS_HEIGHT, 0];

// The companion hatch, aft in the middle of the floor, which the robot comes up out of: its opening, the shaft's sides
// down to the shed's floor, and two treads.
const HATCH_HALF = 0.56;
const HATCH_FORE = 0.62;
const SHAFT_SIDE = 0.04;
const SHAFT_FOOT = -0.8; // below the shed's floor at every heel
const COAMING = 0.12;
const TREADS = [{ fore: HATCH_FORE, aft: HATCH_FORE + 0.25, top: -0.175 }, { fore: HATCH_FORE + 0.25, aft: HATCH_FORE + 0.5, top: -0.35 }];

// The shelf: a bracket on the fore wall, its ledge square to the wall, and the board on it.
const LEDGE_TOP = 1.1;
const LEDGE: Vec3 = [0.36, 0.03, 0.22];
const BOARD: Vec3 = [0.6, 0.025, 0.24];
const SPOT_RADIUS = 0.07, SPOT_THICKNESS = 0.002; // the goal-coloured spot drawn on each face of the board
const SHELF_Z = -INSIDE_HALF + 0.005 + BOARD[2] / 2; // the board's middle, 5 mm off the wall
const LOCKER = { halfWidth: 0.7, depth: 0.45, height: 0.5 };

// The rack on the starboard wall: five cubbies, one above another, each a wedge lying fore and aft.
const RACK_FLOORS = [1.18, 0.96, 0.74, 0.52, 0.3];
const RACK_Z = -0.9, RACK_LENGTH = 0.6, RACK_DEPTH = 0.26, RACK_BOARD = 0.02;
const RACK_X = INSIDE_HALF - 0.035 - WEDGE_DEPTH / 2; // a wedge's middle, across

// The bunk along the port wall aft, and the slot along its inboard edge that the board stands in, on edge.
const BUNK = { inboard: -1.02, fore: -0.2, aft: 1.6, base: 0.42, mattress: 0.1 };
const SLOT_X = BUNK.inboard - 0.05, SLOT_Z = 0.7;

// The table along the port wall fore, its fiddles, the basin on it and the lamp over it.
const TABLE = { port: -INSIDE_HALF, starboard: -0.45, fore: -1.15, aft: -0.35, top: 0.74, slab: 0.04 };
const TABLE_MIDDLE_X = (TABLE.port + TABLE.starboard) / 2;
const FIDDLE = { thickness: 0.03, height: 0.035 };
const BASIN_HOLLOW: Vec3 = [0.42, 0.18, 0.26];
const BASIN_GLASS = 0.006;
const BASIN_AT: [number, number] = [TABLE_MIDDLE_X, -0.92];
/** Litres: 9 cm deep standing level, 2.9 cm under the low rim at 16 degrees. */
const BASIN_WATER = 9.8;
const BEAMS = [-1.4, -0.75, -0.1, 0.55, 1.2]; // the deckhead's beams, fore and aft
const LAMP_AT: [number, number] = [TABLE_MIDDLE_X, BEAMS[1]]; // under the second beam, over the table's middle
const HOOK_Y = INSIDE_HEIGHT - 0.09 - 0.02; // the hook's eye, under the beam
const CHAIN = 0.5;

// The ball, and what the goal allows.
const BALL_RADIUS = 0.04;
const BALL_Z = -0.55;
const LEVEL_WITHIN = 1.5; // degrees
/** Where the solution stands, up out of the hatch before the locker, the shelf's top in sight (x, z in the shed). */
const STAND_AT: [number, number] = [0.25, -0.9];
/**
 * The ball's angular damping (1/s): a ball that rolls a little stiffly, as a cork one does, so that it stays put on a
 * board level to the engine's few thousandths of a degree, and still rolls off one 4 degrees out, at 9 cm a second.
 */
const BALL_ROLLING_DRAG = 20;

// The porthole, in the port wall over the table: an eight-sided opening.
const PORTHOLE = { z: -0.75, y: 1.45, half: 0.17, corner: 0.1 };

// The door, drawn on the starboard wall aft.
const DOOR = { fore: 0.55, aft: 1.35, height: 1.95 };

// The shed: its size, and the timbers framing its port wall, which show through the porthole, plumb and level.
const SHED: Vec3 = [6, 3.6, 4.6];
const SHED_POSTS = [-1.8, -0.9, 0, 0.9, 1.8];
const SHED_GIRTS = [0.6, 1.2, 1.8, 2.4, 3.0];
const TIMBER = '#6b5640';

const WOOD = '#c39a68', WOOD_DARK = '#8f6a45', PANEL = '#ddc8a4', DECK = '#b98a5a', DECKHEAD = '#f2ece0';
const BRASS = '#c9a43a', GLOBE = '#fff3cf', CLOTH = '#6f8fb4', WEDGE_WOOD = '#d8b878', BOARD_WOOD = '#e3c08a', BALL_RED = '#d2452f';

/** A pose: where a body's origin is and how it is turned. */
interface Pose { at: Vec3; turn: Quat }
const compose = ({ outer, inner }: { outer: Pose; inner: Pose }): Pose =>
  ({ at: add(outer.at, rotate(outer.turn, inner.at)), turn: quatMul(outer.turn, inner.turn) });
const turnAbout = ({ axis, degrees }: { axis: Vec3; degrees: number }): Quat => quatAxisAngle(axis, deg(degrees));
const IDENTITY_TURN: Quat = [0, 0, 0, 1];

/** The cabin's pose in the shed for a heel. */
const cabinPose = ({ heel }: { heel: Heel }): Pose => ({ at: CABIN_AT, turn: quatFromEuler([0, 0, heel.degrees]) });
/** A point given in the cabin's frame, where it stands in the shed. */
const inShed = ({ heel, point }: { heel: Heel; point: Vec3 }): Vec3 => compose({ outer: cabinPose({ heel }), inner: { at: point, turn: IDENTITY_TURN } }).at;
/** A pose given in the cabin's frame, as a seat or a put takes it in the shed: its point and its rot (degrees). */
const placedInShed = ({ heel, pose }: { heel: Heel; pose: Pose }): { at: Vec3; rot: Vec3 } => {
  const placed = compose({ outer: cabinPose({ heel }), inner: pose });
  return { at: placed.at, rot: eulerOf({ turn: placed.turn }) };
};

/** A wedge's turn on the ledge, in the cabin's frame: its thick end to port (-x) or to starboard. */
const ledgeTurn = ({ thickEnd }: { thickEnd: 'port' | 'starboard' }): Quat =>
  thickEnd === 'port' ? IDENTITY_TURN : turnAbout({ axis: [0, 1, 0], degrees: 180 });
/** A wedge lying on the ledge, in the cabin's frame. */
const onLedge = ({ angle, thickEnd }: { angle: number; thickEnd: 'port' | 'starboard' }): Pose =>
  ({ at: [0, LEDGE_TOP + wedgeHeight({ angle }) / 2, SHELF_Z], turn: ledgeTurn({ thickEnd }) });
/** A wedge's turn in a cubby, in the cabin's frame: its thick end aft (+z) or fore. */
const rackTurn = ({ thickEnd }: { thickEnd: 'aft' | 'fore' }): Quat => turnAbout({ axis: [0, 1, 0], degrees: thickEnd === 'aft' ? 90 : -90 });
const inCubby = ({ cubby, angle, thickEnd }: { cubby: number; angle: number; thickEnd: 'aft' | 'fore' }): Pose =>
  ({ at: [RACK_X, RACK_FLOORS[cubby] + wedgeHeight({ angle }) / 2, RACK_Z], turn: rackTurn({ thickEnd }) });
/** The board lying on a wedge's slope, in the wedge's own frame (its slope runs down from its thick end at -x). */
const boardOnWedge = ({ angle }: { angle: number }): Pose => {
  const slope = deg(angle);
  return { at: [(BOARD[1] / 2) * trig.sin(slope), (BOARD[1] / 2) * trig.cos(slope), 0], turn: quatAxisAngle([0, 0, 1], -slope) };
};
/** The board on the bare ledge, and standing on edge in the slot along the bunk, in the cabin's frame. */
const BOARD_ON_LEDGE: Pose = { at: [0, LEDGE_TOP + BOARD[1] / 2, SHELF_Z], turn: IDENTITY_TURN };
const BOARD_IN_SLOT: Pose = {
  at: [SLOT_X, BUNK.base + BOARD[2] / 2 + 0.002, SLOT_Z],
  turn: quatMul(turnAbout({ axis: [0, 1, 0], degrees: -90 }), turnAbout({ axis: [1, 0, 0], degrees: -90 })),
};

/** The answer for a heel: the wedge whose slope matches it, its thick end on the low side. */
const answerOf = ({ heel }: { heel: Heel }) => ({
  index: WEDGE_ANGLES.indexOf(Math.abs(heel.degrees) as (typeof WEDGE_ANGLES)[number]),
  thickEnd: heel.degrees > 0 ? 'port' as const : 'starboard' as const,
});

/** A box part from its two corners, in the body's frame. */
const span = ({ from, to, options }: { from: Vec3; to: Vec3; options?: Parameters<typeof part.box>[1] }): PartDef =>
  part.box([Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), Math.abs(to[2] - from[2])], {
    ...options, at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2],
  });

/** A triangular prism across x, between the two `xs`, its corners (z, y): a knee, or a corner of the porthole. */
const prism = ({ xs, corners, options }: { xs: [number, number]; corners: [number, number][]; options?: Parameters<typeof part.hull>[1] }): PartDef =>
  part.hull(xs.flatMap((x) => corners.map(([z, y]) => [x, y, z] as Vec3)), options);

/** The cabin's shell: floor round the hatch, the hatch's shaft and treads, walls, deckhead and its beams. */
function shellParts(): PartDef[] {
  const outside = OUTSIDE_HALF, wallTop = INSIDE_HEIGHT + WALL;
  const parts: PartDef[] = [
    // The floor, round the hatch.
    span({ from: [-outside, -FLOOR, -outside], to: [outside, 0, HATCH_FORE], options: { color: DECK } }),
    span({ from: [-outside, -FLOOR, HATCH_FORE], to: [-HATCH_HALF - SHAFT_SIDE, 0, outside], options: { color: DECK } }),
    span({ from: [HATCH_HALF + SHAFT_SIDE, -FLOOR, HATCH_FORE], to: [outside, 0, outside], options: { color: DECK } }),
    // The hatch's shaft: its two sides, standing up through the floor as coamings, and the aft wall carried down.
    ...[-1, 1].map((side) => span({
      from: [side * HATCH_HALF, SHAFT_FOOT, HATCH_FORE], to: [side * (HATCH_HALF + SHAFT_SIDE), COAMING, INSIDE_HALF], options: { color: WOOD_DARK },
    })),
    span({ from: [-HATCH_HALF, SHAFT_FOOT, INSIDE_HALF], to: [HATCH_HALF, -FLOOR, outside], options: { color: WOOD_DARK } }),
    ...TREADS.map((tread) => span({ from: [-HATCH_HALF, SHAFT_FOOT, tread.fore], to: [HATCH_HALF, tread.top, tread.aft], options: { color: WOOD } })),
    // The deckhead and its beams.
    span({ from: [-outside, INSIDE_HEIGHT, -outside], to: [outside, wallTop, outside], options: { color: DECKHEAD } }),
    ...BEAMS.map((z) => span({ from: [-INSIDE_HALF, INSIDE_HEIGHT - 0.09, z - 0.04], to: [INSIDE_HALF, INSIDE_HEIGHT, z + 0.04], options: { color: DECKHEAD } })),
    // The lamp's hook, under the beam.
    part.cylinder(0.025, 0.02, { at: [LAMP_AT[0], HOOK_Y + 0.01, LAMP_AT[1]], color: BRASS, metal: true, visualOnly: true }),
    // The fore and aft walls, the whole width.
    span({ from: [-outside, -FLOOR, -outside], to: [outside, wallTop, -INSIDE_HALF], options: { color: PANEL } }),
    span({ from: [-outside, -FLOOR, INSIDE_HALF], to: [outside, wallTop, outside], options: { color: PANEL } }),
    // The starboard wall, whole.
    span({ from: [INSIDE_HALF, -FLOOR, -INSIDE_HALF], to: [outside, wallTop, INSIDE_HALF], options: { color: PANEL } }),
    // The port wall, round the porthole's square.
    ...portWallParts(),
    // A rail round the fore and aft walls at chest height, square to the cabin as everything in it is.
    ...[-1, 1].map((end) => span({
      from: [-INSIDE_HALF, 0.88, end * (INSIDE_HALF - 0.02)], to: [INSIDE_HALF, 0.93, end * INSIDE_HALF], options: { color: WOOD_DARK, visualOnly: true },
    })),
  ];
  return parts;
}

/** The port wall round an eight-sided porthole: four boxes round its square, a prism in each corner, rim and glass. */
function portWallParts(): PartDef[] {
  const wallTop = INSIDE_HEIGHT + WALL;
  const { z: middleZ, y: middleY, half, corner } = PORTHOLE;
  const wall: [number, number] = [-OUTSIDE_HALF, -INSIDE_HALF];
  const parts: PartDef[] = [
    span({ from: [wall[0], -FLOOR, -INSIDE_HALF], to: [wall[1], middleY - half, INSIDE_HALF], options: { color: PANEL } }),
    span({ from: [wall[0], middleY + half, -INSIDE_HALF], to: [wall[1], wallTop, INSIDE_HALF], options: { color: PANEL } }),
    span({ from: [wall[0], middleY - half, -INSIDE_HALF], to: [wall[1], middleY + half, middleZ - half], options: { color: PANEL } }),
    span({ from: [wall[0], middleY - half, middleZ + half], to: [wall[1], middleY + half, INSIDE_HALF], options: { color: PANEL } }),
  ];
  // The square's corners filled, so the opening has eight sides.
  for (const alongZ of [-1, 1]) {
    for (const alongY of [-1, 1]) {
      const cornerZ = middleZ + alongZ * half, cornerY = middleY + alongY * half;
      parts.push(prism({
        xs: wall, corners: [[cornerZ, cornerY], [cornerZ - alongZ * corner, cornerY], [cornerZ, cornerY - alongY * corner]], options: { color: PANEL },
      }));
    }
  }
  // The brass rim round the opening on the cabin's side, eight bars, and the glass in it.
  const flat = half - corner, rimX = -INSIDE_HALF + 0.008;
  const octagon: [number, number][] = [[flat, half], [half, flat], [half, -flat], [flat, -half], [-flat, -half], [-half, -flat], [-half, flat], [-flat, half]];
  octagon.forEach(([fromZ, fromY], index) => {
    const [toZ, toY] = octagon[(index + 1) % octagon.length];
    const barLength = trig.hypot(toZ - fromZ, toY - fromY);
    const barAngle = (trig.atan2(toY - fromY, toZ - fromZ) * 180) / Math.PI;
    parts.push(part.box([0.016, 0.035, barLength + 0.012], {
      at: [rimX, middleY + (fromY + toY) / 2, middleZ + (fromZ + toZ) / 2], rot: [-barAngle, 0, 0], color: BRASS, metal: true, visualOnly: true,
    }));
  });
  parts.push(part.box([0.008, 2 * half, 2 * half], { at: [-INSIDE_HALF - WALL / 2, middleY, middleZ], clear: true }));
  return parts;
}

/** The furniture, all square to the cabin: the locker and bracket on the fore wall, the bunk, the table, the rack. */
function furnitureParts(): PartDef[] {
  const parts: PartDef[] = [];
  // The locker under the shelf, against the fore wall.
  parts.push(span({ from: [-LOCKER.halfWidth, 0, -INSIDE_HALF], to: [LOCKER.halfWidth, LOCKER.height, -INSIDE_HALF + LOCKER.depth], options: { color: WOOD } }));
  parts.push(span({
    from: [-LOCKER.halfWidth - 0.01, LOCKER.height, -INSIDE_HALF], to: [LOCKER.halfWidth + 0.01, LOCKER.height + 0.02, -INSIDE_HALF + LOCKER.depth + 0.01],
    options: { color: WOOD_DARK },
  }));
  // The bracket: its ledge, and a knee under each end.
  const ledgeFront = -INSIDE_HALF + LEDGE[2];
  parts.push(span({ from: [-LEDGE[0] / 2, LEDGE_TOP - LEDGE[1], -INSIDE_HALF], to: [LEDGE[0] / 2, LEDGE_TOP, ledgeFront], options: { color: WOOD_DARK } }));
  for (const side of [-1, 1]) {
    const kneeX = side * (LEDGE[0] / 2 - 0.04);
    parts.push(prism({
      xs: [kneeX - 0.015, kneeX + 0.015], corners: [[-INSIDE_HALF, LEDGE_TOP - LEDGE[1]], [ledgeFront - 0.02, LEDGE_TOP - LEDGE[1]], [-INSIDE_HALF, LEDGE_TOP - 0.24]],
      options: { color: WOOD_DARK },
    }));
  }
  // The bunk: its base, the mattress on it, and the slot along its inboard edge, a cleat at each end of the board.
  parts.push(span({ from: [-INSIDE_HALF, 0, BUNK.fore], to: [BUNK.inboard, BUNK.base, BUNK.aft], options: { color: WOOD } }));
  parts.push(span({ from: [-INSIDE_HALF, BUNK.base, BUNK.fore + 0.02], to: [BUNK.inboard - 0.1, BUNK.base + BUNK.mattress, BUNK.aft - 0.02], options: { color: CLOTH } }));
  for (const end of [-1, 1]) {
    const cleatZ = SLOT_Z + end * (BOARD[0] / 2 + 0.025);
    parts.push(span({ from: [SLOT_X - 0.04, BUNK.base, cleatZ - 0.02], to: [SLOT_X + 0.04, BUNK.base + 0.12, cleatZ + 0.02], options: { color: WOOD_DARK } }));
  }
  // The table, built against the port wall: its top, a cupboard under it to the floor, and fiddles round its edges.
  const { port, starboard, fore, aft, top: tableTop, slab } = TABLE;
  parts.push(span({ from: [port, tableTop - slab, fore], to: [starboard, tableTop, aft], options: { color: WOOD } }));
  parts.push(span({ from: [port, 0, fore + 0.05], to: [starboard - 0.05, tableTop - slab, aft - 0.05], options: { color: WOOD_DARK } }));
  const fiddle = { color: WOOD_DARK }, fiddleTop = tableTop + FIDDLE.height;
  parts.push(span({ from: [port, tableTop, fore], to: [port + FIDDLE.thickness, fiddleTop, aft], options: fiddle }));
  parts.push(span({ from: [starboard - FIDDLE.thickness, tableTop, fore], to: [starboard, fiddleTop, aft], options: fiddle }));
  parts.push(span({ from: [port, tableTop, fore], to: [starboard, fiddleTop, fore + FIDDLE.thickness], options: fiddle }));
  parts.push(span({ from: [port, tableTop, aft - FIDDLE.thickness], to: [starboard, fiddleTop, aft], options: fiddle }));
  // The basin: glass, open at the top.
  const [hollowX, hollowY, hollowZ] = BASIN_HOLLOW;
  const [basinX, basinZ] = BASIN_AT;
  const floorY = tableTop + BASIN_GLASS / 2, middleY = tableTop + BASIN_GLASS + hollowY / 2;
  parts.push(part.box([hollowX + 2 * BASIN_GLASS, BASIN_GLASS, hollowZ + 2 * BASIN_GLASS], { at: [basinX, floorY, basinZ], clear: true }));
  for (const side of [-1, 1]) {
    parts.push(part.box([BASIN_GLASS, hollowY, hollowZ + 2 * BASIN_GLASS], { at: [basinX + side * (hollowX + BASIN_GLASS) / 2, middleY, basinZ], clear: true }));
    parts.push(part.box([hollowX, hollowY, BASIN_GLASS], { at: [basinX, middleY, basinZ + side * (hollowZ + BASIN_GLASS) / 2], clear: true }));
  }
  // A brass rim round its mouth and its foot, square to it, for the water's level to be read against.
  for (const rimY of [tableTop + BASIN_GLASS + hollowY, tableTop + 0.008]) {
    for (const side of [-1, 1]) {
      parts.push(part.box([0.012, 0.012, hollowZ + 2 * BASIN_GLASS + 0.012], {
        at: [basinX + side * (hollowX / 2 + BASIN_GLASS), rimY, basinZ], color: BRASS, metal: true, visualOnly: true,
      }));
      parts.push(part.box([hollowX + 2 * BASIN_GLASS + 0.012, 0.012, 0.012], {
        at: [basinX, rimY, basinZ + side * (hollowZ / 2 + BASIN_GLASS)], color: BRASS, metal: true, visualOnly: true,
      }));
    }
  }
  // The rack: five cubby floors, each with a lip along its front, a top, two ends and a back on the wall.
  const rackFront = INSIDE_HALF - RACK_DEPTH, rackFore = RACK_Z - RACK_LENGTH / 2, rackAft = RACK_Z + RACK_LENGTH / 2;
  const rackTop = RACK_FLOORS[0] + 0.22;
  for (const cubbyFloor of [...RACK_FLOORS, rackTop]) {
    parts.push(span({ from: [rackFront, cubbyFloor - RACK_BOARD, rackFore], to: [INSIDE_HALF, cubbyFloor, rackAft], options: { color: WOOD } }));
    parts.push(span({ from: [rackFront, cubbyFloor, rackFore], to: [rackFront + 0.015, cubbyFloor + 0.03, rackAft], options: { color: WOOD } }));
  }
  const rackFoot = RACK_FLOORS[RACK_FLOORS.length - 1] - RACK_BOARD;
  for (const rackEnd of [rackFore - 0.02, rackAft]) {
    parts.push(span({ from: [rackFront, 0, rackEnd], to: [INSIDE_HALF, rackTop, rackEnd + 0.02], options: { color: WOOD_DARK } }));
  }
  parts.push(span({ from: [rackFront, 0, rackFore], to: [INSIDE_HALF, rackFoot, rackAft], options: { color: WOOD_DARK } }));
  // The door, drawn on the starboard wall: its leaf, frame and knob.
  const doorX = INSIDE_HALF - 0.006;
  parts.push(span({ from: [doorX, 0, DOOR.fore], to: [INSIDE_HALF, DOOR.height, DOOR.aft], options: { color: WOOD, visualOnly: true } }));
  for (const jambZ of [DOOR.fore - 0.05, DOOR.aft]) {
    parts.push(span({ from: [INSIDE_HALF - 0.02, 0, jambZ], to: [INSIDE_HALF, DOOR.height + 0.05, jambZ + 0.05], options: { color: WOOD_DARK, visualOnly: true } }));
  }
  parts.push(span({ from: [INSIDE_HALF - 0.02, DOOR.height, DOOR.fore - 0.05], to: [INSIDE_HALF, DOOR.height + 0.05, DOOR.aft + 0.05], options: { color: WOOD_DARK, visualOnly: true } }));
  parts.push(part.ball(0.03, { at: [INSIDE_HALF - 0.04, 1.0, DOOR.fore + 0.1], color: BRASS, metal: true, visualOnly: true }));
  return parts;
}

export default defineRoom<Heel>({
  id: 'ships-cabin',
  number: 289,
  title: "Ship's cabin",
  group: 'Screws and wedges',
  abilities: ['spatial-cognition'],
  goal: 'Make the ball rest on the shelf board.',
  notes: 'The shelf comes off its bracket and goes back on it, on a wedge laid on the bracket, or in the slot along the ' +
    "bunk's edge. A wedge lies on the bracket thick end either way, or goes back in the rack.",
  palette: 'harbour',
  size: SHED,
  spawn: { at: [0, 1.4], look: [-0.2, 1.5, -1.7] },
  dressing: { rug: false, plants: false },
  body: true,
  variants: VARIANTS,
  solution: (heel: Heel): SolutionStep[] => {
    const answer = answerOf({ heel });
    const angle = WEDGE_ANGLES[answer.index];
    const wedge = wedgeName({ index: answer.index });
    const onWedge = compose({ outer: onLedge({ angle, thickEnd: answer.thickEnd }), inner: boardOnWedge({ angle }) });
    const boardTop = compose({ outer: onWedge, inner: { at: [0, BOARD[1] / 2, 0], turn: IDENTITY_TURN } });
    return [
      { walk: STAND_AT },
      { take: 'shelf' },
      { put: 'shelf', at: inShed({ heel, point: [SLOT_X, BUNK.base, SLOT_Z] }) },
      { take: wedge },
      { put: wedge, at: inShed({ heel, point: [0, LEDGE_TOP, SHELF_Z] }), rot: placedInShed({ heel, pose: onLedge({ angle, thickEnd: answer.thickEnd }) }).rot },
      { take: 'shelf' },
      { put: 'shelf', at: inShed({ heel, point: onLedge({ angle, thickEnd: answer.thickEnd }).at }) },
      { take: 'ball' },
      { put: 'ball', at: inShed({ heel, point: boardTop.at }) },
    ];
  },
  build(r: Builder, heel: Heel) {
    const cabin = cabinPose({ heel });
    const cabinRot = eulerOf({ turn: cabin.turn });
    // The shed's timbers along its port wall, square to the shed and so to the world.
    const shedWall = -SHED[0] / 2;
    r.body({
      name: 'shed frame', at: [shedWall + 0.05, 0, 0], fixed: true, color: TIMBER, parts: [
        ...SHED_POSTS.map((postZ) => part.box([0.1, SHED[1], 0.12], { at: [0, SHED[1] / 2, postZ] })),
        ...SHED_GIRTS.map((girtY) => part.box([0.08, 0.1, SHED[2]], { at: [0.04, girtY, 0] })),
      ],
    });
    const shell = r.body({ name: 'cabin', at: CABIN_AT, rot: cabinRot, fixed: true, color: PANEL, parts: [...shellParts(), ...furnitureParts()] });

    // The wedges, each in its own cubby, thick end aft.
    const wedges: BodyRef[] = WEDGE_ANGLES.map((angle, index) => {
      const placed = placedInShed({ heel, pose: inCubby({ cubby: index, angle, thickEnd: 'aft' }) });
      return r.wedge({
        name: wedgeName({ index }), at: placed.at, rot: placed.rot, size: [WEDGE_LENGTH, wedgeHeight({ angle }), WEDGE_DEPTH],
        carry: true, color: WEDGE_WOOD, mass: WEDGE_MASS,
      });
    });
    // Every cubby takes every wedge, either way along it; the bracket takes every wedge lying across it, either way.
    WEDGE_ANGLES.forEach((angle, index) => {
      for (const [cubby] of RACK_FLOORS.entries()) {
        for (const thickEnd of ['aft', 'fore'] as const) {
          const placed = placedInShed({ heel, pose: inCubby({ cubby, angle, thickEnd }) });
          r.seat({
            name: `cubby ${cubby + 1} ${wedgeName({ index })} thick ${thickEnd}`, body: shell, ...placed, accepts: [wedges[index]], attach: 'weld',
            orient: { tolerance: 40 }, holding: cubby === index && thickEnd === 'aft' ? wedges[index] : undefined,
          });
        }
      }
      for (const thickEnd of ['port', 'starboard'] as const) {
        const placed = placedInShed({ heel, pose: onLedge({ angle, thickEnd }) });
        r.seat({ name: `bracket ${wedgeName({ index })} thick ${thickEnd}`, body: shell, ...placed, accepts: [wedges[index]], attach: 'weld', orient: { tolerance: 40 } });
      }
    });

    // The shelf board, on the bare bracket; it goes there, on any wedge's slope, or in the slot along the bunk.
    const onLedgePlaced = placedInShed({ heel, pose: BOARD_ON_LEDGE });
    // A spot in the goal's colour, drawn only, in the middle of each face, which says the ball goes on the board and,
    // riding square to it, nothing of which way is level.
    const board = r.body({
      name: 'shelf', at: onLedgePlaced.at, rot: onLedgePlaced.rot, carry: true, color: BOARD_WOOD, mass: BOARD_MASS,
      parts: [
        part.box(BOARD),
        ...[-1, 1].map((face) => part.cylinder(SPOT_RADIUS, SPOT_THICKNESS, {
          at: [0, face * (BOARD[1] / 2 + SPOT_THICKNESS / 2), 0], color: 'goal', visualOnly: true, unlined: true,
        })),
      ],
    });
    r.seat({ name: 'shelf on the bracket', body: shell, ...onLedgePlaced, accepts: [board], orient: 'any', holding: board });
    r.seat({ name: 'shelf in the slot', body: shell, ...placedInShed({ heel, pose: BOARD_IN_SLOT }), accepts: [board], orient: 'any', attach: 'weld' });
    WEDGE_ANGLES.forEach((angle, index) => {
      const wedgePose = compose({ outer: cabin, inner: inCubby({ cubby: index, angle, thickEnd: 'aft' }) });
      const boardPose = compose({ outer: wedgePose, inner: boardOnWedge({ angle }) });
      r.seat({ name: `shelf on ${wedgeName({ index })}`, body: wedges[index], at: boardPose.at, rot: eulerOf({ turn: boardPose.turn }), accepts: [board], orient: 'any', attach: 'weld' });
    });

    // The ball, resting against the table's fiddle on the low side.
    const ballX = heel.degrees > 0 ? TABLE.port + FIDDLE.thickness + BALL_RADIUS + 0.002 : TABLE.starboard - FIDDLE.thickness - BALL_RADIUS - 0.002;
    const ball = r.ball({
      name: 'ball', at: inShed({ heel, point: [ballX, TABLE.top + BALL_RADIUS + 0.001, BALL_Z] }), radius: BALL_RADIUS, mass: 0.17,
      carry: true, color: BALL_RED, angularDamping: BALL_ROLLING_DRAG,
    });

    // The water in the basin, and the lamp hanging on its chain from the deckhead, plumb under where it is hung.
    r.tank({
      name: 'basin', body: shell, at: inShed({ heel, point: [BASIN_AT[0], TABLE.top + BASIN_GLASS + BASIN_HOLLOW[1] / 2, BASIN_AT[1]] }),
      size: BASIN_HOLLOW, water: BASIN_WATER,
    });
    const hook = inShed({ heel, point: [LAMP_AT[0], HOOK_Y, LAMP_AT[1]] });
    const capTop: Vec3 = [hook[0], hook[1] - CHAIN, hook[2]];
    const lamp = r.body({
      name: 'lamp', at: [capTop[0], capTop[1] - 0.04, capTop[2]], mass: 1.5, linearDamping: 2, angularDamping: 4,
      parts: [
        part.cylinder(0.035, 0.08, { color: BRASS, metal: true }),
        part.ball(0.075, { at: [0, -0.11, 0], color: GLOBE }),
      ],
    });
    r.rope(shell, lamp, { anchorA: hook, anchorB: capTop });

    // The goal: the ball on the board's top and the board level, wherever the board is.
    const boardLevel: Check = (sim) => Math.abs(rotate(sim.rotation(board.id), [0, 1, 0])[1]) >= trig.cos(deg(LEVEL_WITHIN));
    const ballOnBoard: Check = (sim) => {
      const local = rotate(quatConj(sim.rotation(board.id)), sub(sim.position(ball.id), sim.position(board.id)));
      const above = BOARD[1] / 2 + BALL_RADIUS;
      return Math.abs(local[0]) <= BOARD[0] / 2 && Math.abs(local[2]) <= BOARD[2] / 2 && Math.abs(Math.abs(local[1]) - above) <= 0.008;
    };
    r.goal(boardLevel, ballOnBoard);
  },
});
