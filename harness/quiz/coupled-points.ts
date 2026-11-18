//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Staircase of points' quiz: a ball dropped in a trough on a glass case runs down three yellow blades, each dropping it
// to the next rail or sending it off a long rail to the tray; only all three dipped bring it to the orange box (the cup). The
// crux: one lever throws all three and always sets one against the other two, so the ball must wait on a stop pin (a red
// knob) while the lever is thrown behind it. The versions change which blade stands against the others (middle, bottom,
// top), so what the lever leaves dipped, the ball's way at the top blade and how its run ends with the lower pin up
// follow them.

import { solutionOf } from '../../src/core/builder.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/coupled-points.ts';
import { atStart, defineQuiz, play, turned } from '../quiz.ts';

/** The blades (the room's tongues), top to bottom, as they step down left to right in the first view. */
const BLADES = ['tongue 1', 'tongue 2', 'tongue 3'];

/** The ball taken from the tray and dropped into the trough on the lid where the room's own solution drops it, the
 * same point in every version: two actions. */
const BALL_IN: SolutionStep[] = [
  { take: 'ball' },
  solutionOf(room, 0).find((step) => 'put' in step && step.put === 'ball')!,
];
const HOPPER_AT = (BALL_IN[1] as { at: Vec3 }).at;

/** How steeply a blade falls to the right now, in degrees below the horizontal: its slope as built (its part's
 * own turn in the body) plus how far the body has turned on its hub since. About 35 dipped, 6 lying in line. */
const bladeFall = ({ sim, blade }: { sim: Sim; blade: string }): number => {
  const built = sim.desc.bodies.find((body) => body.id === blade)!.parts[0].rot?.[2] ?? 0;
  return -(built + turned({ sim, body: blade, axis: [0, 0, 1] }));
};
/** Whether a blade is dipped (steeply down, dropping the ball to the rail below), split halfway between 6 and 35. */
const dipped = ({ sim, blade }: { sim: Sim; blade: string }): boolean => bladeFall({ sim, blade }) > 20;

/**
 * Where the ball goes when dropped into the trough on a fresh room, after the moves `before` (none: the room as first
 * found), as a play's frames follow it: its place at each step from the drop for up to 15 s (a check's witness is played
 * through to rest before its read, which keeps no path). The ball spilt to the tray creeps along its front lip, so it may
 * never be at rest.
 */
function ballTrack({ desc, before = [] }: { desc: RoomDesc; before?: SolutionStep[] }): Vec3[] {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [...before, BALL_IN[0]] });
  if (!sim.place(HOPPER_AT).ok) throw new Error('the trough refused the ball');
  const droppedAt = sim.time, track: Vec3[] = [];
  while (sim.time - droppedAt < 15) {
    sim.step();
    track.push(sim.position('ball'));
    if (sim.time - droppedAt > 1 && sim.atRest()) break;
  }
  return track;
}

// No side for the long rail: "to the right" would say which way the bar slides (lever-bar) and which side the lever
// stands (lever-side).
const AT_TOP_BLADE = ['It drops down onto the rail below it', 'It runs on along the long rail', 'It stops against the blade and stays there'];
/** What the ball did at the top blade: where it was once it had gone 30 cm past the blade's hub, on the long rail level
 * with the hub (within a few cm) or a step (19 cm) lower; or, never past, stopped there. */
function atTopBladeOption({ desc }: { desc: RoomDesc }): number {
  const hub = atStart({ sim: new Sim(desc) }).position(BLADES[0]);
  const track = ballTrack({ desc });
  const past = track.find((at) => at[0] > hub[0] + 0.3);
  if (past) return past[1] > hub[1] - 0.07 ? 1 : 0;
  const end = track[track.length - 1];
  return Math.abs(end[0] - hub[0]) < 0.25 ? 2 : -1;
}

// The three long rails a spilt ball can run off and the stop at the lower pin, and no tray: the ball spilt at the top
// blade (v2) and the one spilt at the middle blade (v0) both end in the tray, which as one option would let "the first
// try fails" pick the right one blind (lower-knob-ball).
const RUN_END = [
  'It runs off the end of the long top rail',
  'It runs off the end of the long middle rail',
  'It runs off the end of the short rail over the orange box',
  'It stops on the rail just short of the bottom blade',
];
const LOWER_PIN_UP: SolutionStep = { click: 'lower pin', times: 1 };
/** The long rails' fall to the chute, as the room builds them: 6 degrees, a blade's lying in line. */
const RAIL_FALL = Math.tan((6 * Math.PI) / 180);
/** How the ball's run ended, the lower pin lifted before it went in: held on the rail a hand's width short of the
 * bottom blade's hub, where the lower pin stands (a held ball sits 11 cm short of its hub and 5 cm above it); or run off
 * one of the long rails, told by its height as it went by a point 30 cm past the bottom blade's hub, where all three run
 * on to the chute a step (15 cm) apart, each on the line of its blade's hub falling 6 degrees, the ball 3.5 cm above. */
function runEndOption({ sim }: { sim: Sim }): number {
  const ball = sim.position('ball'), hubs = BLADES.map((blade) => sim.position(blade));
  const shortOfBottom = hubs[2][0] - ball[0];
  if (shortOfBottom > 0.05 && shortOfBottom < 0.2 && Math.abs(ball[1] - hubs[2][1] - 0.05) < 0.04) return 3;
  const past = ballTrack({ desc: sim.desc, before: [LOWER_PIN_UP] }).find((at) => at[0] > hubs[2][0] + 0.3);
  if (!past) return -1;
  const off = hubs.map((hub) => Math.abs(past[1] - (hub[1] - (past[0] - hub[0]) * RAIL_FALL + 0.035)));
  const nearest = off.indexOf(Math.min(...off));
  return off[nearest] < 0.05 ? nearest : -1;
}

export default defineQuiz({
  room: 'coupled-points',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The four places the ball comes to rest: the cup, the tray, and the middle and bottom rails, where the stop pins
      // hold it. Not the trough, which the other questions name as where the ball goes in, nor the ends of the long
      // rails, which lower-knob-ball names as where a spilt ball runs off (reaching one reads as too easy blind).
      options: [
        'Get the ball into the orange box inside the case',
        'Get the ball into the green tray in front of the case',
        'Get the ball to stop on the middle rail inside the case',
        'Get the ball to stop on the bottom rail inside the case',
      ],
      answer: 0,
      witness: 'The solve: the ball held on a stop pin while the lever is thrown behind it, then let go, comes down past all three blades dipped into the orange box (the cup) under the bottom blade. The goal is "Send the ball into the cup behind the glass." The ball starts in the tray and every spill ends there, and held on the middle rail (the upper pin) or the bottom rail (the lower pin) it solves nothing.',
    },
    {
      id: 'lever-side',
      kind: 'perception',
      text: 'Where does the lever stand, as you first face the glass case?',
      options: ['Beside the case, on its right', 'Beside the case, on its left', 'In front of the case, below the glass', 'On top of the case, by the trough'],
      answer: 0,
      witness: 'The first view, in every version: a tall green lever on a bracket beside the case\'s right side, leaning right, its short arm down to the bar along the foot of the glass.',
      // The player faces the room's -z, so the right is more x: the lever stands past the cabinet's right side.
      check: {
        witness: [],
        read: ({ sim }) => {
          const lever = sim.position('lever'), cabinet = sim.bounds('tray');
          if (lever[0] > cabinet.max[0]) return 0;
          if (lever[0] < cabinet.min[0]) return 1;
          return lever[1] > sim.bounds('case').max[1] ? 3 : 2;
        },
      },
    },
    {
      id: 'lever-dips',
      kind: 'wiring',
      text: 'If you click the lever over to its other side, which of the three yellow blades behind the glass are then tilted steeply down?',
      options: ['Only the top one', 'Only the middle one', 'Only the bottom one', 'All three of them'],
      answer: [1, 2, 0],
      witness: 'One click of the lever (one action; as first found it goes only one way, over to the left): its bar slides and all three blades turn, the two dipped rising in line with their rails and the one in line dipping, so only the middle dips in v0, only the bottom in v1, only the top in v2.',
      check: {
        witness: [{ click: 'lever', times: 1 }],
        read: ({ sim }) => {
          const down = BLADES.map((blade) => dipped({ sim, blade }));
          const count = down.filter(Boolean).length;
          if (count === 3) return 3;
          return count === 1 ? down.indexOf(true) : -1;
        },
      },
    },
    {
      id: 'lever-bar',
      kind: 'intervention',
      text: 'If you click the lever over to its other side, what does the long bar along the foot of the glass do?',
      options: ['It slides to the right', 'It slides to the left', 'It lifts straight up', 'It stays where it is'],
      answer: 0,
      witness: 'One click of the lever (one action): the handle swings over to the left and its short arm, below the pivot, pushes the bar 15 cm to the right, its brass blocks moving under the rods that turn the blades.',
      check: {
        witness: [{ click: 'lever', times: 1 }],
        read: ({ sim }) => {
          const was = atStart({ sim: new Sim(sim.desc) }).position('cam bar'), now = sim.position('cam bar');
          if (now[0] - was[0] > 0.03) return 0;
          if (now[0] - was[0] < -0.03) return 1;
          return now[1] - was[1] > 0.03 ? 2 : 3;
        },
      },
    },
    {
      id: 'ball-at-top-blade',
      kind: 'intervention',
      // No side for the trough: "top left" would say the lever stands on the right (lever-side).
      text: 'If you drop the ball into the trough, what does it do when it reaches the top yellow blade?',
      options: AT_TOP_BLADE,
      answer: [0, 0, 1],
      witness: 'Take the ball from the tray and drop it into the trough (two actions): it rolls down the top rail to the top blade, which is dipped in v0 and v1 and drops it onto the next rail, and lies in line in v2 and sends it on along the long top rail; a frame 2.5 s on shows it there, on the long top rail or a step lower. It spills to the tray in every version.',
      check: {
        witness: BALL_IN,
        read: ({ sim }) => atTopBladeOption({ desc: sim.desc }),
      },
    },
    {
      id: 'lower-knob-ball',
      kind: 'hidden',
      text: 'If you click the lower red knob, then drop the ball into the trough, how does the ball\'s run end?',
      options: RUN_END,
      answer: [1, 3, 0],
      witness: 'Click the lower of the two red knobs, just left of the bottom blade (its pin rises through the bottom rail), then take the ball and drop it in (three actions, the first three of v1\'s solution). In v1 the top two blades are dipped and the ball comes down to the bottom rail and waits against the pin; in v0 the middle blade lies in line and sends it off along the long middle rail, in v2 the top blade along the long top rail, and it runs off that rail\'s end down the chute to the tray before it reaches the pin.',
      check: {
        witness: [LOWER_PIN_UP, ...BALL_IN],
        read: runEndOption,
      },
    },
  ],
});
