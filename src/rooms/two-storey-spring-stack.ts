//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two-storey spring stack: coil springs seat in two storeys under a platform. Settle the platform in its ghost.
//
// A spring stack stands 2 m in front of the player. On a fixed base plate (its top 5 cm up) with a guide post at
// each end rides a deck, 1 kg, on a vertical slide, and above it a platform, 1.5 kg, on another. Each storey, base
// to deck and deck to platform, has a stop 10 cm tall at each end and three spring seats side by side, each marked by
// a shallow cup. The coils are all 30 cm long when free and 10 cm across, their wire thicker the stiffer they are.
// One, 150 N/m, starts in the upper storey's middle seat; the lower storey is empty, so the deck rests on its stops
// and the platform's top stands at 0.472 m. Three more coils stand on a mat on the floor to the right, left to right
// 350, 100 and 500 N/m, with a fourth place free, and four oak cubes of one density, 1, 2, 3 and 4.5 kg, stand in a
// row on a mat in front. A ghost of the platform stands over it, at one of three heights (the variants, below).
//
// Coils side by side in one storey share its load, so the storey stands stiffer but never taller than a free coil:
// with the three stiffest in the upper storey the platform's top reaches only 0.555, and one storey alone can never
// lift it further, 8 mm under the lowest ghost. A coil in the other storey carries the whole load above it and is
// squeezed further, but it lifts the platform by a whole storey; which coils stand in each storey, alone or side by
// side, then sets how high. The cubes are in no cheapest answer, but costlier answers use them (below).
//
// Variants: how high the ghost stands, and so which coils go where. The stack, the coils, the cubes and where each
// starts are the same in all three; only the ghost moves. Each answer takes two moves, and each needs coils in both
// storeys, since one storey alone stops 0.8, 6.1 and 10.8 cm under the three ghosts:
//   v0: the ghost's top at 0.563 m, 9.2 cm over the platform at the start: the 150 moved under the deck and the 350
//       set on the deck in its place.
//   v1: at 0.616 m, 14.4 cm over: the 100 and the 350 side by side under the deck, the 150 left on it.
//   v2: at 0.663 m, 19.1 cm over: the 500 under the deck and the 100 on the deck beside the 150.
// In v0, with the 150 left on the deck, no coil under it will do: the 350 there lifts the platform 3.8 cm over the
// ghost, the 500 5.9 cm over, and the 100 cannot lift the deck off its stops. The 150 goes under the deck instead,
// where it carries deck and platform and is squeezed 16.4 cm, and the 350 on the deck carries the platform alone and is
// squeezed 4.2 cm (the 500 there overshoots 1.4 cm, the 350 and the 100 side by side 1 cm). In v1 no single coil under
// the deck will do with the 150 left on it: the 500 stops 7 mm over the ghost and the 350 1.4 cm under; side by side,
// the 100 and the 350 carry the load as 450 N/m, squeezed 5.5 cm, and settle it there. In v2 the 500 under the deck
// stops 4 cm short, and of the coils that could join it only the 100 beside the 150 reaches the ghost (the 350 there
// overshoots 2.8 cm; the 100 or the 350 beside the 500 stops 3.2 or 2 cm short). Of the arrangements as cheap as an
// answer, the nearest to each ghost are the three stiffest on the deck, 8 mm under v0's; the 500 alone under the deck,
// 7 mm over v1's; and the 350 under the deck with the 500 beside the 150, 1.4 cm over v2's.
//
// No variant's answer opens another, nor lies on the way to another's. Each settles the platform 4.6 cm or more from
// the other ghosts, and what settles in one ghost lies far in moves from what settles in another. So no answer with a
// move or two added opens another variant. Each
// ghost holds the platform to 5 mm in height, and every arrangement that settles in one has coils in both storeys: 9
// in v0's, within 2.9 mm of it, every other arrangement 6.8 mm or more from it; 5 in v1's, within 3 mm, the rest 6.9
// mm or more away; 6 in v2's, within 2.8 mm, the rest 7.3 mm or more away. The costlier ones all load the platform, as
// the 350 and the 500 under the deck, the 150 on it and the 1 kg cube (v0); the 500 under it, the 350 beside the 150
// and the 2 kg cube (v1); the 500 under it, the 350 and the 100 beside the 150 and the 1 kg cube (v2). The ghosts stand
// 1 mm under, 1.6 mm under and 1 mm over where Hooke's law settles their answers, to sit midway between the
// arrangements nearest them.
//
// A player tells the variants apart by the gap between the platform and its ghost at the start, 9.2, 14.4 or 19.1 cm,
// each about 5 cm from the next.
//
// Built so: the coils and the cubes go only into seats (a coil into a storey's seat or a place on its mat, a cube into
// a place on its mat or one of three on the platform), so nothing is ever set loose in a storey: with the pieces free,
// two cubes knocked over and laid one on the other under the deck would solve it with one storey of coils. A lip round
// the platform's top keeps a cube from being slid off it. Every arrangement the pieces can make (which coils in which
// storey, which cubes on the platform) settles within 0.6 mm of Hooke's law within 2 cm of any ghost (2.3 mm under the
// heaviest loads, far below them), within two seconds, so the platform never lingers in a ghost on its way through.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const G = 9.81;
const Z = -1.0; // the stack's depth
const BASE: Vec3 = [0.72, 0.05, 0.24];
const BASE_TOP = BASE[1];
const STOP: Vec3 = [0.05, 0.1, 0.16]; // a stop at each end of each storey
const STOP_X = 0.265;
const DECK: Vec3 = [0.6, 0.04, 0.2];
const PLATFORM: Vec3 = [0.6, 0.08, 0.24];
const M_DECK = 1.0, M_PLATFORM = 1.5;
const POST_X = 0.335; // the guide posts, either end
const POST: Vec3 = [0.04, 0.82, 0.05];
const SEATS = [-0.15, 0, 0.15]; // three seats side by side in each storey
const SIDES = ['left', 'middle', 'right'];

const L = 0.3, R = 0.05; // every coil's free length and radius
// The coils: the one in the upper storey's middle seat, then those on the floor to the right, left to right.
const FIRST = 150;
const LOOSE = [350, 100, 500];
const coilMass = (k: number) => 0.005 * Math.sqrt(k); // wire as thick as the fourth root of the rate

// The deck is built on its stops (the lower storey starts empty); the platform where the first coil holds it up.
const DECK_Y = BASE_TOP + STOP[1] + DECK[1] / 2;
const DECK_TOP = DECK_Y + DECK[1] / 2;
const PLATFORM_Y = DECK_TOP + L - (M_PLATFORM * G) / FIRST + PLATFORM[1] / 2;

/**
 * A version of the room: the coils its answer stands under the deck and on it, and how far its ghost stands over where
 * Hooke's law settles the platform so.
 */
interface Variant { under: number[]; over: number[]; raise: number }
const VARIANTS: Variant[] = [
  { under: [FIRST], over: [350], raise: -0.001 },
  { under: [100, 350], over: [FIRST], raise: -0.0016 },
  { under: [500], over: [FIRST, 100], raise: 0.001 },
];
const sumOfRates = (rates: number[]) => rates.reduce((total, rate) => total + rate, 0);
// Where the platform's centre settles with those coils, by Hooke's law: each storey is squeezed by the load it carries
// over the rates of its coils side by side.
const settled = ({ under, over }: Variant) =>
  BASE_TOP + (L - ((M_DECK + M_PLATFORM) * G) / sumOfRates(under)) + DECK[1] + (L - (M_PLATFORM * G) / sumOfRates(over)) + PLATFORM[1] / 2;

const OAK = '#9a6236', OAK_DENSITY = 700; // the cubes' sides follow from their masses
const BLOCKS = [1, 2, 3, 4.5];
const BLOCK_X = [-0.5, -0.24, 0.06, 0.4];
const BLOCK_Z = Z + 0.6;
const COIL_X = [0.65, 0.85, 1.05, 1.25]; // the coils' places on the floor: the last is free
const RIM = 0.02, RIM_T = 0.012; // the lip round the platform's top
const PLATFORM_TOP = PLATFORM_Y + PLATFORM[1] / 2;
const TRAY = [-0.19, 0, 0.19]; // where a cube stands on the platform
const STEEL = '#6f7680', MAT = '#d9c9a8';

export default defineRoom({
  id: 'two-storey-spring-stack',
  number: 149,
  title: 'Two-storey spring stack',
  group: 'Springs',
  abilities: ['experimentation', 'quantitative-reasoning'],
  goal: 'Make the platform settle in its ghost.',
  notes: 'The deck and the platform each ride up and down between the guide posts, and rest on the stops below them when nothing holds them up. A coil set in a seat pushes up the plate above it; the stiffer a coil, the thicker its wire. The coils under the deck hold up the deck and everything on it; the coils on the deck hold up the platform. The cubes are all of one oak.',
  palette: 'sunroom',
  size: [6, 3, 5],
  spawn: { at: [0.15, Z + 2], look: [0.1, 0.35, Z] },
  variants: VARIANTS,
  // The answer's coils under the deck, into the middle seat and then the one on its right; then its coil for the deck,
  // into the middle seat if the first coil has left it, else beside it on the right.
  solution: ({ under, over }) => [
    ...under.flatMap((rate, i): SolutionStep[] => [{ take: `coil ${rate}` }, { put: `coil ${rate}`, at: [[0, SEATS[2]][i], BASE_TOP, Z] }]),
    ...over.filter((rate) => rate !== FIRST).flatMap((rate): SolutionStep[] => [
      { take: `coil ${rate}` }, { put: `coil ${rate}`, on: 'deck', offset: [under.includes(FIRST) ? 0 : SEATS[2], 0] }]),
  ],
  build(r, variant) {
    const stop = (x: number, y: number): PartDef => part.box(STOP, { at: [x, y, 0] });
    // A shallow cup marks each seat, for show.
    const cups = (y: number): PartDef[] => SEATS.map((x) => part.cylinder(R + 0.008, 0.008, { at: [x, y + 0.004, 0], color: STEEL, visualOnly: true }));
    // A collar round each guide post, for show: two cheeks either side of the post.
    const collar = (h: number): PartDef[] => [-1, 1].flatMap((s) => [-1, 1].map((sz) =>
      part.box([0.07, h, 0.01], { at: [s * POST_X, 0, sz * (POST[2] / 2 + 0.008)], color: STEEL, visualOnly: true })));

    // The base plate, its stops and the guide posts.
    const base = r.body({
      name: 'base', at: [0, 0, Z], fixed: true,
      parts: [
        part.box(BASE, { at: [0, BASE_TOP / 2, 0] }),
        stop(-STOP_X, BASE_TOP + STOP[1] / 2), stop(STOP_X, BASE_TOP + STOP[1] / 2), ...cups(BASE_TOP),
        // Mats on the floor where the coils and the cubes stand when they are not in use, for show.
        part.box([COIL_X[3] - COIL_X[0] + 0.16, 0.004, 0.16], { at: [(COIL_X[0] + COIL_X[3]) / 2, 0.002, 0], color: MAT, visualOnly: true }),
        part.box([BLOCK_X[3] - BLOCK_X[0] + 0.24, 0.004, 0.22], { at: [(BLOCK_X[0] + BLOCK_X[3]) / 2, 0.002, BLOCK_Z - Z], color: MAT, visualOnly: true }),
        ...[-1, 1].flatMap((s) => [
          part.box(POST, { at: [s * POST_X, BASE_TOP + POST[1] / 2, 0], color: STEEL }),
          part.box([0.06, 0.03, 0.07], { at: [s * POST_X, BASE_TOP + POST[1] + 0.015, 0], color: STEEL }),
        ]),
      ],
    });

    // The deck: its own stops on top, for the platform to rest on.
    const deck = r.body({
      name: 'deck', at: [0, DECK_Y, Z], mass: M_DECK, role: 'cargo', color: 3,
      parts: [part.box(DECK), stop(-STOP_X, DECK[1] / 2 + STOP[1] / 2), stop(STOP_X, DECK[1] / 2 + STOP[1] / 2),
        ...cups(DECK[1] / 2), ...collar(DECK[1])],
    });
    r.slide(r.room, deck, { at: [0, DECK_Y, Z], axis: [0, 1, 0], limits: [-0.01, 0.2], friction: 8 });

    // The platform: a lip round its top keeps a cube from being slid off.
    const lip = (w: number, d: number, x: number, z: number): PartDef => part.box([w, RIM, d], { at: [x, PLATFORM[1] / 2 + RIM / 2, z] });
    const platform = r.body({
      name: 'platform', at: [0, PLATFORM_Y, Z], mass: M_PLATFORM, role: 'cargo', color: 0,
      parts: [
        part.box(PLATFORM),
        lip(PLATFORM[0], RIM_T, 0, (RIM_T - PLATFORM[2]) / 2), lip(PLATFORM[0], RIM_T, 0, (PLATFORM[2] - RIM_T) / 2),
        lip(RIM_T, PLATFORM[2] - 2 * RIM_T, (RIM_T - PLATFORM[0]) / 2, 0), lip(RIM_T, PLATFORM[2] - 2 * RIM_T, (PLATFORM[0] - RIM_T) / 2, 0),
        ...collar(PLATFORM[1]),
      ],
    });
    r.slide(r.room, platform, { at: [0, PLATFORM_Y, Z], axis: [0, 1, 0], limits: [DECK_TOP + STOP[1] + PLATFORM[1] / 2 - 0.02 - PLATFORM_Y, 0.27], friction: 8 });

    // The coils go only into seats: a storey's spring seats, or their places on the floor to the right. The first
    // stands in the upper storey's middle seat, the rest on the floor, the last place there free.
    const first = r.coil({ name: `coil ${FIRST}`, at: [0, DECK_TOP, Z], radius: R, length: L, stiffness: FIRST, mass: coilMass(FIRST), seatsOnly: true });
    const loose = LOOSE.map((k, i) => r.coil({ name: `coil ${k}`, at: [COIL_X[i], 0, Z], radius: R, length: L, stiffness: k, mass: coilMass(k), seatsOnly: true }));
    const coils = [first, ...loose];
    SEATS.forEach((x, i) => {
      r.seat({ name: `lower ${SIDES[i]}`, body: base, at: [x, BASE_TOP, Z], radius: 0.15, attach: 'spring', under: deck });
      r.seat({ name: `upper ${SIDES[i]}`, body: deck, at: [x, DECK_TOP, Z], radius: 0.15, attach: 'spring', under: platform, holding: x === 0 ? first : undefined });
    });
    COIL_X.forEach((x, i) => r.seat({ name: `coil place ${i}`, at: [x, 0, Z], radius: 0.1, accepts: coils, holding: loose[i] }));

    // The oak cubes, their origin at their foot. They too go only into seats: their places in the row on the floor,
    // or one of three places on the platform.
    const blocks = BLOCKS.map((m, i) => {
      const side = trig.cbrt(m / OAK_DENSITY);
      return r.body({ name: `block ${m}`, at: [BLOCK_X[i], 0, BLOCK_Z], mass: m, carry: true, seatsOnly: true, color: OAK, friction: 0.8,
        parts: [part.box([side, side, side], { at: [0, side / 2, 0] })] });
    });
    BLOCK_X.forEach((x, i) => r.seat({ name: `block place ${i}`, at: [x, 0, BLOCK_Z], radius: 0.15, accepts: blocks, holding: blocks[i] }));
    TRAY.forEach((x, i) => r.seat({ name: `tray ${i}`, body: platform, at: [x, PLATFORM_TOP, Z], radius: 0.15, accepts: blocks }));

    // The ghost stands where this version's answer settles the platform.
    r.goal(r.outline(platform, { at: [0, settled(variant) + variant.raise, Z], vertical: 0.005 }));
  },
});
