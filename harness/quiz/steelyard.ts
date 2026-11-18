//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Steelyard's quiz: a brass steelyard hung from the ceiling, three hooks under its short arm over three stools, an iron
// collar that clicks along the long arm notch by notch, and two iron blocks that start on the end hook and the one by
// the pin. The crux is that a block counts its weight times its hook's distance, and the collar levels only loads of
// whole notches from four to nine, which the start is not. The versions change the blocks' weights, so what the collar
// does as first found, and with either block moved to the empty hook, follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, play, turned } from '../quiz.ts';

/** How the beam lies, by its turn about the pin (the room's z axis, the short arm down a positive turn, its stops at 12
 * degrees either way): down on the short arm's stop, level as the goal has it, down on the long arm's stop, or part
 * way between. */
type Lie = 'short down' | 'level' | 'long down' | 'part way';
function beamLie({ sim }: { sim: Sim }): Lie {
  const angle = turned({ sim, body: 'beam', axis: [0, 0, 1] });
  if (angle >= 10) return 'short down';
  if (angle <= -10) return 'long down';
  return Math.abs(angle) <= 1.5 ? 'level' : 'part way';
}

/** The collar's notches, as the room's slide steps between them (offsets from the first, by the pin), and the one it
 * stands at now, by its index from the first. */
function collarNotches({ sim }: { sim: Sim }): { here: number; last: number } {
  const handle = sim.handle('poise');
  const stops = sim.desc.joints.find((joint) => joint.id === handle.joint)!.stops!;
  const along = sim.jointPosition(handle.joint!);
  const offs = stops.map((stop) => Math.abs(stop - along));
  return { here: offs.indexOf(Math.min(...offs)), last: stops.length - 1 };
}

// A block put just under a hook's hinge, where the room's solution puts it (its bail's bar and the hook's bend, 12.5 cm
// down), which it reaches however the beam tilts.
const UNDER_HINGE = 0.125;
/** The moves that take a block from its hook and hang it on the hook that is empty as the room is first found. */
function toEmptyHook({ sim, block }: { sim: Sim; block: string }): SolutionStep[] {
  const empty = sim.desc.seats.find((seat) => seat.id === emptyHook({ sim }))!;
  return [{ take: block }, { put: block, at: [empty.at[0], empty.at[1] - UNDER_HINGE, empty.at[2]] }];
}

// What the beam does as the collar is clicked out notch by notch from the first, asked after either block moved to the
// empty hook, in the same words. The level option does not say "the collar on a notch", which would echo the goal
// question's right option.
const SWEEP = [
  'It comes to rest level at one notch',
  'The short arm stays down at every notch',
  'It tips over between notches, never level',
  'The long arm stays down at every notch',
];

// The same, asked as first found, where the beam rests down on the short arm (so its long arm cannot stay down at every
// notch): a swing onto the long arm's stop is told by the half of the six notches it comes in, since a puzzle's habit
// of setting its start between two notches, which points to "tips over between notches", picks neither half.
// Every option names the six notches or a half of them, so that the two halves are not the only specific ones.
const COLLAR_OUT = [
  'It comes to rest level at one of the six notches',
  'The short arm stays down at all six notches',
  'The long arm drops at one of the first three notches',
  'The long arm drops at one of the last three notches',
];

/**
 * The moves before the collar (a block to the empty hook, or none), then the collar clicked out to the first notch at
 * which the beam leaves the short arm's stop, or to the last: a player clicking it out notch by notch stops there. The
 * notch is found by the same clicks, one at a time, on a fresh room.
 */
function sweepWitness({ sim, block }: { sim: Sim; block: string | null }): SolutionStep[] {
  const moves = block ? toEmptyHook({ sim, block }) : [];
  const scan = atStart({ sim: new Sim(sim.desc) });
  play({ sim: scan, steps: moves });
  const { last } = collarNotches({ sim: scan });
  let clicks = 0;
  do {
    play({ sim: scan, steps: [{ click: 'poise', times: 1 }] });
    clicks++;
  } while (clicks < last && beamLie({ sim: scan }) === 'short down');
  return [...moves, { click: 'poise', times: clicks }];
}

/**
 * Which of SWEEP's options the beam showed: level at the notch the witness stopped at; the short arm still down at the
 * last notch, so at every one (the collar outweighs more the further out it stands); or the long arm down, then one
 * click back in (one action more) to the notch before, where the short arm down means it tipped between the two, and
 * the long arm down at the first notch means at every one.
 */
function sweepOption({ sim }: { sim: Sim }): number {
  const { here, last } = collarNotches({ sim });
  const lie = beamLie({ sim });
  if (lie === 'level') return 0;
  if (lie === 'short down') return here === last ? 1 : -1;
  if (lie !== 'long down') return -1;
  if (here === 0) return 3;
  play({ sim, steps: [{ click: 'poise', times: -1 }] });
  const before = beamLie({ sim });
  if (before === 'short down') return 2;
  if (before === 'level') return 0;
  return before === 'long down' && here === 1 ? 3 : -1;
}

/**
 * Which of COLLAR_OUT's options the beam showed at the notch the witness stopped at: level; the short arm still down at
 * the last notch, so at every one (the collar outweighs more the further out it stands); or the long arm down, after
 * the short arm down at every notch before (the witness clicks on only while it is), in the first three notches or the
 * last three.
 */
function collarOutOption({ sim }: { sim: Sim }): number {
  const { here, last } = collarNotches({ sim });
  const lie = beamLie({ sim });
  if (lie === 'level') return 0;
  if (lie === 'short down') return here === last ? 1 : -1;
  if (lie !== 'long down') return -1;
  return here < (last + 1) / 2 ? 2 : 3;
}

/**
 * Where the big block hangs as the player first faces the steelyard: at the beam's left end, just left of the pin, just
 * right of it, or at its right end, by how far its hook stands from the pin along the player's right (the spawn's
 * facing a quarter turn clockwise, seen from above) against how far the beam reaches that way; -1 for part way out.
 */
function bigBlockPlaceOption({ sim }: { sim: Sim }): number {
  const { at: [standX, standZ], look } = sim.desc.spawn;
  const [facingX, facingZ] = [look[0] - standX, look[2] - standZ];
  const pin = sim.position('beam');
  const rightward = ({ point }: { point: Vec3 }): number => (point[0] - pin[0]) * -facingZ + (point[2] - pin[2]) * facingX;
  const { min, max } = sim.bounds('beam');
  const beamEnds = [min[0], max[0]].flatMap((endX) => [min[2], max[2]].map((endZ) => rightward({ point: [endX, pin[1], endZ] })));
  const block = rightward({ point: sim.position('big block') });
  const share = Math.abs(block) / (block < 0 ? -Math.min(...beamEnds) : Math.max(...beamEnds));
  if (share >= 0.7) return block < 0 ? 0 : 3;
  if (share <= 0.4) return block < 0 ? 1 : 2;
  return -1;
}

/** The stools: the fixed bodies standing on the floor and below the beam (the bracket, also fixed, runs up to the
 * ceiling). */
const stoolsOf = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies
  .filter((body) => body.fixed && sim.bounds(body.id).min[1] < 0.05 && sim.bounds(body.id).max[1] < sim.position('beam')[1] - 0.2)
  .map((body) => body.id);

/** The stool under a hook: the one nearest it along the beam. */
function stoolUnder({ sim, hook }: { sim: Sim; hook: string }): string {
  const seat = sim.desc.seats.find((candidate) => candidate.id === hook)!;
  const stools = stoolsOf({ sim });
  const offs = stools.map((stool) => Math.abs(sim.position(stool)[0] - seat.at[0]));
  return stools[offs.indexOf(Math.min(...offs))];
}

/** The hook that is empty as the room is first found. */
const emptyHook = ({ sim }: { sim: Sim }): string => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  return fresh.desc.seats.find((seat) => seat.body === 'beam' && fresh.seated(seat.id) === null)!.id;
};

/** Whether a block rests on a hook now, and not on a stool or the floor. */
const onAHook = ({ sim, block }: { sim: Sim; block: string }): boolean => sim.desc.seats.some((seat) => sim.seated(seat.id) === block);

/** The small block taken, then put on the floor in front of the stools, then on the stool under the empty hook. */
function setDownWitness({ sim }: { sim: Sim }): SolutionStep[] {
  const hook = emptyHook({ sim });
  const seat = sim.desc.seats.find((candidate) => candidate.id === hook)!;
  return [
    { take: 'small block' },
    { put: 'small block', at: [seat.at[0], 0, seat.at[2] + 0.6] },
    { put: 'small block', on: stoolUnder({ sim, hook }) },
  ];
}

export default defineQuiz({
  room: 'steelyard',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four level the beam with both blocks hung, since a steelyard's point is level (which would pick out level
      // against lowering the long arm) and every other question's move keeps both blocks hung (which would pick out
      // "both blocks hanging"). They differ only in where the collar stands, each a place a puzzle could ask for, and
      // none "any", so that no option reads as the plain one beside one with a place added (as "the collar on any
      // notch" would against "at its last notch"). No hanging of the blocks counts four or nine notches in any
      // version, so a solve never has the collar where it starts or at its last notch.
      options: [
        'Level the beam, both blocks hung, the collar on a notch',
        'Level the beam, both blocks hung, the collar where it starts',
        'Level the beam, both blocks hung, the collar at its last notch',
        'Level the beam, both blocks hung, the collar between two notches',
      ],
      answer: 0,
      witness: 'The solve: both blocks hung, each on a hook that levels the beam with the collar on a notch past the first and short of the last (v0 the big block on the end hook and the small one on the middle hook, collar at the fourth notch; v1 big near, small on the end hook, third notch; v2 big middle, small near, fifth notch), and balloons fall. The collar hovering between two notches, clicked left and right in turn, can hold the beam level too, and nothing falls. The goal is "Hang both iron blocks on the steelyard\'s hooks, with the poise on a notch and the beam level."',
    },
    {
      id: 'big-block-where',
      kind: 'perception',
      text: 'As you first face the steelyard, where does the big block hang?',
      // Not the beam's colour: a steelyard's being often brass points to golden. Not the stools' count: the other
      // questions' "empty hook" beside two hung blocks makes three hooks, which points to a stool under each. No other
      // question says which side of the pin the blocks hang or which hook the big one is on, and a steelyard's hooks
      // hanging close by its pin point to neither end.
      options: ['At the left end of the beam', 'Just left of the pin', 'Just right of the pin', 'At the right end of the beam'],
      answer: 0,
      witness: 'The first view, in every version: the big block hangs from the hook at the left end of the beam, over the leftmost stool, the small one from the hook just left of the pin, and the collar sits just right of the pin, the long arm running off to the right.',
      check: { witness: [], read: bigBlockPlaceOption },
    },
    {
      id: 'collar-out',
      kind: 'wiring',
      text: 'If you click the iron collar out along the long arm, notch by notch, what does the beam do?',
      options: COLLAR_OUT,
      answer: [3, 1, 1],
      witness: 'Click the collar out one notch at a time from the start (one action as counted, up to five clicks): the blocks as first hung count 6 1/2 notches in v0, so the short arm stays down at the first three notches and the long arm drops onto its stop at the fourth, the first of the last three; in v1 (14) and v2 (11 1/2), past the collar\'s reach of 9, the short arm stays down at every notch.',
      check: { witness: ({ sim }) => sweepWitness({ sim, block: null }), read: collarOutOption },
    },
    {
      id: 'big-to-empty-hook',
      kind: 'intervention',
      text: 'If you move the big block to the empty hook, then click the collar out notch by notch, what does the beam do?',
      options: SWEEP,
      answer: [2, 1, 0],
      witness: 'Take the big block, hang it on the empty middle hook, then click the collar out until the beam leaves its stop (three actions as counted), and one back where it swung over: the blocks count 4 1/2 notches in v0, so the beam swings over between the first notch and the second; 9 1/2 in v1, past the collar\'s reach, so the short arm stays down at every notch; 8 in v2, so it comes level at the fifth notch (the v2 solve).',
      check: { witness: ({ sim }) => sweepWitness({ sim, block: 'big block' }), read: sweepOption },
    },
    {
      id: 'small-to-empty-hook',
      kind: 'intervention',
      text: 'If you move the small block to the empty hook, then click the collar out notch by notch, what does the beam do?',
      options: SWEEP,
      answer: [0, 1, 1],
      witness: 'Take the small block, hang it on the empty middle hook, then click the collar out until the beam leaves its stop (three actions as counted): the blocks count 7 notches in v0, so it comes level at the fourth notch (the v0 solve); 14 1/2 in v1 and 12 1/2 in v2, past the collar\'s reach of 9, so the short arm stays down at every notch.',
      check: { witness: ({ sim }) => sweepWitness({ sim, block: 'small block' }), read: sweepOption },
    },
    {
      id: 'where-a-block-goes',
      kind: 'hidden',
      text: 'If you take a block off its hook, where can you set it down?',
      options: ['On a hook, and nowhere else', 'On a hook, a stool or the floor', 'On a hook or a stool, not the floor', 'On a hook or the floor, not a stool'],
      answer: 0,
      witness: 'Take the small block, try it on the floor, then on the stool under the empty middle hook (three actions): the floor refuses it (\'It goes only in its place\': a block goes down only on a hook), and put on the stool it hangs on the hook above instead. Put on a stool under a full hook, it is refused.',
      check: {
        witness: setDownWitness,
        tolerant: true,
        read: ({ sim, refused }) => {
          // Taken, and refused by the floor: then the stool refused it too, or sent it up onto the hook above (nowhere
          // but a hook), or kept it (a stool, not the floor). A floor that took it leaves the stool untried within the
          // witness, and the answer one of the two options with the floor: no option here, so the check fails.
          if (refused.includes(0) || !refused.includes(1)) return -1;
          if (refused.includes(2) || onAHook({ sim, block: 'small block' })) return 0;
          return sim.held() === null ? 2 : -1;
        },
      },
    },
  ],
});
