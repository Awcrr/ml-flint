//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lamp and sight hole: a lamp shines level at a stone wall, and higher up the wall a sight hole leads into a tube with
// the target at its far end. Two mirrors, one above the other in an iron frame and both tilted 45 degrees the same
// way, lift the beam into the hole without turning it.
//
// The title names the scene, not the machine: there is no periscope in the room until the player builds one, and
// building it is the insight, so a title naming it would say what to do and why it works. The id, which shows in the
// address, is periscope.
//
// The lamp stands on its post 2 m in front of a free-standing stone wall, 1 m wide, 1.6 m tall and 20 cm thick, and
// shines level along the room 60 cm up, onto the wall's face. Higher in the wall is a sight hole 8 cm square in an iron
// collar, and behind it a tube 1.2 m long and 14 cm square inside, its floor wooden and its sides and lid glass,
// closed at its far end by the target, 11 cm across, on its post. The target shows past the wall's end from where the
// player starts, and through the glass from beside the tube. 0.8 m in front of the wall stands an iron frame: two
// uprights with a pair of brackets at each of nine sockets, the lowest on the beam's line and the rest every 10 cm
// above it to 80 cm, and a bar across the top. Two mirrors stand in a rack on a stand to the left: each a plate 14 cm
// square, silvered on both faces, with an iron pin out of either side. A mirror goes down only into a pair of
// brackets, the frame's or the rack's, its pins across the beam; in the frame's it sits at the tilt it is carried at,
// squared to the nearest 15 degrees, and stays there.
//
// The crux: a mirror turns a beam through twice the angle it makes with it, so one mirror alone never sends the beam
// on the way it came; it only turns it. Two mirrors facing each other in parallel turn it and turn it back, so it
// leaves heading as it came, shifted by the distance between them, as a periscope does. The first, in the lowest
// socket tilted 45 degrees with its top toward the wall, throws the beam straight up the frame; the second, in the
// socket level with the hole and tilted the same way, throws it level again, through the hole, down the tube and onto
// the target. Four actions: take, put, take, put, each mirror tilted three steps on the way (ten with the tilts).
//
// The trap: one mirror in the lowest socket, tilted toward the hole a step at a time. Upright it throws the beam back
// at the lamp, and each 15 degrees of tilt swings the beam 30: up and back over the lamp, straight up the frame onto
// its top bar, 60 degrees up toward the wall and over its top, and 30 degrees up, onto the wall 47.5 cm over the
// beam's line. The tube takes only a level beam: a beam that meets the hole 30 degrees or more off level stops on the
// hole's own sides inside the wall's 20 cm. In v1 that 30 degree beam goes straight into the hole and stops there, 8
// cm in, the target dark, so the lesson is plainest there: aimed into the hole is not enough. In v0 it meets the wall
// 19 cm over the hole, in v2 21 cm under it. No mirror in any socket at any tilt lights the target on its own (each of
// the 9 sockets at each of the 12 tilts, in every variant), and of the two mirrors with one in the lowest socket, the
// only pair of sockets and tilts that lights it is the variant's own answer (every tilt of each, the other mirror in
// any socket above).
//
// Variants: how high the hole is, and so which socket the second mirror goes in. v0: the hole's middle 28.3 cm over
// the beam's line, for the fourth socket up from the lowest (socket 3, 30 cm); v1: 48.3 cm, socket 5; v2: 68.3 cm,
// socket 7. The first mirror and both tilts are the same in all three. A player tells them apart by trying: the
// second mirror's level beam meets the wall's face 10 cm from the hole for each socket it is off, plain beside the
// collar and in the hole's own plane, and moving the mirror is two actions. Looking gives a rough idea: the hole
// stands low, middling or high over the lamp's spot on the wall (28, 48 or 68 cm), and from beside the frame, halfway
// to the wall, the tube's height against the sockets is about right. Sighting the hole past the frame from in front
// does not tell the socket: the eye is 1.6 m up, over every socket and hole, and the wall 0.8 m behind the frame, so
// the sight line crosses the frame at 1.6 - (1.6 - hole) x (eye to frame) / (eye to wall), from half a socket to three
// over the right one, more the nearer the player stands (from 2.6 m in front v0's hole lines up with socket 4 or 5,
// v1's with 6 and v2's with 7 or 8; from 1 m, v0's with 6 and v1's with 7). A player who sets the second mirror by
// that sees its beam on the wall over the hole, and moves it down. No answer opens another or lies on the way to one:
// in another variant's socket the level beam meets the wall 20 or 40 cm from the hole, and the answers are two sockets
// apart, so even the socket between two answers sends the beam 10 cm from each hole, 6 cm past its edge. The lamp, the
// wall, the tube, the frame, the mirrors, the goal and the notes are the same in all three.
//
// How it is built:
// - Each socket is a seat on the frame that welds a mirror, with orient { tolerance: 20, symmetry: [[15, 0, 0], [0,
//   180, 0]] }: turns in the mirror's own frame of 15 degrees about its pins and a half turn about its upright, 48 in
//   all. So a socket takes a mirror at any tilt about its pins in 15 degree steps, either face forward, and sets it
//   square to them, and the plates meet the beam at exactly 45 degrees: the exit beam is level to the last digit and
//   holds still (over 30 s the spot on the target does not move a tenth of a millimetre). A mirror turned about the
//   vertical, its pins not across, by more than 20 degrees is refused, so a seated mirror only ever turns the beam up
//   or down, in the plane of the lamp, the frame and the hole. The rack's seats take a mirror any way and stand it
//   upright again (`orient: 'any'`).
// - A tilt follows the line of sight rounded to 15 degrees, so a mirror is tilted about its pins only by a player
//   facing along the beam, toward the wall or the lamp: within 22 degrees of it the tilt axis is square to the beam or
//   15 degrees off, and three tilts come within 12 degrees of 45, which the socket squares. Facing 30 degrees off, as
//   the player starts, three tilts come 22.7 degrees from 45 and 24 from 30, and the socket refuses the mirror (its
//   copy shows red) rather than squaring it, perhaps to the wrong tilt: 45 degrees off, they come 31.5 from 30 and 33.7
//   from 45, and a tolerance of 40 would have set the mirror at 30.
// - Each plate is 12 mm thick and both faces reflect, so the beam meets each plate 6 mm off its middle: at 45 degrees
//   the level beam leaves the second mirror 1.7 cm under its socket's middle, and the hole is centred there. A plate
//   edge on (lying flat in the lowest socket) throws the beam back at the lamp off its edge.
// - Any two mirrors tilted alike make a periscope, but only if the second catches the first's beam, and the second
//   can only stand straight above the first. So only the 45 degree pair reaches a hole: a 60 degree beam from the
//   lowest socket meets a mirror in the next socket up near its edge, and two mirrors tilted 60 degrees there throw
//   it level 13 cm over the beam's line, under every hole; it passes clear of the sockets higher up, and a 30 degree
//   beam passes clear of them all.
// - The plates are 14 cm, not 20, so that two mirrors in neighbouring sockets clash at 19 of the 144 pairs of tilts
//   (both near upright, or crossing) rather than 67; a player's put there is refused (the Sim's own put goes on to the
//   next socket). Two tilted alike touch only standing upright.
// - The mirrors go down only into seats (seatsOnly), so nothing can be laid loose in the beam's way.
// - A receiver's post counts as the target. Its post is the tube's far leg, behind the wall, where no beam comes: every
//   beam a mirror throws stays in the plane of the frame, and every one heading for the wall under its top meets the
//   wall or the floor, while those that clear it are climbing.
// - Mirrors seated upright throw the beam back at the lamp.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef } from '../core/types.ts';

const BEAM_HEIGHT = 0.6; // the lamp's beam, level, along -z
const SOCKET_SPACING = 0.1;
const SOCKET_COUNT = 9; // on the beam's line and every 10 cm above it, to 80 cm
const WALL_FRONT_Z = -1.2;
const WALL_THICKNESS = 0.2;
const WALL_BACK_Z = WALL_FRONT_Z - WALL_THICKNESS;
const WALL_HALF_WIDTH = 0.5;
const WALL_HEIGHT = 1.6;
const HOLE_HALF = 0.04; // the sight hole, 8 cm square
const TUBE_LENGTH = 1.2;
const TUBE_BORE_HALF = 0.07;
const TUBE_BOARD = 0.015;
const TUBE_END_Z = WALL_BACK_Z - TUBE_LENGTH;
const TARGET_RADIUS = 0.055;
const FRAME_TO_WALL = 0.8;
const FRAME_Z = WALL_FRONT_Z + FRAME_TO_WALL;
const LAMP_Z = WALL_FRONT_Z + 2.0;

// The mirror: a square plate silvered on both faces, a trunnion pin out of either side along its own x.
const PLATE_SIZE = 0.14;
const PLATE_THICKNESS = 0.012;
const PIN_RADIUS = 0.008;
const PIN_LENGTH = 0.025;
const MIRROR_MASS = 0.5;
const UPRIGHT_SIZE = 0.03;
const UPRIGHT_X = PLATE_SIZE / 2 + PIN_LENGTH + 0.005 + UPRIGHT_SIZE / 2;
const FRAME_TOP = BEAM_HEIGHT + SOCKET_SPACING * SOCKET_COUNT;

// A level beam leaves the second of two mirrors at 45 degrees this far under its socket's middle: each face it meets
// stands half the plate's thickness off the plate's middle.
const EXIT_DROP = Math.SQRT2 * PLATE_THICKNESS;

const IRON = '#4d5560';
const STONE = '#9c9a94';
const BRASS = '#c9a24a';
const WOOD = '#9a6b43';
const DARK_WOOD = '#6e4a2e';

interface Version { socket: number }
const VARIANTS: Version[] = [{ socket: 3 }, { socket: 5 }, { socket: 7 }];

const socketHeight = ({ socket }: { socket: number }) => BEAM_HEIGHT + SOCKET_SPACING * socket;

export default defineRoom<Version>({
  id: 'periscope',
  number: 211,
  title: 'Lamp and sight hole',
  group: 'Light and mirrors',
  abilities: ['quantitative-reasoning'],
  goal: 'Light the target at the end of the tube.',
  notes: 'Each mirror is silvered on both faces and goes down only into a pair of brackets, on the frame or the rack, its pins across. In the frame it stays at the tilt it is carried at, to the nearest 15 degrees. The tube is not silvered.',
  palette: 'workshop',
  size: [5, 3, 6.5],
  spawn: { at: [2.1, 1.9], look: [-0.15, 0.95, -1.1] },
  variants: VARIANTS,
  solution: ({ socket }) => [
    { take: 'mirror 1' },
    { put: 'mirror 1', at: [0, BEAM_HEIGHT, FRAME_Z], rot: [-45, 0, 0] },
    { take: 'mirror 2' },
    { put: 'mirror 2', at: [0, socketHeight({ socket }), FRAME_Z], rot: [-45, 0, 0] },
  ],
  build(r, { socket }) {
    const holeHeight = socketHeight({ socket }) - EXIT_DROP;

    r.emitter({ name: 'lamp', at: [0, BEAM_HEIGHT, LAMP_Z], dir: [0, 0, -1] });

    // The stone wall, with the sight hole through it: four stones laid round the hole like a pinwheel, so no joint runs
    // across the wall to look like a slot, and an iron collar round the hole on the wall's face.
    const wallMiddleZ = WALL_FRONT_Z - WALL_THICKNESS / 2;
    const holeBottom = holeHeight - HOLE_HALF, holeTop = holeHeight + HOLE_HALF;
    const stone = ({ left, right, bottom, top }: { left: number; right: number; bottom: number; top: number }): PartDef =>
      part.box([right - left, top - bottom, WALL_THICKNESS], { at: [(left + right) / 2, (bottom + top) / 2, 0] });
    const collarWidth = 0.025, collarDepth = 0.015, collarZ = WALL_THICKNESS / 2 + collarDepth / 2;
    r.body({
      name: 'wall', at: [0, 0, wallMiddleZ], fixed: true, color: STONE,
      parts: [
        stone({ left: -WALL_HALF_WIDTH, right: -HOLE_HALF, bottom: 0, top: holeTop }),
        stone({ left: -HOLE_HALF, right: WALL_HALF_WIDTH, bottom: 0, top: holeBottom }),
        stone({ left: HOLE_HALF, right: WALL_HALF_WIDTH, bottom: holeBottom, top: WALL_HEIGHT }),
        stone({ left: -WALL_HALF_WIDTH, right: HOLE_HALF, bottom: holeTop, top: WALL_HEIGHT }),
        ...[-1, 1].map((side) => part.box([2 * (HOLE_HALF + collarWidth), collarWidth, collarDepth], { at: [0, holeHeight + side * (HOLE_HALF + collarWidth / 2), collarZ], color: IRON })),
        ...[-1, 1].map((side) => part.box([collarWidth, 2 * HOLE_HALF, collarDepth], { at: [side * (HOLE_HALF + collarWidth / 2), holeHeight, collarZ], color: IRON })),
      ],
    });

    // The tube behind it: a wooden floor on a leg, glass sides and lid, closed at its far end by the target on its post,
    // which is the tube's far leg (the near leg is drawn as the target's post is).
    const tubeMiddleZ = (WALL_BACK_Z + TUBE_END_Z) / 2;
    const outerHalf = TUBE_BORE_HALF + TUBE_BOARD;
    r.body({
      name: 'tube', at: [0, holeHeight, tubeMiddleZ], fixed: true,
      parts: [
        part.box([2 * outerHalf, TUBE_BOARD, TUBE_LENGTH], { at: [0, -TUBE_BORE_HALF - TUBE_BOARD / 2, 0], color: DARK_WOOD }),
        part.box([2 * outerHalf, 2 * outerHalf, TUBE_BOARD], { at: [0, 0, -TUBE_LENGTH / 2 - TUBE_BOARD / 2], color: DARK_WOOD }),
        part.box([0.05, holeHeight - outerHalf, 0.05], { at: [0, -(holeHeight - outerHalf) / 2 - outerHalf, TUBE_LENGTH / 2 - 0.25] }),
      ],
    });
    r.body({
      name: 'tube glass', at: [0, holeHeight, tubeMiddleZ], fixed: true, role: 'glass',
      parts: [
        part.box([2 * outerHalf, TUBE_BOARD, TUBE_LENGTH], { at: [0, TUBE_BORE_HALF + TUBE_BOARD / 2, 0], clear: true }),
        ...[-1, 1].map((side) => part.box([TUBE_BOARD, 2 * TUBE_BORE_HALF, TUBE_LENGTH], { at: [side * (TUBE_BORE_HALF + TUBE_BOARD / 2), 0, 0], clear: true })),
      ],
    });
    const target = r.receiver({ name: 'target', at: [0, holeHeight, TUBE_END_Z + 0.03], facing: [0, 0, 1], radius: TARGET_RADIUS });

    // The iron frame: a foot, two uprights, a bar across the top, and a pair of brackets at each socket, one on each
    // upright, each a notch the mirror's pin drops into.
    const frameParts: PartDef[] = [
      part.box([2 * UPRIGHT_X + 0.12, 0.03, 0.3], { at: [0, 0.015, 0] }),
      ...[-1, 1].map((side) => part.box([UPRIGHT_SIZE, FRAME_TOP, UPRIGHT_SIZE], { at: [side * UPRIGHT_X, FRAME_TOP / 2, 0] })),
      part.box([2 * UPRIGHT_X + UPRIGHT_SIZE, UPRIGHT_SIZE, UPRIGHT_SIZE], { at: [0, FRAME_TOP + UPRIGHT_SIZE / 2, 0] }),
    ];
    const bracketInner = PLATE_SIZE / 2 + 0.005;
    const bracketOuter = UPRIGHT_X - UPRIGHT_SIZE / 2;
    const bracketWidth = bracketOuter - bracketInner;
    for (let index = 0; index < SOCKET_COUNT; index++) {
      const height = socketHeight({ socket: index });
      for (const side of [-1, 1]) {
        const middleX = side * (bracketInner + bracketWidth / 2);
        frameParts.push(part.box([bracketWidth, 0.012, 0.036], { at: [middleX, height - PIN_RADIUS - 0.006, 0] }));
        for (const face of [-1, 1]) frameParts.push(part.box([bracketWidth, 0.014, 0.006], { at: [middleX, height - PIN_RADIUS + 0.007, face * (PIN_RADIUS + 0.004)] }));
      }
    }
    const frame = r.body({ name: 'frame', at: [0, 0, FRAME_Z], fixed: true, color: IRON, parts: frameParts });

    // The two mirrors, standing in a rack on a stand to the left.
    const rackX = -1.2, rackZ = FRAME_Z + 0.4, rackTop = 0.7, rackHeight = rackTop + 0.11;
    const rackSpots: Vec3[] = [[rackX - 0.16, rackHeight, rackZ], [rackX + 0.16, rackHeight, rackZ]];
    const rackParts: PartDef[] = [
      part.box([0.62, 0.03, 0.3], { at: [0, rackTop - 0.015, 0] }),
      ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.04, rackTop - 0.03, 0.04], { at: [sx * 0.27, (rackTop - 0.03) / 2, sz * 0.11] })),
    ];
    for (const spot of rackSpots) {
      for (const side of [-1, 1]) {
        const postX = spot[0] - rackX + side * (bracketInner + bracketWidth / 2);
        rackParts.push(part.box([bracketWidth, rackHeight - rackTop - PIN_RADIUS, 0.036], { at: [postX, (rackTop + rackHeight - PIN_RADIUS) / 2, 0] }));
      }
    }
    const rack = r.body({ name: 'rack', at: [rackX, 0, rackZ], fixed: true, color: WOOD, parts: rackParts });

    const mirrors = rackSpots.map((spot, index) => r.body({
      name: `mirror ${index + 1}`, at: spot, mass: MIRROR_MASS, carry: true, seatsOnly: true, color: BRASS,
      parts: [
        part.box([PLATE_SIZE, PLATE_SIZE, PLATE_THICKNESS], { mirror: true }),
        ...[-1, 1].map((side) => part.cylinder(PIN_RADIUS, PIN_LENGTH, { at: [side * (PLATE_SIZE / 2 + PIN_LENGTH / 2), 0, 0], rot: [0, 0, 90], color: IRON })),
      ],
    }));
    rackSpots.forEach((spot, index) => r.seat({ name: `rack ${index + 1}`, body: rack, at: spot, accepts: mirrors, attach: 'weld', holding: mirrors[index], orient: 'any' }));

    for (let index = 0; index < SOCKET_COUNT; index++) {
      r.seat({
        name: `socket ${index}`, body: frame, at: [0, socketHeight({ socket: index }), FRAME_Z], radius: 0.06, accepts: mirrors, attach: 'weld',
        orient: { tolerance: 20, symmetry: [[15, 0, 0], [0, 180, 0]] },
      });
    }

    r.goal(target.lit);
  },
});
