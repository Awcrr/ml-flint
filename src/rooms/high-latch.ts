//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// High latch: the inside of a barn, its end wall boarded, a big door hung from a track across a doorway in it, and six
// wooden crates of assorted heights standing in square bays marked out on the floor. The door is held shut by a latch
// high up at its left edge: an iron bar along the wall whose tooth drops into a catch on the door. Open the barn door.
// The robot is a body here (body.ts), with a reach of its own (`reach: { out: 0.9, up: 2.2 }`): it clicks, takes and
// puts only what comes within 0.9 m of the upright through its feet, from 5 cm below them to 2.2 m above them.
//
// The crux: the reach belongs to the body, and so does the step. From the floor the latch is too far (a person is told
// "Too far to reach", the room refuses it), so the robot must stand higher, near the door, on crates; and it steps up
// no more than 30 cm at a time, so the crates must make a stair, every rise within the step, whose top is high enough.
// Everything is built of boards 12.5 cm wide: the crates' sides, so that each crate's height is counted at a glance,
// and the door, so that the latch's is. The robot steps up two boards (25 cm) and never three (37.5 cm). Six crates do
// not make every height, so which crates, and which stack, is the answer, worked out by counting boards; and how high
// is enough is found by trying from the floor and from a pile, since nothing says how far the robot reaches: from a top
// n boards up its hand gets 2.21 + n / 8 m up.
//
// The trap: the tallest crate set under the latch, too tall to step onto from the floor and, alone, not high enough in
// every variant (7 boards where 8 are needed, 5 where 7 are, 4 where 6 are).
//
// Variants. The latch's height and the crates' heights, so a different stair answers each; six crates in all three.
// The latch is set half a board above the top that reaches it, so that a top of n boards reaches it with 6 cm to spare
// and one of n - 1 falls 6 cm short (latchHeight). Stairs are listed from the floor up, pile by pile:
//   v0  the latch 3.15 m up (a top of 8 boards, 1 m); crates 1, 2, 2, 4, 4, 7 boards. Crate 3 (2) | crate 5 (4) |
//       crate 2 on crate 4 (6) | crate 1 on crate 6 (8): every crate, the tray on the tallest.
//   v1  3.02 m (7 boards); crates 3, 3, 4, 1, 5, 4. Crate 4 (1) | crate 2 (3) | crate 5 (5) | crate 1 on crate 6 (7);
//       crate 3 spare.
//   v2  2.90 m (6 boards); crates 4, 4, 1, 2, 2, 4. Crate 4 (2) | crate 1 (4) | crate 5 on crate 2 (6); crates 3 and 6
//       spare.
// In each, the latch asks for the highest top the crates can climb to, and the stair is the variant's only one, by
// heights, that uses no crate it does not need (crates of one height swapped are the same stair). A stair with a spare
// pile in it climbs too, still the insight. A crate goes down only upright and square, in a bay or on another crate
// (see Other ways in, below), so no crate stands on its side, on edge or leaning, and those are all the stairs there
// are. Crates that went down any way would make more: a tray stood on its long edge holds as a step of four, even
// stepped onto 12 cm off its middle.
//
// No build opens two variants: of every way to share the six crates, by number, among piles (877 ways, any crate left
// out), none holds a stair to the latch in two variants, a stair being any of its piles whose heights, sorted, rise
// from the floor two boards at most at a time to the top the latch asks. A climb, by straight or diagonal steps between
// piles standing anywhere, can use only such piles, so no layout of one build, spares set anywhere beside, opens two
// variants; nor, then, does any answer, near miss of one, or answer on the way to another. A player tells the variants
// apart by looking (the crates' boards, the latch a board higher or lower on the door) or by trying (stepping up onto a
// crate or being held back, reaching or not). The goal, the notes, the room, the spots and the door are the same in all
// three.
//
// Why it is built so:
// 1. Crates of whole boards (1 to 7 of 12.5 cm), not of 20, 30 and 45 cm. The step is 30 cm (a top up to 31.1 cm over
//    what the robot stands on, body.ts), so a 30 cm crate steps from the floor and a 30 cm rise is within 1.1 cm of
//    refused. In boards every rise of an answer is 25 cm or less (6 cm inside) and the least refused 37.5 (6.4 over),
//    and a height can be counted; the boards are Loft steps', so a person who has climbed there knows them.
// 2. The latch 3.15, 3.02 and 2.90 m up, half a board over a top of 8, 7 and 6 boards: see above.
// 3. No plank. A board leaned as a ramp climbs at under 40 degrees any rise up to 64% of its length, so a plank long
//    enough to look like one (over 50 cm) bridges a rise over 30 cm that the crates' heights forbid: a way round the
//    stair, not a distractor. The tallest crate is the distractor, and the trap.
// The abilities: embodiment (the reach and the step are the body's), planning (which crates in which piles, built from
// the door out) and quantitative reasoning (heights counted in boards and summed).
//
// How it is built:
// - The barn's end wall is one fixed body of boards across the room, half a metre in front of the back wall, with a
//   doorway 1.8 m wide and 3.4 m high; beyond it the orchard is painted on the back wall (only drawn).
// - The door, 1.9 by 3.48 m and 40 kg, boards across, braced in a Z and hung from a track (both only drawn), is on a
//   clicked slide to the room, two stops 1.8 m apart (stiffness 3000, damping 1500, 400 N), its handle at its right
//   edge 1.1 m up; the goal is the door slid more than 1.4 m. The door spans every height, so it is in reach from
//   beside it on the floor and from the stair's top.
// - The latch bar is a body of its own, since the reach is held to the body a handle is on: 3 kg of iron, an arm 80 cm
//   long from the wall over the door's left edge, and a tooth 5 cm square hanging 8 cm from its right end, on a clicked
//   slide straight up, two stops 12 cm apart. The tooth sits between two iron cheeks on the door, a centimetre clear
//   each side, their tops a centimetre under the arm: the door's slide drives a cheek into the tooth and the bar's
//   slide holds it (clicked while latched, the door moves under 3 mm and stays shut); lifted, the tooth clears the
//   cheeks by 7 cm. The keeper the bar lifts in, on the wall, is only drawn. The tooth's underside, the bar's lowest
//   solid part, is the latch's height.
// - The crates are Loft steps': 50 cm square, whole boards high, heavy for their size (4 kg and 80 kg a metre of
//   height: 14 to 74 kg), friction 0.6, so the robot's push neither tips nor slides one it cannot step onto. Each has
//   its origin at the middle of its foot, and four iron cleats on its lid (only drawn).
// - The floor is marked out in bays by battens (only drawn), 13 across and 12 deep, 51.5 cm apart in rows out from the
//   door, but the two under the plants in the front corners (no rug, which the bays leave no room for): each bay is a
//   seat, and so is each crate's lid, between its cleats. The crates are `seatsOnly: 'strict'`, so a crate goes down
//   only into a bay or onto a lid, and a plain seat takes it only carried within 20 degrees of upright (at any quarter
//   turn about the upright; a 4-board crate, a cube, any face down) and sets it square. Aimed at the floor it goes into
//   the bay there; aimed tilted further, it stays in the hand ("wrong way round", or that it goes only in its place).
// - The stair stands in a row of bays out from the door under the tooth, the first 3 cm off the door's face, clear of
//   it as it slides. From the middle of the top pile the latch is 21 cm out, and still in reach from its front edge;
//   the pile before is two boards lower, out of reach by 19 cm.
// - The solution builds the stair from the door out, each crate taken from beside it (on the side toward the middle of
//   the room) and set down from beside the stair, then walks up a pile at a time, lifts the latch from the top and
//   slides the door. A player can make each of its puts, and the hints light each walk in turn.
//
// The robot's feet on the top pile stand 1.009, 0.884 and 0.759 m up, and the least `up` that reaches the latch from
// there is 2.138 m, 6.2 cm under the room's 2.2; from the floor under the latch it reaches nothing of the bar. The
// solutions take 14, 12 and 10 actions (30, 26 and 21 with the walks). No spot on the floor reaches the latch, and a
// click on the door while it is latched stalls on the tooth. From on top of the stair the room is two clicks.
//
// Other ways in. A crate that could go down any way would make a ramp leaned on the door: leaning 50 to 61 degrees, its
// room-side face is shallow enough to walk up and its top edge higher than the crate stands upright, and a 2-board
// crate pushed under its overhang keeps it from tipping back and is the first step; so leaned, v0's crate 6 and v2's
// crate 2 bring the latch within reach. A crate leaned on a tray or a 2-board crate and mounted from a 2-board prop
// climbs to b + B sin t + A cos t (b the base, A the face walked, B the crate's depth, t at least 50 degrees for a face
// of 40 or less, and b + B sin t within a step of the prop): 0.83 m for any crate tipped about its length on a tray
// (its end 50 cm square), 0.86 for one of 3 boards on its side on a 2-board crate, against stair tops of 0.75 (v2) and
// 0.875 (v1). Only latches above all of those, with stairs of five piles and seven crates, would do. So the crates go
// down only upright and square, in the bays or on each other (see How it is built): none can be set down tilted, on its
// side or on edge. A tray or a 2-board crate turned a quarter onto its edge or side is refused ("wrong way round"). A
// 7-board crate on a 4- or 2-board crate by the door drops square when the crate under it is taken. Leans are refused
// ("seats only", "wrong way round"). v2's heights are dealt 4, 4, 1, 2, 2, 4 among its crates so that no build opens
// two variants: dealt 1, 4, 4, 4, 2, 2, v1's column under the latch with its two 3-board crates swapped, and v1's spare
// in the bay beside the row-1 pile, would hold a stair in both v1 and v2. Of the 10,800 ways to deal v1's and v2's
// heights among the six crates, 288 leave no build holding a stair in two variants, and this one keeps v0's and v1's
// crates. No answer, nor any near miss of one by one edit, opens
// another. A top a board lower is 6.2 to 6.4 cm short, and no spot on the floor reaches. The door does not open
// latched. Nothing puts a crate high enough to lift the latch, and there is no foothold on the door, the track, the
// catch or the keeper. A crate carried 19.9 degrees off upright goes down square, at 20.5 it is refused. No crate tips
// when the robot walks into piles, pushes on them, or one is taken from under another. The robot's 150 N slides only a
// crate of 2 boards or less, and wherever it stands level with such a crate's foot, it steps up onto the crate rather
// than pushing it. Single crates on the floor creep while the robot leans on them (a 4-board crate 7.5 mm a second,
// v0's crate 6 1.5), and 2-board crates slide when a step up fails, all staying upright and flat. A pile with piles two
// boards or more taller on opposite sides of it cannot be stood on (54 cm needed between them, 53 given). No top stands
// off whole-board heights, and each variant's stair is unique by heights.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

/** Everything here is built of boards 12.5 cm wide: the crates' sides and the door, so a height can be counted. */
const BOARD = 0.125;
/** The crates' square footprint, four boards across. */
const CRATE = 0.5;
const SIZE: Vec3 = [7, 4.2, 7];
/** The robot's reach: an arm's length round the upright through its feet, and a hand 42 cm over its 1.78 m head. */
const REACH = { out: 0.9, up: 2.2 };
/** body.ts keeps the robot's feet this far clear of what it stands on. */
const FEET_GAP = 0.01;

/** The barn's end wall, across the room in front of its back wall: its middle, its thickness and its front face. */
const WALL_Z = -3.0, WALL_THICK = 0.12, WALL_FRONT = WALL_Z + WALL_THICK / 2;
/** The doorway through it, and the door that slides across it on a track, on the room's side of the wall. */
const DOORWAY = { left: -1.6, right: 0.2, height: 3.4 };
const DOOR = { width: 1.9, height: 3.48, thick: 0.06, foot: 0.02 };
const DOOR_X = (DOORWAY.left + DOORWAY.right) / 2, DOOR_Y = DOOR.foot + DOOR.height / 2;
const DOOR_Z = WALL_FRONT + 0.01 + DOOR.thick / 2, DOOR_FRONT = DOOR_Z + DOOR.thick / 2;
const DOOR_LEFT = DOOR_X - DOOR.width / 2;
/** How far the door slides to the right to open, and how far it must be slid for the goal. */
const DOOR_TRAVEL = 1.8, DOOR_OPEN = 1.4;

/** The latch: a bar along the door's left edge, its tooth down into a catch on the door, lifted on a slide. */
const BAR = { left: -2.3, right: DOOR_LEFT + 0.15, thick: 0.06, deep: 0.05, tooth: 0.05, drop: 0.08, lift: 0.12 };
const BAR_Z = DOOR_FRONT + 0.02 + BAR.deep / 2;
/** The catch's two cheeks on the door, either side of the tooth, a centimetre clear of it. */
const CHEEK = { wide: 0.04, clear: 0.01, out: 0.08 };

/**
 * The floor is laid out in square bays, a crate's width and a centimetre and a half more apart, in rows out from the
 * door: a crate goes down only square in a bay or square on another crate (seatsOnly: 'strict'), never tilted or loose.
 */
const BAY = CRATE + 0.015;
const STAIR_X = -1.6;
const bayX = (column: number) => Math.round((STAIR_X + column * BAY) * 1000) / 1000;
const pileZ = (row: number) => Math.round((DOOR_FRONT + 0.03 + CRATE / 2 + row * BAY) * 1000) / 1000;
/** The bays' columns and rows: from the left wall to the right, and from the door to the front wall. */
const BAY_COLUMNS = { first: -3, last: 9 }, BAY_ROWS = 12;
/** The stair goes in a row of bays out from the door under the latch. Where the robot stands beside it to set a crate. */
const BESIDE_STAIR_X = STAIR_X + 0.85;

/** The bays the six crates stand in when the room starts: three along the right wall, three across the front. */
const SPOT_BAYS: [number, number][] = [[8, 2], [8, 4], [8, 6], [6, 7], [3, 7], [0, 7]];
const SPOTS: [number, number][] = SPOT_BAYS.map(([column, row]) => [bayX(column), pileZ(row)]);
/** Where the robot stands to take each crate from its spot: on the side toward the middle of the room. */
const TAKE_FROM: [number, number][] = SPOTS.map(([x, z]) => (x > 2 ? [x - 0.62, z] : [x, z - 0.62]));

/**
 * A variant: how many boards high a top must be to reach the latch from it, the crates' heights in boards (crate 1 to
 * 6), and the stair that climbs to it, its piles from the door out, each pile's crates from the bottom up.
 */
interface Plan { need: number; heights: number[]; stair: number[][] }
const VARIANTS: Plan[] = [
  { need: 8, heights: [1, 2, 2, 4, 4, 7], stair: [[6, 1], [4, 2], [5], [3]] },
  { need: 7, heights: [3, 3, 4, 1, 5, 4], stair: [[6, 1], [5], [2], [4]] },
  { need: 6, heights: [4, 4, 1, 2, 2, 4], stair: [[2, 5], [1], [4]] },
];

/** The latch's underside: reached from a top `need` boards high with half a board to spare, and not from a board lower. */
const latchHeight = ({ need }: { need: number }) => FEET_GAP + REACH.up + (need - 0.5) * BOARD;

const WOOD = '#b98a57', SEAM = '#6b4a2c', BATTEN = '#8f6438', BARN = '#8e5a3c', DOOR_WOOD = '#a86f43', IRON = '#4f545c';
const SKY = '#cfe6f2', GRASS = '#9cc27a';
const crateName = (number: number) => `crate ${number}`;
/** A crate's mass (kg), heavy for its height: the robot's push neither slides nor tips one it cannot step onto. */
const crateMass = ({ boards }: { boards: number }) => 4 + 80 * boards * BOARD;

/**
 * A crate's parts, its origin at the middle of its foot: a solid box `boards` high, its sides boarded, battens up its
 * corners, and on its lid four corner cleats that a crate set on it sits square between (only drawn).
 */
function crateParts({ boards }: { boards: number }): PartDef[] {
  const height = boards * BOARD, half = CRATE / 2;
  const parts: PartDef[] = [part.box([CRATE, height, CRATE], { at: [0, height / 2, 0], color: WOOD })];
  for (let seam = 1; seam < boards; seam++) {
    const y = seam * BOARD;
    for (const side of [-1, 1]) {
      parts.push(part.box([CRATE, 0.006, 0.002], { at: [0, y, side * (half + 0.001)], color: SEAM, visualOnly: true, unlined: true }));
      parts.push(part.box([0.002, 0.006, CRATE], { at: [side * (half + 0.001), y, 0], color: SEAM, visualOnly: true, unlined: true }));
    }
  }
  for (const sideX of [-1, 1]) for (const sideZ of [-1, 1]) {
    parts.push(part.box([0.04, height, 0.04], { at: [sideX * (half - 0.015), height / 2, sideZ * (half - 0.015)], color: BATTEN, visualOnly: true }));
    for (const [alongX, alongZ] of [[0.1, 0.012], [0.012, 0.1]]) {
      parts.push(part.box([alongX, 0.012, alongZ], {
        at: [sideX * (half - alongX / 2), height + 0.006, sideZ * (half - alongZ / 2)], color: IRON, visualOnly: true,
      }));
    }
  }
  return parts;
}

export default defineRoom<Plan>({
  id: 'high-latch',
  number: 296,
  title: 'High latch',
  group: 'Tools and reach',
  abilities: ['embodiment', 'planning', 'quantitative-reasoning'],
  goal: 'Open the barn door.',
  notes: 'Your robot is solid here. It steps up onto a top no more than 30 cm above where it stands, and anything taller is in its way. It reaches only an arm\'s length round itself, and from a little below its feet to a little above its head. The crates are heavy, too heavy for it to shove aside. The door and the crates\' sides are built of boards 12.5 cm wide. A crate goes down only upright, square in a bay on the floor or square on another crate.',
  palette: 'orchard',
  size: SIZE,
  spawn: { at: [0.8, 3.1], look: [0.0, 0.8, -1.5] },
  dressing: { rug: false },
  body: true,
  reach: REACH,
  variants: VARIANTS,
  solution: (plan): SolutionStep[] => {
    const steps: SolutionStep[] = [];
    // The piles from the door outward, each crate in turn, the first on the floor and the rest on it: walked to, taken,
    // carried to beside the pile and set down.
    plan.stair.forEach((pile, index) => pile.forEach((number, onPile) => {
      steps.push({ walk: TAKE_FROM[number - 1] }, { take: crateName(number) }, { walk: [BESIDE_STAIR_X, pileZ(index)] });
      steps.push(onPile === 0 ? { put: crateName(number), at: [STAIR_X, 0, pileZ(index)] } : { put: crateName(number), on: crateName(pile[onPile - 1]) });
    }));
    // Then up the stair a pile at a time, the latch lifted from the top, and the door slid open.
    for (let index = plan.stair.length - 1; index >= 0; index--) steps.push({ walk: [STAIR_X, pileZ(index)] });
    steps.push({ click: 'latch', times: 1 }, { click: 'door', times: 1 });
    return steps;
  },
  build(r, plan) {
    const latchY = latchHeight({ need: plan.need });

    // The barn's end wall, boarded, with the doorway through it to the orchard beyond.
    const wallHeight = SIZE[1];
    const leftWidth = DOORWAY.left + SIZE[0] / 2, rightWidth = SIZE[0] / 2 - DOORWAY.right;
    const wallParts: PartDef[] = [
      part.box([leftWidth, wallHeight, WALL_THICK], { at: [-SIZE[0] / 2 + leftWidth / 2, wallHeight / 2, 0] }),
      part.box([rightWidth, wallHeight, WALL_THICK], { at: [DOORWAY.right + rightWidth / 2, wallHeight / 2, 0] }),
      part.box([DOORWAY.right - DOORWAY.left, wallHeight - DOORWAY.height, WALL_THICK], { at: [DOOR_X, (wallHeight + DOORWAY.height) / 2, 0] }),
    ];
    for (let x = -SIZE[0] / 2 + 0.25; x < SIZE[0] / 2; x += 0.25) {
      if (x > DOORWAY.left - 0.01 && x < DOORWAY.right + 0.01) continue;
      wallParts.push(part.box([0.006, wallHeight, 0.002], { at: [x, wallHeight / 2, WALL_THICK / 2 + 0.001], color: SEAM, visualOnly: true, unlined: true }));
    }
    r.body({ name: 'barn wall', at: [0, 0, WALL_Z], fixed: true, role: 'fixed', color: BARN, parts: wallParts });
    // The orchard beyond the doorway, painted on the back wall.
    r.body({
      name: 'orchard', at: [DOOR_X, 0, -SIZE[2] / 2 + 0.02], fixed: true,
      parts: [
        part.box([DOORWAY.right - DOORWAY.left + 0.6, 2.9, 0.01], { at: [0, 0.6 + 1.45, 0], color: SKY, visualOnly: true, unlined: true }),
        part.box([DOORWAY.right - DOORWAY.left + 0.6, 0.6, 0.01], { at: [0, 0.3, 0], color: GRASS, visualOnly: true, unlined: true }),
      ],
    });

    // The track the door hangs from, along the wall over the doorway and on to the right.
    r.body({
      name: 'track', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [part.box([DOOR.width + DOOR_TRAVEL + 0.3, 0.05, 0.04], { at: [DOOR_X + DOOR_TRAVEL / 2, DOOR.foot + DOOR.height + 0.06, DOOR_Z], visualOnly: true })],
    });

    // The door: boards across, braced in a Z, hung from two rollers; and the catch the latch's tooth drops into.
    const doorParts: PartDef[] = [part.box([DOOR.width, DOOR.height, DOOR.thick])];
    for (let seam = 1; seam * BOARD < DOOR.height; seam++) {
      doorParts.push(part.box([DOOR.width, 0.006, 0.002], { at: [0, -DOOR.height / 2 + seam * BOARD, DOOR.thick / 2 + 0.001], color: SEAM, visualOnly: true, unlined: true }));
    }
    for (const y of [-1.2, 1.2]) doorParts.push(part.box([DOOR.width - 0.1, 0.12, 0.025], { at: [0, y, DOOR.thick / 2 + 0.013], color: BATTEN, visualOnly: true }));
    doorParts.push(part.box([0.12, trig.hypot(DOOR.width - 0.2, 2.4), 0.024], { at: [0, 0, DOOR.thick / 2 + 0.012], rot: [0, 0, -trig.atan2(DOOR.width - 0.2, 2.4) * 180 / Math.PI], color: BATTEN, visualOnly: true }));
    for (const x of [-0.6, 0.6]) doorParts.push(part.cylinder(0.05, 0.03, { at: [x, DOOR.height / 2 + 0.06, 0], rot: [90, 0, 0], color: IRON, visualOnly: true }));
    const toothX = BAR.right - BAR.tooth / 2;
    for (const side of [-1, 1]) {
      const cheekX = toothX + side * (BAR.tooth / 2 + CHEEK.clear + CHEEK.wide / 2);
      doorParts.push(part.box([CHEEK.wide, BAR.drop + 0.01, CHEEK.out], {
        at: [cheekX - DOOR_X, latchY - 0.04 + (BAR.drop + 0.01) / 2 - DOOR_Y, DOOR.thick / 2 + CHEEK.out / 2], color: IRON,
      }));
    }
    const door = r.body({ name: 'door', at: [DOOR_X, DOOR_Y, DOOR_Z], mass: 40, role: 'worked', color: DOOR_WOOD, parts: doorParts });
    const slideOpen = r.slide(r.room, door, {
      at: [DOOR_X, DOOR_Y, DOOR_Z], axis: [1, 0, 0], stops: [0, DOOR_TRAVEL], stiffness: 3000, damping: 1500, maxForce: 400,
      handle: { name: 'door', at: [DOOR.width / 2 - 0.15, 1.1 - DOOR_Y, DOOR.thick / 2], normal: [0, 0, 1] },
    });

    // The latch bar: an arm along the wall and the door's edge, its tooth hanging from its right end into the catch.
    const barLength = BAR.right - BAR.left;
    const barMiddle: Vec3 = [(BAR.left + BAR.right) / 2, latchY + BAR.drop - 0.02 + BAR.thick / 2, BAR_Z];
    const bar = r.body({
      name: 'latch bar', at: barMiddle, mass: 3, role: 'worked', color: IRON,
      parts: [
        part.box([barLength, BAR.thick, BAR.deep]),
        part.box([BAR.tooth, BAR.drop, BAR.deep], { at: [barLength / 2 - BAR.tooth / 2, latchY + BAR.drop / 2 - barMiddle[1], 0] }),
      ],
    });
    r.slide(r.room, bar, {
      at: barMiddle, axis: [0, 1, 0], stops: [0, BAR.lift], stiffness: 3000, damping: 300, maxForce: 80,
      handle: { name: 'latch', at: [0.05, 0, BAR.deep / 2], normal: [0, 0, 1], along: [1, 0, 0] },
    });
    // The keeper on the wall the bar lifts in: only drawn, as the bar's slide holds it.
    r.body({
      name: 'keeper', at: [BAR.left + 0.2, barMiddle[1], 0], fixed: true, color: IRON,
      parts: [-1, 1].map((side) => part.box([0.03, BAR.thick + BAR.lift + 0.08, BAR_Z + BAR.deep / 2 + 0.01 - WALL_FRONT], {
        at: [side * 0.07, BAR.lift / 2, (WALL_FRONT + BAR_Z + BAR.deep / 2 + 0.01) / 2], visualOnly: true,
      })),
    });

    // The six crates, each standing in its bay, and on each crate's lid a place for another, square between its cleats.
    const crates = plan.heights.map((boards, index) => {
      const [x, z] = SPOTS[index];
      const crate = r.body({
        name: crateName(index + 1), at: [x, 0, z], mass: crateMass({ boards }), carry: true, seatsOnly: 'strict', role: 'loose',
        friction: 0.6, parts: crateParts({ boards }),
      });
      r.seat({ name: `on ${crateName(index + 1)}`, body: crate, at: [x, boards * BOARD, z] });
      return crate;
    });

    // The bays: a grid of battens on the floor, only drawn, and in each bay a place for a crate, but by the plants in the
    // front corners.
    const plants = [-1, 1].map((side) => [side * (SIZE[0] / 2 - 0.38), SIZE[2] / 2 - 0.38]);
    const rows = Array.from({ length: BAY_ROWS }, (_, row) => row);
    const columns = Array.from({ length: BAY_COLUMNS.last - BAY_COLUMNS.first + 1 }, (_, index) => BAY_COLUMNS.first + index);
    for (const column of columns) for (const row of rows) {
      const at: Vec3 = [bayX(column), 0, pileZ(row)];
      if (plants.some(([x, z]) => trig.hypot(at[0] - x, at[2] - z) < 0.5)) continue;
      const spot = SPOT_BAYS.findIndex(([spotColumn, spotRow]) => spotColumn === column && spotRow === row);
      r.seat({ name: `bay ${column},${row}`, at, ...(spot >= 0 && { holding: crates[spot] }) });
    }
    const near = { x: bayX(BAY_COLUMNS.first) - BAY / 2, z: pileZ(0) - BAY / 2 };
    const far = { x: bayX(BAY_COLUMNS.last) + BAY / 2, z: pileZ(BAY_ROWS - 1) + BAY / 2 };
    const battens: PartDef[] = [
      ...[...columns, BAY_COLUMNS.last + 1].map((column) => part.box([0.014, 0.003, far.z - near.z], {
        at: [bayX(column) - BAY / 2, 0.0015, (near.z + far.z) / 2], visualOnly: true, unlined: true,
      })),
      ...[...rows, BAY_ROWS].map((row) => part.box([far.x - near.x, 0.003, 0.014], {
        at: [(near.x + far.x) / 2, 0.0015, pileZ(row) - BAY / 2], visualOnly: true, unlined: true,
      })),
    ];
    r.body({ name: 'bays', at: [0, 0, 0], fixed: true, color: SEAM, parts: battens });

    r.goal((sim) => sim.jointPosition(slideOpen.id) > DOOR_OPEN);
  },
});
