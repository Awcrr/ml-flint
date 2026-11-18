//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Motor signal's quiz: a red signal arm hangs from a motor on a post, swung out by it until its weight holds the push,
// its current from a holder of four places in series on the bench below (one cell, + the wrong way, and three brass
// blanks), through a knife switch. The crux is that a lamp set in a place takes a share of the volts, so the arm stands
// lower than one cell stands it. The versions change only the outline's angle (10, 22 or 59 degrees out), so where the
// goal stands, and whether one cell turned round stands the arm past its outline or short of it, follow the version.

import { solutionOf } from '../../src/core/builder.ts';
import { length, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/motor-signal.ts';
import { SEEN, atStart, bin, defineQuiz, goalHolds, turned } from '../quiz.ts';

/** How far the signal arm stands out from hanging, in degrees, out to the right (toward its outline) positive: as first
 * found it leans 10 degrees the other way, on the rubber stop on a strut from the post. */
const armAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'signal arm', axis: [0, 0, 1] });

/** The outline's angle out from hanging, in degrees, as the room draws it. */
const outlineAngle = ({ sim }: { sim: Sim }): number => sim.desc.outlines.find((outline) => outline.body === 'signal arm')!.rot[2];

/** The same room as first found, for what a move changed. */
const asFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** How far the arm swung over a move, in degrees, to the right positive. */
const armSwing = ({ sim }: { sim: Sim }): number => armAngle({ sim }) - armAngle({ sim: asFound({ sim }) });

/** The white cell turned end for end in its place: the room's own first two steps, a take and its put. */
const cellTurned: SolutionStep[] = solutionOf(room, 0).slice(0, 2);

/** A place of the holder, as the room's solution puts a piece into a place: the strip's top under its middle. */
const placePoint = ({ sim, place }: { sim: Sim; place: string }): Vec3 => {
  const seat = sim.desc.seats.find((candidate) => candidate.id === place)!;
  const put = cellTurned[1] as { at: Vec3 };
  return [seat.at[0], put.at[1], seat.at[2]];
};

// Where the arm comes to rest after a move, as the first view shows it: leaning to the left (on its stop, as first
// found), hanging plumb (no current), standing out to the right (toward the outline), or over the top onto the far stop.
const ARM = [
  'It leans to the left',
  'It hangs straight down',
  'It stands out to the right',
  'It goes over the top onto a stop',
];
function armOption({ sim }: { sim: Sim }): number {
  const angle = armAngle({ sim });
  if (angle <= -SEEN.degrees) return 0;
  if (Math.abs(angle) < 2.5) return 1;
  if (angle >= 100) return 3;
  return angle >= SEEN.degrees ? 2 : -1;
}

export default defineQuiz({
  room: 'motor-signal',
  fewerFollowVersion: 'The versions differ only in the outline\'s angle (10, 22 or 59 degrees out). Within four actions the arm can only lean on its stop as found (the cell as it lies, alone or with a lamp or a second cell the same way), hang (a place emptied, the switch open, or a second cell set against the first), or stand where one cell turned round holds it (46 degrees, 38 with the rider all the way down): a lamp with a turned cell, or two cells pushing the arm out, takes six actions or more. So only how one turned cell stands the arm against its outline (past it in v0 and v1, short of it in v2) follows the version, besides the goal question.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four places along the arm's swing, none naming the outline, so that the game's habit of marking a goal with one
      // (which the cell-turned question's options name) picks none out: the outline in the first view shows which.
      options: [
        'Bring the signal arm to rest a little way out from hanging',
        'Bring the signal arm to rest well out, but short of level',
        'Bring the signal arm to rest standing straight out level',
        'Bring the signal arm to rest raised up above level',
      ],
      answer: [0, 0, 1],
      witness: 'The first view, and the solve: the orange outline of the arm stands 10 degrees out to the right in v0, 22 in v1, a little way out from hanging, and 59 in v2, well out but short of level. The cell turned round and lamps (and in v1 and v2 more cells, turned) set in place of the blanks bring the arm to rest in it; balloons fall. The goal is "Bring the signal arm to rest in its outline."',
      // The outline, from the room: its angle out from hanging, against level at 90 degrees.
      check: {
        witness: [],
        read: ({ sim }) => bin({ value: outlineAngle({ sim }), edges: [35, 80, 100] }),
      },
    },
    {
      id: 'rack-cells',
      kind: 'perception',
      text: 'How many cells lie in the rack at the right end of the bench?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 1,
      witness: 'The first view, in every version: two white cells with red caps lie in the back two of the rack\'s six cradles, at the bench\'s right end.',
      check: {
        witness: [],
        read: ({ sim }) => sim.desc.seats.filter((seat) => /^rack \d$/.test(seat.id) && /^cell \d$/.test(sim.seated(seat.id) ?? '')).length - 1,
      },
    },
    {
      id: 'switch-click',
      kind: 'wiring',
      text: 'What does one click on the knife switch on the bench do?',
      options: [
        'The signal arm ends hanging straight down',
        'The signal arm ends standing out to the right',
        'The signal arm ends leaning to the left',
        'The lamp lit on the bench goes out',
      ],
      answer: 0,
      witness: 'Click the switch once (one action): its blade lifts off the jaw, the motor loses its current, and the arm, held 10 degrees to the left on its stop by the cell as it lies, swings off the stop to hang plumb. The bench lamp, on its own cell, burns on.',
      check: {
        witness: [{ click: 'switch', times: 1 }],
        read: ({ sim }) => {
          const lampOut = asFound({ sim }).glow('bench lamp') - sim.glow('bench lamp') > 0.3;
          // The lamp out, the arm left as it was; else where the arm ends, as ARM has it (leaning left is as found).
          if (lampOut) return Math.abs(armSwing({ sim })) >= SEEN.degrees ? -1 : 3;
          return [2, 0, 1][armOption({ sim })] ?? -1;
        },
      },
    },
    {
      id: 'rider-click',
      kind: 'wiring',
      // Not "across the top of the arm", which told a reader the bar could only go down; and every option a plain move
      // of the bar or of the arm, so that a slider's habit of moving picks out two of them, not one.
      text: 'What does one click on the dark blue bar on the signal arm do?',
      options: [
        'It slides a step down the arm',
        'It slides a step up the arm',
        'It swings the arm a step to the right',
        'It swings the arm a step to the left',
      ],
      answer: 0,
      witness: 'Click the rider once (one action): it slides 7 cm down the arm, away from the motor, to its next stop; it starts at the top one, so it cannot go up. The arm stays on its stop, held there by the motor, which pushes far harder than the rider weighs.',
      check: {
        witness: [{ click: 'rider', times: 1 }],
        read: ({ sim }) => {
          const fromPivot = ({ state }: { state: Sim }) => length(sub(state.position('rider'), state.position('signal arm')));
          const slid = fromPivot({ state: sim }) - fromPivot({ state: asFound({ sim }) });
          const swing = armSwing({ sim });
          if (Math.abs(swing) >= SEEN.degrees) return Math.abs(slid) >= SEEN.metres ? -1 : swing > 0 ? 2 : 3;
          if (slid >= SEEN.metres) return 0;
          return slid <= -SEEN.metres ? 1 : -1;
        },
      },
    },
    {
      id: 'motor-push',
      kind: 'hidden',
      text: 'As first found, which way does the motor on the post push the signal arm?',
      options: [
        'To the left, holding it on a stop',
        'To the right, holding it out at an angle',
        'To the right, holding it over the top on a stop',
        'Neither way: no current reaches it',
      ],
      answer: 0,
      witness: 'Take the cell out of the holder (one action, the trap the brief names): the circuit breaks and the arm swings off its stop on the left to hang plumb, so the cell as it lies, + to the left, was pushing it left.',
      check: {
        witness: [{ take: 'cell 1' }],
        read: ({ sim }) => {
          // With the current gone the arm hangs plumb: which way it swung there says which way it had been pushed.
          if (armOption({ sim }) !== 1) return -1;
          const swing = armSwing({ sim }), was = armAngle({ sim: asFound({ sim }) });
          if (swing >= SEEN.degrees) return 0;
          if (swing <= -SEEN.degrees) return was >= 100 ? 2 : 1;
          return 3;
        },
      },
    },
    {
      id: 'cell-turned',
      kind: 'intervention',
      // Every option where the arm ends against its outline, so that no one kind of end (standing out, say) is split in
      // two and so singled out; leaning on the stop and hanging are both short of an outline that stands out.
      text: 'If you turn the white cell in the holder end for end, where does the signal arm come to rest?',
      options: [
        'It comes to rest short of its outline',
        'It comes to rest in its outline',
        'It comes to rest past its outline',
      ],
      answer: [2, 2, 0],
      witness: 'Take the cell and put it back end for end, + to the right (two actions, the solution\'s first): the motor now pushes the arm out, and it stands 46 degrees out, past the outline at 10 (v0) and 22 (v1), short of the one at 59 (v2).',
      check: {
        witness: cellTurned,
        read: ({ sim }) => {
          if (goalHolds({ sim })) return 1;
          const angle = armAngle({ sim }), outline = outlineAngle({ sim });
          // Clear of the outline's 2.5 degrees by a margin a frame shows.
          if (angle > outline + 5) return 2;
          return angle < outline - 5 ? 0 : -1;
        },
      },
    },
    {
      id: 'brass-turned',
      kind: 'hidden',
      // Named by where it lies, not as brass: "brass" told a reader it was a dummy, which has no + end to turn.
      text: 'If you turn the right-hand cylinder in the holder end for end, where does the signal arm come to rest?',
      options: ARM,
      answer: 0,
      witness: 'Take the yellow blank at the holder\'s right end and put it back end for end (two actions): the arm drops to hang while the place is empty, and swings back onto its stop on the left when the blank is in again, as before. A blank only carries the current, either way round, where a cell turned drives the arm the other way.',
      check: {
        witness: ({ sim }) => [{ take: 'blank 4' }, { put: 'blank 4', at: placePoint({ sim, place: 'place 4' }), rot: [0, 180, 0] }],
        read: armOption,
      },
    },
    {
      id: 'bench-lamp-out',
      kind: 'hidden',
      text: 'If you lift the lit lamp off the bench, where does the signal arm come to rest?',
      options: ARM,
      answer: 0,
      witness: 'Take the bench lamp from its holder (one action, as every solution does to set it in a place): it goes dark, and the arm stays leaning left on its stop, since the lamp burns from its own cell behind it, apart from the signal\'s circuit.',
      check: { witness: [{ take: 'bench lamp' }], read: armOption },
    },
  ],
});
