//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drawbridge and pans' quiz: a bridge leaf lying across a ditch, four iron pans hung on cables from its tip over a
// gantry (the rightmost, lowest, on two falls), a wooden block under each, and a red pawl at the hinge that lets the
// leaf rise but not fall. The crux is that only both weights in the pan on two falls start the leaf, but that pan lands
// on its block at 45 degrees; a single fall, the one over the tall block, finishes it. The versions change which block
// is tall, which no move of four actions shows, so here only the perception question follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, play, turned } from '../quiz.ts';

/** The pans, from the left of the first view to the right: the pan on two falls, the lowest, is the near one. */
const PANS = ['far pan', 'far middle pan', 'near middle pan', 'near pan'];
const TWO_FALLS = 'near pan';
const BUFFERS = PANS.map((pan) => pan.replace(' pan', ' buffer'));
const Z_AXIS: [number, number, number] = [0, 0, 1];
/** The bridge's green outline, in degrees up from flat (the room's OUTLINE). */
const OUTLINE_DEGREES = 66;

/** Both weights set in one pan, side by side on its two seats, as the room's solution sets them: four actions. */
const bothIn = ({ pan }: { pan: string }): SolutionStep[] => [
  { take: 'weight 1' }, { put: 'weight 1', on: pan, offset: [0.09, 0] },
  { take: 'weight 2' }, { put: 'weight 2', on: pan, offset: [-0.09, 0] },
];

/** The bridge's tilt, in degrees, up from flat (the leaf turns about the room's z axis, its tip rising). */
const bridgeAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'drawbridge', axis: Z_AXIS });
/** The pawl's tilt, in degrees, up from where it rests on the ratchet wheel (it turns about the room's z axis). */
const pawlAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'pawl', axis: Z_AXIS });

/** Bodies in their order from the left as the player first faces the gantry: along the view's right hand, from the
 * room's spawn. */
function fromLeft({ sim, bodies }: { sim: Sim; bodies: string[] }): string[] {
  const { at, look } = sim.desc.spawn;
  const forward = [look[0] - at[0], look[2] - at[1]];
  // Facing (fx, fz) across the floor, the right hand points along (-fz, fx).
  const rightward = (point: number[]) => -forward[1] * point[0] + forward[0] * point[2];
  return [...bodies].sort((first, second) => rightward(sim.position(first)) - rightward(sim.position(second)));
}

/** Which buffer is tall, by its place from the left: one 46 to 49 cm high, the rest 8, plain at a glance. */
function tallBlockFromLeft({ sim }: { sim: Sim }): number {
  const heights = fromLeft({ sim, bodies: BUFFERS }).map((buffer) => sim.bounds(buffer).max[1]);
  const tall = heights.flatMap((height, index) => (height > 0.3 ? [index] : []));
  return tall.length === 1 && heights.every((height, index) => index === tall[0] || height < 0.15) ? tall[0] : -1;
}

/** Whether both weights in a pan, from the room as first found, lift the bridge off the banks (5 degrees or more). */
const lifts = ({ desc, pan }: { desc: RoomDesc; pan: string }): boolean => {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: bothIn({ pan }) });
  return bridgeAngle({ sim }) >= SEEN.degrees;
};

/** The furthest the pawl turns from where it rests over moves played on a fresh room, watched step by step as a play's
 * frames follow it (a witness played through to rest keeps only where it ends). */
function pawlPeak({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): number {
  const sim = atStart({ sim: new Sim(desc) });
  let peak = 0;
  const step = sim.step.bind(sim);
  sim.step = () => {
    step();
    peak = Math.max(peak, Math.abs(pawlAngle({ sim })));
  };
  play({ sim, steps });
  return peak;
}

const CLICK_PAWL: SolutionStep[] = [{ click: 'pawl', times: 1 }];

export default defineQuiz({
  room: 'drawbridge-two-falls',
  fewerFollowVersion: 'The versions change only which of the three higher pans has the tall block under it, and that '
    + 'tells only once the bridge is partway up: four actions put both weights in the lowest pan and raise it to 45 '
    + 'degrees, and four more move them into a higher pan to see whether the bridge stops in its outline or runs on '
    + 'to its stop. From flat every version does alike (no placing of the weights but both in the lowest pan moves '
    + 'the bridge, and that one lands at 45 in all three), so no move of four actions shows a difference. The tall '
    + 'block itself is plain in each first view, and the perception question, which asks where it stands, follows '
    + 'the version.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the bridge about a quarter of the way, and leave it there',
        'Raise the bridge about halfway, and leave it there',
        'Raise the bridge about three-quarters up, and leave it there',
        'Raise the bridge fully upright, and leave it there',
      ],
      answer: 2,
      witness: 'The solve, and the first view: a green outline of the bridge stands at 66 degrees, steep but short of upright, and balloons fall when the bridge stands in it. The goal is "Raise the drawbridge to its outline."',
    },
    {
      id: 'tall-block',
      kind: 'perception',
      // Not "under the pans": that would tell, from the words alone, that the pans have blocks to come down on, and so
      // that the bridge's rise ends partway, the answer of how-far-up.
      text: 'Counting from the left, which of the four wooden blocks in a row on the floor is tall?',
      options: ['The first', 'The second', 'The third', 'The fourth'],
      answer: [0, 1, 2],
      witness: 'The first view: four blocks in a row on the floor under the pans, three of them low slabs and one tall, the first from the left in v0, the second in v1 (the first slab half behind the gantry\'s post), the third in v2.',
      check: { witness: [], read: tallBlockFromLeft },
    },
    {
      id: 'lever-click',
      kind: 'wiring',
      text: 'If you click the red lever beside the bridge\'s hinge, what does the lever do?',
      options: ['It tips up and stays up', 'It tips up, then falls back down', 'It tips down and stays down', 'It does not move at all'],
      answer: 0,
      witness: 'One click on the red lever, the pawl and the only part a click works (one action, the first click a player is likely to make): it tips up 27 degrees onto its stop and stays there; the bridge and the pans do not move. A left click does it as first found; in the game a right click does the same, since a click toward the end of a two-stop part\'s travel works it back the other way.',
      check: {
        witness: CLICK_PAWL,
        // On its stop the pawl stands 26.6 degrees up; back down or never moved, a watch of the click tells which.
        read: ({ sim }) => {
          const angle = pawlAngle({ sim });
          if (angle >= 15) return 0;
          if (angle <= -SEEN.degrees) return 2;
          if (Math.abs(angle) >= SEEN.degrees) return -1;
          return pawlPeak({ desc: sim.desc, steps: CLICK_PAWL }) >= SEEN.degrees ? 1 : 3;
        },
      },
    },
    {
      id: 'pan-that-lifts',
      kind: 'hidden',
      text: 'Which pan, with both weights set in it, lifts the bridge off the banks?',
      options: ['The leftmost pan', 'The second pan from the left', 'The third pan from the left', 'The rightmost pan'],
      answer: 3,
      witness: 'Both weights into the rightmost pan, the lowest (four actions, the solution\'s start): on two falls it pulls 32.5 kg against the 30 the bridge takes to start from flat, and the bridge swings up. In any other pan, a single fall, they pull 22.5 and nothing moves, as both into the leftmost, the nearest the bench, shows.',
      check: {
        witness: bothIn({ pan: TWO_FALLS }),
        read: ({ sim }) => {
          if (bridgeAngle({ sim }) < SEEN.degrees) return -1;
          // One right answer: no other pan lifts it either, which a play need not see to answer.
          if (PANS.some((pan) => pan !== TWO_FALLS && lifts({ desc: sim.desc, pan }))) return -1;
          return fromLeft({ sim, bodies: PANS }).indexOf(TWO_FALLS);
        },
      },
    },
    {
      id: 'how-far-up',
      kind: 'intervention',
      text: 'If you set both weights in the one pan that lifts the bridge, how far up does the bridge go?',
      // Not as a share of the way to upright: the room's name ("two falls") suggests two drops of half each,
      // so halfway, the answer. Half of the way to the outline is the line between the two partway options, where that
      // reading cannot choose; the bridge stops at 45, plainly nearer the outline. No option goes past the outline,
      // which would tell a blind reader that the goal is short of upright.
      options: [
        'Partway, nearer the banks than its green outline',
        'Partway, nearer its green outline than the banks',
        'Into its green outline',
      ],
      answer: 1,
      witness: 'Both weights into the rightmost pan (four actions): the bridge swings up over four seconds and stops dead at 45 degrees as the pan lands on its block, 21 short of its green outline at 66 and 45 up from the banks, so plainly nearer the outline; its stop is at 86.',
      check: {
        witness: bothIn({ pan: TWO_FALLS }),
        // Halfway to the outline is 33 degrees, the outline 66 (taken within a few degrees as a frame shows it), and past
        // it, toward the stop at 86, is no option.
        read: ({ sim }) => {
          const angle = bridgeAngle({ sim });
          if (angle < SEEN.degrees) return -1;
          const option = bin({ value: angle, edges: [OUTLINE_DEGREES / 2, 60, 72] });
          return option < 3 ? option : -1;
        },
      },
    },
    {
      id: 'other-pans',
      kind: 'intervention',
      text: 'If you set both weights in the one pan that lifts the bridge, what do the other three pans do?',
      // Not how far they go against the loaded pan: two falls make that half, which the room's name or school physics
      // gives a blind reader. Whether they reach their blocks turns on heights a player sees, or sees them reach.
      options: [
        'They go down and hang clear of their blocks',
        'They go down and come to rest on their blocks',
        'They go up toward the pulleys above them',
        'They stay just where they hung at first',
      ],
      answer: 0,
      witness: 'Both weights into the rightmost pan (four actions, the solution\'s start): as the bridge swings up to 45 degrees the three empty pans, tied to its tip, go down about 50 cm each and hang there, the one over the tall block still 25 to 27 cm above it and the two over low blocks about 65 cm above theirs; only the loaded pan comes down onto its block.',
      check: {
        witness: bothIn({ pan: TWO_FALLS }),
        read: ({ sim }) => {
          const before = atStart({ sim: new Sim(sim.desc) });
          // Each empty pan: unmoved, up, down onto its block, or down and still plainly (8 cm or more) above it.
          const optionByPan = PANS.filter((pan) => pan !== TWO_FALLS).map((pan) => {
            const drop = before.position(pan)[1] - sim.position(pan)[1];
            if (Math.abs(drop) < SEEN.metres) return 3;
            if (drop < 0) return 2;
            const gap = sim.bounds(pan).min[1] - sim.bounds(BUFFERS[PANS.indexOf(pan)]).max[1];
            if (gap < 0.01) return 1;
            return gap >= 0.08 ? 0 : -1;
          });
          return optionByPan.every((option) => option === optionByPan[0]) ? optionByPan[0] : -1;
        },
      },
    },
  ],
});
