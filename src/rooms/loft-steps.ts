//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Loft steps: a workshop with a loft along its back wall, a painted patch on its deck, and six wooden crates of assorted
// heights about the floor. The robot is a body here (body.ts), and must stand on the patch.
//
// Everything is built of boards 12.5 cm wide. The loft is a staging 80 cm deep along the whole back wall, boarded up
// its face from the floor to its deck: 8, 9 or 10 boards high (1.0, 1.125 or 1.25 m), by the variant. The patch is 2 m
// across the middle of the deck, kept 14 cm back from its front edge. The crates are 50 cm square, four boards across,
// and a whole number of boards high, their sides boarded so that a crate's height is counted at a glance: one board
// (a shallow tray) up to eight (a metre, as high as v0's loft). Crates 1 to 6 stand on the left far, middle and near
// and the right near, middle and far, none in the lane up the middle to the loft.
//
// The crux is the robot's step: it steps up onto a top no more than 30 cm above where it stands, so up two boards (25
// cm) and never three (37.5 cm). To stand on the loft it needs a stair whose every rise is two boards or less: the
// floor to the first pile, each pile to the next, the last to the loft. A loft is reached by a ladder or a lift, and
// here there is neither: the crates are the steps, set in a row against the loft, rising two boards at most each, and
// stacked where a height is missing. Six crates do not make every height, so which crates, and which stack, is the
// answer, worked out by counting boards.
//
// The variants change the loft's height and every crate's, so each has its own stair:
//   v0  loft 8; crates 2, 3, 3, 4, 7, 8 boards. Crate 1 (2) | crate 4 (4) | crate 3 on crate 2 (6) | loft.
//   v1  loft 9; crates 5, 7, 4, 8, 1, 1. Crate 6 on crate 5 (2) | crate 3 (4) | crate 1 (5) | crate 2 (7) | loft.
//   v2  loft 10; crates 3, 1, 8, 1, 4, 3. Crate 4 on crate 2 (2) | crate 5 (4) | crate 6 on crate 1 (6) | crate 3 (8)
//       | loft: every crate in the room.
// Each answer is its variant's only stair of upright crates that uses no crate it does not need. A stair with a spare
// pile on it climbs too (v0's crate 5 or 6 between its 6 and the loft, v1's crate 4 between its 7 and the loft), and so
// does one with a crate laid on its side, where it stands its width, four boards: v0's crate 5 or 6 for crate 4, v1's
// crate 4 for crate 3 (v2 has none). Those are other stairs, still the insight. What fails is a stair of single crates:
// in v0 the tall crates, the 8 level with the loft's deck and the 7 a board under it, are each within a step of the
// loft, but no single crate but the 7 stands within a step under either, and 2 | 4 | 7 is three boards up to the 7; in
// v1 and v2, which have no 2-board crate, a 1-board crate alone is a first step three boards under the 4. The trap, a
// stair right at the top and too high at its foot (v0's 4 | 3+3, or v2's 4 | 3+3 | 8), is refused at its first rise,
// four boards up.
//
// A player tells the variants apart by looking: the loft's face shows 8, 9 or 10 boards, and each crate its own; or by
// trying, walking into a crate and stepping up onto it or being held back. No answer opens another or lies on its way:
// the first pile of each is too tall to step onto in the others (v0's crate 1 stands 5 boards in v1 and 3 in v2; v1's
// crates 5 and 6 together 15 in v0 and 7 in v2; v2's crates 2 and 4 together 7 in v0 and 15 in v1), so the robot never
// gets onto any of its piles. Nor does any answer with one crate swapped for a spare one or turned onto its side open
// another variant. The goal, the notes, the room, the six spots and the patch are the same in all three.
//
// How it is built:
// - The step is body.ts's: a top at most 31.1 cm above the feet (STEP and its 1 cm gap). Every rise in the answers is
//   two boards, 6 cm inside that; the least rise that must be refused is three boards, 6.4 cm over it. So a crate a
//   centimetre off its neighbour, or a pile a few millimetres proud, changes nothing.
// - The crates are heavy for their size (4 kg and 80 kg a metre of height: 14 to 84 kg). Light crates (6 to 12 kg) are
//   shoved about by the robot walking into them, the tall ones tip over from a quarter to nearly half of 16 headings,
//   and a tall crate knocked over and wedged slanting on a 1-board crate against the loft's face is a slope the robot
//   walks up. Heavy, none tips when walked into from any of the 16; the 3- and 4-board crates (34 and 44 kg) still
//   creep about a centimetre a second while the robot leans on them, as the engine's solver lets a body creep under a
//   push of more than about half what its friction holds (54 kg and more stay put). Only a crate the robot cannot step
//   onto is ever pushed.
// - A pile in the stair holds the robot stepping onto its edge: a top crate set as much as 20 cm off its lower one,
//   toward the robot, is propped by the pile in front, and one 22 cm off sideways holds by itself.
// - A tall crate tilted part way and set down against the loft's face, within a centimetre of it, stands leaning as a
//   ramp under 40 degrees that the robot could walk up (the Sim's put sets it there); set further off it falls flat. A
//   player never leans one there: a player's put stands a piece only where it would stand firm, and a tilted crate on
//   the floor stands on one edge (Player.drop refuses it).
// - The loft is one fixed body from the floor to its deck, so nothing is set down or climbed under it. The patch, a
//   zone the robot's feet must be in, starts 14 cm behind the deck's front edge, so only feet on the deck count.
// - The six spots are spread so that from where the player starts every crate is in view and none stands behind
//   another; the room is 7 m deep to give them the room.
// - The solution builds the stair from the loft's face outwards, a centimetre between piles, then walks up it one pile
//   at a time and onto the patch. A player can make each of its puts, aimed from the floor.
// - The room has no handle to sweep and no outline to carry into.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

/** Everything here is built of boards 12.5 cm wide: the loft's face and the crates' sides, so a height can be counted. */
const BOARD = 0.125;
/** The crates' square footprint, four boards across. */
const CRATE = 0.5;
const SIZE: Vec3 = [6, 3.4, 7];
/** The loft: its front face's z, and its depth back to the wall. */
const LOFT_DEPTH = 0.8;
const LOFT_FRONT = -SIZE[2] / 2 + LOFT_DEPTH;
/** The loft's deck, the top board of its face. */
const DECK_THICK = 0.03;
/** The painted patch on the loft: across the middle, kept back from the loft's front edge. */
const PATCH: Vec3 = [2, 0.3, 0.56];
const PATCH_Z = -SIZE[2] / 2 + 0.1 + PATCH[2] / 2;
/** Where the six crates stand when the room starts, on the floor about the sides and the front. */
const SPOTS: [number, number][] = [[-0.95, -1.75], [-1.75, -0.8], [-1.8, 0.45], [1.8, 0.45], [1.75, -0.8], [0.95, -1.75]];
/** The stair's piles go down in a row out from the loft's face, a centimetre apart. */
const GAP = 0.01;
const pileZ = (k: number) => Math.round((LOFT_FRONT + GAP + CRATE / 2 + k * (CRATE + GAP)) * 1000) / 1000;

/**
 * A variant: how many boards high the loft stands, how many boards high each crate is (crate 1 to 6), and the stair
 * that climbs it, its piles from the floor up, each pile its crates bottom first.
 */
interface Plan { loft: number; heights: number[]; stair: number[][] }
const VARIANTS: Plan[] = [
  { loft: 8, heights: [2, 3, 3, 4, 7, 8], stair: [[1], [4], [2, 3]] },
  { loft: 9, heights: [5, 7, 4, 8, 1, 1], stair: [[5, 6], [3], [1], [2]] },
  { loft: 10, heights: [3, 1, 8, 1, 4, 3], stair: [[2, 4], [5], [1, 6], [3]] },
];

const WOOD = '#b98a57', SEAM = '#6b4a2c', BATTEN = '#8f6438', DECK = '#c9a46e', FACE = '#a8794a';
const crateName = (n: number) => `crate ${n}`;
/** A crate's mass (kg), heavy for its height: the robot's push can neither slide nor tip one it cannot step onto. */
const crateMass = (boards: number) => 4 + 80 * boards * BOARD;

/** A crate's parts: a solid box `boards` high, its sides boarded, with battens up its corners. */
function crateParts({ boards }: { boards: number }): PartDef[] {
  const height = boards * BOARD, half = CRATE / 2;
  const parts: PartDef[] = [part.box([CRATE, height, CRATE], { color: WOOD })];
  // The seams between its boards, round all four sides.
  for (let k = 1; k < boards; k++) {
    const y = -height / 2 + k * BOARD;
    for (const s of [-1, 1]) {
      parts.push(part.box([CRATE, 0.006, 0.002], { at: [0, y, s * (half + 0.001)], color: SEAM, visualOnly: true, unlined: true }));
      parts.push(part.box([0.002, 0.006, CRATE], { at: [s * (half + 0.001), y, 0], color: SEAM, visualOnly: true, unlined: true }));
    }
  }
  // Battens up its four corners.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    parts.push(part.box([0.04, height, 0.04], { at: [sx * (half - 0.015), 0, sz * (half - 0.015)], color: BATTEN, visualOnly: true }));
  }
  return parts;
}

export default defineRoom<Plan>({
  id: 'loft-steps',
  number: 235,
  title: 'Loft steps',
  group: 'Building and stacking',
  abilities: ['embodiment', 'quantitative-reasoning'],
  goal: 'Climb onto the loft and stand on its painted patch.',
  notes: 'Your robot is solid here. It steps up onto a top no more than 30 cm above where it stands, and anything taller is in its way. The crates are heavy, too heavy for it to shove aside. The loft\'s face and the crates\' sides are built of boards 12.5 cm wide. A crate set on another stands on it.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [0, 3.1], look: [0, 0.9, -3] },
  body: true,
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const steps: SolutionStep[] = [];
    // The piles from the loft's face outwards, each crate in turn, the first on the floor and the rest on it.
    [...v.stair].reverse().forEach((pile, k) => pile.forEach((n, i) => {
      steps.push({ take: crateName(n) });
      steps.push(i === 0 ? { put: crateName(n), at: [0, 0, pileZ(k)] } : { put: crateName(n), on: crateName(pile[i - 1]) });
    }));
    // Then up the stair a pile at a time, and onto the patch.
    for (let k = v.stair.length - 1; k >= 0; k--) steps.push({ walk: [0, pileZ(k)] });
    steps.push({ walk: [0, PATCH_Z] });
    return steps;
  },
  build(r, v) {
    const loftHeight = v.loft * BOARD;
    // The loft: a staging boarded up its face, from the floor to its deck, along the whole back wall.
    const face: PartDef[] = [];
    for (let k = 1; k < v.loft; k++) {
      face.push(part.box([SIZE[0], 0.008, 0.002], { at: [0, -loftHeight / 2 + k * BOARD, LOFT_DEPTH / 2 + 0.001], color: SEAM, visualOnly: true, unlined: true }));
    }
    r.body({
      name: 'loft', at: [0, loftHeight / 2, -SIZE[2] / 2 + LOFT_DEPTH / 2], fixed: true, role: 'fixed', color: FACE,
      parts: [
        part.box([SIZE[0], loftHeight - DECK_THICK, LOFT_DEPTH], { at: [0, -DECK_THICK / 2, 0] }),
        part.box([SIZE[0], DECK_THICK, LOFT_DEPTH], { at: [0, loftHeight / 2 - DECK_THICK / 2, 0], color: DECK }),
        ...face,
      ],
    });

    // The six crates, each standing on its spot.
    v.heights.forEach((boards, index) => {
      const [x, z] = SPOTS[index];
      const height = boards * BOARD;
      r.body({
        name: crateName(index + 1), at: [x, height / 2, z], mass: crateMass(boards), carry: true, role: 'loose', friction: 0.6,
        parts: crateParts({ boards }),
      });
    });

    r.goal(r.zone({ name: 'patch', at: [0, loftHeight + PATCH[1] / 2, PATCH_Z], size: PATCH }).robot);
  },
});
