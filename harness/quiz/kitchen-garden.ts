//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Kitchen garden's quiz: a walled garden of twelve bays between ceiling-high hedges, walked by a solid robot, and a plan
// of it fixed to a table by the start, one bed marked red, no mark for the robot, lying turned from the garden. The crux
// is self-localization: the start bay has a twin (the other with a well), told apart only by what shows through its
// gaps, and the plan is turned in the head before the way is planned. The versions turn the garden about the start, turn
// the plan and move the patch, so what lies past each of the start's two gaps, and where the start is drawn on the plan,
// follow the version; that the plan stays put and that a bed is stepped onto are the same in all three.

import room from '../../src/rooms/kitchen-garden.ts';
import { solutionOf } from '../../src/core/builder.ts';
import { add, quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, goalHolds, tryPlay, visiblyMoved } from '../quiz.ts';

type Point = [number, number];

/** The bays (x from, to; z from, to) in the garden's own frame, north (-z) up, as the room's header lays them out. */
const BAYS: Record<string, [number, number, number, number]> = {
  A: [-10, -5, -8, -3.5], N1: [-5, 1, -8, -3.5], N2: [1, 5.5, -8, -3.5], NE: [5.5, 10, -8, -3.5],
  W: [-10, -6.5, -3.5, 3.5], C1: [-6.5, -0.5, -3.5, 3.5], C2: [-0.5, 4, -3.5, 3.5], E: [4, 10, -3.5, 3.5],
  SW: [-10, -4.5, 3.5, 8], S1: [-4.5, 1, 3.5, 8], S2: [1, 5, 3.5, 8], B: [5, 10, 3.5, 8],
};

/** The bay a point of the garden's frame lies in, or null for a point in a hedge's line. */
const bayOf = ({ point }: { point: Point }): string | null =>
  Object.entries(BAYS).find(([, [fromX, toX, fromZ, toZ]]) => point[0] > fromX && point[0] < toX && point[1] > fromZ && point[1] < toZ)?.[0] ?? null;

/** A point of the room's floor in the garden's own frame: the garden is laid in its walls as the hedges' body lies, as
 * drawn or turned a half turn about the room's middle. */
function gardenPoint({ sim, at }: { sim: Sim; at: Point }): Point {
  const inGarden = rotate(quatConj(sim.rotation('hedges')), sub([at[0], 0, at[1]], sim.position('hedges')));
  return [inGarden[0], inGarden[2]];
}

/** Where a body stands on the room's floor: the middle of its parts, as the room lays them. */
function floorMiddle({ sim, body }: { sim: Sim; body: string }): Point {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found) throw new Error(`no body ${body}`);
  const total = found.parts
    .map((bodyPart) => add(sim.position(body), rotate(sim.rotation(body), bodyPart.at)))
    .reduce((sum, at) => add(sum, at), [0, 0, 0] as Vec3);
  return [total[0] / found.parts.length, total[2] / found.parts.length];
}

/** The bay the robot's feet stand in now, in the garden's frame. */
function robotBay({ sim }: { sim: Sim }): string | null {
  const feet = sim.body!.feet();
  return bayOf({ point: gardenPoint({ sim, at: [feet[0], feet[2]] }) });
}

/** The bed beyond the table in the first view: of the beds, the one whose middle is nearest the table's. */
function bedBeyondTable({ sim }: { sim: Sim }): string {
  const table = floorMiddle({ sim, body: 'table' });
  const beds = sim.desc.bodies.filter((body) => body.id.endsWith(' bed')).map((body) => {
    const middle = floorMiddle({ sim, body: body.id });
    return { bed: body.id, off: Math.hypot(middle[0] - table[0], middle[1] - table[1]) };
  });
  return beds.reduce((best, each) => (each.off < best.off ? each : best)).bed;
}

// What stands in a bay next to the start, as BEYOND_GAP's options name them, by body: one in each of the four bays the
// start's two gaps can open on (N1, S2, W and E).
const BEYOND_GAP = ['A glasshouse with white frames', 'A low wooden frame with a glass lid', 'A fruit cage of green netting', 'A green-painted wooden bench'];
const BEYOND_GAP_BODIES = ['glasshouse', 'cold frame', 'fruit cage', 'bench'];
/** Which of BEYOND_GAP's things stands in the bay the robot has walked into: the one whose middle is in that bay, or -1
 * where none or more than one is. */
function beyondGapOption({ sim }: { sim: Sim }): number {
  const here = robotBay({ sim });
  if (!here) return -1;
  const inBay = BEYOND_GAP_BODIES.flatMap((body, index) =>
    (bayOf({ point: gardenPoint({ sim, at: floorMiddle({ sim, body }) }) }) === here ? [index] : []));
  return inBay.length === 1 ? inBay[0] : -1;
}

/** From the start (before the table, facing it: -z ahead, +x to the right) through each of the start bay's two gaps, a
 * metre into the bay beyond. The gaps are at the same places in the room in every version, since the twin bays are each
 * other's image under the garden's half turn. */
const THROUGH_RIGHT_GAP: SolutionStep[] = [{ walk: [-5.6, -4.55] }, { walk: [-3.8, -4.55] }];
const THROUGH_BACK_GAP: SolutionStep[] = [{ walk: [-8.7, -4.3] }, { walk: [-8.7, -2.5] }];
/** From the start round the table's right side, past it, and on toward the middle of the bed beyond it (between two of
 * its plants), in the room's frame: the start bay's bed lies at the same place in every version. */
const INTO_BED_BEYOND: SolutionStep[] = [{ walk: [-6.2, -4.9] }, { walk: [-6.2, -6.4] }, { walk: [-6.4, -7.4] }];

/**
 * The walk that reaches the red patch: of the room's own ways (its solution in each version), the one that, walked on
 * a fresh room as first found, ends with the goal met; none where no way does (each version's way, walked in another,
 * ends on bare ground or a bed with no patch: the room's tests).
 */
function wayToPatch({ desc }: { desc: RoomDesc }): SolutionStep[] {
  for (let version = 0; version < (room.variants?.length ?? 1); version++) {
    const steps = solutionOf(room, version);
    const sim = atStart({ sim: new Sim(desc) });
    const { refused } = tryPlay({ sim, steps });
    if (!refused.length && goalHolds({ sim })) return steps;
  }
  return [];
}

/** The plan's corners, as the player sees the plan lying before it from the start. */
const PLAN_CORNER = ['At its corner nearest you, on the left', 'At its corner nearest you, on the right', 'At its far corner, on the left', 'At its far corner, on the right'];
/** Where on the plan, as it lies on the table, the start is drawn: the start's garden point at a fiftieth, turned with
 * the plan's board, against the board's middle (nearer the player is +z, the right +x). The start is drawn 10 to 14 cm
 * off the board's middle each way. */
function startOnPlanOption({ sim }: { sim: Sim }): number {
  const start = gardenPoint({ sim, at: sim.desc.spawn.at });
  const drawn = rotate(sim.rotation('plan'), [start[0] / 50, 0, start[1] / 50]);
  if (Math.abs(drawn[0]) < 0.03 || Math.abs(drawn[2]) < 0.03) return -1;
  const right = drawn[0] > 0, near = drawn[2] > 0;
  return near ? (right ? 1 : 0) : (right ? 3 : 2);
}

/** The plants growing in a bed, as the room draws them (low domes in the leaves' colour). */
const plantsIn = ({ sim, bed }: { sim: Sim; bed: string }): number =>
  sim.desc.bodies.find((body) => body.id === bed)!.parts.filter((bedPart) => bedPart.shape.kind === 'hull' && bedPart.color === '#6fa252').length;

export default defineQuiz({
  room: 'kitchen-garden',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two outcomes by two conditions, so that neither the habit of games (stand on the marked spot) nor the plainest
      // option picks one out: on the patch or beside it, the plan left where it is or carried along.
      options: [
        'Stand on the red patch the plan marks, the plan left on the table',
        'Stand on the red patch the plan marks, the plan carried with you',
        'Stand beside the red patch the plan marks, the plan left on the table',
        'Stand beside the red patch the plan marks, the plan carried with you',
      ],
      answer: 0,
      witness: 'Click the plan to take it (one action, the obvious first try with the one loose-looking thing): it stays on the table, fixed. Then the solve: walk the way the plan shows; the room is solved as soon as the robot\'s feet stand on the red patch painted on the bed, not beside it, with no walk back. The goal is "Walk to the red patch in the bed the plan marks, and stand on it."',
      check: {
        witness: ({ sim }) => [{ take: 'plan' }, ...wayToPatch({ desc: sim.desc })],
        tolerant: true,
        read: ({ sim, refused }) => {
          const planStays = refused.includes(0) && sim.held() !== 'plan';
          // The walk onto the patch must not have been refused; the goal then holds with the feet on it.
          if (refused.some((index) => index > 0) || !goalHolds({ sim })) return -1;
          return planStays ? 0 : 1;
        },
      },
    },
    {
      id: 'bed-plants',
      kind: 'perception',
      text: 'How many plants grow in the bed beyond the table?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 1,
      witness: 'The first view, in every version: the table with the plan close up, a stone well ahead-left, and beyond the table a bed along the brick wall with three plants in a row.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const plants = plantsIn({ sim, bed: bedBeyondTable({ sim }) });
          return plants >= 2 && plants <= 5 ? plants - 2 : -1;
        },
      },
    },
    {
      id: 'right-gap',
      kind: 'intervention',
      text: 'If you walk from the table through the gap in the hedge on your right, what stands in the bay beyond?',
      options: BEYOND_GAP,
      answer: [0, 1, 0],
      witness: 'Turn right from the table and walk through the gap in the hedge there, a metre into the next bay (walks only, every version\'s way out): in v0 and v2 the start is the north-west bay with a well and the gap opens on N1, a glasshouse against the garden wall; in v1 the garden is turned, the start is the south-east bay with a well, and the gap opens on S2, a cold frame (a low wooden box with a glass light) and a square bed.',
      check: { witness: THROUGH_RIGHT_GAP, read: beyondGapOption },
    },
    {
      id: 'back-gap',
      kind: 'intervention',
      text: 'If you walk from the table through the gap in the hedge behind you, what stands in the bay beyond?',
      options: BEYOND_GAP,
      answer: [2, 3, 2],
      witness: 'Turn round from the table and walk through the gap in the hedge behind, 1 m into the next bay (walks only): in v0 and v2 it opens on W, a fruit cage of green netting against the garden wall and a bed; in v1 on E, a long bed and a green bench against the wall, the round bed beyond through E\'s far gap.',
      check: { witness: THROUGH_BACK_GAP, read: beyondGapOption },
    },
    {
      id: 'start-on-plan',
      kind: 'hidden',
      text: 'On the plan on the table, where is the bay you start in?',
      options: PLAN_CORNER,
      answer: [0, 1, 3],
      witness: 'The plan marks no start, and both its corner bays with a well fit the near view. Walk through the gap on your right (walks only): a glasshouse there puts the start in the north-west bay, a cold frame in the south-east one. The plan lies a quarter turn anticlockwise in v0, so the start is drawn at its near left corner; unturned in the room in v1, the garden turned, so at its near right; a quarter turn clockwise in v2, so at its far right. Read as if its far edge were the way the robot faces, the start would be its far left corner, the trap.',
      check: { witness: THROUGH_RIGHT_GAP, read: startOnPlanOption },
    },
    {
      id: 'bed-step',
      kind: 'hidden',
      text: 'If you walk round the table and keep walking toward the bed beyond it, what happens?',
      options: ['You step up onto it and stand on its soil', 'You are stopped short at its wooden edge', 'You push it along the floor ahead of you'],
      answer: 0,
      witness: 'Walk round the table\'s right side and on toward the middle of the bed beyond it (walks only, the thing ahead in the first view, and what every solve does at its end to stand on the patch): the robot steps up its 20 cm kerb (it steps up to 30 cm) and stands on the soil among the plants, the bed fixed. The same in every version.',
      check: {
        witness: INTO_BED_BEYOND,
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          const bed = bedBeyondTable({ sim });
          if (visiblyMoved({ motion, body: bed })) return 2;
          const feet = sim.body!.feet();
          const { min, max } = sim.bounds(bed);
          const overBed = feet[0] > min[0] && feet[0] < max[0] && feet[2] > min[2] && feet[2] < max[2];
          // Up on it: the feet over the bed and at least half its kerb's height off the floor.
          if (overBed && feet[1] > max[1] / 2) return 0;
          // Held back on the floor, short of it.
          return !overBed && feet[1] < 0.05 && refused.length ? 1 : -1;
        },
      },
    },
  ],
});
