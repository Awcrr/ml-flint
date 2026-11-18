//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Electric eye: a shop's electric eye. Against the far wall, as a player starts, a brass box stands from the floor to
// 1.6 m with a lamp set in its face, shining a beam level across the room a metre up, and a photocell beside it, its
// middle 30 cm from the lamp's: to the left of the lamp, to the right or above it, as the variant has it (left and
// right as a player facing the box sees them). A beam striking the cell lights it. 3.1 m out from the box a stand
// carries three brass sockets in a row across the beam, 15 cm apart, the middle one on the beam. On a low bench by the
// left-hand wall lie the two pieces: a plain mirror, a pane in a wooden frame 50 cm square standing on its foot; and a
// reflector, a wooden box 50 cm square and 27 cm deep, open on one face, with two mirror plates inside meeting at a
// right angle down the middle of its back. It lies on its back, opening up, so the two plates show as a V. Each socket
// takes either piece standing or laid on its side, turned any of the 15-degree steps round, and squares it.
//
// The crux: two mirrors at a right angle turn a beam through twice their angle, 180 degrees, so it goes back parallel
// to itself however the pair is turned, carried across the corner: it leaves as far beyond the corner as it came in
// short of it. A road reflector and a cat's eye are corners of mirrors. So the reflector sends the beam back twice its
// corner's distance from the beam, on the corner's side. Standing in a side socket, its corner a vertical line 15 cm to
// that side of the beam, it returns the beam 30 cm to that side, onto a cell there, and turned a step either way it
// returns it to the same place. Laid on its side, its corner a level line across the box's middle, 15 cm above the
// beam, it returns the beam 30 cm above the lamp.
//
// The trap: the plain mirror, the obvious piece, set facing the lamp and turned step by step. Square on it throws the
// beam straight back into the lamp's own face; a step of turn (15 degrees) throws it 30 degrees aside, onto the far
// wall nearly 2 m to one side of the box; the sockets square both pieces, so nothing comes between. Standing or laid,
// in any socket, it never sends the beam onto a cell beside the lamp. The distractor: the reflector standing in the
// middle socket, as a cat's eye is imagined, returns the beam into the lamp too, and so shows the lesson: back
// parallel, beside itself by twice the corner's distance (here 2 cm, into the lamp's face).
//
// Variants: where the cell is. v0: 30 cm left of the lamp; the reflector standing in the left socket, opening to the
// lamp, square on or a step either way, either way up. v1: 30 cm right; standing in the right socket. v2: 30 cm above;
// laid on its side, its opening square to the lamp, in any socket: laid, its corner is level and keeps the beam's place
// across the room, so all three return it 30 cm above the lamp (the solution uses the middle one). Two actions each:
// take the reflector, set it in, turned on the way (one tilt stands it facing the lamp, a turn and a tilt lay it). A
// player tells them apart by looking at the brass box: the cell is the dark-ringed disc beside the lamp. No answer
// opens another: each returns the beam to its own place 30 cm left of, right of or above the lamp's middle, 42 cm or
// more from either other cell's place, and the cell takes a beam only within 11 cm of its middle. The plain mirror, and
// the reflector standing in the middle socket, light nothing in any variant. The lamp, the stand, the pieces, the goal
// and the notes are the same in all three; only the cell moves, with its ring.
//
// How it is built:
// - Every socket is three seats at one point, 25 cm over the stand, where the piece's origin goes (the reflector's
//   corner, the middle of the plain mirror's glass): the reflector standing, either way up (the box looks the same
//   upside down); the plain mirror standing on its foot; and either piece laid on either side. Each takes any of the 24
//   turns about the vertical (`orient`, 10 degrees, its symmetry a 15-degree turn about the piece's own axis that
//   stands upright there), each of them a pose resting square on the stand, and welds the piece. A piece carried a few
//   degrees off its steps goes in squared, as it must: a plain mirror 3 degrees off throws the beam 30 cm aside at 3 m,
//   and a reflector whose corner leans a degree throws its return 10 cm up or down. Both pieces go only into seats
//   (seatsOnly): the sockets, or back where they lay on the bench, as they lay. Welded, a seated piece cannot be
//   nudged along the stand: seated to rest, a reflector standing in the middle socket would walk 1.8 cm a nudge, and
//   its return twice as far, onto a side cell in five.
// - Turned two steps (30 degrees), the reflector standing in a side socket loses the beam, on its own side wall or off
//   one plate 30 degrees aside; laid and turned a step, it throws its return 30 degrees aside.
// - The middle socket stands 1 cm off the beam. With the beam on the corner line itself the ray would meet both
//   plates and the back panel at once, and stop there or come back as the rounding fell; 1 cm off, it comes back 2 cm
//   beside itself, into the lamp, every time.
// - The core builds the lamp's and the photocell's posts down to the floor, and a beam striking a receiver's post
//   lights it as its disc does: so the box stands on the floor and both posts are inside it, the lamp standing 9 cm out
//   of its face and the photocell's disc 1.5 cm, and a wrong return meets brass.
// - Every beam runs level, 1.0 or 1.3 m up: every seat holds the plain mirror's glass upright, and the reflector
//   returns a beam level or sends it off one plate straight up or down. The bench is 45 cm high, so the pieces on it
//   stand below every beam, and nothing reflects off them there.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

// --- The brass box against the far wall (x = -3): its face, the lamp's beam and the photocell's three places.
const FACE_X = -2.7; // the box's face
const BEAM = 1.0; // the beam's height
const BOX_HALF_WIDTH = 0.55, BOX_TOP = 1.6;
const CELL_AWAY = 0.3; // the photocell's middle stands this far from the lamp's
// The lamp and the photocell stand out of the face, their posts (which the core builds down to the floor) inside it.
const LAMP_X = FACE_X - 0.05;
const CELL_X = FACE_X - 0.01;

// --- The stand across the room: its top, and the three sockets in a row across the beam.
const STAND_X = 0.4; // the sockets' line, where a seated piece's origin stands: 3.1 m from the box's face
const STAND_TOP = 0.9;
const SOCKET_GAP = 0.15;
// Left, middle and right as a player facing the box sees them. The middle one stands 1 cm off the beam, so that a
// reflector standing there meets the beam just beside its corner, never on the corner line itself.
const SOCKET_Z = [SOCKET_GAP, 0.01, -SOCKET_GAP];
const HALF = 0.25; // both pieces are 50 cm square across their faces, their origins in the middle of that square
const SEATED_Y = STAND_TOP + HALF;

// --- The low bench where both pieces start, below every beam.
const BENCH_TOP = 0.45;
const BENCH_X = -0.8, BENCH_Z = 1.65;
const TRAY_X = BENCH_X - 0.33, MIRROR_X = BENCH_X + 0.36;

const WOOD = '#9a6b45', DARK_WOOD = '#6e4a30', BRASS = '#c9a54a', DARK = '#3b3346', LAMP_GLASS = '#f4dc8a';
const WALL = 0.02; // the reflector's wooden walls
const PLATE = 0.01; // a mirror plate's thickness

interface Variant {
  /** Where the photocell stands: left or right of the lamp as a player facing the box sees it, or above it. */
  cell: 'left' | 'right' | 'above';
}

const CELL_AT: Record<Variant['cell'], Vec3> = {
  left: [CELL_X, BEAM, CELL_AWAY],
  right: [CELL_X, BEAM, -CELL_AWAY],
  above: [CELL_X, BEAM + CELL_AWAY, 0],
};

/** Each variant's answer: the reflector into this socket, turned so (standing, or laid on its side). */
const ANSWER: Record<Variant['cell'], { socket: number; rot: Vec3 }> = {
  left: { socket: 0, rot: [0, 0, 0] },
  right: { socket: 2, rot: [0, 0, 0] },
  above: { socket: 1, rot: [90, 0, 0] },
};

/**
 * The reflector: a wooden box 50 cm square and 27 cm deep, open on its face (local -x), with two mirror plates inside
 * meeting at a right angle down the middle of its back. The corner is its origin.
 */
function reflectorParts(): PartDef[] {
  const inside = 2 * (HALF - WALL);
  const parts: PartDef[] = [
    part.box([WALL, 2 * HALF, 2 * HALF], { at: [WALL / 2, 0, 0], color: WOOD }),
    part.box([HALF, WALL, 2 * HALF], { at: [-HALF / 2, -HALF + WALL / 2, 0], color: WOOD }),
    part.box([HALF, WALL, 2 * HALF], { at: [-HALF / 2, HALF - WALL / 2, 0], color: WOOD }),
    part.box([HALF, inside, WALL], { at: [-HALF / 2, 0, HALF - WALL / 2], color: WOOD }),
    part.box([HALF, inside, WALL], { at: [-HALF / 2, 0, -HALF + WALL / 2], color: WOOD }),
  ];
  // Each plate runs from the corner out to the box's front corner on its side, its silvered face in the plane through
  // the corner, its thickness behind.
  const plateLength = (HALF - WALL) * Math.SQRT2;
  for (const side of [1, -1]) {
    const along: Vec3 = [-Math.SQRT1_2, 0, side * Math.SQRT1_2];
    const behind: Vec3 = [Math.SQRT1_2, 0, side * Math.SQRT1_2];
    parts.push(part.box([PLATE, inside, plateLength], {
      at: [along[0] * plateLength / 2 + behind[0] * PLATE / 2, 0, along[2] * plateLength / 2 + behind[2] * PLATE / 2],
      rot: [0, -side * 45, 0], mirror: true,
    }));
  }
  return parts;
}

/**
 * The plain mirror: a pane 46 cm square in a wooden frame 50 cm square, its face (local -x) through the origin, on a
 * foot that runs back 20 cm under it, with a bracket each side.
 */
function mirrorParts(): PartDef[] {
  const glass = 2 * (HALF - WALL);
  return [
    part.box([0.012, glass, glass], { at: [0.006, 0, 0], mirror: true }),
    part.box([0.02, 2 * HALF, 2 * HALF], { at: [0.022, 0, 0], color: WOOD }),
    part.box([0.02, WALL, 2 * HALF], { at: [0.002, HALF - WALL / 2, 0], color: DARK_WOOD }),
    part.box([0.02, WALL, 2 * HALF], { at: [0.002, -HALF + WALL / 2, 0], color: DARK_WOOD }),
    part.box([0.02, glass, WALL], { at: [0.002, 0, HALF - WALL / 2], color: DARK_WOOD }),
    part.box([0.02, glass, WALL], { at: [0.002, 0, -HALF + WALL / 2], color: DARK_WOOD }),
    part.box([0.2, 0.02, 2 * HALF], { at: [0.132, -HALF + 0.01, 0], color: DARK_WOOD }),
    part.wedge([0.2, 0.28, 0.02], { at: [0.132, -HALF + 0.16, HALF - 0.01], color: DARK_WOOD }),
    part.wedge([0.2, 0.28, 0.02], { at: [0.132, -HALF + 0.16, -HALF + 0.01], color: DARK_WOOD }),
  ];
}

export default defineRoom<Variant>({
  id: 'electric-eye',
  number: 213,
  title: 'Electric eye',
  group: 'Light and mirrors',
  abilities: ['spatial-cognition'],
  goal: 'Light the photocell.',
  notes: 'The lamp\'s beam reflects off mirror glass and stops at anything else. Each socket on the stand takes either '
    + 'piece, standing or laid on its side, turned any of the 15-degree steps round, and squares it there.',
  palette: 'twilight',
  size: [6, 3, 5],
  spawn: { at: [2.5, -1.0], look: [-1.2, 0.85, 0.45] },
  variants: [{ cell: 'left' }, { cell: 'right' }, { cell: 'above' }],
  solution: (v): SolutionStep[] => {
    const { socket, rot } = ANSWER[v.cell];
    return [
      { take: 'reflector' },
      { put: 'reflector', at: [STAND_X, STAND_TOP, SOCKET_Z[socket]], rot },
    ];
  },
  build(r, v) {
    // The brass box, floor to 1.6 m against the far wall, with the lamp and the photocell set in its face: the lamp
    // in a dark bezel, the photocell in a dark ring. Both are drawn only, so a beam meets the lamp or the cell itself.
    const boxDepth = 3 + FACE_X;
    const [, cellY, cellZ] = CELL_AT[v.cell];
    r.body({
      at: [FACE_X - boxDepth / 2, BOX_TOP / 2, 0], fixed: true,
      parts: [
        part.box([boxDepth, BOX_TOP, 2 * BOX_HALF_WIDTH], { color: BRASS }),
        part.box([boxDepth + 0.03, 0.04, 2 * BOX_HALF_WIDTH + 0.04], { at: [0.015, BOX_TOP / 2 + 0.02, 0], color: DARK }),
        part.cylinder(0.125, 0.03, {
          at: [boxDepth / 2 + 0.015, BEAM - BOX_TOP / 2, 0], rot: [0, 0, 90], color: DARK, visualOnly: true,
        }),
        part.cylinder(0.15, 0.012, {
          at: [boxDepth / 2 + 0.006, cellY - BOX_TOP / 2, cellZ], rot: [0, 0, 90], color: DARK, visualOnly: true,
        }),
      ],
    });
    r.emitter({ at: [LAMP_X, BEAM, 0], dir: [1, 0, 0], color: LAMP_GLASS });
    const cell = r.receiver({ name: 'photocell', at: CELL_AT[v.cell], facing: [1, 0, 0] });

    // The stand: a table across the room, the three sockets along its top, brass discs each a seat's foot.
    const legs: PartDef[] = [];
    const legHeight = STAND_TOP - 0.04;
    for (const legX of [-0.32, 0.32]) for (const legZ of [-0.48, 0.48]) {
      legs.push(part.box([0.05, legHeight, 0.05], { at: [legX, legHeight / 2 - STAND_TOP + 0.02, legZ], color: DARK_WOOD }));
    }
    const socketDiscs: PartDef[] = SOCKET_Z.map((socketZ) =>
      part.cylinder(0.04, 0.006, { at: [0, 0.0215, socketZ], color: BRASS, visualOnly: true }));
    const stand = r.body({
      at: [STAND_X, STAND_TOP - 0.02, 0], fixed: true,
      parts: [part.box([0.74, 0.04, 1.06], { color: WOOD }), ...legs, ...socketDiscs],
    });

    // The pieces, on the low bench: the reflector on its back in a tray, opening up; the plain mirror on its foot,
    // facing the middle of the room.
    const reflector = r.body({
      name: 'reflector', at: [TRAY_X, BENCH_TOP + 0.01 + WALL, BENCH_Z], rot: [0, 0, -90], mass: 3,
      carry: true, seatsOnly: true, parts: reflectorParts(),
    });
    const mirror = r.body({
      name: 'plain mirror', at: [MIRROR_X, BENCH_TOP + HALF, BENCH_Z], rot: [0, -90, 0], mass: 2,
      carry: true, seatsOnly: true, parts: mirrorParts(),
    });
    const bench = r.body({
      at: [BENCH_X, BENCH_TOP - 0.02, BENCH_Z], fixed: true,
      parts: [
        part.box([1.4, 0.04, 0.62], { color: WOOD }),
        part.box([0.05, BENCH_TOP - 0.04, 0.5], { at: [-0.62, -BENCH_TOP / 2, 0], color: DARK_WOOD }),
        part.box([0.05, BENCH_TOP - 0.04, 0.5], { at: [0.62, -BENCH_TOP / 2, 0], color: DARK_WOOD }),
        part.box([0.6, 0.01, 0.58], { at: [TRAY_X - BENCH_X, 0.025, 0], color: DARK_WOOD }),
      ],
    });
    r.seat({
      name: 'tray', body: bench, at: [TRAY_X, BENCH_TOP + 0.01 + WALL, BENCH_Z], rot: [0, 0, -90],
      accepts: [reflector], attach: 'weld', holding: reflector,
    });
    r.seat({
      name: 'bench', body: bench, at: [MIRROR_X, BENCH_TOP + HALF, BENCH_Z], rot: [0, -90, 0],
      accepts: [mirror], attach: 'weld', holding: mirror,
    });

    // Each socket takes a piece resting square on the stand over it, at any of the 15-degree turns round: standing
    // (the reflector either way up), or laid on either side. The turn round is about the piece's own axis that stands
    // upright: its y standing, its z laid.
    SOCKET_Z.forEach((socketZ, index) => {
      const at: Vec3 = [STAND_X, SEATED_Y, socketZ];
      r.seat({
        name: `socket ${index + 1} reflector standing`, body: stand, at, accepts: [reflector], attach: 'weld',
        orient: { tolerance: 10, symmetry: [[0, 15, 0], [180, 0, 0]] },
      });
      r.seat({
        name: `socket ${index + 1} mirror standing`, body: stand, at, accepts: [mirror], attach: 'weld',
        orient: { tolerance: 10, symmetry: [[0, 15, 0]] },
      });
      r.seat({
        name: `socket ${index + 1} laid`, body: stand, at, rot: [90, 0, 0], accepts: [reflector, mirror], attach: 'weld',
        orient: { tolerance: 10, symmetry: [[0, 0, 15], [180, 0, 0]] },
      });
    });

    r.goal(cell.lit);
  },
});
