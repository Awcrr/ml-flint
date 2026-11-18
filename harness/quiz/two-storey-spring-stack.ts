//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two-storey spring stack's quiz: a blue deck on its stops over a base plate, an orange platform held over it by one coil,
// a green outline of the platform above, and three more coils and four oak blocks on the floor. The crux is that coils
// side by side in one storey stand it stiffer but never taller than a free coil, while a coil stiff enough to lift the
// deck from the empty storey under it lifts the platform by a whole storey. The versions change only how high the
// outline stands, so where a coil or two set under the deck leave the platform against it follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

// Where the room seats a coil (its solution's points): the lower storey's seats stand on the base plate's top, 5 cm up,
// at the stack's depth; the upper storey's on the deck, 15 cm either side of its middle seat.
const BASE_TOP = 0.05, STACK_Z = -1, SIDE_SEAT = 0.15;

/** The coils standing on the floor as first found, from the one nearest the stack (the player faces the room's -z, the
 * stack on the left of them) to the one furthest from it. */
function floorCoils({ sim }: { sim: Sim }): string[] {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  return fresh.desc.bodies
    .filter((body) => body.id.startsWith('coil ') && fresh.position(body.id)[1] < 0.1)
    .map((body) => body.id)
    .sort((one, other) => fresh.position(one)[0] - fresh.position(other)[0]);
}

/** The coil standing in the upper storey as first found, under the platform. */
function platformCoil({ sim }: { sim: Sim }): string {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const found = fresh.desc.bodies.find((body) => body.id.startsWith('coil ') && fresh.position(body.id)[1] > 0.1);
  if (!found) throw new Error('no coil under the platform');
  return found.id;
}

/** The place on the floor's coil mat that stands empty as first found: a seat on the room, not a spring seat, that
 * takes coils and holds none. */
function freeCoilPlace({ sim }: { sim: Sim }): [number, number, number] {
  const freePlace = sim.desc.seats.find((seat) => seat.body === null && seat.attach !== 'spring' && !seat.holding
    && (seat.accepts ?? []).some((piece) => piece.startsWith('coil ')));
  if (!freePlace) throw new Error('no free place for a coil on the floor');
  return freePlace.at;
}

/** A coil taken and set in a seat under the deck, the middle one or one beside it: two actions. */
const underDeck = ({ coil, seat = 0 }: { coil: string; seat?: number }): SolutionStep[] => [
  { take: coil }, { put: coil, at: [seat, BASE_TOP, STACK_Z] },
];

/** How high the platform stands now over where it stood as first found, in metres (lower, negative). */
const platformRise = ({ sim }: { sim: Sim }): number =>
  sim.position('platform')[1] - atStart({ sim: new Sim(sim.desc) }).position('platform')[1];

/** How far the platform stands above its green outline, in metres (below it, negative), by the room's own outline. */
function aboveOutline({ sim }: { sim: Sim }): number {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === 'platform');
  if (!outline) throw new Error('no outline for the platform');
  return sim.position('platform')[1] - outline.at[1];
}

const SETTLES = [
  'It rises, but stops below the green outline',
  'It rises level with the green outline',
  'It rises past the green outline',
  'It does not rise at all',
];
// Level to the eye: within 2 cm of the outline, a quarter of the platform's thickness. The goal holds it to 5 mm, so a
// platform level with the outline need not solve the room. Every miss here is 4 cm or more; every level one within 7 mm.
const LEVEL = 0.02;
/** Which of SETTLES's options the platform came to. */
const settlesOption = ({ sim }: { sim: Sim }): number => {
  if (platformRise({ sim }) < SEEN.metres) return 3;
  const above = aboveOutline({ sim });
  if (Math.abs(above) < LEVEL) return 1;
  if (above <= -SEEN.metres) return 0;
  return above >= SEEN.metres ? 2 : -1;
};

export default defineQuiz({
  room: 'two-storey-spring-stack',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option names the platform and the outline (the outline options elsewhere make them plain) and adds one
      // condition, so that the bare goal is not the one option without. The right one's holds of every state of the
      // room, since a coil goes only into a seat in the stack or onto the floor, never onto the platform; each of the
      // others is broken by every version's answer. Two conditions forbid and two ask, none about the deck, whose
      // lifting the other questions speak of.
      options: [
        'Settle the orange platform in the green outline, a block on it',
        'Settle the orange platform in the green outline, no coil on it',
        'Settle the orange platform in the green outline, every coil used',
        'Settle the orange platform in the green outline, no block on the floor',
      ],
      answer: 1,
      witness: 'The solve (four actions in each version): two coils moved so that coils stand both under the deck and on it, and the platform settles in its green outline above; balloons fall. The goal is "Make the platform settle in its ghost." No coil can go onto the platform (they go only into the stack\'s seats or onto the floor); no answer needs a block on it or every coil, and every one leaves the blocks on the floor.',
    },
    {
      id: 'blocks-count',
      kind: 'perception',
      text: 'How many brown blocks stand in a row on the floor in front of the stack?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 2,
      witness: 'The first view, in every version: four oak blocks of four sizes in a row on a mat in front of the stack, smallest on the left.',
      check: { witness: [], read: ({ sim }) => sim.desc.bodies.filter((body) => body.id.startsWith('block ')).length - 2 },
    },
    {
      id: 'swap-platform-coil',
      kind: 'intervention',
      text: 'If you swap the coil under the orange platform for the floor coil nearest the stack, where does the platform settle?',
      options: ['Lower than it started', 'Higher than it started', 'About where it started'],
      answer: 1,
      witness: 'The coil under the platform (150 N/m) taken and set in the free place on the floor\'s mat, then the floor coil nearest the stack (350) set on the deck in the middle seat it left (four actions), the obvious try for a stiffer coil under the platform: the platform drops onto the deck\'s stops when the first comes out, then rises on the stiffer coil to 5.6 cm higher than it started.',
      check: {
        witness: ({ sim }) => {
          const [coil, nearest] = [platformCoil({ sim }), floorCoils({ sim })[0]];
          return [{ take: coil }, { put: coil, at: freeCoilPlace({ sim }) }, { take: nearest }, { put: nearest, on: 'deck', offset: [0, 0] }];
        },
        read: ({ sim }) => {
          const rise = platformRise({ sim });
          if (rise >= SEEN.metres) return 1;
          if (rise <= -SEEN.metres) return 0;
          return Math.abs(rise) < 0.015 ? 2 : -1;
        },
      },
    },
    {
      id: 'coil-too-soft',
      kind: 'hidden',
      // Asked of the middle coil by name, in the words and options of the other two coils-under-the-deck questions: a
      // "which coil" question would point to the one coil no other question sets alone.
      text: 'If you set the middle floor coil in a seat under the blue deck, where does the platform settle?',
      options: SETTLES,
      answer: 3,
      witness: 'The middle floor coil (100 N/m) set in the middle seat under the deck (two actions), as v1\'s answer starts: squeezed to the storey\'s 10 cm it pushes less than the deck and platform weigh, so the deck stays on its stops and the platform does not rise, in every version. The coil nearest the stack (350) or furthest (500) set there alone lifts deck and platform 13 or 15 cm.',
      check: { witness: ({ sim }) => underDeck({ coil: floorCoils({ sim })[1] }), read: settlesOption },
    },
    {
      id: 'furthest-under',
      kind: 'intervention',
      text: 'If you set the floor coil furthest from the stack in a seat under the blue deck, where does the platform settle?',
      options: SETTLES,
      answer: [2, 1, 0],
      witness: 'The floor coil furthest from the stack (500 N/m) set in the middle seat under the deck (two actions), the obvious first try with the stiffest-wired coil and v2\'s answer\'s first move: it lifts deck and platform 15.1 cm, 5.9 cm past v0\'s outline, 7 mm over v1\'s (level with it to the eye, though not in it to the goal\'s 5 mm), and 4 cm short of v2\'s.',
      check: { witness: ({ sim }) => underDeck({ coil: floorCoils({ sim })[2] }), read: settlesOption },
    },
    {
      id: 'two-side-by-side-under',
      kind: 'intervention',
      text: 'If you set the two floor coils nearest the stack side by side under the blue deck, where does the platform settle?',
      options: SETTLES,
      answer: [2, 1, 0],
      witness: 'The middle floor coil and the one nearest the stack set side by side under the deck (four actions), v1\'s answer: as one coil of 450 N/m they lift deck and platform 14.5 cm, 5.4 cm past v0\'s outline, into v1\'s, and 4.6 cm short of v2\'s.',
      check: {
        witness: ({ sim }) => {
          const [nearest, middle] = floorCoils({ sim });
          return [...underDeck({ coil: middle }), ...underDeck({ coil: nearest, seat: SIDE_SEAT })];
        },
        read: settlesOption,
      },
    },
  ],
});
