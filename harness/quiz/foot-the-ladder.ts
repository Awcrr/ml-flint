//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ladder and lantern's quiz: a ladder leans on a slick grey panel, and a lantern must hang from the brass hook at its
// top with the ladder left standing; a heavy sandbag hangs from any of three red hooks on arms reaching back from the
// rungs. The crux is that only the hook straight over the feet adds grip without push: one toward the wall slides the
// feet out, one behind them swings the ladder back off the panel. The versions stand the panel out from the wall by
// more or less, so which hook is over the feet, and what each hook does, follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, goalHolds, play, visiblyMoved, type Motion } from '../quiz.ts';

/** The red hooks, highest first, as the options list them. */
const HOOKS = ['high hook', 'middle hook', 'low hook'] as const;
type Hook = (typeof HOOKS)[number];

/** Where a hook's eye is, as the room is built (the ladder stands as built until something moves it). */
const eyeOf = ({ sim, hook }: { sim: Sim; hook: Hook | 'lantern hook' }): Vec3 =>
  sim.desc.seats.find((seat) => seat.id === hook)!.at;

/** The sandbag taken from the bench and hung on a red hook: two actions. */
const hangSandbag = ({ sim, hook }: { sim: Sim; hook: Hook }): SolutionStep[] => [
  { take: 'sandbag' }, { put: 'sandbag', at: eyeOf({ sim, hook }) },
];

/** Midway between the ladder's two iron-shod feet. */
const feetOf = ({ sim }: { sim: Sim }): Vec3 => {
  const [left, right] = [sim.position('left shoe'), sim.position('right shoe')];
  return [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2, (left[2] + right[2]) / 2];
};

/** The red hook whose eye hangs nearest straight over the ladder's feet as first found, out from the wall (z). */
const hookOverFeet = ({ sim }: { sim: Sim }): Hook => {
  const feetOut = feetOf({ sim })[2];
  const offFeet = HOOKS.map((hook) => Math.abs(eyeOf({ sim, hook })[2] - feetOut));
  return HOOKS[offFeet.indexOf(Math.min(...offFeet))];
};

/**
 * Which way the ladder first goes once the sandbag is hung on a hook, on a fresh room watched step by step for 2 s (a
 * witness is played through to rest, which keeps no order of events): 'out' where its feet slide 20 cm out from the
 * wall before its middle passes back over them, 'back' where its middle swings back over its feet first (the top off
 * the panel), 'neither' where neither happens. The back wall is at -z, so out from it is +z.
 */
function firstWay({ sim: checked, hook }: { sim: Sim; hook: Hook }): 'out' | 'back' | 'neither' {
  const sim = atStart({ sim: new Sim(checked.desc) });
  play({ sim, steps: [{ take: 'sandbag' }] });
  const feetAtStart = feetOf({ sim })[2];
  if (!sim.place(eyeOf({ sim, hook })).ok) throw new Error(`the ${hook} refused the sandbag`);
  const hungAt = sim.time;
  while (sim.time - hungAt < 2) {
    sim.step();
    const feet = feetOf({ sim })[2];
    if (feet - feetAtStart >= 0.2) return 'out';
    if (sim.position('ladder')[2] >= feet) return 'back';
  }
  return 'neither';
}

// What the ladder does with the sandbag on a red hook: it stands (on the hook over its feet), its feet slide out and
// it comes down (a hook out toward the wall), or it swings back past upright off the panel and comes to rest leaning
// back on the sandbag (a hook behind the feet). Asked of each hook in the same words. The second option, never right,
// keeps the top on the panel, so that the swing back (whose feet slide a little too) is the fourth alone.
const LADDER = [
  'It stays standing, its top against the panel',
  'Its top slips a little way down the panel, then holds',
  'Its feet slide out, and it falls to the floor',
  'Its top swings back off the panel, away from the wall',
];
/** Which of LADDER's options hanging the sandbag on a hook left: from where the ladder rests (its middle stands at
 * 1.21 m as first found, under 0.4 m once down, 1.4 to 1.5 m leaning back), and which way it first went. */
const ladderOption = ({ sim, motion, hook }: { sim: Sim; motion: Motion; hook: Hook }): number => {
  if (!visiblyMoved({ motion, body: 'ladder' })) return 0;
  const middle = sim.position('ladder'), feet = feetOf({ sim });
  if (middle[1] < 0.7) return firstWay({ sim, hook }) === 'out' ? 2 : -1;
  if (middle[1] > 1.0 && middle[2] < feet[2] - 0.2) return 1;
  if (middle[1] > 1.0 && middle[2] > feet[2]) return firstWay({ sim, hook }) === 'back' ? 3 : -1;
  return -1;
};

const hangCheck = ({ hook }: { hook: Hook }) => ({
  witness: ({ sim }: { sim: Sim }) => hangSandbag({ sim, hook }),
  read: ({ sim, motion }: { sim: Sim; motion: Motion }) => ladderOption({ sim, motion, hook }),
});

export default defineQuiz({
  room: 'foot-the-ladder',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option hangs the lantern, so that "the sandbag is ballast, the lantern what goes up" (which would pick
      // the lantern at the top among sandbag and red-hook options) picks none out. Two tops by two ladders, each ladder
      // standing, as the room's name ("foot the ladder": a load at the top, the ladder still standing) points to the
      // top and the ladder left standing: every option hangs it at a top, the ladder standing, and moving its feet
      // nearer the wall is the school-physics fix. The endings say nothing of the sandbag, which the notes and the hook
      // questions show is hung.
      options: [
        'Hang the lantern at the ladder\'s top, the ladder left where it stands',
        'Hang the lantern at the ladder\'s top, the ladder moved nearer the wall',
        'Hang the lantern at the panel\'s top, the ladder left where it stands',
        'Hang the lantern at the panel\'s top, the ladder moved nearer the wall',
      ],
      answer: 0,
      witness: 'The first view shows the lantern\'s outline at the ladder\'s top, well below the panel\'s, and the ladder\'s outline round it where it stands. The solve: the sandbag on the red hook straight over the ladder\'s feet, the ladder standing and the door still shut, then the lantern on the brass hook at the top (four actions); the lantern sits in its outline, the ladder stands in its own, not moved, and the door opens. The goal is "Hang the lantern in its outline at the top of the ladder, with the ladder still standing in its outline."',
      check: {
        witness: ({ sim }) => hangSandbag({ sim, hook: hookOverFeet({ sim }) }),
        read: ({ sim, motion }) => {
          if (visiblyMoved({ motion, body: 'ladder' })) return -1;
          // The sandbag on a red hook and the ladder standing: no option's goal, so the door must still be shut.
          if (goalHolds({ sim })) return -1;
          const lanternMotion = play({ sim, steps: [{ take: 'lantern' }, { put: 'lantern', at: eyeOf({ sim, hook: 'lantern hook' }) }] });
          // The goal holds with the lantern hung and the ladder not moved, so the room wants it left where it stands,
          // not moved nearer the wall.
          if (!goalHolds({ sim }) || sim.seated('lantern hook') !== 'lantern') return -1;
          if (visiblyMoved({ motion: lanternMotion, body: 'ladder' })) return -1;
          // The brass hook is at the ladder's top (2.14 m up), not the panel's (3 m): nearer the one than the other. The
          // ladder's feet and the panel's foot are at the floor, so each top is twice as high as its middle.
          const eyeHeight = eyeOf({ sim, hook: 'lantern hook' })[1];
          const ladderTop = 2 * sim.position('ladder')[1], panelTop = 2 * sim.position('panel')[1];
          if (eyeHeight < 0.75 * ladderTop) return -1;
          return Math.abs(eyeHeight - ladderTop) < Math.abs(eyeHeight - panelTop) ? 0 : 2;
        },
      },
    },
    {
      id: 'bench-where',
      kind: 'perception',
      text: 'As you first face the ladder, where is the bench the sandbag sits on?',
      options: [
        'Near you, on your right',
        'Near you, on your left',
        'Past the ladder, on your right',
        'Past the ladder, on your left',
      ],
      answer: 0,
      witness: 'The first view, in every version: the low bench with the sandbag and the lantern on it stands at the bottom right, between you and the ladder.',
      check: {
        witness: [],
        // The player stands at the spawn looking at its look point; right of that line, and how far along it.
        read: ({ sim }) => {
          const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
          const ahead = [look[0] - eyeX, look[2] - eyeZ];
          const bench = sim.desc.seats.find((seat) => seat.id === 'bench')!.at, ladder = sim.position('ladder');
          const along = ({ point }: { point: Vec3 }) => (point[0] - eyeX) * ahead[0] + (point[2] - eyeZ) * ahead[1];
          // Right of a line of sight (dx, dz) is (-dz, dx).
          const rightOf = (bench[0] - eyeX) * -ahead[1] + (bench[2] - eyeZ) * ahead[0];
          const nearer = along({ point: bench }) < along({ point: ladder });
          return rightOf > 0 ? (nearer ? 0 : 2) : (nearer ? 1 : 3);
        },
      },
    },
    {
      id: 'highest-hook',
      kind: 'intervention',
      text: 'If you hang the sandbag on the highest red hook, what does the ladder do?',
      options: LADDER,
      answer: [0, 2, 2],
      witness: 'Take the sandbag and hang it on the highest red hook (two actions). In v0 that hook hangs straight over the feet and the ladder stands; in v1 and v2 it hangs 0.42 or 0.84 m out toward the wall from them, and within a second the feet slide out along their grooves and the ladder comes down on the floor, then thrashes about under the sandbag, still hooked (in v1 it slews across the plate, in v2 it flips end over end).',
      check: hangCheck({ hook: 'high hook' }),
    },
    {
      id: 'middle-hook',
      kind: 'intervention',
      text: 'If you hang the sandbag on the middle red hook, what does the ladder do?',
      options: LADDER,
      answer: [3, 0, 2],
      witness: 'Take the sandbag and hang it on the middle red hook (two actions). In v0 it hangs 0.42 m behind the feet: the ladder rocks back on them, its top swings back off the panel past upright, and it comes to rest leaning back on the sandbag on the floor plate. In v1 it is over the feet and the ladder stands; in v2 it is 0.42 m out toward the wall, the feet slide out and the ladder comes down and runs on off the end of the plate.',
      check: hangCheck({ hook: 'middle hook' }),
    },
    {
      id: 'lowest-hook',
      kind: 'intervention',
      text: 'If you hang the sandbag on the lowest red hook, what does the ladder do?',
      options: LADDER,
      answer: [3, 3, 0],
      witness: 'Take the sandbag and hang it on the lowest red hook, at the end of the longest arm (two actions). In v0 and v1 it hangs 0.84 or 0.42 m behind the feet and the ladder swings back off the panel past upright, coming to rest leaning back on the sandbag; in v2 it is straight over the feet and the ladder stands.',
      check: hangCheck({ hook: 'low hook' }),
    },
    {
      id: 'which-hook-holds',
      kind: 'hidden',
      // "Which of", not "on which hook": a question that takes one hook to hold tells the three hook questions that one
      // of them, and only one, stays standing.
      text: 'Which of the red hooks can the sandbag hang on with the ladder still standing as it was?',
      options: ['Only the highest', 'Only the middle one', 'Only the lowest', 'All three of them', 'None of them'],
      answer: [0, 1, 2],
      witness: 'Hang the sandbag on the red hook straight over the ladder\'s feet (two actions): the high one in v0, the middle one in v1, the low one in v2, and the ladder stands. Each of the other two brings it down in that version (the three questions on the hooks, each two actions).',
      check: {
        witness: ({ sim }) => hangSandbag({ sim, hook: hookOverFeet({ sim }) }),
        read: ({ sim, motion }) => {
          if (visiblyMoved({ motion, body: 'ladder' })) return -1;
          return HOOKS.indexOf(hookOverFeet({ sim: atStart({ sim: new Sim(sim.desc) }) }));
        },
      },
    },
  ],
});
