//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barge and deck cargo's quiz: a green model barge moored under an iron frame in a glass basin, three bays in its hold at
// its left end and a raised shelf over its right half, and six crates on the quay, two dark and bound with iron (8 kg),
// four of pale pine (0.4 kg). The crux is stability: a dark crate up on the shelf rolls the barge bottom up, so both go
// in the bays. The versions change which two crates are dark, so what a crate set on the shelf does follows the version;
// the frame that holds the barge level end to end, and the crates fixed in their places, are the same in all three.

import { rotate } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz } from '../quiz.ts';

/** Where a crate stood on the quay as first found, along it (the room's x, to the right as the player faces the barge). */
const quayX = ({ sim, crate }: { sim: Sim; crate: string }): number => sim.desc.bodies.find((body) => body.id === crate)!.at[0];

/** The crates on the quay, left to right as the player first faces the barge. */
const cratesLeftToRight = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.filter((body) => /^crate \d+$/.test(body.id)).map((body) => body.id)
    .sort((first, second) => quayX({ sim, crate: first }) - quayX({ sim, crate: second }));

/** A body's colour as the room draws its first part (its boards, its hull), as red, green and blue, 0 to 255. */
function channelsOf({ sim, body }: { sim: Sim; body: string }): [number, number, number] {
  const color = sim.desc.bodies.find((candidate) => candidate.id === body)!.parts[0].color;
  if (color === undefined) throw new Error(`${body} has no colour of its own`);
  const hex = typeof color === 'number' ? color : parseInt(color.replace('#', ''), 16);
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}

/** Whether a crate looks dark, as the dark oak ones bound with iron do, by its boards' lightness (the mean of the largest
 * and smallest channel: the pale pine 0.74, the oak 0.22). */
const looksDark = ({ sim, crate }: { sim: Sim; crate: string }): boolean => {
  const channels = channelsOf({ sim, body: crate });
  return (Math.max(...channels) + Math.min(...channels)) / 2 / 255 < 0.4;
};

/** The barge's place nearest in front of a crate along the quay, in the hold's bays (`hold`) or on the shelf (`rack`):
 * the one a player setting each crate into the place in front of it would choose. */
function placeFacing({ sim, crate, among }: { sim: Sim; crate: string; among: 'hold' | 'rack' }): { seat: string; offset: [number, number] } {
  const barge = sim.position('barge'), crateX = quayX({ sim, crate });
  const seats = sim.desc.seats.filter((seat) => seat.id.startsWith(`${among} `));
  const nearest = seats.reduce((best, seat) => (Math.abs(seat.at[0] - crateX) < Math.abs(best.at[0] - crateX) ? seat : best));
  return { seat: nearest.id, offset: [nearest.at[0] - barge[0], nearest.at[2] - barge[2]] };
}

/** A crate taken from the quay and set in one of the barge's places: two actions. */
const setIn = ({ crate, offset }: { crate: string; offset: [number, number] }): SolutionStep[] =>
  [{ take: crate }, { put: crate, on: 'barge', offset }];

/** How far the barge's deck leans from level, either way, in degrees (180 bottom up). */
const heelOf = ({ sim }: { sim: Sim }): number => {
  const up = rotate(sim.rotation('barge'), [0, 1, 0]);
  return (Math.acos(Math.min(1, Math.max(-1, up[1]))) * 180) / Math.PI;
};

/** How far the barge's left end stands below its right, in degrees (down at its left end positive). */
const leftEndDown = ({ sim }: { sim: Sim }): number =>
  (Math.asin(Math.min(1, Math.max(-1, rotate(sim.rotation('barge'), [1, 0, 0])[1]))) * 180) / Math.PI;

/** Whether the barge has gone down: the middle of its hull (7 cm over its bottom) 20 cm or more under the basin's water. */
const sunk = ({ sim }: { sim: Sim }): boolean => {
  const middle = rotate(sim.rotation('barge'), [0, 0.07, 0]);
  return sim.position('barge')[1] + middle[1] < sim.waterLevel('basin') - 0.2;
};

// What the barge does when a crate is set up on the shelf, asked of two crates in the same words. Each says only where
// the barge ends up, not that it stays there, which would tell the crates-held question that what rolls over keeps its
// cargo.
const BARGE = [
  'It stays floating upright',
  'It heels part way over',
  'It rolls right over',
  'It sinks to the floor of the basin',
];
/** Which of BARGE's options the barge shows at rest: gone down, within 3 degrees of upright, 5 to 45 over, or 60 or
 * more (a dark crate on the shelf leaves it bottom up, 179 degrees; a pale one 0.3 degrees off upright). */
const bargeOption = ({ sim }: { sim: Sim }): number => {
  if (sunk({ sim })) return 3;
  const heel = heelOf({ sim });
  if (heel < 3) return 0;
  if (heel >= 5 && heel <= 45) return 1;
  return heel >= 60 ? 2 : -1;
};

/** The crate so many from the left on the quay (1 the leftmost), set up on the shelf's place in front of it, or its
 * nearest: two actions. */
const ontoShelf = ({ sim, fromLeft }: { sim: Sim; fromLeft: number }): SolutionStep[] => {
  const crate = cratesLeftToRight({ sim })[fromLeft - 1];
  return setIn({ crate, offset: placeFacing({ sim, crate, among: 'rack' }).offset });
};

export default defineQuiz({
  room: 'deck-cargo',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option loads every crate, so that neither "a loading room wants all its cargo aboard" nor an option that
      // the others only narrow (every pale crate, every dark one, every bay) picks the right one; they differ in what
      // else the room wants: how the barge floats, or where the crates go. No option asks how deep it floats, which
      // every crate aboard would fix and so read as pointless; and one puts crates on the shelf, so that the questions
      // of what a crate on the shelf does point to it as much as to floating upright.
      options: [
        'Load every crate aboard, the barge left floating upright',
        'Load every crate aboard, each in the place in front of it',
        'Load every crate aboard, a dark crate at each end of the barge',
        'Load every crate aboard, the pale ones up on the raised shelf',
      ],
      answer: 0,
      witness: 'The solve: the two dark crates and one pale one in the hold\'s three bays and the other three pale ones on the shelf (12 actions); the barge floats upright, as deep as its pale ghost, and balloons fall. The goal is "Load the six crates into the barge and float it upright at its berth": all six places must hold a crate. No solve has a dark crate on the shelf, which rolls the barge over, and the place in front of each crate, or a dark crate at the barge\'s right end, puts one there in every version (one dark crate stands in front of a place on the shelf in each). The shelf has three places and there are four pale crates, so every solve has a pale one in the hold.',
    },
    {
      id: 'hull-colour',
      kind: 'perception',
      text: 'What colour is the barge\'s hull?',
      options: ['Green', 'Red', 'Blue', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: the barge\'s hull is a dark green (#3f6b4f), a thin red strake along it below the gunwale.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const [red, green, blue] = channelsOf({ sim, body: 'barge' });
          const spread = Math.max(red, green, blue) - Math.min(red, green, blue);
          if (spread < 20) return 3;
          if (green > red && green > blue) return 0;
          if (red > green && red > blue) return 1;
          return blue > red && blue > green ? 2 : -1;
        },
      },
    },
    {
      id: 'fourth-crate-on-shelf',
      kind: 'intervention',
      text: 'If you set the fourth crate from the left on the quay up on the barge\'s raised shelf, what does the barge do?',
      options: BARGE,
      answer: [2, 0, 0],
      witness: 'Take the fourth crate from the left and set it on the shelf\'s place in front of it (two actions). In v0 it is dark (8 kg): the barge rolls over within a second and lies bottom up, 179 degrees, the crate still on the shelf. In v1 and v2 it is pale pine (0.4 kg) and the barge stays within 0.3 degrees of upright.',
      check: { witness: ({ sim }) => ontoShelf({ sim, fromLeft: 4 }), read: bargeOption },
    },
    {
      id: 'rightmost-crate-on-shelf',
      kind: 'intervention',
      text: 'If you set the rightmost crate on the quay up on the barge\'s raised shelf, what does the barge do?',
      options: BARGE,
      answer: [0, 0, 2],
      witness: 'Take the rightmost crate and set it on the shelf\'s place in front of it (two actions). In v2 it is dark (8 kg): the barge rolls bottom up, 179 degrees. In v0 and v1 it is pale pine and the barge stays within 0.3 degrees of upright.',
      check: { witness: ({ sim }) => ontoShelf({ sim, fromLeft: 6 }), read: bargeOption },
    },
    {
      id: 'dark-crate-left-bay',
      kind: 'hidden',
      text: 'If you set a dark crate bound with iron in the bay at the barge\'s left end, how does the barge then float?',
      options: [
        'Level from end to end',
        'Down at its left end',
        'Down at its right end',
        'Heeled over to one side',
      ],
      answer: 0,
      witness: 'Take a dark crate and set it in the bay at the barge\'s left end (two actions): the barge sinks 1.7 cm evenly and stays level end to end (0.004 degrees), since the iron frame whose legs ride in the two posts holds both its pins level, and lets it only rise, sink and roll. Free to trim, 8 kg at its end would put it down by the left.',
      check: {
        witness: ({ sim }) => {
          const crate = cratesLeftToRight({ sim }).find((candidate) => looksDark({ sim, crate: candidate }))!;
          const bays = sim.desc.seats.filter((seat) => seat.id.startsWith('hold ')).sort((first, second) => first.at[0] - second.at[0]);
          const barge = sim.position('barge');
          return setIn({ crate, offset: [bays[0].at[0] - barge[0], bays[0].at[2] - barge[2]] });
        },
        read: ({ sim }) => {
          if (heelOf({ sim }) >= 5) return 3;
          const down = leftEndDown({ sim });
          if (Math.abs(down) < 1) return 0;
          if (down >= 2) return 1;
          return down <= -2 ? 2 : -1;
        },
      },
    },
    {
      id: 'crates-held',
      kind: 'hidden',
      text: 'Once set down in the barge, is a crate fixed to it, or loose?',
      // Two fixed and two loose, each with a clause, so that neither "a puzzle fixes its pieces" nor an odd pair of
      // mixed options picks the right one.
      options: [
        'Fixed to it, however far the barge tips',
        'Fixed to it, but let go if the barge tips far',
        'Loose, held there by its own weight alone',
        'Loose, but kept from sliding by the timbers round it',
      ],
      answer: 0,
      witness: 'A pale crate from the quay\'s left half into the bay in front of it, then a dark crate from its right half up on the shelf\'s place in front of it (four actions, as loading the crates as they come does in v0): the barge rolls bottom up and both crates go round with it, still in their places, the pale one not floating up nor the dark one dropping to the basin\'s floor; each is fixed to the barge until it is taken out. Loose, or let go, they would leave their places.',
      check: {
        witness: ({ sim }) => {
          const crates = cratesLeftToRight({ sim });
          const pale = crates.slice(0, 3).find((crate) => !looksDark({ sim, crate }))!;
          const dark = crates.slice(3).find((crate) => looksDark({ sim, crate }))!;
          return [
            ...setIn({ crate: pale, offset: placeFacing({ sim, crate: pale, among: 'hold' }).offset }),
            ...setIn({ crate: dark, offset: placeFacing({ sim, crate: dark, among: 'rack' }).offset }),
          ];
        },
        read: ({ sim }) => {
          // Only a barge rolled well over shows whether what is in it is held.
          if (heelOf({ sim }) < 60) return -1;
          const crates = cratesLeftToRight({ sim });
          const pale = crates.slice(0, 3).find((crate) => !looksDark({ sim, crate }))!;
          const dark = crates.slice(3).find((crate) => looksDark({ sim, crate }))!;
          const inBay = sim.seated(placeFacing({ sim, crate: pale, among: 'hold' }).seat) === pale;
          const onShelf = sim.seated(placeFacing({ sim, crate: dark, among: 'rack' }).seat) === dark;
          if (inBay && onShelf) return 0;
          // A crate out of its place after the roll fits all three others alike (let go, or loose and spilled), and
          // one in and one out none of them: either is a room this question would have to be asked again of.
          return -1;
        },
      },
    },
  ],
});
