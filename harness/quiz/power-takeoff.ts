//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Power takeoff's quiz: a small tractor on a floor track, backed a step past its bay, a crate roped to its winch at the
// foot of a ramp, and an open gearbox: a crank, a brass middle gear, and three levers round it that each slide a gear in
// between it and a shaft (the crank's, the drum's, an axle's). The crux is that the winch takes its drive from the
// middle gear, so it winds with the crank's lever in and the wheels' out, and the rope drags the free tractor back
// unless it is braked. The versions change which shaft is which, so which lever does what follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved, type Motion } from '../quiz.ts';

/** The three levers round the middle gear, by the room's names, in the order the options name them as they look from
 * the first view: the upper (the room's left lever, its grip standing above the middle gear), the lower-left (its lower
 * lever, its grip pointing left) and the lower-right (its right lever, its grip pointing down). Where they stand is the
 * same in every version; what they do is not. */
const LEVERS = ['left lever', 'lower lever', 'right lever'];
/** The pairs of levers, in the options' order: upper and lower-left, upper and lower-right, lower-left and lower-right. */
const PAIRS = [[0, 1], [0, 2], [1, 2]];
/** The crank's turn as the player sees it, face on: clockwise is Sim.click's -1 (its hinge's axis points at the player),
 * and in gear it runs the tractor forward, away from the crate; anticlockwise, +1, winds the winch. The questions say
 * clockwise, not left click: a left click pushes the crank at the spot clicked (src/play/push.ts), which turns it
 * clockwise when it is clicked face on, as on its hub, arm or knob, but the other way when it is pushed up from below. */
const CLOCKWISE = -1, ANTICLOCKWISE = 1;

const PAIR_OPTIONS = ['The upper and the lower-left', 'The upper and the lower-right', 'The lower-left and the lower-right', 'Any two of them'];

/** Each lever named slid in toward the middle gear, one click each (a lever starts out of mesh). */
const slideIn = ({ levers }: { levers: number[] }): SolutionStep[] => levers.map((lever) => ({ click: LEVERS[lever], times: 1 }));
const crankOnce = ({ way }: { way: number }): SolutionStep => ({ click: 'crank', times: way });

/** The room as first found, fresh. */
const fresh = ({ desc }: { desc: RoomDesc }): Sim => atStart({ sim: new Sim(desc) });
/** The crate's rope: the room's one cable. */
const ropeOf = ({ sim }: { sim: Sim }): string => sim.desc.cables[0].id;

/** What some moves leave, against the room as first found: how far the tractor ran along the track (positive forward,
 * away from the crate, which stands at its back), how much rope the drum wound in, and how far the crate moved. */
function compared({ sim, motion }: { sim: Sim; motion: Motion }): { tractorRun: number; woundIn: number; crateMoved: number } {
  const start = fresh({ desc: sim.desc });
  return {
    tractorRun: sim.position('tractor')[0] - start.position('tractor')[0],
    woundIn: start.cableLength(ropeOf({ sim: start })) - sim.cableLength(ropeOf({ sim })),
    crateMoved: motion.get('crate')!.metres,
  };
}

/** Some moves played on a fresh room, and what they left. */
function tried({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }) {
  const sim = fresh({ desc });
  const motion = play({ sim, steps });
  return { motion, ...compared({ sim, motion }) };
}

// What a crank click shows: the middle gear turning, the tractor rolling, the rope winding in.
const turnsMiddleGear = ({ motion }: { motion: Motion }): boolean => visiblyMoved({ motion, body: 'countershaft' });
const rollsTractor = ({ tractorRun }: { tractorRun: number }): boolean => Math.abs(tractorRun) >= SEEN.metres;
const windsInRope = ({ woundIn }: { woundIn: number }): boolean => woundIn >= SEEN.metres;

/** The levers that, slid in alone, let a click of the crank turn the middle gear, each tried on a fresh room. */
const middleGearLevers = ({ desc }: { desc: RoomDesc }): number[] => [0, 1, 2].filter((lever) =>
  turnsMiddleGear(tried({ desc, steps: [...slideIn({ levers: [lever] }), crankOnce({ way: CLOCKWISE })] })));

/** The pairs (by index into PAIRS) that, slid in, let a clockwise click of the crank roll the tractor. */
const rollingPairs = ({ desc }: { desc: RoomDesc }): number[] => PAIRS.flatMap((pair, index) =>
  (rollsTractor(tried({ desc, steps: [...slideIn({ levers: pair }), crankOnce({ way: CLOCKWISE })] })) ? [index] : []));

/** The pairs (by index into PAIRS) that, slid in, let an anticlockwise click of the crank wind in the crate's rope. */
const windingPairs = ({ desc }: { desc: RoomDesc }): number[] => PAIRS.flatMap((pair, index) =>
  (windsInRope(tried({ desc, steps: [...slideIn({ levers: pair }), crankOnce({ way: ANTICLOCKWISE })] })) ? [index] : []));

/** The option a pair question's search gives: the one pair that works, "any two" where all three do, none otherwise;
 * and only where the witness itself, that pair's moves, showed it. */
const pairOption = ({ found, shown }: { found: number[]; shown: boolean }): number => {
  if (!shown) return -1;
  if (found.length === PAIRS.length) return 3;
  return found.length === 1 ? found[0] : -1;
};

export default defineQuiz({
  room: 'power-takeoff',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Run the tractor a bit forward, then winch the crate onto its bed',
        'Run the tractor a bit back, then winch the crate onto its bed',
        'Run the tractor well forward, then winch the crate onto its bed',
        'Run the tractor well back, then winch the crate onto its bed',
      ],
      answer: 0,
      witness: 'The solve, and the outlines: the tractor\'s outline stands a step forward of it, over the striped bay, and the crate\'s on its bed against the headboard. The goal is "Bring the tractor into the loading bay and winch the crate onto its bed."',
    },
    {
      id: 'crate-where',
      kind: 'perception',
      text: 'As you first face the room, where is the crate?',
      // In the viewer's terms only: the crate does stand at the tractor's back, which faces left, so "behind the tractor"
      // would be right in the tractor's own terms too.
      options: ['To the left of the tractor', 'To the right of the tractor', 'Beyond the tractor, by the far wall', 'Between you and the tractor'],
      answer: 0,
      witness: 'The first view, in every version: the wooden crate on dark boards at the left, at the foot of the ramp behind the tractor\'s bed, roped to it.',
      // The player faces the room's -z, so left is less x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const crate = sim.position('crate'), tractor = sim.bounds('tractor');
          if (crate[0] < tractor.min[0]) return 0;
          if (crate[0] > tractor.max[0]) return 1;
          if (crate[2] < tractor.min[2]) return 2;
          return crate[2] > tractor.max[2] ? 3 : -1;
        },
      },
    },
    {
      id: 'middle-gear-lever',
      kind: 'wiring',
      text: 'Which lever, slid in alone, lets a crank click turn the brass gear in the middle of the gearbox?',
      options: ['The upper lever', 'The lower-left lever', 'The lower-right lever', 'Any one of them'],
      answer: [2, 0, 2],
      witness: 'One lever slid in and the crank clicked either way (two actions; a reset and the next lever until it shows): the middle gear turns an eighth of a turn only with the lever on the crank\'s own shaft in, the lower-right in v0 and v2 (the crank on the right shaft), the upper in v1 (the crank on the upper-left shaft). The crank alone turns nothing but itself.',
      check: {
        witness: ({ sim }) => {
          const found = middleGearLevers({ desc: sim.desc });
          return [...slideIn({ levers: [found[0] ?? 0] }), crankOnce({ way: CLOCKWISE })];
        },
        read: ({ sim, motion }) => {
          // The crank alone must turn nothing, or no lever is what lets it.
          if (turnsMiddleGear(tried({ desc: sim.desc, steps: [crankOnce({ way: CLOCKWISE })] }))) return -1;
          const found = middleGearLevers({ desc: sim.desc });
          if (!turnsMiddleGear({ motion })) return -1;
          if (found.length === LEVERS.length) return 3;
          return found.length === 1 ? found[0] : -1;
        },
      },
    },
    {
      id: 'rolling-levers',
      kind: 'wiring',
      text: 'Which two of the gearbox\'s three levers, slid in, let a clockwise turn of the crank roll the tractor?',
      options: PAIR_OPTIONS,
      answer: [2, 1, 1],
      witness: 'Two levers slid in and the crank clicked clockwise as seen face on (a left click on its hub, arm or knob; three actions): the tractor rolls a step forward with the crank\'s lever and the one on the shaft chained down to a wheel, the lower-left and lower-right in v0, the upper and lower-right in v1 and v2. With the crank\'s lever and the winch\'s, a clockwise click only pays out rope; without the crank\'s, nothing turns. (Turned anticlockwise, the winch\'s pair would roll it too, the rope dragging it back, so the question says which way.)',
      check: {
        witness: ({ sim }) => {
          const found = rollingPairs({ desc: sim.desc });
          return [...slideIn({ levers: PAIRS[found[0] ?? 0] }), crankOnce({ way: CLOCKWISE })];
        },
        read: ({ sim, motion }) => pairOption({ found: rollingPairs({ desc: sim.desc }), shown: rollsTractor(compared({ sim, motion })) }),
      },
    },
    {
      id: 'winding-levers',
      kind: 'wiring',
      text: 'Which two of the gearbox\'s three levers, slid in, let the crank wind in the crate\'s rope?',
      options: PAIR_OPTIONS,
      answer: [1, 0, 2],
      witness: 'Two levers slid in and the crank clicked anticlockwise as seen (a right click on its hub, arm or knob; three actions): the drum winds in 15 cm of rope only with the crank\'s lever and the one on the shaft chained up to the drum, the upper and lower-right in v0, the upper and lower-left in v1, the lower-left and lower-right in v2. With the wheels\' lever instead, the crank runs the tractor and the rope goes slack or pays out.',
      check: {
        witness: ({ sim }) => {
          const found = windingPairs({ desc: sim.desc });
          return [...slideIn({ levers: PAIRS[found[0] ?? 0] }), crankOnce({ way: ANTICLOCKWISE })];
        },
        read: ({ sim, motion }) => pairOption({ found: windingPairs({ desc: sim.desc }), shown: windsInRope(compared({ sim, motion })) }),
      },
    },
    {
      id: 'all-levers-clockwise',
      kind: 'intervention',
      text: 'If you slide all three gearbox levers in, then turn the crank one click clockwise, what happens?',
      // Four outcomes of one kind, none of them a distance, since "one click" would pick out the shorter of two.
      options: [
        'The tractor rolls away from the crate',
        'The tractor rolls toward the crate',
        'The gears turn, but the tractor stays put',
        'The crank jams and will not turn',
      ],
      answer: 0,
      witness: 'Three lever clicks and a clockwise click of the crank (a left click on its hub, arm or knob; four actions): in every version the tractor rolls 25 cm forward, away from the crate, into the bay (the first move of the solution), the drum paying out less rope than it runs, so the crate is drawn 8 cm along its boards. Turned anticlockwise instead, it rolls 25 cm back toward the crate.',
      check: {
        witness: [...slideIn({ levers: [0, 1, 2] }), crankOnce({ way: CLOCKWISE })],
        read: ({ sim, motion }) => {
          const { tractorRun } = compared({ sim, motion });
          if (rollsTractor({ tractorRun })) return tractorRun > 0 ? 0 : 1;
          return visiblyMoved({ motion, body: 'flywheel' }) ? 2 : 3;
        },
      },
    },
    {
      id: 'rope-pulls',
      kind: 'hidden',
      text: 'If you get the crank to wind in the crate\'s rope, what does the rope pull along?',
      options: ['The tractor, back toward the crate', 'The crate, up the ramp toward the tractor', 'Both, toward each other', 'Neither: the rope only goes tight'],
      answer: 0,
      witness: 'The two levers that wind the winch slid in and an anticlockwise click of the crank (a right click on its hub, arm or knob; three actions): in every version the drum winds in 15 cm and the tractor, free on its track with the brake off, rolls 19 cm back toward the crate, which stays on its gripping boards. Only with the brake on does the rope haul the crate.',
      check: {
        witness: ({ sim }) => {
          const found = windingPairs({ desc: sim.desc });
          return [...slideIn({ levers: PAIRS[found[0] ?? 0] }), crankOnce({ way: ANTICLOCKWISE })];
        },
        read: ({ sim, motion }) => {
          const { tractorRun, crateMoved, woundIn } = compared({ sim, motion });
          if (windingPairs({ desc: sim.desc }).length !== 1 || !windsInRope({ woundIn })) return -1;
          const tractorRolled = rollsTractor({ tractorRun }), crateCame = crateMoved >= SEEN.metres;
          if (tractorRolled && crateCame) return 2;
          if (tractorRolled) return tractorRun < 0 ? 0 : -1;
          return crateCame ? 1 : 3;
        },
      },
    },
  ],
});
