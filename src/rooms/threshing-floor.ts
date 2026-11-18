//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Threshing floor: a stone floor of twenty places, five across and four deep, each a flag a bale's square. In the front
// left corner a fixed start pile of straw; in one place a fixed haystack, a sack hung 8 cm over it on a rope that burns
// from a gallows behind the floor; beyond the back right corner an iron basket, kindling and logs, the beacon; on the
// other places six bales of straw, and empty flags. Left of the floor a flint lock on a stand, primed (its tinder in
// its pan, its frizzen shut, its cock cocked), and a fuse from its pan down the stand to the start pile's side. The
// goal: light the beacon, and leave the sack hanging over the haystack.
//
// The crux is fire as a flood: it takes everything that touches what is burning, and the way to keep it from a thing is
// a firebreak, the places round it left empty. Bales stand 2 cm apart, side to side and corner to corner, and a flame
// reaches 3 cm past its bale's sides (FLAME_SIDE in fire.ts), so fire passes to every neighbour, at the sides and at
// the corners alike, 0.6 s after a bale catches, and never across an empty place (26 cm). The haystack catches as a
// bale does and stands a flame 60 cm high, which reaches the sack's rope: once a bale beside it, or at its corner,
// burns, the rope catches and parts and the sack falls. The kindling stands 2 cm past the back right place, so only a
// bale there lights the beacon. So the answer is the bales laid in an unbroken line, corners counting, from the start
// pile to the back right place, with none of the eight places round the haystack holding one.
//
// The box: the bales as found are a path, and a path is enough. The trap is striking as found: the line runs past the
// haystack, at its side or its corner, and the fire takes it; the sack drops before the beacon lights (as found: v0 the
// haystack catches 3.5 s after the strike, the rope parts at 4.4 s, the beacon lights at 5.3 s; v1 the same; v2 4.1,
// 5.0 and 5.3), and it shows the rule: the fire went from corner to corner. The tempting half-fix, taking the bale
// nearest the stack, breaks the line or leaves another bale at the stack's corner. The answer clears the whole ring
// round the stack and uses those same bales to close the long way round, which in v0 and v1 takes every bale and the
// fire's jumps at the corners: a player who thinks fire passes only side to side is a bale short.
//
// Variants: where the haystack stands, and so which way round the fire must go ([column, row], column 0 the left, row 0
// the front).
//     v0  stack at [2, 2]; bales at [1, 0] [2, 0] [4, 3] stay; [1, 1] [2, 1] [3, 2] go to [3, 0] [4, 1] [4, 2]:
//         round the front and up the right, three bales moved
//     v1  stack at [2, 1]; [0, 1] [2, 3] [4, 3] stay; [1, 1] [2, 2] [3, 2] go to [0, 2] [1, 3] [3, 3]: up the left and
//         along the back, three moved
//     v2  stack at [3, 1]; [1, 0] [1, 2] [3, 3] [4, 3] stay; [2, 1] [3, 2] go to [1, 1] [2, 3]: up the left half and
//         along the back, two moved
// Each answer is the moved bales taken and put, two actions a bale, and the cock clicked. In v0 and v1 the only line
// off the ring takes exactly the six bales there are, so the answer is one layout; in v2 several five-place lines do,
// and the sixth bale stands anywhere off the ring. Answered, the beacon lights 5.9, 6.5 and 5.9 s after the strike,
// and the room opens at 9.9, 9.9 and 9.3 s, once the floor's fire is out. A player tells the versions apart by looking:
// the haystack and its sack stand in a different place. No answer opens another (each played on another lights the
// start pile and a bale or two and stops at an empty place, or runs past that version's stack).
//
// How it is built:
// - The goal asks for the floor's fire out too: no bale and not the start pile alight. Without it a line that reached
//   the beacon before it reached the stack would open the room with the sack still to fall; with it the room waits,
//   and a stack beside a burning bale has caught 0.6 s into that bale's 3 s and its rope parted 0.9 s later, inside
//   the goal's second.
// - Every place but the start pile's and the stack's is a seat that welds a bale on its flag, takes only bales, any way
//   round; bales go only into seats ('strict'). The start pile and the haystack are fixed. A bale alight cannot be
//   taken and an unlit one can, even while the fire spreads: a quick hand can pull a bale out of the fire's way. That
//   is working the room as it stands, in plain sight, and the answer needs no hurry.
// - The lock is the one tuned for Flint and steel's bench (a strike throws 60 to 90 sparks and knocks the frizzen
//   open), primed, so one click on the cock strikes; its tinder catches 0.1 s after, and the fuse, 1.6 m at 1 m/s,
//   lights the start pile at 2.3 s.
// - Hints light every action of every version's solution from where the room stood before it. After a wrong strike a
//   hint says to wait while the fire is still on its way, and to hold R once nothing is left to catch, though the
//   beacon and the haystack burn on.
//
// Played with its goal hidden. The beacon reads plainly as the thing to light, but with nothing drawn, nothing would
// show that the sack must stay hanging: striking as found would drop it and light the beacon, and the room stay shut
// with no sign why. So the sack has a ghost where it hangs, met from the start, as the tall post's in Differential and
// flag is: it asks for the sack to be kept as it is, and a fallen sack lies 8 cm under it, out of it. The rope's check
// stands beside it. And a hoop of the goal's colour, drawn only, rings the beacon's basket under its
// rim, so that both halves of the goal are marked alike. Each stands where the room already shows its thing, the
// haystack's place being the version's own, so neither says which bales to move.

import { alight, burnt, defineRoom, not, part, type BodyRef, type Builder } from '../core/builder.ts';
import type { Check, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

/** The floor: a stone platform, its top, and a grid of places five across and four deep, each a bale's square. */
const FLOOR_TOP = 0.1;
const COLUMNS = 5, ROWS = 4;
const PITCH = 0.24, BALE: Vec3 = [0.22, 0.14, 0.22];
/** The middle of the place in the front left corner (column 0, row 0); rows run back, away from the player. */
const FIRST_X = -0.48, FIRST_Z = -0.6;
/** The platform's middle (it reaches past the back right place to hold the beacon), and the gallows' post behind it. */
const FLOOR_MIDDLE: Vec3 = [0.1, 0, -0.98], FLOOR_SIZE: Vec3 = [1.75, FLOOR_TOP, 1.2], GALLOWS_Z = -1.68;
/** The haystack, as wide as a bale and taller, and the sack hung over it on a rope that burns. */
const STACK_HEIGHT = 0.22, SACK: Vec3 = [0.15, 0.2, 0.15], SACK_CLEAR = 0.08, ARM_Y = 1.05;
/** The lock that strikes the first spark, on a stand left of the floor: where its block sits, tuned as Flint and steel's. */
const LOCK: Vec3 = [-1.2, 0.7, -0.6];
const COCK_PIVOT: Vec3 = [-0.23, 0.19, 0], COCK_LEAN = 20, COCK_FIRED = -(81 * Math.PI) / 180;
const FRIZZEN_PIVOT: Vec3 = [0.14, 0.125, 0], FRIZZEN_OPEN = -(80 * Math.PI) / 180;
const PAN_X: [number, number] = [0.04, 0.12], PAN_DEPTH = 0.08, PAN_FLOOR = 0.095, PAN_RIM = 0.125;
const TINDER: Vec3 = [0.07, 0.022, 0.05];

/** A place on the floor, by column (left to right) and row (front to back). */
type Place = [number, number];

/**
 * A version: where the haystack stands, which places hold a bale that stays where it is, and which bales the answer
 * moves, from where to where.
 */
interface Version { stack: Place; stays: Place[]; moves: { from: Place; to: Place }[] }

/** The middle of a place's square on the floor's top. */
const placeAt = ({ place }: { place: Place }): Vec3 => [FIRST_X + place[0] * PITCH, FLOOR_TOP, FIRST_Z - place[1] * PITCH];
/** The start pile's place: the front left corner. */
const START: Place = [0, 0];

function build(r: Builder, version: Version): void {
  // The threshing floor: a stone platform, its places marked as flags of a darker stone.
  r.body({
    name: 'floor', at: FLOOR_MIDDLE, fixed: true, color: '#a2998a',
    parts: [
      part.box(FLOOR_SIZE, { at: [0, FLOOR_TOP / 2, 0] }),
      ...Array.from({ length: COLUMNS * ROWS }, (_, index) => {
        const [x, , z] = placeAt({ place: [index % COLUMNS, Math.floor(index / COLUMNS)] });
        return part.box([BALE[0] - 0.01, 0.004, BALE[2] - 0.01], {
          at: [x - FLOOR_MIDDLE[0], FLOOR_TOP + 0.002, z - FLOOR_MIDDLE[2]], color: '#7f776b', visualOnly: true, unlined: true,
        });
      }),
    ],
  });

  // The start pile, the haystack, and the bales, each place a seat that takes a bale.
  const burnsLikeStraw = { catches: 'flame' as const, lasts: 3, flame: 0.2 };
  const balePart = part.box(BALE, { at: [0, BALE[1] / 2, 0] });
  const startPile = r.body({ name: 'start pile', at: placeAt({ place: START }), fixed: true, color: '#d6b25a', parts: [balePart], burns: burnsLikeStraw });
  const stackAt = placeAt({ place: version.stack });
  r.body({
    name: 'haystack', at: stackAt, fixed: true, color: '#c9a24e',
    parts: [part.box([BALE[0], STACK_HEIGHT, BALE[2]], { at: [0, STACK_HEIGHT / 2, 0] }), part.box([0.16, 0.05, 0.16], { at: [0, STACK_HEIGHT + 0.025, 0], visualOnly: true })],
    burns: { catches: 'flame', lasts: 12, flame: 0.6 },
  });
  const occupied = [...version.stays, ...version.moves.map((move) => move.from)];
  const bales = occupied.map((place, index) => r.body({
    name: `bale ${index + 1}`, at: placeAt({ place }), mass: 2, carry: true, seatsOnly: 'strict', color: '#e0bd62',
    parts: [balePart, part.box([BALE[0] + 0.002, 0.012, BALE[2] + 0.002], { at: [0, BALE[1] * 0.62, 0], color: '#9b7a3a', visualOnly: true, unlined: true })],
    burns: burnsLikeStraw,
  }));
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const place: Place = [column, row];
      const same = (other: Place) => other[0] === column && other[1] === row;
      if (same(START) || same(version.stack)) continue;
      const holding = occupied.findIndex(same);
      r.seat({
        name: `place ${column} ${row}`, at: placeAt({ place }), attach: 'weld', accepts: bales, orient: 'any', radius: PITCH / 2,
        ...(holding >= 0 ? { holding: bales[holding] } : {}),
      });
    }
  }

  // The sack, hung over the haystack from a gallows behind the floor, on a rope that burns.
  const sackBottom = FLOOR_TOP + STACK_HEIGHT + SACK_CLEAR;
  const gallows = r.body({
    name: 'gallows', at: [stackAt[0], 0, GALLOWS_Z], fixed: true, color: '#7a5a3c',
    parts: [
      part.box([0.07, ARM_Y + 0.06, 0.07], { at: [0, (ARM_Y + 0.06) / 2, 0] }),
      part.box([0.06, 0.06, stackAt[2] - GALLOWS_Z + 0.06], { at: [0, ARM_Y + 0.03, (stackAt[2] - GALLOWS_Z) / 2] }),
      part.cylinder(0.012, 0.03, { at: [0, ARM_Y - 0.015, stackAt[2] - GALLOWS_Z], metal: 'iron' }),
    ],
  });
  const sackAt: Vec3 = [stackAt[0], sackBottom + SACK[1] / 2, stackAt[2]];
  const sack = r.body({
    name: 'sack', at: sackAt, mass: 8, color: '#8a6a48',
    parts: [part.box(SACK), part.box([0.08, 0.04, 0.08], { at: [0, SACK[1] / 2 + 0.02, 0], visualOnly: true })],
  });
  const rope = r.cable({ name: 'rope', points: [[gallows, [stackAt[0], ARM_Y - 0.03, stackAt[2]]], [sack, [stackAt[0], sackBottom + SACK[1], stackAt[2]]]], burns: true });

  // The beacon: an iron basket on the floor beyond the back right place, kindling beside that place under its logs.
  const corner = placeAt({ place: [COLUMNS - 1, ROWS - 1] });
  const basketAt: Vec3 = [corner[0] + BALE[0] / 2 + 0.02 + 0.1, FLOOR_TOP, corner[2]];
  r.body({
    name: 'basket', at: basketAt, fixed: true, metal: 'iron',
    parts: [
      part.cylinder(0.14, 0.012, { at: [0, 0.006, 0] }),
      ...Array.from({ length: 10 }, (_, index) => {
        const around = (index / 10) * 2 * Math.PI;
        return part.box([0.014, 0.3, 0.014], { at: [0.14 * trig.cos(around), 0.15, 0.14 * trig.sin(around)], rot: [0, (-around * 180) / Math.PI, 0], visualOnly: true });
      }),
      part.cylinder(0.145, 0.012, { at: [0, 0.3, 0], visualOnly: true }),
    ],
  });
  // A hoop of the goal's colour round the basket under its rim, drawn only: the beacon is what is to be lit.
  r.body({
    name: 'beacon hoop', at: basketAt, fixed: true,
    parts: Array.from({ length: 20 }, (_, index) => {
      const around = (index / 20) * 2 * Math.PI;
      return part.box([0.008, 0.03, 0.05], { at: [0.152 * trig.cos(around), 0.26, 0.152 * trig.sin(around)], rot: [0, (-around * 180) / Math.PI, 0], color: 'goal', visualOnly: true, unlined: true });
    }),
  });
  r.body({ name: 'kindling', at: [basketAt[0], FLOOR_TOP + 0.045, basketAt[2]], fixed: true, color: '#b08850', parts: [part.box([0.2, 0.07, 0.18])], burns: { catches: 'flame', lasts: 40, flame: 0.18 } });
  const beacon = r.body({
    name: 'beacon', at: [basketAt[0], FLOOR_TOP + 0.13, basketAt[2]], fixed: true, color: '#7a5434',
    parts: [
      part.cylinder(0.035, 0.24, { at: [-0.06, 0, 0], rot: [90, 0, 0] }), part.cylinder(0.035, 0.24, { at: [0.06, 0, 0], rot: [90, 0, 0] }),
      part.cylinder(0.035, 0.24, { at: [0, 0.06, 0], rot: [0, 0, 90] }),
    ],
    burns: { catches: 'flame', lasts: 100000, flame: 0.45 },
  });

  // The lock that strikes the first spark, primed: its tinder in its pan, its frizzen shut, its cock cocked.
  lock({ r });

  // Lit, the beacon; the sack still hanging, its rope whole and the sack in its ghost where it hangs, which shows it is
  // to be kept so (fallen onto the stack it stands 8 cm below it); and the floor's fire out, so nothing still burning
  // can yet reach the stack.
  const straw: BodyRef[] = [startPile, ...bales];
  r.goal(alight(beacon), not(burnt(rope)), r.outline(sack, { at: sackAt }), ...straw.map((bale): Check => not(alight(bale))));
}

/** The lock on its stand, as tuned for Flint and steel, its tinder primed, and the fuse from its pan to the start pile. */
function lock({ r }: { r: Builder }): void {
  const at = (offset: Vec3): Vec3 => [LOCK[0] + offset[0], LOCK[1] + offset[1], LOCK[2] + offset[2]];
  const panWall = 0.01, panMiddle = (PAN_X[0] + PAN_X[1]) / 2, panWidth = PAN_X[1] - PAN_X[0];
  r.body({
    name: 'stand', at: [LOCK[0] - 0.05, 0, LOCK[2] - 0.03], fixed: true, color: '#6b4b32',
    parts: [
      part.box([0.9, 0.04, 0.24], { at: [0, LOCK[1] - 0.02, 0] }),
      ...[-0.4, 0.4].flatMap((x) => [-0.09, 0.09].map((z) => part.box([0.05, LOCK[1] - 0.04, 0.05], { at: [x, (LOCK[1] - 0.04) / 2, z] }))),
    ],
  });
  const block = r.body({
    name: 'lock', at: LOCK, fixed: true,
    parts: [
      part.box([0.9, 0.08, 0.2], { at: [-0.05, 0.04, -0.03], color: '#6b4b32' }),
      part.box([0.75, 0.22, 0.02], { at: [-0.05, 0.19, -0.06], metal: 'iron' }),
      part.box([panWidth + 2 * panWall, PAN_FLOOR - 0.08, PAN_DEPTH + 2 * panWall], { at: [panMiddle, 0.08 + (PAN_FLOOR - 0.08) / 2, 0], metal: 'iron' }),
      part.box([panWall, PAN_RIM - PAN_FLOOR, PAN_DEPTH + 2 * panWall], { at: [PAN_X[0] - panWall / 2, (PAN_FLOOR + PAN_RIM) / 2, 0], metal: 'iron' }),
      part.box([panWall, PAN_RIM - PAN_FLOOR, PAN_DEPTH + 2 * panWall], { at: [PAN_X[1] + panWall / 2, (PAN_FLOOR + PAN_RIM) / 2, 0], metal: 'iron' }),
      part.box([panWidth, PAN_RIM - PAN_FLOOR, panWall], { at: [panMiddle, (PAN_FLOOR + PAN_RIM) / 2, PAN_DEPTH / 2 + panWall / 2], metal: 'iron' }),
      part.box([panWidth, PAN_RIM - PAN_FLOOR, panWall], { at: [panMiddle, (PAN_FLOOR + PAN_RIM) / 2, -PAN_DEPTH / 2 - panWall / 2], metal: 'iron' }),
      part.cylinder(0.035, 0.03, { at: [COCK_PIVOT[0], COCK_PIVOT[1], -0.055], rot: [90, 0, 0], metal: 'iron', visualOnly: true }),
      part.cylinder(0.02, 0.03, { at: [FRIZZEN_PIVOT[0], FRIZZEN_PIVOT[1], -0.055], rot: [90, 0, 0], metal: 'iron', visualOnly: true }),
    ],
  });
  const cock = r.body({
    name: 'cock', at: at(COCK_PIVOT), rot: [0, 0, COCK_LEAN], mass: 1.2, metal: 'iron', ccd: true,
    parts: [
      part.cylinder(0.03, 0.05, { rot: [90, 0, 0] }),
      part.box([0.04, 0.25, 0.035], { at: [0, 0.135, 0] }),
      part.box([0.085, 0.018, 0.05], { at: [0.03, 0.255, 0] }),
      part.box([0.085, 0.018, 0.05], { at: [0.03, 0.305, 0] }),
      part.cylinder(0.008, 0.08, { at: [0.0, 0.3, 0], visualOnly: true }),
      part.box([0.05, 0.02, 0.03], { at: [-0.04, 0.27, 0] }),
      // The flint, knapped to an edge along its front.
      part.hull([[0.035, 0.264, -0.028], [0.035, 0.296, -0.028], [0.035, 0.264, 0.028], [0.035, 0.296, 0.028], [0.11, 0.276, -0.024], [0.11, 0.284, -0.024], [0.11, 0.276, 0.024], [0.11, 0.284, 0.024]], { flint: true }),
    ],
  });
  r.hinge(block, cock, {
    at: at(COCK_PIVOT), axis: [0, 0, 1], stops: [0, COCK_FIRED], stiffness: 2000, damping: 3, maxForce: 8,
    handle: { name: 'cock', at: [-0.04, 0.285, 0], normal: [-0.45, 0.89, 0], along: [0, 0, 1], look: 'lift' },
  });
  const frizzen = r.body({
    name: 'frizzen', at: at(FRIZZEN_PIVOT), mass: 0.35, metal: 'iron',
    parts: [
      part.cylinder(0.012, 0.06, { rot: [90, 0, 0], visualOnly: true }),
      part.box([0.11, 0.012, PAN_DEPTH + 0.01], { at: [-0.05, 0.006, 0] }),
      part.box([0.015, 0.195, PAN_DEPTH + 0.01], { at: [-0.0825, 0.012 + 0.0975, 0] }),
    ],
  });
  r.hinge(block, frizzen, {
    at: at(FRIZZEN_PIVOT), axis: [0, 0, 1], stops: [0, FRIZZEN_OPEN], toggle: true, stiffness: 10, damping: 0.5, maxForce: 0.3,
    handle: { name: 'frizzen', at: [-0.0825, 0.207, 0], normal: [0, 1, 0], along: [0, 0, 1], look: 'lift' },
  });
  r.body({ name: 'tinder', at: at([0.08, PAN_FLOOR + TINDER[1] / 2, 0]), fixed: true, color: '#d8b25c', parts: [part.box(TINDER)], burns: { catches: 'spark', lasts: 6, flame: 0.09 } });
  // From the pan's floor out behind the lock, down the stand to the floor, and along to the start pile's side.
  const start = placeAt({ place: START });
  r.fuse({
    name: 'fuse', speed: 1.0,
    points: [
      [r.room, at([0.06, PAN_FLOOR + 0.004, 0])], [r.room, at([0.06, PAN_FLOOR + 0.004, -0.16])],
      [r.room, [LOCK[0] + 0.06, 0.006, LOCK[2] - 0.16]], [r.room, [-0.77, 0.006, LOCK[2] - 0.16]],
      [r.room, [-0.75, FLOOR_TOP + 0.006, LOCK[2] - 0.16]], [r.room, [start[0] - BALE[0] / 2 - 0.03, FLOOR_TOP + 0.03, start[2]]],
    ],
  });
}

const VERSIONS: Version[] = [
  { stack: [2, 2], stays: [[1, 0], [2, 0], [4, 3]], moves: [{ from: [1, 1], to: [3, 0] }, { from: [2, 1], to: [4, 1] }, { from: [3, 2], to: [4, 2] }] },
  { stack: [2, 1], stays: [[0, 1], [2, 3], [4, 3]], moves: [{ from: [1, 1], to: [0, 2] }, { from: [2, 2], to: [1, 3] }, { from: [3, 2], to: [3, 3] }] },
  { stack: [3, 1], stays: [[1, 0], [1, 2], [3, 3], [4, 3]], moves: [{ from: [2, 1], to: [1, 1] }, { from: [3, 2], to: [2, 3] }] },
];

/** Each bale the answer moves taken from its place and set in its new one, then the strike. */
const solution = (version: Version): SolutionStep[] => [
  ...version.moves.flatMap((move, index): SolutionStep[] => [
    { take: `bale ${version.stays.length + index + 1}` },
    { put: `bale ${version.stays.length + index + 1}`, at: placeAt({ place: move.to }) },
  ]),
  { click: 'cock', times: 1 },
];

export default defineRoom<Version>({
  id: 'threshing-floor', number: 271, title: 'Threshing floor', group: 'Fire',
  abilities: ['spatial-cognition'],
  goal: 'Light the beacon, and leave the sack hanging over the haystack.',
  palette: 'orchard',
  size: [4.4, 3, 4.4],
  spawn: { at: [-0.5, 0.3], look: [-0.5, 0.15, -0.95] },
  variants: VERSIONS,
  solution,
  build,
});
