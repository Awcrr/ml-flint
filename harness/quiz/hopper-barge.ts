//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hopper barge's quiz: a model barge in a glass basin, a block in each of its four holds (oak, cast iron, granite,
// brick, left to right), each dropped through a door under its hold by a T-handle, a winch that warps the barge out from
// under a timber staging, and a sloping gauge glass with a red band below the water. The crux is Archimedes': a block
// dropped to the bed lowers the water by its weight less its bulk, and the floating oak not at all. The versions set the
// band for the iron, the granite or the brick, so where a dropped block leaves the water against the band follows them.

import { solutionOf } from '../../src/core/builder.ts';
import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SimView, SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import room from '../../src/rooms/hopper-barge.ts';
import { SEEN, atStart, defineQuiz, goalHolds } from '../quiz.ts';

/** The room's own first step, the winch clicked all the way out (twelve clicks, three actions with Shift-clicks), the
 * same in every version: the barge out from under the staging, where a T-handle can rise to its top stop. */
const WARP_OUT = solutionOf(room, 0)[0];

/** The barge warped out, then one hold's T-handle clicked up its two stops, opening the door under it: four actions. */
const outAndOpen = ({ rod }: { rod: string }): SolutionStep[] => [WARP_OUT, { click: rod, times: 2 }];

/** The gauge glass's water level (metres up) in the room as first found. */
const levelAsFound = ({ desc }: { desc: RoomDesc }): number => atStart({ sim: new Sim(desc) }).waterLevel('gauge');

/**
 * The red band's edges (metres up), as the room's goal has it: the levels at which the goal would hold, found by trying
 * its checks on a view of the room whose water stands at each level in turn, from 40 mm below the water as first found to
 * 5 mm above it, a tenth of a millimetre a step.
 */
function bandOf({ sim }: { sim: Sim }): { low: number; high: number } {
  const found = levelAsFound({ desc: sim.desc });
  const holding: number[] = [];
  for (let step = -400; step <= 50; step++) {
    const level = found + step / 10_000;
    const view = new Proxy(sim, {
      get: (target, key) => {
        if (key === 'waterLevel') return () => level;
        const value = Reflect.get(target, key);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    }) as unknown as SimView;
    if (sim.desc.checks.every((goalCheck) => goalCheck(view))) holding.push(level);
  }
  if (!holding.length) throw new Error('the goal holds at no level of the water');
  return { low: Math.min(...holding), high: Math.max(...holding) };
}

// Where the water in the gauge glass settles once a hold's door is opened, as the player reads it against the red band
// (the water as found stands above it in every version).
const WATER = [
  'Higher than it was',
  'Where it was',
  'Lower, but still above the red band',
  'At the red band',
  'Below the red band',
];
/** Which of WATER's options the gauge shows now: within a millimetre (3.9 mm along the sloping glass) of where it was,
 * higher or lower; and if lower, against the band. */
function waterOption({ sim }: { sim: Sim }): number {
  const level = sim.waterLevel('gauge');
  const change = level - levelAsFound({ desc: sim.desc });
  if (change >= 0.001) return 0;
  if (change > -0.001) return 1;
  if (goalHolds({ sim })) return 3;
  const { low, high } = bandOf({ sim });
  if (level > high) return 2;
  return level < low ? 4 : -1;
}

/** Where a handle stands in the room now (world coordinates). */
function handleSpot({ sim, name }: { sim: Sim; name: string }): Vec3 {
  const handle = sim.handle(name);
  return add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
}

/**
 * The way to click the winch (a solution's signed `times`) that turns it anticlockwise as the player sees it where it
 * first stands (the room's spawn, at eye height): the winch's spin for a click by the handle's way, as Sim.clickMotion
 * gives it at the crank's handle, against the line of sight from the eye to that handle, a right-handed turn about the
 * line of sight being clockwise as the eye sees it. The drum's axis lies 41 degrees off that line (cos 0.75), so the
 * crank is seen nearly face on.
 */
function anticlockwiseAsSeen({ sim }: { sim: Sim }): 1 | -1 {
  const winch = sim.handle('winch');
  const spot = handleSpot({ sim, name: 'winch' });
  const motion = sim.clickMotion({ handleId: winch.id, at: spot });
  if (!motion?.spin) throw new Error('a click does not turn the winch');
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(spot, eye);
  const along = dot(motion.spin, sight) / (length(motion.spin) * length(sight));
  if (Math.abs(along) < TURN_SQUARE) throw new Error(`the winch is seen side on from the start (cos ${along.toFixed(2)})`);
  return along < 0 ? 1 : -1;
}

/** The way to click a hold's T-handle (a solution's signed `times`) that raises it: up or down, as its handle goes for a
 * click by the handle's way, by Sim.clickMotion at the handle. */
function raising({ sim, rod }: { sim: Sim; rod: string }): 1 | -1 {
  const motion = sim.clickMotion({ handleId: sim.handle(rod).id, at: handleSpot({ sim, name: rod }) });
  if (!motion || Math.abs(motion.velocity[1]) < 0.9 * length(motion.velocity)) throw new Error(`a click does not move ${rod} up or down`);
  return motion.velocity[1] > 0 ? 1 : -1;
}

/** The most a rod rises over so many clicks of its T-handle that raise it (metres), on a fresh room watched step by step
 * for 4 s: a rod that rose and sank back rests where it began, which a witness played through to rest cannot tell from
 * one that never moved. */
function mostRise({ desc, rod, clicks }: { desc: RoomDesc; rod: string; clicks: number }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startHeight = sim.position(rod)[1];
  if (!sim.click(sim.handle(rod).id, raising({ sim, rod }), clicks).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, sim.position(rod)[1] - startHeight);
  }
  return most;
}

export default defineQuiz({
  room: 'hopper-barge',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option brings the water down to the red band, since the other questions read the water against the band
      // and a band reads as a target: they differ only in how many blocks are dropped, so none names a block, and none
      // keeps every block aboard, which a reader who knows a dropped block lowers the water would strike out. No two or
      // three blocks' falls together meet any version's band, and the oak floats in its hold, so every solve drops one.
      options: [
        'Bring the water down to the red band, one block dropped out',
        'Bring the water down to the red band, two blocks dropped out',
        'Bring the water down to the red band, three blocks dropped out',
        'Bring the water down to the red band, all four blocks dropped out',
      ],
      answer: 0,
      witness: 'The solve: the barge warped out twelve clicks and the one block whose fall matches the band dropped (the iron in v0, the granite in v1, the brick in v2); the room is solved when the water stands at the red band, the other blocks still aboard. The falls of every two or three blocks together (12.3 mm and more) miss every version\'s band (21.9, 8.0 or 4.3 mm, 1.5 mm each way) by 2.8 mm or more, as the room\'s header has it, and the oak, the leftmost block, floats in its hold even with its door open, so it never drops out. The goal is "Bring the water in the basin down to the red band on its gauge glass."',
    },
    {
      id: 'gauge-where',
      kind: 'perception',
      text: 'Where does the sloping gauge glass stand, as you first face the basin?',
      options: [
        'In front of the basin, toward its left end',
        'In front of the basin, toward its right end',
        'Behind the basin, toward its left end',
        'Behind the basin, toward its right end',
      ],
      answer: 0,
      witness: 'The first view, in every version: the gauge glass on its timber stand before the basin\'s near side, at the left, sloping up toward the basin, its red band across its top glass; the winch stands at the right.',
      // The player faces the room's -z, so in front is more z than the basin's middle, and the left less x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const gauge = sim.position('gauge glass'), basin = sim.position('basin');
          const front = gauge[2] > basin[2], left = gauge[0] < basin[0];
          return (front ? 0 : 2) + (left ? 0 : 1);
        },
      },
    },
    {
      id: 'winch-clicks',
      kind: 'wiring',
      text: 'What does turning the winch beside the basin anticlockwise, as you first see it, do to the barge?',
      options: [
        'Draw it across the basin toward you',
        'Draw it across the basin away from you',
        'Draw it along the basin to the right',
        'Draw it along the basin to the left',
      ],
      answer: 0,
      witness: 'Five stops of the winch anticlockwise as seen from the start, its crank\'s handle going away over the top (a Shift-click, one action): the handle\'s own way, as Sim.clickMotion at the crank\'s handle says, its spin against the line of sight from the spawn\'s eye (cos -0.75, the crank seen nearly face on). The barge comes 10 cm across the basin toward the player, out from under the staging, 2 cm a stop; twelve bring it into the open water. The other way the winch goes no further.',
      check: {
        witness: ({ sim }) => [{ click: 'winch', times: 5 * anticlockwiseAsSeen({ sim }) }],
        // The player faces the room's -z: toward the player is more z, the right more x.
        read: ({ sim, motion }) => {
          if (motion.get('barge')!.metres < SEEN.metres) return -1;
          const start = atStart({ sim: new Sim(sim.desc) }).position('barge'), now = sim.position('barge');
          const toward = now[2] - start[2], right = now[0] - start[0];
          if (Math.abs(toward) > Math.abs(right)) return toward > 0 ? 0 : 1;
          return right > 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'handle-at-start',
      kind: 'intervention',
      text: 'If you work the T-handle behind the rightmost hold up as far as it will go, what does it do?',
      // Two options that rise a little and two that rise all the way, so the one that is stopped is not the odd one out.
      // The premise names no count of clicks: read blind, "two clicks" sounds too few to open the door, which points to
      // the right answer. Under the staging, as far as it goes is the same for two stops, five or more.
      options: [
        'It rises a little, and stays there',
        'It rises a little, then sinks back down',
        'It rises all the way, and the block below drops out',
        'It rises all the way, but the block stays in its hold',
      ],
      answer: 0,
      witness: 'The brick\'s T-handle worked up as far as it goes as first found, five stops at once (a Shift-click, one action; up is the handle\'s own way, as Sim.clickMotion at the handle says, and the read takes the rod\'s height, not how far it moved): its rod rises past its middle stop (3.9 cm) to 5.4 cm, where its T-bar meets the joist of the staging overhead, and stays there; two single clicks, or more clicks after, leave it at the same 5.4 cm. The door stays shut and the brick stays. Every rod does the same under the staging; out in the open water two stops, all a rod\'s travel, take it up 16 cm and drop its block.',
      check: {
        witness: ({ sim }) => [{ click: 'brick rod', times: 5 * raising({ sim, rod: 'brick rod' }) }],
        read: ({ sim, motion }) => {
          const rose = sim.position('brick rod')[1] - atStart({ sim: new Sim(sim.desc) }).position('brick rod')[1];
          if (rose >= 0.1) return motion.get('brick')!.metres > 0.1 ? 2 : 3;
          if (rose >= SEEN.metres) return 0;
          // Gone down, which no option is.
          if (rose <= -SEEN.metres) return -1;
          // Back where it began at rest: whether it rose on the way and sank back, or never moved, which no option is.
          return mostRise({ desc: sim.desc, rod: 'brick rod', clicks: 5 }) >= SEEN.metres ? 1 : -1;
        },
      },
    },
    {
      id: 'leftmost-released',
      kind: 'hidden',
      text: 'Once the block in the leftmost hold is released, where does the water in the gauge glass settle?',
      options: WATER,
      answer: 1,
      witness: 'Warp the barge out (twelve clicks of the winch, three actions) and click the oak\'s T-handle twice (one): the door slides out from under the hold, but the pale oak floats in it and stays, and the water in the gauge does not move (0.0 mm), since afloat, in the hold or out, the oak holds up its own weight of water.',
      check: { witness: outAndOpen({ rod: 'oak rod' }), read: waterOption },
    },
    {
      id: 'second-released',
      kind: 'hidden',
      text: 'Once the block in the second hold from the left is released, where does the water in the gauge glass settle?',
      options: WATER,
      answer: [3, 4, 4],
      witness: 'Warp the barge out (three actions) and click the iron\'s T-handle twice (one): the cast-iron block drops to the bed and the water falls 21.9 mm (85 mm down the sloping glass): to the band in v0, far below it in v1 (band 8.0 mm down) and v2 (4.3 mm).',
      check: { witness: outAndOpen({ rod: 'iron rod' }), read: waterOption },
    },
    {
      id: 'third-released',
      kind: 'hidden',
      text: 'Once the block in the third hold from the left is released, where does the water in the gauge glass settle?',
      // Read blind, "a sunk block lowers the water, and one alone falls short of the band" is right here in v0 only: v0's
      // band is the deepest, so any block but the iron falls short of it there. Each version has a different answer, so
      // one answer for every version is right in one of the three.
      options: WATER,
      answer: [2, 3, 4],
      witness: 'Warp the barge out (three actions) and click the granite\'s T-handle twice (one): the granite drops to the bed and the water falls 7.9 mm (31 mm down the sloping glass): still well above the band in v0 (21.9 mm down), to it in v1, and 2 mm past its lower edge in v2 (4.3 mm down), where the room is not solved.',
      check: { witness: outAndOpen({ rod: 'granite rod' }), read: waterOption },
    },
  ],
});
