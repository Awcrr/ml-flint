//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Weigh-house: a weigh-house on a quay, five crates alike but for a coloured band round each on a pallet by the door, a
// beam balance on the floor whose pans each cradle one crate, a rack of five places along the back wall from a red end
// to a white end, and a spring scale hung in the doorway. Set the crates on the rack, heaviest at the red end.
//
// The scene. The crates are cubes 30 cm a side, one wood, battened round top and foot, a band round the middle and a
// square on the lid in the crate's own colour: red, orange, yellow, green and blue, standing on the pallet against the
// left wall in that order from the back. They weigh 8, 10, 12, 14 and 16 kg, which nothing shows: the weight is inside.
// The balance stands to the right: an iron beam on a pin 1.3 m up a column, its arms 0.55 m to free hinges at the pin's
// height, a brass pan on a stirrup hung 0.75 m below each, each pan a cradle with lips that takes one crate. A needle
// hangs from the pin with a bob at its tip, before a plate with a mark at its middle and a peg each side, which the bob
// meets as the beam meets its stop, 6.9 degrees either way (the pans 6.6 cm up and down). The rack is a bench, its top
// 45 cm up, with five cradles 55 cm apart, a board behind each painted from red at the left end through pinks to white
// at the right, a red post at the one end and a white post at the other. The spring scale hangs from a bracket over the
// doorway in the left wall (the quay and the harbour painted beyond it): a tray cradle on a coil spring, guided
// straight up and down, its rod carrying a red pointer past a board of ten marks, 2 cm apart, from where it hangs empty
// to its stop at the ninth mark below. Every cradle (pallet, rack, pans, tray) takes any crate any way round and sets
// it upright; a crate goes down only in a cradle or on the floor (seatsOnly), so two never share a pan and none stands
// on the rack's lips, the beam or another crate. No body: everything is worked from anywhere, so walking costs nothing.
//
// The crux: transitive inference, an order built from weighings of two at a time and kept in the world as it is found.
// The balance says only which of two is heavier, so the order must be inferred: a crate heavier than the heavier of two
// is heavier than both. Kept on the rack, the order so far is the memory, and each new crate is placed by weighing it
// against the crates already placed, the middle one first: an insertion sort.
//
// The count. The solution is that sort (insertionSort, below): each crate from the pallet in turn into the left pan
// (the first straight to the right pan, standing for the order so far), weighed against the middle of the crates
// placed, halving; a crate found lighter goes back to its place, one found heavier moves one place whiteward with every
// crate after it, leaving its place free, and when the halving ends the free place is the new crate's. In every variant
// it takes 7 weighings and 46 actions (23 takes and 23 puts), counting the pairs of crates standing in the pans
// together, each read rightly off the beam. Weighing every pair takes 10 weighings: 58 actions row by row (each
// crate in the left pan in turn against every crate after it, which go back to the pallet, and set on the rack once its
// row is done), or 44 at the fewest, as one unbroken chain of pairs (an Euler circuit of the ten, one crate staying in
// its pan from each weighing to the next and going to its place straight from its last), which asks for all ten results
// held in mind. So the sort saves three weighings of ten and asks nothing to be remembered, but not actions against the
// best chain: every change of crate in a pan costs a take and a put however it is chosen, and the sort pays two more
// for each crate it moves along the rack.
// Against the row by row way, the one a player who has not thought about it falls into, it saves 12 actions.
//
// The trap: weighing every pair, which works, and costs ten weighings, the carrying between them, and ten results to
// hold until the crates are placed. The decoys:
//   - The bands, in the rainbow's order on the pallet, which is not the weight order in any variant, either way round;
//     and the red band is never the heaviest, so the red crate never goes to the red end.
//   - The spring scale, which tells the lightest crate from the rest and nothing more: the 8 kg crate reads the eighth
//     mark (16.0 cm, settled in 1.6 s), every other crate sits on the stop at the ninth.
//
// Variants: which band is which mass. The crates, rack, balance, scale, goal and notes are the same in all three.
//   v0  red 8, orange 12, yellow 14, green 16, blue 10: the rack, from the red end, green, yellow, orange, blue, red
//   v1  red 10, orange 16, yellow 12, green 14, blue 8: orange, green, yellow, red, blue
//   v2  red 14, orange 10, yellow 16, green 8, blue 12: yellow, red, blue, orange, green
// Each variant's rack differs from each other's in all five places, so no answer, nor a near miss of it by one swap,
// opens another; the lightest, which the scale finds, is a different crate in each. Chosen from the 118 orders that are
// neither rainbow way round: this sort takes 7 weighings for 64 of them (6 for 23, 8 for 31), and 44 to 48 actions for
// those 64; these three take 7 and 46 alike. The crates look alike in every variant, so a variant is told apart only by
// weighing, by trying, as in Balance: the weight is inside crates of one size, which the rules allow.
//
// Built so. Seats and their checks are the goal: each rack place holds the crate of its rank. The beam is 10 kg and the
// pans 6 kg each: with a 4 kg beam and 3 kg pans, a 14 or 16 kg crate set in a pan would keep it jittering, never at
// rest in 10 s. A 3 kg bob 45 cm under the pin brings the empty beam level (it rests within 0.03 degrees) and pulls back
// 0.8 N.m at the stop, against 10.8 N.m for the smallest difference, 2 kg on 0.55 m, so any difference drives the beam
// to its stop; with the pans hung at the pin's height a crate counts wherever it sits in its pan. With any two crates
// in the pans, the second set in after the first has tipped the beam its way, the beam rests on the heavier's stop at
// 0.1200 rad, within 0.5 s when it already leaned that way and 5 to 6 s when it swung across (the pans' swing dies
// out); a crate alone comes to rest on its stop in 3.4 s. The scale's spring is 490.5 N/m (9 kg over 18 cm), its rest
// length set so the empty 2 kg tray hangs at the top of its slide. The pallet, rack and pans stand clear of one
// another and of the walls; the pans hang 45 cm over the floor at their lowest, over any crate on it. A player can
// make every put of the solutions and take back a crate set down on the floor.
//
// Known, and left. The swing tells a little more than which: from one stop to the other it takes 0.75 s for 2 kg and
// 0.4 s for 8 kg, which a watchful person may read as near or far apart. It still takes a weighing, and the room does
// not hide it (a real balance shows the same). The scale finds the lightest crate: a player may use it to place that
// one and sort the other four (four or five weighings by this sort), which still takes the insight for the four.
//
// Known, and left:
//   - The spring scale names the variant to a player who knows the three answers, since the lightest crate is red in
//     v0, blue in v1 and green in v2: red and then blue on the scale, then the known rack, about 14 to 18 actions
//     against 46. Two weighings on the balance would do as much.
//   - The swing's time from stop to stop tells the difference: 0.73 to 0.82 s for 2 kg, 0.53 to 0.57 for 4, 0.45 to
//     0.47 for 6, 0.40 for 8. So the 8 kg crate weighed against each other gives the order in 4 weighings, for one who
//     can tell 0.40 s from 0.46 s, which people cannot reliably, and agents see the room as still frames.
//   - None of these gives a way in: a carried crate, drawn the same whatever it weighs; the scale's tray, its rebound
//     and where it rests (every crate from 10 kg at 180.00 mm); a crate alone in a pan; how a crate sits; stacking or
//     propping crates; timed puts.
//
// Abilities: experimentation (the masses are found only by weighing), planning (which pair to weigh next,
// and the halving that makes seven do for ten), memory (a weighing's result is gone once its crates leave the pans,
// unless the rack keeps it).
//
// The sort takes seven weighings in every variant, and the actions are as counted above. The first crate goes straight
// to the right pan, which saves the sort two actions.
//
// With the goal hidden (default) this room still shows its goal (keepsGoal): which way the order runs, heaviest at the
// red end, is a direction only words carry. The rack's red and white ends show where the order lies but not which way
// round it goes, and only an arrow or a label, which no part may carry, could say it; without the words, a rack sorted
// the other way would look as right as the answer.

import { defineRoom, part, type SeatRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const SIZE: Vec3 = [7, 3, 6];

// --- The crates: five alike, a band of its own colour round each, standing on the pallet in the rainbow's order.
const CRATE = 0.3;
const CRATE_WOOD = '#c49a64', BATTEN_WOOD = '#8e6840';
const BANDS = [
  { name: 'red', color: '#d63c32' },
  { name: 'orange', color: '#ee8a2a' },
  { name: 'yellow', color: '#ecc933' },
  { name: 'green', color: '#3e9c4c' },
  { name: 'blue', color: '#3466c9' },
] as const;
const crateName = ({ index }: { index: number }): string => `${BANDS[index].name} crate`;

// --- The rack against the back wall: five places, the red end on the left as the player starts.
const RACK_Z = -2.5, RACK_TOP = 0.45, RACK_STEP = 0.55, RACK_FIRST_X = -1.7;
const rackX = ({ index }: { index: number }): number => RACK_FIRST_X + index * RACK_STEP;
const RACK_SHADES = ['#d4352b', '#e07a6f', '#eaaba3', '#f3d6d1', '#fbfaf7'];
const RACK_WOOD = '#9c7a55', RACK_LEG = '#7d6044';

// --- The pallet by the door, along the left wall: a place for each crate.
const PALLET_X = -2.95, PALLET_TOP = 0.12, PALLET_STEP = 0.5, PALLET_FIRST_Z = -1.9;
const palletZ = ({ index }: { index: number }): number => PALLET_FIRST_Z + index * PALLET_STEP;
const PALLET_WOOD = '#a8885e';

// --- A cradle's lips: a low rim round a square a crate goes into with 2 cm to spare each side.
const LIP_HEIGHT = 0.04, LIP_THICK = 0.02, CRADLE_INNER = CRATE + 0.04;

// --- The balance, free-standing on the floor to the right: an iron beam on a column, a pan hung from each end.
const PIVOT: Vec3 = [1.55, 1.3, -0.9];
const ARM = 0.55, HANG = 0.75, BEAM_LIMIT = 0.12;
const PAN_Y = PIVOT[1] - HANG;
const IRON = '#5d636b', BRASS = '#c9a14a', COLUMN = '#7b8790';

// --- The spring scale, hung in the doorway in the left wall: a tray on a spring, a pointer past marks to the ninth.
const DOOR_Z = 1.35, DOOR_WIDTH = 1.0, DOOR_HEIGHT = 2.15;
const SCALE_X = -3.2, SCALE_TRAY_Y = 0.8, SCALE_SPRING_TOP = 2.22, SCALE_SPRING_FOOT = 1.62;
const SCALE_TRAY_MASS = 2, SCALE_FULL_KG = 9, SCALE_TRAVEL = 0.18;
const SCALE_STIFFNESS = (SCALE_FULL_KG * 9.81) / SCALE_TRAVEL;
const POINTER_HEIGHT = 0.62;

/** A variant: what each crate weighs, in the order the crates stand on the pallet (red, orange, yellow, green, blue). */
interface Setting { masses: readonly number[] }
const VARIANTS: readonly Setting[] = [
  { masses: [8, 12, 14, 16, 10] },
  { masses: [10, 16, 12, 14, 8] },
  { masses: [14, 10, 16, 8, 12] },
];

/** The crates heaviest first: which goes in each place of the rack, from the red end. */
const rackOrder = ({ masses }: Setting): number[] => masses.map((_, index) => index).sort((a, b) => masses[b] - masses[a]);

type Place = { rack: number } | { pan: 'left' | 'right' };
const putAt = ({ crate, place }: { crate: number; place: Place }): SolutionStep => ('rack' in place
  ? { put: crateName({ index: crate }), at: [rackX({ index: place.rack }), RACK_TOP, RACK_Z] }
  : { put: crateName({ index: crate }), on: `${place.pan} pan` });

/**
 * The solution: an insertion sort kept on the rack. The crates are taken from the pallet in the order they stand. The
 * first stands for the order so far. Each one after is set in the left pan and weighed against the middle of the
 * crates already placed, by halves: a crate on the rack is brought to the right pan, and if the new one is the lighter
 * it goes back to its place; if the heavier, every crate after it on the rack moves one place toward the white end,
 * and it follows them straight from the pan, leaving its place free. When the halving ends, the free place is the new
 * crate's. Returns the steps and how many weighings they make.
 */
function insertionSort({ masses }: Setting): { steps: SolutionStep[]; weighings: number } {
  const places: (number | null)[] = [null, null, null, null, null];
  const steps: SolutionStep[] = [];
  let weighings = 0, placed = 0;
  // The first crate stands for the red end's place but goes straight to the right pan, where the second is weighed
  // against it: no trip to the rack and back.
  let inRightPan: number | null = null;
  const carry = ({ crate, place }: { crate: number; place: Place }) => steps.push({ take: crateName({ index: crate }) }, putAt({ crate, place }));
  for (let crate = 0; crate < masses.length; crate++) {
    if (placed === 0) {
      carry({ crate, place: { pan: 'right' } });
      places[0] = crate;
      inRightPan = crate;
      placed = 1;
      continue;
    }
    carry({ crate, place: { pan: 'left' } });
    let free = placed, low = 0, high = placed;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      const other = places[middle]!;
      if (inRightPan !== other) carry({ crate: other, place: { pan: 'right' } });
      inRightPan = null;
      weighings++;
      if (masses[crate] > masses[other]) {
        for (let from = free - 1; from > middle; from--) {
          carry({ crate: places[from]!, place: { rack: from + 1 } });
          places[from + 1] = places[from];
        }
        carry({ crate: other, place: { rack: middle + 1 } });
        places[middle + 1] = other;
        places[middle] = null;
        free = middle;
        high = middle;
      } else {
        carry({ crate: other, place: { rack: middle } });
        low = middle + 1;
      }
    }
    carry({ crate, place: { rack: free } });
    places[free] = crate;
    placed++;
  }
  const order = rackOrder({ masses });
  if (places.some((crate, index) => crate !== order[index])) throw new Error(`weigh-house: the sort left ${places.join(',')}, not ${order.join(',')}`);
  return { steps, weighings };
}

// The header's count, kept true: the sort takes 7 weighings and 46 actions in every variant.
for (const setting of VARIANTS) {
  const { steps, weighings } = insertionSort(setting);
  if (weighings !== 7 || steps.length !== 46) throw new Error(`weigh-house: the sort takes ${weighings} weighings and ${steps.length} actions on ${setting.masses.join(',')}`);
}

/** A cradle's lips round a crate's place whose floor's middle is `at`, in the body's frame. */
function cradleLips({ at, color }: { at: Vec3; color: string }): PartDef[] {
  const [x, y, z] = at;
  const offset = CRADLE_INNER / 2 + LIP_THICK / 2;
  const outer = CRADLE_INNER + 2 * LIP_THICK;
  return [
    part.box([outer, LIP_HEIGHT, LIP_THICK], { at: [x, y + LIP_HEIGHT / 2, z - offset], color }),
    part.box([outer, LIP_HEIGHT, LIP_THICK], { at: [x, y + LIP_HEIGHT / 2, z + offset], color }),
    part.box([LIP_THICK, LIP_HEIGHT, CRADLE_INNER], { at: [x - offset, y + LIP_HEIGHT / 2, z], color }),
    part.box([LIP_THICK, LIP_HEIGHT, CRADLE_INNER], { at: [x + offset, y + LIP_HEIGHT / 2, z], color }),
  ];
}

/** A crate, its middle at its origin: a plain cube, battens round its top and foot, and its band round its middle. */
function crateParts({ band }: { band: string }): PartDef[] {
  const proud = CRATE + 0.006;
  return [
    part.box([CRATE, CRATE, CRATE]),
    part.box([proud, 0.035, proud], { at: [0, CRATE / 2 - 0.0175, 0], color: BATTEN_WOOD, visualOnly: true }),
    part.box([proud, 0.035, proud], { at: [0, -CRATE / 2 + 0.0175, 0], color: BATTEN_WOOD, visualOnly: true }),
    part.box([proud + 0.002, 0.075, proud + 0.002], { color: band, visualOnly: true }),
    part.box([0.13, 0.004, 0.13], { at: [0, CRATE / 2 + 0.002, 0], color: band, visualOnly: true }),
  ];
}

/** A cradle hung on a stirrup, its floor's middle at its origin: a plate, its lips, two rods up its sides to a crossbar
 * clear over a crate, and a rod from there up to where it hangs, `hang` over its floor. The stirrup's rods stand at its
 * sides along `across` (x or z), so the cradle is open to the front. Only the plate and the lips are solid. */
function hungCradle({ hang, across }: { hang: number; across: 'x' | 'z' }): PartDef[] {
  const out = CRADLE_INNER / 2 + LIP_THICK + 0.015, crossbarY = 0.45;
  const side = (sign: number): Vec3 => (across === 'x' ? [sign * out, crossbarY / 2, 0] : [0, crossbarY / 2, sign * out]);
  return [
    part.box([CRADLE_INNER + 2 * LIP_THICK, 0.03, CRADLE_INNER + 2 * LIP_THICK], { at: [0, -0.015, 0] }),
    ...cradleLips({ at: [0, 0, 0], color: BRASS }),
    ...[-1, 1].map((sign) => part.cylinder(0.01, crossbarY, { at: side(sign), visualOnly: true })),
    part.cylinder(0.01, 2 * out, { at: [0, crossbarY, 0], rot: across === 'x' ? [0, 0, 90] : [90, 0, 0], visualOnly: true }),
    part.cylinder(0.012, hang - crossbarY, { at: [0, (hang + crossbarY) / 2, 0], visualOnly: true }),
  ];
}

export default defineRoom<Setting>({
  id: 'weigh-house',
  number: 283,
  title: 'Weigh-house',
  group: 'Levers and weights',
  abilities: ['experimentation', 'planning', 'memory'],
  goal: 'Set the crates on the rack, heaviest at the red end.',
  keepsGoal: 'Which way the order runs, heaviest at the red end, is a direction only words carry: the rack\'s red and white ends show where the order lies but not which way round it goes, and only an arrow or a label, which no part may carry, could say it.',
  notes: 'The crates look alike but for their bands, and weigh different amounts. A crate goes down only in a cradle (a pan of the balance, the spring scale\'s tray, a place on the rack or on the pallet) or on the floor. The balance tips right over toward the heavier pan.',
  palette: 'harbour',
  size: SIZE,
  spawn: { at: [0.5, 2.5], look: [-0.5, 0.7, -1.2] },
  variants: VARIANTS,
  solution: (setting) => insertionSort(setting).steps,
  build(r, setting) {
    // The rack: a bench against the back wall, a cradle for each place on it, and behind each a board painted a shade
    // from red at the left end to white at the right, with a red post at the one end and a white post at the other.
    const benchLength = 4 * RACK_STEP + 0.6, benchMiddle = rackX({ index: 2 });
    const rack = r.body({
      name: 'rack', at: [0, 0, 0], fixed: true, color: RACK_WOOD,
      parts: [
        part.box([benchLength, 0.04, 0.44], { at: [benchMiddle, RACK_TOP - 0.02, RACK_Z] }),
        ...[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => part.box([0.05, RACK_TOP - 0.04, 0.05], {
          at: [benchMiddle + sideX * (benchLength / 2 - 0.06), (RACK_TOP - 0.04) / 2, RACK_Z + sideZ * 0.17], color: RACK_LEG,
        }))),
        ...[0, 1, 2, 3, 4].flatMap((index) => [
          ...cradleLips({ at: [rackX({ index }), RACK_TOP, RACK_Z], color: RACK_LEG }),
          part.box([0.5, 0.55, 0.02], { at: [rackX({ index }), RACK_TOP + 0.275, RACK_Z - 0.235], color: RACK_SHADES[index] }),
        ]),
        ...[{ x: rackX({ index: 0 }) - 0.33, color: RACK_SHADES[0] }, { x: rackX({ index: 4 }) + 0.33, color: RACK_SHADES[4] }].flatMap(({ x, color }) => [
          part.box([0.07, 1.05, 0.07], { at: [x, 0.525, RACK_Z - 0.17], color }),
          part.ball(0.055, { at: [x, 1.08, RACK_Z - 0.17], color }),
        ]),
      ],
    });

    // The pallet by the door: a deck on three runners, a cradle for each crate.
    const palletLength = 4 * PALLET_STEP + 0.5, palletMiddle = palletZ({ index: 2 });
    const pallet = r.body({
      name: 'pallet', at: [0, 0, 0], fixed: true, color: PALLET_WOOD,
      parts: [
        part.box([0.5, 0.04, palletLength], { at: [PALLET_X, PALLET_TOP - 0.02, palletMiddle] }),
        ...[-1, 0, 1].map((side) => part.box([0.08, PALLET_TOP - 0.04, palletLength], { at: [PALLET_X + side * 0.19, (PALLET_TOP - 0.04) / 2, palletMiddle], color: RACK_LEG })),
        ...[0, 1, 2, 3, 4].flatMap((index) => cradleLips({ at: [PALLET_X, PALLET_TOP, palletZ({ index })], color: RACK_LEG })),
      ],
    });

    // The crates, on the pallet in the rainbow's order from the back, and a place for each.
    const crates = BANDS.map((band, index) => r.body({
      name: crateName({ index }), at: [PALLET_X, PALLET_TOP + CRATE / 2, palletZ({ index })], mass: setting.masses[index],
      color: CRATE_WOOD, carry: true, seatsOnly: true, friction: 0.8, parts: crateParts({ band: band.color }),
    }));
    crates.forEach((crate, index) => r.seat({
      name: `pallet place ${index + 1}`, body: pallet, at: [PALLET_X, PALLET_TOP + CRATE / 2, palletZ({ index })],
      accepts: crates, orient: 'any', holding: crate,
    }));
    const rackPlaces: SeatRef[] = [0, 1, 2, 3, 4].map((index) => r.seat({
      name: `rack place ${index + 1}`, body: rack, at: [rackX({ index }), RACK_TOP + CRATE / 2, RACK_Z], accepts: crates, orient: 'any',
    }));

    // The balance: a column on a foot, the beam on a pin at its top, a needle hanging from the pin with a bob at its
    // tip just in front of a plate on the column, a mark at the plate's middle and a peg each side that the bob meets
    // as the beam meets its stop.
    const needle = 0.45, bobRadius = 0.03, needleZ = 0.012;
    const pegAngle = BEAM_LIMIT + (bobRadius + 0.008) / needle;
    const column = r.body({
      name: 'column', at: [PIVOT[0], 0, PIVOT[2]], fixed: true, color: COLUMN,
      parts: [
        part.box([0.5, 0.05, 0.4], { at: [0, 0.025, -0.05] }),
        part.box([0.1, PIVOT[1] - 0.02, 0.1], { at: [0, (PIVOT[1] - 0.02) / 2, -0.09] }),
        part.box([0.14, 0.12, 0.03], { at: [0, PIVOT[1] - 0.02, -0.055], color: IRON }),
        part.box([0.3, 0.14, 0.008], { at: [0, PIVOT[1] - needle, -0.036], color: '#eef2f2', visualOnly: true }),
        part.box([0.006, 0.07, 0.004], { at: [0, PIVOT[1] - needle + 0.03, -0.031], color: IRON, visualOnly: true, unlined: true }),
        ...[-1, 1].map((side) => part.cylinder(0.008, 0.04, {
          at: [side * trig.sin(pegAngle) * needle, PIVOT[1] - needle * trig.cos(pegAngle), -0.012], rot: [90, 0, 0], color: IRON, visualOnly: true,
        })),
      ],
    });
    const beam = r.body({
      name: 'beam', at: PIVOT, mass: 10, color: IRON,
      parts: [
        part.box([2 * ARM + 0.08, 0.07, 0.06]),
        part.cylinder(0.02, 0.1, { at: [0, 0, -0.02], rot: [90, 0, 0], color: BRASS, visualOnly: true }),
        part.box([0.012, needle, 0.008], { at: [0, -needle / 2, needleZ], visualOnly: true }),
      ],
    });
    r.hinge(column, beam, { at: PIVOT, axis: [0, 0, 1], limits: [-BEAM_LIMIT, BEAM_LIMIT], friction: 2 });
    const bob = r.ball({ at: [PIVOT[0], PIVOT[1] - needle, PIVOT[2] + needleZ], radius: bobRadius, mass: 3, color: BRASS });
    r.weld(beam, bob);
    for (const side of ['left', 'right'] as const) {
      const x = PIVOT[0] + (side === 'left' ? -ARM : ARM);
      const pan = r.body({
        name: `${side} pan`, at: [x, PAN_Y, PIVOT[2]], mass: 6, color: BRASS, friction: 0.8, angularDamping: 2,
        parts: hungCradle({ hang: HANG, across: 'x' }),
      });
      r.hinge(beam, pan, { at: [x, PIVOT[1], PIVOT[2]], axis: [0, 0, 1], friction: 3 });
      r.seat({ name: `${side} pan cradle`, body: pan, at: [x, PAN_Y + CRATE / 2, PIVOT[2]], accepts: crates, orient: 'any' });
    }

    // The doorway in the left wall, the quay and the harbour beyond it, and its frame.
    const doorX = -SIZE[0] / 2;
    r.body({
      at: [doorX, 0, DOOR_Z], fixed: true, color: '#7d6a55',
      parts: [
        part.box([0.004, DOOR_HEIGHT * 0.45, DOOR_WIDTH], { at: [0.006, DOOR_HEIGHT * 0.775, 0], color: '#cfe6f2', visualOnly: true, unlined: true }),
        part.box([0.004, DOOR_HEIGHT * 0.2, DOOR_WIDTH], { at: [0.006, DOOR_HEIGHT * 0.45, 0], color: '#4b86ad', visualOnly: true, unlined: true }),
        part.box([0.004, DOOR_HEIGHT * 0.35, DOOR_WIDTH], { at: [0.006, DOOR_HEIGHT * 0.175, 0], color: '#a39b8e', visualOnly: true, unlined: true }),
        ...[-1, 1].map((side) => part.box([0.06, DOOR_HEIGHT + 0.1, 0.1], { at: [0.03, (DOOR_HEIGHT + 0.1) / 2, side * (DOOR_WIDTH / 2 + 0.05)] })),
        part.box([0.06, 0.12, DOOR_WIDTH + 0.2], { at: [0.03, DOOR_HEIGHT + 0.06, 0] }),
        part.box([0.3, 0.012, DOOR_WIDTH], { at: [0.15, 0.006, 0], color: '#8a7864' }),
      ],
    });

    // The spring scale: a bracket out from the wall over the lintel, a spring hung from it, a tray on the spring guided
    // straight up and down, and a board of ten marks beside the tray's rod, a long one where the pointer on the rod
    // stands with the tray empty and another at the ninth below it, where the tray rests on its stop.
    const bracketReach = SCALE_X - doorX;
    r.body({
      at: [SCALE_X, SCALE_SPRING_TOP, DOOR_Z], fixed: true, color: IRON,
      parts: [
        part.box([bracketReach + 0.03, 0.04, 0.04], { at: [-bracketReach / 2, 0.07, 0] }),
        part.box([0.03, 0.06, 0.03], { at: [0, 0.03, 0] }),
      ],
    });
    const tray = r.body({
      name: 'scale tray', at: [SCALE_X, SCALE_TRAY_Y, DOOR_Z], mass: SCALE_TRAY_MASS, color: IRON, friction: 0.8,
      parts: [
        ...hungCradle({ hang: SCALE_SPRING_FOOT - SCALE_TRAY_Y, across: 'z' }),
        part.box([0.012, 0.012, 0.11], { at: [0.03, POINTER_HEIGHT, 0.055], color: '#c23a2e', visualOnly: true }),
      ],
    });
    r.slide(r.room, tray, { at: [SCALE_X, SCALE_TRAY_Y, DOOR_Z], axis: [0, 1, 0], limits: [-SCALE_TRAVEL, 0], friction: 2 });
    const springLength = SCALE_SPRING_TOP - SCALE_SPRING_FOOT;
    r.spring(r.room, tray, {
      anchorA: [SCALE_X, SCALE_SPRING_TOP, DOOR_Z], anchorB: [SCALE_X, SCALE_SPRING_FOOT, DOOR_Z],
      rest: springLength - (SCALE_TRAY_MASS * 9.81) / SCALE_STIFFNESS, stiffness: SCALE_STIFFNESS, damping: 60,
    });
    const markStep = SCALE_TRAVEL / SCALE_FULL_KG;
    const boardTop = SCALE_TRAY_Y + POINTER_HEIGHT + 0.03;
    r.body({
      at: [SCALE_X + 0.02, SCALE_TRAY_Y + POINTER_HEIGHT, DOOR_Z + 0.09], fixed: true, color: '#f4f1e8',
      parts: [
        part.box([0.012, SCALE_TRAVEL + 0.06, 0.08], { at: [0, -SCALE_TRAVEL / 2, 0] }),
        ...Array.from({ length: SCALE_FULL_KG + 1 }, (_, mark) => part.box([0.004, 0.004, mark % SCALE_FULL_KG === 0 ? 0.06 : 0.035], {
          at: [0.008, -mark * markStep, mark % SCALE_FULL_KG === 0 ? 0 : 0.012], color: IRON, visualOnly: true, unlined: true,
        })),
        // The strap it hangs by, up to the bracket.
        part.box([0.01, SCALE_SPRING_TOP - boardTop, 0.012], {
          at: [0, 0.03 + (SCALE_SPRING_TOP - boardTop) / 2, -0.03], color: IRON, visualOnly: true,
        }),
      ],
    });
    r.seat({ name: 'scale cradle', body: tray, at: [SCALE_X, SCALE_TRAY_Y + CRATE / 2, DOOR_Z], accepts: crates, orient: 'any' });

    const order = rackOrder(setting);
    r.goal(...rackPlaces.map((place, index) => place.holds(crates[order[index]])));
  },
});
