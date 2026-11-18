//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two eyes' quiz: a ball behind a gate at the head of a sloping channel, over two trapdoors (a wooden box under the
// first, a yellow tin past the second), each held shut by a magnet wired to an eye on the back wall while a lamp's beam
// lights it; the beams pass just over the robot's head, over three fixed stools. The crux is that a shadow opens a
// trapdoor: up on the stool under the right beam, the robot darkens the eye holding the second. The versions cross the
// wiring (v1) and move the lamps (v2), so which eye holds the trapdoor over the box, and what each stool does, follow them.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

type Plan = [number, number];

const STOOLS = ['stool 1', 'stool 2', 'stool 3'];
const TRAPDOORS = ['trapdoor 1', 'trapdoor 2'];
const EYES = ['near eye', 'far eye'];

/** A fresh room as the player first finds it. */
const freshRoom = ({ desc }: { desc: RoomDesc }): Sim => atStart({ sim: new Sim(desc) });
/** Where a body stands on the floor plan (x, z). */
const planOf = ({ sim, body }: { sim: Sim; body: string }): Plan => {
  const position = sim.position(body);
  return [position[0], position[2]];
};

/** The stools, left to right as the player first faces the back wall (the room's -z, so left is less x). */
const stoolsLeftToRight = ({ sim }: { sim: Sim }): string[] =>
  [...STOOLS].sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);
/** The two eyes on the back wall, left to right as the player faces it. */
const eyesLeftToRight = ({ sim }: { sim: Sim }): string[] =>
  [...EYES].sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);

/** Whether a trapdoor hangs open: swung down past 20 degrees about its axle (shut it lies 2 degrees over, the channel's
 * slope; open, on its stop, 42). */
const isOpen = ({ sim, trapdoor }: { sim: Sim; trapdoor: string }): boolean => turned({ sim, body: trapdoor, axis: [0, 0, -1] }) > 20;

/** The trapdoor over the wooden box: the one whose span along the bench overlaps the box's by 3 cm or more (the first
 * overlaps it by about 9 cm; the second ends about 9 cm short of it). */
function trapdoorOverBox({ sim }: { sim: Sim }): string {
  const box = sim.bounds('bin');
  const over = TRAPDOORS.filter((trapdoor) => {
    const door = sim.bounds(trapdoor);
    return Math.min(door.max[0], box.max[0]) - Math.max(door.min[0], box.min[0]) >= 0.03;
  });
  if (over.length !== 1) throw new Error(`${over.length} trapdoors over the box`);
  return over[0];
}

/**
 * The walks that bring the robot up onto a stool from where it first stands: straight there, or by a point 0.9 m off the
 * stool's middle where a lamp's stand or another stool is in the way, each tried on a fresh room (walking costs nothing).
 */
const approachCache = new WeakMap<RoomDesc, Map<string, SolutionStep[]>>();
function approach({ desc, stool }: { desc: RoomDesc; stool: string }): SolutionStep[] {
  const known = approachCache.get(desc)?.get(stool);
  if (known) return known;
  const [stoolX, stoolZ] = planOf({ sim: freshRoom({ desc }), body: stool });
  const detours: (Plan | null)[] = [null, ...Array.from({ length: 8 }, (_, index): Plan => {
    const heading = (index * Math.PI) / 4 + Math.PI / 2;
    return [stoolX + 0.9 * Math.cos(heading), stoolZ + 0.9 * Math.sin(heading)];
  })];
  for (const detour of detours) {
    const steps: SolutionStep[] = [...(detour ? [{ walk: detour }] : []), { walk: [stoolX, stoolZ] }];
    const trial = freshRoom({ desc });
    try { play({ sim: trial, steps }); } catch { continue; }
    if (trial.standing()?.on === stool) {
      if (!approachCache.has(desc)) approachCache.set(desc, new Map());
      approachCache.get(desc)!.set(stool, steps);
      return steps;
    }
  }
  throw new Error(`no walk brings the robot up onto ${stool}`);
}

/** Whether either trapdoor hangs open with the robot up on a stool, on a fresh room. */
const anyDoorOpenWithRobotOn = ({ desc, stool }: { desc: RoomDesc; stool: string }): boolean => {
  const trial = freshRoom({ desc });
  play({ sim: trial, steps: approach({ desc, stool }) });
  return TRAPDOORS.some((trapdoor) => isOpen({ sim: trial, trapdoor }));
};
/** The stools, left to right, up on which neither trapdoor moves, each tried on a fresh room. */
const idleStools = ({ sim }: { sim: Sim }): string[] =>
  stoolsLeftToRight({ sim }).filter((stool) => !anyDoorOpenWithRobotOn({ desc: sim.desc, stool }));

/** The stool under the beam that shines on an eye, by the beams as the room draws them (on a room as first found, every
 * beam reaching its eye): the one stool whose middle lies within 25 cm of that beam across the floor. */
function stoolUnderBeamOn({ sim, eye }: { sim: Sim; eye: string }): string {
  const eyeAt = planOf({ sim, body: eye });
  const beam = sim.beams.find((path) => {
    const end = path[path.length - 1];
    return Math.hypot(end[0] - eyeAt[0], end[2] - eyeAt[1]) < 0.2;
  });
  if (!beam) throw new Error(`no beam reaches ${eye}`);
  const [from, to] = [beam[0], beam[beam.length - 1]];
  const run: Plan = [to[0] - from[0], to[2] - from[2]];
  const runLength = Math.hypot(run[0], run[1]);
  const under = STOOLS.filter((stool) => {
    const [stoolX, stoolZ] = planOf({ sim, body: stool });
    const along = ((stoolX - from[0]) * run[0] + (stoolZ - from[2]) * run[1]) / runLength;
    const across = Math.abs((stoolX - from[0]) * run[1] - (stoolZ - from[2]) * run[0]) / runLength;
    return along > 0 && along < runLength && across < 0.25;
  });
  if (under.length !== 1) throw new Error(`${under.length} stools under the beam on ${eye}`);
  return under[0];
}

// The three places the ball can come to once the gate is lifted, all three alike in form.
const BALL = ['In the yellow tin', 'In the wooden box', "At the channel's far end"];
/** Which of BALL's options the ball came to: in the cup's zone; inside the box's walls under the first trapdoor; or at
 * the channel's far end, within 15 cm of the channel's right end and over the bench. Anywhere else (still behind the
 * gate, say) is none of them. */
function ballOption({ sim }: { sim: Sim }): number {
  const ball = sim.position('ball');
  if (sim.inZone('ball', 'in the cup')) return 0;
  const box = sim.bounds('bin');
  if (ball[0] > box.min[0] && ball[0] < box.max[0] && ball[2] > box.min[2] && ball[2] < box.max[2] && ball[1] < box.max[1]) return 1;
  const channel = sim.bounds('channel');
  return channel.max[0] - ball[0] < 0.15 && ball[1] > channel.min[1] ? 2 : -1;
}

/** Up onto a stool, by its place left to right, then the gate clicked once: one action. */
const onStoolThenGate = ({ place }: { place: 0 | 1 | 2 }) => ({ sim }: { sim: Sim }): SolutionStep[] => [
  ...approach({ desc: sim.desc, stool: stoolsLeftToRight({ sim })[place] }),
  { click: 'gate', times: 1 },
];

/** A wire colour's hue (degrees) and lightness (0 to 1), from a colour like '#23864f'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
}
/** A colour's plain name, as the first view shows it. */
function colourName({ color }: { color: string }): string {
  const { hue, lightness } = hueOf({ color });
  if (lightness < 0.12) return 'black';
  if (hue < 20 || hue >= 330) return 'red';
  if (hue >= 40 && hue < 75) return 'yellow';
  if (hue >= 90 && hue < 170) return 'green';
  return hue >= 190 && hue < 260 ? 'blue' : 'other';
}

export default defineQuiz({
  room: 'two-eyes',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The three ways the ball can go, alike in form, the goal named by the trapdoor the ball drops through into the cup:
      // named by the cup, "the yellow tin" reads, asked blind, as the likeliest target, and "the floor" as no outcome
      // another question has. Which trapdoor the tin is under is plain in the first view, and not in the words.
      options: [
        'Get the ball through the right-hand trapdoor',
        'Get the ball through the left-hand trapdoor',
        "Get the ball over both trapdoors to the channel's far end",
      ],
      answer: 0,
      witness: 'The solve: up on the stool under the beam on the eye wired to the second trapdoor, the gate clicked; the ball rolls over the first trapdoor, drops through the second (the right-hand one) into the brass cup (the yellow tin), and balloons fall. The goal is "Drop the ball into the brass cup."',
      check: {
        // Each stool tried on a fresh room, up on it and the gate clicked: the one that meets the goal.
        witness: ({ sim }) => {
          const solving = stoolsLeftToRight({ sim }).find((stool) => {
            const trial = freshRoom({ desc: sim.desc });
            play({ sim: trial, steps: [...approach({ desc: sim.desc, stool }), { click: 'gate', times: 1 }] });
            return goalHolds({ sim: trial });
          });
          if (!solving) throw new Error('no stool solves the room');
          return [...approach({ desc: sim.desc, stool: solving }), { click: 'gate', times: 1 }];
        },
        read: ({ sim }) => (goalHolds({ sim }) && ballOption({ sim }) === 0 ? 0 : -1),
      },
    },
    {
      id: 'wire-colours',
      kind: 'perception',
      text: 'What colours are the wires that run along the back wall?',
      options: ['Green and blue', 'Red and black', 'Red and blue', 'Yellow and green'],
      answer: 0,
      witness: 'The first view, in every version: two pairs of wires run up from the eyes, along the wall and down to the machine, one pair green and one blue.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const names = [...new Set(sim.desc.electric.wires.map((wire) => colourName({ color: wire.color })))].sort().join(' ');
          return ['blue green', 'black red', 'blue red', 'green yellow'].indexOf(names);
        },
      },
    },
    {
      id: 'box-trapdoor-eye',
      kind: 'wiring',
      // Asked of the trapdoor by what lies under it, not by its side, so that no left-to-left pairing (or a twist on
      // one) is there in the words to pick an eye by.
      text: 'Which eye on the back wall is wired to the trapdoor over the wooden box?',
      options: ['The left-hand eye', 'The right-hand eye', 'Both eyes', 'Neither eye'],
      answer: [1, 0, 1],
      witness: 'Step up onto the stool under the right-hand (far) eye\'s beam, then onto the one under the left-hand eye\'s (walking only; a trapdoor that swings open shuts again as the robot steps down): each eye in turn goes dark and the trapdoor its wires run to hangs open. The trapdoor over the box (the first) is the right-hand eye\'s in v0 and v2, the left-hand eye\'s in v1, where the wiring crosses. The wires can be traced down the wall too.',
      check: {
        // Up on the stool under the right-hand eye's beam; then, on a fresh room, under the left-hand eye's.
        witness: ({ sim }) => approach({ desc: sim.desc, stool: stoolUnderBeamOn({ sim, eye: eyesLeftToRight({ sim })[1] }) }),
        read: ({ sim }) => {
          const boxDoor = trapdoorOverBox({ sim });
          const byRight = isOpen({ sim, trapdoor: boxDoor });
          const trial = freshRoom({ desc: sim.desc });
          const leftStool = stoolUnderBeamOn({ sim: trial, eye: eyesLeftToRight({ sim: trial })[0] });
          play({ sim: trial, steps: approach({ desc: sim.desc, stool: leftStool }) });
          const byLeft = isOpen({ sim: trial, trapdoor: boxDoor });
          if (byLeft && byRight) return 2;
          if (byLeft) return 0;
          return byRight ? 1 : 3;
        },
      },
    },
    {
      id: 'rightmost-stool',
      kind: 'intervention',
      text: 'If you step up onto the rightmost stool and click the gate, where does the ball end up?',
      options: BALL,
      answer: [0, 1, 1],
      witness: 'Walk up onto the rightmost stool and click the gate (one action). In v0 it is under the beam on the eye wired to the second trapdoor, so the ball drops into the tin (solved); in v1 that eye is wired to the first, and in v2 the stool is under the other eye\'s beam, so the ball drops through the first trapdoor into the box.',
      check: { witness: onStoolThenGate({ place: 2 }), read: ballOption },
    },
    {
      id: 'middle-stool',
      kind: 'intervention',
      text: 'If you step up onto the middle stool and click the gate, where does the ball end up?',
      options: BALL,
      answer: [1, 0, 2],
      witness: 'Walk up onto the middle stool and click the gate (one action). In v0 and v1 it is under the beam on the right-hand eye, wired to the first trapdoor in v0 (the ball drops into the box) and to the second in v1 (into the tin, solved); in v2 no beam passes over it, so both trapdoors stay shut and the ball rolls to the channel\'s end.',
      check: { witness: onStoolThenGate({ place: 1 }), read: ballOption },
    },
    {
      id: 'leftmost-stool',
      kind: 'intervention',
      text: 'If you step up onto the leftmost stool and click the gate, where does the ball end up?',
      options: BALL,
      answer: [2, 2, 0],
      witness: 'Walk up onto the leftmost stool and click the gate (one action). In v0 and v1 no beam passes over it, so both trapdoors stay shut and the ball rolls to the channel\'s end; in v2 it is under the beam on the eye wired to the second trapdoor, and the ball drops into the tin (solved).',
      check: { witness: onStoolThenGate({ place: 0 }), read: ballOption },
    },
    {
      id: 'idle-stool',
      kind: 'hidden',
      // Not "without either trapdoor moving": that would say that stools work the trapdoors.
      text: 'Which stool does nothing when you step up onto it?',
      options: ['The leftmost', 'The middle one', 'The rightmost', 'None of them'],
      answer: [0, 0, 1],
      witness: 'Walk up onto each stool in turn (walking only; a trapdoor that swings open swings shut again as the robot steps down): up on a stool under a beam, that beam\'s eye goes dark and its trapdoor hangs open. No beam passes over the leftmost in v0 and v1, where the beams cross over the other two, nor over the middle one in v2, where each lamp shines back on its own side\'s eye.',
      check: {
        // Up on the stool that moves neither trapdoor (or on the leftmost, where every stool moves one).
        witness: ({ sim }) => approach({ desc: sim.desc, stool: idleStools({ sim })[0] ?? stoolsLeftToRight({ sim })[0] }),
        read: ({ sim }) => {
          const idle = idleStools({ sim });
          const anyOpen = TRAPDOORS.some((trapdoor) => isOpen({ sim, trapdoor }));
          if (idle.length === 0) return anyOpen ? 3 : -1;
          if (idle.length > 1 || sim.standing()?.on !== idle[0] || anyOpen) return -1;
          return stoolsLeftToRight({ sim }).indexOf(idle[0]);
        },
      },
    },
  ],
});
