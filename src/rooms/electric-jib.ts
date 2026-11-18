//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Electric jib crane: a small jib crane on a quay, slewed by an electric motor at the foot of its column, and a crate
// to set down on one of three stone plinths standing round it.
//
// The crane: a column turning on the motor's shaft, its jib out from the head, and under the jib's end a drum that
// winds the crate up and down on two falls (five stops, 25 cm apart). The crate starts on a pallet on its stand, the
// jib over it, the hoist at its bottom stop. Round the column at waist height stands a table with a ring of twelve
// slots, each 30 degrees of arc, and in every slot a curved brass segment lying on a copper bus ring that runs round
// under them all. On an arm from the column a brass shoe two slots long rides 2.5 mm over the segments' tops, turning
// with the jib. On the bench beside the column are a cell in a holder that takes it either way round, a knife switch
// and a rack that takes six segments. The circuit: the holder's right clip to the switch, the switch's jaw to the
// copper ring, up through whatever segments stand in the slots into the shoe, down the column and a red wire to the
// motor, and from the motor a black wire back to the holder's left clip. So the motor runs only while some part of the
// shoe lies over brass, and turns the jib the way the cell is set: as built, from the stand on the left round the front
// to the right, about 75 degrees a second. The hinge stops it 170 degrees round either way, where the motor stalls.
// Unpowered, the hinge is stiff, and the jib stops within a degree of where the shoe leaves the brass. The segments go
// down only into seats, a slot or the rack, and into a slot only curved round the ring as the others lie. The cell can
// be set down loose (the core's cells take no seats-only), but it drives nothing out of its holder.
//
// The crux: a motor runs as long as its circuit is closed, and where the circuit runs through a sliding contact on a
// track of conductors, it stops where the track ends. The ring of segments is the crane's limit switch, and the
// segments lift out. The shoe is two slots long, so a gap of one slot does not stop it (the shoe bridges it), and a gap
// of two slots just holds it: the jib stops with the shoe in the gap, over its middle, whichever way it comes. So take
// out the two segments either side of the plinth's line, close the switch, and the jib swings round and stops over the
// plinth, where one click of the hoist sets the crate in the outline.
//
// The box: a motor runs while its switch is closed, so to stop the jib at the plinth, stop the motor there, or find a
// brake. The trap: closing the switch and watching the jib swing past every plinth to its stop; turning the cell round,
// the false insight, which only sends the jib back to its other stop, past the plinths the other way; and opening the
// switch as the jib swings, a guess at that speed and no way in under the rules, since the room comes to rest only once
// the jib has stopped. The near miss: taking out only the segment at the plinth, which the shoe bridges, so the jib
// swings past as before; a pair a slot off stops it 30 degrees (84 cm) from the plinth, over nothing. The key piece is
// in use: the segments, filling every slot as part of the ring, look like the crane's wiring, not pieces to take out.
// Nothing else brakes the jib: no piece can be laid in the shoe's way (the segments go down only into seats, and a
// loose cell is out of its holder, so the motor is dead while it lies anywhere), and the crate, swung without being
// lifted first, is dragged off its stand and over the next plinth's edge, stopping nothing.
//
// The variants are which plinth has the outline, and so which way and how far the jib must swing; counted round the
// column from the stand, the positive way being the way the jib turns as built:
//     v0  the plinth front left, 60 degrees round: segments 8 and 9 out (the slots from 30 to 90 degrees).
//     v1  the plinth at the back, 120 degrees round the other way: the cell turned round, and segments 3 and 2 out (-90
//         to -150). From the stand only the turned cell takes the jib that way, since it cannot pass its stops behind.
//     v2  the plinth front right, 150 degrees round: segments 11 and 12 out (120 to 180).
// Each answer lifts the crate a stop, turns the cell (v1), puts its two segments in the rack, closes the switch and
// sets the crate down. The plinths, the ring, the segments and the cell are the same in each, and the variants are told
// apart by looking at the outline. Played on another variant, an answer stops the jib over the wrong plinth, or swings
// it the wrong way to a stop, and nothing on the way to one answer is another's: taking segments out moves nothing
// until the switch is closed, and a jib stopped over a gap stays there however many more come out. The plinths are
// three slots apart or more, so no answer a slot off reaches another's plinth. Each pair stops the jib on its plinth
// from the far side too (the jib at its far stop, the cell turned round), so a player who has swung it there can bring
// it back.
//
// The outline takes 8 cm, 2.9 degrees. The shoe bridges one slot out (the jib runs to its stop), and stops with 4
// degrees to spare in a gap of two. After a click of the switch the room is at rest within 6.3 s, the crate still
// swinging after the jib stops.
//
// Engine notes:
// - The shoe rides 2.5 mm over the segments: within the 3 mm at which metal begins to conduct, and more than the 2 mm a
//   put's clearance check lifts a piece, so a segment goes back into a slot under the shoe. The jib holds the shoe's
//   height to a tenth of a millimetre through its swing.
// - Each segment's top is bevelled down 4 mm over its last 4 degrees. With square ends, each pad of the shoe would meet
//   each segment's end edge 2.5 mm below it nearly head on at 0.6 m/s, and the engine's speculative contacts take it
//   for a collision coming within the step: impulses of 1 to 6 N s on the segments and the jib at a positive distance,
//   which jolt both. With the corner 6.5 mm under the shoe there are none. The bevel also gives the contact three
//   degrees of play at each end: the shoe begins to touch a segment 10.5 degrees from its middle and parts from it at
//   13.5.
// - The crate hangs on two falls 20 cm apart along the jib. On one cable it would turn 9 to 36 degrees in a swing (a
//   cable at its middle puts no twist on it, but the tilts of a swing add up to one) and land skewed on the plinth.
// - The slewing hinge's friction, a velocity damper in the core that acts only while the motor is off (1500, up to 2000
//   N m), stops the 20 kg jib and its crate within a degree. The motor's torque (120, so 114 N m on the cell) gets the
//   jib to speed within 20 degrees, so it reaches every gap at the same speed.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const degrees = (angle: number) => (angle * Math.PI) / 180;

// The crane: a column turning about a vertical axis at (COLUMN_X, COLUMN_Z) on the motor at its foot, the jib out from
// its head. Angles are counted round the column from where the jib points as built (BUILT degrees round from +z through
// +x), the positive way about the slewing hinge's axis (+y): from the stand on the left, round the front to the right.
const COLUMN_X = 0, COLUMN_Z = -0.7;
const BUILT = -90;
/** A point in the room `angle` degrees round the column from the jib as built, `radius` out from its axis. */
const polar = ({ angle, radius, height }: { angle: number; radius: number; height: number }): Vec3 => {
  const heading = degrees(BUILT + angle);
  return [COLUMN_X + radius * trig.sin(heading), height, COLUMN_Z + radius * trig.cos(heading)];
};
/** A point on the jib as built: `across` it, at `height`, and `along` it out from the column's axis. */
const onJib = ({ across, height, along }: { across: number; height: number; along: number }): Vec3 => {
  const heading = degrees(BUILT);
  return [COLUMN_X + across * trig.cos(heading) + along * trig.sin(heading), height, COLUMN_Z - across * trig.sin(heading) + along * trig.cos(heading)];
};
/** A point on a body built on the column's axis and turned as the jib is built: `angle` degrees round, `radius` out. */
const onAxis = ({ angle, radius, height }: { angle: number; radius: number; height: number }): Vec3 =>
  [radius * trig.sin(degrees(angle)), height, radius * trig.cos(degrees(angle))];

// The motor at the foot, its can upright on the axis, and the column standing on its shaft.
const BASE_THICKNESS = 0.06;
const CAN_RADIUS = 0.08, CAN_LENGTH = 0.16, CAN_Y = 0.19;
const COLUMN_RADIUS = 0.09, COLUMN_FOOT = 0.36, COLUMN_TOP = 2.62;
// The jib, and the hoist under its end.
const BEAM_Y = 2.45, BEAM_HEIGHT = 0.14, BEAM_WIDTH = 0.1;
const REACH = 1.6; // the falls hang this far out from the axis
const JIB_LENGTH = 1.82;
const DRUM_RADIUS = 0.05, DRUM_LENGTH = 0.3, DRUM_Y = BEAM_Y - BEAM_HEIGHT / 2 - 0.1;
const FALLS = [-0.1, 0.1]; // the two falls, along the jib either side of REACH
const LIFT = 0.25; // between the hoist's stops
const HOIST_STOPS = [0, 1, 2, 3, 4].map((stop) => (stop * LIFT) / DRUM_RADIUS);

// The ring round the column at waist height: a table, a copper bus ring on it, twelve slots each holding a curved brass
// segment on the bus ring, and the shoe on its arm from the column, riding just over the segments' tops.
const TABLE_Y = 0.7;
const TABLE_INNER = 0.3, TABLE_OUTER = 0.6;
const RING_RADIUS = 0.45; // where the segments and the shoe run
const BUS_THICKNESS = 0.008, BUS_TOP = TABLE_Y + BUS_THICKNESS;
const SEGMENT_THICKNESS = 0.022, SEGMENT_TOP = BUS_TOP + SEGMENT_THICKNESS, SEGMENT_Y = BUS_TOP + SEGMENT_THICKNESS / 2;
const SEGMENT_INNER = 0.42, SEGMENT_OUTER = 0.48;
const SEGMENT_HALF_ARC = 14; // degrees either side of a segment's middle, in a slot of 30
const SEGMENT_BEVEL = 0.004; // how far each end of a segment's top is bevelled down, over its last 4 degrees
const SLOT_COUNT = 12, SLOT_PITCH = 30;
/** The middle of slot `index` (0 to 11, holding segment index + 1): the slots end every 30 degrees from the jib as built. */
const slotAngle = (index: number) => -165 + SLOT_PITCH * index;
const SHOE_GAP = 0.0025, SHOE_THICKNESS = 0.012, SHOE_HALF_ARC = 30, SHOE_WIDTH = 0.03, SHOE_PADS = 12;
const SHOE_Y = SEGMENT_TOP + SHOE_GAP + SHOE_THICKNESS / 2;
const ARM_Y = SEGMENT_TOP + 0.05;

// The stand the crate starts on and the three plinths, all REACH out from the axis, their tops at one height.
const PLINTH_TOP = 0.7, PLINTH_SIZE = 0.44;
const STAND_ANGLE = 0;
const PLINTH_ANGLES = [60, 150, -120];
const CRATE_SIZE = 0.3, CRATE_MASS = 6;

// The bench at the column's foot, on its right as built (where the jib never points), low enough to see the back plinth
// over: the cell's holder, the knife switch and the rack for segments taken out, from the back to the front.
const BENCH_TOP = 0.55;
const BENCH_X = 0.9, BENCH_Z = COLUMN_Z, BENCH_WIDTH = 0.5, BENCH_LENGTH = 1.1;
const CELL_LENGTH = 0.2, CELL_RADIUS = 0.045;
const CELL_Y = BENCH_TOP + 0.02 + Math.sqrt(CELL_RADIUS ** 2 - 0.022 ** 2);
const CELL_Z = BENCH_Z - 0.42;
const CLIP_X = CELL_LENGTH / 2 + 0.0085;
const SWITCH_X = BENCH_X - 0.14, SWITCH_Z = BENCH_Z - 0.22; // the knife switch's hinge
const RACK_PLACES = 6, RACK_PITCH = 0.09, RACK_THICKNESS = 0.012;
/** The middle of rack place `index`, on the rack's floor, from the back: a surface point for a put. */
const rackAt = (index: number): Vec3 => [BENCH_X, BENCH_TOP + RACK_THICKNESS, BENCH_Z + 0.02 + index * RACK_PITCH];

const WOOD = '#b98a57', WOOD_DARK = '#8a6038', STONE = '#a59d90', STEEL = '#5b5650', SLATE = '#4a4d52';
const CRANE_COLOUR = 3, RED = '#c8322b', BLACK = '#2a2b30';

/** A version of the room: the plinth with the outline, whether the cell goes in turned round, and the slots emptied. */
interface Variant { plinthIndex: number; cellTurned: boolean; slotsEmptied: number[] }

export default defineRoom<Variant>({
  id: 'electric-jib',
  number: 203,
  title: 'Electric jib crane',
  group: 'Cranes and grippers',
  abilities: ['quantitative-reasoning'],
  goal: 'Set the crate down on the plinth in its outline.',
  notes: 'The crank on the drum winds the crate up and down. Closed, the knife switch takes the cell\'s current to the copper ring on the table; from there it goes up through whatever brass segments stand in the slots, into the brass shoe riding over them, down the column to the motor at its foot and back to the cell. The motor slews the jib while a current flows through it, one way or the other as the cell is set, and with none the jib stops within a degree. Each segment lifts out of its slot, and goes back into any slot or the rack on the bench. The holder takes the cell either way round.',
  palette: 'harbour',
  size: [7, 3.2, 7],
  spawn: { at: [-0.4, 2.7], look: [0.25, 0.9, -0.8] },
  variants: [
    // The plinth front left, 60 degrees round: segments 8 and 9 out, the jib swinging the way it does as built.
    { plinthIndex: 0, cellTurned: false, slotsEmptied: [7, 8] },
    // The plinth at the back, 120 degrees round the other way: the cell turned, and segments 3 and 2 out.
    { plinthIndex: 2, cellTurned: true, slotsEmptied: [2, 1] },
    // The plinth front right, 150 degrees round: segments 11 and 12 out.
    { plinthIndex: 1, cellTurned: false, slotsEmptied: [10, 11] },
  ],
  solution: ({ cellTurned, slotsEmptied }) => [
    { click: 'hoist', times: 1 },
    ...(cellTurned ? [{ take: 'cell' }, { put: 'cell', at: [BENCH_X, CELL_Y - CELL_RADIUS, CELL_Z] as Vec3, rot: [0, 180, 0] as Vec3 }] : []),
    ...slotsEmptied.flatMap((slot, place) => [{ take: `segment ${slot + 1}` }, { put: `segment ${slot + 1}`, at: rackAt(place) }]),
    { click: 'switch', times: 1 },
    { click: 'hoist', times: -1 },
  ],
  build(builder, { plinthIndex }) {
    // The base on the floor, and a block the motor's can stands on, clear of its terminal tabs.
    const canFoot = CAN_Y - CAN_LENGTH / 2 - 0.014;
    builder.body({
      at: [COLUMN_X, 0, COLUMN_Z], fixed: true, color: SLATE,
      parts: [
        part.box([0.5, BASE_THICKNESS, 0.5], { at: [0, BASE_THICKNESS / 2, 0] }),
        part.box([0.05, canFoot - BASE_THICKNESS, 0.05], { at: [0, (canFoot + BASE_THICKNESS) / 2, 0] }),
      ],
    });

    // The column and jib: one body. The column stands on the motor's shaft; the jib runs out from its head, a
    // counterweight behind and a tie above; the hoist's drum hangs between two cheeks under its end; the shoe's arm
    // runs out from the column just over the ring, and the shoe under it is a curved brass skate two slots long.
    const jibParts: PartDef[] = [
      part.cylinder(COLUMN_RADIUS, COLUMN_TOP - COLUMN_FOOT, { at: [0, (COLUMN_TOP + COLUMN_FOOT) / 2, 0] }),
      part.cylinder(COLUMN_RADIUS + 0.03, 0.04, { at: [0, COLUMN_FOOT + 0.02, 0], color: STEEL }),
      part.box([BEAM_WIDTH, BEAM_HEIGHT, JIB_LENGTH], { at: [0, BEAM_Y, JIB_LENGTH / 2] }),
      part.box([0.14, 0.18, 0.5], { at: [0, BEAM_Y, -0.3] }),
      part.box([0.28, 0.28, 0.24], { at: [0, BEAM_Y, -0.5], color: STONE }),
      ...[-1, 1].map((side) => part.box([0.1, 0.16, 0.012], { at: [DRUM_RADIUS, DRUM_Y + 0.05, REACH + side * (DRUM_LENGTH / 2 + 0.02)], color: STEEL, visualOnly: true })),
      tie({ from: [0, COLUMN_TOP, 0.05], to: [0, BEAM_Y + BEAM_HEIGHT / 2, 1.3] }),
      part.box([0.05, 0.03, RING_RADIUS - COLUMN_RADIUS + 0.02], { at: [0, ARM_Y, (RING_RADIUS + COLUMN_RADIUS) / 2], color: STEEL }),
      part.box([0.03, ARM_Y - SHOE_Y - SHOE_THICKNESS / 2, 0.03], { at: [0, (ARM_Y + SHOE_Y + SHOE_THICKNESS / 2) / 2, RING_RADIUS], color: STEEL }),
      // A brass terminal at the column's foot, for the wire down to the motor.
      part.box([0.03, 0.03, 0.02], { at: onAxis({ angle: 0, radius: COLUMN_RADIUS + 0.01, height: COLUMN_FOOT + 0.08 }), metal: true }),
    ];
    // The shoe: brass pads edge to edge along the arc, on a steel spine.
    for (let pad = 0; pad < SHOE_PADS; pad++) {
      const angle = -SHOE_HALF_ARC + (2 * SHOE_HALF_ARC * (pad + 0.5)) / SHOE_PADS;
      const padLength = 2 * RING_RADIUS * trig.tan(degrees(SHOE_HALF_ARC / SHOE_PADS)) + 0.002;
      jibParts.push(part.box([padLength, SHOE_THICKNESS, SHOE_WIDTH], { at: onAxis({ angle, radius: RING_RADIUS, height: SHOE_Y }), rot: [0, angle, 0], metal: true }));
      jibParts.push(part.box([padLength, 0.01, 0.008], { at: onAxis({ angle, radius: RING_RADIUS, height: SHOE_Y + SHOE_THICKNESS / 2 + 0.005 }), rot: [0, angle, 0], color: STEEL, visualOnly: true }));
    }
    const jib = builder.body({ name: 'jib', at: [COLUMN_X, 0, COLUMN_Z], rot: [0, BUILT, 0], mass: 20, color: CRANE_COLOUR, parts: jibParts });
    const slew = builder.hinge(builder.room, jib, {
      name: 'slew', at: [COLUMN_X, COLUMN_FOOT, COLUMN_Z], axis: [0, 1, 0], limits: [degrees(-170), degrees(170)], friction: 1500, maxForce: 2000,
    });
    const motor = builder.motor({ name: 'motor', joint: slew, at: [COLUMN_X, CAN_Y, COLUMN_Z], speed: 1.5, torque: 120, radius: CAN_RADIUS, length: CAN_LENGTH });

    // The hoist: a drum along the jib under its end, clicked round by the crank on its outer end, and two falls from it
    // straight down to two eyes on the crate's lid, so the crate hangs level and turns with the jib.
    const drumAt = onJib({ across: DRUM_RADIUS, height: DRUM_Y, along: REACH });
    const drum = builder.body({
      name: 'hoist drum', at: drumAt, rot: [0, BUILT, 0], mass: 2, color: WOOD_DARK,
      parts: [
        part.cylinder(DRUM_RADIUS, DRUM_LENGTH, { rot: [90, 0, 0] }),
        ...[-1, 1].map((side) => part.cylinder(DRUM_RADIUS + 0.02, 0.012, { at: [0, 0, side * (DRUM_LENGTH / 2 + 0.006)], rot: [90, 0, 0], color: STEEL, visualOnly: true })),
      ],
    });
    const hoist = builder.hinge(jib, drum, {
      at: drumAt, axis: [trig.sin(degrees(BUILT)), 0, trig.cos(degrees(BUILT))], stops: HOIST_STOPS, stiffness: 300, damping: 120, maxForce: 20,
      handle: { name: 'hoist', at: [0, 0, DRUM_LENGTH / 2 + 0.02], normal: [0, 0, 1], look: 'crank' },
    });
    const crate = builder.body({
      name: 'crate', at: polar({ angle: STAND_ANGLE, radius: REACH, height: PLINTH_TOP + CRATE_SIZE / 2 }), rot: [0, BUILT, 0], mass: CRATE_MASS,
      linearDamping: 3, angularDamping: 6,
      parts: [
        part.box([CRATE_SIZE, CRATE_SIZE, CRATE_SIZE], { color: WOOD }),
        // Battens round its sides, and the two eyes on its lid.
        ...[-1, 1].flatMap((level) => [-1, 1].map((side) => part.box([0.02, 0.04, CRATE_SIZE + 0.006], { at: [side * CRATE_SIZE / 2, level * 0.09, 0], color: WOOD_DARK, visualOnly: true }))),
        ...[-1, 1].flatMap((level) => [-1, 1].map((end) => part.box([CRATE_SIZE + 0.006, 0.04, 0.02], { at: [0, level * 0.09, end * CRATE_SIZE / 2], color: WOOD_DARK, visualOnly: true }))),
        ...FALLS.map((along) => part.cylinder(0.022, 0.01, { at: [0, CRATE_SIZE / 2 + 0.03, along], rot: [0, 0, 90], color: STEEL, visualOnly: true })),
        ...FALLS.map((along) => part.box([0.012, 0.02, 0.012], { at: [0, CRATE_SIZE / 2 + 0.01, along], color: STEEL, visualOnly: true })),
      ],
    });
    for (const along of FALLS) {
      const offDrum = onJib({ across: 0, height: DRUM_Y, along: REACH + along });
      const eye = onJib({ across: 0, height: PLINTH_TOP + CRATE_SIZE + 0.04, along: REACH + along });
      builder.cable({ points: [[jib, offDrum], [crate, eye]], length: offDrum[1] - eye[1] + 0.02, drum: { joint: hoist, radius: DRUM_RADIUS } });
    }

    // The ring's table on four legs, with spokes in to a collar round the column, the copper bus ring in twelve lengths
    // (one conductor), and the dividers between the slots, lower than the segments.
    const ringParts: PartDef[] = [];
    for (let piece = 0; piece < 24; piece++) {
      const angle = piece * 15 + 7.5;
      ringParts.push(part.box([2 * TABLE_OUTER * trig.tan(degrees(7.5)) + 0.004, 0.04, TABLE_OUTER - TABLE_INNER], { at: onAxis({ angle, radius: (TABLE_INNER + TABLE_OUTER) / 2, height: TABLE_Y - 0.02 }), rot: [0, angle, 0], color: WOOD }));
    }
    for (let slot = 0; slot < SLOT_COUNT; slot++) {
      const angle = slotAngle(slot);
      ringParts.push(part.box([2 * RING_RADIUS * trig.tan(degrees(14.5)), BUS_THICKNESS, 0.09], { at: onAxis({ angle, radius: RING_RADIUS, height: TABLE_Y + BUS_THICKNESS / 2 }), rot: [0, angle, 0], metal: 'copper' }));
      const dividerTop = SEGMENT_TOP - 0.006;
      ringParts.push(part.box([0.012, dividerTop - TABLE_Y, 0.1], { at: onAxis({ angle: angle + SLOT_PITCH / 2, radius: RING_RADIUS, height: (dividerTop + TABLE_Y) / 2 }), rot: [0, angle + SLOT_PITCH / 2, 0], color: WOOD_DARK }));
    }
    for (const angle of [45, 135, 225, 315]) {
      ringParts.push(part.box([0.05, TABLE_Y - 0.04, 0.05], { at: onAxis({ angle, radius: TABLE_OUTER - 0.06, height: (TABLE_Y - 0.04) / 2 }), color: WOOD_DARK }));
      ringParts.push(part.box([0.03, 0.03, TABLE_INNER - COLUMN_RADIUS - 0.03], { at: onAxis({ angle, radius: (TABLE_INNER + COLUMN_RADIUS + 0.03) / 2 + 0.01, height: TABLE_Y - 0.08 }), rot: [0, angle, 0], color: STEEL }));
    }
    const ring = builder.body({ name: 'ring', at: [COLUMN_X, 0, COLUMN_Z], rot: [0, BUILT, 0], fixed: true, parts: ringParts });
    builder.body({
      at: [COLUMN_X, 0, COLUMN_Z], fixed: true, color: STEEL,
      parts: Array.from({ length: 12 }, (_, piece) => part.box([0.06, 0.04, 0.02], { at: onAxis({ angle: piece * 30, radius: COLUMN_RADIUS + 0.025, height: TABLE_Y - 0.08 }), rot: [0, piece * 30, 0] })),
    });

    // The segments, each in its slot: curved brass, its top bevelled down at each end, its origin on the ring's line.
    const arc: Vec3[] = [];
    const arcPoint = (radius: number, angle: number, height: number): Vec3 => [radius * trig.sin(degrees(angle)), height, radius * trig.cos(degrees(angle)) - RING_RADIUS];
    for (let angle = -SEGMENT_HALF_ARC; angle <= SEGMENT_HALF_ARC + 1e-9; angle += 4) {
      const atEnd = Math.abs(angle) > SEGMENT_HALF_ARC - 1;
      const top = SEGMENT_THICKNESS / 2 - (atEnd ? SEGMENT_BEVEL : 0);
      arc.push(arcPoint(SEGMENT_OUTER, angle, -SEGMENT_THICKNESS / 2), arcPoint(SEGMENT_OUTER, angle, top), arcPoint(SEGMENT_INNER, angle, top));
      if (atEnd) arc.push(arcPoint(SEGMENT_INNER, angle, -SEGMENT_THICKNESS / 2));
    }
    const segments: BodyRef[] = [];
    for (let slot = 0; slot < SLOT_COUNT; slot++) {
      segments.push(builder.body({
        name: `segment ${slot + 1}`, at: polar({ angle: slotAngle(slot), radius: RING_RADIUS, height: SEGMENT_Y }), rot: [0, BUILT + slotAngle(slot), 0],
        mass: 0.4, carry: true, seatsOnly: true, metal: true, parts: [part.hull(arc)],
      }));
    }
    for (let slot = 0; slot < SLOT_COUNT; slot++) {
      builder.seat({
        name: `slot ${slot + 1}`, body: ring, at: polar({ angle: slotAngle(slot), radius: RING_RADIUS, height: SEGMENT_Y }), rot: [0, BUILT + slotAngle(slot), 0],
        radius: 0.1, accepts: segments, attach: 'weld', holding: segments[slot],
      });
    }

    // The bench, and on it the rack: a tray with a place for each of six segments, side by side.
    builder.body({
      at: [BENCH_X, 0, BENCH_Z], fixed: true, color: WOOD,
      parts: [
        part.box([BENCH_WIDTH, 0.04, BENCH_LENGTH], { at: [0, BENCH_TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, BENCH_TOP - 0.04, 0.05], { at: [sideX * (BENCH_WIDTH / 2 - 0.04), (BENCH_TOP - 0.04) / 2, sideZ * (BENCH_LENGTH / 2 - 0.04)], color: WOOD_DARK }))),
      ],
    });
    const rackBack = rackAt(0)[2] - RACK_PITCH / 2, rackFront = rackAt(RACK_PLACES - 1)[2] + RACK_PITCH / 2;
    builder.body({
      at: [BENCH_X, 0, 0], fixed: true, color: WOOD_DARK,
      parts: [
        part.box([0.3, RACK_THICKNESS, rackFront - rackBack], { at: [0, BENCH_TOP + RACK_THICKNESS / 2, (rackBack + rackFront) / 2] }),
        ...Array.from({ length: RACK_PLACES + 1 }, (_, divider) => part.box([0.3, 0.02, 0.008], { at: [0, BENCH_TOP + RACK_THICKNESS + 0.01, rackBack + divider * RACK_PITCH] })),
      ],
    });
    // A segment's origin is on the ring's line, 6 mm off the middle of its width. A place takes a segment any way round:
    // its straight dividers do not show which way a curved one lies in it, and one curved the other way, set where the
    // seat sets it, would run into a divider.
    for (let place = 0; place < RACK_PLACES; place++) {
      const placeAt = rackAt(place);
      builder.seat({ name: `rack ${place + 1}`, at: [placeAt[0], placeAt[1] + SEGMENT_THICKNESS / 2, placeAt[2] + 0.006], radius: 0.06, accepts: segments, orient: 'any' });
    }

    // The cell's holder: two slate rails the cell lies in, along the bench, between two brass clips at its ends. The
    // cell lies + end to the right.
    for (const side of [-1, 1]) builder.box({ at: [BENCH_X, BENCH_TOP + 0.01, CELL_Z + side * 0.032], size: [CELL_LENGTH, 0.02, 0.02], fixed: true, color: SLATE });
    const leftClip = builder.box({ name: 'left clip', at: [BENCH_X - CLIP_X, BENCH_TOP + 0.04, CELL_Z], size: [0.016, 0.08, 0.06], fixed: true, metal: true });
    const rightClip = builder.box({ name: 'right clip', at: [BENCH_X + CLIP_X, BENCH_TOP + 0.04, CELL_Z], size: [0.016, 0.08, 0.06], fixed: true, metal: true });
    const cell = builder.battery({ name: 'cell', at: [BENCH_X, CELL_Y, CELL_Z], carry: true });
    builder.seat({ name: 'holder', at: [BENCH_X, CELL_Y, CELL_Z], radius: 0.06, accepts: [cell], orient: { tolerance: 10, symmetry: [[15, 0, 0], [0, 180, 0]] }, holding: cell });

    // The knife switch: a brass blade hinged on a brass post, clicked down onto a copper jaw.
    builder.box({ at: [SWITCH_X + 0.125, BENCH_TOP + 0.006, SWITCH_Z], size: [0.36, 0.012, 0.1], fixed: true, color: SLATE });
    const switchPost = builder.box({ at: [SWITCH_X, BENCH_TOP + 0.012 + 0.035, SWITCH_Z], size: [0.04, 0.07, 0.04], fixed: true, metal: true });
    const jaw = builder.box({ at: [SWITCH_X + 0.25, BENCH_TOP + 0.012 + 0.03, SWITCH_Z], size: [0.04, 0.06, 0.04], fixed: true, metal: 'copper' });
    const pivot: Vec3 = [SWITCH_X, BENCH_TOP + 0.012 + 0.065, SWITCH_Z];
    const blade = builder.body({
      name: 'blade', at: pivot, rot: [0, 0, 60], mass: 0.2, color: BLACK,
      parts: [part.box([0.27, 0.01, 0.024], { at: [0.125, 0, 0], metal: true }), part.box([0.05, 0.03, 0.03], { at: [0.27, 0.01, 0] })],
    });
    builder.hinge(switchPost, blade, { at: pivot, axis: [0, 0, 1], stops: [0, degrees(-60)], handle: { name: 'switch', at: [0.27, 0.025, 0] } });

    // The wires: from the holder's right clip to the switch, and from its jaw to the bus ring; from the column's
    // terminal down to the motor, and from the motor back to the holder's left clip.
    builder.wire({ from: [rightClip, [BENCH_X + CLIP_X, BENCH_TOP + 0.08, CELL_Z]], to: [switchPost, [SWITCH_X, BENCH_TOP + 0.082, SWITCH_Z]], color: RED });
    builder.wire({ from: [jaw, [SWITCH_X + 0.25, BENCH_TOP + 0.072, SWITCH_Z]], to: [ring, polar({ angle: 165, radius: RING_RADIUS + 0.04, height: BUS_TOP })], color: RED, length: 0.75 });
    builder.wire({ from: [jib, polar({ angle: 0, radius: COLUMN_RADIUS + 0.01, height: COLUMN_FOOT + 0.095 })], to: motor.a, color: RED, length: 0.5 });
    builder.wire({ from: motor.b, to: [leftClip, [BENCH_X - CLIP_X, BENCH_TOP + 0.08, CELL_Z]], color: BLACK, length: 1.35 });

    // The stand, a dark stone block with a pallet on it, and the three plinths.
    builder.body({
      name: 'stand', at: polar({ angle: STAND_ANGLE, radius: REACH, height: 0 }), rot: [0, BUILT + STAND_ANGLE, 0], fixed: true, color: STONE,
      parts: [
        part.box([PLINTH_SIZE, PLINTH_TOP - 0.1, PLINTH_SIZE], { at: [0, (PLINTH_TOP - 0.1) / 2, 0], color: SLATE }),
        part.box([0.4, 0.025, 0.4], { at: [0, PLINTH_TOP - 0.0125, 0], color: WOOD }),
        ...[-1, 0, 1].map((bearer) => part.box([0.06, 0.075, 0.4], { at: [bearer * 0.17, PLINTH_TOP - 0.025 - 0.0375, 0], color: WOOD_DARK })),
      ],
    });
    PLINTH_ANGLES.forEach((angle, index) => builder.box({
      name: `plinth ${index + 1}`, at: polar({ angle, radius: REACH, height: PLINTH_TOP / 2 }), rot: [0, BUILT + angle, 0],
      size: [PLINTH_SIZE, PLINTH_TOP, PLINTH_SIZE], fixed: true, color: STONE,
    }));

    const plinthAngle = PLINTH_ANGLES[plinthIndex];
    builder.goal(builder.outline(crate, {
      at: polar({ angle: plinthAngle, radius: REACH, height: PLINTH_TOP + CRATE_SIZE / 2 }), rot: [0, BUILT + plinthAngle, 0], horizontal: 0.08, angle: 10,
    }));
  },
});

/** A thin round tie between two points on the jib, drawn only. */
function tie({ from, to }: { from: Vec3; to: Vec3 }): PartDef {
  const span: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  return part.cylinder(0.012, trig.hypot(...span), {
    at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], rot: [(trig.atan2(span[2], span[1]) * 180) / Math.PI, 0, 0], color: STEEL, visualOnly: true,
  });
}
