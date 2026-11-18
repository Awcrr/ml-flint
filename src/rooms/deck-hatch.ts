//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Deck hatch: a ship's deck along the back of the room with a lozenge-shaped hatch in it, a hoist over the hatch, and
// a board wider than the hatch is across, to be lowered through it into a rack in the hold.
//
// The deck stands 87 cm up along the back wall, and 40 cm in from its front edge is the hatch: a lozenge with sides
// of 34 cm and corners of 76 and 104 degrees, so 53.6 cm corner to corner between its sharp corners and 41.9 between
// its blunt ones, framed by an oak coaming 8 cm high. Under the deck the hold is glazed in front, and on its floor
// under the hatch two chocks 10 cm tall leave a 5 cm slot square to the hull, running back from the glass, where the
// board's ghost stands on end. Over the hatch stands a hoist: two posts on the deck, a beam over them, and between them
// a carriage that a crank on its right end winds down a rack on the right post, 12 cm a click, eight clicks. From the
// carriage hangs a rod that a crank on its top turns 15 degrees a click, round and round, the crank's arm pointing
// along the jaws, with a clamp at its foot: two iron jaws 42 cm wide and 12 cm deep under a bar, along the hull as
// found. On two battens on the deck to the left lies the hatch board, pine, 45 cm wide, 60 long and 3 thick, flat. The
// clamp takes it only standing on end, its width along the jaws (a quarter tilt in the hand), and holds it 4 cm over
// the coaming. The pane in the hold's front is framed in oak, so its edges show.
//
// The crux: the longest straight line across an opening runs corner to corner. The board is wider than the lozenge
// is anywhere but along its long diagonal, so it goes down only turned corner to corner the long way, as a table goes
// through a doorway; below the deck, turned square to the hull, it drops into its slot. The box: a hatch is only as
// wide as its sides, so a board wider than they are cannot go down it whichever way it is turned. The trap: lowering
// the board as the clamp holds it, along the hull: a click brings it down 4 cm onto the coaming, its ends on the
// timbers, where it stops, and the hoist gives up and lifts it back; turned square to the hull, as the slot below
// runs, the same; and corner to corner the other way, between the blunt corners, which a player who has the idea but
// not the long line tries as readily, the board is still 3 cm too wide. Each shows at once and plainly: the board comes
// down across the hatch, too wide. Between tries it hangs clear of the coaming and turns freely over the hatch, so
// nothing finds the diagonal for the player: each turn is tried with its own click of the hoist. The second half,
// turning it square once it is below the deck, is the player's to see too: lowered on the diagonal the last click, the
// board lands on the chocks and the hoist gives up a click higher. Within the hatch the board cannot turn at all, and
// at the seventh click, clear of the deck and the chocks, it turns freely; raised there off the diagonal, its clamp
// meets the deck's underside and the hoist gives up back to the seventh.
//
// Variants: which way the lozenge's long diagonal runs, measured from the hull's line (left to right) round toward
// the back on the right, a left click of the rod's crank turning the jaws that way. v0 30 degrees: two left clicks,
// seven clicks of the hoist, four more left to square, one of the hoist. v1 60 degrees: four left, seven, two left,
// one. v2 135 degrees: three right, seven, three right, one. Sixteen actions each, with the take and the put. A player
// tells them apart by looking at the hatch, which way its sharp corners lie, best from the deck's edge; and by trying:
// at any other turn the board, lowered, comes down on the coaming and is lifted back, and the empty clamp's jaws come
// down onto the coaming in the fifth click and go back to the fourth. No answer opens another: the three turns stand
// 30, 75 and 75 degrees apart (the board's half turn being the same board), two, five and five clicks, and two, four
// and three clicks from the clamp's start; of the twelve turns the board and the empty clamp each go down only at the
// long diagonal's, in every version, so each version's answer, played on the others, brings the board down on the
// coaming at every click of the hoist and leaves it over the hatch. The turn to square, the slot and the goal are the
// same in all three.
//
// How it is built:
// - The deck round the lozenge is four convex hulls cut along the lines out from its corners, so the opening is the
//   lozenge exactly, drawn unlined so the deck reads as one; on them four coaming timbers mitred along the same lines.
// - Placing a piece checks only where it ends up, so the board is seatsOnly: it goes only into the clamp or back on its
//   battens, never down loose in the hold or in the slot, and getting it through the hatch happens on the hoist. The
//   jaws are 42 cm wide and 6 cm through, so the empty clamp too goes down only along the long diagonal (2 cm to
//   spare at either end); a player can lower it so, turn it square below the deck and put the board into it through
//   the hatch, a way in that needs the diagonal and the turn to square as the answer does.
// - The clamp's seat welds the board on, and takes it within 8 degrees of the clamp's turn or a half turn of it about
//   the board's length or end over end (a plain board, either face, either end up). Lying flat, the board fits only
//   after a quarter tilt in the hand.
// - At the hoist's seventh stop the board's foot hangs 5 cm over the chocks and the clamp's bar 3 cm under the deck,
//   so it turns freely there and nowhere else below the coaming; at the eighth its foot is 3 cm off the hold's floor,
//   7 cm down the slot. The goal wants it there within 3 cm and 4 degrees.
// - The hoist's slide (stiffness 30000, damping 2500, at most 110 N) lifts its 8 kg within 3 mm. The core has a
//   clicked part held back more than 0.4 of a click short of its stop give up after half a second, to the stop it
//   stands nearest, and one held closer push on. So every place a wrong turn stops the hoist lies a quarter to 0.42 of
//   a click past the stop it left: the board's foot meets the coaming 4 cm into the first click, and the hoist goes
//   back to the start; the empty clamp's jaws, 12 cm deep so their foot is 48 cm over the board's, meet it 4 cm into
//   the fifth and go back to the fourth; at the seventh stop the board's foot meets the chocks 5 cm into the eighth
//   click and the clamp's bar the deck's underside 3 cm into the sixth, and both go back to the seventh. Nothing is
//   ever left pressing on the hatch, so turning the clamp never drops the board into it or lifts it out. The coaming is
//   8 cm high to fit these: the board and clamp (63 cm), the deck and coaming (14 cm) and the 4 and 3 cm clearances
//   make the seven clicks to the turning stop. The crank is a pinion on the carriage that follows the slide through a
//   coupling and carries its handle, so it stalls with the carriage.
// - A board hung 8 cm over a coaming 4 cm high, in jaws 7 cm deep, would be held a third of a click short of its stop
//   at a wrong turn, where the core pushes on, so it would lie on the coaming with the hoist pressing; and a Shift
//   click there could catch its foot on the coaming 4 degrees short of the short diagonal, where single clicks would
//   not move it.
// - physics: { pgsIterations: 8 }. Brought down on the coaming or the chocks, the board loads a chain of joints,
//   gantry, carriage, rod and weld: at the engine's default the rod's foot swings up to 2.3 cm off its line and the
//   board twists a degree in the weld; with 8, under 0.3 cm and 0.06 degrees.
// - The board is slick (friction 0.05, the coaming 0.2) and the rod's motor stiff (2000 N·m a radian, at most 40):
//   after every click from every turn, single or Shift, either way, with the board over the hatch or at the seventh
//   stop, or the clamp empty over the hatch or down on the coaming, the clamp stands within 0.06 degrees of its stop.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const W = 4.4, H = 3.0, D = 4.4;
const BACK = -D / 2;
const HZ = -1.45; // the hatch's middle, on x = 0
const DECK_TOP = 0.87, DECK_UNDER = 0.81, COAMING = 0.08, COAMING_W = 0.05;
const COAMING_TOP = DECK_TOP + COAMING;
const DECK_FRONT = -1.05;
const HOLD_X = 0.8; // the hold runs this far either way under the deck
const GLASS = 0.012, PANE_FRAME = 0.04; // the glass in the hold's front, and how wide its frame's timbers are
const WELL = 0.36; // half the side of the square well in the deck that the hatch's frame fills

// The lozenge: sides 34 cm, its corners 76 and 104 degrees, so its long diagonal is 53.6 cm and its short one 41.9.
const SIDE = 0.34, ACUTE = (76 * Math.PI) / 180;
const HALF_LONG = SIDE * trig.cos(ACUTE / 2), HALF_SHORT = SIDE * trig.sin(ACUTE / 2);

// The board: 45 cm wide, 60 long, 3 thick. In the clamp it stands on end, its width along the jaws.
const BOARD: Vec3 = [0.45, 0.6, 0.03];
const BOARD_KG = 2.5;
const FOOT0 = COAMING_TOP + 0.04; // the board's foot, in the clamp as found: a third of a click over the coaming
const BOARD_Y0 = FOOT0 + BOARD[1] / 2;
const STEP = 0.12, LOWER_STOPS = 9; // the hoist: 12 cm a click, eight clicks down
const TURN_AT = 7; // the stop where the board hangs clear of the deck and the chocks
const FOOT_IN = FOOT0 - STEP * (LOWER_STOPS - 1);

// The clamp: jaws 42 cm wide either face of the board's top 12 cm, and a bar over them, on the foot of the rod.
const JAW_W = 0.42, JAW_DROP = 0.12, CHEEK = 0.015, BAR = 0.03;
const CARRIAGE_Y0 = 2.0, CARRIAGE_H = 0.08, CARRIAGE_D = 0.08;
const ROD_R = 0.02;
const POST_X = 0.62, POST_W = 0.06, POST_D = 0.1, BEAM_Y = 2.4;
const PINION_R = 0.045;

const CHOCK: Vec3 = [0.6, 0.1, 0.06], SLOT = 0.05;
const SLOT_TURN = 90; // the slot runs square to the hull
const REST_X = -1.25; // where the board lies on the deck

const OAK = '#a87b45', PINE = '#d9b77e', DECK = '#b48a5a', IRON = '#4b4a5c', PAINT = '#6a7f8c', STEEL = '#aab5ba';

interface Variant { longDiagonalTurn: number; clicks: number; toSquare: number }
// Which way the lozenge's long diagonal runs, degrees round from the hull's line (+x) toward the back; the clicks of the
// rod's crank that turn the jaws onto it from along the hull; and the clicks on from there to square, over the slot.
const VARIANTS: readonly Variant[] = [
  { longDiagonalTurn: 30, clicks: 2, toSquare: 4 },
  { longDiagonalTurn: 60, clicks: 4, toSquare: 2 },
  { longDiagonalTurn: -45, clicks: -3, toSquare: -3 },
];

const radians = (degrees: number) => (degrees * Math.PI) / 180;
type Flat = [number, number];
type PartOptions = NonNullable<Parameters<typeof part.box>[1]>;

/** A box spanning x, y and z (each from, to), in body coordinates. */
const slab = ({ x, y, z, ...options }: { x: Flat; y: Flat; z: Flat } & PartOptions): PartDef =>
  part.box([x[1] - x[0], y[1] - y[0], z[1] - z[0]], { ...options, at: [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2] });

/** A flat outline in (x, z), standing from `bottom` to `top`. */
const prism = ({ outline, bottom, top, ...options }: { outline: Flat[]; bottom: number; top: number } & PartOptions): PartDef =>
  part.hull([bottom, top].flatMap((height) => outline.map(([x, z]): Vec3 => [x, height, z])), options);

/**
 * The hatch's frame, in (x, z) about the hatch's middle: the deck round the lozenge, filling the square well WELL
 * either way, in four convex pieces cut by the lines out from the lozenge's corners along its diagonals, each lying
 * outside one side; and on them a coaming round the lozenge, four timbers mitred along the same lines.
 */
function frame({ longDiagonalTurn }: { longDiagonalTurn: number }): PartDef[] {
  const turn = radians(longDiagonalTurn);
  const alongLong: Flat = [trig.cos(turn), -trig.sin(turn)];
  const alongShort: Flat = [-trig.sin(turn), -trig.cos(turn)];
  const corners: Flat[] = [
    [HALF_LONG * alongLong[0], HALF_LONG * alongLong[1]], [HALF_SHORT * alongShort[0], HALF_SHORT * alongShort[1]],
    [-HALF_LONG * alongLong[0], -HALF_LONG * alongLong[1]], [-HALF_SHORT * alongShort[0], -HALF_SHORT * alongShort[1]],
  ];
  const bearing = ([x, z]: Flat) => trig.atan2(z, x);
  corners.sort((first, second) => bearing(first) - bearing(second));
  /** Where the line out from the middle at this bearing meets the well's edge. */
  const onWellEdge = (along: number): Flat => {
    const cos = trig.cos(along), sin = trig.sin(along), reach = WELL / Math.max(Math.abs(cos), Math.abs(sin));
    return [cos * reach, sin * reach];
  };
  const wellCorners = [45, 135, -135, -45].map(radians);
  const parts: PartDef[] = [];
  corners.forEach((corner, index) => {
    const nextCorner = corners[(index + 1) % corners.length];
    const fromBearing = bearing(corner);
    let toBearing = bearing(nextCorner);
    if (toBearing <= fromBearing) toBearing += 2 * Math.PI;
    const piece: Flat[] = [corner, nextCorner, onWellEdge(fromBearing), onWellEdge(toBearing)];
    for (const wellCorner of wellCorners) {
      for (const along of [wellCorner, wellCorner + 2 * Math.PI]) if (along > fromBearing && along < toBearing) piece.push(onWellEdge(along));
    }
    parts.push(prism({ outline: piece, bottom: DECK_UNDER, top: DECK_TOP, color: DECK, unlined: true }));
    // The coaming timber along this side, COAMING_W wide, its ends mitred along the diagonals.
    const sideLength = trig.hypot(nextCorner[0] - corner[0], nextCorner[1] - corner[1]);
    let outward: Flat = [(nextCorner[1] - corner[1]) / sideLength, -(nextCorner[0] - corner[0]) / sideLength];
    if (outward[0] * corner[0] + outward[1] * corner[1] < 0) outward = [-outward[0], -outward[1]];
    const outerCorner = (innerCorner: Flat): Flat => {
      const distance = trig.hypot(...innerCorner), away: Flat = [innerCorner[0] / distance, innerCorner[1] / distance];
      const run = COAMING_W / (away[0] * outward[0] + away[1] * outward[1]);
      return [innerCorner[0] + run * away[0], innerCorner[1] + run * away[1]];
    };
    parts.push(prism({ outline: [corner, nextCorner, outerCorner(nextCorner), outerCorner(corner)], bottom: DECK_TOP, top: COAMING_TOP, color: OAK }));
  });
  return parts;
}

export default defineRoom<Variant>({
  id: 'deck-hatch',
  number: 217,
  title: 'Deck hatch',
  group: 'Cranes and grippers',
  abilities: ['spatial-cognition'],
  goal: 'Stand the hatch board in its rack in the hold.',
  notes: 'The crank on the carriage winds it down its posts 12 cm a click, eight clicks, and back up; the crank on top of the rod turns the rod, and the clamp at its foot, 15 degrees a click, round and round. The clamp takes the board standing on end, its width along the jaws, and holds it fast. The board goes down only into the clamp or back onto its battens on the deck.',
  palette: 'harbour',
  size: [W, H, D],
  spawn: { at: [0.6, 0.35], look: [0, 1.3, HZ] },
  dressing: { rug: false, plants: false },
  physics: { pgsIterations: 8 },
  variants: VARIANTS,
  solution: ({ clicks, toSquare }): SolutionStep[] => [
    { take: 'board' },
    { put: 'board', at: [0, BOARD_Y0, HZ + BOARD[2] / 2], rot: [0, 0, 0] },
    { click: 'clamp', times: clicks },
    { click: 'hoist', times: TURN_AT },
    { click: 'clamp', times: toSquare },
    { click: 'hoist', times: 1 },
  ],
  build(r, { longDiagonalTurn }) {
    // The deck, along the back of the room at waist height, round a square well for the hatch's frame; under it the
    // hull's sides either side of the hold.
    const deckPlanks = { y: [DECK_UNDER, DECK_TOP] as Flat };
    const paneFrameDepth: Flat = [DECK_FRONT - GLASS - 0.02, DECK_FRONT];
    const wellX: Flat = [-WELL, WELL];
    r.body({
      name: 'deck', at: [0, 0, 0], fixed: true, color: DECK,
      parts: [
        slab({ ...deckPlanks, x: [-W / 2, -WELL], z: [BACK, DECK_FRONT] }),
        slab({ ...deckPlanks, x: [WELL, W / 2], z: [BACK, DECK_FRONT] }),
        slab({ ...deckPlanks, x: wellX, z: [BACK, HZ - WELL] }),
        slab({ ...deckPlanks, x: wellX, z: [HZ + WELL, DECK_FRONT] }),
        slab({ x: [-W / 2, -HOLD_X], y: [0, DECK_UNDER], z: [BACK, DECK_FRONT], color: OAK }),
        slab({ x: [HOLD_X, W / 2], y: [0, DECK_UNDER], z: [BACK, DECK_FRONT], color: OAK }),
        // The glass's frame, drawn only: a post at each side, a head under the deck and a sill, so its edges show.
        ...[-1, 1].map((side) => slab({ x: side < 0 ? [-HOLD_X, -HOLD_X + PANE_FRAME] : [HOLD_X - PANE_FRAME, HOLD_X], y: [0, DECK_UNDER], z: paneFrameDepth, color: OAK, visualOnly: true })),
        slab({ x: [-HOLD_X, HOLD_X], y: [DECK_UNDER - PANE_FRAME, DECK_UNDER], z: paneFrameDepth, color: OAK, visualOnly: true }),
        slab({ x: [-HOLD_X, HOLD_X], y: [0, PANE_FRAME], z: paneFrameDepth, color: OAK, visualOnly: true }),
      ],
    });
    // The hatch's frame, the lozenge through it, turned as the variant has it.
    r.body({ name: 'hatch', at: [0, 0, HZ], fixed: true, color: OAK, friction: 0.2, parts: frame({ longDiagonalTurn }) });
    // The hold's front, glazed.
    r.body({
      name: 'hold glass', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [slab({ x: [-HOLD_X, HOLD_X], y: [0, DECK_UNDER], z: [DECK_FRONT - GLASS, DECK_FRONT] })],
    });
    // The rack in the hold: two chocks on its floor, a slot between them square to the hull.
    r.body({
      name: 'chocks', at: [0, 0, HZ], rot: [0, SLOT_TURN, 0], fixed: true, color: OAK,
      parts: [-1, 1].map((side) => part.box(CHOCK, { at: [0, CHOCK[1] / 2, side * (SLOT / 2 + CHOCK[2] / 2)] })),
    });

    // The hoist: two posts on the deck either side of the hatch, a beam over them, and a carriage between them.
    const rackPitchX = POST_X - POST_W / 2 - 0.004; // the rack's pitch line, just inside the right post's inner face
    const postDepth: Flat = [-POST_D / 2, POST_D / 2];
    const gantry = r.body({
      name: 'gantry', at: [0, 0, HZ], fixed: true, color: PAINT,
      parts: [
        ...[-1, 1].map((side) => slab({ x: [side * POST_X - POST_W / 2, side * POST_X + POST_W / 2], y: [DECK_TOP, BEAM_Y], z: postDepth })),
        slab({ x: [-POST_X - POST_W, POST_X + POST_W], y: [BEAM_Y, BEAM_Y + 0.08], z: postDepth }),
        // The rack, on the front of the right post's inner edge.
        part.rack([BEAM_Y - DECK_TOP - 0.1, 0.012, 0.02], { at: [rackPitchX + 0.006, (BEAM_Y + DECK_TOP) / 2, POST_D / 2 + 0.01], rot: [0, 0, 90], visualOnly: true, color: STEEL, pitch: 0.02 }),
      ],
    });
    const carriage = r.body({
      name: 'carriage', at: [0, CARRIAGE_Y0, HZ], mass: 3, color: IRON,
      parts: [
        part.box([2 * (POST_X - POST_W / 2 - 0.01), CARRIAGE_H, CARRIAGE_D]),
        // Its shoes round the posts.
        ...[-1, 1].flatMap((side) => [-1, 1].map((face) => part.box([POST_W + 0.03, CARRIAGE_H + 0.02, 0.012], { at: [side * POST_X, 0, face * (POST_D / 2 + 0.006)], visualOnly: true }))),
      ],
    });
    const hoist = r.slide(gantry, carriage, {
      at: [0, CARRIAGE_Y0, HZ], axis: [0, 1, 0], stops: Array.from({ length: LOWER_STOPS }, (_, stop) => -stop * STEP), start: 0,
      stiffness: 30000, damping: 2500, maxForce: 110, handle: false,
    });
    // Its crank: a pinion on the carriage's right end, rolling down the rack.
    const pinionAt: Vec3 = [rackPitchX - PINION_R, CARRIAGE_Y0, HZ + POST_D / 2 + 0.01];
    const pinion = r.body({
      name: 'crank', at: pinionAt, mass: 0.5, color: STEEL,
      parts: [
        part.cylinder(0.015, 0.02, { rot: [90, 0, 0] }),
        part.gear(PINION_R, 0.02, 14, { rot: [90, 0, 0], visualOnly: true }),
        // Its axle back into the carriage.
        part.cylinder(0.012, 0.03, { at: [0, 0, -0.02], rot: [90, 0, 0], visualOnly: true, color: IRON }),
      ],
    });
    const pinionHinge = r.hinge(carriage, pinion, { at: pinionAt, axis: [0, 0, 1], friction: 0.5 });
    r.couple(hoist, pinionHinge, -1 / PINION_R);
    r.handle(pinion, hoist, { name: 'hoist', sign: 1, at: [0, 0, 0.012], normal: [0, 0, 1], look: 'crank' });

    // The rod, turning in the carriage, a crank on its top and the clamp at its foot.
    const clampTop = BOARD_Y0 + BOARD[1] / 2 + BAR;
    const rodTop = CARRIAGE_Y0 + CARRIAGE_H / 2 + 0.05;
    const rod = r.body({
      name: 'rod', at: [0, BOARD_Y0, HZ], mass: 2, color: STEEL,
      parts: [
        part.cylinder(ROD_R, rodTop - clampTop, { at: [0, (rodTop + clampTop) / 2 - BOARD_Y0, 0] }),
        // A collar under the carriage.
        part.cylinder(0.03, 0.02, { at: [0, CARRIAGE_Y0 - CARRIAGE_H / 2 - 0.01 - BOARD_Y0, 0], visualOnly: true, color: IRON }),
        part.box([JAW_W, BAR, 2 * CHEEK + BOARD[2]], { at: [0, BOARD[1] / 2 + BAR / 2, 0], color: IRON }),
        ...[-1, 1].map((face) => part.box([JAW_W, JAW_DROP, CHEEK], { at: [0, BOARD[1] / 2 - JAW_DROP / 2, face * (BOARD[2] / 2 + CHEEK / 2)], color: IRON })),
        // The jaws' bolts.
        ...[-1, 1].flatMap((side) => [-1, 1].map((face) => part.cylinder(0.008, 0.006, { at: [side * 0.15, BOARD[1] / 2 - JAW_DROP / 2, face * (BOARD[2] / 2 + CHEEK + 0.003)], rot: [90, 0, 0], visualOnly: true, color: STEEL }))),
      ],
    });
    r.hinge(carriage, rod, {
      at: [0, CARRIAGE_Y0, HZ], axis: [0, 1, 0], stops: Array.from({ length: 24 }, (_, stop) => radians(15 * stop)), wrap: true,
      stiffness: 2000, damping: 300, maxForce: 40,
      handle: { name: 'clamp', at: [0, rodTop - BOARD_Y0, 0], normal: [0, 1, 0], look: 'crank' },
    });

    // The board, lying flat on two battens on the deck, its length running back.
    const restAt: Vec3 = [REST_X, DECK_TOP + 0.02 + BOARD[2] / 2, HZ];
    r.body({
      name: 'battens', at: [REST_X, DECK_TOP, HZ], fixed: true, color: OAK,
      parts: [-1, 1].map((end) => part.box([0.5, 0.02, 0.05], { at: [0, 0.01, end * 0.2] })),
    });
    const board = r.body({
      name: 'board', at: restAt, rot: [90, 0, 0], mass: BOARD_KG, color: PINE, friction: 0.05, carry: true, seatsOnly: true,
      parts: [part.box(BOARD)],
    });
    r.seat({ name: 'deck rest', at: restAt, rot: [90, 0, 0], accepts: [board], holding: board });
    r.seat({
      name: 'clamp', body: rod, at: [0, BOARD_Y0, HZ], accepts: [board], attach: 'weld',
      orient: { tolerance: 8, symmetry: [[0, 180, 0], [180, 0, 0]] },
    });

    r.goal(r.outline(board, { at: [0, FOOT_IN + BOARD[1] / 2, HZ], rot: [0, SLOT_TURN, 0], horizontal: 0.03, vertical: 0.03, angle: 4 }));
  },
});
