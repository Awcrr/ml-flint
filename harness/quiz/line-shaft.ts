//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Line shaft's quiz: a mill floor of nine bays, a crank in the first driving a line of eight shafts gear to gear along
// the back wall to a sack hoist at the far end, a dial on each end of each shaft whose pointer turns with it. The crux is
// that one gear turns loose on its shaft, so a click turns the line only as far as that gear's bay, and the gear with
// broken teeth, which looks like the fault, drives as well as any. The versions move the loose gear (to bay 3, 4 or 6
// from the crank's) and the chipped one, so how far a click turns the line, and what two bays' dials show, follow them.

import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz, visiblyMoved, type Motion } from '../quiz.ts';

const SHAFTS = Array.from({ length: 8 }, (_, index) => `shaft ${index + 1}`);
/** The bright grey of the broken teeth, which only the chipped gear has among its parts. */
const BROKEN = '#b4b6bc';
/** Where the robot walks along the aisle in front of the bays' mouths (the room's AISLE_Z), facing into them. */
const AISLE_Z = 1.6;

/** One click of the crank, then a walk along the aisle to the mouth of the bay a point along the room lies in. */
const clickThenWalk = ({ x }: { x: number }): SolutionStep[] => [{ click: 'crank', times: 1 }, { walk: [x, AISLE_Z] }];

/** How many shafts a click turned, if they are the first so many from the crank, as the line drives them in turn;
 * else -1. */
const turnedFromCrank = ({ motion }: { motion: Motion }): number => {
  const turned = SHAFTS.flatMap((shaft, index) => (visiblyMoved({ motion, body: shaft }) ? [index + 1] : []));
  return turned.every((shaft, index) => shaft === index + 1) ? turned.length : -1;
};

/** Each gear on a place of the line, the shaft it sits on, where along the room its place is, and whether it is the
 * chipped one. */
const gearsOnLine = ({ sim }: { sim: Sim }): { gear: string; shaft: string; x: number; chipped: boolean }[] =>
  sim.desc.seats.flatMap((seat) => {
    const gear = seat.body && SHAFTS.includes(seat.body) ? sim.seated(seat.id) : null;
    if (!gear) return [];
    const chipped = sim.desc.bodies.find((body) => body.id === gear)!.parts.some((piece) => piece.color === BROKEN);
    return [{ gear, shaft: seat.body!, x: seat.at[0], chipped }];
  });

/** The first gear the crank turns: the one on the line nearest it, just above it, meshing its small gear. */
const firstGear = ({ sim }: { sim: Sim }): string => {
  const crankX = sim.position('crank shaft')[0];
  return gearsOnLine({ sim }).reduce((best, candidate) => (Math.abs(candidate.x - crankX) < Math.abs(best.x - crankX) ? candidate : best)).gear;
};

/**
 * The dials in the bay a point along the room lies in, between the partitions either side of it (their posts), left
 * then right as the player faces the line on the back wall (the room's -z), so left is less x, nearer the crank.
 */
const dialsInBay = ({ sim, x }: { sim: Sim; x: number }): string[] => {
  const posts = sim.desc.bodies.filter((body) => /^post \d+$/.test(body.id)).map((body) => sim.position(body.id)[0]);
  const west = Math.max(-Infinity, ...posts.filter((post) => post < x)), east = Math.min(Infinity, ...posts.filter((post) => post > x));
  return sim.desc.bodies.map((body) => body.id)
    .filter((id) => id.startsWith('tell-tale ') && sim.position(id)[0] > west && sim.position(id)[0] < east)
    .sort((one, other) => sim.position(one)[0] - sim.position(other)[0]);
};

/** Halfway between the crank and the sack: the middle bay's. */
const middleOf = ({ sim }: { sim: Sim }): number => (sim.position('crank shaft')[0] + sim.position('sack')[0]) / 2;

const DIALS = ['Both turn', 'Only the left one turns', 'Only the right one turns', 'Neither turns'];
/** Which of DIALS's options a click left in the bay a point lies in, which has two dials. */
const dialsOption = ({ sim, motion, x }: { sim: Sim; motion: Motion; x: number }): number => {
  const dials = dialsInBay({ sim, x });
  if (dials.length !== 2) return -1;
  const [left, right] = dials.map((dial) => visiblyMoved({ motion, body: dial }));
  if (left && right) return 0;
  if (left) return 1;
  return right ? 2 : 3;
};

export default defineQuiz({
  room: 'line-shaft',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four ends for the one sack, so that knowing a line shaft drives a sack hoist, or that raising takes the drive
      // and lowering does not, picks none of them out; a mill's hoist would take the sack on into the loft.
      options: [
        'Raise the sack until it hangs just under the loft hatch',
        'Raise the sack up through the loft hatch into the loft',
        'Raise the sack to the loft hatch with the grindstone turning too',
        'Raise the sack to the loft hatch, then lower it to the floor',
      ],
      answer: 0,
      witness: 'The solve: with the loose gear changed for the spare, twelve clicks of the crank wind the sack up its rails into its outline just under the loft hatch, at the far end of the aisle, in sight from the crank, and the drum stops there; the grindstone\'s belt hangs slack and it never turns. The goal is "Raise the sack at the far end of the line to the loft hatch."',
    },
    {
      id: 'board-gear-where',
      kind: 'perception',
      text: 'Where does the gear on the wooden board hang, as you first see the room?',
      options: ['On the wall to your left', 'On the partition to your right', 'On the wall ahead, by the crank', 'On the wall behind you'],
      answer: 0,
      witness: 'The first view, in every version: the spare gear hangs on a peg on a wooden board on the west wall, at the left of the frame; the crank and the line are ahead on the back wall, the first partition at the right.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The player faces the line on the back wall (the room's -z), so the west wall (-x) is on its left.
          const [x, , z] = sim.position('spare gear'), [width, , depth] = sim.desc.size;
          const off = { west: x + width / 2, north: z + depth / 2, south: depth / 2 - z };
          const nearest = Math.min(...Object.values(off));
          // Off every wall: on the first partition, on the right as the player first faces the line, or nowhere named.
          if (nearest > 0.5) return Math.abs(x - sim.position('post 1')[0]) < 0.5 ? 1 : -1;
          if (off.west === nearest) return 0;
          return off.north === nearest ? 2 : 3;
        },
      },
    },
    {
      id: 'shafts-turned',
      kind: 'wiring',
      text: 'If you click the crank once, how many of the line\'s shafts turn, counting the one just above the crank?',
      options: ['Two', 'Three', 'Four', 'Five', 'Six'],
      answer: [1, 2, 4],
      witness: 'One click of the crank (one action), then a walk along the aisle looking into the bays: the shafts turn 54 degrees, their dials\' pointers with them, up to the bay of the loose gear and no further. Three shafts in v0 (the loose gear in bay 3), four in v1 (bay 4), six in v2 (bay 6).',
      check: {
        // Out along the aisle to the last bay short of the hoist, past every bay where the line could stop.
        witness: ({ sim }) => clickThenWalk({ x: sim.position('sack')[0] - (sim.position('post 2')[0] - sim.position('post 1')[0]) }),
        read: ({ motion }) => [2, 3, 4, 5, 6].indexOf(turnedFromCrank({ motion })),
      },
    },
    {
      id: 'middle-bay-dials',
      kind: 'intervention',
      text: 'If you click the crank once, what do the pointers on the two dials in the middle one of the nine bays do?',
      options: DIALS,
      answer: [3, 2, 0],
      witness: 'One click of the crank (one action), then a walk to the middle bay, bay 4, at the middle of the room. Its right dial is on the east end of the fourth shaft, its left on the west end of the fifth, which carries the loose gear in v1. Neither turns in v0 (the line stops in bay 3), only the right in v1, both in v2 (it stops in bay 6).',
      check: {
        // The middle bay is halfway between the crank and the sack.
        witness: ({ sim }) => clickThenWalk({ x: middleOf({ sim }) }),
        read: ({ sim, motion }) => dialsOption({ sim, motion, x: middleOf({ sim }) }),
      },
    },
    {
      id: 'grindstone-bay-dials',
      kind: 'intervention',
      text: 'If you click the crank once, what do the pointers on the two dials in the grindstone\'s bay do?',
      options: DIALS,
      answer: [2, 0, 0],
      witness: 'One click of the crank (one action), then a walk to bay 3, where the grindstone stands on the floor: its right dial is on the east end of the third shaft, its left on the west end of the fourth, which carries the loose gear in v0. Only the right one turns in v0; both turn in v1 and v2, where the line stops further on.',
      check: {
        witness: ({ sim }) => clickThenWalk({ x: sim.position('grindstone')[0] }),
        read: ({ sim, motion }) => dialsOption({ sim, motion, x: sim.position('grindstone')[0] }),
      },
    },
    {
      id: 'which-gear-at-fault',
      kind: 'hidden',
      text: 'When you click the crank, which gear keeps the turning from going on along the line?',
      // Four gears of one form. Not "a shaft stuck fast": it was the one option not a gear, and a reader could reason it
      // out unseen, since a stuck shaft would hold the crank too.
      options: [
        'The gear with broken teeth',
        'A gear on the last shaft that turns',
        'A gear on the first shaft that stays still',
        'The first gear the crank turns, just above it',
      ],
      answer: 2,
      witness: 'One click of the crank (one action), then a walk to the bay where the pointers stop turning: the right dial\'s pointer has turned, the left stands on its mark, and both gears have turned, the painted spoke of the one on the still shaft too: it turns loose on that shaft (its bore is round once it is off). The first gear the crank turns, just above it, turns with its shaft, the first. In v0 the gear with broken teeth is the other gear in that bay, on the last shaft that turns, and drives as well as any.',
      check: {
        // Out to the bay of the gear that turns loose on its shaft (a hinge seat holding a gear), where the line stops.
        witness: ({ sim }) => clickThenWalk({ x: sim.desc.seats.find((seat) => seat.attach === 'hinge' && sim.seated(seat.id))!.at[0] }),
        read: ({ sim, motion }) => {
          const turned = turnedFromCrank({ motion });
          if (turned < 0) return -1;
          // A gear at fault turns while its shaft does not, or stands while its shaft turns.
          const faulty = gearsOnLine({ sim }).filter(({ gear, shaft }) => visiblyMoved({ motion, body: gear }) !== visiblyMoved({ motion, body: shaft }));
          if (faulty.length !== 1) return -1;
          const [{ gear, shaft, chipped }] = faulty;
          if (chipped) return 0;
          if (gear === firstGear({ sim })) return 3;
          if (shaft === SHAFTS[turned - 1]) return 1;
          return shaft === SHAFTS[turned] ? 2 : -1;
        },
      },
    },
  ],
});
