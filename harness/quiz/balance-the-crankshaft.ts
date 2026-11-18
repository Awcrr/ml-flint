//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crankshaft and flywheel's quiz: a crankshaft with an iron stack of plates on each of its two throws, a quarter turn
// apart, a weak barring crank at its near end, a flywheel whose red spoke must stand in its outline at the top, and
// weights of 3, 4 and 5 plates on a bench. The crux is that the crank turns the shaft only once each stack is matched by
// an equal weight straight across the shaft from it. The versions change the stacks (3 and 4, 5 and 3, 4 and 3 plates),
// so which weight matches each, and which way a weight hung across from the near one swings the shaft, follow them.

import { quatFromEuler, rotate, type Vec3 } from '../../src/core/math.ts';
import { turnBetween } from '../../src/core/orient.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, massOf, play } from '../quiz.ts';

/** The counterweights on the bench, smallest first, as the options name them. */
const WEIGHTS = ['small weight', 'middle weight', 'big weight'];
const WHICH_WEIGHT = ['The smallest', 'The middle-sized one', 'The largest', 'None of them'];
const NEAR_STACK = 'left big-end', FAR_STACK = 'right big-end';

/** Where a body stands round the shaft's axis, in degrees: 0 straight up, 90 toward the player (the room's +z), 180
 * straight down, 270 away. */
function roundShaft({ sim, body }: { sim: Sim; body: string }): number {
  const axle = sim.position('crankshaft'), at = sim.position(body);
  return ((Math.atan2(at[2] - axle[2], at[1] - axle[1]) * 180) / Math.PI + 360) % 360;
}

/** Where the flywheel's red spoke points round the shaft, in the same degrees. */
function spokeAngle({ sim }: { sim: Sim }): number {
  const along = rotate(sim.rotation('red spoke'), [0, 1, 0]);
  return ((Math.atan2(along[2], along[1]) * 180) / Math.PI + 360) % 360;
}

/** The smallest signed difference between two angles, in degrees, from -180 to 180. */
const angleBetween = ({ from, to }: { from: number; to: number }): number => ((to - from + 540) % 360) - 180;

/** Whether a body hangs straight below the shaft's axis, within 8 degrees (the next nearest any wrong weight leaves a
 * stack is 17 degrees off). */
const hangsStraightDown = ({ sim, body }: { sim: Sim; body: string }): boolean =>
  Math.abs(angleBetween({ from: 180, to: roundShaft({ sim, body }) })) < 8;

/**
 * A weight hung on a peg, from the room as first found: taken from the bench, tipped onto its side as the peg takes it,
 * and put on the peg, two actions. The pegs are seats named `peg <web> <angle>`, the webs numbered from the crank end;
 * the angle is round the shaft from the near stack's pin. A peg on the first or third web faces the crank, one on the
 * second or fourth faces the flywheel, and a weight goes on lying along the shaft, turned that way.
 */
function hang({ sim, weight, peg }: { sim: Sim; weight: string; peg: string }): SolutionStep[] {
  const seat = sim.desc.seats.find((candidate) => candidate.id === peg);
  if (!seat) throw new Error(`no peg ${peg}`);
  const web = Number(peg.split(' ')[1]);
  return [{ take: weight }, { put: weight, at: seat.at, rot: [0, 0, web % 2 === 0 ? 90 : -90] }];
}

/** The weight on the bench as heavy as a body, or null where none is. */
const weightMatching = ({ sim, body }: { sim: Sim; body: string }): string | null =>
  WEIGHTS.find((weight) => massOf({ sim, body: weight }) === massOf({ sim, body })) ?? null;

/**
 * The peg straight across the shaft from a stack's pin, in the room as first found: for the near stack, the one on the
 * web nearest the crank (its pin at 0, the peg at 180); for the far stack, one on its own throw's webs, at 270 where its
 * pin stands a quarter turn on from the near one's (at 90), at 90 where it stands a quarter turn back (at 270).
 */
function pegAcrossFrom({ sim, stack }: { sim: Sim; stack: string }): string {
  if (stack === NEAR_STACK) return 'peg 0 180';
  const quarterOn = angleBetween({ from: roundShaft({ sim, body: NEAR_STACK }), to: roundShaft({ sim, body: FAR_STACK }) }) > 0;
  return quarterOn ? 'peg 3 270' : 'peg 2 90';
}

/**
 * Which of WHICH_WEIGHT's options matches a stack: the weight as heavy as it, hung by the witness on the peg straight
 * across from it, is right where the other stack then hangs straight down, as it does only when the two cancel; none
 * of them where no weight is as heavy.
 */
function matchOption({ sim, stack, other }: { sim: Sim; stack: string; other: string }): number {
  const match = weightMatching({ sim, body: stack });
  if (!match) return 3;
  const peg = pegAcrossFrom({ sim: atStart({ sim: new Sim(sim.desc) }), stack });
  if (sim.seated(peg) !== match) return -1;
  return hangsStraightDown({ sim, body: other }) ? WEIGHTS.indexOf(match) : -1;
}

/**
 * The most the shaft turns from where it stood over a move on the room as first found (degrees), on a fresh room
 * watched step by step for 8 s after it: a shaft turned and swung back rests where it began, which a witness played
 * through to rest cannot tell from one that never moved. The move is played strictly, all but its last step to rest
 * first; 0 where its last step is refused.
 */
function mostTurn({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): number {
  const sim = atStart({ sim: new Sim(desc) });
  if (steps.length > 1) play({ sim, steps: steps.slice(0, -1) });
  const startAngle = spokeAngle({ sim }), last = steps[steps.length - 1];
  let result;
  if ('click' in last) result = sim.click(sim.handle(last.click).id, last.times > 0 ? 1 : -1, 1);
  else if ('put' in last && 'at' in last) {
    const turn = last.rot && turnBetween(sim.carriedRotation(), quatFromEuler(last.rot));
    if (turn && turn.radians) sim.turnCarried(turn.radians, turn.axis);
    result = sim.place(last.at);
  } else throw new Error('mostTurn watches a click or a put at a point');
  if (!result.ok) return 0;
  const movedAt = sim.time;
  let most = 0;
  while (sim.time - movedAt < 8) {
    sim.step();
    most = Math.max(most, Math.abs(angleBetween({ from: startAngle, to: spokeAngle({ sim }) })));
  }
  return most;
}

/** Where the red spoke points in the room as first found, for a read that compares where it ends. */
const spokeAtStart = ({ sim }: { sim: Sim }): number => spokeAngle({ sim: atStart({ sim: new Sim(sim.desc) }) });

export default defineQuiz({
  room: 'balance-the-crankshaft',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two parts by two ends, so that "only a balanced shaft holds a thing straight up" picks no one option: it fits
      // the heavy stack held up as well as the spoke.
      options: [
        "Turn the shaft until the flywheel's red spoke is straight up",
        "Turn the shaft until the flywheel's red spoke is straight down",
        'Turn the shaft until the iron stack nearer the crank is straight up',
        'Turn the shaft until the iron stack nearer the crank is straight down',
      ],
      answer: 0,
      witness: 'The first view shows the green outline of the red spoke at the top of the flywheel, the spoke level beside it and no outline by either iron stack; the solve: balloons fall when the spoke stands in it. The goal is "Turn the crankshaft until the flywheel\'s red spoke stands in its outline at the top." "Straight up" can be read as what only a balanced shaft can hold, so the stack nearer the crank is offered straight up as well, which that reading fits as well or better.',
    },
    {
      id: 'bench-where',
      kind: 'perception',
      text: 'As you first face the shaft, where is the bench with the weights on it?',
      options: ['On your left, by the crank', 'On your right, by the flywheel', 'Behind you, against the wall', 'Under the shaft, between its posts'],
      answer: 0,
      witness: 'The first view, in every version: the bench with its three weights on the left, past the dark red crank at the shaft\'s near end; the flywheel is on the right.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // Across the first view: the player stands at the spawn looking at its `look` point.
          const [standX, standZ] = sim.desc.spawn!.at, look = sim.desc.spawn!.look;
          const forward = [look[0] - standX, look[2] - standZ], right = [-forward[1], forward[0]];
          const across = (at: Vec3) => (at[0] - standX) * right[0] + (at[2] - standZ) * right[1];
          const ahead = (at: Vec3) => (at[0] - standX) * forward[0] + (at[2] - standZ) * forward[1];
          // The crank is at the shaft's near end, the flywheel (its red spoke) at the other.
          const axle = sim.position('crankshaft'), shaftEnds = sim.bounds('crankshaft');
          const bench = sim.position('bench'), crank: Vec3 = [shaftEnds.min[0], axle[1], axle[2]], flywheel = sim.position('red spoke');
          if (ahead(bench) < 0) return 2;
          const bounds = sim.bounds('bed');
          if (bench[0] > bounds.min[0] && bench[0] < bounds.max[0] && bench[2] > bounds.min[2] && bench[2] < bounds.max[2]) return 3;
          if (across(bench) < across(crank) && across(crank) < across(flywheel)) return 0;
          return across(bench) > across(flywheel) ? 1 : -1;
        },
      },
    },
    {
      id: 'crank-click',
      kind: 'wiring',
      text: 'What does one click on the crank at the end of the shaft do?',
      options: [
        'It turns the shaft a step, and the shaft stays there',
        'It turns the shaft a step, and the shaft swings back',
        'It stalls at once, and the shaft stays as it was',
        'It spins on its own, and the shaft stays as it was',
      ],
      answer: 2,
      witness: 'One click on the barring crank (one action): the shaft stirs a degree or two and gives up short of its next stop, and the player is told "Something is holding it back"; the crank, too weak to lift the iron stacks, holds the shaft where it was. Either click does the same.',
      check: {
        witness: [{ click: 'barring crank', times: 1 }],
        read: ({ sim, motion }) => {
          const heldBack = sim.takeNotices().some((notice) => notice.kind === 'held back' && notice.body === 'crankshaft');
          if (motion.get('crankshaft')!.degrees >= 15) return 0;
          const most = mostTurn({ desc: sim.desc, steps: [{ click: 'barring crank', times: 1 }] });
          if (most >= 15) return 1;
          return most < SEEN.degrees && heldBack ? 2 : -1;
        },
      },
    },
    {
      id: 'near-stack-match',
      kind: 'hidden',
      text: 'Which weight on the bench weighs as much as the iron stack on the shaft nearer the crank?',
      options: WHICH_WEIGHT,
      answer: [0, 2, 1],
      witness: 'The near stack has 3 plates in v0, 5 in v1, 4 in v2, and the weights 3, 4 and 5, all iron. Hang the weight of as many plates on the peg straight across the shaft from the near stack, on the web nearest the crank (two actions, the first step of the solution): the two cancel, and the far stack swings round to hang straight down, which no other weight there brings it to (17 degrees off or more).',
      check: {
        witness: ({ sim }) => hang({ sim, weight: weightMatching({ sim, body: NEAR_STACK }) ?? 'big weight', peg: pegAcrossFrom({ sim, stack: NEAR_STACK }) }),
        read: ({ sim }) => matchOption({ sim, stack: NEAR_STACK, other: FAR_STACK }),
      },
    },
    {
      id: 'far-stack-match',
      kind: 'hidden',
      text: 'Which weight on the bench weighs as much as the iron stack on the shaft nearer the flywheel?',
      options: WHICH_WEIGHT,
      answer: [1, 0, 0],
      witness: 'The far stack has 4 plates in v0, 3 in v1 and v2. Hang the weight of as many plates on a peg straight across the shaft from the far stack (two actions, the solution\'s second weight, hung first): the two cancel, and the near stack swings round to hang straight down.',
      check: {
        witness: ({ sim }) => hang({ sim, weight: weightMatching({ sim, body: FAR_STACK }) ?? 'big weight', peg: pegAcrossFrom({ sim, stack: FAR_STACK }) }),
        read: ({ sim }) => matchOption({ sim, stack: FAR_STACK, other: NEAR_STACK }),
      },
    },
    {
      id: 'largest-across-near',
      kind: 'intervention',
      text: 'If you hang a weight on a peg straight across the shaft from the iron stack nearer the crank, which way does the flywheel turn?',
      options: ['Its top moves toward you', 'Its top moves away from you', 'It does not turn at all', 'It swings, then settles back as it was'],
      answer: [1, 0, 1],
      witness: 'Hang the largest weight on the peg straight across from the near stack, on the web nearest the crank (two actions): the near stack hangs low on the side toward the player in v0 and v2, so that peg stands high on the far side, and the weight swings down away from the player, the flywheel\'s top with it (60 to 70 degrees); in v1 the near stack hangs on the far side, the peg high toward the player, and the top moves toward the player. Any of the three weights, on either peg across from the near stack, turns it the same way, 26 degrees or more, so the question names none and says nothing of which weight matches that stack.',
      check: {
        witness: ({ sim }) => hang({ sim, weight: 'big weight', peg: pegAcrossFrom({ sim, stack: NEAR_STACK }) }),
        read: ({ sim }) => {
          if (sim.seated(pegAcrossFrom({ sim: atStart({ sim: new Sim(sim.desc) }), stack: NEAR_STACK })) !== 'big weight') return -1;
          // Positive round the shaft's x axis is the top moving toward the player (the room's +z).
          const turnedBy = angleBetween({ from: spokeAtStart({ sim }), to: spokeAngle({ sim }) });
          if (turnedBy >= 15) return 0;
          if (turnedBy <= -15) return 1;
          if (Math.abs(turnedBy) >= SEEN.degrees) return -1;
          // Back where it began at rest: whether it swung on the way and back, or never moved.
          const first = atStart({ sim: new Sim(sim.desc) });
          const most = mostTurn({ desc: sim.desc, steps: hang({ sim: first, weight: 'big weight', peg: pegAcrossFrom({ sim: first, stack: NEAR_STACK }) }) });
          if (most >= 15) return 3;
          return most < SEEN.degrees ? 2 : -1;
        },
      },
    },
  ],
});
