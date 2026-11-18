//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Motor signal: an electric semaphore signal on a post at the end of a model railway in a dark shed. Its red arm hangs
// from the shaft of a motor on the post's top, a heavy spectacle casting at its foot, so the motor swings it out like a
// pendulum and stalls where its push meets the arm's weight, and the arm stands still there. The motor's current comes
// from a holder of four places on the bench at the post's foot, through a knife switch. The goal is the arm at rest in
// its outline.
//
// The motor is the core's at its defaults: 2 N·m on a cell's 1.5 V, in proportion to the volts across it. The arm (0.53
// kg, most of it in the casting, with a 0.16 kg rider 12 cm below the pivot) weighs 2.63 N·m held out level, so it
// stands where sin θ is the push over 2.63. On one cell the motor has 1.43 V (2 ohms behind the cell's 0.1) and the arm
// stands 46 degrees out; two cells push 3.6 N·m, more than the arm weighs anywhere, and swing it over the top onto its
// stop at 135 degrees; with none it hangs. The holder's places lie end to end along the bench, each a cell's length
// between two brass clips, each clip shared with the place beside it, so the four are joined one after another; the
// right-hand clip is wired through the switch to the motor's a, the motor's b back to the left-hand clip. A place left
// empty breaks the circuit and the arm hangs. A cell lies on four slate saddles at its ends and goes in either way round,
// kept as set; a brass blank, a dummy cell, lies there the same way and only carries the current. In the two right-hand
// places a broad brass strip runs in from each clip's foot, under the saddles, showing either side of what lies there,
// and a lamp (3 ohms) stands across the place on the two strips, a post on each, between the saddles; it fills the
// place, so nothing lies in beside it. The two left-hand places have no strips and take only a cell or a blank. The
// pieces: cell 1 in the holder's first place, + to the left, and blanks in the other three; cells 2 and 3 in a rack of
// six cradles on the bench, the same way round, room for every cell and blank; the bench lamp in a holder of its own,
// lit near white by a fixed cell behind it; the spare lamp on one of four slate rests in the drawer pulled out under the
// bench's front. A piece goes down only into one of these, never loose. The switch starts shut, so the room opens with
// the motor stalled against the post's stop, the arm held 10 degrees in: the cell drives it the wrong way, and turned
// end for end it swings it out.
//
// The crux: in a series circuit the volts divide in proportion to the resistances, and a stalled motor pushes in
// proportion to the volts across it. A lamp in a place is a resistance that takes its share of the cells: a cell and a
// lamp leave the motor 0.59 V and the arm stands 17 degrees out, the lamp a dull orange; a cell and both lamps, 0.37 V
// and 11 degrees, both lamps dim; two cells and both lamps, 0.73 V and 22 degrees; three cells and a lamp, 1.70 V and
// 59 degrees, the lamp burning white past full. The box is that cells give the push, and one cell is the least there
// is, two the next. The trap: the cell taken out (the arm drops), a second cell (over the top), cells turned round, and
// the rider walked out. The rider is the near-miss gradient, an iron weight on a clicked slide down the arm, five stops
// 7 cm apart: it adds to the arm's weight as it goes out, to 3.07 N·m, and with one cell lowers the arm 46, 44, 42, 40,
// 38 degrees, never near 17; with two the arm stays over the top. Decoy pieces: the blanks, which look like cells and
// change nothing, and a cell set in as it lies, which drives the arm in against the post or cancels another. The false
// insight is cells set against each other: two give nothing, and three with one turned a little less than one, 41
// degrees (the third cell's own resistance). The key piece is in use, the lamp lighting the bench in its own holder; v0
// and v1 need the spare in the drawer too.
//
// Variants: the outline's angle, and so the chain. v0 10 degrees: a cell and both lamps (and a blank). v1 21.7: two
// cells and both lamps. v2 59.3: three cells and a lamp. Every cell an answer uses goes in turned, + to the right. No
// answer is a cell and a lamp, the first chain anyone tries once the cell is turned: it stands the arm at 17, between v0's
// outline and v1's, so a player sees that a lamp lowers the arm and has to work out from it how many cells and lamps
// this outline takes. Of every chain the holder can hold (13, up to turning all their cells), at every stop of the
// rider, each outline is reached by its own chain alone, v0's by a cell and both lamps at any stop (10.8
// to 9.3), v1's by two cells and both lamps with the rider in to two stops out (21.7 with it in; three out rests at 19.19,
// just past the outline's edge at 19.2, so the door stays shut; four out, 18.5), v2's by
// three cells and a lamp with the rider in (one stop out, 55.5). The nearest any other chain comes to an outline is three
// cells, one turned, and a lamp with the rider all the way out, 14.2, 4.2 over v0's (the tolerance is 2.5), and a cell and
// a lamp with the rider in, 17.3, 4.4 under v1's. No chain without a lamp comes within 10 degrees of an outline: the
// nearest are the arm hanging, 10 under v0's, and one cell, 13 under v2's. A player tells the variants apart by looking:
// the outline stands 10, 22 or 59 degrees out. No answer opens another: each is a different set of pieces, its angle 8.5
// degrees or more from the others' outlines, and while any place is empty no current flows, so each solution, which
// takes out every blank it replaces before setting anything in, passes through no chain but its own and one cell's (46
// degrees). A player who builds v1's answer from v0's, the blank swapped for a cell, passes through v0's at 11 degrees,
// which is trying v0's answer first.
//
// Engine notes. The arm is one body, hub, blade and casting its parts, with linear and angular damping 5: a stalled
// motor is a steady push that damps nothing, and angular damping alone leaves a heavy bob swinging round its stall
// angle. So damped it stands still within 1 to 2 s of a change.
// More damping settles it no sooner, and leaves it creeping toward its stall angle below the rest
// threshold, at rest a degree or two short. The rider's slide holds it on the arm wherever the arm swings. The motor
// rides on the hinge's parent, the fixed post, so it stands fixed, its can between the post and the arm; the arm's
// limits are the hinge's, and the rubber stops are drawn. An outline takes a half turn about the hinge's axis as the
// same pose, so the top stop, 135 degrees, reads as -45 and stays clear of every outline. Cells and blanks rest on
// saddles at their ends so that a lamp stands between the saddles on the strips; a cell's tin plate stands 2 cm above
// the strip under it, which in any case is its own clip's. Every piece is seatsOnly: laid loose, a cell or a lamp
// lodged on the casting or the blade's upper edge and weighed on the arm, lowering it smoothly onto v0's or v1's
// outline with no lamp in the circuit. r.battery and r.bulb take no seatsOnly, so it is set on their bodies once they
// are made. Every cell starts + to the left, so takes and puts that never turn a piece never drive the arm out. Lamps
// stand in only two places, and the drawer has rests for four.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

const SIZE: Vec3 = [4.6, 2.8, 4.2];

// The signal post, the motor on its top and the arm that hangs from the motor's shaft, swinging across the room in the
// plane z = ARM_Z, out to the right (+x) the positive way about +z.
const PX = -0.8, PZ = -1.45;
const PIVOT_Y = 2.05;
const ARM_Z = PZ + 0.3;
const PIVOT: Vec3 = [PX, PIVOT_Y, ARM_Z];
const MOTOR_Z = ARM_Z - 0.13;
const POST_STOP = -10, TOP_STOP = 135; // degrees: in against the post, and over the top
const ARM_MASS = 0.53;
const DAMP = 5; // the arm's and the rider's linear and angular damping
const BLADE_W = 0.07;
// The rider: a weight on a clicked slide down the arm, from 12 cm below the pivot, 7 cm a click.
const RIDER_MASS = 0.16;
const RIDER_D0 = 0.12;
const RIDER_STOPS = [0, 0.07, 0.14, 0.21, 0.28];

// The bench at the post's foot, and the holder on it: four places end to end along x, each a cell's length between two
// brass clips, joined one after another.
const TOP = 0.8;
const BX0 = -1.5, BX1 = 1.0, BZ = -0.8, BD = 0.6;
const HX = -0.62, HZ = -0.9; // the holder's middle
const CELL_L = 0.22, CELL_R = 0.045;
const CLIP_T = 0.016;
const PITCH = CELL_L + CLIP_T + 0.002; // place to place, a millimetre between a cell's end and each clip
const PLACE_X = [0, 1, 2, 3].map((k) => HX + (k - 1.5) * PITCH);
const CLIP_X = [0, 1, 2, 3, 4].map((j) => HX + (j - 2) * PITCH);
const BASE_Y = TOP + 0.02; // the holder's slate base
const STRIP_Y = BASE_Y + 0.005; // the brass strips' tops, where a lamp stands
const SADDLE_Y = STRIP_Y + 0.02; // the saddles' tops, where a cell lies
const CELL_Y = SADDLE_Y + Math.sqrt(CELL_R ** 2 - 0.022 ** 2);
const STRIP_IN = 0.035; // each strip runs in from its clip to this far from the place's middle
const LAMP_PLACES = [2, 3]; // the two right-hand places, the only ones with strips, where a lamp can stand
const CLIP_H = CELL_Y + CELL_R + 0.012 - BASE_Y;

// The rack for the cells and blanks, right of the switch: six cradles, back to front, so the holder can be emptied.
const RX = 0.62;
const RACK_Z = [0, 1, 2, 3, 4, 5].map((k) => BZ + (k - 2.5) * 0.092);
const RACK_Y = TOP + 0.02;
const RACK_CELL_Y = RACK_Y + 0.02 + Math.sqrt(CELL_R ** 2 - 0.022 ** 2);

// The knife switch, right of the holder; the bench lamp's holder and its own cell, front right; the drawer, front left.
const SX = 0.0, SZ = HZ;
const LX = 0.05, LZ = -0.64;
const DX = -0.85, DZ = -0.4, DY = 0.6;

const RED = '#c8322b', WHITE = '#ece7dc', IRON = '#3d3f44', SLATE = '#4a4d52', WOOD = '#8a6a4a', WOOD_DARK = '#6a4c32';
const POST = '#5d5a66', BLACK = '#2a2b30', RUBBER = '#26262a', GREEN = '#3f7a4a', RAIL = '#8b8f96';

interface Variant {
  /** The outline's angle out from hanging, degrees. */
  angle: number;
  /** The blanks the answer takes out of the holder (blank n stands in place n), each to a free cradle of the rack. */
  blanksOut: string[];
  /** What goes into the places they leave, in turn: cells, turned end for end, and lamps. */
  piecesIn: string[];
}

/** The place a blank stands in at the start (from 0): blank n in place n. */
const placeOf = ({ blank }: { blank: string }) => Number(blank.split(' ')[1]) - 1;
/** Where a piece put into a place of the holder goes (from 0): the surface point under its middle. */
const placeAt = (place: number): Vec3 => [PLACE_X[place], STRIP_Y, HZ];
/** The same for a cradle of the rack (from 0). */
const rackAt = (cradle: number): Vec3 => [RX, RACK_Y + 0.02, RACK_Z[cradle]];
const AS_LIES: Vec3 = [0, 180, 0], TURNED: Vec3 = [0, 0, 0];

export default defineRoom<Variant>({
  id: 'motor-signal',
  number: 200,
  title: 'Motor signal',
  group: 'Circuits',
  abilities: ['out-of-the-box', 'experimentation', 'quantitative-reasoning'],
  goal: 'Bring the signal arm to rest in its outline.',
  notes: 'The motor on the post turns the arm while a current flows through it, the way round the current goes, and pushes harder the more volts there are across it: the arm swings out until its weight holds the push, and a push stronger than its weight carries it over the top onto its stop. The holder\'s four places are joined one after another, through the knife switch, to the motor, so a place left empty breaks the circuit. Each place takes a cell either way round, or a brass blank, lying between its clips; the two with brass strips at their feet take a lamp standing on the strips instead. A cell drives current out of its + end, the brass cap by the red band. The rider weighs on the arm the more, the further down it is clicked.',
  palette: 'twilight',
  size: SIZE,
  spawn: { at: [0.1, 0.9], look: [-0.55, 1.35, -1.15] },
  variants: [
    // A cell and both lamps, and a blank.
    { angle: 10, blanksOut: ['blank 3', 'blank 4'], piecesIn: ['bench lamp', 'spare lamp'] },
    // Two cells and both lamps.
    { angle: 21.7, blanksOut: ['blank 2', 'blank 3', 'blank 4'], piecesIn: ['cell 2', 'bench lamp', 'spare lamp'] },
    // Three cells and a lamp.
    { angle: 59.3, blanksOut: ['blank 2', 'blank 3', 'blank 4'], piecesIn: ['cell 2', 'cell 3', 'bench lamp'] },
  ],
  // Cell 1 turned end for end; then every blank the answer replaces out to the rack before anything goes in, so the
  // circuit stays open until the last piece is in and the arm passes through no other variant's chain on the way.
  solution: ({ blanksOut, piecesIn }) => [
    { take: 'cell 1' }, { put: 'cell 1', at: placeAt(0), rot: TURNED },
    ...blanksOut.flatMap((blank, index) => [{ take: blank }, { put: blank, at: rackAt(index + 2) }]),
    ...piecesIn.flatMap((piece, index) => [
      { take: piece },
      { put: piece, at: placeAt(placeOf({ blank: blanksOut[index] })), ...(piece.startsWith('cell') ? { rot: TURNED } : {}) },
    ]),
  ],
  build(r, { angle }) {
    // The model railway along the back wall: a table, a length of track running up to a buffer stop, and an engine and
    // a van standing at the signal.
    const tableTop = 0.72, railZ = -1.85, tableDepth = 0.44;
    const sleepers: PartDef[] = Array.from({ length: 27 }, (_, index) => part.box([0.03, 0.008, 0.11], { at: [-2.0 + index * 0.15, tableTop + 0.004, 0], color: WOOD_DARK, visualOnly: true }));
    r.body({
      name: 'railway', at: [0, 0, railZ], fixed: true, color: GREEN,
      parts: [
        part.box([4.4, 0.04, tableDepth], { at: [0, tableTop - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, tableTop - 0.04, 0.05], { at: [sideX * 2.1, (tableTop - 0.04) / 2, sideZ * (tableDepth / 2 - 0.05)], color: WOOD_DARK }))),
        ...sleepers,
        ...[-1, 1].map((side) => part.box([4.1, 0.012, 0.008], { at: [-0.05, tableTop + 0.014, side * 0.033], color: RAIL })),
        // The buffer stop at the end of the line.
        part.box([0.04, 0.1, 0.14], { at: [2.04, tableTop + 0.05, 0], color: WOOD_DARK }),
        part.box([0.06, 0.02, 0.16], { at: [2.0, tableTop + 0.075, 0], color: RED }),
      ],
    });
    const wheels = ({ from, count, radius }: { from: number; count: number; radius: number }): PartDef[] =>
      Array.from({ length: count }, (_, index) => index).flatMap((index) => [-1, 1].map((side) =>
        part.cylinder(radius, 0.01, { at: [from + index * 0.07, tableTop + 0.02 + radius, side * 0.036], rot: [90, 0, 0], color: BLACK, visualOnly: true })));
    r.body({
      name: 'engine', at: [0, 0, railZ], fixed: true, color: GREEN,
      parts: [
        part.box([0.3, 0.03, 0.09], { at: [-1.25, tableTop + 0.05, 0], color: BLACK }),
        part.cylinder(0.04, 0.2, { at: [-1.21, tableTop + 0.105, 0], rot: [0, 0, 90] }),
        part.box([0.09, 0.12, 0.1], { at: [-1.37, tableTop + 0.12, 0] }),
        part.box([0.11, 0.015, 0.12], { at: [-1.37, tableTop + 0.19, 0], color: BLACK }),
        part.cylinder(0.014, 0.05, { at: [-1.14, tableTop + 0.165, 0], color: BLACK }),
        ...wheels({ from: -1.33, count: 3, radius: 0.022 }),
        // The van behind it.
        part.box([0.26, 0.15, 0.1], { at: [-1.62, tableTop + 0.115, 0], color: '#8a3b2c' }),
        part.box([0.28, 0.015, 0.12], { at: [-1.62, tableTop + 0.195, 0], color: WHITE }),
        ...wheels({ from: -1.655, count: 2, radius: 0.02 }),
      ],
    });

    // The bench, with a lip round its top so nothing round rolls off, and runners under its front for the drawer.
    r.body({
      name: 'bench', at: [(BX0 + BX1) / 2, 0, BZ], fixed: true, color: WOOD,
      parts: [
        part.box([BX1 - BX0, 0.04, BD], { at: [0, TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, TOP - 0.04, 0.05], { at: [sideX * ((BX1 - BX0) / 2 - 0.05), (TOP - 0.04) / 2, sideZ * (BD / 2 - 0.05)], color: WOOD_DARK }))),
        ...[-1, 1].map((sideZ) => part.box([BX1 - BX0, 0.025, 0.02], { at: [0, TOP + 0.0125, sideZ * (BD / 2 - 0.01)], color: WOOD_DARK })),
        ...[-1, 1].map((sideX) => part.box([0.02, 0.025, BD - 0.04], { at: [sideX * ((BX1 - BX0) / 2 - 0.01), TOP + 0.0125, 0], color: WOOD_DARK })),
        ...[-1, 1].map((side) => part.box([0.02, 0.06, BD - 0.1], { at: [DX - (BX0 + BX1) / 2 + side * 0.225, TOP - 0.07, 0], color: WOOD_DARK })),
      ],
    });

    // The post, the motor's bracket on its top, and the rubber stops the arm comes to rest on, each on a strut from the
    // post, standing in the arm's plane against the blade's edge at the hinge's limit.
    const stopAt = ({ degrees, side }: { degrees: number; side: 1 | -1 }): Vec3 => {
      const radians = deg(degrees), out = 0.16, beside = BLADE_W / 2 + 0.012;
      return [out * trig.sin(radians) + side * beside * trig.cos(radians), -out * trig.cos(radians) + side * beside * trig.sin(radians), 0];
    };
    const strut = (stop: Vec3): PartDef[] => {
      const from: Vec3 = [0, PIVOT_Y + stop[1], 0.05], to: Vec3 = [stop[0], PIVOT_Y + stop[1], ARM_Z - PZ - 0.02];
      const span = trig.hypot(to[0] - from[0], to[2] - from[2]);
      return [
        part.box([0.016, 0.016, span], { at: [(from[0] + to[0]) / 2, from[1], (from[2] + to[2]) / 2], rot: [0, (trig.atan2(to[0] - from[0], to[2] - from[2]) * 180) / Math.PI, 0], visualOnly: true }),
        part.cylinder(0.012, 0.03, { at: [stop[0], PIVOT_Y + stop[1], ARM_Z - PZ - 0.005], rot: [90, 0, 0], color: RUBBER, visualOnly: true }),
      ];
    };
    const post = r.body({
      name: 'post', at: [PX, 0, PZ], fixed: true, color: POST,
      parts: [
        part.box([0.1, PIVOT_Y + 0.22, 0.1], { at: [0, (PIVOT_Y + 0.22) / 2, 0] }),
        part.box([0.36, 0.03, 0.36], { at: [0, 0.015, 0] }),
        part.cylinder(0.035, 0.06, { at: [0, PIVOT_Y + 0.25, 0], color: IRON }),
        part.box([0.12, 0.02, 0.2], { at: [0, PIVOT_Y - 0.07, 0.13] }),
        ...strut(stopAt({ degrees: POST_STOP, side: -1 })),
        ...strut(stopAt({ degrees: TOP_STOP, side: 1 })),
      ],
    });
    const arm = r.body({
      name: 'signal arm', at: PIVOT, mass: ARM_MASS, linearDamping: DAMP, angularDamping: DAMP, color: RED,
      parts: [
        part.cylinder(0.035, 0.04, { rot: [90, 0, 0], color: IRON }),
        part.box([BLADE_W, 0.46, 0.01], { at: [0, -0.27, 0] }),
        part.box([BLADE_W + 0.002, 0.05, 0.012], { at: [0, -0.42, 0], color: WHITE, visualOnly: true }),
        part.box([0.22, 0.13, 0.05], { at: [0, -0.565, 0], color: IRON }),
        part.cylinder(0.038, 0.052, { at: [-0.055, -0.565, 0], rot: [90, 0, 0], color: '#d8434a', visualOnly: true }),
        part.cylinder(0.038, 0.052, { at: [0.055, -0.565, 0], rot: [90, 0, 0], color: '#3fae6a', visualOnly: true }),
      ],
    });
    const hinge = r.hinge(post, arm, { at: PIVOT, axis: [0, 0, 1], limits: [deg(POST_STOP), deg(TOP_STOP)], friction: 0.05 });
    const motor = r.motor({ name: 'motor', joint: hinge, at: [PX, PIVOT_Y, MOTOR_Z] });

    // The rider: an iron weight on the arm, clicked down it.
    const riderAt: Vec3 = [PX, PIVOT_Y - RIDER_D0, ARM_Z];
    const rider = r.body({
      name: 'rider', at: riderAt, mass: RIDER_MASS, linearDamping: DAMP, angularDamping: DAMP, color: IRON,
      parts: [part.box([0.1, 0.05, 0.04])],
    });
    r.slide(arm, rider, {
      at: riderAt, axis: [0, -1, 0], stops: RIDER_STOPS, maxForce: 40,
      handle: { name: 'rider', at: [0, 0, 0.02], normal: [0, 0, 1], look: 'slide' },
    });

    // Two brass terminals on the post's face, where the motor's wires come down to the bench.
    const terminalAt = (side: number): Vec3 => [PX + side * 0.03, TOP + 0.2, PZ + 0.06];
    const terminal = (side: number) => r.box({ at: terminalAt(side), size: [0.02, 0.03, 0.02], fixed: true, metal: true });
    const [terminalA, terminalB] = [terminal(1), terminal(-1)];

    // The holder: a slate base, the saddles a cell lies on, and the clips, each with the strips at its foot.
    const saddles: PartDef[] = PLACE_X.flatMap((x) => [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) =>
      part.box([0.012, SADDLE_Y - BASE_Y, 0.02], { at: [x - HX + sideX * 0.094, (SADDLE_Y - BASE_Y) / 2, sideZ * 0.032] }))));
    r.body({
      name: 'holder', at: [HX, BASE_Y, HZ], fixed: true, color: SLATE,
      parts: [part.box([4 * PITCH + 0.06, 0.02, 0.12], { at: [0, -0.01, 0] }), ...saddles],
    });
    const clips: BodyRef[] = CLIP_X.map((x, clip) => {
      const inner = CLIP_T / 2, outer = PITCH / 2 - STRIP_IN;
      // A strip into the place on each side that takes a lamp: place k lies between clips k and k + 1.
      const sides = [-1, 1].filter((side) => LAMP_PLACES.includes(side < 0 ? clip - 1 : clip));
      return r.body({
        name: `clip ${clip}`, at: [x, BASE_Y, HZ], fixed: true, metal: true,
        parts: [
          part.box([CLIP_T, CLIP_H, 0.06], { at: [0, CLIP_H / 2, 0] }),
          ...sides.map((side) => part.box([outer - inner, STRIP_Y - BASE_Y, 0.1], { at: [(side * (inner + outer)) / 2, (STRIP_Y - BASE_Y) / 2, 0] })),
        ],
      });
    });

    // The cells: the first in the holder's first place, the others in the rack, all lying + to the left.
    const cell = ({ name, at }: { name: string; at: Vec3 }) => r.battery({ name, at, rot: AS_LIES, carry: true, length: CELL_L, radius: CELL_R });
    const cells = [
      cell({ name: 'cell 1', at: [PLACE_X[0], CELL_Y, HZ] }),
      cell({ name: 'cell 2', at: [RX, RACK_CELL_Y, RACK_Z[0]] }),
      cell({ name: 'cell 3', at: [RX, RACK_CELL_Y, RACK_Z[1]] }),
    ];
    // The blanks: brass dummy cells in the other three places.
    const blanks = [1, 2, 3].map((place) => r.body({
      name: `blank ${place + 1}`, at: [PLACE_X[place], CELL_Y, HZ], mass: 0.3, carry: true, seatsOnly: 'strict', metal: true,
      parts: [
        part.cylinder(CELL_R, CELL_L - 0.02, { rot: [0, 0, 90] }),
        ...[-1, 1].map((side) => part.cylinder(CELL_R * 0.6, 0.01, { at: [side * (CELL_L / 2 - 0.005), 0, 0], rot: [0, 0, 90] })),
      ],
    }));
    const cylinders = [...cells, ...blanks];
    // A place or a cradle takes a cell or a blank either way round, rolled any way about its length, and keeps its turn.
    const orient = { tolerance: 10, symmetry: [[15, 0, 0], [0, 180, 0]] as Vec3[] };
    PLACE_X.forEach((x, place) => r.seat({
      name: `place ${place + 1}`, at: [x, CELL_Y, HZ], radius: 0.05, accepts: cylinders, orient, holding: [cells[0], ...blanks][place],
    }));

    // The rack: cradles of slate rails between two end boards, the cells in the back two.
    const rackDepth = RACK_Z[RACK_Z.length - 1] - RACK_Z[0] + 2 * CELL_R + 0.004;
    const rails: PartDef[] = RACK_Z.flatMap((z) => [-1, 1].map((side) => part.box([CELL_L - 0.02, 0.02, 0.02], { at: [0, 0.01, z - BZ + side * 0.032] })));
    r.body({
      name: 'rack', at: [RX, RACK_Y, BZ], fixed: true, color: SLATE,
      parts: [
        part.box([CELL_L + 0.08, 0.02, rackDepth], { at: [0, -0.01, 0], color: WOOD_DARK }),
        ...rails,
        ...[-1, 1].map((side) => part.box([0.015, 0.05, rackDepth], { at: [side * (CELL_L / 2 + 0.03), 0.025, 0], color: WOOD_DARK })),
      ],
    });
    RACK_Z.forEach((z, cradle) => r.seat({
      name: `rack ${cradle + 1}`, at: [RX, RACK_CELL_Y, z], radius: 0.05, accepts: cylinders, orient, holding: [cells[1], cells[2]][cradle],
    }));

    // The lamps: the bench lamp in its own holder on its own cell, the spare on a rest in the drawer. A lamp stands
    // across a place on its strips either way round.
    const lampOrient = { tolerance: 10, symmetry: [[0, 180, 0]] as Vec3[] };
    // The drawer has rests for four lamps, two rows of two, the spare on the front right-hand one.
    const restsAt: Vec3[] = [-1, 1].flatMap((row) => [-1, 1].map((side): Vec3 => [DX + side * 0.09, DY + 0.03, DZ + 0.0225 + row * 0.0575]));
    const spareAt = restsAt[3];
    const benchLamp = r.bulb({ name: 'bench lamp', at: [LX, TOP + 0.025, LZ], carry: true });
    const spareLamp = r.bulb({ name: 'spare lamp', at: spareAt, carry: true });
    const lamps = [benchLamp, spareLamp];
    // Every piece goes down only into a seat: a place, a cradle, the lamp's holder or a rest in the drawer, never loose,
    // so nothing can be laid on the arm or against it to weigh on it. A lamp may go down on the floor, as other seat-only
    // pieces may; the cells and blanks are strict (`seatsOnly: 'strict'`), not even set down there: round, one laid loose
    // on the floor rolls to and fro and does not come to rest (tests/floor-rest.test.ts). (r.battery and r.bulb take no
    // seatsOnly, so it is set on their bodies here.)
    for (const piece of cells) r.bodies.find((body) => body.id === piece.id)!.seatsOnly = 'strict';
    for (const piece of lamps) r.bodies.find((body) => body.id === piece.id)!.seatsOnly = true;
    LAMP_PLACES.forEach((place) => r.seat({ name: `lamp place ${place + 1}`, at: [PLACE_X[place], STRIP_Y, HZ], radius: 0.05, accepts: lamps, orient: lampOrient }));
    // Its holder: two brass strips on a slate block, wired to a cell of its own.
    r.box({ at: [LX, TOP + 0.01, LZ], size: [0.2, 0.02, 0.1], fixed: true, color: SLATE });
    const lampStrip = (side: number) => r.box({ at: [LX + side * 0.058, TOP + 0.0225, LZ], size: [0.04, 0.005, 0.03], fixed: true, metal: true });
    const [leftStrip, rightStrip] = [lampStrip(-1), lampStrip(1)];
    r.seat({ name: 'bench lamp holder', at: [LX, TOP + 0.025, LZ], radius: 0.05, accepts: lamps, orient: lampOrient, holding: benchLamp });
    // Its cell lies fixed on the bench behind it, + to the right.
    const benchCell = r.battery({ name: 'bench cell', at: [LX, TOP + 0.045, LZ - 0.12] });
    r.wire({ from: benchCell.plus, to: [rightStrip, [LX + 0.07, TOP + 0.025, LZ]], color: RED });
    r.wire({ from: benchCell.minus, to: [leftStrip, [LX - 0.07, TOP + 0.025, LZ]], color: BLACK });
    // The drawer, pulled out from under the bench's front, the spare lamp standing on one of its four slate rests.
    r.body({
      name: 'drawer', at: [DX, DY, DZ], fixed: true, color: WOOD,
      parts: [
        part.box([0.42, 0.02, 0.36], { at: [0, 0.01, 0] }),
        ...[-1, 1].map((side) => part.box([0.02, 0.08, 0.36], { at: [side * 0.2, 0.04, 0] })),
        ...[-1, 1].map((side) => part.box([0.42, 0.08, 0.02], { at: [0, 0.04, side * 0.17] })),
        part.box([0.08, 0.025, 0.025], { at: [0, 0.05, 0.195], color: WOOD_DARK }),
        ...restsAt.map((at) => part.box([0.17, 0.01, 0.105], { at: [at[0] - DX, at[1] - DY - 0.005, at[2] - DZ], color: SLATE })),
      ],
    });
    restsAt.forEach((at, rest) => r.seat({ name: `lamp rest ${rest + 1}`, at, radius: 0.05, accepts: lamps, orient: lampOrient, holding: at === spareAt ? spareLamp : undefined }));

    // The knife switch: a brass blade hinged on a brass post, standing shut on a copper jaw, lifted to open.
    r.box({ at: [SX + 0.125, TOP + 0.01, SZ], size: [0.36, 0.02, 0.1], fixed: true, color: SLATE });
    const switchPost = r.box({ at: [SX, TOP + 0.02 + 0.035, SZ], size: [0.04, 0.07, 0.04], fixed: true, metal: true });
    const jaw = r.box({ at: [SX + 0.25, TOP + 0.02 + 0.03, SZ], size: [0.04, 0.06, 0.04], fixed: true, metal: 'copper' });
    const bladePivot: Vec3 = [SX, TOP + 0.02 + 0.065, SZ];
    const blade = r.body({
      name: 'blade', at: bladePivot, mass: 0.2, color: BLACK,
      parts: [part.box([0.27, 0.01, 0.024], { at: [0.125, 0, 0], metal: true }), part.box([0.05, 0.03, 0.03], { at: [0.27, 0.01, 0] })],
    });
    r.hinge(switchPost, blade, { at: bladePivot, axis: [0, 0, 1], stops: [0, deg(60)], handle: { name: 'switch', at: [0.27, 0.025, 0] } });

    // The wiring: the holder's right end to the switch, and on to the motor's a; its b back to the holder's left end. The
    // two wires from the post's terminals up to the motor run nearly taut down the post's face.
    const clipTop = (clip: number): Vec3 => [CLIP_X[clip], BASE_Y + CLIP_H - 0.004, HZ];
    const onTerminal = (side: number): Vec3 => { const at = terminalAt(side); return [at[0], at[1] + 0.015, at[2]]; };
    const taut = ({ from, to }: { from: Vec3; to: Vec3 }) => trig.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]) * 1.02;
    r.wire({ from: [clips[4], clipTop(4)], to: [switchPost, [SX, TOP + 0.09, SZ]], color: RED });
    r.wire({ from: [jaw, [SX + 0.25, TOP + 0.08, SZ]], to: [terminalA, onTerminal(1)], color: RED });
    r.wire({ from: [terminalA, onTerminal(1)], to: motor.a, color: RED, length: taut({ from: onTerminal(1), to: motor.a[1] }) });
    r.wire({ from: motor.b, to: [terminalB, onTerminal(-1)], color: BLACK, length: taut({ from: onTerminal(-1), to: motor.b[1] }) });
    r.wire({ from: [terminalB, onTerminal(-1)], to: [clips[0], clipTop(0)], color: BLACK });

    r.goal(r.outline(arm, { at: PIVOT, rot: [0, 0, angle], angle: 2.5 }));
  },
});
