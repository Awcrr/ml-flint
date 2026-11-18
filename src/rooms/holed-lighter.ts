//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Holed lighter: a model canal lighter afloat in a glass basin, one of its four corner compartments holed and flooded,
// so that it lists toward that side and trims toward that end. Float it level in its berth with six crates in its
// hold.
//
// The basin is 2.6 x 1.4 m inside, its water 40 cm deep, on a stone plinth beside a stone quay level with its rim at
// the bow end. Two timber piles stand in it off the lighter's stem and stern, each through an iron hoop on the lighter,
// so it rises, sinks and heels freely but stays in its berth. The lighter is 1.24 m long, 0.48 m wide and 36 cm deep
// outside, 70 kg with a 56 kg iron keel plate, and its deck is cut into five compartments: a wing compartment at each
// corner (39 x 21 cm, decked over: port bow, starboard bow, port stern, starboard stern) and the hold amidships (38 x
// 44 cm, open, its floor 21 cm up on a sealed void), with six crate seats in two rows of three square about its middle.
// On each wing deck stands a sea cock: a bronze cock on a pipe that comes in over the gunwale from an inlet under the
// water outside and goes down through the deck, its lever (the handle's arm) across the pipe, toward the hold, shut,
// and a quarter turn either way, along it, inboard or outboard, open; three stops, shut in the middle. Open, it lets the
// basin in or out until the water in its compartment stands as high as the water outside. Beside it a sounding float's
// red knob stands up out of the deck as far as the compartment's water is deep, so which compartments hold water shows
// from anywhere in the room. One wing compartment, the variant's, has a ragged hole in its side under the water: it
// stands flooded to the basin's level (13.3 litres), and the lighter lists 9.0 degrees toward that side and trims 4.0
// toward that end, its deck low at that corner and 3.9 cm higher in the water than its ghost. Its cock still works its
// pipe, which changes nothing while the hole stands open. A 5 kg trim weight runs on a rail across the aft deck, 7.5 cm
// a click from 15 cm to port to 15 cm to starboard, and starts amidships; a windlass as heavy stands as far forward.
// Six 2 kg crates stand on the quay. The ghost of the lighter floats level between the piles, as deep as the lighter
// floats with the crates in its hold and two diagonal compartments flooded.
//
// The crux is counter-flooding. A floating hull comes to rest level only when the weights it carries balance about its
// middle both ways, as on a lever, and it floats as deep as their total weight of water pushed aside. The holed
// compartment is full and stays full, as nothing in the room empties it (no pump, no bucket, no plug, and nothing on
// deck reaches the hole), so the only weight that balances it in list and trim at once is as much water in the
// compartment diagonally opposite: open that compartment's cock and it floods to the same level, and the lighter comes
// level (within 0.1 degree), 1.5 cm deeper and still 2.4 cm higher than the ghost; with the crates in the hold it floats
// at the ghost's draft. So damage control rights a listing ship: it lets more water in, on purpose, rather
// than pumping a compartment the sea refills.
//
// The box: water in a ship is the trouble, so you right it by getting water out, or by moving weight to its high side.
// The trap: shutting the holed compartment's cock, the obvious one, which changes nothing, open or shut, and running
// the trim weight to the high side, the decoy machine with its near-miss gradient: the list eases a visible step a
// click, from 9.0 degrees to 6.6 and 4.1, and the trim stays (4.0 to 3.8), the last stop still 5.5 degrees off level.
// Then the false insight, counter-flooding beside the hole: the other compartment at the holed end cancels the list and
// more than triples the trim (12.9 degrees, 16.4 with the crates in), and the other compartment on the holed side
// cancels the trim and doubles the list (18.8 degrees, 25.6 with the crates). A compartment once flooded cannot be
// emptied, so a wrong cock opened stays wrong till the reset. The key piece at work as something else: the crates go
// into seats square about the hold's middle, so loading them sinks the lighter 2.4 cm and rights nothing (alone, they
// take the list to 13.3 degrees and the trim to 5.4); they are what takes it down to the ghost's draft once it is
// level. The goal asks for the lighter within a quarter of a degree of level, its origin within 1.5 mm of the ghost's
// height and 8 cm of its place, and a crate in each seat.
//
// Variants: which corner is holed, and so which cock rights the lighter.
//   v0  the port bow holed: the crates in the hold and the starboard stern cock opened (13 actions)
//   v1  the starboard bow holed: the crates and the port stern cock
//   v2  the port stern holed: the crates and the starboard bow cock
// The starboard stern is holed in no variant. A player tells them apart by looking: the corner that sits low, the hole
// in that side under the water (on the near side in v1, round the back of the basin in v0 and v2), and that
// compartment's float standing up out of its deck. Or by trying: any other cock opened shows at once which way the
// lighter goes, and the holed one's shows nothing. No answer opens another: in each other variant a variant's cock is
// the other one at the holed end (v0's in v2 and v2's in v0: the trim, 16.4 to 16.5 degrees with the crates), the other
// one on the holed side (v0's in v1 and v1's in v0: the list, 25.6 degrees) or the holed compartment's own (v1's in v2
// and v2's in v1: no change, the crates' 14.3 degrees). The crates are the same in every variant and go in any order,
// before or after the cock; the goal, the notes, the four cocks, the four floats, the six crates and the trim weight
// are the same in all three.
//
// The answer's near misses. While its cock stands open the diagonal compartment's water follows the lighter's draft and
// heel, and once the cock is shut it keeps what it held: shut before all the crates are in, or while the trim weight
// stands off amidships, it holds anything from 9.9 to 15.0 litres where the answer's holds 12.8. A litre wrong tilts
// the lighter about 1.2 degrees, part of it in trim, which the trim weight, running across the deck, cannot take back.
// As the holed compartment settles after a crate goes in, the lighter swings through level and back, so a wider band
// would be held for the second the door asks by a fill well short of the answer's. The goal's quarter of a degree and
// 1.5 mm, which the answer meets within 0.1 degree and 0.1 mm, take only a fill within about a third of a litre (4 mm
// of water) of the answer's:
//   the right cock opened and shut again before the crates: 2.5 to 2.7 degrees; then the trim weight a click toward the
//     high side, 1.1 degrees and 4 mm high, the other way 5.5 to 5.6
//   the right cock opened and shut with each set of the crates in, none to five, 63 plans in each variant: 7 or 8 open
//     the room, the orders that leave its corner about as deep as all six crates do, the compartment holding 12.5 to
//     13.0 litres; the rest fail by 0.31 to 3.3 degrees (9.9 to 13.5 litres)
//   shut while the trim weight stood a click or two off amidships, the weight then brought back: 1.2 to 2.6 degrees
//   the trim weight a click off, the cock open: 4.5 to 4.6 degrees
//   five crates, the cock open: 0.3 to 3.7 degrees, 4 to 5 mm high and a seat empty
//   no crates: level, 2.4 cm high
//
// How it is built:
// - A tank's water is drawn as its box below the surface, through whatever stands in it, so every hollow of the lighter
//   below the waterline would show the basin's water standing in it, dry or flooded: glass tops over the compartments
//   could not show which held water. So the wing compartments are decked over, the hold's floor stands above the water
//   on a sealed void (solid to the water), and a float in each wing compartment shows its water instead.
// - The cocks' pipes and the hole's run out of sight: each from a port in the basin placed where the compartment's port
//   is when the room is built, 3 cm up inside the compartment, so the pipe has no length until the lighter moves, and
//   its short stub and flanges stay inside the decked compartment. The bronze pipe a player sees is drawn on the hull.
//   A cock is two pipes of 5 cm bore for each way it opens (the hole two), so a compartment fills and the lighter comes
//   to rest in 7 to 14 s after a click.
// - A cock opens a quarter turn either way, as a plug cock with no stop on its lever does, so that any click on a shut
//   cock opens it: a wrong cock touched is always opened (a one-way cock would refuse a click the wrong way,
//   harmlessly), and its compartment, once flooded, spoils the variant till the reset. The cargo is six crates of 2 kg,
//   which take 12 of the answer's 13 actions.
// - Each wing compartment's tank, and the hold's, runs on up past the deck to 60 cm, an unseen coaming. Where a wrong
//   trim takes a deck under the water, a tank only as tall as its deck would take the basin in over its rim and, its
//   cock open, run the water in by the cock and out over the rim without end, and the room would never come to rest.
//   The hold is a dry tank from its floor up so that, where a wrong trim takes that floor under the water outside, the
//   crates seated in it stand in no water: crates welded in their seats that the water lifted would push the whole
//   lighter sideways about a centimetre a second.
// - The lighter is built at its listed rest in each variant (where it comes to rest from level), its holed compartment
//   full and that float afloat, so it hardly moves when the room starts (1.5 mm and 0.1 degree in its first second).
// - Free, the lighter would creep: the trim weight's slide, loaded along its tilted rail, pushes it a tenth of a
//   millimetre a second at 4000 N/m (hence 100000 N/m), and on a hull tilted 15 degrees or more the levers and seated
//   crates push it a millimetre or two a second. The piles hold it within 3 cm either way and 2 degrees of yaw, so the
//   goal checks the deck's tilt itself, not the outline's attitude, which counts the yaw. The hoops are 6.5 cm clear of
//   the piles fore and aft, as a hull trimmed 17 degrees brings them that much nearer, and both are slick.
// - The lighter's linear damping is 4: at 1, in the worst wrong trims it creeps against its piles and the room never
//   comes to rest. A floating body's rest height depends on its damping (at 4 the lighter floats 3 mm higher than at
//   1), and the ghost's height is measured with it.
// - The windlass forward is as heavy as the trim weight aft, and the lever on every cock points toward the hold, so the
//   lighter is the same fore and aft and side to side, and the answer floats level to a tenth of a degree in all three.
//
// With the goal's words hidden, the ghost shows the lighter level and as deep as the crates take it, but not where the
// crates go: a crate stood on another weighs as much as one in its seat, so the lighter could look level in its ghost
// with a seat bare and the room shut, with no sign why. So each seat's place is painted on the hold's floor in the
// goal's colour, a little smaller than a crate, so that it shows until a crate stands in it; and the crates go down
// only into the seats or on the floor (seatsOnly), as a bare seat in the middle row hides behind its neighbours from
// where a player stands, so a crate stood on another could still pass. The six places are the same in every variant and
// say nothing of which cock.

import { defineRoom, part, type BodyRef, type PartOpts, type TankRef } from '../core/builder.ts';
import { add, quatFromEuler, quatMul, rotate, type Quat, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

type Corner = 'port bow' | 'starboard bow' | 'port stern' | 'starboard stern';
const CORNERS: readonly Corner[] = ['port bow', 'starboard bow', 'port stern', 'starboard stern'];
/** Which way each corner lies from the middle: along the hull (the bow toward +x) and across it (port toward -z). */
const SIGN: Record<Corner, [number, number]> = {
  'port bow': [1, -1], 'starboard bow': [1, 1], 'port stern': [-1, -1], 'starboard stern': [-1, 1],
};
const OPPOSITE: Record<Corner, Corner> = {
  'port bow': 'starboard stern', 'starboard bow': 'port stern', 'port stern': 'starboard bow', 'starboard stern': 'port bow',
};

/** A version of the room: which wing compartment is holed. */
interface Variant { holed: Corner }
const VARIANTS: readonly Variant[] = [{ holed: 'port bow' }, { holed: 'starboard bow' }, { holed: 'port stern' }];

// The basin: glass on a stone plinth, its water 40 cm deep.
const PLINTH = 0.3;
const GLASS = 0.02;
const BASIN_FLOOR = PLINTH + GLASS;
const BASIN: Vec3 = [2.6, 0.6, 1.4];
const BZ = -0.4; // the basin's middle line
const DEPTH = 0.4;

// The hull, in its own frame: its origin on the middle of its inner floor, the bow toward +x, port toward -z.
const L = 1.2; // inside
const B = 0.44;
const D = 0.34;
const T = 0.02; // its walls and floor
const DECK = 0.015;
const BULK = 0.2; // the bulkheads either side of the hold, their middles
const WING_LEN = L / 2 - BULK - T / 2; // 0.39
const WING_W = B / 2 - T / 2; // 0.21
/** The wing compartments' tanks and the hold's run on up past the deck to here (see the header). */
const TANK_TOP = 0.6;
const HOLD_FLOOR = 0.21; // on a sealed void, solid to the water
const HULL_MASS = 14;
const KEEL_MASS = 70 - HULL_MASS;
const TRIM_MASS = 5;
const TRIM_X = -0.27; // the trim weight's rail runs across the aft deck; the windlass stands as far forward
const TRIM_STOPS = [-0.15, -0.075, 0, 0.075, 0.15];
const COCK_X = 0.5;
const COCK_Z = 0.15;
const CRATES = 6;
const CRATE_MASS = 2;
const CRATE = 0.12;
/** The seats stand in two rows of three across the hold, square about its middle. */
const SEAT_X = 0.085;
const SEAT_Z = 0.14;
// Each cock passes water as two pipes of 5 cm bore, so that a compartment fills and the lighter comes to rest 7 to 14 s
// after a click; the hole passes as much. Their ports are inside the compartment, low down, out of sight: the basin's
// where the compartment's is when the room is built, so the pipe has no length until the lighter moves.
const PIPES = 2;
const BORE = 0.05;
const PORT_Y = 0.03;
// The hole, in the holed compartment's side: under the water however the lighter floats.
const HOLE_X = 0.36;
const HOLE_Y = 0.11;
// The sounding floats, one in each wing compartment.
const GAUGE_X = 0.4;
const GAUGE_Z = 0.075;
const FLOAT_UP = 0.136; // the holed compartment's float, afloat at the start
// The mooring piles, off the stem and the stern, and the hoops round them.
const PILE_X = 0.8;
const PILE_R = 0.025;
const PILE_H = 0.75;
const HOOP_GAP = 0.03; // either side of the pile
const HOOP_END = 0.065; // beyond it: a trimmed hull's hoop comes in this much nearer
const HOOP_Y = 0.07;

/**
 * Where the hull is built in each variant: at its rest with the holed compartment flooded through its hole (where it
 * comes to rest when built level), heeled toward the holed side and trimmed toward the holed end.
 */
const REST_Y = 0.6024, HEEL = 9.01, TRIM = 4.04, HOLED_WATER = 13.33;
const restPose = (corner: Corner): { at: Vec3; rot: Vec3 } => ({ at: [0, REST_Y, BZ], rot: [SIGN[corner][1] * HEEL, 0, -SIGN[corner][0] * TRIM] });
/** The height of the hull's origin when it floats level with two wing compartments flooded and the crates in. */
const GOAL_Y = 0.5635;
/**
 * How near level and the ghost's height the lighter must float. The answer floats within 0.1 degree and 0.1 mm; a
 * litre too little or too much in the diagonal compartment tilts it about 1.2 degrees (see the header), and the lighter
 * swings through level as the holed compartment settles after a crate goes in, so the band is narrow enough that no
 * fill more than about a third of a litre off holds it for the second the door asks.
 */
const LEVEL = 0.25; // degrees
const DRAFT = 0.0015; // the origin's height either side of the ghost's

const STONE = '#b9b2a6', TIMBER = '#8a6a48', PLANK = '#c9ab7c', IRON = '#4a4f5c', BRONZE = '#b9784a';
const HULL_C = '#33495a', CRATE_C = '#b88a55';

/** A rotation as Euler angles in degrees, X then Y then Z, as a body's `rot` takes them. */
function eulerOf([x, y, z, w]: Quat): Vec3 {
  const m11 = 1 - 2 * (y * y + z * z), m12 = 2 * (x * y - z * w), m13 = 2 * (x * z + y * w);
  const m23 = 2 * (y * z - x * w), m33 = 1 - 2 * (x * x + y * y);
  return [trig.atan2(-m23, m33), trig.asin(Math.max(-1, Math.min(1, m13))), trig.atan2(-m12, m11)].map((r) => (r * 180) / Math.PI) as Vec3;
}

/** A box from its extents along x, y and z, in its body's frame, and a part's options. */
const slab = ({ x: [x0, x1], y: [y0, y1], z: [z0, z1], ...options }: { x: [number, number]; y: [number, number]; z: [number, number] } & PartOpts): PartDef =>
  part.box([Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], { ...options, at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });

export default defineRoom({
  id: 'holed-lighter',
  number: 210,
  title: 'Holed lighter',
  group: 'Water',
  abilities: [],
  goal: 'Float the lighter level in its berth, with the six crates standing on the floor of its hold.',
  notes: 'The lighter\'s deck is cut into five compartments: a wing compartment at each corner and the hold amidships. ' +
    'Each wing compartment has a sea cock on its deck, its lever across the pipe shut and along it, either way, open: ' +
    'open, it lets the basin in or out of the compartment until the water inside stands as high as the water outside. ' +
    'A hole in a compartment\'s side does the same, and nothing on deck reaches it. A red knob on a rod stands up out of ' +
    'each wing deck as far as the water in that compartment is deep. The trim weight moves 7.5 cm a click along its rail ' +
    'across the aft deck. The crates go down only into the six seats in the hold, or on the floor. The ghost floats ' +
    'where the lighter should, as deep and as level.',
  palette: 'harbour',
  size: [6.4, 3, 5.6],
  spawn: { at: [0.5, 2.1], look: [0, 0.8, BZ] },
  // A compartment fills, and the lighter comes to rest, 7 to 14 s after a cock is clicked, as a player waits for it.
  variants: VARIANTS,
  // The cock diagonally opposite the hole, which brings the lighter level, and the crates into the hold's seats, each
  // pair across the middle so it stays near level as they go in.
  solution: (variant: Variant): SolutionStep[] => [
    { click: OPPOSITE[variant.holed], times: 1 },
    ...([[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] as const).flatMap(([alongSign, acrossSign], crateIndex): SolutionStep[] => [
      { take: `crate ${crateIndex + 1}` },
      { put: `crate ${crateIndex + 1}`, on: 'lighter', offset: [alongSign * SEAT_X, acrossSign * SEAT_Z] },
    ]),
  ],
  build(builder, variant: Variant) {
    const hullPose = restPose(variant.holed);
    const hullTurn = quatFromEuler(hullPose.rot);
    /** A point in the hull's frame, in the world where the hull is built; and a direction. */
    const inWorld = (point: Vec3): Vec3 => add(hullPose.at, rotate(hullTurn, point));
    const directionInWorld = (direction: Vec3): Vec3 => rotate(hullTurn, direction);
    /** A body riding on the hull, built where the hull is, its parts in the hull's frame. */
    const rideOnHull = ({ name, mass, parts, friction }: { name: string; mass: number; parts: PartDef[]; friction?: number }) =>
      builder.body({ name, at: hullPose.at, rot: hullPose.rot, mass, parts, ...(friction === undefined ? {} : { friction }) });

    // The plinth and the glass basin, its rim level with the quay.
    const [basinWidth, basinHeight, basinBreadth] = BASIN;
    builder.body({
      name: 'basin', at: [0, 0, BZ], fixed: true, role: 'fixed', parts: [
        slab({ x: [-basinWidth / 2 - 0.12, basinWidth / 2 + 0.12], y: [0, PLINTH], z: [-basinBreadth / 2 - 0.12, basinBreadth / 2 + 0.12], color: STONE }),
        slab({ x: [-basinWidth / 2 - GLASS, basinWidth / 2 + GLASS], y: [PLINTH, BASIN_FLOOR], z: [-basinBreadth / 2 - GLASS, basinBreadth / 2 + GLASS], color: '#6f8792' }),
        slab({ x: [-basinWidth / 2 - GLASS, -basinWidth / 2], y: [BASIN_FLOOR, BASIN_FLOOR + basinHeight], z: [-basinBreadth / 2 - GLASS, basinBreadth / 2 + GLASS], clear: true }),
        slab({ x: [basinWidth / 2, basinWidth / 2 + GLASS], y: [BASIN_FLOOR, BASIN_FLOOR + basinHeight], z: [-basinBreadth / 2 - GLASS, basinBreadth / 2 + GLASS], clear: true }),
        slab({ x: [-basinWidth / 2, basinWidth / 2], y: [BASIN_FLOOR, BASIN_FLOOR + basinHeight], z: [-basinBreadth / 2 - GLASS, -basinBreadth / 2], clear: true }),
        slab({ x: [-basinWidth / 2, basinWidth / 2], y: [BASIN_FLOOR, BASIN_FLOOR + basinHeight], z: [basinBreadth / 2, basinBreadth / 2 + GLASS], clear: true }),
      ],
    });

    // The hull: an open box of tarred planks, a bulkhead either side of the hold and one down the middle of each end,
    // the wing compartments decked over, the hold's floor on a sealed void.
    const hullParts: PartDef[] = [
      slab({ x: [-L / 2 - T, L / 2 + T], y: [-T, 0], z: [-B / 2 - T, B / 2 + T], color: HULL_C }),
      slab({ x: [-L / 2 - T, L / 2 + T], y: [0, D], z: [-B / 2 - T, -B / 2], color: HULL_C }),
      slab({ x: [-L / 2 - T, L / 2 + T], y: [0, D], z: [B / 2, B / 2 + T], color: HULL_C }),
      slab({ x: [-L / 2 - T, -L / 2], y: [0, D], z: [-B / 2, B / 2], color: HULL_C }),
      slab({ x: [L / 2, L / 2 + T], y: [0, D], z: [-B / 2, B / 2], color: HULL_C }),
      slab({ x: [-BULK - T / 2, -BULK + T / 2], y: [0, D], z: [-B / 2, B / 2], color: TIMBER }),
      slab({ x: [BULK - T / 2, BULK + T / 2], y: [0, D], z: [-B / 2, B / 2], color: TIMBER }),
      slab({ x: [BULK + T / 2, L / 2], y: [0, D], z: [-T / 2, T / 2], color: TIMBER }),
      slab({ x: [-L / 2, -BULK - T / 2], y: [0, D], z: [-T / 2, T / 2], color: TIMBER }),
      slab({ x: [BULK + T / 2, L / 2], y: [D, D + DECK], z: [-B / 2, B / 2], color: PLANK }),
      slab({ x: [-L / 2, -BULK - T / 2], y: [D, D + DECK], z: [-B / 2, B / 2], color: PLANK }),
      slab({ x: [-BULK + T / 2, BULK - T / 2], y: [0, HOLD_FLOOR], z: [-B / 2, B / 2], color: PLANK }),
      // The gunwale capping round the top of the sides and ends.
      slab({ x: [-L / 2 - T - 0.006, L / 2 + T + 0.006], y: [D, D + 0.022], z: [-B / 2 - T - 0.006, -B / 2 + 0.004], color: TIMBER, visualOnly: true }),
      slab({ x: [-L / 2 - T - 0.006, L / 2 + T + 0.006], y: [D, D + 0.022], z: [B / 2 - 0.004, B / 2 + T + 0.006], color: TIMBER, visualOnly: true }),
      slab({ x: [-L / 2 - T - 0.006, -L / 2 + 0.004], y: [D, D + 0.022], z: [-B / 2, B / 2], color: TIMBER, visualOnly: true }),
      slab({ x: [L / 2 - 0.004, L / 2 + T + 0.006], y: [D, D + 0.022], z: [-B / 2, B / 2], color: TIMBER, visualOnly: true }),
    ];
    // The hole: a ragged black gap in the holed compartment's side, under the water.
    {
      const [alongSign, acrossSign] = SIGN[variant.holed];
      const holeX = alongSign * HOLE_X, holeZ = acrossSign * (B / 2 + T + 0.001);
      for (const [offsetX, offsetY, length, angle] of [[0, 0, 0.1, 15], [0.01, 0.004, 0.085, -40], [-0.012, -0.003, 0.07, 70], [0.004, 0.002, 0.065, 110], [0, 0, 0.05, 160]]) {
        hullParts.push(part.box([length, 0.03, 0.002], { at: [holeX + offsetX, HOLE_Y + offsetY, holeZ], rot: [0, 0, angle], color: '#0b0d10', visualOnly: true, unlined: true }));
      }
      // Splintered planking round it, the raw wood showing.
      for (const [offsetX, offsetY, angle] of [[0.05, 0.016, 25], [-0.046, -0.012, -15], [0.018, -0.033, 80], [-0.02, 0.034, 95], [0.036, -0.022, -40], [-0.036, 0.024, 140]]) {
        hullParts.push(part.box([0.032, 0.006, 0.004], { at: [holeX + offsetX, HOLE_Y + offsetY, holeZ + acrossSign * 0.001], rot: [0, 0, angle], color: '#e6c58e', visualOnly: true }));
      }
    }
    // The cocks' bodies and pipes, and the trim weight's rail, drawn on the hull (added here, before it is built).
    for (const corner of CORNERS) {
      const [alongSign, acrossSign] = SIGN[corner];
      // Down through the deck, and out over the gunwale and down the side to an inlet under the water.
      const pipeRadius = 0.01, pipeHeight = D + DECK + 0.018, outboard = acrossSign * (B / 2 + T + 0.016), cockX = alongSign * COCK_X;
      hullParts.push(
        part.box([0.044, 0.036, 0.044], { at: [cockX, D + DECK + 0.018, acrossSign * COCK_Z], color: BRONZE, visualOnly: true }),
        part.cylinder(pipeRadius, Math.abs(outboard - acrossSign * COCK_Z), { at: [cockX, pipeHeight, (outboard + acrossSign * COCK_Z) / 2], rot: [90, 0, 0], color: BRONZE, visualOnly: true }),
        part.cylinder(pipeRadius * 1.4, 0.006, { at: [cockX, pipeHeight, outboard], color: BRONZE, visualOnly: true }),
        part.cylinder(pipeRadius, pipeHeight - 0.02, { at: [cockX, (pipeHeight + 0.02) / 2, outboard], color: BRONZE, visualOnly: true }),
        part.cylinder(0.022, 0.012, { at: [cockX, 0.025, outboard], color: BRONZE, visualOnly: true }),
      );
    }
    hullParts.push(
      slab({ x: [TRIM_X - 0.035, TRIM_X - 0.02], y: [D + DECK, D + DECK + 0.015], z: [-B / 2, B / 2], color: IRON, visualOnly: true }),
      slab({ x: [TRIM_X + 0.02, TRIM_X + 0.035], y: [D + DECK, D + DECK + 0.015], z: [-B / 2, B / 2], color: IRON, visualOnly: true }),
    );
    // Each crate's place on the hold's floor, painted in the goal's colour a little smaller than a crate, so it shows
    // until a crate stands in it.
    hullParts.push(...[-1, 1].flatMap((alongSign) => [-1, 0, 1].map((acrossSign) => part.box([CRATE - 0.02, 0.002, CRATE - 0.02], {
      at: [alongSign * SEAT_X, HOLD_FLOOR + 0.001, acrossSign * SEAT_Z], color: 'goal', visualOnly: true, unlined: true,
    }))));
    const hull = builder.body({ name: 'lighter', at: hullPose.at, rot: hullPose.rot, mass: HULL_MASS, role: 'cargo', linearDamping: 4, angularDamping: 2, parts: hullParts });
    // A heavy iron keel plate under it, and a windlass on the foredeck as heavy as the trim weight, so the lighter is
    // the same fore and aft with the trim weight amidships.
    const keel = rideOnHull({ name: 'keel', mass: KEEL_MASS, parts: [slab({ x: [-0.5, 0.5], y: [-T - 0.04, -T], z: [-0.15, 0.15], color: IRON })] });
    builder.weld(hull, keel);
    const windlass = rideOnHull({
      name: 'windlass', mass: TRIM_MASS, parts: [
        slab({ x: [-TRIM_X - 0.03, -TRIM_X + 0.03], y: [D + DECK, D + DECK + 0.08], z: [-0.12, -0.1], color: TIMBER }),
        slab({ x: [-TRIM_X - 0.03, -TRIM_X + 0.03], y: [D + DECK, D + DECK + 0.08], z: [0.1, 0.12], color: TIMBER }),
        part.cylinder(0.03, 0.2, { at: [-TRIM_X, D + DECK + 0.05, 0], rot: [90, 0, 0], color: IRON }),
      ],
    });
    builder.weld(hull, windlass);

    // The water: the basin, and the four wing compartments, the holed one flooded through its hole.
    const basinWater = basinWidth * basinBreadth * DEPTH * 1000;
    const basin = builder.tank({ name: 'basin', at: [0, BASIN_FLOOR + basinHeight / 2, BZ], size: BASIN, water: basinWater - 84 - HOLED_WATER });
    const wings = {} as Record<Corner, TankRef>;
    for (const corner of CORNERS) {
      const [alongSign, acrossSign] = SIGN[corner];
      const middle: Vec3 = [alongSign * (BULK + T / 2 + WING_LEN / 2), TANK_TOP / 2, acrossSign * (T / 2 + WING_W / 2)];
      wings[corner] = builder.tank({ name: corner, body: hull, at: inWorld(middle), size: [WING_LEN, TANK_TOP, WING_W], water: corner === variant.holed ? HOLED_WATER : 0 });
    }
    // The hold is a hollow too, dry, from its floor up: where a wrong trim takes its floor under the water outside it
    // still holds the lighter up, and the crates in it stand in no water.
    builder.tank({ name: 'hold', body: hull, at: inWorld([0, (HOLD_FLOOR + TANK_TOP) / 2, 0]), size: [2 * BULK - T, TANK_TOP - HOLD_FLOOR, B] });
    const portIn = (corner: Corner): Vec3 => inWorld([SIGN[corner][0] * (BULK + T / 2 + WING_LEN / 2), PORT_Y, SIGN[corner][1] * (T / 2 + WING_W / 2)]);
    for (let pipeIndex = 0; pipeIndex < PIPES; pipeIndex++) {
      builder.pipe({ name: `hole ${pipeIndex + 1}`, from: [basin, portIn(variant.holed)], to: [wings[variant.holed], portIn(variant.holed)], bore: BORE });
    }

    // The sea cocks: on each wing deck a bronze cock on the pipe that comes in over the gunwale; its lever lies across
    // the pipe shut and along it, inboard, open.
    for (const corner of CORNERS) {
      const [alongSign, acrossSign] = SIGN[corner];
      const pivot: Vec3 = [alongSign * COCK_X, D + DECK + 0.045, acrossSign * COCK_Z];
      // A quarter turn either way opens it: a left click turns the lever inboard, a right click outboard.
      const inboard = -alongSign * acrossSign * Math.PI / 2;
      // The lever is the handle's arm, along the lever's own x: toward the hold, shut.
      const lever = builder.body({
        name: corner, at: inWorld(pivot), rot: eulerOf(quatMul(hullTurn, quatFromEuler([0, alongSign > 0 ? 180 : 0, 0]))), mass: 0.4, role: 'worked',
        parts: [part.cylinder(0.016, 0.02, { color: BRONZE })],
      });
      const cock = builder.hinge(hull, lever, {
        at: inWorld(pivot), axis: directionInWorld([0, 1, 0]), stops: [-inboard, 0, inboard], start: 1, stiffness: 300, damping: 30, maxForce: 10,
        handle: { name: corner, at: [0, 0.01, 0], normal: [0, 1, 0], look: 'crank' },
      });
      // The plug's way lines up with the pipe at either open stop, so each way opens its own pair of pipes.
      for (const open of [inboard, -inboard]) {
        for (let pipeIndex = 0; pipeIndex < PIPES; pipeIndex++) {
          builder.pipe({ name: `${corner} cock ${open === inboard ? 'in' : 'out'} ${pipeIndex + 1}`, from: [basin, portIn(corner)], to: [wings[corner], portIn(corner)], bore: BORE, valve: { joint: cock, shut: 0, open } });
        }
      }
      // A sounding float in the compartment, its rod up through the deck and a red knob on top: it stands up out of the
      // deck as far as the water in the compartment is deep. The holed compartment's is built afloat.
      const floatX = alongSign * GAUGE_X, floatZ = acrossSign * GAUGE_Z, rodTop = D + DECK + 0.03, floatRise = corner === variant.holed ? FLOAT_UP : 0;
      const float = builder.body({
        name: `${corner} float`, at: inWorld([floatX, 0.02 + floatRise, floatZ]), rot: hullPose.rot, mass: 0.3, angularDamping: 1, linearDamping: 1, parts: [
          part.box([0.12, 0.035, 0.12], { color: '#d8c8a0' }),
          part.cylinder(0.007, rodTop - 0.02, { at: [0, (rodTop - 0.02) / 2, 0], color: IRON }),
          part.ball(0.022, { at: [0, rodTop - 0.02 + 0.022, 0], color: 3 }),
        ],
      });
      builder.slide(hull, float, { at: inWorld([floatX, 0.02 + floatRise, floatZ]), axis: directionInWorld([0, 1, 0]), limits: [-floatRise, 0.25 - floatRise], friction: 0.5 });
    }

    // The trim weight, an iron block on its rail across the aft deck, 7.5 cm a click from 15 cm to port to 15 cm to
    // starboard; it starts amidships.
    const trimAt: Vec3 = [TRIM_X, D + DECK + 0.05, 0];
    const trim = builder.body({
      name: 'trim weight', at: inWorld(trimAt), rot: hullPose.rot, mass: TRIM_MASS, role: 'worked', parts: [
        part.box([0.09, 0.065, 0.08], { color: IRON }),
      ],
    });
    builder.slide(hull, trim, {
      at: inWorld(trimAt), axis: directionInWorld([0, 0, 1]), stops: TRIM_STOPS, start: 2, stiffness: 100000, damping: 6000, maxForce: 60,
      handle: { name: 'trim weight', at: [0, 0.0325, 0], normal: [0, 1, 0] },
    });

    // Two mooring piles in the basin, off the stem and the stern, each through an iron hoop on the lighter: slick, so
    // the lighter rises, sinks and heels freely on them but stays in its berth.
    for (const alongSign of [-1, 1]) {
      builder.body({ name: `pile ${alongSign < 0 ? 'astern' : 'ahead'}`, at: [alongSign * PILE_X, BASIN_FLOOR + PILE_H / 2, BZ], fixed: true, friction: 0, parts: [part.cylinder(PILE_R, PILE_H, { color: TIMBER })] });
    }
    const hoopParts: PartDef[] = [];
    for (const alongSign of [-1, 1]) {
      const hoopRoot = alongSign * (L / 2 + T), hoopEnd = alongSign * (PILE_X + PILE_R + HOOP_END + 0.012), hoopInner = PILE_R + HOOP_GAP;
      for (const acrossSign of [-1, 1]) {
        hoopParts.push(slab({ x: [hoopRoot, hoopEnd], y: [HOOP_Y - 0.01, HOOP_Y + 0.01], z: [acrossSign * hoopInner, acrossSign * (hoopInner + 0.012)], color: IRON }));
      }
      hoopParts.push(slab({ x: [hoopEnd, hoopEnd - alongSign * 0.012], y: [HOOP_Y - 0.01, HOOP_Y + 0.01], z: [-(hoopInner + 0.012), hoopInner + 0.012], color: IRON }));
    }
    const hoops = rideOnHull({ name: 'hoops', mass: 1, parts: hoopParts, friction: 0 });
    builder.weld(hull, hoops);

    // The quay at the bow end of the basin, level with its rim, and the crates on it.
    const quayTop = BASIN_FLOOR + basinHeight;
    const quayEdge = basinWidth / 2 + 0.14;
    builder.body({
      name: 'quay', at: [0, 0, 0], fixed: true, role: 'fixed', parts: [
        slab({ x: [quayEdge, quayEdge + 1.06], y: [0, quayTop], z: [BZ - basinBreadth / 2 - 0.3, BZ + basinBreadth / 2 + 0.3], color: STONE }),
        slab({ x: [quayEdge - 0.006, quayEdge + 0.1], y: [quayTop - 0.04, quayTop + 0.004], z: [BZ - basinBreadth / 2 - 0.306, BZ + basinBreadth / 2 + 0.306], color: '#9a9184', visualOnly: true }),
        ...[-0.6, 0.6].flatMap((offsetZ) => [
          part.cylinder(0.04, 0.12, { at: [quayEdge + 0.17, quayTop + 0.06, BZ + offsetZ], color: IRON }),
          part.cylinder(0.055, 0.02, { at: [quayEdge + 0.17, quayTop + 0.13, BZ + offsetZ], color: IRON }),
        ]),
      ],
    });
    const crates: BodyRef[] = [];
    for (let crateIndex = 0; crateIndex < CRATES; crateIndex++) {
      const at: Vec3 = [basinWidth / 2 + 0.45 + (crateIndex % 2) * 0.32, quayTop + CRATE / 2, BZ - 0.4 + Math.floor(crateIndex / 2) * 0.4];
      crates.push(builder.body({
        name: `crate ${crateIndex + 1}`, at, mass: CRATE_MASS, carry: true, seatsOnly: true, role: 'loose', parts: [
          part.box([CRATE, CRATE, CRATE], { color: CRATE_C }),
          part.box([CRATE + 0.004, 0.018, CRATE + 0.004], { at: [0, CRATE / 2 - 0.02, 0], color: TIMBER, visualOnly: true }),
          part.box([CRATE + 0.004, 0.018, CRATE + 0.004], { at: [0, -CRATE / 2 + 0.02, 0], color: TIMBER, visualOnly: true }),
        ],
      }));
    }
    const seats = [-1, 1].flatMap((alongSign) => [-1, 0, 1].map((acrossSign) => builder.seat({
      name: `hold ${alongSign < 0 ? 'aft' : 'fore'} ${['port', 'middle', 'starboard'][acrossSign + 1]}`, body: hull,
      at: inWorld([alongSign * SEAT_X, HOLD_FLOOR + CRATE / 2, acrossSign * SEAT_Z]), rot: hullPose.rot, accepts: crates, attach: 'weld',
    })));

    // Level: its deck within a quarter of a degree of level, whichever way it has swung on its piles.
    const level: Check = (sim) => rotate(sim.rotation(hull.id), [0, 1, 0])[1] >= trig.cos((LEVEL * Math.PI) / 180);
    builder.goal(builder.outline(hull, { at: [0, GOAL_Y, BZ], horizontal: 0.08, vertical: DRAFT, angle: 6 }), level, ...seats.map((seat) => seat.holds()));
  },
});
