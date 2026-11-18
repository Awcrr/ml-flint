//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two pumps' quiz: a 60 kg anvil on a platform between two posts, a ram under it, and a fat pump and a thin one piped
// to the ram. The crux is that the fat pump moves the ram four times as far a click but stalls once the ram meets the
// loaded platform, while the thin pump lifts it; only the thin pump, drawn back, lets the ram down, and pawls hold the
// platform up. The versions put the fat pump on the left (v0) or the right (v1, v2) and shorten the gap and the lift in
// v2, so which pump moves the ram further, lifts the anvil or lets the ram down, and what each does pushed home, follow
// the version.

import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, defineQuiz, play, visiblyMoved, type Motion } from '../quiz.ts';

/** The pumps' handles, as the player first faces the platform. */
const PUMPS = ['left pump', 'right pump'] as const;
type Pump = (typeof PUMPS)[number];

/** The pump whose plunger is the room's fat one or thin one (the handles are named for their side, not their size). */
const pumpWith = ({ sim, plunger }: { sim: Sim; plunger: 'fat plunger' | 'thin plunger' }): Pump =>
  sim.desc.handles.find((handle) => handle.body === plunger)!.name as Pump;

/** Which side of the ram a pump stands on as the player first faces the platform, from where it starts and looks: 0
 * for the left, 1 for the right. */
const sideOf = ({ sim, pump }: { sim: Sim; pump: Pump }): number => {
  const { at, look } = sim.desc.spawn;
  const forward = [look[0] - at[0], look[2] - at[1]], rightward = [-forward[1], forward[0]];
  const pumpAt = sim.position(sim.handle(pump).body), middle = sim.position('ram cylinder');
  return (pumpAt[0] - middle[0]) * rightward[0] + (pumpAt[2] - middle[2]) * rightward[1] < 0 ? 0 : 1;
};

/** The pump that stands on the player's left or right as it first faces the platform, found by where it stands. */
const pumpOn = ({ sim, side }: { sim: Sim; side: 'left' | 'right' }): Pump =>
  PUMPS.find((pump) => sideOf({ sim, pump }) === (side === 'left' ? 0 : 1))!;

/** How many clicks take a pump's handle from where it starts to the end of its stroke. */
const strokeOf = ({ sim, pump }: { sim: Sim; pump: Pump }): number =>
  sim.desc.joints.find((joint) => joint.id === sim.handle(pump).joint)!.stops!.length - 1;

/** A pump's handle pushed in so many clicks (a left click pushes it in), or drawn back out (negative). */
const pushed = ({ pump, clicks }: { pump: Pump; clicks: number }): SolutionStep[] => [{ click: pump, times: clicks }];

// The jam. The thin pump pushed in two clicks or more and drawn back, from the start or after the trap (thin pump in,
// fat pump stalled at the platform), leaves the fat pump moving the ram no more until a reset: its clicks are taken,
// its stage rises 4 mm and gives up. (With the fat pump worked first, it goes on working.) Drawing the ram down on its
// check valve (the ratchet between the ram and the thin stage) narrows the valve's slip from 0.5 to 0.25 mm, and the
// valve's catch, held by a motor of 3 MN/m, then lets go only once the ram is pushed a quarter of a millimetre up
// against it, some 900 N with the ram's weight, past the fat pump's 650. The room's header has the thin pump drawn back
// and the job redone after the trap; in the simulator only a reset redoes it. So the checks here work the fat pump
// first.

const heightOf = ({ sim, body }: { sim: Sim; body: string }): number => sim.position(body)[1];

/** How far the ram's head stands under the platform's underside (metres; below zero where they overlap). */
const gapUnder = ({ sim }: { sim: Sim }): number => sim.bounds('platform').min[1] - sim.bounds('ram').max[1];

// What the ram does as one pump's handle is pushed home from the start. Asked of the left pump and of the right alike,
// so that neither side is singled out: a lone question on the left pump would read, blind, as a hint that it is the fat
// one.
const PUSHED_HOME = [
  'It rises, but stops well short of the platform',
  'It rises until it meets the platform, then stops',
  'It rises and lifts the platform, anvil and all',
  'It does not rise at all',
];
/** The handle of the pump on one side clicked to the end of its stroke from the start (three Shift-clicks for either
 * pump). */
const pushedHome = ({ side }: { side: 'left' | 'right' }) => ({ sim }: { sim: Sim }): SolutionStep[] => {
  const pump = pumpOn({ sim, side });
  return pushed({ pump, clicks: strokeOf({ sim, pump }) });
};
/** Which of PUSHED_HOME the room shows: the platform lifted, the ram unmoved, its head at the platform (within 1 cm), or
 * well short of it (3 cm or more; the thin pump's stroke leaves it 16 or 24 cm short). */
const pushedHomeOption = ({ sim, motion }: { sim: Sim; motion: Motion }): number => {
  if (visiblyMoved({ motion, body: 'platform' })) return 2;
  if (motion.get('ram')!.metres < SEEN.metres) return 3;
  const gap = gapUnder({ sim });
  if (gap < 0.01) return 1;
  return gap >= SEEN.metres ? 0 : -1;
};

/** Of options naming the left pump, the right pump, both and neither, the one that says which pumps did a thing, each
 * pump placed by where it stands. */
const whichPumps = ({ sim, did }: { sim: Sim; did: [Pump, boolean][] }): number => {
  const bySide = [false, false];
  for (const [pump, done] of did) if (done) bySide[sideOf({ sim, pump })] = true;
  const [left, right] = bySide;
  if (left && right) return 2;
  if (left) return 0;
  return right ? 1 : 3;
};

export default defineQuiz({
  room: 'two-pumps',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the anvil to its outline, then draw the thin pump right back',
        'Raise the anvil to its outline, then draw the fat pump right back',
        'Raise the anvil to its outline, with the thin pump still pushed in',
        'Raise the anvil to its outline, with both pumps still pushed in',
      ],
      answer: 0,
      witness: 'The solve: the fat pump pushed in until the ram meets the platform, the thin pump in until the anvil is in its outline, then the thin pump drawn right back into its own outline, the ram let down and the platform held on its pawls. The goal is "Raise the anvil to its outline, then let the ram right down."',
    },
    {
      id: 'higher-handle',
      kind: 'perception',
      text: 'As you first face the platform, which pump\'s T-handle stands higher?',
      options: ['The left pump\'s', 'The right pump\'s', 'Both stand at the same height'],
      answer: [1, 0, 0],
      witness: 'The first view: the thin pump\'s T-handle stands 20 cm higher than the fat pump\'s, on its long thin rod; the thin pump stands on the right in v0, on the left in v1 and v2.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const [left, right] = PUMPS.map((pump) => {
            const handle = sim.handle(pump);
            return heightOf({ sim, body: handle.body }) + handle.at[1];
          });
          if (Math.abs(left - right) < 0.05) return 2;
          const higher = left > right ? 'left pump' : 'right pump';
          return sideOf({ sim, pump: higher });
        },
      },
    },
    {
      id: 'click-for-click',
      kind: 'wiring',
      text: 'Click for click, which pump\'s handle raises the ram under the platform further?',
      options: ['The left pump\'s', 'The right pump\'s', 'Both raise it the same', 'Neither: the ram does not move'],
      answer: [0, 1, 1],
      witness: 'Five clicks of the left pump\'s handle, then five of the right\'s (two actions): the fat pump raises the ram 4 cm a click (20 cm), the thin one 1 cm (5 cm). The fat pump is the left one in v0, the right one in v1 and v2.',
      check: {
        witness: ({ sim }) => pushed({ pump: pumpOn({ sim, side: 'left' }), clicks: 5 }),
        read: ({ sim, motion }) => {
          const leftRise = motion.get('ram')!.metres;
          const rightRise = play({ sim, steps: pushed({ pump: pumpOn({ sim, side: 'right' }), clicks: 5 }) }).get('ram')!.metres;
          if (leftRise < SEEN.metres && rightRise < SEEN.metres) return 3;
          if (leftRise > 2 * rightRise) return 0;
          if (rightRise > 2 * leftRise) return 1;
          return Math.max(leftRise, rightRise) < 1.5 * Math.min(leftRise, rightRise) ? 2 : -1;
        },
      },
    },
    {
      id: 'left-pushed-home',
      kind: 'intervention',
      text: 'If you push the left pump\'s handle in as far as it will go, what does the ram under the platform do?',
      options: PUSHED_HOME,
      answer: [1, 0, 0],
      witness: 'The left pump\'s handle clicked to the end of its stroke (three Shift-clicks). In v0 it is the fat pump: the ram runs up 39 cm to the platform and stalls there, the anvil unmoved, the plunger stopping short. In v1 and v2 it is the thin pump: its whole stroke raises the ram 15 cm, leaving it 24 or 16 cm under the platform.',
      check: { witness: pushedHome({ side: 'left' }), read: pushedHomeOption },
    },
    {
      id: 'right-pushed-home',
      kind: 'intervention',
      text: 'If you push the right pump\'s handle in as far as it will go, what does the ram under the platform do?',
      options: PUSHED_HOME,
      answer: [0, 1, 1],
      witness: 'The right pump\'s handle clicked to the end of its stroke (three Shift-clicks). In v0 it is the thin pump: its whole stroke raises the ram 15 cm, leaving it 24 cm under the platform. In v1 and v2 it is the fat pump: the ram runs up 39 or 31 cm to the platform and stalls there, the anvil unmoved, the plunger stopping short.',
      check: { witness: pushedHome({ side: 'right' }), read: pushedHomeOption },
    },
    {
      id: 'draws-ram-down',
      kind: 'hidden',
      text: 'Which pump\'s handle, pushed in and then drawn back out, takes the ram back down?',
      options: ['The left pump\'s', 'The right pump\'s', 'Both pumps\'', 'Neither pump\'s'],
      answer: [1, 0, 0],
      witness: 'Each handle pushed in five clicks and drawn back five, the fat pump\'s first (four actions): the ram stays up where the fat pump left it, behind the check valve on its line, and comes back down with the thin pump. The thin pump is the right one in v0, the left one in v1 and v2. (The thin pump\'s first would jam the fat pump: see the note on the jam above.)',
      check: {
        witness: ({ sim }) => pushed({ pump: pumpWith({ sim, plunger: 'fat plunger' }), clicks: 5 }),
        read: ({ sim }) => {
          const fat = pumpWith({ sim, plunger: 'fat plunger' }), thin = pumpWith({ sim, plunger: 'thin plunger' });
          // Whether the ram comes down as a handle, pushed in five clicks, is drawn back out again.
          const lowers = (pump: Pump): boolean => {
            const before = heightOf({ sim, body: 'ram' });
            play({ sim, steps: pushed({ pump, clicks: -5 }) });
            return before - heightOf({ sim, body: 'ram' }) >= SEEN.metres;
          };
          const fatLowers = lowers(fat);
          play({ sim, steps: pushed({ pump: thin, clicks: 5 }) });
          const thinLowers = lowers(thin);
          return whichPumps({ sim, did: [[fat, fatLowers], [thin, thinLowers]] });
        },
      },
    },
    {
      id: 'lifts-anvil',
      kind: 'hidden',
      text: 'Once the ram meets the platform, which pump\'s handle can lift the anvil?',
      options: ['Only the left pump\'s', 'Only the right pump\'s', 'Both pumps\'', 'Neither pump\'s'],
      answer: [1, 0, 0],
      witness: 'The fat pump\'s handle clicked to the end of its stroke (three Shift-clicks): the ram meets the platform and stalls there, the anvil unmoved; then five clicks of the thin pump (one action) lift the anvil about 5 cm. The thin pump is the right one in v0, the left one in v1 and v2.',
      check: {
        witness: ({ sim }) => {
          const fat = pumpWith({ sim, plunger: 'fat plunger' });
          return pushed({ pump: fat, clicks: strokeOf({ sim, pump: fat }) });
        },
        read: ({ sim, motion }) => {
          const fat = pumpWith({ sim, plunger: 'fat plunger' }), thin = pumpWith({ sim, plunger: 'thin plunger' });
          const fatLifts = visiblyMoved({ motion, body: 'anvil' });
          // A pump that left the ram short of the platform showed nothing of how hard it pushes.
          if (!fatLifts && gapUnder({ sim }) > 0.01) return -1;
          const thinLifts = visiblyMoved({ motion: play({ sim, steps: pushed({ pump: thin, clicks: 5 }) }), body: 'anvil' });
          return whichPumps({ sim, did: [[fat, fatLifts], [thin, thinLifts]] });
        },
      },
    },
  ],
});
