//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bathyscaphe: a model bathyscaphe on the bottom of a glass tank, its ballast held on by electromagnets, and on a
// gallery over the tank the panel that powers them. Bring it up to its berth with the sample basket still under it.
//
// The tank, 1.2 by 0.6 m inside, stands on a 30 cm stand with 0.71 m of water in it. The bathyscaphe rests on the
// bottom on two pairs of legs: a yellow cigar of a float (a sealed 9 litre hull on a keel, a tall solid conning tower
// on top) that rides up and down two upright guide rods through eyes at its ends, so it rises and sinks level. Under
// its keel hang four electromagnets in a row, pole down, bow (left) to stern, and each holds its load up against a
// broad shoe in a shallow socket: under the second the sample basket (wicker on an iron lid, two stones in it, 2 kg),
// and under the others a ballast block. The three blocks are alike but in height: painted boxes of shot 12 by 8 cm,
// capped with iron where the coil holds them, the bow block 8 cm tall (3.07 kg), the trim block under the third coil
// 4.5 cm (1.73 kg) and the stern block 6.25 cm (2.4 kg), so that each weighs in proportion to its height. Each coil's
// two terminal posts have a brass lug out in front of the hull, and a pair of wires, one colour to a coil (the bow
// block's red, the basket's white, the trim block's blue, the stern block's green), runs from the lugs up through the
// water to the gallery, a timber deck over the back of the tank. Along the deck's front edge lies the rail: five brass
// plates end to end with a 3 cm gap over each coil, two timber cheeks along it that leave a slot 2.6 cm wide down its
// middle, and a brass lug down the deck's front each side of each gap, where a pair of wires comes up. The current runs
// from a 20 V battery behind the rail through a knife switch at the left end and a pilot lamp to the first plate, at
// each gap down a pair of wires, through a coil and back up to the next plate, and from the last plate back to the
// battery: the battery, the switch, the lamp and the four coils are one loop. Two copper bars, 15 cm long, lie in a
// tray at the right end of the deck. A bar laid in the slot across a gap rests on the plates each side of it and joins
// them; it is too short to reach past a plate (21 cm between gaps) to another gap. The berth is a ghost of the
// bathyscaphe afloat under the gallery, its tower standing out of the water by 4.5, 10.7 or 16.9 cm as the variant has
// it, and a ghost of the basket under it.
//
// The crux is two things at once. One loop: open it anywhere and the current stops everywhere, so the knife switch lets
// every load go. A bar across a gap gives the current a way round that gap's coil alone, so that coil lets go of its
// load and the rest hold on, harder: the lamp, glowing by the current round the loop, brightens with each coil left out
// (0.59 of full with four coils in it, 0.69 with three, 0.82 with two) and goes dark with the switch open. And the
// float's ballast and buoyancy: the bathyscaphe rises once it and what it still holds weigh less than the water they
// take the place of, and floats as high as it is light, its tower standing out of the water by as much as it has to
// spare. The float, its coils and lugs lift 4.44 kg more than they weigh; in water the basket weighs 1.84 kg and the
// blocks 2.30 (bow), 1.30 (trim) and 1.80 (stern), half a kilogram apart. Holding all four, the vessel is 2.80 kg too
// heavy. One block dropped, it stays on the bottom: still 0.50 kg too heavy without the bow block, 1.00 without the
// stern block, 1.50 without the trim block. Two dropped, it rises with the basket and the third, and floats as high as
// that block lets it: with the bow block it is 0.30 kg light and its tower stands 4.5 cm out of the water; with the
// stern block 0.80 kg and 10.7 cm; with the trim block 1.30 kg and 16.9 cm, so the three stand 6 cm apart. All three
// dropped, it is 2.60 kg light and floats with the top of its hull out, 3.3 cm over the highest berth. So the berth's
// height says which block stays, the higher the lighter, and the two bars drop the other two and nothing else. The
// blocks' heights show which weighs most, and one pair tried shows the rest: floating over the ghost, the vessel wants
// a heavier block kept; under it, a lighter one.
//
// The box is to cut the current to drop the ballast; the trap is the knife switch, which does, and drops everything
// with it: the bathyscaphe shoots up empty in under 2 s and floats 5.4 cm over the highest berth, and the basket lies
// on the tank floor. The distractors:
// - The two big blocks, the obvious ballast: dropped, they leave the trim block and float the vessel to the highest
//   berth, right in v0; in v1 and v2 it rides 12 or 6 cm over the ghost, the near miss that says keep a heavier block.
// - All the ballast: a player who drops all three blocks, by moving a bar from gap to gap (a load once dropped stays
//   down), brings the vessel up over every berth.
// - The first bar: across a block's gap it drops the block, and the vessel stays down. It is half the answer and looks
//   like a failure.
// - Where the gaps are. Each gap stands over a coil, and in v0 each pair of wires runs straight down from its gap to
//   the coil below it; in v1 and v2 pairs cross, and the gap over a coil is not the one wired to it.
// - The basket's gap: a bar there drops the basket, and nothing brings it back but the reset.
//
// Variants: which gap each coil is wired to and how high the berth stands (which block it is for), and so which two
// gaps take the bars. Gaps counted 1 to 4 from the left:
//     v0  bow, basket, trim, stern (each pair straight down); the berth 16.9 cm out, for the trim block: bars across
//         gaps 1 and 4, the bow and stern blocks.
//     v1  trim, bow, stern, basket (every pair crosses); the berth 4.5 cm out, for the bow block: bars across 1 and 3,
//         the trim and stern blocks.
//     v2  basket, bow, stern, trim (the pairs cross two by two); the berth 10.7 cm out, for the stern block: bars
//         across 2 and 4, the bow and trim blocks.
// The coils, their loads, the wires' colours (each coil's pair keeps its colour), the rail, the bars and the goal text
// are the same in every variant; only the berth's height and which gap each pair of wires comes up to change. A player
// tells the variants apart by looking, at how high the ghost stands and following each colour from its coil to its gap,
// or by trying: a bar across a gap drops that coil's load at once, two bars float the vessel as high as the block they
// leave lets it, and the reset brings it all back. No answer opens another: each variant's bars go across its own pair
// of gaps, which another variant wires to another pair of loads. v0's drop the trim block and the basket in v1, and the
// basket and the trim block in v2; v1's drop the bow and trim blocks in v0 (the vessel floats 6 cm under the berth),
// and the basket and the stern block in v2; v2's drop the basket and the stern block in v0, and the bow block and the
// basket in v1. Since a dropped load stays down, a wrong bar is never undone by moving it.
//
// A 15 cm bar in the slot joins a gap's plates while its middle is within about 6 cm of the gap, a window 12 cm
// wide. A bar turned more than a few degrees will not lie down in the slot and rests on the cheeks, clear of the
// plates. The answer gaps are never neighbours and never the two at one end.
//
// How it is built. The float rides its rods on a slide: free, it reared up on end when a ballast block dropped. Its
// limit is only where the tower would meet the gallery: emptied by the switch it floats 1 cm under that. Rising past a
// lower berth on the way to a higher one, it holds the goal at most 0.45 s at a stretch, against the 1 s the goal
// asks; the berth allows 1 cm up or down. The tower is solid and tall (19 cm over the hull) so that the berths, half a
// kilogram apart, stand 6 cm apart on it. A coil's pull is 52 N on a cell's 1.5 V; with the lamp in the loop the coils
// get 1.53 V with four in it
// (54 N), 1.66 with three (64 N) and 1.81 with two (76 N), against the bow block's 22.6 N in water. Each load hangs
// against a broad shoe standing half a millimetre proud of its coil's pole, as Magnet crane's casting does: pressed
// onto the small pole itself the iron walked off it in seconds under water. Under water anything pressed against a body
// that floats creeps and rattles where dry it would hold still (the water's lift goes on as an impulse at the start of
// each step), so each load sits in a socket, a lip round its shoe 1 mm clear of it, and cannot walk off; the loads are
// damped; and the room steps with four solver iterations, not eight: at eight the float hopped 2 mm on its legs and
// most states it stays down in did not come to rest within 10 s. The loads are wide and squat, and the lamp, 27 ohms
// against the coils' twelve, keeps their pull from rising more than 1.4 times as coils are left out: on 6 V without it,
// 2.3 times, and the light loads, pulled hard, rattled. So every state comes to rest within a few seconds of the bar
// that made it (a mean of 2.5 s, the longest 6.2 s). A dropped load falls 6 cm or more, beyond a coil's 4 cm reach, so
// lifting a bar again does not take it back. The ballast blocks are boxes of shot rather than solid iron so that they
// are big enough to see at the
// bottom of the tank, and the tank's floor is pale so that they show against it; the tank stands high and its water is
// no deeper than it needs to be, so that the bathyscaphe is nearer eye height and the panel on the gallery is still in
// reach. The bars are loose, with no seats.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

// The tank: a glass box on a stand, its inner floor at Y0, its rim at RIM.
const ZT = -0.95; // the tank's middle, front to back
const HX = 0.6, HZ = 0.3; // half its inside, across and front to back
const GLASS = 0.02;
const Y0 = 0.3; // the tank's inner floor, on a stand
const RIM = 1.25;
const WATER = 0.71; // how deep the water stands with the bathyscaphe on the bottom

// The bathyscaphe on the bottom: its middle line front to back, and its four coils along it, bow (left) to stern.
const ZV = ZT + 0.05;
const CX = [-0.36, -0.12, 0.12, 0.36];
const POLE_Y = Y0 + 0.14; // the coils' pole faces: the bow block hangs 6 cm clear of the floor, the others higher
const POLE_DROP = 0.107; // from a coil's base, upside down, down to its pole's face
const KEEL_Y = POLE_Y + POLE_DROP; // the underside of the keel the coils are bolted to
const KEEL_T = 0.02;
const HULL_R = 0.06, HULL_L = 0.8;
const HULL_Y = KEEL_Y + KEEL_T + HULL_R; // the hull's axis on the bottom
const FLOAT_MASS = 9.06; // the hull, tower, keel, legs and sockets: with its coils it lifts 4.44 kg more than it weighs
const PULL = 52; // each coil's pull at its pole on a cell's 1.5 V
const RODS = 0.53; // the guide rods, either side of the middle
const LEGS = 0.45;
const TOWER: Vec3 = [0.1, 0.2, 0.08]; // the conning tower, solid, 1 cm into the hull: what stands out of the water
// The highest the hull's axis can go: the tower's top a few millimetres under the gallery.
const TOP_Y = RIM - 0.005 - (HULL_R + TOWER[1] - 0.01);

// What the coils hold, each in a shallow socket under its coil, against a shoe standing HOLD proud of the pole: three
// ballast blocks (painted boxes of shot, an iron cap on top, all alike but in height) and the basket.
interface Load { name: string; size: Vec3; mass: number }
const SHOT = 4000; // the ballast boxes' density (kg a cubic metre): a box weighs in water in proportion to its height
const block = (name: string, height: number): Load => ({ name, size: [0.12, height, 0.08], mass: SHOT * 0.12 * height * 0.08 });
const LOADS: Load[] = [
  block('bow block', 0.08),
  { name: 'sample basket', size: [0.09, 0.08, 0.07], mass: 2 },
  block('trim block', 0.045),
  block('stern block', 0.0625),
];
const BASKET = 1;
/** The berth: the hull's axis afloat with the basket and one block under it, by that block (measured). */
const BERTH: Record<number, number> = { 0: 0.8077, 2: 0.9304, 3: 0.8693 };
const HOLD = 0.0005;
const SOCKET = { clear: 0.001, lip: 0.006, depth: 0.008, shoe: 0.008 };
const BASKET_HANG = HOLD + LOADS[BASKET].size[1] / 2; // the basket's middle below its coil's pole

// The gallery: a deck over the back of the tank, and the panel on it.
const DECK_Y = RIM, DECK_T = 0.03;
const DECK_TOP = DECK_Y + DECK_T;
const DECK_FRONT = ZV + 0.1;
const DECK_BACK = ZT - HZ - GLASS;
const DECK_X = 0.8;
const PLATE_T = 0.004;
const RAIL_Z = DECK_FRONT - 0.035; // the rail's middle line
const RAIL_D = 0.06;
const GAP = 0.03;
const RAIL_END = 0.5;
const LUG_Y = DECK_Y - 0.05; // where the wires leave the lugs down the deck's front
const BAR: Vec3 = [0.15, 0.012, 0.02]; // long enough that a Shift-nudge cannot carry it over a gap, too short for two
const SLOT = 0.026, CHEEK_H = 0.006; // the slot between the rail's cheeks: a bar lies down in it only along the rail
const SX = -0.74, SZ = ZV - 0.1; // the knife switch's hinge, at the left end of the deck
const LAMP: Vec3 = [-0.385, DECK_TOP, ZV - 0.055]; // the pilot lamp, right of the switch's base and behind the rail
const BATTERY_VOLTS = 20, LAMP_OHMS = 27, LAMP_VOLTS = 18;
const TRAY: Vec3 = [0.66, DECK_TOP, ZV - 0.05];

const YELLOW = '#f2c230', HULL_DARK = '#2f3b48', STEEL = '#7d8790', TIMBER = '#8a6a4a', TIMBER_DARK = '#6b5038';
const SAND = '#e6d7b4', BALLAST = '#e0602a', SLATE = '#3f4650', STONE = '#9a9184', WICKER = '#c39a5c';
const BLACK = '#2a2b30';
/** Each coil's pair of wires: the bow block's red, the basket's white, the trim block's blue, the stern block's green. */
const WIRE = ['#c8322b', '#ece7dc', '#2f6fbd', '#3c9a4f'];

/**
 * Which coil each gap in the rail is wired to, left to right (0 the bow block's, 1 the basket's, 2 the trim block's, 3
 * the stern block's), and which block the berth is for: the one the bathyscaphe keeps with the basket.
 */
interface Variant { wires: readonly [number, number, number, number]; keep: number }
const VARIANTS: readonly Variant[] = [
  { wires: [0, 1, 2, 3], keep: 2 },
  { wires: [2, 0, 3, 1], keep: 0 },
  { wires: [1, 0, 3, 2], keep: 3 },
];
/** The gaps whose coils hold the two blocks to drop: where the bars go. */
const dropGaps = (v: Variant) => [0, 1, 2, 3].filter((g) => v.wires[g] !== BASKET && v.wires[g] !== v.keep);
const barAt = (g: number): Vec3 => [CX[g], DECK_TOP + PLATE_T, RAIL_Z];

export default defineRoom<Variant>({
  id: 'bathyscaphe',
  number: 209,
  title: 'Bathyscaphe',
  group: 'Water',
  abilities: ['combined-mechanisms'],
  goal: 'Bring the bathyscaphe up to its berth with the sample basket under it.',
  notes: 'The bathyscaphe rides up and down on its two guide rods. It rises once it, with whatever it still holds, weighs less than the water it takes the place of, and afloat it floats the higher the lighter it is, its conning tower standing out of the water by as much as it has to spare. Each coil under it holds what hangs in its socket only while a current flows through the coil. The battery, the knife switch, the pilot lamp and the four coils make one loop: the current runs along the brass plates on the gallery and, at each gap between them, down one pair of coloured wires, through a coil and back up to the next plate. The lamp glows by the current round the loop. A copper bar laid in the rail\'s slot across a gap joins the plates either side of it.',
  palette: 'sherbet',
  size: [5, 3, 4.6],
  spawn: { at: [0.3, 0.55], look: [0, 0.7, ZT] },
  physics: { solverIterations: 4 },
  variants: VARIANTS,
  solution: (v) => dropGaps(v).flatMap((g, k) => [{ take: `bar ${k + 1}` }, { put: `bar ${k + 1}`, at: barAt(g) }]),
  build(r, v) {
    // The tank: glass walls on a plinth, steel at the corners.
    const W = 2 * HX + 2 * GLASS, D = 2 * HZ + 2 * GLASS, H = RIM - Y0;
    const ym = Y0 + H / 2;
    r.body({
      name: 'tank', at: [0, 0, ZT], fixed: true, color: SLATE,
      parts: [
        part.box([W + 0.08, Y0 - 0.01, D + 0.08], { at: [0, (Y0 - 0.01) / 2, 0] }),
        // A pale sand floor inside, so the iron shows against it through the water.
        part.box([W, 0.01, D], { at: [0, Y0 - 0.005, 0], color: SAND }),
        part.box([W, H, GLASS], { at: [0, ym, HZ + GLASS / 2], clear: true }),
        part.box([W, H, GLASS], { at: [0, ym, -HZ - GLASS / 2], clear: true }),
        part.box([GLASS, H, 2 * HZ], { at: [HX + GLASS / 2, ym, 0], clear: true }),
        part.box([GLASS, H, 2 * HZ], { at: [-HX - GLASS / 2, ym, 0], clear: true }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.03, H, 0.03], { at: [sx * (HX + GLASS / 2), ym, sz * (HZ + GLASS / 2)], visualOnly: true }))),
      ],
    });
    r.tank({ name: 'water', at: [0, ym, ZT], size: [2 * HX, H, 2 * HZ], water: 2 * HX * 2 * HZ * WATER * 1000 - 16 });

    // The gallery: a deck over the back of the tank, on the side walls and on a post at each end.
    const deckZ = (DECK_FRONT + DECK_BACK) / 2, deckD = DECK_FRONT - DECK_BACK;
    r.body({
      name: 'gallery', at: [0, 0, deckZ], fixed: true, color: TIMBER,
      parts: [
        part.box([2 * DECK_X, DECK_T, deckD], { at: [0, DECK_Y + DECK_T / 2, 0] }),
        ...[-1, 1].map((s) => part.box([0.06, DECK_Y, 0.06], { at: [s * (DECK_X - 0.05), DECK_Y / 2, 0], color: TIMBER_DARK })),
      ],
    });

    // The guide rods the bathyscaphe rides up and down on, from the floor to the gallery.
    r.body({
      name: 'guide rods', at: [0, 0, ZV], fixed: true, color: STEEL,
      parts: [-1, 1].map((s) => part.cylinder(0.008, DECK_Y - Y0, { at: [s * RODS, (Y0 + DECK_Y) / 2, 0] })),
    });

    // The float: a sealed yellow hull on a keel, legs at its ends, an eye round each rod, and a socket under each coil
    // for what it holds: a shoe standing half a millimetre proud of the pole, and a lip round it.
    const legH = KEEL_Y - Y0;
    const at = (x: number, y: number, z = 0): Vec3 => [x, y - HULL_Y, z];
    const socket = (x: number, size: Vec3): PartDef[] => {
      const { clear, lip, depth, shoe } = SOCKET;
      const ix = size[0] / 2 + clear, iz = size[2] / 2 + clear, face = POLE_Y - HOLD;
      const lipD = Math.min(depth, 0.4 * size[1]), ly = face - lipD / 2;
      return [
        part.box([2 * (ix + lip), shoe, 2 * (iz + lip)], { at: at(x, face + shoe / 2) }),
        ...[-1, 1].map((s) => part.box([lip, lipD, 2 * (iz + lip)], { at: at(x + s * (ix + lip / 2), ly) })),
        ...[-1, 1].map((s) => part.box([2 * ix, lipD, lip], { at: at(x, ly, s * (iz + lip / 2)) })),
      ];
    };
    const float = r.body({
      name: 'bathyscaphe', at: [0, HULL_Y, ZV], mass: FLOAT_MASS, color: YELLOW,
      parts: [
        part.cylinder(HULL_R, HULL_L, { rot: [0, 0, 90] }),
        part.box([0.9, KEEL_T, 0.1], { at: at(0, KEEL_Y + KEEL_T / 2), color: HULL_DARK }),
        // Its conning tower, which stands out of the water when it floats, and its rounded ends, drawn only.
        part.box(TOWER, { at: [0, HULL_R + TOWER[1] / 2 - 0.01, 0] }),
        ...[-1, 1].map((s) => part.cylinder(HULL_R * 0.72, 0.05, { at: [s * (HULL_L / 2 + 0.025), 0, 0], rot: [0, 0, 90], visualOnly: true })),
        ...[-1, 1].map((s) => part.cylinder(HULL_R * 0.4, 0.03, { at: [s * (HULL_L / 2 + 0.06), 0, 0], rot: [0, 0, 90], visualOnly: true })),
        // Legs and their feet.
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.02, legH, 0.02], { at: at(sx * LEGS, KEEL_Y - legH / 2, sz * 0.055), color: HULL_DARK }))),
        ...[-1, 1].map((sx) => part.box([0.04, 0.012, 0.16], { at: at(sx * LEGS, Y0 + 0.006), color: HULL_DARK })),
        ...LOADS.flatMap((l, i) => socket(CX[i], l.size).map((p) => ({ ...p, color: HULL_DARK }))),
        // Eyes round the rods, on arms from the keel, drawn only.
        ...[-1, 1].flatMap((s) => [
          part.box([RODS - LEGS - 0.01, 0.012, 0.02], { at: at(s * (LEGS + RODS) / 2, KEEL_Y + KEEL_T / 2), color: HULL_DARK, visualOnly: true }),
          part.cylinder(0.02, 0.02, { at: at(s * RODS, KEEL_Y + KEEL_T / 2), color: HULL_DARK, visualOnly: true }),
        ]),
      ],
    });
    r.slide(r.room, float, { at: [0, HULL_Y, ZV], axis: [0, 1, 0], limits: [-0.02, TOP_Y - HULL_Y], friction: 0.5 });

    // The coils, upside down under the keel, and a brass lug from each terminal post out in front of the hull.
    const coils = CX.map((x, i) => {
      const c = r.electromagnet({ name: `coil ${i + 1}`, at: [x, KEEL_Y, ZV + 0.008], rot: [0, 0, 180], fixed: false, pull: PULL, color: HULL_DARK });
      r.weld(float, c);
      return c;
    });
    const lugs = coils.map((_, i) => [-1, 1].map((s) => {
      const x = CX[i] + s * 0.058, tip = KEEL_Y - 0.04, z0 = ZV + 0.038, zf = ZV + 0.068, top = HULL_Y;
      const lug = r.body({
        name: `coil ${i + 1} ${s < 0 ? 'left' : 'right'} lug`, at: [x, tip, z0], mass: 0.02, metal: true,
        parts: [
          part.box([0.012, 0.006, zf - z0 + 0.006], { at: [0, -0.003, (zf - z0) / 2] }),
          part.box([0.012, top - tip + 0.006, 0.006], { at: [0, (top - tip) / 2 - 0.003, zf - z0] }),
        ],
      });
      r.weld(float, lug);
      return { lug, top: [x, top, zf] as Vec3 };
    }));

    // What the coils hold, each against its shoe: the three ballast blocks, alike but in height, each painted, with an
    // iron cap where its coil holds it; and the basket (an iron lid on wicker, two stones in it). Damped, as they
    // rattle in their sockets under water.
    const damped = { angularDamping: 5, linearDamping: 2 };
    const loads = LOADS.map((l, i) => {
      const c: Vec3 = [CX[i], POLE_Y - HOLD - l.size[1] / 2, ZV];
      const [bx, by, bz] = l.size;
      if (l.name !== 'sample basket') {
        const cap = Math.min(0.008, by * 0.4);
        return r.body({
          name: l.name, at: c, mass: l.mass, color: BALLAST, ...damped,
          parts: [
            part.box([bx, cap, bz], { at: [0, by / 2 - cap / 2, 0], metal: 'iron' }),
            part.box([bx, by - cap, bz], { at: [0, -cap / 2, 0] }),
          ],
        });
      }
      const lid = 0.008, wall = 0.02, post = 0.007;
      return r.body({
        name: l.name, at: c, mass: l.mass, color: WICKER, ...damped,
        parts: [
          part.box([bx, lid, bz], { at: [0, by / 2 - lid / 2, 0], metal: 'iron' }),
          part.box([bx, 0.005, bz], { at: [0, -by / 2 + 0.0025, 0] }),
          ...[-1, 1].map((s) => part.box([0.005, wall, bz], { at: [s * (bx / 2 - 0.0025), -by / 2 + wall / 2, 0] })),
          ...[-1, 1].map((s) => part.box([bx - 0.01, wall, 0.005], { at: [0, -by / 2 + wall / 2, s * (bz / 2 - 0.0025)] })),
          ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([post, by - lid, post], { at: [sx * (bx / 2 - post / 2), -lid / 2, sz * (bz / 2 - post / 2)] }))),
          part.ball(0.017, { at: [-0.017, -by / 2 + 0.005 + 0.017, 0.008], color: STONE }),
          part.ball(0.014, { at: [0.02, -by / 2 + 0.005 + 0.014, -0.01], color: '#7a6f62' }),
        ],
      });
    });

    // The rail: five brass plates along the deck's front edge with a gap over each coil, a lug down the deck's front
    // either side of each gap, and timber cheeks along it, leaving a slot down the plates' middle.
    const edges = [-RAIL_END, ...CX.flatMap((x) => [x - GAP / 2, x + GAP / 2]), RAIL_END];
    const plates: BodyRef[] = [];
    const lugDrop = DECK_TOP + PLATE_T - LUG_Y;
    for (let k = 0; k < 5; k++) {
      const x0 = edges[2 * k], x1 = edges[2 * k + 1], mid = (x0 + x1) / 2;
      const drop = (x: number) => part.box([0.012, lugDrop, 0.006], { at: [x - mid, -lugDrop / 2 + PLATE_T / 2, DECK_FRONT + 0.003 - RAIL_Z] });
      const lugParts: PartDef[] = [];
      if (k > 0) lugParts.push(drop(x0 + 0.012));
      if (k < 4) lugParts.push(drop(x1 - 0.012));
      plates.push(r.body({
        name: `plate ${k + 1}`, at: [mid, DECK_TOP + PLATE_T / 2, RAIL_Z], fixed: true, metal: true,
        parts: [part.box([x1 - x0, PLATE_T, RAIL_D]), ...lugParts],
      }));
    }
    // A bar turned more than a few degrees off the rail rests on the cheeks, clear of the plates. Under each gap a
    // strip of packing, a little thinner than the plates, fills the deck up between them, drawn only.
    const cheekD = (RAIL_D - SLOT) / 2;
    const packing = PLATE_T - 0.0015;
    r.body({
      name: 'rail cheeks', at: [0, DECK_TOP + PLATE_T + CHEEK_H / 2, RAIL_Z], fixed: true, color: TIMBER_DARK,
      parts: [
        ...[-1, 1].map((s) => part.box([2 * RAIL_END, CHEEK_H, cheekD], { at: [0, 0, s * (SLOT / 2 + cheekD / 2)] })),
        ...CX.map((x) => part.box([GAP, packing, RAIL_D + 0.01], {
          at: [x, packing / 2 - PLATE_T - CHEEK_H / 2, 0], color: TIMBER, visualOnly: true, unlined: true,
        })),
      ],
    });
    // The wires: from the lugs either side of each gap down to the two posts of the coil the variant gives it.
    const lugAt = (k: number, side: -1 | 1): Vec3 => [side < 0 ? edges[2 * k] + 0.012 : edges[2 * k + 1] - 0.012, LUG_Y + 0.003, DECK_FRONT + 0.003];
    v.wires.forEach((c, g) => {
      const ends: [number, Vec3][] = [[g, lugAt(g, 1)], [g + 1, lugAt(g + 1, -1)]];
      ends.forEach(([k, from], side) => {
        const l = lugs[c][side];
        const span = trig.hypot(from[0] - l.top[0], from[1] - l.top[1], from[2] - l.top[2]);
        r.wire({ from: [plates[k], from], to: [l.lug, l.top], color: WIRE[c], length: span * 0.8 });
      });
    });

    // The knife switch at the left end of the deck, the pilot lamp beside it, the battery behind the rail: the battery's
    // + to the switch, the switch through the lamp to the first plate, the last plate back to the battery's -.
    const cell = r.battery({ name: 'battery', at: [0, DECK_TOP + 0.06, ZV - 0.24], rot: [0, 180, 0], volts: BATTERY_VOLTS, length: 0.3, radius: 0.06 });
    r.box({ at: [SX + 0.125, DECK_TOP + 0.01, SZ], size: [0.36, 0.02, 0.1], fixed: true, color: SLATE });
    const clip = r.box({ at: [SX, DECK_TOP + 0.02 + 0.035, SZ], size: [0.04, 0.07, 0.04], fixed: true, metal: true });
    const jaw = r.box({ at: [SX + 0.25, DECK_TOP + 0.02 + 0.03, SZ], size: [0.04, 0.06, 0.04], fixed: true, metal: 'copper' });
    const pivot: Vec3 = [SX, DECK_TOP + 0.02 + 0.065, SZ];
    const blade = r.body({
      name: 'blade', at: pivot, mass: 0.2, color: BLACK,
      parts: [part.box([0.27, 0.01, 0.024], { at: [0.125, 0, 0], metal: true }), part.box([0.05, 0.03, 0.03], { at: [0.27, 0.01, 0] })],
    });
    r.hinge(clip, blade, { at: pivot, axis: [0, 0, 1], stops: [0, Math.PI / 3], handle: { name: 'switch', at: [0.27, 0.025, 0] } });
    const lamp = r.bulb({ name: 'pilot lamp', at: LAMP, rot: [0, -90, 0], volts: LAMP_VOLTS, ohms: LAMP_OHMS });
    r.wire({ from: cell.plus, to: [clip, [SX, DECK_TOP + 0.09, SZ - 0.02]], color: BLACK });
    r.wire({ from: [jaw, [SX + 0.25, DECK_TOP + 0.08, SZ + 0.02]], to: lamp.a, color: BLACK });
    r.wire({ from: lamp.b, to: [plates[0], [-RAIL_END + 0.01, DECK_TOP + PLATE_T, RAIL_Z]], color: BLACK });
    r.wire({ from: [plates[4], [RAIL_END - 0.01, DECK_TOP + PLATE_T, RAIL_Z]], to: cell.minus, color: BLACK });

    // The tray at the right end of the deck, and the two bars in it.
    const [tx, ty, tz] = TRAY;
    r.body({
      name: 'tray', at: TRAY, fixed: true, color: TIMBER_DARK,
      parts: [
        part.box([0.19, 0.01, 0.12], { at: [0, 0.005, 0] }),
        ...[-1, 1].map((s) => part.box([0.19, 0.025, 0.01], { at: [0, 0.0125, s * 0.055] })),
      ],
    });
    for (let k = 0; k < 2; k++) {
      r.box({ name: `bar ${k + 1}`, at: [tx, ty + 0.01 + BAR[1] / 2 + 0.001, tz - 0.02 + k * 0.04], size: BAR, mass: 0.1, carry: true, metal: 'copper' });
    }

    // The berth: the bathyscaphe afloat under the gallery, and the basket under it.
    const berth = BERTH[v.keep];
    r.goal(
      r.outline(float, { at: [0, berth, ZV], vertical: 0.01 }),
      r.outline(loads[BASKET], { at: [CX[BASKET], berth - (HULL_Y - POLE_Y) - BASKET_HANG, ZV], horizontal: 0.04, vertical: 0.03, angle: 15 }),
    );
  },
});
