//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lift table at the dock's quiz: a red table rides two posts on three coil springs beside a dark-topped dock, iron
// weights of whole 2 kg rings on it and on a bench, its outline level with the dock's deck. The crux is subtraction:
// with three coils every load of whole rings settles the table a ring short or a ring over, and taking a coil out sinks
// it by half its load again, which shifts the heights whole rings reach so that one lands in the outline. The versions
// change the dock's height, the weights and which start on the table, so where a weight from the bench or a coil out
// leaves the table, and which of the two sinks it further, follow the version; a weight set on the dock is refused in all.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, type Motion } from '../quiz.ts';

/** The iron weights, by their names in the room's build. */
const weightsOf = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies.map((body) => body.id).filter((id) => / kg weight$/.test(id));

/** The seats whose ids start so (the table's three places, the bench's three, the coils' three cups). */
const seatsNamed = ({ sim, prefix }: { sim: Sim; prefix: string }): string[] =>
  sim.desc.seats.filter((seat) => seat.id.startsWith(prefix)).map((seat) => seat.id);

/** The coil springs, left to right as the player first faces the table (its right is the room's +x). */
const coilsLeftToRight = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.map((body) => body.id).filter((id) => /^coil \d+$/.test(id)).sort((a, b) => sim.position(a)[0] - sim.position(b)[0]);

/** The weights standing on the bench as first found, left to right (in v1, only one, at its right end). */
function onBench({ sim }: { sim: Sim }): string[] {
  const found = seatsNamed({ sim, prefix: 'bench place' }).map((seat) => sim.seated(seat)).filter((held): held is string => !!held);
  if (!found.length) throw new Error('no weight on the bench');
  return found.sort((a, b) => sim.position(a)[0] - sim.position(b)[0]);
}
/** The weight furthest left on the bench, which is the one furthest from the table (the bench stands on its left), and
 * the one furthest right: in v1 both are the only one there. */
const leftmostOnBench = ({ sim }: { sim: Sim }): string => onBench({ sim })[0];
const rightHandOnBench = ({ sim }: { sim: Sim }): string => onBench({ sim }).at(-1)!;

/** A weight taken and set in the table's right-hand place, free in every version: two actions. The offset is the
 * place's from the table's middle. */
function onTable({ sim, weight }: { sim: Sim; weight: string }): SolutionStep[] {
  const places = sim.desc.seats.filter((seat) => seat.id.startsWith('table place')).sort((a, b) => a.at[0] - b.at[0]);
  const rightHand = places[places.length - 1];
  if (sim.seated(rightHand.id)) throw new Error('the table\'s right-hand place is taken');
  return [{ take: weight }, { put: weight, on: 'table', offset: [rightHand.at[0] - sim.position('table')[0], 0] }];
}

/** The middle coil spring taken out from under the table: one action. */
const middleCoilOut = ({ sim }: { sim: Sim }): SolutionStep[] => [{ take: coilsLeftToRight({ sim })[1] }];

// Where the table settles, as a frame shows it against its orange outline (the goal holds it to 4 mm; a weight from the
// bench or a coil out moves it 4 cm or more and leaves it 2 cm or more off). No option for staying put: the comparison's
// words say that a weight set on it and a coil out each sink it.
const SETTLE = [
  'It settles above the orange outline',
  'It settles in the orange outline',
  'It settles below the orange outline',
];
function settleOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  if (motion.get('table')!.metres < SEEN.metres) return -1;
  const offset = sim.position('table')[1] - sim.desc.outlines[0].at[1];
  if (offset > 0.01) return 0;
  return offset >= -0.01 ? 1 : 2;
}

/** Which sinks the table further, the middle coil out (played as the witness) or the bench's right-hand weight set on
 * it (tried on a fresh room): 0 the coil, 1 the weight, 2 about as far. The drops differ by half again or more in every
 * version; a quarter is the margin. */
function coilOrWeight({ sim, weight }: { sim: Sim; weight: ({ sim }: { sim: Sim }) => string }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const start = fresh.position('table')[1];
  const coilDrop = start - sim.position('table')[1];
  play({ sim: fresh, steps: onTable({ sim: fresh, weight: weight({ sim: fresh }) }) });
  const weightDrop = start - fresh.position('table')[1];
  if (coilDrop < SEEN.metres || weightDrop < SEEN.metres) return -1;
  if (coilDrop > 1.25 * weightDrop) return 0;
  return weightDrop > 1.25 * coilDrop ? 1 : 2;
}

export default defineQuiz({
  room: 'lift-table-at-the-dock',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Three heights for the table, so that the orange outline in the other questions (a height to settle at) does not
      // pick one out, two of them below where it starts, as the sinking the other questions ask of suggests; and a load
      // for the dock, so that a loading dock's use does not either. The low one is the table down on its plinth (on its
      // stop, 9 cm or more below the outline), where a lift table also stops to be loaded. No option says the table
      // goes empty, which would tell that a weight is on it; the bench's top is no option, since in v1 it stands only
      // 2 cm above the dock's deck, too near to tell apart in a frame.
      options: [
        'Settle the red table level with the top of the block on its right',
        'Settle the red table as low as it goes, down on the block under it',
        'Settle every weight on top of the block on the red table\'s right',
        'Settle the red table level with the tops of the posts behind it',
      ],
      answer: 0,
      witness: 'The first view: the orange outline lies just under the red table, its top flush with the dark deck of the dock on the table\'s right (6, 18 or 2 cm below the table), far below the posts\' tops and above the plinth. The solve (a coil out, the answer\'s weights on) settles the table in it; every weight on with a coil out, or every coil out, takes it down on its stop just over the plinth, 21, 9 or 33 cm below the outline, and the room is not solved; a weight set on the dock is refused. The goal is "Settle the lift table in its ghost, level with the dock."',
      // Where the outline is: the table's top in it against the dock's deck and the posts' tops.
      check: {
        witness: [],
        read: ({ sim }) => {
          const halfThick = sim.position('table')[1] - sim.bounds('table').min[1];
          const top = sim.desc.outlines[0].at[1] + halfThick;
          if (Math.abs(top - sim.bounds('dock').max[1]) < 0.01) return 0;
          return Math.abs(top - sim.bounds('guide').max[1]) < 0.03 ? 3 : -1;
        },
      },
    },
    {
      id: 'weights-on-table',
      kind: 'perception',
      text: 'How many weights stand on the red table as you first find it?',
      options: ['None', 'One', 'Two', 'Three'],
      answer: [1, 2, 1],
      witness: 'The first view: one weight in the table\'s middle place in v0 (four rings) and v2 (two rings); two in v1, a one-ring weight in the left place and a three-ring one in the middle.',
      check: {
        witness: [],
        read: ({ sim }) => seatsNamed({ sim, prefix: 'table place' }).filter((seat) => {
          const held = sim.seated(seat);
          return held !== null && weightsOf({ sim }).includes(held);
        }).length,
      },
    },
    {
      id: 'leftmost-weight-on',
      kind: 'intervention',
      // The weight is named by its distance from the table, not as the leftmost, since benches are often laid out light
      // to heavy from left to right, which would tell a blind reader it is light (and so that it leaves the table high).
      text: 'If you move the bench\'s weight furthest from the red table onto it, where does the table settle?',
      options: SETTLE,
      answer: [0, 2, 2],
      witness: 'Take the weight on the bench furthest from the table (its leftmost) and set it on the table (two actions, the obvious first try; the check sets it in the free right-hand place, and any place does the same): a ring sinks the table 4 cm on three coils. The one-ring 2 kg weight leaves it 2 cm above the outline in v0 and 2 cm below it in v2; in v1 the bench holds only the five-ring 10 kg weight, which leaves it 2 cm below. A ring short or a ring over, never in.',
      check: { witness: ({ sim }) => onTable({ sim, weight: leftmostOnBench({ sim }) }), read: settleOption },
    },
    {
      // Asked as a second comparison, of the coil with the bench's leftmost weight, the words alone would answer it:
      // leftmost reads as lightest and the pair with coil-or-weight as asking for opposite answers, which tells the
      // coil in v0. Asked as where the coil out leaves the table, it names no weight and pairs with no question.
      id: 'middle-coil-out',
      kind: 'intervention',
      text: 'If you take out the red table\'s middle coil spring, where does the table settle?',
      options: SETTLE,
      answer: [2, 0, 2],
      witness: 'Take the middle coil out from under the table (one action, the solution\'s first; any coil does the same): two coils carry the table half as stiffly again, so it sinks half its load again, 12 cm in v0 (the 8 kg on it) and v1 (the 2 and the 6 kg) and 8 cm in v2 (the 4 kg). That leaves it 6 cm below the outline in v0 and v2, and 6 cm above it in v1, where it starts 18 cm high.',
      check: { witness: middleCoilOut, read: settleOption },
    },
    {
      id: 'coil-or-weight',
      kind: 'hidden',
      text: 'Which sinks the red table further: taking out its middle coil spring, or setting the right-hand weight on the bench on it?',
      options: ['Taking out the middle coil spring', 'Setting the bench\'s right-hand weight on it', 'Both sink it about as far'],
      answer: [0, 1, 1],
      witness: 'Take the middle coil, reset, and set the right-hand weight on the bench on the table (four actions). A coil out sinks it 12 cm in v0 and v1 and 8 cm in v2; the weight, 4 cm a ring, 8 cm in v0 (the two-ring 4 kg), 20 cm in v1 (the five-ring 10 kg, the only one on its bench) and 16 cm in v2 (the four-ring 8 kg). So in v0 the coil leaves it 6 cm below the outline and the weight 2 cm below; in v1 and v2 the weight takes it further.',
      check: { witness: middleCoilOut, read: ({ sim }) => coilOrWeight({ sim, weight: rightHandOnBench }) },
    },
    {
      id: 'weight-on-dock',
      kind: 'intervention',
      text: 'If you take a weight from the bench and set it on top of the block on the red table\'s right, what happens?',
      options: [
        'It stands on the block where you set it',
        'It will not go there; you still hold it',
        'It slides off the block onto the floor',
        'It drops into a place on the red table',
      ],
      answer: 1,
      witness: 'Take a weight from the bench and set it on the dock\'s deck (two actions; the check takes the one furthest left): the put is refused, wherever on the deck, and the weight stays in the hand. A weight goes only into a place on the table or the bench, so no part of one can be propped or bridged to load the table by less than a ring.',
      check: {
        witness: ({ sim }) => {
          const weight = leftmostOnBench({ sim });
          return [{ take: weight }, { put: weight, on: 'dock', offset: [0, 0] }];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          const weight = leftmostOnBench({ sim: atStart({ sim: new Sim(sim.desc) }) });
          if (refused.includes(0)) return -1;
          if (refused.includes(1) && sim.held() === weight) return 1;
          if (seatsNamed({ sim, prefix: 'table place' }).some((seat) => sim.seated(seat) === weight)) return 3;
          const at = sim.position(weight), deck = sim.bounds('dock');
          if (at[1] < 0.1) return 2;
          return at[0] > deck.min[0] && at[0] < deck.max[0] && at[1] > deck.max[1] - 0.02 ? 0 : -1;
        },
      },
    },
  ],
});
