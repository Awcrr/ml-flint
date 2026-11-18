//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Glass-cylinder engine's quiz: five pistons in glass cylinders over one crankshaft, a weight on a stand the only thing
// that drives it, and a drum held by a pawl winding a red ore skip up a glass shaft. The crux is that a loaded piston
// winds the skip only on its way down from past the top: loaded on its way up it turns the engine back while the skip
// stays, and after every stroke the piston standing highest is still rising. The versions change which piston rides
// which throw, so what loading the piston at a given place in the row does as first found follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, turned, type Motion } from '../quiz.ts';

/** The pistons, by the room's names (numbered along the row, but the quiz names them as the first view shows them). */
const PISTONS = [1, 2, 3, 4, 5].map((number) => `piston ${number}`);

/** Take the weight from wherever it is and set it on a piston: two actions. */
const load = ({ piston }: { piston: string }): SolutionStep[] => [{ take: 'weight' }, { put: 'weight', on: piston }];

/** How far right of the player's first view a point lies: the player stands at the spawn looking at its `look` point. */
function acrossView({ desc, x, z }: { desc: RoomDesc; x: number; z: number }): number {
  const [standX, standZ] = desc.spawn!.at, look = desc.spawn!.look;
  const forward = [look[0] - standX, look[2] - standZ], right = [-forward[1], forward[0]];
  return (x - standX) * right[0] + (z - standZ) * right[1];
}

/** The pistons left to right, as the player first faces the engine. */
function leftToRight({ sim }: { sim: Sim }): string[] {
  const across = (piston: string) => acrossView({ desc: sim.desc, x: sim.position(piston)[0], z: sim.position(piston)[2] });
  return [...PISTONS].sort((first, second) => across(first) - across(second));
}

/** The pistons, the one standing highest first. */
const highestFirst = ({ sim }: { sim: Sim }): string[] =>
  [...PISTONS].sort((first, second) => sim.position(second)[1] - sim.position(first)[1]);

/** The two pistons standing highest, the further left first. In every version two stand well up out of their
 * cylinders (crowns 23 and 25 cm over the heads) and the rest barely show (6 cm at most) or not at all. Only the
 * hidden question's check uses them, to find the winding first load; no question names them, since "the two standing
 * highest" tells a reader who knows cranks that one is just past the top and the other short of it. */
const twoHighest = ({ sim }: { sim: Sim }): string[] => {
  const top = highestFirst({ sim }).slice(0, 2);
  return leftToRight({ sim }).filter((piston) => top.includes(piston));
};

const skipHeight = ({ sim }: { sim: Sim }): number => sim.position('skip')[1];
const crankAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'crankshaft', axis: [1, 0, 0] });
/** The smallest signed difference between two angles, in degrees, from -180 to 180. */
const angleBetween = ({ from, to }: { from: number; to: number }): number => ((to - from + 540) % 360) - 180;

// What a load does, as a frame shows it: whether the engine (its pistons and crankshaft, behind glass) turns, and
// whether the skip goes up, stays or comes down.
const UP = 'The engine turns and winds the skip up its shaft';
const STAYS = 'The engine turns, but the skip stays where it is';
const DOWN = 'The engine turns and lets the skip down its shaft';
const STILL = 'Nothing moves: the engine and the skip stay still';
/** A first load's options. As first found the skip stands at the bottom of its shaft, so "lets the skip down" cannot
 * happen there and would be an option a reader strikes out unseen: a first load either winds the skip up, turns the
 * engine back with the skip left where it is, or does nothing. */
const FIRST_LOAD = [UP, STAYS, STILL];
/** A load's options once the skip has been wound some way up, where letting it down is what a drum with no pawl
 * would do. */
const LATER_LOAD = [UP, STAYS, DOWN, STILL];
/** What a load did, as one of the options above, from how far the crankshaft turned (degrees, either way) and how far
 * the skip rose (metres, negative for down); null where it fits none. A winding stroke raises it 4 cm (the short one)
 * or 11 to 15; a load that turns the engine back turns it 20 degrees or more and leaves the skip exactly where it was,
 * held by the drum's pawl; a load that does nothing turns it not at all. */
function engineOutcome({ crankTurn, skipRise }: { crankTurn: number; skipRise: number }): string | null {
  if (skipRise >= 0.02) return UP;
  if (skipRise <= -0.02) return DOWN;
  if (Math.abs(skipRise) > 0.005) return null;
  if (Math.abs(crankTurn) >= SEEN.degrees) return STAYS;
  return Math.abs(crankTurn) < 1 ? STILL : null;
}
/** The index in `options` of what a load did, or -1 where it is none of them. */
const optionOf = ({ options, outcome }: { options: string[]; outcome: string | null }): number =>
  outcome === null ? -1 : options.indexOf(outcome);
/** FIRST_LOAD's option for a load on the room as first found, from the motion over it. */
const firstLoadOption = ({ sim, motion }: { sim: Sim; motion: Motion }): number => optionOf({
  options: FIRST_LOAD,
  outcome: engineOutcome({
    crankTurn: motion.get('crankshaft')!.degrees,
    skipRise: skipHeight({ sim }) - skipHeight({ sim: atStart({ sim: new Sim(sim.desc) }) }),
  }),
});

/** Of the two pistons standing highest as first found, the one that, loaded, winds the skip up (tried on fresh rooms;
 * the other turns the engine back). */
function windingPiston({ desc }: { desc: RoomDesc }): string {
  const winding = twoHighest({ sim: atStart({ sim: new Sim(desc) }) }).filter((piston) => {
    const sim = atStart({ sim: new Sim(desc) });
    play({ sim, steps: load({ piston }) });
    return skipHeight({ sim }) - skipHeight({ sim: atStart({ sim: new Sim(desc) }) }) >= 0.05;
  });
  if (winding.length !== 1) throw new Error(`${winding.length} of the two highest pistons wind the skip up`);
  return winding[0];
}

/** A winding stroke, then the weight moved to the piston that stroke leaves standing highest: four actions. */
function strokeThenHighest({ desc }: { desc: RoomDesc }): SolutionStep[] {
  const first = load({ piston: windingPiston({ desc }) });
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: first });
  return [...first, ...load({ piston: highestFirst({ sim })[0] })];
}

export default defineQuiz({
  room: 'firing-order',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the red skip to the top of its shaft and leave it there',
        'Raise the red skip to the top of its shaft, then lower it again',
        'Raise the red skip halfway up its shaft and leave it there',
        'Raise the red skip to the top of its shaft, the weight on its stand',
      ],
      answer: 0,
      witness: 'The first view shows the skip\'s orange outline high in the glass shaft, near its top; the solve: the weight set on the five pistons in this version\'s firing order, each on the one that came over the top in the last stroke, and balloons fall when the skip stands in the outline, wherever the weight is. The goal is "Raise the ore skip to its outline at the top of the glass shaft."',
    },
    {
      id: 'cylinder-count',
      kind: 'perception',
      text: 'How many glass cylinders stand in a row on the engine?',
      // From five up, so the right count is not a middle value of the options (among Four to Seven, Five would be
      // picked as the middle, and odd for "the piston then standing highest", one piston alone at the top).
      options: ['Five', 'Six', 'Seven', 'Eight'],
      answer: 0,
      witness: 'The first view, in every version: five glass cylinders in a row over the glass crankcase, a purple piston in each.',
      check: {
        witness: [],
        read: ({ sim }) => [5, 6, 7, 8].indexOf(sim.desc.bodies.filter((body) => /^piston \d+$/.test(body.id)).length),
      },
    },
    {
      id: 'leftmost-first',
      kind: 'intervention',
      text: 'If you set the weight on the leftmost piston, what happens?',
      options: FIRST_LOAD,
      answer: [2, 0, 1, 1],
      witness: 'Take the weight and set it on the leftmost piston (two actions; the first of a play that goes along the row from the left, and in v1 the solution\'s first move). v0: it is at the bottom of its stroke, its crown sunk in its cylinder\'s head, so the weight rests on the head and nothing moves. v1: it stands 30 degrees past the top: the engine turns forward 100 degrees and the skip rises 15 cm. v2: it is low and rising, and the engine turns back 20 degrees; v3: it is high but rising, and the engine turns back 93 degrees; in both the drum, held by its pawl, does not follow, and the skip stays at the bottom.',
      check: { witness: ({ sim }) => load({ piston: leftToRight({ sim })[0] }), read: firstLoadOption },
    },
    {
      id: 'second-right-first',
      kind: 'intervention',
      text: 'If you set the weight on the second piston from the right, what happens?',
      options: FIRST_LOAD,
      answer: [0, 1, 2, 0],
      // Named by its place in the row alone, never as one of "the two standing highest" (see twoHighest).
      witness: 'Take the weight and set it on the second piston from the right (two actions; in v0 and v1 it is one of the two standing well up, the obvious first try, in v0 the solution\'s first move). v0: it stands 30 degrees past the top: the engine turns forward 100 degrees and the skip rises 15 cm. v1: it is high but rising, 42 degrees short of the top: the engine turns back 93 degrees and the skip stays at the bottom, the drum held by its pawl. v2: it is at the bottom, its crown sunk in its cylinder\'s head, so the weight rests on the head and nothing moves. v3: it is two thirds of the way down: a short stroke, the engine turning forward 28 degrees and the skip rising 4 cm.',
      check: { witness: ({ sim }) => load({ piston: leftToRight({ sim })[PISTONS.length - 2] }), read: firstLoadOption },
    },
    {
      id: 'rightmost-first',
      kind: 'intervention',
      text: 'If you set the weight on the rightmost piston, what happens?',
      options: FIRST_LOAD,
      answer: [1, 0, 1, 1],
      witness: 'Take the weight from its stand and set it on the rightmost piston, the nearest to the stand (two actions, a likely first try). v0 and v2: it is high but rising, 42 degrees short of the top: the engine turns back 93 degrees and the skip stays at the bottom. v1: it is two thirds of the way down: a short stroke, the engine turning forward 28 degrees and the skip rising 4 cm. v3: it is low and rising: the engine turns back 20 degrees and the skip stays.',
      check: { witness: ({ sim }) => load({ piston: leftToRight({ sim })[PISTONS.length - 1] }), read: firstLoadOption },
    },
    {
      id: 'highest-after-stroke',
      kind: 'hidden',
      text: 'Once the weight has wound the red skip some way up, what happens if you move the weight to the piston then standing highest?',
      options: LATER_LOAD,
      answer: 1,
      witness: 'Two loads (four actions): the weight on the one of the two high pistons that winds (30 degrees past the top), which turns the engine 100 degrees and raises the skip 15 cm; then the weight taken from there and set on the piston that stroke left standing highest, 14 degrees short of the top and still rising, as the highest is after every stroke: the engine turns back 120 degrees, and the drum, held by its pawl on the toothed wheel, does not follow, so the skip stays where it is. (The second highest, 58 degrees past the top, would wind it on 11 cm.)',
      check: {
        witness: ({ sim }) => strokeThenHighest({ desc: sim.desc }),
        read: ({ sim }) => {
          // Where the first stroke left the room: its first two steps played on a fresh room.
          const between = atStart({ sim: new Sim(sim.desc) });
          play({ sim: between, steps: strokeThenHighest({ desc: sim.desc }).slice(0, 2) });
          return optionOf({
            options: LATER_LOAD,
            outcome: engineOutcome({
              crankTurn: angleBetween({ from: crankAngle({ sim: between }), to: crankAngle({ sim }) }),
              skipRise: skipHeight({ sim }) - skipHeight({ sim: between }),
            }),
          });
        },
      },
    },
  ],
});
