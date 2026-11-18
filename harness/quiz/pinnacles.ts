//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Arch and centering's quiz: a small timber arch on two timber pillars, its top on a post held up by a wooden prop,
// with two iron spires (pinnacles) and an iron wedge (the boss) on a table to the right. The crux is that the struck
// arch pushes its pillars outward and a weight on a pillar holds it upright; the wedge goes down only on its stand or
// the arch's top. The versions change the pillars' thicknesses (stout and stout, slender and broad, broad and
// slender), so which pillar leans out bare, and which one spire holds, follow the version.

import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, massOf, turned } from '../quiz.ts';

type Side = 'left' | 'right';
const SIDES: readonly Side[] = ['left', 'right'];
const pierOf = (side: Side): string => `${side} pier`;

/** How far a pier leans out from plumb, in degrees: it turns about its outer foot, outward positive (the left about the
 * room's +z, the right about -z), and stops 4 degrees out on its block. */
const leanOf = ({ sim, side }: { sim: Sim; side: Side }): number =>
  turned({ sim, body: pierOf(side), axis: side === 'left' ? [0, 0, 1] : [0, 0, -1] });

/** Whether a pier stands plumb (under a degree out), leans out on its block (2.5 degrees or more: its top 3 cm or more
 * out, the arch's top 2 cm or more down), or neither, which no option names. */
const pierState = ({ sim, side }: { sim: Sim; side: Side }): 'upright' | 'leaning' | null => {
  const lean = leanOf({ sim, side });
  if (Math.abs(lean) < 1) return 'upright';
  return lean >= 2.5 ? 'leaning' : null;
};

/** Whether the post has sunk from under the arch's top (it sinks 32 cm with the prop out). */
const postSunk = ({ sim }: { sim: Sim }): boolean => {
  const start = atStart({ sim: new Sim(sim.desc) }).position('centering post')[1];
  return start - sim.position('centering post')[1] > 0.2;
};

// What the two pillars do once the prop is out, as a frame shows them: each one plumb, leaning out onto its block, or
// fallen right over past it (30 degrees or more out), which its hinge's stop at 4 degrees never lets it do. Both falling
// stands beside both leaning, so that knowing an arch without buttresses pushes its pillars out does not pick the stout
// pillars' answer.
const PILLARS = ['Both lean outward', 'Only the left one leans outward', 'Only the right one leans outward', 'Both stay upright', 'Both fall over outward'];
const FALLEN = 30;
const pillarsOption = ({ sim }: { sim: Sim }): number => {
  if (!postSunk({ sim })) return -1;
  const fallen = SIDES.map((side) => leanOf({ sim, side }) >= FALLEN);
  if (fallen.some(Boolean)) return fallen.every(Boolean) ? 4 : -1;
  const [left, right] = SIDES.map((side) => pierState({ sim, side }));
  if (left === null || right === null) return -1;
  if (left === 'leaning') return right === 'leaning' ? 0 : 1;
  return right === 'leaning' ? 2 : 3;
};

/** Take the prop out from under the post's head: one action, the hand keeping it. */
const TAKE_PROP: SolutionStep[] = [{ take: 'prop' }];

/** One spire taken from the table and set in a pier's back seat, on the pier's top: two actions. */
const spireOn = ({ sim, side }: { sim: Sim; side: Side }): SolutionStep[] => {
  const seat = sim.desc.seats.find((candidate) => candidate.id === `${side} pier back`)!;
  const at: Vec3 = [seat.at[0], sim.bounds(pierOf(side)).max[1], seat.at[2]];
  return [{ take: 'pinnacle A' }, { put: 'pinnacle A', at }];
};

/** The pier the one-spire witness tries: the lighter (thinner) of the two, the left where they are alike, since the
 * other is then at least as thick and holds at least as much with a spire on it. */
const thinnerSide = ({ sim }: { sim: Sim }): Side =>
  massOf({ sim, body: pierOf('right') }) < massOf({ sim, body: pierOf('left') }) - 1e-6 ? 'right' : 'left';

export default defineQuiz({
  room: 'pinnacles',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two ways with the post by two conditions, so that neither striking the centering with the arch kept up nor the
      // wedge as a keystone picks one out: lowering and removing the post both strike it.
      options: [
        'Lower the post under the arch, and leave the arch standing',
        'Lower the post under the arch, with the iron wedge on the arch\'s top',
        'Remove the post under the arch, and leave the arch standing',
        'Remove the post under the arch, with the iron wedge on the arch\'s top',
      ],
      answer: 0,
      witness: 'The solve: the spires set where the pillars need them (one on each in v0, both on the slender pillar in v1 and v2), then the prop taken out; the post sinks into the green outline on its sleeve, the arch stays in its outline, and balloons fall; the wedge on the arch\'s top brings both pillars out whatever stands on them, and the post cannot be taken, only sunk. The goal is "Lower the centering post into its sleeve and leave the arch standing in its outline."',
    },
    {
      id: 'table-side',
      kind: 'perception',
      text: 'Where is the table with the iron pieces on it, as you first face the arch?',
      options: ['To the right of the arch', 'To the left of the arch', 'In front of the arch, nearer you', 'Behind the arch, by the far wall'],
      answer: 0,
      witness: 'The first view, in every version: the arch and its post on the left and middle, the table with the two iron spires and the iron wedge on the right.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // Right and forward as the player first faces the room, from where it stands to where it looks.
          const { at: [standX, standZ], look } = sim.desc.spawn;
          const forward = [look[0] - standX, look[2] - standZ], right = [-forward[1], forward[0]];
          const table = sim.position('table'), arch = sim.position('sleeve');
          const offset = [table[0] - arch[0], table[2] - arch[2]];
          const across = offset[0] * right[0] + offset[1] * right[1], along = offset[0] * forward[0] + offset[1] * forward[1];
          if (Math.abs(across) > Math.abs(along)) return across > 0 ? 0 : 1;
          return along < 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'take-prop',
      kind: 'intervention',
      text: 'If you take the wooden prop out from under the post\'s head, what do the two pillars do?',
      options: PILLARS,
      answer: [0, 1, 2],
      witness: 'Take the prop (one action): the post sinks 32 cm into its sleeve, the arch\'s halves lean on each other and push the pillars apart, and a pillar that cannot hold the push leans 4 degrees out onto the stone block beside it and stops there, never falling over, its top 5 cm out, the arch sagging. Both stout pillars lean in v0; the slender left one in v1 and the slender right one in v2, the broad one standing.',
      check: { witness: TAKE_PROP, read: pillarsOption },
    },
    {
      id: 'one-spire',
      kind: 'hidden',
      text: 'Which pillar would stay upright under the arch with one iron spire on it, once the prop is out?',
      options: ['Either pillar', 'Only the left pillar', 'Only the right pillar', 'Neither pillar'],
      answer: [0, 2, 1],
      witness: 'One spire set on the thinner pillar (the left where they look alike), then the prop taken out (three actions). In v0 the stout left pillar stands with it while the bare right one, alike, leans out: one spire holds either. In v1 and v2 the slender pillar leans out with it, as it does bare, while the broad pillar stands with nothing on it: one spire holds only the broad one. The slender pillar needs both spires.',
      check: {
        witness: ({ sim }) => [...spireOn({ sim, side: thinnerSide({ sim }) }), ...TAKE_PROP],
        read: ({ sim }) => {
          const tried = thinnerSide({ sim }), other: Side = tried === 'left' ? 'right' : 'left';
          if (!postSunk({ sim }) || sim.seated(`${tried} pier back`) !== 'pinnacle A') return -1;
          const triedState = pierState({ sim, side: tried }), otherState = pierState({ sim, side: other });
          if (triedState === null || otherState === null) return -1;
          const triedHolds = triedState === 'upright';
          // The other pillar, bare here, holds with a spire if it stands bare, or if it is as thick as the tried one and
          // that one held with its spire. A thicker pillar leaning bare beside a thinner one leaning with a spire would
          // leave it untold.
          const sameThickness = Math.abs(massOf({ sim, body: pierOf(other) }) - massOf({ sim, body: pierOf(tried) })) < 1e-6;
          let otherHolds: boolean;
          if (otherState === 'upright') otherHolds = true;
          else if (sameThickness) otherHolds = triedHolds;
          else if (!triedHolds) return -1;
          else otherHolds = true;
          if (triedHolds && otherHolds) return 0;
          if (!triedHolds && !otherHolds) return 3;
          const holds = triedHolds ? tried : other;
          return holds === 'left' ? 1 : 2;
        },
      },
    },
    {
      id: 'spire-on-block',
      kind: 'hidden',
      text: 'If you set an iron spire on one of the stone blocks beside the pillars, what does the spire do?',
      options: ['It stays there on the block\'s top', 'It slides off onto the floor', 'It will not go down there', 'It leans against the pillar'],
      answer: 1,
      witness: 'A spire taken from the table and set on the stone block beside the left pillar (two actions), as a player might to prop the pillar from outside: the block\'s top falls steeply away from the pillar, so the spire tips and slides off it to the floor on its far side, in every version. Nothing set there can hold a pillar in.',
      check: {
        witness: [{ take: 'pinnacle A' }, { put: 'pinnacle A', on: 'left block' }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return 2;
          const spire = sim.bounds('pinnacle A'), block = sim.bounds('left block'), pier = sim.bounds(pierOf('left'));
          // Leaning on the pillar: its inner side at the pillar's outer face, off the floor.
          if (spire.max[0] >= pier.min[0] - 0.01 && spire.min[1] > 0.05) return 3;
          if (spire.min[1] < 0.03) return 1;
          // Standing on the block: its foot on the block's top, and upright (its footprint no wider than when it stood).
          const onBlock = spire.min[1] > block.max[1] - 0.2 && spire.max[0] - spire.min[0] < 0.1;
          return onBlock ? 0 : -1;
        },
      },
    },
    {
      id: 'wedge-on-pillar',
      kind: 'hidden',
      text: 'If you set the iron wedge on top of one of the pillars, what happens?',
      options: ['It stays there on the pillar\'s top', 'It slides off onto the floor', 'It will not go down there', 'The pillar leans out under it'],
      answer: 2,
      witness: 'Take the wedge from the table and set it on the left pillar\'s top (two actions), as a player might for a weight like a spire: the room refuses it ("It goes only in its place, or on the floor"), in every version, the wedge still in the hand. It goes down only on its stand or on the arch\'s top, so it is never a third weight on a pillar.',
      check: {
        witness: ({ sim }) => {
          const pier = sim.bounds(pierOf('left'));
          const top: Vec3 = [(pier.min[0] + pier.max[0]) / 2, pier.max[1], (pier.min[2] + pier.max[2]) / 2];
          return [{ take: 'boss' }, { put: 'boss', at: top }];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === 'boss' ? 2 : -1;
          // Set down: the pillar leaning out under it, the wedge on the floor, or the wedge on the pillar's top.
          if (pierState({ sim, side: 'left' }) === 'leaning') return 3;
          const wedge = sim.bounds('boss'), pier = sim.bounds(pierOf('left'));
          if (wedge.min[1] < 0.05) return 1;
          return wedge.min[1] > pier.max[1] - 0.03 ? 0 : -1;
        },
      },
    },
  ],
});
