//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Clutch and plates' quiz: a crank turns a yellow cage, a blue shaft inside it winds a portcullis up, and the two are
// joined only through a pack of toothed plates stacked between them under a heavy iron ring that starts in the empty
// cage. The crux is that only a toothed yellow face on a toothed blue one bites, so the pack alternates with the yellow
// end plates' plain iron faces outwards. The versions change which yellow plate is toothed on both faces and which face
// of each other one is plain, so what the nearest and farthest yellow plates are follows the version.

import type { Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { bin, defineQuiz, visiblyMoved } from '../quiz.ts';

/** A point on the clutch where a plate or the ring set down drops into the cage (the room's ON_CLUTCH), and one on the
 * floor beside the bench where the ring is set aside (as the room's solution sets it). */
const IN_CAGE: Vec3 = [-0.5, 0.82, -1.7];
const ASIDE: Vec3 = [0.3, 0, -1.4];
/** The top of the collar the pack stands on, and how thick a plate is at its teeth's roots and how tall its teeth. */
const COLLAR_TOP = 0.82, PLATE_CORE = 0.03, TOOTH = 0.01;
const IRON = '#59636b';

/** The yellow plates, nearest the player first, as the room lays them out on the left table (where it builds them, so
 * the same after one has been moved). */
const byDistance = ({ sim }: { sim: Sim }): string[] => {
  const [spawnX, spawnZ] = sim.desc.spawn.at;
  const yellow = sim.desc.bodies.filter((body) => body.id.startsWith('yellow plate'));
  const distance = ({ at }: { at: Vec3 }) => Math.hypot(at[0] - spawnX, at[2] - spawnZ);
  return yellow.sort((first, second) => distance(first) - distance(second)).map((body) => body.id);
};
const nearestYellow = ({ sim }: { sim: Sim }): string => byDistance({ sim })[0];
const farthestYellow = ({ sim }: { sim: Sim }): string => byDistance({ sim }).at(-1)!;

/** The ring lifted out and set aside, then the plate set in the cage: four actions. */
const plateInCage = ({ plate }: { plate: string }): SolutionStep[] => [
  { take: 'pressure weight' }, { put: 'pressure weight', at: ASIDE },
  { take: plate }, { put: plate, at: IN_CAGE },
];

const FACE = ['Its top face only', 'Its underside only', 'Neither: both faces are toothed', 'Both: it has no teeth at all'];
/**
 * Which of FACE's options a yellow plate set in the emptied cage is: its plain face, by where its solid iron half lies
 * (above its middle or below), as the room builds it; and where the plate came to rest on the collar bearing that out, a
 * plain underside lying flat on it where teeth stand a tooth's height higher. -1 where the plate is not in the cage,
 * or its rest disagrees.
 */
function faceOption({ sim, plate }: { sim: Sim; plate: string }): number {
  if (sim.held() !== null) return -1;
  const restHeight = sim.position(plate)[1] - (COLLAR_TOP + PLATE_CORE / 2);
  if (restHeight < -0.005 || restHeight > TOOTH + 0.005) return -1;
  const lyingFlat = restHeight < TOOTH / 2;
  const body = sim.desc.bodies.find((candidate) => candidate.id === plate)!;
  const ironHeights = body.parts.flatMap((partDef) => (partDef.color === IRON && !partDef.visualOnly && partDef.shape.kind === 'hull'
    ? partDef.shape.points.map((point) => point[1] + partDef.at[1])
    : []));
  if (!ironHeights.length) return lyingFlat ? -1 : 2;
  const middle = ironHeights.reduce((sum, height) => sum + height, 0) / ironHeights.length;
  if (middle > 0) return lyingFlat ? -1 : 0;
  return lyingFlat ? 1 : -1;
}

export default defineQuiz({
  room: 'clutch-pack',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises the portcullis by so much of its own height, none all the way and none in general words, so
      // that a portcullis's usual goal (right up) picks none out; the outline in the first view shows how far.
      options: [
        'Raise the portcullis by about a third of its height',
        'Raise the portcullis by about a sixth of its height',
        'Raise the portcullis by about two thirds of its height',
        'Raise the portcullis by about its whole height',
      ],
      answer: 0,
      witness: 'The first view shows the outline 0.55 m above the portcullis, which is 1.3 m tall; the solve (the ring set aside, four plates stacked alternately in the cage, the ring set back on them, and the crank clicked) winds it up into the outline, as high as its slide goes, and balloons fall. The goal is "Raise the portcullis to its outline." That is two fifths of its height, nearest a third of the options (a sixth or two thirds a quarter of its height off).',
    },
    {
      id: 'blue-plates-count',
      kind: 'perception',
      text: 'How many blue plates lie on the table to the left of the yellow cage?',
      options: ['Two', 'Three', 'Four', 'Six'],
      answer: 1,
      witness: 'The first view: a row of three blue plates on the left table, beside the row of yellow ones.',
      check: {
        witness: [],
        read: ({ sim }) => [2, 3, 4, 6].indexOf(sim.desc.bodies.filter((body) => body.id.startsWith('blue plate')).length),
      },
    },
    {
      id: 'crank-turns',
      kind: 'wiring',
      text: 'What turns, and how far, when you click the crank handle once?',
      // Two options for each part the crank might turn, so that knowing a clutch's outer cage is the driven one, idle
      // while the cage is empty, leaves two: they differ in how far, which the handle shows, at the side or far side.
      options: [
        'The yellow cage turns half a turn; the blue shaft stays still',
        'The yellow cage turns a quarter turn; the blue shaft stays still',
        'The blue shaft turns half a turn; the yellow cage stays still',
        'The blue shaft turns a quarter turn; the yellow cage stays still',
      ],
      answer: 0,
      witness: 'One click of the crank (one action): the yellow cage turns half a turn, its handle swinging round from the near side to the far side, not to the left or right; with no plates in the cage the blue shaft stays still, its drum winding no cable, and the portcullis stays down. (The iron ring is a plain round ring, so whether it turns no frame shows; no option asks it.)',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ motion }) => {
          const cageTurned = visiblyMoved({ motion, body: 'cage' });
          // The shaft is round, so a player sees it turn by its drum winding the cable in: the portcullis rising.
          const shaftTurned = visiblyMoved({ motion, body: 'hub' }) || visiblyMoved({ motion, body: 'portcullis' });
          if (cageTurned === shaftTurned) return -1;
          // How far the part that turned went: a quarter turn (its handle to one side) or half (to the far side).
          const howFar = bin({ value: motion.get(cageTurned ? 'cage' : 'hub')!.degrees, edges: [45, 135] });
          if (howFar === 0) return -1;
          return (cageTurned ? 0 : 2) + (howFar === 2 ? 0 : 1);
        },
      },
    },
    {
      id: 'plate-into-cage',
      kind: 'intervention',
      text: 'If you take a plate from the left table and set it in the yellow cage, what happens?',
      options: [
        'It drops onto the iron ring and rests on it',
        'It drops down to the foot of the cage',
        'It will not go in: the iron ring blocks it',
        'It will not go in: the crank must turn first',
      ],
      answer: 2,
      witness: 'Take the nearest yellow plate and set it in the cage, then click the crank and set it in again (four actions): both puts are refused ("Something is in its way there"), the iron ring standing on the collar and filling the cage to its top ring, and the plate stays in the hand, its pale copy red. Every plate is refused alike until the ring is lifted out.',
      check: {
        witness: ({ sim }) => {
          const plate = nearestYellow({ sim });
          return [{ take: plate }, { put: plate, at: IN_CAGE }, { click: 'crank', times: 1 }, { put: plate, at: IN_CAGE }];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          const plate = nearestYellow({ sim });
          if (refused.includes(0) || refused.includes(2)) return -1;
          if (!refused.includes(1)) {
            // It went in at the first put: where it came to rest, on the ring's top or below it.
            const height = sim.position(plate)[1];
            if (height > sim.bounds('pressure weight').max[1] - 0.02) return 0;
            return height < COLLAR_TOP + 0.05 ? 1 : -1;
          }
          if (!refused.includes(3)) return 3;
          // Refused both times: the ring is what stands in the way if it still fills the cage, standing on the collar
          // round the cage's axis, where a plate set down would drop.
          const ringBounds = sim.bounds('pressure weight'), cageAt = sim.position('cage');
          const ringMiddle = [0, 2].map((axis) => (ringBounds.min[axis] + ringBounds.max[axis]) / 2);
          const ringInCage = Math.hypot(ringMiddle[0] - cageAt[0], ringMiddle[1] - cageAt[2]) < 0.05
            && Math.abs(ringBounds.min[1] - COLLAR_TOP) < 0.03;
          return sim.held() === plate && ringInCage ? 2 : -1;
        },
      },
    },
    {
      id: 'nearest-yellow-face',
      kind: 'hidden',
      text: 'Which face of the yellow plate nearest you on the left table is plain iron, with no teeth?',
      options: FACE,
      answer: [1, 0, 2],
      witness: 'Lift the ring out and set it aside, then set the nearest yellow plate in the cage (four actions): in v0 its underside is plain, an iron band between the cage\'s bars at the foot, the plate lying flat on the collar; in v1 its top is bare iron; in v2 it is toothed on both faces. On the table it shows the same: the band round its foot, the iron top, or yellow throughout.',
      check: { witness: ({ sim }) => plateInCage({ plate: nearestYellow({ sim }) }), read: ({ sim }) => faceOption({ sim, plate: nearestYellow({ sim }) }) },
    },
    {
      id: 'farthest-yellow-face',
      kind: 'hidden',
      text: 'Which face of the yellow plate farthest from you on the left table is plain iron, with no teeth?',
      options: FACE,
      answer: [2, 0, 1],
      witness: 'Lift the ring out and set it aside, then set the farthest yellow plate in the cage (four actions): in v0 it is toothed on both faces; in v1 its top is bare iron; in v2 its underside is plain, an iron band between the cage\'s bars at the foot, the plate lying flat on the collar.',
      check: { witness: ({ sim }) => plateInCage({ plate: farthestYellow({ sim }) }), read: ({ sim }) => faceOption({ sim, plate: farthestYellow({ sim }) }) },
    },
  ],
});
