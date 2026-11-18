//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Goods lift and call push: a goods lift in a shop's back room, its cage wound up an open shaft by an electric motor
// that runs only while a relay holds its armature in, and the relay's coil fed through a call push that only a jab of
// the pole can press.
//
// The shaft stands against the back wall on the left: a 3 kg wooden cage, 46 cm wide and 44 tall, on a slide between
// two guide posts, hung by a cable from a 5 cm drum at the head of the shaft, with a motor on the drum's shaft outside
// the right post. It rests on two blocks at the foot; the landing, a loft floor with a rail, stands left of the shaft
// 1.4 m higher, and at the head two coil springs under brackets meet the cage's top there. Right of the shaft, on the
// wall: the call push, a brass plate in a dark box behind a glass guard with a hole 11 cm across, sprung 12 mm in front
// of a copper contact; a shelf with a cell on it and the relay under a glass cover (the core's test relay: a coil, pole
// up, an iron armature on a pivot over it held up by a counterweight, a brass contact at its tip over a fixed brass
// post); under the shelf a terminal board of six brass pads in a row, a gap between each two that a brass link drops
// into, the link on a rest at the row's right end; and the pole on two hooks under the board. The wires: blue from the
// cell's + to the armature and to the push's plate; yellow from the push's contact to the coil's left post, the coil's
// feed; red from the relay's contact to the motor; black from the motor and from the coil's right post, its return,
// back to the cell's -. And three wires from the relay down to three of the pads: red from the contact, yellow from the
// coil's feed and black from its return. The other three pads are bare.
//
// A jab of the pole through the hole presses the push for about a third of a second. The coil, fed through it, pulls
// the armature down onto its contact (it stays in 0.42 s), the motor runs, and the cage jumps 18 cm; the push springs
// back, the relay drops out, the motor stops and the cage runs back down onto its blocks (the drum's friction lets it
// down at a quarter of a metre a second at most). With the link across the red and yellow pads, the contact feeds the
// coil as well as the motor: once a jab has pulled the armature in, its own contact keeps its coil fed after the push
// lets go, and the motor winds the cage all the way up in 2.7 s, until its top meets the springs and the motor stalls
// with them squeezed 6.3 mm, the cage's floor level with the landing's, where its outline is.
//
// The crux: a relay can hold itself in, its own contact wired back to its coil keeping the coil fed after the switch
// that pulled it in has opened, as a motor starter's contactor holds itself in. The box: the push has to be held in for
// the whole trip, and nothing can hold it. The trap: jabbing again and again (each jab lifts the cage the same 18 cm,
// and it is back on its blocks, the room at rest, before the next: ten in a row end at the foot within a tenth of a
// millimetre), and looking for a way to keep the push in (it is behind glass, the pole goes down only on its hooks and
// the link only into a gap or onto its rest). Then the link laid by guess: across the yellow and black pads it joins
// the coil's two ends, and a jab shorts the cell through the push, so the coil gets nothing and nothing moves; across
// the red and black it joins the contact to the return, and a jab pulls the armature in, which shorts the cell, so it
// drops at once and chatters while the push is in, and the motor never turns; by a bare pad it does nothing, and the
// cage jumps its 18 cm.
//
// Variants: which pads the three wires come down on, and so which gap takes the link. Pads from the left; C the red
// wire from the contact, F the yellow from the coil's feed, R the black from its return, - bare:
//   v0  C F R - - -   the first gap. The second joins F and R: a jab shorts the cell.
//   v1  - R C F - -   the third gap. The second joins R and C: the relay chatters.
//   v2  - - - R F C   the fifth gap. The fourth joins R and F: a jab shorts the cell.
// Each solution: take the link, put it in that gap, take the pole, jab the push (four actions). A player tells them
// apart by tracing the red and yellow wires from the relay to the pads, or by trying each gap with a jab: only one
// sends the cage up. No answer opens another: in each variant the other two answers' gaps join bare pads, or a bare pad
// and the black one, and a jab there lifts the cage its 18 cm and lets it back; and the answers are two gaps apart, so
// a near miss of one is a gap that shorts the cell, chatters or does nothing, never another's answer. The board, its
// pads and the wires' colours, the link, the pole, the push, the relay, the lift, the goal and the notes are the same
// in all three.
//
// Why it is built so. The cage stops at the landing on two buffer springs: stalled against a hard stop, a block or the
// slide's limit, the cage chattered 0.4 mm and the drum up to 2.5 radians a second for good, so the room never came to
// rest (cage damping up to 8, a 30 kg drum, slide friction and pgsIterations 8 made no difference); on the springs the
// stalled motor's pull less the cage's weight, 7.6 N, squeezes them to a still balance, the cage at rest a quarter of a
// second after it arrives, 1.5 cm past the landing at most on the way. The motor turns at 12 radians a second
// (0.55 m/s), and a jab lifts the cage 18 cm: the push holds for a third of a second, since the pole's stroke stalls
// against it at once, and the fast motor makes the jump plain. The push is a brass plate on a short slide, sprung by a
// notch. The shaft is 1.4 m, so the whole lift stands in view from where the player comes in. The pole and the link go
// down only into their places, so nothing is ever set down loose on the push or anywhere else. (The link's place is a
// plain rest seat, so a nudge can push it off the board onto the floor; loose, it can only ever meet neighbouring pads,
// as a gap does, and it can always be taken again.)
//
// Engine notes. A tool's stroke ends only once it has gained less than 3 mm in a quarter of a second, so a pole aimed
// aslant at the push crept across the plate's face, or down the guard's rim, and held the push in for as long as it
// crept: up to 1.35 s on a grid of stands, and in principle the stroke's whole 3 s leg. The plate and the guard have a
// friction of 4 (GRIP), so a slanted pole sticks and stalls instead. The pole pushes 12 N, under the cage's 29 N, so
// it cannot lift the cage, nor
// turn the drum (0.84 N.m at the flange, against 1.47). The motor is the core's, 2 N.m on a cell: the coil and the
// motor share the cell, which leaves both 1.38 V, the motor 1.85 N.m. The buffers are coils that cannot be carried,
// seated upside down in spring seats on the shaft with the cage `under` them, their feet 6.3 mm nearer the landing than
// their length, which is how far the stalled motor squeezes them.
//
// In each variant, left alone it stays shut, and its solution opens it, the cage coming to rest at the landing within a
// tenth of a millimetre and staying there. A jab with the link in each gap of each variant, or on its rest: only the
// answer's gap sends the cage up; the gaps that join the coil's ends or the contact to the return leave it where it
// is, and every other one lets it jump 18 cm and back.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const DEG = Math.PI / 180;
const SIZE: Vec3 = [3.8, 2.6, 3.6];
const WALL = -SIZE[2] / 2; // the back wall's face

// The shaft: a cage on a slide between two guide posts, hung from a drum at the head that a motor turns.
const SHAFT_X = -0.9;
const CAGE: Vec3 = [0.46, 0.44, 0.4]; // width, height, depth
const SHAFT_Z = WALL + 0.08 + CAGE[2] / 2; // the cage's middle in depth, and the cable's line
const CAGE_MASS = 3;
const FOOT = 0.1; // the cage's floor's underside at the foot, on its blocks
const TRAVEL = 1.4; // from the foot to the landing
const LANDING_Y = FOOT + TRAVEL; // the landing's floor
const POST_X = CAGE[0] / 2 + 0.012 + 0.015; // the guide posts, from the shaft's middle
const POST_TOP = 2.35;
// Two buffer springs under brackets at the head of the shaft: the cage's top meets them at the landing, and the motor
// stalls with them squeezed a few millimetres.
const BUFFER_X = 0.16, BUFFER_LENGTH = 0.1, BUFFER_K = 600;
const BUFFER_SQUEEZE = 0.0063; // how far the stalled motor squeezes them (measured)
const BUFFER_FOOT = LANDING_Y + CAGE[1] + BUFFER_LENGTH - BUFFER_SQUEEZE;
const DRUM_Y = 2.16, DRUM_R = 0.05, DRUM_LENGTH = 0.14;
const DRUM_Z = SHAFT_Z - DRUM_R; // the drum's axis, behind the cable's line, so the cable leaves its front
const MOTOR_X = SHAFT_X + POST_X + 0.11;

// The relay and the cell on a shelf right of the shaft, the relay under a glass cover.
const RELAY_X = 0.6;
const SHELF_Y = 1.32; // the shelf's top
const RELAY_Z = WALL + 0.12; // the coil's middle in depth
const CELL_X = RELAY_X - 0.42;

// The call push: a brass plate on a short slide in a box on the wall, behind a glass guard with a hole in it.
const PUSH_X = SHAFT_X + POST_X + 0.33, PUSH_Y = 1.05;
const PUSH_PLATE: Vec3 = [0.06, 0.06, 0.008];
const PUSH_Z = WALL + 0.05; // the plate's middle at rest
const PUSH_GAP = 0.012; // from the plate's back to the contact behind it
const PUSH_HOLD = 3; // the push's return spring (N)
// The push's face and the guard's rim grip the pole's tip, so a pole aimed aslant stalls on them instead of creeping
// across the face and holding the push in.
const GRIP = 4;
const GUARD_Z = WALL + 0.12;
const HOLE = 0.11;
const PUSH_FACE: Vec3 = [PUSH_X, PUSH_Y, PUSH_Z + PUSH_PLATE[2] / 2];

// The terminal board under the relay: six brass pads in a row, a seat between each neighbouring pair.
const PADS = 6, PITCH = 0.12;
const PAD_X = Array.from({ length: PADS }, (_, index) => RELAY_X + (index - (PADS - 1) / 2) * PITCH);
const BOARD_Y = 0.98; // the strip's top
const PAD_Z = WALL + 0.16;
const PAD_R = 0.016, PAD_H = 0.03;
const BAR: [number, number] = [0.016, 0.006];
const LINK: Vec3 = [PITCH - 2 * PAD_R - 0.003, 0.016, 0.03];
const LINK_Y = BOARD_Y + LINK[1] / 2 + 0.0005;
const REST_X = PAD_X[PADS - 1] + 0.16;
const seatAt = (index: number): Vec3 => [(PAD_X[index] + PAD_X[index + 1]) / 2, LINK_Y, PAD_Z];

// The pole on two hooks under the board.
const POLE_LENGTH = 1.2, POLE_BACK = 0.3, POLE_FORCE = 12;
const POLE_AT: Vec3 = [0.15, 0.62, WALL + 0.06];

const WOOD = '#9c7a52', BOARD = '#d9cdb0', STRIP = '#c4b18e', GLASS = '#dfe9ec', CAGE_WOOD = '#b08a5a', IRON = '#5b5f66';
const WIRE = { feed: '#2f6fbd', contact: '#c8322b', coil: '#e2b23a', back: '#2a2b30' };

/** What each pad is wired to: the relay's contact, its coil's feed, its coil's return, or nothing. */
type Pad = 'contact' | 'feed' | 'return' | null;
interface Variant { pads: Pad[]; seat: number }

const VARIANTS: Variant[] = [
  { pads: ['contact', 'feed', 'return', null, null, null], seat: 0 },
  { pads: [null, 'return', 'contact', 'feed', null, null], seat: 2 },
  { pads: [null, null, null, 'return', 'feed', 'contact'], seat: 4 },
];

export default defineRoom<Variant>({
  id: 'call-push-lift',
  number: 219,
  title: 'Goods lift and call push',
  group: 'Circuits',
  abilities: [],
  goal: "Bring the lift's cage up to the landing.",
  notes: "The call push closes only while something presses it in, and springs back when let go. While a current flows through the relay's coil, the coil pulls the iron armature down until the brass contact at its tip rests on the post under it; the counterweight lifts it again when the current stops. The motor runs while it has a current, and stalls once the cage's top meets the springs at the head of the shaft. The wires are insulated and join only their two ends; the brass and copper parts conduct where they touch. A brass link set in the gap between two neighbouring pads joins them. A cell whose two ends are joined is shorted, and nothing on it works. The pole goes back only on its hooks, and the link only into a gap or onto its rest.",
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [0.1, 0.8], look: [-0.05, 1.2, WALL] },
  variants: VARIANTS,
  solution: (variant = VARIANTS[0]): SolutionStep[] => [
    { take: 'link' },
    { put: 'link', at: seatAt(variant.seat) },
    { take: 'pole' },
    { jab: 'pole', stand: [PUSH_X + 0.15, WALL + 1.3], at: PUSH_FACE },
  ],
  build(r, variant) {
    const glass = { clear: true, color: GLASS };
    /** A wire hanging `sag` below the straight line between its ends: a parabola that deep over a span s is s + 8 sag² / 3s long. */
    const wire = ({ from, to, color, sag }: { from: [BodyRef, Vec3]; to: [BodyRef, Vec3]; color: string; sag: number }) => {
      const span = trig.hypot(...([0, 1, 2] as const).map((k) => to[1][k] - from[1][k]));
      r.wire({ from, to, color, length: span + (8 * sag * sag) / (3 * span) });
    };

    // --- the shaft ---
    const shaft = r.body({
      name: 'shaft', at: [SHAFT_X, 0, SHAFT_Z], fixed: true, color: WOOD,
      parts: [
        ...[-1, 1].map((side) => part.box([0.03, POST_TOP, 0.06], { at: [side * POST_X, POST_TOP / 2, 0] })),
        part.box([2 * POST_X + 0.03, 0.06, 0.08], { at: [0, POST_TOP + 0.03, -0.01] }),
        // Bearings for the drum, hanging from the head beam.
        ...[-1, 1].map((side) => part.box([0.02, POST_TOP - DRUM_Y + 0.03, 0.04], { at: [side * (DRUM_LENGTH / 2 + 0.02), (POST_TOP + DRUM_Y) / 2 - 0.015, -DRUM_R] })),
        // Blocks at the foot, under the cage's floor.
        ...[-1, 1].map((side) => part.box([0.08, FOOT, CAGE[2] - 0.1], { at: [side * 0.13, FOOT / 2, 0] })),
        // Brackets from the posts for the head buffers, clear of the cable.
        ...[-1, 1].map((side) => part.box([POST_X - 0.1, 0.03, 0.05], { at: [side * (POST_X + 0.1) / 2, BUFFER_FOOT + 0.015, 0] })),
      ],
    });
    // The landing: a loft floor left of the shaft, level with the cage's floor there.
    const loftEnd = SHAFT_X - POST_X - 0.02;
    r.body({
      name: 'landing', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        part.box([loftEnd + SIZE[0] / 2, 0.05, 0.9], { at: [(loftEnd - SIZE[0] / 2) / 2, LANDING_Y - 0.025, WALL + 0.45] }),
        part.box([loftEnd + SIZE[0] / 2, 0.04, 0.04], { at: [(loftEnd - SIZE[0] / 2) / 2, LANDING_Y + 0.45, WALL + 0.88] }),
        ...[-SIZE[0] / 2 + 0.05, loftEnd - 0.03].map((x) => part.box([0.04, 0.45, 0.04], { at: [x, LANDING_Y + 0.225, WALL + 0.88] })),
      ],
    });

    const cage = r.body({
      name: 'cage', at: [SHAFT_X, FOOT, SHAFT_Z], mass: CAGE_MASS, color: CAGE_WOOD, linearDamping: 1.5,
      parts: [
        part.box([CAGE[0], 0.03, CAGE[2]], { at: [0, 0.015, 0] }),
        part.box([CAGE[0], CAGE[1] - 0.03, 0.02], { at: [0, CAGE[1] / 2 + 0.015, -CAGE[2] / 2 + 0.01] }),
        ...[-1, 1].map((side) => part.box([0.02, CAGE[1] - 0.03, CAGE[2]], { at: [side * (CAGE[0] / 2 - 0.01), CAGE[1] / 2 + 0.015, 0] })),
        part.box([CAGE[0], 0.03, 0.04], { at: [0, CAGE[1] - 0.015, 0] }),
        part.box([CAGE[0], 0.03, 0.03], { at: [0, CAGE[1] - 0.015, CAGE[2] / 2 - 0.015] }),
        part.cylinder(0.012, 0.03, { at: [0, CAGE[1] + 0.01, 0], color: IRON }),
      ],
    });
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'left' : 'right';
      const at: Vec3 = [SHAFT_X + side * BUFFER_X, BUFFER_FOOT, SHAFT_Z];
      const buffer = r.coil({ name: `${name} buffer`, at, rot: [180, 0, 0], radius: 0.025, length: BUFFER_LENGTH, stiffness: BUFFER_K, mass: 0.2, carry: false });
      r.seat({ name: `${name} buffer seat`, body: shaft, at, rot: [180, 0, 0], attach: 'spring', under: cage, holding: buffer });
    }
    r.slide(r.room, cage, { name: 'cage guide', at: [SHAFT_X, FOOT, SHAFT_Z], axis: [0, 1, 0], limits: [-0.01, TRAVEL + 0.05], friction: 0 });

    const drum = r.body({
      name: 'drum', at: [SHAFT_X, DRUM_Y, DRUM_Z], mass: 1, color: '#7d5a3a',
      parts: [
        part.cylinder(DRUM_R, DRUM_LENGTH, { rot: [0, 0, 90] }),
        ...[-1, 1].map((side) => part.cylinder(DRUM_R + 0.02, 0.01, { at: [side * (DRUM_LENGTH / 2 - 0.005), 0, 0], rot: [0, 0, 90] })),
        part.box([0.012, 0.03, 0.02], { at: [DRUM_LENGTH / 2 + 0.002, DRUM_R + 0.005, 0], color: '#f0c04a', visualOnly: true }),
      ],
    });
    const drumHinge = r.hinge(r.room, drum, { name: 'drum shaft', at: [SHAFT_X, DRUM_Y, DRUM_Z], axis: [-1, 0, 0], friction: 0.3 });
    r.cable({ points: [[r.room, [SHAFT_X, DRUM_Y, SHAFT_Z]], [cage, [SHAFT_X, FOOT + CAGE[1] + 0.02, SHAFT_Z]]], drum: { joint: drumHinge, radius: DRUM_R } });
    const motor = r.motor({ name: 'motor', joint: drumHinge, at: [MOTOR_X, DRUM_Y, DRUM_Z], speed: 12 });
    r.body({
      name: 'motor bracket', at: [MOTOR_X, DRUM_Y - 0.075, (WALL + DRUM_Z + 0.06) / 2], fixed: true, color: WOOD,
      parts: [part.box([0.12, 0.03, DRUM_Z + 0.06 - WALL])],
    });

    // --- the shelf, the cell and the relay ---
    const shelfX0 = CELL_X - 0.2, shelfX1 = RELAY_X + 0.25;
    r.body({
      name: 'shelf', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        part.box([shelfX1 - shelfX0, 0.03, 0.24], { at: [(shelfX0 + shelfX1) / 2, SHELF_Y - 0.015, WALL + 0.12] }),
        ...[shelfX0 + 0.08, shelfX1 - 0.08].map((x) => part.box([0.03, 0.14, 0.18], { at: [x, SHELF_Y - 0.1, WALL + 0.09] })),
      ],
    });
    const cell = r.battery({ name: 'cell', at: [CELL_X, SHELF_Y + 0.045, RELAY_Z] });
    r.body({ name: 'cell saddles', at: [CELL_X, SHELF_Y, RELAY_Z], fixed: true, color: WOOD, parts: [-0.06, 0.06].map((x) => part.box([0.03, 0.02, 0.1], { at: [x, 0.01, 0] })) });

    // The relay, as the core's test of one: an iron armature on a pivot over the coil's pole, held up 8 mm clear of it
    // by its counterweight, with a brass contact at its far end over a fixed one.
    const coil = r.electromagnet({ name: 'coil', at: [RELAY_X, SHELF_Y, RELAY_Z] });
    const face = coil.pole[1];
    const pivot: Vec3 = [RELAY_X - 0.08, face + 0.013, coil.pole[2]];
    const post = r.box({ name: 'armature post', at: [pivot[0], (SHELF_Y + pivot[1]) / 2, coil.pole[2] - 0.04], size: [0.02, pivot[1] - SHELF_Y, 0.02], fixed: true, color: IRON });
    const armature = r.body({
      name: 'armature', at: pivot, mass: 0.2,
      parts: [
        part.box([0.2, 0.01, 0.04], { at: [0.1, 0, 0], metal: 'iron' }),
        part.box([0.02, 0.02, 0.03], { at: [0.19, -0.015, 0], metal: true }),
        part.box([0.06, 0.06, 0.05], { at: [-0.07, 0, 0], color: '#3a3530' }),
        part.box([0.05, 0.01, 0.02], { at: [-0.025, 0, 0] }),
      ],
    });
    r.hinge(post, armature, { name: 'relay', at: pivot, axis: [0, 0, 1], limits: [-12 * DEG, 0], friction: 0.05 });
    const contactTop = face - 0.024;
    const contact = r.box({ name: 'relay contact', at: [RELAY_X + 0.11, (SHELF_Y + contactTop) / 2, coil.pole[2]], size: [0.03, contactTop - SHELF_Y, 0.03], fixed: true, metal: true });
    // The glass cover over the relay.
    const cover = { x0: RELAY_X - 0.22, x1: RELAY_X + 0.17, z0: WALL + 0.02, z1: RELAY_Z + 0.08, top: face + 0.07 };
    const coverMiddle: Vec3 = [(cover.x0 + cover.x1) / 2, (cover.top + SHELF_Y) / 2, (cover.z0 + cover.z1) / 2];
    r.body({
      name: 'relay cover', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [
        part.box([cover.x1 - cover.x0, 0.006, cover.z1 - cover.z0], { at: [coverMiddle[0], cover.top, coverMiddle[2]], ...glass }),
        ...[cover.z0, cover.z1].map((z) => part.box([cover.x1 - cover.x0, cover.top - SHELF_Y, 0.006], { at: [coverMiddle[0], coverMiddle[1], z], ...glass })),
        ...[cover.x0, cover.x1].map((x) => part.box([0.006, cover.top - SHELF_Y, cover.z1 - cover.z0], { at: [x, coverMiddle[1], coverMiddle[2]], ...glass })),
      ],
    });

    // --- the push ---
    const depth = GUARD_Z - WALL;
    const box = r.body({
      name: 'push box', at: [PUSH_X, PUSH_Y, WALL], fixed: true, color: '#3b3f45',
      parts: [
        part.box([0.2, 0.2, 0.02], { at: [0, 0, 0.01] }),
        ...[-1, 1].map((side) => part.box([0.02, 0.2, depth], { at: [side * 0.09, 0, depth / 2] })),
        ...[-1, 1].map((side) => part.box([0.16, 0.02, depth], { at: [0, side * 0.09, depth / 2] })),
      ],
    });
    const rim = (0.16 - HOLE) / 2;
    r.body({
      name: 'push guard', at: [PUSH_X, PUSH_Y, GUARD_Z], fixed: true, role: 'glass', friction: GRIP,
      parts: [
        ...[-1, 1].map((side) => part.box([0.16, rim, 0.006], { at: [0, side * (HOLE / 2 + rim / 2), 0], ...glass })),
        ...[-1, 1].map((side) => part.box([rim, HOLE, 0.006], { at: [side * (HOLE / 2 + rim / 2), 0, 0], ...glass })),
      ],
    });
    const contactZ = PUSH_Z - PUSH_PLATE[2] / 2 - PUSH_GAP - 0.005;
    const pushContact = r.box({ name: 'push contact', at: [PUSH_X, PUSH_Y, contactZ], size: [0.04, 0.04, 0.01], fixed: true, metal: 'copper' });
    const plate = r.body({ name: 'push', at: [PUSH_X, PUSH_Y, PUSH_Z], mass: 0.1, metal: true, friction: GRIP, parts: [part.box(PUSH_PLATE)] });
    r.slide(box, plate, { name: 'push spring', at: [PUSH_X, PUSH_Y, PUSH_Z], axis: [0, 0, -1], limits: [0, PUSH_GAP + 0.003], notches: { at: [0], hold: PUSH_HOLD }, stiffness: 300, damping: 10, friction: 0 });

    // --- the board ---
    // The backboard stands on the wall just clear of the dado rail under it.
    const boardX0 = PAD_X[0] - 0.2, boardX1 = REST_X + 0.1, backboardTop = BOARD_Y + 0.18, backboardFoot = 0.89;
    r.body({
      name: 'board', at: [0, 0, 0], fixed: true,
      parts: [
        part.box([boardX1 - boardX0, backboardTop - backboardFoot, 0.02], { at: [(boardX0 + boardX1) / 2, (backboardTop + backboardFoot) / 2, WALL + 0.01], color: BOARD }),
        part.box([boardX1 - boardX0 - 0.04, 0.05, 0.22], { at: [(boardX0 + boardX1) / 2, BOARD_Y - 0.025, WALL + 0.13], color: STRIP }),
      ],
    });
    const bar = PAD_Z - (WALL + 0.02);
    const pads: BodyRef[] = PAD_X.map((x, index) => r.body({
      name: `pad ${index + 1}`, at: [x, BOARD_Y, PAD_Z], fixed: true, metal: true,
      parts: [
        part.cylinder(PAD_R, PAD_H, { at: [0, PAD_H / 2, 0] }),
        part.cylinder(PAD_R + 0.004, 0.008, { at: [0, PAD_H + 0.004, 0] }),
        part.box([BAR[0], BAR[1], bar], { at: [0, BAR[1] / 2, -bar / 2] }),
      ],
    }));
    const onPad = (index: number, depthOut: number): [BodyRef, Vec3] => [pads[index], [PAD_X[index], BOARD_Y + BAR[1], WALL + depthOut]];
    const link = r.body({ name: 'link', at: [REST_X, LINK_Y + 0.004, PAD_Z], mass: 0.08, carry: true, seatsOnly: true, metal: true, parts: [part.box(LINK)] });
    r.body({ name: 'link rest', at: [REST_X, BOARD_Y, PAD_Z], fixed: true, color: WOOD, parts: [part.box([0.12, 0.004, 0.06], { at: [0, 0.002, 0] })] });
    r.seat({ name: 'link rest seat', at: [REST_X, LINK_Y + 0.004, PAD_Z], radius: 0.06, accepts: [link], holding: link });
    for (let index = 0; index < PADS - 1; index++) r.seat({ name: `gap ${index + 1}`, at: seatAt(index), radius: 0.055, accepts: [link], attach: 'weld' });

    // --- the pole and its hooks ---
    const pole = r.body({
      name: 'pole', at: POLE_AT, mass: 0.5, tool: { maxForce: POLE_FORCE }, seatsOnly: true, color: '#b98a4e', friction: 0.4,
      parts: [part.box([POLE_LENGTH, 0.035, 0.035], { at: [POLE_LENGTH / 2 - POLE_BACK, 0, 0] })],
    });
    r.body({
      name: 'hooks', at: [POLE_AT[0], POLE_AT[1], WALL], fixed: true, color: IRON,
      parts: [-0.15, 0.75].flatMap((x) => [
        part.box([0.03, 0.03, 0.1], { at: [x, -0.034, 0.05] }),
        part.box([0.03, 0.05, 0.015], { at: [x, -0.015, 0.1] }),
      ]),
    });
    r.seat({ name: 'hooks seat', at: POLE_AT, accepts: [pole], holding: pole, attach: 'weld' });

    // --- the wires ---
    // The cell's +: to the armature, by its pivot, and to the push's plate.
    wire({ from: cell.plus, to: [armature, [pivot[0] + 0.02, pivot[1] + 0.005, pivot[2]]], color: WIRE.feed, sag: 0.02 });
    wire({ from: cell.plus, to: [plate, [PUSH_X, PUSH_Y + 0.025, PUSH_Z]], color: WIRE.feed, sag: 0.05 });
    // The push's contact to the coil's feed.
    wire({ from: [pushContact, [PUSH_X, PUSH_Y - 0.015, contactZ]], to: coil.a, color: WIRE.coil, sag: 0.05 });
    // The relay's contact to the motor; the motor and the coil back to the cell's -.
    const contactPoint: Vec3 = [RELAY_X + 0.11, contactTop, coil.pole[2] + 0.015];
    wire({ from: [contact, contactPoint], to: motor.a, color: WIRE.contact, sag: 0.03 });
    wire({ from: motor.b, to: cell.minus, color: WIRE.back, sag: 0.03 });
    wire({ from: coil.b, to: cell.minus, color: WIRE.back, sag: 0.02 });
    // Down to the board.
    const lane = { contact: 0.06, feed: 0.09, return: 0.12 };
    variant.pads.forEach((pad, index) => {
      if (pad === 'contact') wire({ from: [contact, contactPoint], to: onPad(index, lane.contact), color: WIRE.contact, sag: 0.03 });
      if (pad === 'feed') wire({ from: coil.a, to: onPad(index, lane.feed), color: WIRE.coil, sag: 0.03 });
      if (pad === 'return') wire({ from: coil.b, to: onPad(index, lane.return), color: WIRE.back, sag: 0.03 });
    });

    r.goal(r.outline(cage, { at: [SHAFT_X, LANDING_Y, SHAFT_Z], vertical: 0.03, horizontal: 0.03 }));
  },
});
