//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Spring line's quiz: three hook plates hang one below another on a steel rod, each from the one above by a coil spring
// (the top one from the rod's head), each with a tray, and four cylinders of one metal on a table. The crux is that each
// spring carries everything below it, so a load on the top tray brings the plates below down as far, and the trays are
// worked out from the bottom up. The versions move the outlines (and the block under the bottom tray with them), so how
// near its outline the tallest cylinder leaves each plate, set on its tray, follows the version, as does the solve's
// loading.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

type Plate = 'top plate' | 'middle plate' | 'bottom plate';
// Where on each plate its tray's middle is, as the room's solution sets pieces there: the top tray points right, the
// middle left, the bottom toward the player.
const TRAY_AT = 0.33;
const ON_TRAY: Record<Plate, [number, number]> = { 'top plate': [TRAY_AT, 0], 'middle plate': [-TRAY_AT, 0], 'bottom plate': [0, TRAY_AT] };

/** A cylinder taken from where it stands and set on a plate's tray: two actions. */
const setOn = ({ cylinder, plate }: { cylinder: string; plate: Plate }): SolutionStep[] => [
  { take: cylinder }, { put: cylinder, on: plate, offset: ON_TRAY[plate] },
];

// Where a plate comes to rest against its outline: inside it as the goal judges it (2.5 cm up or down); just above or
// below it, its tray a few centimetres clear of the outline; or well above or below it, a long way off. Above and below
// alone are too few: "one cylinder is less than the solve's load" or "the bottom tray pulls hardest" would pick the
// right one, where neither tells a near miss from a far one. Each move asked about leaves the plate in its outline,
// 5.5 to 10 cm off it, or 21 cm or more off it; a rest 11 to 17 cm off is neither, and fails the check.
const OUTLINE = ['Well above its outline', 'Just above its outline', 'In its outline', 'Just below its outline', 'Well below its outline'];
const NEAR = 0.11, FAR = 0.17;
const outlineOption = ({ sim, plate }: { sim: Sim; plate: Plate }): number => {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === plate);
  if (!outline) return -1;
  if (sim.insideOutline(outline.id)) return 2;
  const offAbove = sim.position(plate)[1] - outline.at[1];
  const near = Math.abs(offAbove) <= NEAR, far = Math.abs(offAbove) >= FAR;
  if (!near && !far) return -1;
  if (offAbove > 0) return near ? 1 : 0;
  return near ? 3 : 4;
};

/** The way a plate's tray sticks out from the rod as the player first faces the room, as the perception question's
 * options: toward the player, away, to the left or to the right. */
const trayPoints = ({ sim, plate }: { sim: Sim; plate: Plate }): number => {
  const { min, max } = sim.bounds(plate), hub = sim.position(plate);
  const out = [(min[0] + max[0]) / 2 - hub[0], (min[2] + max[2]) / 2 - hub[2]];
  const { at, look } = sim.desc.spawn;
  const facing = [look[0] - at[0], look[2] - at[1]];
  const ahead = out[0] * facing[0] + out[1] * facing[1];
  // Facing (x, z) with y up, the player's right is (-z, x).
  const across = out[0] * -facing[1] + out[1] * facing[0];
  if (Math.abs(ahead) > Math.abs(across)) return ahead < 0 ? 0 : 1;
  return across < 0 ? 2 : 3;
};

export default defineQuiz({
  room: 'spring-line',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option is the goal itself, all three plates at once, so that the usual goal picks none out; they differ
      // only in how the solve's trays are loaded against one another, which the outlines decide. Put as "at once"
      // against "in turn", or one cylinder left over against none, a spring chain's coupling or a puzzle's spare piece
      // would pick the right one. The solve is the one loading that brings all three in: 1, 2 and 1 kg top to bottom
      // in v0 (the two short cylinders alike), 2, 1 and 1 in v1, 3, 2 and 1 in v2.
      options: [
        'Bring every plate to its outline at once, just two trays loaded alike',
        'Bring every plate to its outline at once, every tray loaded alike',
        'Bring every plate to its outline at once, no two trays loaded alike',
      ],
      answer: [0, 0, 2],
      witness: 'The solve, from the bottom up: one cylinder on each tray, a short one on the top and bottom trays and the two-disc one on the middle in v0, the two-disc one on the top and the two short ones on the middle and bottom in v1, the tallest on the top, the two-disc on the middle and a short one on the bottom in v2, and the room is solved with the three plates in their outlines together. Every other loading leaves some plate 5 cm or more off its outline. The goal is "Bring all three hook plates down to their outlines at once."',
    },
    {
      id: 'bottom-tray-points',
      kind: 'perception',
      text: 'As you first face the rod, which way does the bottom tray stick out from it?',
      options: ['Toward you', 'Away from you', 'To your left', 'To your right'],
      answer: 0,
      witness: 'The first view, in every version: the top tray sticks out to the right, the middle one to the left, and the bottom one toward the player, over the block.',
      check: { witness: [], read: ({ sim }) => trayPoints({ sim, plate: 'bottom plate' }) },
    },
    {
      id: 'tallest-on-bottom',
      // The trap. "The bottom tray pulls hardest, so the tallest goes past" points to a near miss and a far one alike;
      // the block under the tray stops it just past.
      kind: 'intervention',
      text: 'If you set the tallest cylinder on the bottom tray, where does the bottom plate come to rest?',
      options: OUTLINE,
      answer: [3, 3, 1],
      witness: 'The trap, two actions: the tallest (3 kg) on the bottom tray stretches all three springs, bringing the bottom plate down 63 cm: past its outline onto the block, just under it (5.5 cm) in v0 (outline 56 cm down) and v1 (49), and 7 cm short of it, just above, in v2 (70).',
      check: { witness: setOn({ cylinder: 'cylinder 3', plate: 'bottom plate' }), read: ({ sim }) => outlineOption({ sim, plate: 'bottom plate' }) },
    },
    {
      id: 'tallest-on-middle',
      // In v0 no one cylinder brings any plate into its outline, so "one cylinder falls short" is right here in v0 and
      // v2, but does not say how far short, which the outlines decide: just short in v0, far short in v2.
      kind: 'intervention',
      text: 'If you set the tallest cylinder on the middle tray, where does the middle plate come to rest?',
      options: OUTLINE,
      answer: [1, 2, 0],
      witness: 'Two actions: the tallest (3 kg) on the middle tray stretches the top and middle springs 21 cm each, bringing the middle plate down 42 cm: 7 cm short of its outline, just above it, in v0 (49 cm down), into it in v1 (42), 21 cm short, well above it, in v2 (63).',
      check: { witness: setOn({ cylinder: 'cylinder 3', plate: 'middle plate' }), read: ({ sim }) => outlineOption({ sim, plate: 'middle plate' }) },
    },
    {
      id: 'tallest-on-top',
      kind: 'intervention',
      text: 'If you set the tallest cylinder on the top tray, where does the top plate come to rest?',
      options: OUTLINE,
      answer: [1, 1, 0],
      witness: 'Two actions: the tallest (3 kg) on the top tray stretches the top spring 21 cm, and the plates below come down with it as far: the top plate stops 7 cm short of its outline, just above it, in v0 and v1 (28 cm down), and 21 cm short, well above it, in v2 (42).',
      check: { witness: setOn({ cylinder: 'cylinder 3', plate: 'top plate' }), read: ({ sim }) => outlineOption({ sim, plate: 'top plate' }) },
    },
    {
      id: 'bottom-plate-top-load',
      kind: 'hidden',
      // What the springs under the top plate carry: nothing more for a load on the top tray, so the plates below ride
      // down with it. Asked as a load on the bottom tray against the top plate, with "just as far", the premise (that
      // the bottom tray's load brings the top plate down) and a series spring would give the answer. Here each way the
      // plates could hang gives another option: a chain hung from the head as far, a stack standing on springs less
      // far, plates each on a spring of their own not at all.
      text: 'If you set a short cylinder on the top tray, how does the bottom plate move?',
      options: ['Down, further than the top plate', 'Down, as far as the top plate', 'Down, less far than the top plate', 'Not at all, though the top plate moves'],
      answer: 1,
      witness: 'Two actions: a short (1 kg) cylinder on the top tray stretches the top spring 7 cm, and the middle and bottom plates, hung below it by springs whose loads have not changed, come down with it, 7 cm each, in every version.',
      check: {
        witness: setOn({ cylinder: 'cylinder 1a', plate: 'top plate' }),
        read: ({ sim }) => {
          const start = atStart({ sim: new Sim(sim.desc) });
          const fallOf = (plate: Plate) => start.position(plate)[1] - sim.position(plate)[1];
          const topFall = fallOf('top plate'), bottomFall = fallOf('bottom plate');
          if (topFall < SEEN.metres) return -1;
          if (Math.abs(bottomFall) < SEEN.metres) return 3;
          if (bottomFall < 0) return -1;
          // Alike to within a third of the larger fall, else the further one.
          if (Math.abs(bottomFall - topFall) < Math.max(topFall, bottomFall) / 3) return 1;
          return bottomFall > topFall ? 0 : 2;
        },
      },
    },
  ],
});
