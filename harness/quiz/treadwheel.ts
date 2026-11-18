//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Treadwheel's quiz: a great treadwheel winds a rope onto a drum on its axle and up to a stone at the foot of a timber
// shaft, beside which stand three ledges, one painted, each with a pair of iron flaps (keps) that a green handle turns in
// across the shaft; a lever at the wheel's right is a pawl that holds it from turning back. The crux is that the robot is
// the walker: walking right in the wheel winds the stone up, and it is set down by winding it clear above the painted
// ledge, turning its flaps in and lifting the pawl. The versions change only which ledge is painted, low, middle or high.

import room from '../../src/rooms/treadwheel.ts';
import { solutionOf, variantCount } from '../../src/core/builder.ts';
import { walkThere } from '../../src/core/replay.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, goalHolds, play, tryPlay, turned } from '../quiz.ts';

// The robot's walks, from the room's own solution (the same in every version): before the wheel's mouth and into it,
// the stride 42 cm right of the axle that winds the stone up a walk at a time, and out again before the shaft.
const SOLUTION = solutionOf(room, 0);
const walkPoint = (step: SolutionStep): [number, number] => {
  if (!('walk' in step)) throw new Error(`not a walk: ${JSON.stringify(step)}`);
  return step.walk;
};
const INTO_WHEEL: SolutionStep[] = SOLUTION.slice(0, 2);
const STRIDE: SolutionStep = SOLUTION[2];
const OUT_OF_WHEEL: SolutionStep = SOLUTION.filter((step) => 'walk' in step).at(-1)!;
const strides = (count: number): SolutionStep[] => Array.from({ length: count }, () => STRIDE);
/** A walk so far to one side of the axle, along the stride's line, that the rail on that side holds the robot back short
 * of it, walking against it as hard as it goes, as a player's step of 60 cm to that side does: the room refuses the walk
 * once the robot comes no closer, and the wheel has turned under it as far as it will. */
const hardWalk = ({ side }: { side: 1 | -1 }): SolutionStep => {
  const [axleX] = walkPoint(INTO_WHEEL[1]), [, strideZ] = walkPoint(STRIDE);
  return { walk: [axleX + side * 1.0, strideZ] };
};

/** The flap each ledge's handle sits on (its pair turns with it), by the handle's name. */
const flapOf = ({ keps }: { keps: string }): string => `${keps} left`;

/** How high the stone's foot stands. */
const footOf = ({ sim }: { sim: Sim }): number => sim.bounds('stone').min[1];

/** How far a ledge's flap with the handle is turned from standing up, in degrees: about 90 turned in across the shaft. */
const flapTurn = ({ sim, keps }: { sim: Sim; keps: string }): number => Math.abs(turned({ sim, body: flapOf({ keps }), axis: [0, 0, 1] }));

/** The hue (degrees) and saturation (0 to 1) of a colour like '#d9542b'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most };
}

/** The paint on the shaft, as the room builds it: the colour of its most saturated parts (the timber and iron are dull),
 * and how high they stand, the painted ledge's top. */
function paintOf({ desc }: { desc: RoomDesc }): { color: string; height: number } {
  const shaft = desc.bodies.find((body) => body.id === 'shaft')!;
  const coloured = shaft.parts.filter((part) => typeof part.color === 'string' && part.color.startsWith('#'));
  const brightest = coloured.reduce((best, part) => (hueOf({ color: part.color as string }).saturation > hueOf({ color: best.color as string }).saturation ? part : best));
  const painted = coloured.filter((part) => part.color === brightest.color);
  return { color: brightest.color as string, height: painted.reduce((sum, part) => sum + part.at[1], 0) / painted.length };
}

/** The ledges' handles, by how high they stand, lowest first: the handles on the flaps beside the stone's shaft. */
function shaftHandles({ sim }: { sim: Sim }): { name: string; height: number }[] {
  const stone = sim.position('stone');
  return sim.desc.handles
    .map((handle) => ({ name: handle.name, at: sim.position(handle.body) }))
    .filter(({ at }) => Math.hypot(at[0] - stone[0], at[2] - stone[2]) < 0.6)
    .map(({ name, at }) => ({ name, height: at[1] }))
    .sort((first, second) => first.height - second.height);
}

/** The handle that stands at the painted ledge, as the room builds the paint. */
function paintedHandle({ sim }: { sim: Sim }): { name: string; height: number } {
  const paint = paintOf({ desc: sim.desc }).height;
  return shaftHandles({ sim }).reduce((best, handle) => (Math.abs(handle.height - paint) < Math.abs(best.height - paint) ? handle : best));
}

/**
 * How many hard walks right, once in the wheel with the painted ledge's flaps turned in, bring the stone's foot 30 cm
 * over that ledge, on a fresh room played step for step as the witness's tolerant replay plays it (a click or a walk
 * that arrives settles 4 s after; a walk the rail holds back is refused, and the replay goes on without a settle); the
 * most it tries, 40, where the stone gets no further.
 */
const hardWalkCounts = new WeakMap<RoomDesc, number>();
function hardWalksPastPaint({ desc }: { desc: RoomDesc }): number {
  const known = hardWalkCounts.get(desc);
  if (known !== undefined) return known;
  const sim = atStart({ sim: new Sim(desc) });
  const { name, height } = paintedHandle({ sim });
  if (!sim.click(sim.handle(name).id, 1, 1).ok) throw new Error(`${name} refused its click`);
  sim.settle(4);
  for (const step of INTO_WHEEL) {
    const failure = walkThere({ sim, at: walkPoint(step) });
    if (failure) throw new Error(`walk into the wheel: ${failure}`);
    sim.settle(4);
  }
  const hard = walkPoint(hardWalk({ side: 1 }));
  let walks = 0;
  for (; walks < 40 && footOf({ sim }) < height + 0.3; walks++) if (!walkThere({ sim, at: hard })) sim.settle(4);
  hardWalkCounts.set(desc, walks);
  return walks;
}

/**
 * The room's own way to its goal in this room: of its solutions (one a version), the one that, played on a fresh room as
 * first found, meets the goal; none where none does.
 */
function wayToGoal({ desc }: { desc: RoomDesc }): SolutionStep[] {
  for (let version = 0; version < variantCount(room); version++) {
    const steps = solutionOf(room, version);
    const sim = atStart({ sim: new Sim(desc) });
    try { play({ sim, steps }); } catch { continue; }
    if (goalHolds({ sim })) return steps;
  }
  return [];
}

export default defineQuiz({
  room: 'treadwheel',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Which ledge, by how high it stands. Named in the options, "the painted ledge" picks out the goal by its words, and
      // "set down" against "hang" is a crane's usual job against a weaker goal. The first view's paint shows which ledge.
      options: [
        'Set the stone down on the lowest ledge',
        'Set the stone down on the middle ledge',
        'Set the stone down on the highest ledge',
        'Set the stone down on every ledge in turn',
      ],
      answer: [0, 1, 2],
      witness: 'The solve: into the wheel, walked right 11, 19 or 26 times until the stone hangs 15 to 30 cm over the painted ledge, out, that ledge\'s handle clicked (its flaps turn in under the stone), and the lever at the wheel\'s right lifted; the stone sinks onto the flaps, its foot level with the ledge, and the room is solved there and then, at one ledge: the lowest in v0, the middle in v1, the highest in v2. The first view draws the stone\'s outline at the painted ledge and its flaps\' pale copies turned in. The goal is "Set the stone down on the painted landing."',
      check: {
        witness: ({ sim }) => wayToGoal({ desc: sim.desc }),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          // Which ledge the stone came to rest at when the room was solved, by how high its flaps' hinges stand, lowest first.
          const foot = footOf({ sim });
          const ledges = shaftHandles({ sim });
          if (ledges.length !== 3) return -1;
          return ledges.findIndex((ledge) => Math.abs(ledge.height - foot) < 0.05);
        },
      },
    },
    {
      id: 'shaft-where',
      kind: 'perception',
      text: 'As you first face the wheel, where does the stone\'s tall timber shaft stand?',
      // Two sides by two depths, each said twice, so that no option is the one sharing the most with the others; and the
      // side is not in the words, so a blind reader cannot work out from it which way the rope winds (walk-which-way).
      options: [
        'Left of the wheel, and nearer you than it',
        'Right of the wheel, and nearer you than it',
        'Left of the wheel, and as far from you as it',
        'Right of the wheel, and as far from you as it',
      ],
      answer: 0,
      witness: 'The first view, in every version: the shaft, four timber posts with the three ledges on their left side and the grey stone at their foot, stands left of the wheel and well in front of it, hiding part of its left side; the fence and the lever are on the right.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // Across and along the way the player first faces, from the wheel's axle to the stone in its shaft: 1.3 m to
          // the left and 1.3 m nearer, as the room is built.
          const { at: [startX, startZ], look } = sim.desc.spawn;
          const ahead = Math.hypot(look[0] - startX, look[2] - startZ);
          const facing = [(look[0] - startX) / ahead, (look[2] - startZ) / ahead], right = [-facing[1], facing[0]];
          const stone = sim.position('stone'), wheel = sim.position('wheel');
          const offset = [stone[0] - wheel[0], stone[2] - wheel[2]];
          const across = offset[0] * right[0] + offset[1] * right[1], along = offset[0] * facing[0] + offset[1] * facing[1];
          if (Math.abs(across) < 0.3 || along > 0.5 || (along > -0.7 && along < -0.3)) return -1;
          const side = across < 0 ? 0 : 1;
          return along <= -0.7 ? side : side + 2;
        },
      },
    },
    {
      id: 'walk-which-way',
      kind: 'hidden',
      text: 'Inside the wheel, which way must you walk to lift the stone, left and right as you first face the wheel?',
      options: ['Toward the wheel\'s right side', 'Toward the wheel\'s left side', 'Either way: both lift it', 'Neither way: the wheel will not turn'],
      answer: 0,
      witness: 'Walk in at the wheel\'s mouth and once to the right (walks only): the treads turn under the robot\'s weight, the rope winds onto the drum, and the stone rises 8 cm up its shaft. Then a reset and in again, walking left (one action): the robot climbs to the left rail and the wheel stays put, held by the pawl, so the stone stays on the floor.',
      check: {
        witness: [...INTO_WHEEL, STRIDE],
        read: ({ sim }) => {
          const start = footOf({ sim: atStart({ sim: new Sim(sim.desc) }) });
          const rightLifts = footOf({ sim }) - start >= 0.03;
          const left = atStart({ sim: new Sim(sim.desc) });
          // Walked left the robot is held back at the left rail, short of the point: the walk is refused there.
          tryPlay({ sim: left, steps: [...INTO_WHEEL, hardWalk({ side: -1 })] });
          const leftLifts = footOf({ sim: left }) - start >= 0.03;
          if (rightLifts && leftLifts) return 2;
          if (rightLifts) return 0;
          return leftLifts ? 1 : 3;
        },
      },
    },
    {
      id: 'step-out',
      kind: 'hidden',
      text: 'If you lift the stone partway and then step out of the wheel, what does the stone do?',
      options: ['It stays where it hangs', 'It sinks slowly back to the floor', 'It drops at once to the floor', 'It sinks to the lowest ledge and stops there'],
      answer: 0,
      witness: 'Into the wheel, three walks right (the stone 24 cm up), and out past the rails (walks only): the stone stays where it hangs, the pawl\'s nose in the teeth round the wheel\'s lip holding the wheel from turning back. Only the lever at the wheel\'s right, lifted, lets it sink, 6 cm a second.',
      check: {
        witness: [...INTO_WHEEL, ...strides(3), OUT_OF_WHEEL],
        read: ({ sim }) => {
          const wound = atStart({ sim: new Sim(sim.desc) });
          play({ sim: wound, steps: [...INTO_WHEEL, ...strides(3)] });
          const before = footOf({ sim: wound }), start = footOf({ sim: atStart({ sim: new Sim(sim.desc) }) });
          if (before - start < 0.15) return -1;
          if (Math.abs(footOf({ sim }) - before) < 0.03) return 0;
          if (Math.abs(footOf({ sim }) - sim.position(flapOf({ keps: 'low keps' }))[1]) < 0.05) return 3;
          if (footOf({ sim }) - start > 0.03) return -1;
          // Back on the floor: how long it took, the walk out watched step by step on the wound room.
          const outAt = wound.time;
          wound.walkTo({ at: walkPoint(OUT_OF_WHEEL) });
          while (footOf({ sim: wound }) - start > 0.03 && wound.time - outAt < 20) wound.step();
          return wound.time - outAt > 1 ? 1 : 2;
        },
      },
    },
    {
      id: 'painted-ledge-handle',
      kind: 'wiring',
      text: 'Which green handle works the flaps at the painted ledge?',
      // The fourth green handle in plain view, the lever's behind the fence, is an option: a reader who takes the question
      // for a trick (not the handle at the painted ledge) has it to choose, right in no version, rather than whichever
      // ledge lies below where a guess puts the paint.
      options: ['The one at the lowest ledge', 'The one at the middle ledge', 'The one at the highest ledge', 'The one behind the fence'],
      answer: [0, 1, 2],
      witness: 'Click the green handle at the painted ledge (one action): both flaps there turn in across the shaft, under the stone\'s outline, where their pale copies are drawn. The painted ledge is the lowest in v0, the middle in v1, the highest in v2, and each ledge\'s handle works its own flaps.',
      check: {
        witness: ({ sim }) => [{ click: paintedHandle({ sim }).name, times: 1 }],
        read: ({ sim, motion }) => {
          const paint = paintOf({ desc: sim.desc }).height;
          const turnedFlaps = [...motion.entries()].filter(([body, moved]) => body.includes('keps') && moved.degrees >= 45).map(([body]) => body);
          if (!turnedFlaps.length || turnedFlaps.some((body) => Math.abs(sim.position(body)[1] - paint) > 0.05)) return -1;
          // Which handle was clicked, by how high it stands among the three: the one whose flap turned.
          const handles = shaftHandles({ sim });
          return handles.length === 3 ? handles.findIndex((handle) => turnedFlaps.includes(flapOf({ keps: handle.name }))) : -1;
        },
      },
    },
    {
      id: 'flaps-in-first',
      kind: 'intervention',
      text: 'If you turn in the painted ledge\'s flaps, what happens when you then lift the stone up to them?',
      options: [
        'It pushes them up and rises past; they stay up',
        'It pushes them up and rises past; they fall back in',
        'It stops under them and can rise no further',
      ],
      answer: 0,
      witness: 'Click the painted ledge\'s handle as first found (one action; the stone far below, its flaps turn in), then into the wheel and walk right against the rail (walks only, 14 to 26 of them back to back, 15 to 27 s): the stone comes up to the flaps, stalls under them some 6 s while they tilt visibly up (from 90 to 60 degrees), then shoves them back up against the shaft\'s sides, where they stay, and rises on past. Played as a player\'s "right" steps it stalls 4 to 6 of them (1 to 3 of "right 5"), and the solution\'s shorter walks 6 to 13, and then does the same.',
      check: {
        witness: ({ sim }) => [
          { click: paintedHandle({ sim }).name, times: 1 },
          ...INTO_WHEEL,
          ...Array.from({ length: hardWalksPastPaint({ desc: sim.desc }) }, () => hardWalk({ side: 1 })),
        ],
        // The walks against the rail are refused once it holds the robot back, as a player's are.
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0) || refused.includes(1) || refused.includes(2)) return -1;
          const { name, height } = paintedHandle({ sim });
          // Turned in by the click, as first found, before the stone came up.
          const clicked = atStart({ sim: new Sim(sim.desc) });
          play({ sim: clicked, steps: [{ click: name, times: 1 }] });
          if (flapTurn({ sim: clicked, keps: name }) < 80) return -1;
          // Stopped under them, its foot short of the ledge (a stalled stone's top stands at the flaps' underside).
          if (footOf({ sim }) < height) return 2;
          if (footOf({ sim }) < height + 0.1) return -1;
          const turn = flapTurn({ sim, keps: name });
          if (turn <= 10) return 0;
          return turn >= 80 ? 1 : -1;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change only which ledge is painted (the lowest, the middle or the highest), and with '
    + 'it where the stone\'s outline and the flaps\' pale copies are drawn, which the first view shows, and which handle '
    + 'the room wants clicked (painted-ledge-handle). The wheel, the rope, the pawl and every ledge\'s flaps are the same in '
    + 'all three, by design (the room\'s header: no version\'s answer lies on the way to another\'s), so every move does '
    + 'the same in each: walking right winds the stone up at the same rate, walking left turns nothing, the stone stays '
    + 'up when the robot steps out, and turned-in flaps are knocked back up by the stone rising into them. What the paint '
    + 'changes for a move, which ledge\'s flaps the stone let down onto opens the room, tells only at the solve, which the '
    + 'goal question asks.',
});
