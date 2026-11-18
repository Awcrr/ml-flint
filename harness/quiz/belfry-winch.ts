//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Belfry winch's quiz: a bronze bell on the floor of its frame, to be hoisted into its bearings by a winch whose drum is
// held to its shaft by a pin; a hand wheel drives the drum's shaft through a chain (as found) or, as a slider on a rail
// shifts it along, a belt on one of four pairs of stepped pulleys, each faster and weaker than the last. The crux is that
// the belt slips past its grip, so a step that just lifts the bell slips at the caps and spares the pin. The versions
// change the bell (and pin): 13, 26.7 or 40.8 kg, so which belt stops lift it and hold it up follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** The bell's height as the player first finds it, standing on its sill: from a fresh room in the same version. */
const startHeight = ({ sim }: { sim: Sim }): number => atStart({ sim: new Sim(sim.desc) }).position('bell')[1];

/** How far the bell stands above where it was first found, in metres. */
const risen = ({ sim }: { sim: Sim }): number => sim.position('bell')[1] - startHeight({ sim });

/**
 * How far a body has turned on its hinge since the room was first found, in radians, whole turns counted: read from the
 * hinge it turns on, against a fresh room in the same version (a Motion's degrees are the net turn, which wraps at a
 * whole turn, and the drum's shaft turns three times as far as the hand wheel).
 */
function hingeTurn({ sim, body }: { sim: Sim; body: string }): number {
  const hinge = sim.desc.joints.find((joint) => joint.b === body);
  if (!hinge) throw new Error(`no hinge turns ${body}`);
  return Math.abs(sim.jointPosition(hinge.id) - atStart({ sim: new Sim(sim.desc) }).jointPosition(hinge.id));
}

/** Five clicks of the hand wheel the way that winds the rope in (the solution's way): one action, a Shift click. */
const WIND: SolutionStep = { click: 'crank', times: 5 };
/** The slider moved so many stops along its rail from the chain's end, where it is first found: one action. */
const slide = ({ stops }: { stops: number }): SolutionStep => ({ click: 'fork', times: stops });

/**
 * How far the bell rose over a witness of five clicks as first found, the slider so many stops along, and five clicks
 * more: the first five clicks' rise, and the last five's, each in metres. Where the bell stood before the last five is
 * found on a fresh room played the same way (the slider's move may let the bell back down).
 */
function risesAroundSlide({ sim, stops }: { sim: Sim; stops: number }): { asFound: number; afterSlide: number } {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const startY = fresh.position('bell')[1];
  play({ sim: fresh, steps: [WIND] });
  const asFound = fresh.position('bell')[1] - startY;
  play({ sim: fresh, steps: [slide({ stops })] });
  return { asFound, afterSlide: sim.position('bell')[1] - fresh.position('bell')[1] };
}

/** Whether five clicks' rise is a lift: each is a whole number of units, or none, so a bell that does not rise does not
 * stir; null where it is neither plainly. */
const lifts = ({ rise }: { rise: number }): boolean | null => (rise >= SEEN.metres ? true : rise < 0.01 ? false : null);

export default defineQuiz({
  room: 'belfry-winch',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Hang the bell at the top of its frame without the drum coming loose',
        'Hang the bell at the top of its frame without the belt coming loose',
        'Hang the bell at the top of its frame without the chain coming loose',
        'Hang the bell at the top of its frame without the rope coming loose',
      ],
      answer: 0,
      witness: 'The solve, and the outline: the bell\'s outline hangs at the top of its frame, between the iron caps, and the room is solved only with the pin through the drum\'s hub still whole (a drive that shears it there lets the drum spin free on its shaft and drops the bell back to the floor). The goal is "Hang the bell in its bearings without shearing the drum\'s pin."',
    },
    {
      id: 'winch-side',
      kind: 'perception',
      text: 'Where does the winch stand, as you first face the room?',
      options: ['On the left, the bell\'s frame on the right', 'On the right, the bell\'s frame on the left', 'In front of the bell\'s frame', 'Behind the bell\'s frame'],
      answer: 0,
      witness: 'The first view, in every version: the winch with its stepped pulleys and hand wheel on the left, the bell in its oak frame on the right.',
      // The player faces the room's -z, so its right is +x and in front is more z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const winch = sim.position('crank'), bell = sim.position('bell');
          if (Math.abs(winch[0] - bell[0]) > Math.abs(winch[2] - bell[2])) return winch[0] < bell[0] ? 0 : 1;
          return winch[2] > bell[2] ? 2 : 3;
        },
      },
    },
    {
      id: 'first-drive',
      kind: 'wiring',
      text: 'If you click the hand wheel once as first found, what turns the upper stepped pulleys?',
      options: [
        'The chain, turning them faster than the hand wheel',
        'The chain, turning them slower than the hand wheel',
        'The belt, turning them faster than the hand wheel',
        'The belt, turning them slower than the hand wheel',
      ],
      answer: 0,
      witness: 'One click of the hand wheel as first found (one action): the chain runs from the big toothed wheel on the lower shaft to the small one on the upper, and the upper stepped pulleys turn three times as far as the hand wheel (77 degrees against 26), the bell rising 4 cm, while the belt stands still on its dark loose pulleys, the slider at its rail\'s left end holding the chain\'s wheel to the lower shaft.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim }) => {
          // How far each runs round its loop: the chain, and the belt wherever the slider has it (only one is there).
          const ran = (id: string) => Math.abs(sim.belt(id)?.travel ?? 0) > 0.01;
          const chain = ran('chain'), belt = sim.desc.belts.some((candidate) => candidate.id !== 'chain' && ran(candidate.id));
          if (chain === belt) return -1;
          const upper = hingeTurn({ sim, body: 'drum shaft' });
          if ((upper * 180) / Math.PI < SEEN.degrees) return -1;
          // The drives the room has turn the drum's shaft 3, 1, 2, 4 or 9 times as far as the hand wheel: a third or
          // less would be slower, half again or more faster.
          const ratio = upper / hingeTurn({ sim, body: 'crank' });
          const speed = ratio >= 1.5 ? 0 : ratio <= 0.67 ? 1 : -1;
          if (speed < 0) return -1;
          return (chain ? 0 : 2) + speed;
        },
      },
    },
    {
      id: 'found-or-one-stop',
      kind: 'intervention',
      text: 'Does each click of the hand wheel lift the bell further as first found, or with the teal slider one stop along its rail?',
      options: ['As first found', 'One stop along', 'Both alike', 'Neither lifts it'],
      answer: 0,
      witness: 'Five clicks of the hand wheel as first found, then the slider one stop and five clicks more (three actions), in one room: the chain, three to one, lifts every bell 4 cm a click, and the belt on the first pair, one to one, which holds every bell up as the slider moves, lifts it 1.3 cm a click.',
      check: {
        witness: [WIND, slide({ stops: 1 }), WIND],
        read: ({ sim }) => {
          const { asFound, afterSlide } = risesAroundSlide({ sim, stops: 1 });
          const foundLifts = lifts({ rise: asFound }), slidLifts = lifts({ rise: afterSlide });
          if (foundLifts === null || slidLifts === null) return -1;
          if (!foundLifts && !slidLifts) return 3;
          if (foundLifts !== slidLifts) return foundLifts ? 0 : 1;
          const ratio = afterSlide / asFound;
          if (ratio > 1.25) return 1;
          return ratio < 0.8 ? 0 : 2;
        },
      },
    },
    {
      id: 'two-stops-lift',
      kind: 'hidden',
      text: 'If you slide the teal slider two stops along its rail, what does each click of the hand wheel then do?',
      options: [
        'It lifts the bell more than a click as first found',
        'It lifts the bell less than a click as first found',
        'It lifts the bell as much as a click as first found',
        'It does not lift the bell at all',
      ],
      answer: [1, 1, 3],
      witness: 'Five clicks of the hand wheel as first found, then the slider two stops and five clicks more (three actions), in one room: the chain, three to one, lifts every bell 4 cm a click; the belt on the second pair, two to one, grips the drum\'s shaft with 10 N m, which lifts v0\'s and v1\'s bells (3.8 and 7.9 N m) 2.7 cm a click, and slips under v2\'s (12 N m), which runs back down to the sill as the slider leaves the first stop and does not rise again, the belt\'s seam running on with the hand wheel.',
      check: {
        witness: [WIND, slide({ stops: 2 }), WIND],
        read: ({ sim }) => {
          const { asFound, afterSlide } = risesAroundSlide({ sim, stops: 2 });
          if (lifts({ rise: asFound }) !== true) return -1;
          const slidLifts = lifts({ rise: afterSlide });
          if (slidLifts === null) return -1;
          if (!slidLifts) return 3;
          const ratio = afterSlide / asFound;
          if (ratio > 1.25) return 0;
          return ratio < 0.8 ? 1 : 2;
        },
      },
    },
    {
      id: 'lifted-three-stops',
      kind: 'hidden',
      text: 'If you lift the bell a few clicks as first found, then slide the teal slider three stops along its rail, what does the bell do?',
      options: ['It stays where it was lifted', 'It sinks partway, then holds', 'It runs back down to the floor'],
      answer: [0, 2, 2],
      witness: 'Five clicks of the hand wheel on the chain lift the bell 20 cm, then the slider three stops (two actions): the belt on the third pair, four to one, grips with 6 N m, which holds v0\'s bell (3.8) where it was, and slips under v1\'s and v2\'s (7.9, 12), which run back down to the sill.',
      check: {
        witness: [WIND, slide({ stops: 3 })],
        read: ({ sim }) => {
          const here = risen({ sim });
          // Where five clicks on the chain left it, before the slider moved: on a fresh room.
          const lifted = atStart({ sim: new Sim(sim.desc) });
          const from = lifted.position('bell')[1];
          play({ sim: lifted, steps: [WIND] });
          const up = lifted.position('bell')[1] - from;
          // A bell that rose further by itself would match no option.
          if (here >= up + SEEN.metres) return -1;
          if (here > up - SEEN.metres) return 0;
          return here < 0.01 ? 2 : 1;
        },
      },
    },
  ],
});
