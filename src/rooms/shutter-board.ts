//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shutter board: a pattern of four coloured pegs on a board behind glass, a shutter held up over it by a bolt, and
// across the room an empty board of the same shape behind a glass sash, with a tray of six pegs on a bench under it.
//
// The scene. On the back wall hangs the first board: a walnut plank 54 cm square with nine holes in three rows of
// three, 15 cm apart, and four coloured pegs fixed in four of them, behind a pane of glass held in two oak guides. Over
// the board, in the same guides, hangs an oak shutter (3 kg) with a hood along the back of its head, its foot resting
// on the end of a steel bolt that runs out through the right-hand guide; the bolt's T-handle sticks out to the right. A
// cable runs from the shutter's head up over a pulley under the ceiling, along the ceiling the length of the room and
// over a second pulley, down to the head of a glass sash (1.2 kg, framed in oak) standing in guides of its own in front
// of the second board on the front wall: the same plank, the same nine holes, empty. On a bench under the second board
// lies a walnut tray with six pegs standing in a row of holes: white, red, green, black, yellow and blue, left to right,
// in every variant. The goal: "Fill the second board with pegs to match the first."
//
// The crux: holding a spatial layout in mind. A click on the bolt draws it back 7 cm and the shutter
// drops 68 cm over the first board, pulling the sash up off the second; nothing raises the shutter again but the
// reset. The sash stands 8 mm off the second board's face, where a peg's head would be, so no peg goes into a hole
// until the shutter is down, and with the shutter down the pattern is gone: look first, remember the four colours and
// where each is, then draw the bolt, cross the room and fill the board. The box: that a pattern can be looked at again
// whenever it is wanted. The trap: drawing the bolt at once to see what it does (or to get at the holes); the board is
// then covered, and only the reset shows it again, which costs the time spent and every peg already moved.
// Distractors: six pegs for four holes, so two colours in the tray are not on the board, and
// which two changes with the variant; and five empty holes, which must stay empty.
//
// Variants: the layout of the four pegs, and which four colours, as row, column (row 0 the top, column 0 the left as
// seen from in front of the board):
//   v0  red 0,0   black 0,2   blue 1,2    yellow 2,1     (no green, no white)
//   v1  green 0,1 white 1,0   blue 2,0    red 2,2        (no yellow, no black)
//   v2  white 0,2 yellow 1,0  black 1,1   green 2,2      (no red, no blue)
// Each leaves out a different pair of colours, so any two share exactly two colours, and no colour stands in the same
// hole in two variants: one variant's layout differs from another's in every one of its four pegs (two colours swapped
// out, the two shared ones in other holes), never a near miss of it. The goal, the boards, the tray and its order, the shutter, the
// sash and the counts (four pegs shown, six in the tray, nine holes) are the same in all three. A variant is told apart
// by looking at the first board, which is the whole of the room's question.
//
// Choices:
// - The second board is square to the first, not turned. A turned board would do only if its own shape made
//   "match" unambiguous. A 3 by 3 grid turned a quarter or a half round is still a 3 by 3 grid on a wall: however its
//   outline is notched, a person copying "to match" can fairly copy it as it looks, and the room would then fail them on
//   a reading of the goal, not on their memory. So both boards hang upright, the same shape, each seen from in front of
//   itself, and matching as it looks and matching as the board has it are the same thing. Only the layout varies. A
//   mirror reading (the same side of the room rather than the same side of the board) is the one other, and is not one a
//   person copying a picture on the opposite wall takes.
// - The sash. With the second board open and the shutter falling only if the player drops it, a player could
//   copy the pattern walking back and forth and never drop it: the crux would be optional, met only by those who fell
//   into the trap. Here the shutter is the counterweight that lifts the glass off the second board, on a cable the player
//   can follow across the ceiling, so dropping it is how the board is opened, and remembering first is the answer.
// - The first board's pegs are fixed, and its glass keeps a peg from going into its empty holes,
//   which therefore have no seats: a hole behind glass takes nothing, and that can be seen.
// - The pegs are seat-only, strict: a peg goes into a hole in the second board or the tray and nowhere else, not even
//   the floor. On the floor (the default for a seat-only piece) the four pegs could be laid out in front of the first
//   board in its pattern before the shutter was dropped, a copy that needs no memory; on the bench or a sill, the same,
//   or a peg left under the shutter's foot to hold it up part way. With fifteen holes for six pegs a peg always has
//   somewhere to go, so this traps nothing.
// - The seats weld the peg in, rather than letting it rest: a peg resting in a hole in an upright
//   board is held only by its shaft in a hole the engine does not model, and falls out. Welded, it does not collide with
//   the board it is in, and stands square in its hole however it was carried (`orient: 'any'`: which way round a peg
//   goes into a hole is never in question).
// - The latch is a bolt on a clicked slide: the shutter's foot rests on its end, and a slide reads as a bolt drawn
//   back. It has two stops, so a second click sends it back in; by then it is 4 cm above the fallen shutter's head and
//   meets nothing. The shutter and the sash are on passive slides with no handle, so nothing clicks them, and nothing a
//   player can carry reaches them.
//
// Known:
// - An agent that keeps every frame it was shown in its context can look back at the open board after the shutter has
//   fallen: that is a fact about the harness, not the room. A person, or an agent shown only the current frame, cannot.
// - The tray can hold a little of the answer: before dropping the shutter, a player can stand the four colours wanted in
//   the tray's holes in the order they come on the board, the two others last, and so need remember only where the four
//   go. That still asks for the layout; it is in the record, not a shortcut.
// - Drawn back and pushed in again within a quarter second, before its end has come out from under the shutter's
//   corner, the bolt holds the shutter up as before; after that the shutter always falls the whole way (pushed back up
//   to 0.25 s after the click it stays; from 0.267 s, the next step, it falls all 68 cm, and so at every step after to
//   0.5 s). It cannot be caught part way.
// - Nothing is hidden: the four pegs are in plain view behind the glass from the start, and the room's notes say what
//   the bolt, the shutter and the sash do.
//
// How it is built. The shutter and the sash are the same size (62 cm square) and travel the same
// 68 cm, on passive slides with limits; one cable (r.cable, two points on each pulley) ties the shutter's head to the
// sash's, built taut with the shutter up and the sash down, so the sash rises exactly as far as the shutter falls. The
// shutter outweighs the sash by 1.8 kg, which its foot puts on the bolt while it is up and which holds it down once it
// has fallen. The bolt's slide is on the guides' body, so the bolt passes through its guide and keeper without
// colliding. The first board's pegs are parts of the board's body; the goal is nine checks, each hole of the second
// board holding the peg of the colour in that hole of the first, or nothing. Holes on the second board are numbered in
// its own frame: seen from in front of it, its left is +x, as the first board's left is -x.
// Once the shutter is down the first board's pegs are closed in on every side: the plank behind them, the guides either
// side, the sill under them, and in front the glass, which stops at a cap running from the wall over its head to its
// front face, the cap's top 2.1 cm under the fallen shutter's head. The shutter falls 5 mm in front of the glass, and
// its hood, a plank 1.5 cm thick from its back face to 5 mm off the wall, comes down to 6 mm over the cap and roofs that
// gap. All that is left open are the slots beside the shutter (8 mm, to the guides) and under its foot (11 mm, over the
// sill), and no straight line through either reaches a peg. The glass and the cap stop so low because the hood passes
// behind the shutter's plane as it falls; nothing else stands there.
//
// The room (v0; v1 and v2 the same but for where the pegs go). Left alone, the shutter sits on the bolt within half a
// millimetre of 1 mm down and the sash 4 to 5 mm off its stop, and both stay so (20 s). Before the bolt is drawn, a peg
// put at any hole of the second board is refused (blocked by the sash), and one put on the bench or the floor is
// refused (seats only); it goes back into a free hole in the tray. Clicked, the bolt clears the shutter's corner in
// about 0.25 s and the shutter falls 68 cm in about three quarters of a second, the sash rising as far, both at their
// stops 1.0 s after the click and still there 20 s later (the shutter 0.2 mm past its stop at most, the hood never on
// the cap); the bolt pushed back in then meets nothing, and the shutter stays down. Each solution (the bolt, then four
// takes and puts) opens its own variant and no other's. A player can make every put of each solution. Seen from the
// start, from in front of each board before and after the solution, and from the side of the fallen shutter, the four
// pegs read at a glance behind the glass, the cable can be followed from the shutter across the ceiling to the sash,
// and the fallen shutter, its hood and the guides hide the whole board.
//
// With the glass standing 2 cm over the fallen shutter's head (1.67 m), clear, 5 mm behind its back, and its cap
// running from the wall only to the glass's back, a camera close to the wall above the shutter looking down would see
// over the shutter's head, down the gap and through the glass onto the pegs' tops, and from one spot, turning only up
// or down would show each colour, its column and its row. So the hood, and the glass and its cap so low under it
// (above). With the shutter down, in every variant, no pose shows a pixel of a peg: with the robot anywhere up to the
// back wall; nor from a free camera with a 5 mm near plane in front of the shutter and over its hood, aimed at its
// edges. Also known, and left:
// - First person never sees a peg after the drop.
// - The bolt clicked back within 0.25 s keeps the shutter up and the sash down; from 0.267 s it falls the whole way,
//   never part way (above). An agent cannot click that fast, since the room settles after every token.
// - Nothing else holds the sash open or the shutter up. With the sash down, every put at and round the second board's
//   holes is refused (blocked); a peg put at the shutter's foot, the bolt, the first glass, its sill or the sash's
//   front is refused as blocked, and at the sash's head, the bench, the floor, the second sill or the cap as seats only.
// - The reset is a cheap second look (one action), but it puts every peg already placed back in the tray, so the four
//   must still be remembered at once.
// - Each solution opens its own variant and no other.

import { defineRoom, not, part, type BodyRef, type SeatRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

const WALL_Z = 2.75; // the back wall stands at -WALL_Z (the first board's), the front wall at +WALL_Z (the second's)
const CEILING = 3;

// The two boards: the same square plank, nine holes in three rows of three, the middle row BOARD_Y up.
const BOARD_SIDE = 0.54, BOARD_THICK = 0.03, BOARD_OFF_WALL = 0.01;
const BOARD_Y = 1.36;
const SPACING = 0.15; // between neighbouring holes
const HOLE_RADIUS = 0.014;
/** The face of the first board (facing +z), and of the second (facing -z). */
const FACE_A = -WALL_Z + BOARD_OFF_WALL + BOARD_THICK;
const FACE_B = WALL_Z - BOARD_OFF_WALL - BOARD_THICK;

// A peg: a shaft that goes into a hole, and a round head standing proud of the face. Its origin is where they meet,
// on the face of whatever it stands in; its axis is its own y.
const SHAFT_RADIUS = 0.011, SHAFT_LENGTH = 0.025, HEAD_RADIUS = 0.025, HEAD_LENGTH = 0.032, PEG_MASS = 0.05;

// The panels: the shutter over the first board and the glass sash over the second, the same size and travel, on one
// cable. Each is PANEL_SIDE square; the shutter starts with its foot SHUTTER_FOOT_UP high, over the board, and falls
// TRAVEL to cover it; the sash starts covering the second board and rises as far.
const PANEL_SIDE = 0.62, SHUTTER_THICK = 0.02, SASH_THICK = 0.01;
const TRAVEL = 0.68;
const PANEL_FOOT_DOWN = BOARD_Y - PANEL_SIDE / 2;
const SHUTTER_FOOT_UP = PANEL_FOOT_DOWN + TRAVEL;
const SHUTTER_MASS = 3, SASH_MASS = 1.2;
/** The glass over the first board stands just clear of its pegs' heads; the shutter falls just in front of it. */
const GLASS_A_Z = FACE_A + HEAD_LENGTH + 0.009;
const SHUTTER_Z = GLASS_A_Z + 0.003 + 0.008 + SHUTTER_THICK / 2;
/** The sash over the second board stands 8 mm off its face: a peg's head in any hole would be where the glass is. */
const SASH_Z = FACE_B - 0.008 - SASH_THICK / 2;
// The guides either side of each panel, and the sill under it.
const GUIDE_WIDTH = 0.03, GUIDE_GAP = 0.008;
const GUIDE_X = PANEL_SIDE / 2 + GUIDE_GAP + GUIDE_WIDTH / 2;
const GUIDE_FOOT = PANEL_FOOT_DOWN - 0.05, GUIDE_TOP = SHUTTER_FOOT_UP + PANEL_SIDE + 0.06;
/**
 * The hood: a plank along the back of the shutter's head, from its back face to HOOD_OFF_WALL short of the wall, which
 * roofs over the glass and the gap in front of it once the shutter is down.
 */
const HOOD_HEIGHT = 0.015, HOOD_OFF_WALL = 0.005;
const HOOD_DEPTH = SHUTTER_Z - SHUTTER_THICK / 2 - (-WALL_Z + HOOD_OFF_WALL);
/**
 * The glass over the first board stands from the sill to its cap, which runs from the wall over the glass's head to
 * its front, CAP_CLEAR under the fallen shutter's hood: so all of it is under the hood once the shutter is down.
 */
const CAP_THICK = 0.015, CAP_CLEAR = 0.006;
const GLASS_A_FRONT = GLASS_A_Z + 0.006;
const GLASS_A_TOP = PANEL_FOOT_DOWN + PANEL_SIDE - HOOD_HEIGHT - CAP_CLEAR - CAP_THICK;

// The bolt: a steel bar through the right guide (as seen from in front of the first board), its end under the
// shutter's foot. Clicked, it draws back BOLT_TRAVEL, clear of the shutter, and the shutter falls.
const BOLT_LENGTH = 0.16, BOLT_HEIGHT = 0.02, BOLT_DEPTH = 0.016, BOLT_UNDER = 0.04, BOLT_TRAVEL = 0.07;
const BOLT_AT: Vec3 = [PANEL_SIDE / 2 - BOLT_UNDER + BOLT_LENGTH / 2, SHUTTER_FOOT_UP - BOLT_HEIGHT / 2 - 0.001, SHUTTER_Z];

// The cable: from the shutter's head up over a pulley under the ceiling, along the ceiling and over another pulley down
// to the sash's head.
const PULLEY_RADIUS = 0.05, PULLEY_Y = CEILING - 0.2;

// The bench under the second board, and the tray of six pegs on it, in a row, their holes TRAY_SPACING apart.
const BENCH_TOP = 0.74, BENCH_DEPTH = 0.42, BENCH_LENGTH = 1.2;
const BENCH_Z = WALL_Z - BENCH_DEPTH / 2 - 0.02;
const TRAY_HEIGHT = 0.04, TRAY_SPACING = 0.085;
const TRAY_TOP = BENCH_TOP + TRAY_HEIGHT;
const TRAY_Z = BENCH_Z - 0.04;

type Colour = 'red' | 'blue' | 'green' | 'yellow' | 'white' | 'black';
const PAINT: Record<Colour, string> = {
  red: '#d6342a', blue: '#2b5fc9', green: '#2e9a48', yellow: '#f2c418', white: '#f7f5ef', black: '#232327',
};
/** The tray's pegs, left to right as seen from in front of the bench: the same in every variant. */
const TRAY_ORDER: readonly Colour[] = ['white', 'red', 'green', 'black', 'yellow', 'blue'];

/** A peg on a board: its hole, by row (0 the top) and column (0 the left, as seen from in front of that board). */
interface Shown { colour: Colour; row: number; column: number }
interface Variant { shown: readonly Shown[] }

const VARIANTS: readonly Variant[] = [
  { shown: [{ colour: 'red', row: 0, column: 0 }, { colour: 'black', row: 0, column: 2 }, { colour: 'blue', row: 1, column: 2 }, { colour: 'yellow', row: 2, column: 1 }] },
  { shown: [{ colour: 'green', row: 0, column: 1 }, { colour: 'white', row: 1, column: 0 }, { colour: 'blue', row: 2, column: 0 }, { colour: 'red', row: 2, column: 2 }] },
  { shown: [{ colour: 'white', row: 0, column: 2 }, { colour: 'yellow', row: 1, column: 0 }, { colour: 'black', row: 1, column: 1 }, { colour: 'green', row: 2, column: 2 }] },
];

const pegName = ({ colour }: { colour: Colour }): string => `${colour} peg`;
const holeHeight = ({ row }: { row: number }): number => BOARD_Y + (1 - row) * SPACING;
/** Seen from in front of the first board (looking at the back wall) its left is -x; from in front of the second, +x. */
const holeOnFirst = ({ row, column }: { row: number; column: number }): Vec3 => [(column - 1) * SPACING, holeHeight({ row }), FACE_A];
const holeOnSecond = ({ row, column }: { row: number; column: number }): Vec3 => [(1 - column) * SPACING, holeHeight({ row }), FACE_B];
const trayHole = ({ index }: { index: number }): Vec3 => [((TRAY_ORDER.length - 1) / 2 - index) * TRAY_SPACING, TRAY_TOP, TRAY_Z];

/**
 * A peg's solid parts, its origin where shaft meets head and its axis along its own +y; or, as parts of another body,
 * standing at `at` and turned a quarter round x by `rot` ([90, 0, 0]: its head toward +z).
 */
const pegParts = ({ at = [0, 0, 0], rot = [0, 0, 0], colour }: { at?: Vec3; rot?: Vec3; colour: Colour }): PartDef[] => {
  const quarterTurns = Math.round(rot[0] / 90);
  const alongAxis = (offset: number): Vec3 => quarterTurns === 0 ? [at[0], at[1] + offset, at[2]] : [at[0], at[1], at[2] + quarterTurns * offset];
  return [
    part.cylinder(SHAFT_RADIUS, SHAFT_LENGTH, { at: alongAxis(-SHAFT_LENGTH / 2), rot, color: PAINT[colour] }),
    part.cylinder(HEAD_RADIUS, HEAD_LENGTH, { at: alongAxis(HEAD_LENGTH / 2), rot, color: PAINT[colour] }),
  ];
};

/** The holes of a board, drawn as dark rounds on its face (facing `facing`, +1 or -1 along z). */
const holeMarks = ({ face, facing, xOf }: { face: number; facing: 1 | -1; xOf: (column: number) => number }): PartDef[] =>
  [0, 1, 2].flatMap((row) => [0, 1, 2].map((column) =>
    part.cylinder(HOLE_RADIUS, 0.004, { at: [xOf(column), holeHeight({ row }), face + facing * 0.001], rot: [90, 0, 0], color: '#3a2a1c', visualOnly: true, unlined: true })));

/** A board's plank, its bevelled border drawn on its face. */
const boardParts = ({ face, facing }: { face: number; facing: 1 | -1 }): PartDef[] => {
  const middle = face - facing * BOARD_THICK / 2, border = 0.025, lip = face + facing * 0.002;
  return [
    part.box([BOARD_SIDE, BOARD_SIDE, BOARD_THICK], { at: [0, BOARD_Y, middle] }),
    ...[-1, 1].map((side) => part.box([BOARD_SIDE, border, 0.004], { at: [0, BOARD_Y + side * (BOARD_SIDE - border) / 2, lip], color: '#7d5d3c', visualOnly: true })),
    ...[-1, 1].map((side) => part.box([border, BOARD_SIDE - 2 * border, 0.004], { at: [side * (BOARD_SIDE - border) / 2, BOARD_Y, lip], color: '#7d5d3c', visualOnly: true })),
  ];
};

/** The guides either side of a panel, from the wall out past its front, and the sill under its foot. */
const guideParts = ({ front }: { front: number }): PartDef[] => {
  const back = -WALL_Z, depth = front - back, middleZ = (front + back) / 2, height = GUIDE_TOP - GUIDE_FOOT;
  return [
    ...[-1, 1].map((side) => part.box([GUIDE_WIDTH, height, depth], { at: [side * GUIDE_X, (GUIDE_TOP + GUIDE_FOOT) / 2, middleZ] })),
    part.box([2 * GUIDE_X + GUIDE_WIDTH, 0.04, depth], { at: [0, GUIDE_FOOT + 0.02 - 0.001, middleZ] }),
  ];
};

export default defineRoom<Variant>({
  id: 'shutter-board',
  number: 248,
  title: 'Shutter board',
  group: 'Finding the way',
  abilities: ['spatial-cognition', 'memory'],
  goal: 'Fill the second board with pegs to match the first.',
  notes: 'The shutter over the board with pegs rests on a bolt; drawn back, the bolt lets it fall over the board, and its cable over the ceiling lifts the glass in front of the empty board. Nothing raises the shutter again but starting the room over. A peg goes only into a hole.',
  palette: 'sunroom',
  size: [5, CEILING, 2 * WALL_Z],
  spawn: { at: [0.8, -0.2], look: [0, 1.3, -WALL_Z] },
  variants: VARIANTS,
  solution: (variant = VARIANTS[0]): SolutionStep[] => [
    { click: 'bolt', times: 1 },
    ...variant.shown.flatMap((shown): SolutionStep[] => [
      { take: pegName(shown) },
      { put: pegName(shown), at: holeOnSecond(shown) },
    ]),
  ],
  build(r, variant = VARIANTS[0]) {
    const walnut = '#9a7650', oak = '#b8915f', steel = '#8b9299', iron = '#4b4f55';

    // The first board on the back wall, its four pegs fixed in their holes, behind a pane of glass held in the guides.
    r.body({
      name: 'first board', at: [0, 0, 0], fixed: true, color: walnut, parts: [
        ...boardParts({ face: FACE_A, facing: 1 }),
        ...holeMarks({ face: FACE_A, facing: 1, xOf: (column) => (column - 1) * SPACING }),
        ...variant.shown.flatMap((shown) => pegParts({ at: holeOnFirst(shown), rot: [90, 0, 0], colour: shown.colour })),
      ],
    });
    const guidesA = r.body({
      name: 'shutter guides', at: [0, 0, 0], fixed: true, color: oak, parts: [
        ...guideParts({ front: SHUTTER_Z + SHUTTER_THICK / 2 + 0.012 }),
        // The bolt's keeper, on the outside of the right guide.
        part.box([0.02, 0.05, 0.03], { at: [GUIDE_X + GUIDE_WIDTH / 2 + 0.01, BOLT_AT[1], SHUTTER_Z], color: iron }),
      ],
    });
    r.body({
      name: 'glass', at: [0, 0, 0], fixed: true, role: 'glass', parts: [
        part.box([2 * GUIDE_X - GUIDE_WIDTH, GLASS_A_TOP - GUIDE_FOOT - 0.04, 0.006], { at: [0, (GLASS_A_TOP + GUIDE_FOOT + 0.04) / 2, GLASS_A_Z + 0.003], clear: true }),
      ],
    });
    // A cap from the wall over the glass's head to its front, so nothing behind the glass is seen from above; once the
    // shutter is down its hood is over the cap, and the gap between the glass and the shutter is roofed.
    r.box({ name: 'cap', at: [0, GLASS_A_TOP + CAP_THICK / 2, (-WALL_Z + GLASS_A_FRONT) / 2], size: [2 * GUIDE_X - GUIDE_WIDTH, CAP_THICK, GLASS_A_FRONT + WALL_Z], fixed: true, color: oak });

    // The shutter: a plank in the guides, its foot on the bolt, the hood along the back of its head.
    const shutterAt: Vec3 = [0, SHUTTER_FOOT_UP + PANEL_SIDE / 2, SHUTTER_Z];
    const shutter = r.body({
      name: 'shutter', at: shutterAt, mass: SHUTTER_MASS, friction: 0, color: oak, parts: [
        part.box([PANEL_SIDE, PANEL_SIDE, SHUTTER_THICK]),
        part.box([PANEL_SIDE, HOOD_HEIGHT, HOOD_DEPTH], { at: [0, PANEL_SIDE / 2 - HOOD_HEIGHT / 2, -(SHUTTER_THICK + HOOD_DEPTH) / 2] }),
        ...[-1, 0, 1].map((offset) => part.box([PANEL_SIDE - 0.06, 0.02, 0.004], { at: [0, offset * PANEL_SIDE / 3.2, SHUTTER_THICK / 2 + 0.002], color: '#a88252', visualOnly: true })),
        part.box([0.05, 0.03, 0.02], { at: [0, PANEL_SIDE / 2 + 0.015, 0], color: iron }),
      ],
    });
    r.slide(r.room, shutter, { at: shutterAt, axis: [0, 1, 0], limits: [-TRAVEL, 0], friction: 2 });

    const bolt = r.body({
      name: 'bolt', at: BOLT_AT, mass: 0.3, friction: 0, color: steel, parts: [
        part.box([BOLT_LENGTH, BOLT_HEIGHT, BOLT_DEPTH]),
      ],
    });
    r.slide(guidesA, bolt, {
      at: BOLT_AT, axis: [1, 0, 0], stops: [0, BOLT_TRAVEL], maxForce: 60,
      handle: { name: 'bolt', at: [BOLT_LENGTH / 2 - 0.012, 0, BOLT_DEPTH / 2], normal: [0, 0, 1] },
    });

    // The second board on the front wall, empty, its glass sash down in front of it in guides of its own.
    const secondBoard = r.body({
      name: 'second board', at: [0, 0, 0], fixed: true, color: walnut, parts: [
        ...boardParts({ face: FACE_B, facing: -1 }),
        ...holeMarks({ face: FACE_B, facing: -1, xOf: (column) => (1 - column) * SPACING }),
      ],
    });
    r.body({
      name: 'sash guides', at: [0, 0, 0], fixed: true, color: oak,
      parts: guideParts({ front: -(SASH_Z - SASH_THICK / 2 - 0.012) }).map((guide) => ({ ...guide, at: [guide.at[0], guide.at[1], -guide.at[2]] as Vec3 })),
    });
    const sashAt: Vec3 = [0, PANEL_FOOT_DOWN + PANEL_SIDE / 2, SASH_Z];
    const sash = r.body({
      name: 'sash', at: sashAt, mass: SASH_MASS, friction: 0, role: 'glass', parts: [
        part.box([PANEL_SIDE, PANEL_SIDE, SASH_THICK], { clear: true }),
        ...[-1, 1].map((side) => part.box([PANEL_SIDE, 0.03, SASH_THICK + 0.004], { at: [0, side * (PANEL_SIDE / 2 - 0.015), 0], color: oak })),
        ...[-1, 1].map((side) => part.box([0.03, PANEL_SIDE - 0.06, SASH_THICK + 0.004], { at: [side * (PANEL_SIDE / 2 - 0.015), 0, 0], color: oak })),
        part.box([0.05, 0.03, 0.02], { at: [0, PANEL_SIDE / 2 + 0.015, 0], color: iron }),
      ],
    });
    r.slide(r.room, sash, { at: sashAt, axis: [0, 1, 0], limits: [0, TRAVEL], friction: 2 });

    // The two pulleys under the ceiling, each on a bracket, and the cable over them.
    for (const [z, toward] of [[SHUTTER_Z, 1], [SASH_Z, -1]] as const) {
      r.body({
        at: [0, 0, 0], fixed: true, color: iron, parts: [
          part.pulley(PULLEY_RADIUS, 0.03, { at: [0, PULLEY_Y, z + toward * PULLEY_RADIUS], rot: [0, 0, 90] }),
          ...[-1, 1].map((side) => part.box([0.01, CEILING - PULLEY_Y + 0.02, 0.04], { at: [side * 0.025, (CEILING + PULLEY_Y) / 2, z + toward * PULLEY_RADIUS] })),
        ],
      });
    }
    const top = PULLEY_Y + PULLEY_RADIUS;
    r.cable({
      name: 'cable', points: [
        [shutter, [0, shutterAt[1] + PANEL_SIDE / 2 + 0.03, SHUTTER_Z]],
        [null, [0, PULLEY_Y, SHUTTER_Z]],
        [null, [0, top, SHUTTER_Z + PULLEY_RADIUS]],
        [null, [0, top, SASH_Z - PULLEY_RADIUS]],
        [null, [0, PULLEY_Y, SASH_Z]],
        [sash, [0, sashAt[1] + PANEL_SIDE / 2 + 0.03, SASH_Z]],
      ],
    });

    // The bench under the second board, and the tray on it with the six pegs standing in its holes.
    r.body({
      name: 'bench', at: [0, 0, 0], fixed: true, color: oak, parts: [
        part.box([BENCH_LENGTH, 0.04, BENCH_DEPTH], { at: [0, BENCH_TOP - 0.02, BENCH_Z] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, BENCH_TOP - 0.04, 0.05], { at: [sideX * (BENCH_LENGTH / 2 - 0.05), (BENCH_TOP - 0.04) / 2, BENCH_Z + sideZ * (BENCH_DEPTH / 2 - 0.05)] }))),
      ],
    });
    const tray = r.body({
      name: 'tray', at: [0, 0, 0], fixed: true, color: walnut, parts: [
        part.box([TRAY_ORDER.length * TRAY_SPACING + 0.03, TRAY_HEIGHT, 0.09], { at: [0, BENCH_TOP + TRAY_HEIGHT / 2, TRAY_Z] }),
        ...TRAY_ORDER.map((_, index) => part.cylinder(HOLE_RADIUS + 0.002, 0.004, { at: [trayHole({ index })[0], TRAY_TOP + 0.001, TRAY_Z], color: '#3a2a1c', visualOnly: true, unlined: true })),
      ],
    });
    const pegs = new Map<Colour, BodyRef>();
    TRAY_ORDER.forEach((colour, index) => {
      pegs.set(colour, r.body({ name: pegName({ colour }), at: trayHole({ index }), mass: PEG_MASS, carry: true, seatsOnly: 'strict', friction: 0.6, parts: pegParts({ colour }) }));
    });
    const everyPeg = [...pegs.values()];
    TRAY_ORDER.forEach((colour, index) => r.seat({
      name: `tray hole ${index + 1}`, body: tray, at: trayHole({ index }), attach: 'weld', radius: 0.04, accepts: everyPeg, orient: 'any', holding: pegs.get(colour),
    }));

    // The second board's holes, each taking any peg, set in square to the board.
    const holes: SeatRef[][] = [0, 1, 2].map((row) => [0, 1, 2].map((column) => r.seat({
      name: `hole ${row + 1}-${column + 1}`, body: secondBoard, at: holeOnSecond({ row, column }), rot: [-90, 0, 0], attach: 'weld', radius: 0.07, accepts: everyPeg, orient: 'any',
    })));

    // The goal: each hole of the second board holds the peg of the colour in that hole of the first, and the rest are
    // empty.
    const wanted = ({ row, column }: { row: number; column: number }): Colour | undefined =>
      variant.shown.find((shown) => shown.row === row && shown.column === column)?.colour;
    const checks: Check[] = holes.flatMap((holesInRow, row) => holesInRow.map((hole, column) => {
      const colour = wanted({ row, column });
      return colour ? hole.holds(pegs.get(colour)) : not(hole.holds());
    }));
    r.goal(...checks);
  },
});
