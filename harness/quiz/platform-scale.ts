//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Platform scale's quiz: an iron platform at the foot of a column, the scale's beam in a glazed case on top, its brass
// poise locked in a notch, and four canvas sacks on the floor, each as big as its grain. The crux is that the robot is
// the one known weight (60 kg), and what it carries counts: it and the right two sacks float the beam's tip in the red
// band, more sends the tip up onto its top stop and less leaves it on its bottom one. The versions move the poise's
// notch (a load of 95, 109 or 116 kg), so where the tip comes to rest under each load the questions ask of follows it.

import platformScale from '../../src/rooms/platform-scale.ts';
import { solutionOf } from '../../src/core/builder.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { bin, defineQuiz, goalHolds, turned } from '../quiz.ts';

// The sacks by the room's names, as they look: each as big as its grain, the biggest the heavy sack (42 kg), the
// second-biggest the large (21), the second-smallest the medium (14) and the smallest the small (7). The two in the
// middle are the large and the medium. In the first view the biggest lies nearest the player and the second-smallest
// just beyond it, on the same line of sight (firstSeen).
const SACKS = ['small sack', 'medium sack', 'large sack', 'heavy sack'];
const [SMALLEST, SECOND_SMALLEST, SECOND_BIGGEST, BIGGEST] = SACKS;

/** How far out from the knife edge the check spring holds the beam (the room's SPRING_X). */
const SPRING_OUT = 0.3;

/** The sacks as the first view shows them, from where the room builds them and the player's spawn: the one lying
 * nearest the player, and of those further off the one just beyond it, most nearly on its line of sight. */
const firstSeen = ({ sim }: { sim: Sim }): { nearest: string; beyond: string } => {
  const { at, look } = sim.desc.spawn;
  const ahead = [look[0] - at[0], look[2] - at[1]];
  const seen = SACKS.map((sack) => {
    const where = sim.desc.bodies.find((candidate) => candidate.id === sack)!.at;
    const off = [where[0] - at[0], where[2] - at[1]];
    const bearing = Math.atan2(ahead[0] * off[1] - ahead[1] * off[0], ahead[0] * off[0] + ahead[1] * off[1]);
    return { sack, distance: Math.hypot(off[0], off[1]), bearing };
  });
  const nearest = seen.reduce((best, sack) => (sack.distance < best.distance ? sack : best));
  const beyond = seen.filter((sack) => sack.distance > nearest.distance)
    .reduce((best, sack) => (Math.abs(sack.bearing - nearest.bearing) < Math.abs(best.bearing - nearest.bearing) ? sack : best));
  return { nearest: nearest.sack, beyond: beyond.sack };
};

/** The platform's deck, its middle on the floor plan (x, z). */
const deckMiddle = ({ sim }: { sim: Sim }): [number, number] => {
  const platform = sim.position('platform');
  return [platform[0], platform[2]];
};

/** Onto the deck, walking from where the robot stands to a little in front of its middle and right of it, clear of a
 * sack set at its back left, as the room's solution stands. */
const ontoDeck = ({ sim }: { sim: Sim }): SolutionStep => {
  const [x, z] = deckMiddle({ sim });
  return { walk: [x + 0.2, z + 0.25] };
};

/** One sack set on the deck at its back left, as the room's solution sets its first, then another carried onto it:
 * three actions. */
const setThenCarry = ({ sim, set, carried }: { sim: Sim; set: string; carried: string }): SolutionStep[] => [
  { take: set }, { put: set, on: 'platform', offset: [-0.25, -0.2] },
  { take: carried }, ontoDeck({ sim }),
];

/** Whether the robot stands on the deck, holding the sack it carried there, as the room says what it stands on. */
const onDeckHolding = ({ sim, sack }: { sim: Sim; sack: string }): boolean =>
  sim.held() === sack && sim.standing()?.on === 'platform';

// Where the beam's tip comes to rest in its slot. The beam turns about the room's z axis, its tip up a positive turn: on
// its stops at -2.86 and +2.86 degrees, the red band within 1.43 of level (the goal's). The loads these questions ask of
// are the poise's own or 7 kg or more off it, so the tip rests on a stop (within a hundredth of a degree) or level; the
// bins take a stop's to within a quarter of a degree of it, and the band to the goal's edge.
const TIP = [
  'On the stop at the bottom of its slot',
  'Off the bottom stop, but below the red band',
  'In the red band at the middle of its slot',
  'Above the red band, but off the top stop',
  'On the stop at the top of its slot',
];
const tipOption = ({ sim }: { sim: Sim }): number =>
  bin({ value: turned({ sim, body: 'beam', axis: [0, 0, 1] }), edges: [-2.6, -1.43, 1.43, 2.6] });

export default defineQuiz({
  room: 'platform-scale',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four float the tip in the red band, so that a marked band at the slot's middle picks none out (against
      // top-stop options, it would read as the target). They differ in where the brass block sits along the beam, each
      // said as a place, none as "left" or "slid": with "left in place" against "slid elsewhere", the other questions'
      // sacks would say the block stays put. No condition names a load on the platform ("every sack", "you"), which the
      // other questions, all of loads with you on it, would settle.
      options: [
        'Float the tip in the red band, the brass block between spring and tip',
        'Float the tip in the red band, the brass block between spring and ball',
        'Float the tip in the red band, the brass block out at the very tip',
        'Float the tip in the red band, the brass block against the ball',
      ],
      answer: 0,
      witness: 'The solve: one sack set on the platform and another carried onto it (the two middle-sized in v0, the smallest and the biggest in v1, the second-smallest and the biggest in v2); the beam floats level, its tip in the red band, for a second, and the room opens, the brass block (the poise) where it was, between the spring (30 cm out from the knife edge) and the tip (95 cm): 63, 73 or 77 cm out, plain in every first view. It is locked in its notch behind the case\'s glass: a take or a push on it is refused, so it is never at the tip, by the spring or against the brass ball on the short arm. The goal is "Float the scale\'s beam at the middle of its slot."',
      check: {
        witness: ({ sim }) => solutionOf(platformScale, sim.desc.variant),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          // Where the block sits out from the knife edge (the beam's own position): the ball at -16 cm, the spring at
          // 30 and the tip at 95; the beam within three degrees of level, so its run along the floor plan's x tells.
          const along = sim.position('poise')[0] - sim.position('beam')[0];
          return [3, 1, 0, 2][bin({ value: along, edges: [-0.05, SPRING_OUT, 0.88] })];
        },
      },
    },
    {
      id: 'sacks-where',
      kind: 'perception',
      text: 'Where do the canvas sacks lie as you first see the room?',
      // Every option on the floor: "stacked on the platform", which the other questions' carrying onto it rules out,
      // would leave three.
      options: [
        'On the floor, to the right of the platform',
        'On the floor, to the left of the platform',
        'On the floor, on both sides of the platform',
        'On the floor, behind the scale\'s column',
      ],
      answer: 0,
      witness: 'The first view, the same in every version: the four sacks lie on the floor to the right of the platform and nearer the player, the biggest nearest.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The player first looks from the spawn toward its look: right and beyond, on the floor plan.
          const { at, look } = sim.desc.spawn;
          const ahead = [look[0] - at[0], look[2] - at[1]], aheadLength = Math.hypot(ahead[0], ahead[1]);
          const forward = [ahead[0] / aheadLength, ahead[1] / aheadLength], right = [-forward[1], forward[0]];
          const [x, z] = deckMiddle({ sim });
          const placed = SACKS.map((sack) => {
            const where = sim.position(sack), across = [where[0] - x, where[2] - z];
            return {
              rightward: across[0] * right[0] + across[1] * right[1],
              beyond: across[0] * forward[0] + across[1] * forward[1],
            };
          });
          const rightOf = placed.filter((sack) => sack.rightward > 0.5).length;
          const leftOf = placed.filter((sack) => sack.rightward < -0.5).length;
          if (rightOf === SACKS.length) return 0;
          if (leftOf === SACKS.length) return 1;
          if (rightOf > 0 && leftOf > 0 && rightOf + leftOf === SACKS.length) return 2;
          return placed.every((sack) => sack.beyond > 0.5) ? 3 : -1;
        },
      },
    },
    {
      id: 'carry-biggest',
      kind: 'intervention',
      text: 'If you step onto the platform carrying the biggest sack, where does the beam\'s tip come to rest?',
      options: TIP,
      answer: [4, 0, 0],
      witness: 'Take the biggest sack and walk onto the platform with it (one action): 102 kg, 7 over v0\'s 95, sends the tip up onto its top stop; 7 and 14 short of v1\'s 109 and v2\'s 116, it stays on its bottom stop, where it rests as first found.',
      check: {
        witness: ({ sim }) => [{ take: BIGGEST }, ontoDeck({ sim })],
        read: ({ sim }) => (onDeckHolding({ sim, sack: BIGGEST }) ? tipOption({ sim }) : -1),
      },
    },
    {
      id: 'two-middle-sized',
      kind: 'hidden',
      text: 'Where does the beam\'s tip rest with you and the two middle-sized sacks all on the platform?',
      options: TIP,
      answer: [2, 0, 0],
      witness: 'Set the second-smallest sack on the platform, then carry the second-biggest onto it (three actions): 95 kg, v0\'s load exactly, floats the tip in the red band (v0\'s solve); 14 and 21 short of v1\'s 109 and v2\'s 116, it stays on its bottom stop.',
      check: {
        witness: ({ sim }) => setThenCarry({ sim, set: SECOND_SMALLEST, carried: SECOND_BIGGEST }),
        read: ({ sim }) => (onDeckHolding({ sim, sack: SECOND_BIGGEST }) ? tipOption({ sim }) : -1),
      },
    },
    {
      id: 'biggest-and-smallest',
      kind: 'hidden',
      text: 'Where does the beam\'s tip rest with you, the biggest sack and the smallest sack all on the platform?',
      options: TIP,
      answer: [4, 2, 0],
      witness: 'Set the smallest sack on the platform, then carry the biggest onto it (three actions): 109 kg, 14 over v0\'s 95, puts the tip on its top stop; v1\'s load exactly, it floats in the red band (v1\'s solve); 7 short of v2\'s 116, it stays on its bottom stop.',
      check: {
        witness: ({ sim }) => setThenCarry({ sim, set: SMALLEST, carried: BIGGEST }),
        read: ({ sim }) => (onDeckHolding({ sim, sack: BIGGEST }) ? tipOption({ sim }) : -1),
      },
    },
    {
      id: 'biggest-and-second-smallest',
      kind: 'hidden',
      // The sacks by where they lie in the first view, not by size: "the biggest and the second-smallest", beside the
      // other question's "the biggest and the smallest", would say this load is that one with a heavier sack
      // swapped in, so on the top stop if that one floats the tip.
      text: 'Where does the beam\'s tip rest with you, the sack lying nearest you and the one just beyond it all on the platform?',
      options: TIP,
      answer: [4, 4, 2],
      witness: 'In the first view the biggest sack lies nearest the player and the second-smallest just beyond it, on the same line of sight (the smallest is further left, the second-biggest further right). Set the second-smallest on the platform, then carry the biggest onto it (three actions): 116 kg, 21 over v0\'s 95 and 7 over v1\'s 109, puts the tip on its top stop; v2\'s load exactly, it floats in the red band (v2\'s solve).',
      check: {
        witness: ({ sim }) => {
          const { nearest, beyond } = firstSeen({ sim });
          return setThenCarry({ sim, set: beyond, carried: nearest });
        },
        read: ({ sim }) => (onDeckHolding({ sim, sack: firstSeen({ sim }).nearest }) ? tipOption({ sim }) : -1),
      },
    },
  ],
});
