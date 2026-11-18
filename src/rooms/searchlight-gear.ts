//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Searchlight training gear: a harbour searchlight's training gear on its pedestal. A lamp on a post shines level onto
// a mirror on the turntable, which throws the beam across the room, swinging it twice as far as the turntable turns; a
// target on a ringed board stands by a wall.
//
// The turntable is an upright spindle carrying a brass bevel ring of 60 teeth at its foot, its teeth up, a bronze worm
// wheel of 288 teeth above it, and the mirror on a post at the top, 2 m up. Two red handwheels each turn their shaft a
// quarter turn a click, round without end either way. The front one's shaft runs back to a socket under the ring's front
// edge, which holds a brass bevel pinion of 15 teeth meshing the ring: a click turns the turntable 22.5 degrees and swings
// the beam 45. The beam starts 45 degrees right of straight back, into the back right corner. The side one's shaft comes
// in from the right to a dog at a pair of open bearings in front of the worm wheel, standing either side of the pinion,
// and empty; a steel worm of one thread lies on a stand to the left, and goes into them, its own dog meeting the shaft's.
// A click then turns the worm a quarter turn and the wheel a quarter of a tooth, an 1152nd of a turn: 0.3125 degrees of
// turntable, 0.625 of beam. The worm lies where the pinion's upper half stands, so only one of the two can be in at once:
// the worm will not go into its bearings while the pinion is in its socket (its pale copy shows red), nor the pinion back
// while the worm is in. The pinion lifts out and goes on a peg on the stand: it stands on edge in its socket, and goes on
// the peg only laid flat, face down, its stub up.
//
// The crux is the worm and wheel: a single-thread worm turns its wheel one tooth for each turn, a great
// reduction, used where a heavy thing must be set exactly, as in the training gear of guns and searchlights, where a
// bevel pair turns it at only its ratio. Each target stands between two of the quick gear's stops, 10 degrees of beam or
// more from either, and the light is set on it through the worm: lift the pinion out onto its peg, drop the worm into its
// bearings, and crank the beam 16 or 30 fine clicks from a quick stop.
//
// The trap: training with the quick gear, back and forth across the target, single clicks or five at a time. Every stop
// throws the beam 10 degrees or more off, past the target's board and a metre or more from the target where it ends, so
// it fails at a glance, and the side handwheel turns nothing until the worm is in. The quick gear never comes onto a
// target: lifted out, nothing turns the turntable (the pieces go down only into seats, and the
// turntable has no handle), and set back the pinion takes it up where it stands, so its stops stay on their grid:
// however both handwheels are clicked and the pinion lifted and set back, the turntable stays within 0.05 degrees of
// its 22.5 degree grid.
//
// Variants: where the target stands, in plain view from where the player starts, and so which way the worm is cranked,
// how far, and whether the quick gear goes first. Each target stands at its own distance from the quick gear's grid, 14
// fine clicks or more from any other's, so that no quick click carries one variant's answer onto another's heading, and
// getting from one variant's heading to another's takes a fine run of 14 clicks or more as well as the swap: counted
// leftwards from the quick stop to its right, v0's stands 18.75 degrees of beam on (30 fine clicks), v1's 35 (56) and
// v2's 10 (16).
// - v0: on the back wall, 26.25 degrees right of straight back: the pinion onto its peg, the worm into its bearings, and
//   30 right clicks of the side handwheel.
// - v1: on the back wall, 35 degrees left: two left clicks of the front handwheel (the beam to 45 left), the swap, and 16
//   left clicks of the side handwheel.
// - v2: on the left wall, 55 degrees left: the same two quick clicks and the swap, and 16 right clicks.
// With Shift each is 10 actions. Each is also reached from the quick stop on its other side, a longer way: v0 by one left
// quick click (the beam straight back) and 42 left clicks, v1 by one left quick click and 56 right, v2 by three (the beam
// back at the lamp) and 56 left. A player tells them apart by where the target stands, or by trying: a quick click shows
// its stops falling either side of the target. No answer opens another, nor a near miss of one. Each sets the beam on its
// own heading, and its target lights at that one fine stop (the stops either side put the beam 4.5 to 5.0 cm from the
// middle of the 4.6 cm disc, on the board). No answer comes to rest on another's heading on its way, played quick clicks
// first or worm first, nor does it with a quick click more, one fewer, none or the other way, and one, two or five fine
// clicks (a Shift click) more or fewer: each such plan lights its own variant's target or none.
// v1's and v2's answers differ only in which way the worm turns from the stop at 45 left, so they lie 32 fine clicks
// apart, which is what those two vary. The longer ways pass no other target played quick clicks first; played worm
// first, v1's (the swap, 56 right clicks from the start, the pinion back and a left quick click) passes v0's target at
// its 30th fine click, as does any run of the worm 30 right clicks or more from the start, that being v0's answer. The
// longer ways are long runs of the worm, 42 to 56 clicks, so with a quick click off they pass another target, as any run
// that long does (v0's with a quick click too many passes v1's, which is v1's answer). After any fine run the quick
// gear carries the beam only onto headings at the same distance from its grid, one variant's at most. The goal, the
// notes and every count are the same in all three.
//
// Design choices, and engine notes.
// - Two handwheels. The pinion's axis must pass through the turntable's (a bevel pair's apexes meet where the shafts
//   cross) and the worm's must stand off it by the wheel's radius and its own, so the two gears' shafts cross at right
//   angles where the pinion stands. To keep the interlock in the layout, the worm's bearings where the pinion stands,
//   each gear has its own handwheel in line with its own shaft; one handwheel would need a cross shaft and a second
//   gear pair to reach both.
// - A worm wheel of 288 teeth, so the fine step is a 72nd of the quick one: each target is 16 fine clicks or more from
//   either quick stop beside it, with room between the stops for three distances from them far enough apart (see the
//   next point). The bullseye is 4.6 cm across, so the stops
//   beside the answer miss it by 2.2 to 2.7 cm.
// - The targets stand 26.25 right, 35 left and 55 left, and the beam starts at 45 right rather than straight back, so
//   that each target has its own distance from the quick grid. Targets all halfway between quick stops would share one
//   distance: one run of the worm would put the beam on a halfway heading, and with the pinion set back the quick gear
//   would carry it onto every target in turn. With 36 fine clicks between quick stops and every target 16 or more from
//   both, the distances could only be 16, 18 and 20: after one variant's fine run, 2 to 4 fine clicks more, the swap
//   and a quick click or two reach the next. With 72 fine clicks between quick stops the
//   distances are 30, 56 and 16. Of every layout of three targets from 50 right to 80 left, each 16 fine clicks or
//   more from the grid, the beam starting at 45 right, whose answers and their near misses (see Variants) come to rest
//   on no other target's heading, this one keeps every target in view, every
//   answer to 10 actions with Shift and the distances 14 fine clicks or more apart. Layouts with the distances further
//   apart need an answer of 31 fine clicks or more.
// - The ring is at the turntable's foot with its teeth up and the worm wheel above it, so that a player looking down sees
//   both gears' teeth, the pinion meshing the ring, and the empty bearings beside the pinion.
// - The beam runs at 2 m, above the eye, so that from where a player stands neither the mirror nor the lamp hides any
//   variant's target: at the eye's height one would stand behind the mirror and another behind the lamp.
// - Each piece's seat is a hinge on the frame, coupled to its handwheel's shaft (the dog), so a piece
//   set in picks up from wherever its shaft stands; and the core takes a mesh's offset when the mesh forms, so the gear
//   set in takes the turntable up wherever it stands. Every seat holds its piece by a joint, so nothing lies loose to be
//   nudged against the turntable.
// - The pinion's stub and the worm's dog stand 1.6 cm clear of their shafts' ends, the gaps drawn over by a collar and
//   claws. Touching, the stub's contact with the turning shaft would kick the light pinion 3 cm off its seat for a step
//   at a time; the bevel mesh drops and forms again with the turntable lagging, and a click loses 5 degrees. And the
//   core's overlap test for a put reports parts about a centimetre apart as touching: 6 mm from the side shaft, the
//   worm would be refused its bearings.
// - The turntable's solid parts stay within 20 cm of its axis; the ring's and the wheel's teeth are only drawn. The
//   pinion's cone is solid, and is what the worm meets.
// - The handwheels (stiffness 600, damping 10) come onto their stops briskly and the turntable (6000) follows its gear
//   closely, so the room comes to rest with each where its clicks put it. At 300 and 80, and 3000, a handwheel comes to
//   rest up to a degree short of its stop and the turntable lags, and lifting a gear out and setting it back bakes that
//   in: a click one way, a lift and a setting back, repeated, walks the quick gear's grid 0.05 degrees a cycle. Here it
//   walks 0.004 (0.0002 for the worm), and a click comes to rest in 0.8 s, five in 1.2.
// - The mirror is a glass in an iron frame: edge-on to the lamp, the beam stops on the frame rather than reflecting off
//   the glass's edge.
// - A tie bar between the bearing posts, under the pinion, gives a put dropped from just above a seat something to land
//   on within 0.6 m of the bearings and the socket.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// --- The turntable: its axis upright at x = 0, z = TURNTABLE_Z.
const TURNTABLE_Z = 0.3;
const CROSSING_Y = 1.0; // where the pinion's axis meets the turntable's
const BEAM_Y = 2.0; // the lamp's beam, the mirror's middle and the target's: above the eye, so no part hides a target
// The mirror's yaw on the turntable as built: at 45 it would throw the lamp's beam straight back, and each degree less
// turns the beam two to the right, so at 22.5 the beam starts 45 degrees right of straight back.
const MIRROR_YAW = 22.5;
// The bevel ring at the turntable's foot, its teeth up, and the quick pinion on its front edge: 1 to 4.
const RING_RADIUS = 0.3, RING_TEETH = 60;
const PINION_RADIUS = 0.075, PINION_TEETH = 15;
const BEVEL_FACE = 0.04;
const PINION_Z = TURNTABLE_Z + RING_RADIUS - BEVEL_FACE / 2; // the pinion's middle
const STUB = 0.035; // the pinion's stub, from its back face towards the front shaft
// The worm wheel above the ring, and the worm's bearings in front of it, along x, where the pinion's upper half stands.
const WHEEL_RADIUS = 0.24, WHEEL_TEETH = 288, WHEEL_FACE = 0.03;
const WHEEL_Y = CROSSING_Y + 0.08;
const WORM_RADIUS = 0.04, WORM_THREAD = 0.18, WORM_SHAFT = 0.44;
const THREAD_PITCH = (2 * Math.PI * WHEEL_RADIUS) / WHEEL_TEETH;
const WORM_Z = TURNTABLE_Z + WHEEL_RADIUS + WORM_RADIUS;
const BEARING_X = 0.15;
const TIE_Y = 0.6;
// The handwheels: the front one on the pinion's shaft, along z; the side one on the worm's line, along x.
const HANDWHEEL_RADIUS = 0.16;
const FRONT_WHEEL_Z = TURNTABLE_Z + 0.8;
const SIDE_WHEEL_X = 0.64;
// The shafts' ends stand 1.6 cm clear of the pinion's stub and the worm's dog (the engine's overlap test reaches about a
// centimetre past a part), the gap drawn over by a collar and by claws.
const SOCKET_Z = PINION_Z + BEVEL_FACE / 2 + STUB + 0.016;
const DOG_X = WORM_SHAFT / 2 + 0.016;
const CLICK = Math.PI / 2;
// The handwheels come briskly onto their stops and the turntable follows its gear closely, so that the room comes to rest
// with both where their clicks put them (see the header).
const HANDWHEEL_STIFFNESS = 600, HANDWHEEL_DAMPING = 10, TURNTABLE_STIFFNESS = 6000;
const TARGET_RADIUS = 0.023;
// --- The lamp, left, shining along +x at the mirror.
const LAMP_X = -0.95;
// --- The stand, left in front, with the worm's cradle and the pinion's peg.
const STAND_X = -0.85, STAND_Z = TURNTABLE_Z + 0.85, STAND_TOP = 0.85;
const CRADLE_AT: Vec3 = [STAND_X - 0.08, STAND_TOP + 0.055, STAND_Z - 0.06];
const PEG_AT: Vec3 = [STAND_X + 0.17, STAND_TOP + 0.03, STAND_Z + 0.08];

const IRON = '#5d5a66', DARK = '#3d3a44', STEEL = '#9aa0a8', BRASS = '#c9a24a', BRONZE = '#a8743a', TIMBER = '#8a6446', RED = '#c4473f';
const BOARD = '#f3efe6';

/**
 * A variant: where the target stands (on the beam's line at the answer, 30 cm off its wall so that its board, turned to
 * face the beam, stands clear of the wall; traced from the room) and the way it faces, back along the beam; and the
 * answer, clicks of the front handwheel before the swap and of the side one after it (negative for right clicks).
 */
interface Variant { target: Vec3; facing: Vec3; front: number; side: number }
const VARIANTS: readonly Variant[] = [
  { target: [1.8379, BEAM_Y, -3.45], facing: [-0.4423, 0, 0.8969], front: 0, side: -30 },
  { target: [-2.6322, BEAM_Y, -3.45], facing: [0.5735, 0, 0.8192], front: 2, side: 16 },
  { target: [-3.45, BEAM_Y, -2.1117], facing: [0.8191, 0, 0.5736], front: 2, side: -16 },
];

type Options = { color?: number | string; visualOnly?: boolean; rot?: Vec3; mirror?: boolean };
const box = (size: Vec3, at: Vec3, options: Options = {}): PartDef => part.box(size, { at, ...options });
const rodX = (radius: number, length: number, options: Options & { at?: Vec3 } = {}): PartDef => part.cylinder(radius, length, { rot: [0, 0, 90], ...options });
const rodZ = (radius: number, length: number, options: Options & { at?: Vec3 } = {}): PartDef => part.cylinder(radius, length, { rot: [90, 0, 0], ...options });

/** A spoked handwheel in its body's frame, turning about local `axis` ('x' or 'z'): rim, four spokes and a hub. */
function handwheel(axis: 'x' | 'z'): PartDef[] {
  // Built about z, then turned to x if asked: a point (u, v) in the wheel's plane and w along its axis. Swapping u and
  // w mirrors the wheel, so a turn in its plane goes the other way about x; turned the same way, the side wheel's rim
  // pieces stood 22 to 68 degrees off its rim, a jagged ring.
  const at = (u: number, v: number, w: number): Vec3 => (axis === 'z' ? [u, v, w] : [w, v, u]);
  const spin = (degrees: number): Vec3 => (axis === 'z' ? [0, 0, degrees] : [-degrees, 0, 0]);
  const rim: PartDef[] = Array.from({ length: 16 }, (_, i) => {
    const a = ((i + 0.5) / 16) * 2 * Math.PI;
    return part.box(axis === 'z' ? [0.07, 0.022, 0.022] : [0.022, 0.022, 0.07], {
      at: at(HANDWHEEL_RADIUS * trig.cos(a), HANDWHEEL_RADIUS * trig.sin(a), 0), rot: spin((a * 180) / Math.PI + 90), color: RED, visualOnly: true,
    });
  });
  const spokes: PartDef[] = [0, 45, 90, 135].map((d) => part.box(axis === 'z' ? [2 * HANDWHEEL_RADIUS, 0.014, 0.012] : [0.012, 0.014, 2 * HANDWHEEL_RADIUS], {
    rot: spin(d), color: DARK, visualOnly: true,
  }));
  return [...rim, ...spokes, axis === 'z' ? rodZ(0.035, 0.04, { color: DARK }) : rodX(0.035, 0.04, { color: DARK })];
}

export default defineRoom<Variant>({
  id: 'searchlight-gear',
  number: 226,
  title: 'Searchlight training gear',
  group: 'Gears and cranks',
  abilities: [],
  goal: 'Light the target with the searchlight\'s beam.',
  notes: 'The mirror on the turntable throws the lamp\'s beam. Each handwheel turns its shaft a quarter turn a click. The front shaft turns the bevel pinion in the socket at its end, which turns the bevel ring at the turntable\'s foot: the pinion has 15 teeth, the ring 60. The side shaft turns whatever lies in the open bearings, through the dog at its end: the worm goes there, and turns the worm wheel above the ring. The worm has one thread, its wheel 288 teeth. The pinion lifts out of its socket and the worm off its stand; each goes back in its place or on the stand. The worm lies where the pinion stands, so only one of them can be in at a time.',
  palette: 'harbour',
  size: [7.5, 3.2, 7.5],
  spawn: { at: [0.3, 2.3], look: [-0.15, 1.35, -0.45] },
  variants: VARIANTS,
  solution: (v) => [
    ...(v.front ? [{ click: 'front handwheel', times: v.front }] : []),
    { take: 'pinion' }, { put: 'pinion', at: PEG_AT, rot: [-90, 0, 0] },
    { take: 'worm' }, { put: 'worm', at: [0, WHEEL_Y + WORM_RADIUS, WORM_Z] },
    { click: 'side handwheel', times: v.side },
  ],
  build(r, v) {
    // --- The frame: plinth, column, the worm's open bearings, and the shafts' bearings.
    const bearingTop = WHEEL_Y - 0.015 - 0.002;
    const frame = r.body({
      name: 'frame', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        box([1.35, 0.08, 1.25], [0.17, 0.04, TURNTABLE_Z + 0.32], { color: TIMBER }),
        part.cylinder(0.12, CROSSING_Y - PINION_RADIUS - 0.02 - 0.08, { at: [0, (CROSSING_Y - PINION_RADIUS - 0.02 + 0.08) / 2, TURNTABLE_Z] }),
        part.cylinder(0.16, 0.03, { at: [0, 0.095, TURNTABLE_Z], color: DARK }),
        // The worm's bearings, either side of the pinion: posts with open tops, a cheek before and behind.
        ...[-1, 1].flatMap((side) => [
          box([0.045, bearingTop - 0.08, 0.06], [side * BEARING_X, (bearingTop + 0.08) / 2, WORM_Z]),
          box([0.045, 0.045, 0.012], [side * BEARING_X, bearingTop + 0.012, WORM_Z - 0.024], { color: DARK, visualOnly: true }),
          box([0.045, 0.045, 0.012], [side * BEARING_X, bearingTop + 0.012, WORM_Z + 0.024], { color: DARK, visualOnly: true }),
        ]),
        // A tie bar between the bearing posts, under the pinion.
        box([2 * BEARING_X, 0.04, 0.08], [0, TIE_Y, WORM_Z]),
        // The front shaft's bearing post, and the side shaft's.
        box([0.06, CROSSING_Y - 0.1, 0.05], [0, (CROSSING_Y + 0.06) / 2, FRONT_WHEEL_Z - 0.14]),
        rodZ(0.03, 0.06, { at: [0, CROSSING_Y, FRONT_WHEEL_Z - 0.14], color: DARK }),
        box([0.05, WHEEL_Y - 0.1, 0.06], [SIDE_WHEEL_X - 0.14, (WHEEL_Y + 0.06) / 2, WORM_Z]),
        rodX(0.03, 0.06, { at: [SIDE_WHEEL_X - 0.14, WHEEL_Y, WORM_Z], color: DARK }),
      ],
    });

    // --- The turntable: a spindle carrying the bevel ring at its foot, the worm wheel above it, and the mirror in a frame
    // on top. Its solid parts stay within 20 cm of the axis, clear of the pinion and the worm.
    const mirrorBottom = BEAM_Y - 0.16;
    const mirrorYaw = (MIRROR_YAW * Math.PI) / 180;
    const ringY = -PINION_RADIUS + BEVEL_FACE / 2; // the ring's middle, from the crossing: its back face a pinion's radius down
    const turntable = r.body({
      name: 'turntable', at: [0, CROSSING_Y, TURNTABLE_Z], mass: 12, color: STEEL,
      parts: [
        part.bevel(RING_RADIUS, BEVEL_FACE, RING_TEETH, { mate: PINION_RADIUS, at: [0, ringY, 0], color: BRASS, visualOnly: true }),
        part.cylinder(0.2, 0.02, { at: [0, ringY - BEVEL_FACE / 2 + 0.01, 0], color: BRASS }),
        part.cylinder(0.07, WHEEL_Y - CROSSING_Y - ringY + 0.04, { at: [0, (WHEEL_Y - CROSSING_Y + ringY) / 2, 0], color: DARK }),
        part.gear(WHEEL_RADIUS, WHEEL_FACE, WHEEL_TEETH, { at: [0, WHEEL_Y - CROSSING_Y, 0], color: BRONZE, visualOnly: true }),
        part.cylinder(0.2, WHEEL_FACE, { at: [0, WHEEL_Y - CROSSING_Y, 0], color: BRONZE }),
        // The mirror's post, and the mirror: a glass in an iron frame, its face at 22.5 degrees to the lamp's beam, which it
        // throws 45 degrees right of straight back. The glass reflects; the frame stops the beam, so edge-on the mirror
        // throws nothing.
        part.cylinder(0.04, mirrorBottom - WHEEL_Y, { at: [0, (mirrorBottom + WHEEL_Y) / 2 - CROSSING_Y, 0], color: DARK }),
        box([0.4, 0.27, 0.012], [0, BEAM_Y - CROSSING_Y, 0], { rot: [0, MIRROR_YAW, 0], mirror: true }),
        ...[-1, 1].flatMap((side) => [
          box([0.44, 0.02, 0.03], [0, BEAM_Y - CROSSING_Y + side * 0.145, 0], { rot: [0, MIRROR_YAW, 0], color: DARK }),
          box([0.02, 0.31, 0.03], [side * 0.21 * trig.cos(mirrorYaw), BEAM_Y - CROSSING_Y, -side * 0.21 * trig.sin(mirrorYaw)], {
            rot: [0, MIRROR_YAW, 0], color: DARK,
          }),
        ]),
      ],
    });
    r.hinge(frame, turntable, { name: 'training', at: [0, CROSSING_Y, TURNTABLE_Z], axis: [0, 1, 0], friction: 2, stiffness: TURNTABLE_STIFFNESS, damping: 300, maxForce: 400 });

    // --- The lamp and the target.
    r.emitter({ at: [LAMP_X, BEAM_Y, TURNTABLE_Z], dir: [1, 0, 0] });
    const target = r.receiver({ name: 'target', at: v.target, facing: v.facing, radius: TARGET_RADIUS });
    r.goal(target.lit);
    // Its board, behind the target's stand, painted in rings: a beam that misses ends on it.
    const yaw = (trig.atan2(-v.facing[2], v.facing[0]) * 180) / Math.PI;
    const boardAt: Vec3 = [v.target[0] - v.facing[0] * 0.08, BEAM_Y, v.target[2] - v.facing[2] * 0.08];
    r.body({
      name: 'board', at: boardAt, rot: [0, yaw, 0], fixed: true, color: BOARD,
      parts: [
        box([0.02, 0.62, 0.62], [0, 0, 0]),
        ...[0.27, 0.2, 0.13].map((radius, ring) => part.cylinder(radius, 0.004, {
          at: [0.011 + 0.002 * ring, 0, 0], rot: [0, 0, 90], color: ring % 2 ? BOARD : RED, visualOnly: true, unlined: true,
        })),
        ...[-1, 1].map((side) => box([0.03, BEAM_Y - 0.31, 0.03], [-0.02, -(BEAM_Y + 0.31) / 2, side * 0.25], { color: TIMBER })),
      ],
    });

    // --- The stand: the worm's cradle and the pinion's peg.
    const stand = r.body({
      name: 'stand', at: [STAND_X, 0, STAND_Z], fixed: true, color: TIMBER,
      parts: [
        box([0.62, 0.04, 0.42], [0, STAND_TOP - 0.02, 0]),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => box([0.04, STAND_TOP - 0.04, 0.04], [sideX * 0.27, (STAND_TOP - 0.04) / 2, sideZ * 0.17]))),
        // The worm's cradle, two forks, and the pinion's peg.
        ...[-1, 1].map((side) => box([0.025, 0.05, 0.06], [CRADLE_AT[0] - STAND_X + side * 0.13, STAND_TOP + 0.025, CRADLE_AT[2] - STAND_Z], { color: IRON })),
        part.cylinder(0.014, 0.1, { at: [PEG_AT[0] - STAND_X, STAND_TOP + 0.05, PEG_AT[2] - STAND_Z], color: IRON }),
      ],
    });

    // --- The pinion, in its socket at the front shaft's end; the worm on the stand.
    const pinion = r.body({
      name: 'pinion', at: [0, CROSSING_Y, PINION_Z], mass: 0.8, color: BRASS, carry: true, seatsOnly: true,
      parts: [
        part.bevel(PINION_RADIUS, BEVEL_FACE, PINION_TEETH, { mate: RING_RADIUS, rot: [-90, 0, 0] }),
        rodZ(0.018, STUB, { at: [0, 0, BEVEL_FACE / 2 + STUB / 2], color: STEEL }),
      ],
    });
    const wormRot: Vec3 = [0, 0, 90];
    // The worm is strict (`seatsOnly: 'strict'`), not even set down on the floor, where other seat-only pieces (the pinion
    // among them) may go: round, laid loose on the floor it rolls to and fro and does not come to rest
    // (tests/floor-rest.test.ts). Its cradle on the stand takes it back.
    const worm = r.body({
      name: 'worm', at: CRADLE_AT, rot: wormRot, mass: 1.2, color: STEEL, carry: true, seatsOnly: 'strict',
      parts: [
        part.worm(WORM_RADIUS, WORM_THREAD, 1, { pitch: THREAD_PITCH }),
        part.cylinder(0.015, WORM_SHAFT),
        // Its dog's claws, at the end towards the side shaft.
        ...[-1, 1].map((side) => box([0.012, 0.022, 0.024], [side * 0.012, -WORM_SHAFT / 2 + 0.012, 0], { color: DARK })),
      ],
    });
    r.seat({ name: 'socket', body: frame, at: [0, CROSSING_Y, PINION_Z], attach: 'hinge', axis: [0, 0, 1], accepts: [pinion], holding: pinion });
    r.seat({ name: 'bearings', body: frame, at: [0, WHEEL_Y, WORM_Z], rot: wormRot, attach: 'hinge', axis: [1, 0, 0], accepts: [worm] });
    // On the peg the pinion lies face down, the peg up through its bore.
    r.seat({ name: 'peg', body: stand, at: [PEG_AT[0], STAND_TOP + BEVEL_FACE / 2 + 0.002, PEG_AT[2]], rot: [-90, 0, 0], attach: 'weld', accepts: [pinion] });
    r.seat({ name: 'cradle', body: stand, at: CRADLE_AT, rot: wormRot, attach: 'weld', accepts: [worm], holding: worm });

    // --- The handwheels, each turning its shaft a quarter turn a click, round without end.
    const frontWheel = r.body({
      name: 'front handwheel', at: [0, CROSSING_Y, FRONT_WHEEL_Z], mass: 2, role: 'worked',
      parts: [
        rodZ(0.015, FRONT_WHEEL_Z - SOCKET_Z, { at: [0, 0, -(FRONT_WHEEL_Z - SOCKET_Z) / 2], color: STEEL }),
        // The socket's collar over the pinion's stub, only drawn.
        rodZ(0.027, 0.03, { at: [0, 0, SOCKET_Z - FRONT_WHEEL_Z - 0.005], color: DARK, visualOnly: true }),
        ...handwheel('z'),
      ],
    });
    const front = r.hinge(frame, frontWheel, {
      at: [0, CROSSING_Y, FRONT_WHEEL_Z], axis: [0, 0, 1], stops: [0, CLICK, 2 * CLICK, 3 * CLICK], wrap: true,
      stiffness: HANDWHEEL_STIFFNESS, damping: HANDWHEEL_DAMPING, maxForce: 60, handle: { name: 'front handwheel', at: [0, 0, 0.02], normal: [0, 0, 1] },
    });
    const sideWheel = r.body({
      name: 'side handwheel', at: [SIDE_WHEEL_X, WHEEL_Y, WORM_Z], mass: 2, role: 'worked',
      parts: [
        rodX(0.015, SIDE_WHEEL_X - DOG_X, { at: [-(SIDE_WHEEL_X - DOG_X) / 2, 0, 0], color: STEEL }),
        // The dog's claws, reaching for the worm's; only drawn.
        ...[-1, 1].map((side) => box([0.024, 0.012, 0.022], [DOG_X - SIDE_WHEEL_X - 0.004, side * 0.012, 0], { color: DARK, visualOnly: true })),
        ...handwheel('x'),
      ],
    });
    const side = r.hinge(frame, sideWheel, {
      at: [SIDE_WHEEL_X, WHEEL_Y, WORM_Z], axis: [1, 0, 0], stops: [0, CLICK, 2 * CLICK, 3 * CLICK], wrap: true,
      stiffness: HANDWHEEL_STIFFNESS, damping: HANDWHEEL_DAMPING, maxForce: 60, handle: { name: 'side handwheel', at: [0.02, 0, 0], normal: [1, 0, 0] },
    });
    // The dogs: each shaft turns the piece in its seat, and nothing while the seat is empty.
    r.couple(front, { id: 'seat:socket', body: 'pinion' }, 1);
    r.couple(side, { id: 'seat:bearings', body: 'worm' }, 1);
  },
});
