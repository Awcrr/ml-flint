//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Level crossing: a model railway on a long low table crosses a country lane, and the white crossing gate, held open by
// a relay, is to be shut across the lane.
//
// The track (iron rails 2 cm square, 14 cm apart, on sleepers, the ballast packed level with their tops between them)
// runs the table's length in five sections: the far left approach, the near left approach, the crossing (72 cm, its
// rails between the lane's boards), the near right approach and the far right approach (50 cm each). The back rail is
// cut into the sections by lengths of black fibre, 50 cm each, plainly not metal; the front rail runs unbroken. Each
// section is a track circuit: a 1.5 V cell sealed in a glass-fronted box in front of the track at the section's far
// end, a red wire to the front rail and a black one across to the top of the section's own length of back rail; and, at
// the end nearer the lane, a wire in its relay's colour from one of five relays in the glass-fronted case behind the
// track, beside the lane, to the same length of back rail. Every relay's other post is wired in black to the next one's
// and the gate relay's to the front rail: the common return. Each relay is an electromagnet, pole up, under an iron
// armature on a pivot, counterweighted to lift when its coil lets go and held down, 2 mm clear of the pole, while
// current flows, as it does in every section as built: 1.45 V across each coil, 25 N at the pole, 1.5 N·m against the
// counterweight's 0.3 (0.46 at the gate's). Four relays work the four signal arms on the case's roof, each through a
// rod from its armature's tail: armature down, arm raised, off; armature up, the arm drops 45 degrees to danger. The
// fifth, the gate's, stands at the case's left end; its armature reaches out left, inside the case, to the bolt that
// stands 2.4 cm deep in a catch on the gate's heel, pinned to the tab on the bolt's head. The case's left side stands a
// centimetre behind the gate's open leaf, the catch reaching in through a slot in it, and over the catch and the bolt
// the case has a glass lid rather than the roof. Let go, the armature lifts 7 mm at its pole and the bolt 3.1 cm, clear
// of the catch: the gate, sprung towards shut, swings across the lane into its outline and is at rest there in about
// 3.2 s, and stays when the relay pulls in again and lets the bolt down behind it. On a shelf at the table's left end
// three goods wagons alike in shape, one loaded with stone, one with coal and one empty, stand on a dead length of
// rail, all on pale wooden wheels and axles. A signal-box lever stands at the table's right end, its wire running along
// the back of the table and in through the slot to a crank under the gate's heel, and a brass bar 14 cm long lies along
// the table by it.
//
// The crux: a track circuit's relay is held in by the current through the rails, and metal across them is a short that
// takes that current from the coil (15 A runs round the short, the coil gets none) and drops the relay, the fail-safe
// way a railway knows where a train is, by its axles. Nothing in sight opens a circuit; closing one does it. The brass
// bar laid square across the rails of the gate relay's section lifts the bolt, and the gate swings shut.
//
// The box is that a relay held in by its current is let go by cutting the current: find the switch, take out the cell,
// undo a wire. The trap is hunting for that switch (the lever, the sealed cell boxes, the relay case behind its glass),
// then setting a wagon on the rails as a train stands, the most natural thing to do with a model railway, which on
// wooden wheels shorts nothing; and, with the idea, laying the bar across the section nearest the gate, the crossing,
// rather than the one the gate's relay is wired to. The distractors:
//   - Decoy machine: the lever pulls the gate's wire. It takes up the wire's slack in two stops of 8 degrees, strains
//     at the third against the gate, which already leans on its bolt and does not stir, and gives back to the second;
//     five clicks at once do the same. Balanced, it pulls its wire with 3 N at most, and with the lever pulled the bar
//     across the gate's section still shuts the gate.
//   - Decoy pieces: the three wagons, the natural thing to set on a railway's track, short nothing anywhere: their
//     wheels and axles are wood, drawn pale.
//   - Key piece in use: the brass bar lies along the table by the lever as if it belonged to it. Laid on the track as
//     it is taken, along the rails, it touches one of them at most; it shorts them only turned square across them.
//   - False insight, half right: the bar across any other section drops that section's relay, and a signal arm falls to
//     danger where it can be seen while the gate stays open: the idea works and the place is wrong.
//
// Variants: which section the gate relay's blue wire runs to. The relays, the gate, the signals and every wire's colour
// stay; the wires' runs change, the four signal relays taking the other four sections in another order in each.
//   v0  the far left approach: the blue wire runs the furthest, behind the near left approach, across the lane.
//   v1  the near right approach, straight out in front of the case.
//   v2  the far right approach, past the near right approach.
// The crossing is a signal's in every variant, so the trap never answers. A player tells them apart by looking, tracing
// the blue wire from the gate relay (the one whose arm reaches the bolt, with no signal over it) along behind the track
// to the length of back rail it lands on; or by trying, cheaply and undoably: the bar laid across a section lifts that
// section's relay where it can be seen, a signal arm dropping or the gate swinging, and taken off again lets it pull
// in. No
// answer opens another: the bar shorts only the section it lies across, and on another variant's section drops a signal
// relay only. No put shorts two sections, since the
// fibre lengths are far longer than the bar, and a nudge moves it 10 cm at most.
//
// Why it is built so:
//   1. Five sections, and the crossing never the answer: the crossing is the trap itself.
//   2. Single-rail track circuits with a common return, as real ones can be: only the back rail is cut, and each relay
//      has one wire to its section, landing on that section's back rail from behind. With both rails cut, each relay's
//      second wire would have to cross the track to the front rail, and drawn straight from the case it would run on
//      over the wrong section, so the wiring would mislead.
//   3. No posts along the lineside: a wire is drawn straight between its two ends, so to run on posts it would need a
//      metal stud on each, and two studs of one relay's circuit side by side could be bridged by the bar, dropping that
//      relay away from its section, the same in every variant. The wires run straight and nearly taut from the case to
//      the rails, so they do not lie in coils over the sleepers.
//   4. Fibre lengths of 50 cm in the back rail, not 1 cm joints, so that nothing reaches across two sections (a piece
//      straddling a joint would open two variants in one put), and the approaches 50 cm.
//   5. The gate is held by a bolt pinned to the relay's armature, not by the armature's tail standing in a catch:
//      pressed by the gate's spring, a pin at the end of the armature's 29 cm arm rattles with the gate (between 0 and
//      0.8 degrees, the armature twisting on its pivot) and the room never comes to rest. The bolt slides in a guide on
//      a bracket from the case's side, which takes the gate's push, and rises and falls with the armature through the
//      pin, so nothing pressing on the catch or knocking the bolt lifts it. A bolt that only rested in the catch, the
//      arm 2 mm under its tab, would be knocked out of it by a wagon dropped off the case's roof between the open leaf
//      and the case, and the gate would shut with every relay pulled in. No wagon fits between the leaf and the case
//      (the bar can be slipped through the leaf's bars or the slot onto the case's floor, and taken back out the same
//      way, but no put reaches the gate coil's posts), and the catch holds the leaf against 40 N pushed on it 30 cm out
//      (12 N·m).
//   6. The cells stand in front of the track, the relay case behind it, so each section's two ends are on opposite
//      sides and the cell boxes are where the player stands.
//   7. No iron-wheeled wagon. A wagon on iron wheels and axles would short the rails wherever it was set on them as
//      taken, so setting wagons on the track, the most natural thing to do on a model railway, would find the gate's
//      section with no idea of a short. Every wagon runs on wooden wheels, and the short is the brass bar, 14 cm, too
//      long to fall between the rails, which shorts them only turned square across them, and so takes the idea of
//      shorting them. It reaches 1 cm onto each rail's top: set square, its middle may lie 1.3 cm off the track's
//      middle line. The ballast is packed level with the rails' tops between them, the flangeways 1 cm, narrower than
//      the bar, so a bar that falls short of a rail lies flat rather than dipping against the rail's inside; the
//      approaches are 50 cm.
//
// Engine notes. The gate leans on its bolt with its spring's hold (0.1 N·m) and the lever's pull; at the engine's
// defaults the room trembles past the rest threshold, so it steps with pgsIterations 4, at rest untouched, with the bar
// on a signal's section and with the lever pulled. The bolt follows its armature by a coupling, as the signal rods do,
// which drives nothing back, so the relay answers only to its coil and counterweight, and the bolt's own slide holds it
// at the armature's height against any push (40 N). The gate's angularDamping 2 keeps it from rattling on the bolt and
// swings it shut in about 3.2 s. The lever is balanced by a weight welded under its pivot and its
// wire is slack by two stops and a little, so that held at the third it is more than 0.4 of a stop short and gives up
// back to the second rather than pushing on the gate for good. The signal arms and rods follow their armatures by
// couplings; each rod passes through the roof drawn whole but solid only in a short length clear of the roof and the
// counterweight, since a rod colliding with the roof jumps centimetres a step. No piece is iron, so no magnet pulls a
// piece.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// The table, and the track along it.
const TT = 0.62; // the table's top
const TABLE_X = 2.6; // it runs from -TABLE_X to TABLE_X
const TABLE_Z: [number, number] = [-1.95, -0.85];
const ZT = -1.15; // the track's middle line
const HALF_GAUGE = 0.07; // each rail's middle out from the track's middle
const RAIL = 0.02; // the rails are 2 cm square
const SLEEPER_TOP = TT + 0.01;
const RAIL_Y = SLEEPER_TOP + RAIL / 2; // the rails' middles
const RAIL_TOP = SLEEPER_TOP + RAIL;
const FRONT = 1, BACK = -1; // the rail nearer the player, and the one behind
const railZ = (side: number) => ZT + side * HALF_GAUGE;
const PACKED = 0.05; // the packed ballast (and the lane's middle board) between the rails reaches this far out each way
/**
 * The five sections, left to right: the far left approach, the near left approach, the crossing, the near right
 * approach and the far right approach. The back rail is cut into them by a length of black fibre between each two; the
 * front rail runs unbroken, the return for every section.
 */
const SECTIONS: [number, number][] = [[-2.36, -1.86], [-1.36, -0.86], [-0.36, 0.36], [0.86, 1.36], [1.86, 2.36]];
const FAR_LEFT = 0, NEAR_LEFT = 1, CROSSING = 2, NEAR_RIGHT = 3, FAR_RIGHT = 4;
const middleOf = (s: number) => (SECTIONS[s][0] + SECTIONS[s][1]) / 2;
// Where each section's relay wire comes to its back rail (15 cm in from the end nearer the lane), and where its cell's
// wires come to the rails (at its far end).
const RELAY_END = [SECTIONS[0][1] - 0.15, SECTIONS[1][1] - 0.15, 0.3, SECTIONS[3][0] + 0.15, SECTIONS[4][0] + 0.15];
const CELL_END = [SECTIONS[0][0] + 0.1, SECTIONS[1][0] + 0.1, -0.3, SECTIONS[3][1] - 0.1, SECTIONS[4][1] - 0.1];
const CELL_BOX_X = [CELL_END[0], CELL_END[1], -0.43, CELL_END[3], CELL_END[4]];
const COMMON_X = 0.45; // where the relays' common return comes to the front rail, opposite the fibre past the crossing
const LANE = 0.25; // the lane crosses the table from -LANE to LANE

// The gate, behind the track on the lane's right, swinging across the lane.
const XG = 0.29, ZG = -1.4; // its hinge
const LEAF = 0.54; // from its hinge to the far end of its leaf
const HEEL = 0.1; // its heel, behind the hinge, carries the catch
const CATCH_Y = TT + 0.1;
const GATE_HOLD = 0.1; // N·m: the spring that swings it shut
const LEVER_PULL = 0.12; // N·m: the most the lever turns its drum with, 3 N on the wire
const WIRE_SLACK = 0.0114; // the lever's wire, slack by two of its stops and a little
const BOLT_X = XG + HEEL; // the bolt that holds it, in the catch on its heel
const BOLT_FOOT = TT + 0.086; // 4 mm below the catch's cheeks, so they meet its flat sides only
const BOLT_GUIDE_Y = TT + 0.122;
const BOLT_R = 0.007; // the bolt is 1.4 cm square
const CHEEK = 0.01; // the catch's cheeks are 1 cm thick, 1 mm clear of the bolt either side

// The relay case, behind the track on the lane's right: its left side stands just behind the gate's open leaf, so no
// wagon can be set down between them, and the catch on the gate's heel reaches into it through a slot.
const CASE_X: [number, number] = [0.31, 1.52];
const LID_X = 0.45; // the roof covers the relays from here; left of it a glass lid shows the catch and the bolt
const HEEL_SLOT = { y0: TT + 0.045, y1: TT + 0.118, z0: ZG - 0.13, z1: ZG + 0.026 };
const CASE_Z: [number, number] = [-1.8, -1.335];
const PLINTH = 0.02;
const ROOF = TT + 0.22;
const RELAY_X = [0.62, 0.82, 1.02, 1.22, 1.42]; // the gate's relay, then the four signals'
const RELAY_Z = ZG + 0.008; // so the poles stand on the gate's line
const POLE_Y = TT + PLINTH + 0.107;
const POLE_Z = ZG;
const ARM_Y = POLE_Y + 0.007; // an armature's middle, held down 2 mm clear of its pole
const PIVOT = 0.06; // from a pole to its armature's pivot
const LIFT = trig.asin(0.007 / PIVOT); // let go, an armature lifts 7 mm more at its pole
const COUNTERWEIGHT = 0.7; // kg, 5 cm behind a signal relay's pivot
const GATE_COUNTERWEIGHT = 1.2; // kg, 5 cm beside the gate relay's pivot, against its long arm
const TAIL = 0.07; // from an armature's pivot back to where its rod stands on the counterweight
const SIGNAL_Y = ROOF + 0.2; // the signal arms' spindles
const SIGNAL_Z = POLE_Z - PIVOT - TAIL; // over the armatures' counterweight ends
const SIGNAL_TURN = deg(45); // from off, raised, down to danger
const ROD_X = -0.01; // each rod rises to the root of its arm, just left of the spindle

// The colour of each relay's wire to its section, the gate's first.
const RELAY_WIRE = ['#2f6fbd', '#3c9a4f', '#e2b23a', '#ece7dc', '#d9772b'];
const RED = '#c8322b', BLACK = '#2a2b30';
const WOOD = '#a77b4f', WOOD_DARK = '#7a5534', SLEEPER = '#6d5a48', BALLAST = '#9c968b', FIBRE_BLACK = '#1d1d1f';
const WHITE = '#f2efe6', SIGNAL_RED = '#c8322b', LANE_COLOUR = '#b9a27d', GRASS = '#8fb36a', CASE_WOOD = '#5f7a5a';
const LEAD = '#4a4d52';

/**
 * A version of the room: for each relay in the case, left to right (the gate's, then the four signals'), the section
 * its wire runs to.
 */
interface Variant { sections: [number, number, number, number, number] }

// The wagons on the shelf at the left end, on a dead length of rail.
const SHELF_X: [number, number] = [-3.66, -2.86];
const SHELF_Z = -1.2;
const SHELF_TOP = TT + 0.05;
const WAGON_X = [-3.5, -3.26, -3.02];
const WHEEL_R = 0.025;
const WHEELBASE = 0.11;
// The brass bar by the lever, lying along the table: 14 cm, long enough to lie square across both rails' tops (12 cm
// apart inside, 16 over their outer faces).
const BAR = 0.14;
const BAR_W = 0.012; // it is 1.2 cm square

/** A goods wagon's parts, its origin on the rails under its middle: wooden wheels on wooden axles. */
function wagonParts(load: PartDef[]): PartDef[] {
  const wheelColour = '#c9a46c';
  const wheels: PartDef[] = [];
  for (const x of [-WHEELBASE / 2, WHEELBASE / 2]) {
    for (const side of [-1, 1]) {
      wheels.push(part.cylinder(WHEEL_R, 0.02, { at: [x, WHEEL_R, side * HALF_GAUGE], rot: [90, 0, 0], color: wheelColour }));
      wheels.push(part.cylinder(WHEEL_R + 0.006, 0.004, { at: [x, WHEEL_R, side * (HALF_GAUGE - 0.015)], rot: [90, 0, 0], color: wheelColour }));
    }
    wheels.push(part.cylinder(0.005, 2 * HALF_GAUGE - 0.034, { at: [x, WHEEL_R, 0], rot: [90, 0, 0], color: wheelColour }));
  }
  const floorY = 2 * WHEEL_R + 0.012;
  return [
    ...wheels,
    part.box([0.2, 0.012, 0.17], { at: [0, floorY, 0], color: WOOD }),
    part.box([0.2, 0.05, 0.01], { at: [0, floorY + 0.031, 0.08], color: WOOD }),
    part.box([0.2, 0.05, 0.01], { at: [0, floorY + 0.031, -0.08], color: WOOD }),
    part.box([0.01, 0.05, 0.15], { at: [0.095, floorY + 0.031, 0], color: WOOD }),
    part.box([0.01, 0.05, 0.15], { at: [-0.095, floorY + 0.031, 0], color: WOOD }),
    // Solebars and buffers, drawn only.
    ...[-1, 1].map((s) => part.box([0.21, 0.014, 0.008], { at: [0, floorY - 0.013, s * 0.082], color: WOOD_DARK, visualOnly: true })),
    ...[-1, 1].flatMap((e) => [-1, 1].map((s) => part.cylinder(0.008, 0.016, { at: [e * 0.108, floorY - 0.004, s * 0.05], rot: [0, 0, 90], color: '#3a3a3c', visualOnly: true }))),
    ...load,
  ];
}

export default defineRoom<Variant>({
  id: 'level-crossing',
  number: 206,
  title: 'Level crossing',
  group: 'Circuits',
  abilities: ['out-of-the-box'],
  goal: 'Close the crossing gate across the lane.',
  notes: 'The back rail is cut into five sections by the black fibre lengths; the front rail runs unbroken. Each section has a cell sealed in a box at one end, wired to the front rail and to its own length of the back rail, and at the other end a wire from one of the relays in the case to that length of the back rail; every relay\'s other wire goes back to the front rail. A relay holds its iron armature down while a current flows through its coil, and its counterweight lifts it when the current stops. The rails and the brass bar are metal; the fibre and the wagons\' wooden wheels and axles are not.',
  palette: 'meadow',
  size: [7.4, 2.8, 4],
  physics: { pgsIterations: 4 },
  spawn: { at: [0.1, -0.3], look: [0.25, TT, -1.35] },
  variants: [
    // The gate's relay to the far left approach.
    { sections: [FAR_LEFT, FAR_RIGHT, CROSSING, NEAR_LEFT, NEAR_RIGHT] },
    // The gate's relay to the near right approach.
    { sections: [NEAR_RIGHT, NEAR_LEFT, FAR_RIGHT, CROSSING, FAR_LEFT] },
    // The gate's relay to the far right approach.
    { sections: [FAR_RIGHT, CROSSING, FAR_LEFT, NEAR_LEFT, NEAR_RIGHT] },
  ],
  solution: (v) => [{ take: 'brass bar' }, { put: 'brass bar', at: [middleOf(v.sections[0]), RAIL_TOP, ZT], yaw: 90 }],
  build(r, v) {
    // The table, green on top, with the lane across it.
    r.body({
      name: 'table', at: [0, 0, 0], fixed: true, color: WOOD_DARK,
      parts: [
        part.box([2 * TABLE_X, 0.04, TABLE_Z[1] - TABLE_Z[0]], { at: [0, TT - 0.02, (TABLE_Z[0] + TABLE_Z[1]) / 2], color: GRASS }),
        ...[-1, 1].flatMap((sx) => TABLE_Z.map((z) => part.box([0.06, TT - 0.04, 0.06], { at: [sx * (TABLE_X - 0.06), (TT - 0.04) / 2, z + (z < -1.4 ? 0.06 : -0.06)] }))),
        // The lane, and its boards across the track, with a flangeway inside each rail.
        part.box([2 * LANE, 0.004, TABLE_Z[1] - TABLE_Z[0]], { at: [0, TT + 0.002, (TABLE_Z[0] + TABLE_Z[1]) / 2], color: LANE_COLOUR }),
        part.box([2 * LANE, RAIL_TOP - TT, 2 * PACKED], { at: [0, (RAIL_TOP + TT) / 2, ZT], color: '#9a8566' }),
        ...[-1, 1].map((s) => part.box([2 * LANE, RAIL_TOP - TT, 0.12], { at: [0, (RAIL_TOP + TT) / 2, ZT + s * 0.14], color: '#9a8566' })),
      ],
    });

    // The track bed: ballast, sleepers, the fibre lengths between sections in the back rail, and a buffer stop at each
    // end.
    const bed: PartDef[] = [part.box([4.92, 0.006, 0.3], { at: [0, TT + 0.003, ZT], color: BALLAST, visualOnly: true })];
    for (let x = -2.4; x <= 2.401; x += 0.1) {
      if (Math.abs(x) < LANE + 0.02) continue;
      bed.push(part.box([0.03, SLEEPER_TOP - TT - 0.004, 0.22], { at: [x, (SLEEPER_TOP + TT + 0.004) / 2, ZT], color: SLEEPER }));
    }
    // Between the rails the ballast is packed up level with their tops, leaving a flangeway inside each rail narrower
    // than the bar, as the lane's boards do.
    const trackEnd = SECTIONS[SECTIONS.length - 1][1];
    for (const side of [-1, 1]) {
      bed.push(part.box([trackEnd - LANE, RAIL_TOP - TT - 0.004, 2 * PACKED], { at: [(side * (trackEnd + LANE)) / 2, (RAIL_TOP + TT + 0.004) / 2, ZT], color: BALLAST }));
    }
    for (let k = 0; k < SECTIONS.length - 1; k++) {
      const x0 = SECTIONS[k][1], x1 = SECTIONS[k + 1][0];
      bed.push(part.box([x1 - x0, RAIL, RAIL], { at: [(x0 + x1) / 2, RAIL_Y, railZ(BACK)], color: FIBRE_BLACK }));
    }
    for (const e of [-1, 1]) {
      bed.push(part.box([0.04, 0.06, 0.2], { at: [e * 2.41, TT + 0.04, ZT], color: SIGNAL_RED }));
      bed.push(part.box([0.04, 0.012, 0.012], { at: [e * 2.38, TT + 0.05, ZT + 0.05], color: '#3a3a3c', visualOnly: true }));
      bed.push(part.box([0.04, 0.012, 0.012], { at: [e * 2.38, TT + 0.05, ZT - 0.05], color: '#3a3a3c', visualOnly: true }));
    }
    r.body({ name: 'track bed', at: [0, 0, 0], fixed: true, parts: bed });

    // The rails: the front rail one piece of iron the whole way, the back rail a piece for each section.
    const [x0, x1] = [SECTIONS[0][0], SECTIONS[SECTIONS.length - 1][1]];
    const frontRail = r.body({ name: 'front rail', at: [(x0 + x1) / 2, RAIL_Y, railZ(FRONT)], fixed: true, metal: 'iron', parts: [part.box([x1 - x0, RAIL, RAIL])] });
    const backRails = SECTIONS.map(([s0, s1], k) => r.body({
      name: `rail ${k + 1}`, at: [(s0 + s1) / 2, RAIL_Y, railZ(BACK)], fixed: true, metal: 'iron', parts: [part.box([s1 - s0, RAIL, RAIL])],
    }));
    /** A point on the front rail's front face, at x (or, `top`, on its top, for a wire coming across the track). */
    const onFront = (x: number, top = false): [BodyRef, Vec3] => [frontRail, top ? [x, RAIL_TOP, railZ(FRONT)] : [x, RAIL_Y, railZ(FRONT) + RAIL / 2]];
    /** A point on a section's back rail, on its back face (or, `top`, on its top, for a wire coming across the track). */
    const onBack = (k: number, x: number, top = false): [BodyRef, Vec3] => [backRails[k], top ? [x, RAIL_TOP, railZ(BACK)] : [x, RAIL_Y, railZ(BACK) - RAIL / 2]];
    /**
     * A wire cut just long enough to hang `sag` below the straight line between its ends at its middle (a parabola
     * sagging d below a span s is s + 8d² / 3s long, near enough), so it runs in a clean line rather than lying in
     * coils along whatever is under it.
     */
    const wire = (from: [BodyRef, Vec3], to: [BodyRef, Vec3], color: string, sag: number) => {
      const span = trig.hypot(to[1][0] - from[1][0], to[1][1] - from[1][1], to[1][2] - from[1][2]);
      r.wire({ from, to, color, length: span + (8 * sag * sag) / (3 * span) });
    };

    // Each section's cell, sealed in a lineside box in front of the track at its far end: + to the front rail, - across
    // to its own length of the back rail.
    SECTIONS.forEach((_, k) => {
      const bx = CELL_BOX_X[k], bz = ZT + 0.22, by = TT;
      r.body({
        name: `cell box ${k + 1}`, at: [bx, by, bz], fixed: true, color: WOOD,
        parts: [
          part.box([0.26, 0.02, 0.12], { at: [0, 0.01, 0] }),
          part.box([0.26, 0.11, 0.01], { at: [0, 0.065, -0.055] }),
          part.box([0.01, 0.11, 0.12], { at: [-0.125, 0.065, 0] }),
          part.box([0.01, 0.11, 0.12], { at: [0.125, 0.065, 0] }),
          part.box([0.28, 0.012, 0.14], { at: [0, 0.126, 0] }),
        ],
      });
      r.body({ name: `cell glass ${k + 1}`, at: [bx, by, bz + 0.055], fixed: true, role: 'glass', parts: [part.box([0.24, 0.1, 0.006], { at: [0, 0.07, 0] })] });
      const cell = r.battery({ name: `cell ${k + 1}`, at: [bx, by + 0.067, bz - 0.01] });
      wire(cell.plus, onFront(CELL_END[k]), RED, 0.015);
      wire(cell.minus, onBack(k, CELL_END[k] - 0.04, true), BLACK, 0.01);
    });

    // The relay case: a plinth, wooden sides, back and roof, and a glass front. Its left side stands just behind the
    // gate's open leaf, round a slot the catch on the gate's heel swings through, and over the catch and the bolt at
    // that end it has a glass lid rather than the roof.
    const [cx0, cx1] = CASE_X, [cz0, cz1] = CASE_Z;
    const slot = HEEL_SLOT;
    const caseParts: PartDef[] = [
      part.box([cx1 - cx0, PLINTH, cz1 - cz0], { at: [(cx0 + cx1) / 2, TT + PLINTH / 2, (cz0 + cz1) / 2] }),
      part.box([cx1 - cx0, ROOF - TT, 0.012], { at: [(cx0 + cx1) / 2, (ROOF + TT) / 2, cz0 + 0.006] }),
      part.box([0.012, ROOF - TT, cz1 - cz0], { at: [cx1 - 0.006, (ROOF + TT) / 2, (cz0 + cz1) / 2] }),
      part.box([cx1 - LID_X + 0.03, 0.015, cz1 - cz0 + 0.03], { at: [(LID_X + cx1) / 2, ROOF + 0.0075, (cz0 + cz1) / 2] }),
      // The left side, round the slot for the gate's heel.
      part.box([0.012, slot.y0 - TT, cz1 - cz0], { at: [cx0 + 0.006, (slot.y0 + TT) / 2, (cz0 + cz1) / 2] }),
      part.box([0.012, ROOF - slot.y1, cz1 - cz0], { at: [cx0 + 0.006, (ROOF + slot.y1) / 2, (cz0 + cz1) / 2] }),
      part.box([0.012, slot.y1 - slot.y0, slot.z0 - cz0], { at: [cx0 + 0.006, (slot.y0 + slot.y1) / 2, (cz0 + slot.z0) / 2] }),
      part.box([0.012, slot.y1 - slot.y0, cz1 - slot.z1], { at: [cx0 + 0.006, (slot.y0 + slot.y1) / 2, (cz1 + slot.z1) / 2] }),
    ];
    const relayCase = r.body({ name: 'relay case', at: [0, 0, 0], fixed: true, color: CASE_WOOD, parts: caseParts });
    r.body({
      name: 'case glass', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [
        part.box([cx1 - cx0 - 0.012, ROOF - TT - PLINTH, 0.006], { at: [(cx0 + cx1) / 2, (ROOF + TT + PLINTH) / 2, cz1 - 0.003] }),
        part.box([LID_X - 0.015 - cx0, 0.006, cz1 - cz0], { at: [(LID_X - 0.015 + cx0) / 2, ROOF + 0.003, (cz0 + cz1) / 2] }),
      ],
    });

    // The relays: an electromagnet each, its iron armature on a pivot post behind or beside it. Each coil's left post is
    // wired in its own colour to the back rail of the section the variant gives it; its right post is wired, in black,
    // to the next coil's, and the gate coil's to the front rail: the common return.
    const coils: ReturnType<typeof r.electromagnet>[] = [];
    RELAY_X.forEach((x, k) => {
      const coil = r.electromagnet({ name: k === 0 ? 'gate coil' : `coil ${k}`, at: [x, TT + PLINTH, RELAY_Z] });
      coils.push(coil);
      const s = v.sections[k];
      wire(coil.a, onBack(s, RELAY_END[s]), RELAY_WIRE[k], 0.005);
      wire(coil.b, k === 0 ? onFront(COMMON_X, true) : coils[k - 1].b, BLACK, k === 0 ? 0.005 : 0.012);
      if (k === 0) {
        // The gate's relay: its armature pivots on a post to the right of the pole and reaches out left, inside the
        // case, to the bolt that stands in the catch on the gate's heel, pinned to the tab on the bolt's head: the bolt
        // rises and falls with the armature, and nothing pressing on the bolt or the catch lifts it.
        const px = x + PIVOT, reach = px - (BOLT_X + 0.025);
        r.box({ name: 'gate relay post', at: [px, (TT + PLINTH + ARM_Y - 0.006) / 2, POLE_Z - 0.035], size: [0.02, ARM_Y - 0.006 - TT - PLINTH, 0.02], fixed: true, color: LEAD });
        const tabY = ARM_Y + 0.004 + 0.002 + 0.004;
        const armature = r.body({
          name: 'gate armature', at: [px, ARM_Y, POLE_Z], mass: 0.12, friction: 0,
          parts: [
            part.box([0.09, 0.01, 0.04], { at: [-0.045, 0, 0], metal: 'iron' }),
            part.box([reach - 0.09, 0.008, 0.012], { at: [-(0.09 + reach) / 2, 0, 0], color: LEAD }),
            part.box([0.016, 0.008, 0.02], { at: [-reach, 0, 0], color: LEAD }),
            // The pin up from its end through the bolt's tab.
            part.cylinder(0.003, tabY + 0.008 - ARM_Y, { at: [-reach, (tabY + 0.008 - ARM_Y) / 2, 0], color: '#3a3a3c', visualOnly: true }),
            part.cylinder(0.008, 0.05, { at: [0, 0, 0], rot: [90, 0, 0], color: LEAD, visualOnly: true }),
          ],
        });
        const weight = r.box({ name: 'gate relay weight', at: [px + 0.05, ARM_Y, POLE_Z], size: [0.05, 0.03, 0.04], mass: GATE_COUNTERWEIGHT, color: LEAD });
        r.weld(armature, weight);
        // The bolt, in a guide on a bracket from the case's left side, standing in the catch.
        const bracket = r.body({
          name: 'bolt guide', at: [BOLT_X, BOLT_GUIDE_Y, ZG], fixed: true, color: LEAD,
          parts: [part.box([BOLT_X - CASE_X[0] - 0.024, 0.008, 0.014], { at: [-(BOLT_X - CASE_X[0] - 0.024) / 2 - 0.012, 0, 0] }), part.box([0.026, 0.008, 0.026])],
        });
        const bolt = r.body({
          name: 'catch bolt', at: [BOLT_X, BOLT_FOOT, ZG], mass: 0.2, friction: 0, angularDamping: 10, linearDamping: 2, color: LEAD,
          parts: [
            part.box([2 * BOLT_R, tabY + 0.004 - BOLT_FOOT, 2 * BOLT_R], { at: [0, (tabY + 0.004 - BOLT_FOOT) / 2, 0] }),
            part.box([0.05, 0.008, 0.016], { at: [0.02, tabY - BOLT_FOOT, 0] }),
          ],
        });
        const boltSlide = r.slide(bracket, bolt, { name: 'bolt', at: [BOLT_X, BOLT_FOOT, ZG], axis: [0, 1, 0], limits: [0, 0.04], stiffness: 2000, damping: 60, maxForce: 40 });
        const relayHinge = r.hinge(relayCase, armature, { name: 'gate relay', at: [px, ARM_Y, POLE_Z], axis: [0, 0, -1], limits: [0, LIFT], friction: 0.05 });
        // Its end rises `reach` metres a radian, and the bolt with it, the tab staying 2 mm over the arm.
        r.couple(relayHinge, boltSlide, reach);
        return;
      }
      // A signal's relay: its armature pivots on a post behind the pole, and its counterweight end works a rod up
      // through the roof to the arm of a signal standing on the case.
      const pz = POLE_Z - PIVOT;
      r.box({ name: `relay post ${k}`, at: [x + 0.035, (TT + PLINTH + ARM_Y - 0.006) / 2, pz], size: [0.02, ARM_Y - 0.006 - TT - PLINTH, 0.02], fixed: true, color: LEAD });
      const armature = r.body({
        name: `armature ${k}`, at: [x, ARM_Y, pz], mass: 0.08,
        parts: [
          part.box([0.04, 0.01, 0.09], { at: [0, 0, 0.045], metal: 'iron' }),
          part.cylinder(0.008, 0.05, { at: [0, 0, 0], rot: [0, 0, 90], color: LEAD, visualOnly: true }),
        ],
      });
      const weight = r.box({ name: `relay weight ${k}`, at: [x, ARM_Y, pz - 0.05], size: [0.04, 0.03, 0.05], mass: COUNTERWEIGHT, color: LEAD });
      r.weld(armature, weight);
      const hinge = r.hinge(relayCase, armature, { name: `relay ${k}`, at: [x, ARM_Y, pz], axis: [-1, 0, 0], limits: [0, LIFT], friction: 0.05 });
      // The signal: a post on the roof, and an arm on a spindle, raised off; the rod from the armature's tail turns it,
      // pressing on the arm's root just left of the spindle.
      const postTop = SIGNAL_Y + 0.05;
      r.body({
        name: `signal post ${k}`, at: [x, ROOF + 0.015, SIGNAL_Z - 0.014], fixed: true, color: WHITE,
        parts: [
          part.box([0.016, postTop - ROOF - 0.015, 0.016], { at: [0, (postTop - ROOF - 0.015) / 2, 0] }),
          part.cylinder(0.013, 0.012, { at: [0, postTop - ROOF - 0.009, 0], color: '#3a3a3c' }),
        ],
      });
      const arm = r.body({
        name: `signal arm ${k}`, at: [x, SIGNAL_Y, SIGNAL_Z + 0.008], rot: [0, 0, -45], mass: 0.05,
        parts: [
          part.box([0.12, 0.022, 0.006], { at: [-0.075, 0, 0], color: SIGNAL_RED }),
          part.box([0.012, 0.0225, 0.0065], { at: [-0.105, 0, 0], color: WHITE, visualOnly: true }),
          part.box([0.03, 0.026, 0.008], { at: [0, 0, 0], color: '#3a3a3c' }),
        ],
      });
      const spindle = r.hinge(r.room, arm, { name: `signal ${k}`, at: [x, SIGNAL_Y, SIGNAL_Z + 0.008], axis: [0, 0, 1], limits: [-0.05, SIGNAL_TURN + 0.05], friction: 0.5, stiffness: 50, damping: 5, maxForce: 5 });
      r.couple(hinge, spindle, SIGNAL_TURN / LIFT);
      const rodFoot = ARM_Y + 0.016, rodTop = SIGNAL_Y + 0.0085;
      const rodAt: Vec3 = [x + ROD_X, (rodFoot + rodTop) / 2, SIGNAL_Z];
      // The rod passes through the roof: drawn whole, solid only in a short length between the counterweight and the
      // roof, clear of both.
      const core = (ARM_Y + 0.035 + ROOF - 0.01) / 2 - rodAt[1];
      const rod = r.body({
        name: `signal rod ${k}`, at: rodAt, mass: 0.1,
        parts: [part.cylinder(0.003, rodTop - rodFoot, { color: LEAD, visualOnly: true }), part.cylinder(0.003, 0.02, { at: [0, core, 0], color: LEAD })],
      });
      const guide = r.slide(r.room, rod, { name: `rod ${k}`, at: rodAt, axis: [0, 1, 0], limits: [-0.012, 0.002], friction: 0.5, stiffness: 100, damping: 10, maxForce: 5 });
      r.couple(hinge, guide, -TAIL);
    });

    // The gate: a white five-bar gate on a post at the lane's edge, its leaf along the lane's verge, a spring in its
    // hinge pulling it shut across the lane, and a catch on its heel that the bolt stands in. A crank under the heel
    // takes the wire from the lever.
    const post = r.body({
      name: 'gate post', at: [XG, TT, ZG], fixed: true, color: WHITE,
      parts: [part.box([0.035, 0.2, 0.035], { at: [0, 0.1, 0.02] }), part.box([0.04, 0.012, 0.04], { at: [0, 0.206, 0.02], color: '#3a3a3c' })],
    });
    r.body({ name: 'shutting post', at: [XG - LEAF - 0.035, TT, ZG], fixed: true, color: WHITE, parts: [part.box([0.03, 0.17, 0.03], { at: [0, 0.085, 0] })] });
    const bar = (z0: number, z1: number, y: number): PartDef => part.box([0.016, 0.014, z1 - z0], { at: [0, y, -(z0 + z1) / 2] });
    const gate = r.body({
      name: 'gate', at: [XG, TT, ZG], mass: 0.4, friction: 0, angularDamping: 2, color: WHITE,
      parts: [
        part.box([0.022, 0.14, 0.022], { at: [0, 0.1, -0.03] }),
        part.box([0.018, 0.12, 0.018], { at: [0, 0.095, -LEAF + 0.009] }),
        bar(0.03, LEAF, 0.164), bar(0.03, LEAF, 0.04), bar(0.03, LEAF, 0.08), bar(0.03, LEAF, 0.122),
        part.box([0.012, 0.012, 0.5], { at: [0, 0.1, -0.29], rot: [-14, 0, 0], visualOnly: true }),
        part.cylinder(0.045, 0.006, { at: [0.012, 0.1, -0.3], rot: [0, 0, 90], color: SIGNAL_RED, visualOnly: true }),
        // The heel and its catch: two cheeks either side of the bolt.
        part.box([HEEL - 0.027, 0.012, 0.02], { at: [0.012 + (HEEL - 0.027) / 2, CATCH_Y - TT, 0], color: LEAD }),
        part.box([0.03, 0.02, CHEEK], { at: [HEEL, CATCH_Y - TT, BOLT_R + 0.001 + CHEEK / 2], color: LEAD }),
        part.box([0.03, 0.02, CHEEK], { at: [HEEL, CATCH_Y - TT, -(BOLT_R + 0.001 + CHEEK / 2)], color: LEAD }),
        // The crank under it, for the lever's wire.
        part.box([0.075, 0.012, 0.016], { at: [0.012 + 0.0375, 0.06, 0], color: LEAD }),
      ],
    });
    r.hinge(post, gate, { name: 'gate hinge', at: [XG, TT + 0.1, ZG], axis: [0, 1, 0], limits: [-0.02, Math.PI / 2 + 0.05], notches: { at: [Math.PI / 2], hold: GATE_HOLD }, stiffness: 3, damping: 0.5 });

    // The signal-box lever at the table's right end, and its wire round to the crank under the gate's heel.
    const LX = 3.15, LZ = -1.55, LY = 0.24;
    const frame = r.body({
      name: 'lever frame', at: [LX, 0, LZ], fixed: true, color: '#55606a',
      parts: [
        part.box([0.3, 0.06, 0.5], { at: [0, 0.03, 0], color: WOOD_DARK }),
        part.box([0.03, LY + 0.06, 0.16], { at: [-0.06, (LY + 0.06) / 2, 0] }),
        part.box([0.03, LY + 0.06, 0.16], { at: [0.06, (LY + 0.06) / 2, 0] }),
      ],
    });
    const lever = r.body({
      name: 'lever', at: [LX, LY, LZ], mass: 0.25, color: SIGNAL_RED,
      parts: [
        part.cylinder(0.04, 0.08, { rot: [0, 0, 90], color: '#3a3a3c' }),
        part.box([0.03, 0.75, 0.03], { at: [0, 0.4, 0] }),
        part.box([0.04, 0.1, 0.04], { at: [0, 0.8, 0], color: '#cfcfcf' }),
      ],
    });
    // A weight under the pivot balances the lever, so all it pulls goes into the wire.
    r.weld(lever, r.box({ name: 'lever weight', at: [LX, LY - 0.12, LZ], size: [0.06, 0.06, 0.06], mass: 0.67, color: '#3a3a3c' }));
    const leverHinge = r.hinge(frame, lever, {
      name: 'lever pivot', at: [LX, LY, LZ], axis: [1, 0, 0], stops: [0, 1, 2, 3, 4, 5].map((i) => deg(8 * i)),
      maxForce: LEVER_PULL, stiffness: 60, damping: 10, handle: { name: 'lever', at: [0, 0.72, 0.015], normal: [0, 0, 1], along: [0, 1, 0], look: 'grip' },
    });
    const crank: Vec3 = [XG + 0.06, TT + 0.06, ZG];
    // Cut long enough for the lever to take two stops of slack up before it pulls on the gate. It runs behind the case,
    // then forward between the open leaf and the case's side, and in through the slot to the crank.
    const behind = CASE_X[0] - 0.008;
    const wirePath: Vec3[] = [[LX, LY + 0.04, LZ], [LX - 0.25, TT + 0.06, -1.88], [behind, TT + 0.06, -1.88], [behind, TT + 0.06, HEEL_SLOT.z0], crank];
    const wireLength = wirePath.slice(1).reduce((sum, p, i) => sum + trig.hypot(p[0] - wirePath[i][0], p[1] - wirePath[i][1], p[2] - wirePath[i][2]), 0);
    r.cable({
      name: 'gate wire',
      points: [[frame, wirePath[0]], [r.room, wirePath[1]], [r.room, wirePath[2]], [r.room, wirePath[3]], [gate, wirePath[4]]],
      length: wireLength + WIRE_SLACK,
      drum: { joint: leverHinge, radius: 0.04 },
    });

    // The shelf at the left end, its dead length of rail, and the three wagons on it.
    r.body({
      name: 'shelf', at: [0, 0, 0], fixed: true, color: WOOD_DARK,
      parts: [part.box([SHELF_X[1] - SHELF_X[0], SHELF_TOP, 0.5], { at: [(SHELF_X[0] + SHELF_X[1]) / 2, SHELF_TOP / 2, SHELF_Z] })],
    });
    for (const side of [FRONT, BACK]) {
      r.body({
        name: `shelf rail ${side === FRONT ? 'f' : 'b'}`, at: [(SHELF_X[0] + SHELF_X[1]) / 2, SHELF_TOP + RAIL / 2, SHELF_Z + side * HALF_GAUGE], fixed: true, metal: 'iron',
        parts: [part.box([SHELF_X[1] - SHELF_X[0] - 0.06, RAIL, RAIL])],
      });
    }
    const floorY = 2 * WHEEL_R + 0.012;
    const coal: PartDef[] = [part.hull([[-0.085, 0, -0.065], [0.085, 0, -0.065], [-0.085, 0, 0.065], [0.085, 0, 0.065], [-0.05, 0.045, -0.035], [0.05, 0.045, -0.035], [-0.05, 0.045, 0.035], [0.05, 0.045, 0.035]], { at: [0, floorY + 0.006, 0], color: '#2b2b2e' })];
    const stone: PartDef[] = [0, 1, 2].map((i) => part.box([0.05, 0.035, 0.05], { at: [-0.05 + i * 0.05, floorY + 0.024, (i - 1) * 0.02], rot: [0, 20 * i, 0], color: '#9a958c' }));
    const wagon = (name: string, x: number, load: PartDef[]) => r.body({ name, at: [x, SHELF_TOP + RAIL, SHELF_Z], mass: 0.8, carry: true, parts: wagonParts(load) });
    wagon('stone wagon', WAGON_X[0], stone);
    wagon('coal wagon', WAGON_X[1], coal);
    wagon('empty wagon', WAGON_X[2], []);

    // The brass bar by the lever, on the table's right end, lying along it.
    r.box({ name: 'brass bar', at: [2.48, TT + BAR_W / 2, -1.5], size: [BAR, BAR_W, BAR_W], mass: 0.2, carry: true, metal: true });

    r.goal(r.outline(gate, { at: [XG, TT, ZG], rot: [0, 90, 0], angle: 8 }));
  },
});
