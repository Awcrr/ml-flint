//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barge and deck cargo: a model barge moored in a glass basin beside a timber quay, and six crates on the quay to load
// into it, two of dark oak bound with iron and packed with castings and four of plain empty pine. Float the barge
// upright at its berth with all six aboard.
//
// The basin is 1.9 x 1.2 m inside, its water 48 cm deep, on a timber stand; the quay runs along its near side, the six
// crates in a row on it. The barge is 1.1 m long and 0.36 m wide, a green open hull 14 cm deep, 6.7 kg with its rack
// and ballast. Over its fore half a rack stands on a boarded stand, its shelf 46 cm above the keel and 32 cm above the
// gunwale, with three places on it; aft of it is the hold, three bays on a floor 9 cm up, over a sealed void, with a
// batten between each two. A crate goes into any of the six places and is fixed there until it is taken out. A mooring
// post stands off the stem and another off the stern, each a timber channel open toward the barge, and an iron frame
// stands over the barge, its two legs riding up and down in the channels and an iron pin through the foot of each; the
// barge turns on the two pins. Both pins are on the one rigid frame, which its channels let only rise and fall, so the
// barge rises, sinks and rolls but stays in its berth, level fore and aft. Its ghost floats where it should, upright
// and as deep as it floats with the six crates aboard. The crates are 14 cm cubes, 8 kg and 0.4 kg.
//
// The crux is stability, the first rule of stowage. A floating hull is pushed up at the middle of the water it
// displaces; as it heels, that point swings toward the low side and rights it, but only while the hull's centre of
// gravity stands below the point that push swings about (the metacentre). Stowed with the two heavy crates and one
// light one in the hold and the other three light ones on the rack, the barge's centre of gravity stands about 4.4 cm
// below its metacentre (a steady 1 N m heels it 5.3 degrees), and it floats within 0.1 degree of upright in its ghost.
// Any heavy crate on the rack, at any stage of the loading, puts the centre of gravity 2.6 cm or more above the
// metacentre (6.9 cm with all six aboard and one heavy crate swapped with a light one): the barge rolls over at once,
// past 3 degrees in 0.4 s and onto its beam ends in 1.4 s, its crates still in their places, and lies over at 110 to
// 180 degrees.
//
// The box: cargo goes wherever there is room for it, and the rack stands open and to hand at chest height, as many
// places on it as in the hold. The trap is loading the crates as they come: each into the place in front of it, or
// crate by crate into the free place nearest it, or place by place with the nearest crate, along the barge or in
// space, in any order, which puts the fourth, fifth and sixth on the rack; or the hold first, or the rack first, with
// the crates in their order along the quay from either end, which racks the first three or the last three; or each
// dark crate into the place in front of it, to keep the barge level fore and aft. In every variant each of these puts
// a heavy crate on the rack, and the barge rolls over, and it stays over until the reset: taken back off, the heavy
// crate leaves it on its beam ends or bottom up (92 to 179 degrees). No distractor but the rack.
//
// Variants: which two crates are the heavy ones, and so which must go in the hold; one of the four light ones goes in
// the hold with them and the other three on the rack, in any order (12 actions). The six crates stand along the quay
// one in front of each place, counted from the left as the player faces the barge: the first three before the hold,
// the last three before the rack.
//   v0  the first and fourth (the recorded answer racks the third, fifth and sixth)
//   v1  the second and fifth (racks the third, fourth and sixth)
//   v2  the third and sixth (racks the second, fourth and fifth)
// Each heavy pair has one crate before the hold and one before the rack, and the three pairs share no crate, so every
// crate is heavy in exactly one variant, and any three crates in a run along the quay, or every other crate, take one
// of each pair: racked, each such three rolls the barge over in all three variants. A variant opens to any three of its
// four light crates on the rack, 4 of the 20 ways to choose three.
// Two variants share only two light crates, so no three on the rack open two variants: each answer
// racks both heavy crates of one other variant and one of the third's, and the barge rolls over at its put. Swapping
// one crate of an answer can make another variant's answer, as with any choice among crates, but which crates are dark
// shows which is which. A player tells the variants apart by looking: the heavy crates are dark oak bound with iron,
// the light ones plain pale pine, all six the same size. By trying, a crate put on the rack shows what it weighs: a
// heavy one rolls the barge over, and the reset puts it back. The goal, the notes, the barge, its six places and the
// six crates' places on the quay are the same in all three; only which two crates are dark and heavy changes.
//
// How it is built:
// - Two heavy crates and four light, on three places low and three high. Three 8 kg crates in the hold would sink the
//   barge 2 cm deeper and leave the right stowage tender (1.3 cm by the statics), and lighter heavy crates would leave
//   a lone one on the empty barge's rack standing. With two places in the hold and four on racks, like with like by
//   count would give the answer; with four in the holds and two on the rack, some loads would open two variants at
//   once.
// - The core draws a tank's water as its box below the surface, through whatever floats in it, so a hold below the
//   waterline would look flooded. The hold's floor stands 2.7 cm above the water when the barge floats deepest (stowed
//   right), on a sealed void, and the hull's hollow is one dry tank from its underside to the gunwale: the crates in
//   the hold stand in it, dry, and only those on the rack meet the basin's water, when the barge lies over. The hull's
//   sides rise only 5 cm above the hold's floor, so that the bays can be seen from the quay.
// - The light crates are empty pine, 0.4 kg, and the rack stands high, so that the right stowage is stiff and every
//   heavy crate on the rack is well past tender; in the engine the barge matches the statics of a box (the 1 N m test
//   gives 4.4 cm where the statics say 4.2, the mooring's weight counted at the pins). A box barge is stiffest lightly
//   loaded, so a lone heavy crate on the rack of the empty barge is the case nearest upright (2.6 cm past).
// - A symmetric barge in a symmetric room never leaves upright: the engine adds no noise, and a wrong stowage built
//   square stands level for as long as it is watched. So the rack and its places stand 2 cm to starboard and the
//   ballast in the void 3.2 cm to port, which balance only with three light crates on the rack: stowed right the barge
//   floats upright, and a heavy crate on the rack heels it at once, past 3 degrees within 0.4 s, long before the goal's
//   one second. Part loaded in the recorded order, it lists up to 1 degree.
// - The mooring is jointed, not a contact: the frame slides up and down on the room, and the barge is hinged to it on
//   the pins' line, so it heaves and rolls and does nothing else (no trim, no drift). Hoops round posts bind as a hull
//   rolls past about 60 degrees, and pins riding in the posts' slots by contact kept a capsized barge rattling, never
//   at rest; a frame left to its legs' contact in the channels jammed, climbed or broke loose under a hard part load.
//   The joints stand for what is drawn. Both pins are on one rigid frame, and each leg is held in its channel across
//   by the cheeks (6 mm clear) and outward by the back board (2 mm clear), so the frame can only rise and fall. Tilted
//   fore and aft, one leg would push into its channel's back board: the clearances let it tilt 0.8 degree at most with
//   the barge stowed (0.9 floating empty), and the recorded answers, played with the frame guided by its legs' contact
//   alone, opened trimmed 0.4 to 0.7 degree. The frame has to be drawn, because it decides the answer: stowed right,
//   all the weight is aft. Held, the barge trims 0.01 degree, so the hold can be aft and the rack forward. Left free to
//   trim, as two pins each riding its own slot would leave it, the right stowage settles 3.9 to 5.9 degrees
//   stern-down, past the goal's 2, and nothing opens.
// - The frame is solid and touches nothing: the pins and legs stand clear of the posts, its legs stand 10 cm past the
//   stem and stern, and its bar 58 cm over the pins' line, where nothing a rolling barge sweeps reaches (the rack's
//   crates come to 49 cm from it). A crate cannot be set down through it: the bar stands too low for one on a racked
//   crate, and one on a post's top would overlap a leg. The frame cannot turn in its channels, so its weight bears on
//   the pins' line however the barge heels. The posts' timber displaces some of the basin's water, which sets how high
//   the barge floats: BUILD_Y and GOAL_Y are measured with the posts as they stand.
// - The rack's places stand 4 cm apart: 2 cm apart, crates welded into their places sagged into each other when the
//   barge lay over, and jittered without end.
// - The quay stands 92 cm high, so that the crates on it stand about midway in height between the hold's bays and the
//   rack's places. On a quay 80 cm high the hold's third bay would be nearer in space to the fourth crate than the
//   rack's first place in front of it, and a loader taking each crate to the free place nearest it in space would rack
//   the second or third crate in some orders, which opens v0. At 92 cm, by rule, in all 720 orders, crate by crate or
//   place by place, with the barge floating empty or stowed, each crate's nearest place is the one in front of it; a
//   crate centre from 97 cm to 101 cm high keeps that, and this one stands at 99.
// - Capsized with light crates beside a heavy one on the rack, the barge rolls on past its beam ends and the drowned
//   pine crates' buoyancy swings it back to lie at 110 to 140 degrees; it comes to rest within 10 s of the put that
//   rolled it.

import { defineRoom, part, type BodyRef, type PartOpts } from '../core/builder.ts';
import { rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

/**
 * A version of the room: which two of the six crates along the quay (0 to 5, from the left as the player faces the
 * barge) are heavy; and, for the recorded solution, which three light ones go up on the rack.
 */
interface Variant { heavy: readonly [number, number]; racked: readonly [number, number, number] }
const VARIANTS: readonly Variant[] = [
  { heavy: [0, 3], racked: [2, 4, 5] },
  { heavy: [1, 4], racked: [2, 3, 5] },
  { heavy: [2, 5], racked: [1, 3, 4] },
];
const CRATES = 6;

// The basin: glass on a timber stand, its water 48 cm deep.
const STAND = 0.23;
const GLASS = 0.02;
const BASIN_FLOOR = STAND + GLASS;
const BASIN: Vec3 = [1.9, 0.62, 1.2];
const BASIN_Z = -1.0; // the basin's middle line
const DEPTH = 0.48;

// The barge, in its own frame: its origin on the middle of the underside of its bottom, the bow toward +x, port -z.
const LENGTH = 1.1; // outside, as is the beam
const BEAM = 0.36;
const PLANK = 0.015;
const FLOOR = 0.09; // the top of the hold's floor, on a sealed void, which runs on under the rack's stand
const GUNWALE = 0.14;
const SHELF = 0.46; // the top of the rack's shelf
const RACK_SPAN: [number, number] = [0, LENGTH / 2 - PLANK]; // the rack's stand, from amidships to the stem's planking
/** The rack, and the crates' places on it, stand this far to starboard; the ballast as far to port as balances them. */
const RACK_Z = 0.02;
const RACK_HALF = 0.15; // the rack's half width
const CRATE = 0.14;
/** The hold's three bays, aft; and the rack's three places, forward. */
const HOLD_SEATS = [-0.44, -0.27, -0.1];
const RACK_SEATS = [0.09, 0.27, 0.45];
const BAY_BATTENS = [-0.355, -0.185]; // battens across the hold's floor, between its bays
const HULL_MASS = 4;
const RACK_MASS = 1.2;
const BALLAST_MASS = 1.5;
const HEAVY = 8;
const LIGHT = 0.4;
const BALLAST_Z = -((RACK_MASS + RACK_SEATS.length * LIGHT) * RACK_Z) / BALLAST_MASS;
// The mooring: a post off the stem and the stern, each a channel open toward the barge and closed on its far side, and
// an iron frame over the barge whose two legs ride up and down in the channels, an iron pin through the foot of each,
// the barge turning on the two pins.
const PIN_Y = 0.12;
const PIN_R = 0.014;
const PIN_X = LENGTH / 2 + 0.05; // the pins' middles
const PIN_LENGTH = 0.12;
const SLOT = 0.006; // clear either side of the pins and the legs
const POST_INNER = PIN_X - 0.02; // the posts' faces toward the barge
const LEG = 0.02; // the frame's legs and bar: this thick, and as wide across the barge as the pins
const LEG_X = PIN_X + PIN_LENGTH / 2 - LEG / 2; // the legs' middles, at the pins' outer ends
const POST_BACK = LEG_X + LEG / 2 + 0.002; // the inner face of the board closing each channel's far side, 2 mm past the leg
const POST_TOP = 1.08;
/** The frame's bar, this high over the pins' line: past the 0.49 m from it that the rack's crates reach as it rolls. */
const FRAME_TOP = 0.58;
const MOORING_MASS = 1;

/** Where the barge is built: level, as high as it floats empty. */
const BUILD_Y = 0.7175;
/** Where its origin floats with the crates stowed. */
const GOAL_Y = 0.6809;
/** How near upright its deck must be, in degrees: the right stowage floats within 0.1. */
const UPRIGHT = 2;

// The quay along the near side of the basin, and the crates in a row on it.
const QUAY_Z = BASIN_Z + BASIN[2] / 2 + GLASS + 0.1; // its edge by the basin
/** The quay stands as high as puts the crates on it midway between the hold and the rack in space (see the header). */
const QUAY_TOP = 0.92;
const QUAY_DEPTH = 0.42;
/** The crates stand one in front of each place: the first three before the hold, the last three before the rack. */
const CRATE_XS = [...HOLD_SEATS, ...RACK_SEATS];

const OAK = '#4f3320', IRON = '#3a3d44', PINE = '#e6c891', PINE_EDGE = '#c69f62', TIMBER = '#8a6a48', DECK = '#c9ab7c';
const HULL_C = '#3f6b4f', RED = '#b8483a', SHELF_C = '#d2b07a', POST_C = '#6e5236', SEAM_C = '#5e4630';
const QUAY_C = '#a8875e', QUAY_SIDE_C = '#7d6040';

const slab = ({ x: [x0, x1], y: [y0, y1], z: [z0, z1], ...options }: { x: [number, number]; y: [number, number]; z: [number, number] } & PartOpts): PartDef =>
  part.box([Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], { ...options, at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });

/** A heavy crate's look: dark oak bound with iron hoops and straps. */
function heavyCrate(): PartDef[] {
  const side = CRATE, hoop = (at: Vec3, size: Vec3) => part.box(size, { at, color: IRON, visualOnly: true });
  return [
    part.box([side, side, side], { color: OAK }),
    hoop([0, side / 2 - 0.025, 0], [side + 0.006, 0.018, side + 0.006]),
    hoop([0, -side / 2 + 0.025, 0], [side + 0.006, 0.018, side + 0.006]),
    hoop([0, 0, 0], [0.018, side + 0.006, side + 0.006]),
  ];
}

/** A light crate's look: plain pine boards with paler battens round its edges. */
function lightCrate(): PartDef[] {
  const side = CRATE, batten = (at: Vec3, size: Vec3) => part.box(size, { at, color: PINE_EDGE, visualOnly: true });
  const corner = side / 2 - 0.009;
  // The upright battens stand as proud of the boards as the bands round the top and bottom, and reach up to them.
  const upright = side / 2 - 0.008, uprightLength = 2 * (corner - 0.009);
  return [
    part.box([side, side, side], { color: PINE }),
    batten([0, corner, 0], [side + 0.004, 0.018, side + 0.004]),
    batten([0, -corner, 0], [side + 0.004, 0.018, side + 0.004]),
    ...[-1, 1].flatMap((alongSign) => [-1, 1].map((acrossSign) => batten([alongSign * upright, 0, acrossSign * upright], [0.02, uprightLength, 0.02]))),
  ];
}

export default defineRoom({
  id: 'deck-cargo',
  number: 214,
  title: 'Barge and deck cargo',
  group: 'Water',
  abilities: [],
  goal: 'Load the six crates into the barge and float it upright at its berth.',
  notes: 'The barge turns on two iron pins, one off its stem and one off its stern, at the feet of an iron frame whose ' +
    'legs ride up and down in the two mooring posts: it rises, sinks and rolls on them but stays in its berth, level ' +
    'fore and aft. It has six places for crates: three ' +
    'on the rack over its fore half, high above the gunwale, and three bays on the floor of the hold aft of it. A crate ' +
    'set in a place is fixed to the barge until it is taken out. The dark crates bound with iron are packed with ' +
    'castings, 8 kg each; the plain pine ones are empty, 0.4 kg each. The ghost floats where the barge should, as ' +
    'upright and as deep.',
  palette: 'meadow',
  size: [6, 3, 5.6],
  spawn: { at: [0, 0.55], look: [0, 0.8, BASIN_Z] },
  // A barge rolled over comes to rest within 10 s of the put that rolled it.
  variants: VARIANTS,
  solution: (variant: Variant): SolutionStep[] => {
    // The two heavy crates into the hold, the light one left over into its free bay, and the three light ones for the
    // rack up onto it.
    const [lightBelow] = Array.from({ length: CRATES }, (_, index) => index)
      .filter((index) => !variant.heavy.includes(index) && !variant.racked.includes(index));
    const bayOf = (crateIndex: number) => HOLD_SEATS[[...variant.heavy, lightBelow].sort((a, b) => a - b).indexOf(crateIndex)];
    const load = (crateIndex: number, offset: [number, number]): SolutionStep[] => [
      { take: `crate ${crateIndex + 1}` },
      { put: `crate ${crateIndex + 1}`, on: 'barge', offset },
    ];
    return [
      ...variant.heavy.flatMap((crateIndex) => load(crateIndex, [bayOf(crateIndex), 0])),
      ...load(lightBelow, [bayOf(lightBelow), 0]),
      ...variant.racked.flatMap((crateIndex, seatIndex) => load(crateIndex, [RACK_SEATS[seatIndex], RACK_Z])),
    ];
  },
  build(builder, variant: Variant) {
    const at: Vec3 = [0, BUILD_Y, BASIN_Z];
    const inWorld = (point: Vec3): Vec3 => [at[0] + point[0], at[1] + point[1], at[2] + point[2]];

    // The stand and the glass basin.
    const [basinLength, basinHeight, basinWidth] = BASIN;
    builder.body({
      name: 'basin', at: [0, 0, BASIN_Z], fixed: true, role: 'fixed', parts: [
        slab({ x: [-basinLength / 2 - 0.1, basinLength / 2 + 0.1], y: [0, STAND], z: [-basinWidth / 2 - 0.1, basinWidth / 2 + 0.1], color: TIMBER }),
        slab({ x: [-basinLength / 2 - GLASS, basinLength / 2 + GLASS], y: [STAND, BASIN_FLOOR], z: [-basinWidth / 2 - GLASS, basinWidth / 2 + GLASS], color: '#6f8792' }),
        slab({ x: [-basinLength / 2 - GLASS, -basinLength / 2], y: [BASIN_FLOOR, BASIN_FLOOR + basinHeight], z: [-basinWidth / 2 - GLASS, basinWidth / 2 + GLASS], clear: true }),
        slab({ x: [basinLength / 2, basinLength / 2 + GLASS], y: [BASIN_FLOOR, BASIN_FLOOR + basinHeight], z: [-basinWidth / 2 - GLASS, basinWidth / 2 + GLASS], clear: true }),
        slab({ x: [-basinLength / 2, basinLength / 2], y: [BASIN_FLOOR, BASIN_FLOOR + basinHeight], z: [-basinWidth / 2 - GLASS, -basinWidth / 2], clear: true }),
        slab({ x: [-basinLength / 2, basinLength / 2], y: [BASIN_FLOOR, BASIN_FLOOR + basinHeight], z: [basinWidth / 2, basinWidth / 2 + GLASS], clear: true }),
      ],
    });
    builder.tank({ name: 'basin', at: [0, BASIN_FLOOR + basinHeight / 2, BASIN_Z], size: BASIN, water: basinLength * basinWidth * DEPTH * 1000 });

    // The hull: a sealed void under the floor and its sides up to the gunwale. The rack's stand over the fore half is
    // the bulkhead at the fore end of the hold.
    const acrossInside = (bottom: number, top: number, color: string): PartDef => slab({ x: [-LENGTH / 2 + PLANK, LENGTH / 2 - PLANK], y: [bottom, top], z: [-BEAM / 2 + PLANK, BEAM / 2 - PLANK], color });
    const hullParts: PartDef[] = [
      slab({ x: [-LENGTH / 2, LENGTH / 2], y: [0, PLANK], z: [-BEAM / 2, BEAM / 2], color: HULL_C }),
      acrossInside(FLOOR - PLANK, FLOOR, DECK),
      slab({ x: [-LENGTH / 2, LENGTH / 2], y: [PLANK, GUNWALE], z: [-BEAM / 2, -BEAM / 2 + PLANK], color: HULL_C }),
      slab({ x: [-LENGTH / 2, LENGTH / 2], y: [PLANK, GUNWALE], z: [BEAM / 2 - PLANK, BEAM / 2], color: HULL_C }),
      slab({ x: [-LENGTH / 2, -LENGTH / 2 + PLANK], y: [PLANK, GUNWALE], z: [-BEAM / 2 + PLANK, BEAM / 2 - PLANK], color: HULL_C }),
      slab({ x: [LENGTH / 2 - PLANK, LENGTH / 2], y: [PLANK, GUNWALE], z: [-BEAM / 2 + PLANK, BEAM / 2 - PLANK], color: HULL_C }),
      // A batten across the hold's floor between each two bays.
      ...BAY_BATTENS.map((battenX) => slab({ x: [battenX - 0.008, battenX + 0.008], y: [FLOOR, FLOOR + 0.02], z: [-BEAM / 2 + PLANK, BEAM / 2 - PLANK], color: TIMBER })),
      // The gunwale's capping and the red rubbing strake below it.
      slab({ x: [-LENGTH / 2 - 0.006, LENGTH / 2 + 0.006], y: [GUNWALE, GUNWALE + 0.012], z: [-BEAM / 2 - 0.006, -BEAM / 2 + PLANK], color: TIMBER, visualOnly: true }),
      slab({ x: [-LENGTH / 2 - 0.006, LENGTH / 2 + 0.006], y: [GUNWALE, GUNWALE + 0.012], z: [BEAM / 2 - PLANK, BEAM / 2 + 0.006], color: TIMBER, visualOnly: true }),
      slab({ x: [-LENGTH / 2 - 0.004, LENGTH / 2 + 0.004], y: [GUNWALE - 0.04, GUNWALE - 0.015], z: [-BEAM / 2 - 0.004, -BEAM / 2 + 0.002], color: RED, visualOnly: true }),
      slab({ x: [-LENGTH / 2 - 0.004, LENGTH / 2 + 0.004], y: [GUNWALE - 0.04, GUNWALE - 0.015], z: [BEAM / 2 - 0.002, BEAM / 2 + 0.004], color: RED, visualOnly: true }),
    ];
    // An iron eye on the stem and the stern, round the mooring pin.
    for (const sign of [-1, 1]) {
      hullParts.push(part.cylinder(PIN_R + 0.01, 0.02, { at: [sign * (LENGTH / 2 + 0.01), PIN_Y, 0], rot: [0, 0, 90], color: IRON, visualOnly: true }));
    }
    const barge = builder.body({ name: 'barge', at, mass: HULL_MASS, role: 'cargo', linearDamping: 2, angularDamping: 0.5, parts: hullParts });
    // Iron ballast laid in the void under the floor, a little to port so that the rack's lean to starboard is balanced
    // once its three crates are on.
    const ballast = builder.body({ name: 'ballast', at, mass: BALLAST_MASS, parts: [slab({ x: [-0.45, 0.45], y: [PLANK, PLANK + 0.008], z: [BALLAST_Z - 0.06, BALLAST_Z + 0.06], color: IRON })] });
    builder.weld(barge, ballast);
    // The rack: a shelf over the fore half of the barge on a planked stand, high above the gunwale, with a low rail
    // along it. The stand is boarded in all round, so that nothing goes under the shelf.
    const portSide = RACK_Z - RACK_HALF, starboardSide = RACK_Z + RACK_HALF;
    const board = 0.012, underShelf = SHELF - 0.02, span = RACK_SPAN;
    const seamAt = (seam: number) => FLOOR + (seam * (underShelf - FLOOR)) / 4;
    const rackParts: PartDef[] = [
      slab({ x: span, y: [underShelf, SHELF], z: [portSide, starboardSide], color: SHELF_C }),
      slab({ x: span, y: [FLOOR, underShelf], z: [portSide, portSide + board], color: TIMBER }),
      slab({ x: span, y: [FLOOR, underShelf], z: [starboardSide - board, starboardSide], color: TIMBER }),
      ...[[span[0], span[0] + board], [span[1] - board, span[1]]].map(([aftFace, foreFace]) => slab({ x: [aftFace, foreFace], y: [FLOOR, underShelf], z: [portSide + board, starboardSide - board], color: TIMBER })),
      // The rails along the shelf, the corner posts and the seams between the stand's boards: only drawn.
      slab({ x: span, y: [SHELF, SHELF + 0.016], z: [portSide, portSide + board], color: POST_C, visualOnly: true }),
      slab({ x: span, y: [SHELF, SHELF + 0.016], z: [starboardSide - board, starboardSide], color: POST_C, visualOnly: true }),
      // A post at the stem or on the starboard side stands in a little, so that it does not show through the hull.
      ...span.flatMap((cornerX) => [portSide, starboardSide].map((cornerZ) => {
        const postX = Math.min(cornerX, LENGTH / 2 - 0.018), postZ = Math.sign(cornerZ) * Math.min(Math.abs(cornerZ), BEAM / 2 - 0.018);
        return slab({ x: [postX - 0.016, postX + 0.016], y: [FLOOR, SHELF + 0.02], z: [postZ - 0.016, postZ + 0.016], color: POST_C, visualOnly: true });
      })),
      ...[1, 2, 3].flatMap((seam) => [portSide - 0.001, starboardSide + 0.001].map((face) =>
        slab({ x: span, y: [seamAt(seam) - 0.002, seamAt(seam) + 0.002], z: [face - 0.001, face + 0.001], color: SEAM_C, visualOnly: true, unlined: true }))),
    ];
    const rack = builder.body({ name: 'rack', at, mass: RACK_MASS, parts: rackParts });
    builder.weld(barge, rack);
    // The hull's hollow: the water it keeps out, from its underside to the gunwale.
    builder.tank({ name: 'hull', body: barge, at: inWorld([0, GUNWALE / 2, 0]), size: [LENGTH, GUNWALE, BEAM] });

    // The mooring: a post off each end, a channel open toward the barge and boarded across on its far side, and an iron
    // frame over the barge whose legs ride up and down in the two channels, an iron pin through the foot of each; the
    // barge turns on the pins. Each leg is held in its channel across and outward, so the frame, its two legs and the
    // bar over the barge all one piece, can only rise and fall: tilted either way, one leg would push into its
    // channel's back board. It is all solid, and stands clear of the posts and of all a rolling barge sweeps.
    for (const sign of [-1, 1]) {
      const slotHalf = PIN_R + SLOT, inner = sign * POST_INNER, back = sign * POST_BACK, outer = sign * (POST_BACK + 0.02);
      builder.body({
        name: `post ${sign > 0 ? 'fore' : 'aft'}`, at: [0, 0, BASIN_Z], fixed: true, parts: [
          slab({ x: [inner, outer], y: [BASIN_FLOOR, POST_TOP], z: [slotHalf, slotHalf + 0.035], color: TIMBER }),
          slab({ x: [inner, outer], y: [BASIN_FLOOR, POST_TOP], z: [-slotHalf - 0.035, -slotHalf], color: TIMBER }),
          slab({ x: [back, outer], y: [BASIN_FLOOR, POST_TOP], z: [-slotHalf, slotHalf], color: TIMBER }),
        ],
      });
    }
    const pinAt = inWorld([0, PIN_Y, 0]);
    const legFoot = -0.02, legTop = FRAME_TOP + LEG / 2;
    const mooring = builder.body({
      name: 'mooring', at: pinAt, mass: MOORING_MASS, parts: [
        ...[-1, 1].map((sign) => part.cylinder(PIN_R, PIN_LENGTH, { at: [sign * PIN_X, 0, 0], rot: [0, 0, 90], color: IRON })),
        ...[-1, 1].map((sign) => part.box([LEG, legTop - legFoot, 2 * PIN_R], { at: [sign * LEG_X, (legFoot + legTop) / 2, 0], color: IRON })),
        part.box([2 * LEG_X + LEG, LEG, 2 * PIN_R], { at: [0, FRAME_TOP, 0], color: IRON }),
      ],
    });
    builder.slide(builder.room, mooring, { at: pinAt, axis: [0, 1, 0], limits: [-0.3, 0.3], friction: 0.5 });
    builder.hinge(mooring, barge, { at: pinAt, axis: [1, 0, 0], friction: 0.1 });

    // The quay along the near side: a timber staging on four posts, and the six crates in a row on it.
    const quayLeg = (endSign: number, row: number) => slab({
      x: [endSign * 1.08 - 0.04, endSign * 1.08 + 0.04], y: [0, QUAY_TOP - 0.05],
      z: [QUAY_Z + 0.03 + row * (QUAY_DEPTH - 0.14), QUAY_Z + 0.11 + row * (QUAY_DEPTH - 0.14)], color: TIMBER,
    });
    builder.body({
      name: 'quay', at: [0, 0, 0], fixed: true, role: 'fixed', parts: [
        slab({ x: [-1.15, 1.15], y: [QUAY_TOP - 0.05, QUAY_TOP], z: [QUAY_Z, QUAY_Z + QUAY_DEPTH], color: QUAY_C }),
        ...[-1, 1].flatMap((endSign) => [0, 1].map((row) => quayLeg(endSign, row))),
        slab({ x: [-1.1, 1.1], y: [0, QUAY_TOP - 0.05], z: [QUAY_Z + 0.04, QUAY_Z + QUAY_DEPTH - 0.04], color: QUAY_SIDE_C }),
      ],
    });
    const crates: BodyRef[] = [];
    for (let crateIndex = 0; crateIndex < CRATES; crateIndex++) {
      const heavy = variant.heavy.includes(crateIndex);
      crates.push(builder.body({
        name: `crate ${crateIndex + 1}`, at: [CRATE_XS[crateIndex], QUAY_TOP + CRATE / 2, QUAY_Z + QUAY_DEPTH / 2],
        mass: heavy ? HEAVY : LIGHT, carry: true, role: 'loose', parts: heavy ? heavyCrate() : lightCrate(),
      }));
    }
    const seats = [
      ...HOLD_SEATS.map((seatX, index) => builder.seat({ name: `hold ${index + 1}`, body: barge, at: inWorld([seatX, FLOOR + CRATE / 2, 0]), accepts: crates, attach: 'weld' })),
      ...RACK_SEATS.map((seatX, index) => builder.seat({ name: `rack ${index + 1}`, body: barge, at: inWorld([seatX, SHELF + CRATE / 2, RACK_Z]), accepts: crates, attach: 'weld' })),
    ];

    // Upright: its deck within 2 degrees of level (the outline alone would take it upside down too).
    const upright: Check = (sim) => rotate(sim.rotation(barge.id), [0, 1, 0])[1] >= trig.cos((UPRIGHT * Math.PI) / 180);
    builder.goal(builder.outline(barge, { at: [0, GOAL_Y, BASIN_Z], horizontal: 0.03, vertical: 0.01, angle: 6 }), upright, ...seats.map((seat) => seat.holds()));
  },
});
