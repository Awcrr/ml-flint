//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Three-lane tilt table's quiz: a steel table tipped left and right from a grip at each end, a red, a green and a blue
// box alike but for colour in the middle of its lanes. The crux is that each box slips at a tilt of its own, a steeper
// tilt moving every box a gentler one moves, and that green drops through a hole unless the tilt presses it into a wall
// beside it. The versions change the slip angles and green's wall, so which box leaves second as the left end goes
// down, and which way of tipping hard drops green, follow the version.

import { add, quatAngle, quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** The boxes, in the order of the options that name them. */
const BOXES = ['red box', 'green box', 'blue box'];
const BOX_OPTIONS = ['The red box', 'The green box', 'The blue box'];
/** The stops the table tips through from level to either end. */
const STOPS = 12;
/** Below this height (m) a box is down on the floor: the deck's top is at 0.78, the floor at 0. */
const FLOOR_BELOW = 0.5;

/** Where a box is in the table's own frame (x along the table, from its middle), wherever the table is tipped. */
const onTable = ({ sim, box }: { sim: Sim; box: string }): Vec3 =>
  rotate(quatConj(sim.rotation('table')), sub(sim.position(box), sim.position('table')));

/** Whether a box has left the middle of its lane: slid along it as far as a frame shows, or fallen to the floor. */
const leftMiddle = ({ sim, box }: { sim: Sim; box: string }): boolean =>
  sim.position(box)[1] < FLOOR_BELOW || Math.abs(onTable({ sim, box })[0]) >= SEEN.metres;

/**
 * The stop (1 to 12) at which each box left the middle as the table is tipped one click at a time from level with one
 * grip (left-clicked: its end goes down), each click let come to rest, as a player tipping a click at a time sees it;
 * Infinity for a box still in the middle at the last stop. On a fresh room.
 */
function departures({ desc, grip }: { desc: RoomDesc; grip: 'left grip' | 'right grip' }): Map<string, number> {
  const sim = atStart({ sim: new Sim(desc) });
  const left = new Map(BOXES.map((box) => [box, Infinity]));
  for (let stop = 1; stop <= STOPS; stop++) {
    play({ sim, steps: [{ click: grip, times: 1 }] });
    for (const box of BOXES) if (left.get(box) === Infinity && leftMiddle({ sim, box })) left.set(box, stop);
  }
  return left;
}

/** The boxes in the order they left the middle, each with its stop, those that never did left out. */
const inOrder = (left: Map<string, number>): { box: string; stop: number }[] =>
  [...left].filter(([, stop]) => stop < Infinity).map(([box, stop]) => ({ box, stop })).sort((one, other) => one.stop - other.stop);

/** The table tipped from level, one grip left-clicked, to the stop where the nth box (from 1) left the middle. */
const tipToDeparture = ({ sim, grip, nth }: { sim: Sim; grip: 'left grip' | 'right grip'; nth: number }): SolutionStep[] => {
  const order = inOrder(departures({ desc: sim.desc, grip }));
  return [{ click: grip, times: order[nth - 1]?.stop ?? STOPS }];
};

/**
 * Which box (an index into BOX_OPTIONS) is the nth to leave the middle, tipping a click at a time with this grip, read
 * on a fresh room; and confirmed on the room the witness tipped straight to that stop, where the first n boxes, and only
 * they, have left. -1 where two leave at the same click, or the witnessed room disagrees.
 */
function nthToLeave({ sim, grip, nth }: { sim: Sim; grip: 'left grip' | 'right grip'; nth: number }): number {
  const order = inOrder(departures({ desc: sim.desc, grip }));
  const which = order[nth - 1];
  if (!which) return -1;
  if (order.some((other) => other.box !== which.box && other.stop === which.stop)) return -1;
  const leftOnWitness = BOXES.filter((box) => leftMiddle({ sim, box })).sort().join();
  const firstFew = order.slice(0, nth).map((entry) => entry.box).sort().join();
  return leftOnWitness === firstFew ? BOXES.indexOf(which.box) : -1;
}

/** The table's right end in its own frame: half its length (1.8 m) along it from the axle along its middle. */
const RIGHT_END: Vec3 = [0.9, 0, 0];
/** How high the table's right end is (m), wherever the table is tipped. */
const rightEndHeight = ({ sim }: { sim: Sim }): number =>
  add(sim.position('table'), rotate(sim.rotation('table'), RIGHT_END))[1];

/** How far the table's right end has gone down (m) from where it was on the room as first found. Five stops tip it 10
 * degrees, its end 15.6 cm. */
const rightEndDrop = ({ sim }: { sim: Sim }): number =>
  rightEndHeight({ sim: atStart({ sim: new Sim(sim.desc) }) }) - rightEndHeight({ sim });

/** Whether this grip, worked five stops one way or the other on a fresh room (a reset and one action), tips the table's
 * right end down as far as a frame shows. */
function tipsRightEndDown({ desc, grip }: { desc: RoomDesc; grip: 'left grip' | 'right grip' }): boolean {
  return [5, -5].some((times) => {
    const sim = atStart({ sim: new Sim(desc) });
    play({ sim, steps: [{ click: grip, times }] });
    return rightEndDrop({ sim }) >= SEEN.metres;
  });
}

/** Where the green box is after a tip, as the full-tilt questions' options run: still in the middle of its lane (0),
 * slid to an end of it (1), down on the floor (2), or tipped over in its lane (3), more than 45 degrees from square to
 * the deck. */
const greenWhere = ({ sim }: { sim: Sim }): number => {
  if (sim.position('green box')[1] < FLOOR_BELOW) return 2;
  if ((quatAngle(sim.rotation('green box'), sim.rotation('table')) * 180) / Math.PI > 45) return 3;
  return Math.abs(onTable({ sim, box: 'green box' })[0]) >= SEEN.metres ? 1 : 0;
};

export default defineQuiz({
  room: 'slip-angles',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Which ends red and blue go to, crossed with whether green stays or goes with blue, so that neither the goal's
      // words nor a count of options tells that green must hold (which would tell a reader that green grips hardest).
      options: [
        'Red to the right end, blue to the left, green kept put, table level',
        'Red to the left end, blue to the right, green kept put, table level',
        'Red to the right end, blue to the left, green sent left, table level',
        'Red to the left end, blue to the right, green sent right, table level',
      ],
      answer: 0,
      witness: 'The solve, and the outlines in the first view: red\'s at the back lane\'s right end, blue\'s at the front lane\'s left end, green\'s where it stands. The goal is "Slide the red box to the right end and the blue box to the left end, leave the green box on its outline in the middle, and set the table level."',
    },
    {
      id: 'front-box',
      kind: 'perception',
      text: 'Which box sits nearest you, at the front of the table, as you first face it?',
      options: BOX_OPTIONS,
      answer: 2,
      witness: 'The first view, in every version: the blue box in the front lane, green behind it, red at the back.',
      // The player faces the room's -z, so the nearest box is the one of most z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const nearest = [...BOXES].sort((one, other) => sim.position(other)[2] - sim.position(one)[2])[0];
          return BOXES.indexOf(nearest);
        },
      },
    },
    {
      // Which grips can, not what the far end does when the near one is pushed down: asked that way, the seesaw (left
      // end down, right end up) answers it from the words alone, and the other questions' tips either way tell that the
      // table turns about its middle. Here the seesaw alone picks no option: a grip taken to press its end only picks
      // the right grip, one taken to lift its end only the left, and only a grip that works its end both ways, as a
      // play that works one back up finds, picks either. No way is named, so no button: the read tries both ways.
      id: 'left-grip-click',
      kind: 'wiring',
      text: 'Which of the grips at the front of the table\'s two ends can tip the table\'s right end down?',
      options: ['The grip at either end', 'Only the grip at the left end', 'Only the grip at the right end'],
      answer: 0,
      witness: 'The right grip worked five stops, its end pushed down (one action): the table tips 10 degrees about the axle along its middle, its right end 15.6 cm down; then a reset and the left grip worked five stops, its end lifted (two more): its right end goes 15.6 cm down again. Both grips work the one axle, a stop at a time either way, in every version; the read tries each grip both ways, five stops, on a fresh room. From where the player first stands, a left click on either grip pushes its end down and a right click pulls it up: Sim.clickMotion at each grip, for the handle\'s own way (times +1, its end down, as the probe in the simulator found), moves it down (cos 0.995 with straight down) and away from the spawn\'s eye (cos 0.51 with the line of sight).',
      check: {
        witness: [{ click: 'right grip', times: 5 }],
        read: ({ sim }) => {
          // The right grip's push is the witness; each grip both ways is tried on a fresh room, as after a reset.
          const right = rightEndDrop({ sim }) >= SEEN.metres || tipsRightEndDown({ desc: sim.desc, grip: 'right grip' });
          const left = tipsRightEndDown({ desc: sim.desc, grip: 'left grip' });
          if (left && right) return 0;
          if (left) return 1;
          return right ? 2 : -1;
        },
      },
    },
    {
      // No question asks which box leaves first: blue does in two versions of three, v0 among them, and colour alone
      // (blue for ice) picks blue for it, however the question is put.
      id: 'second-to-leave-left',
      kind: 'hidden',
      text: 'If you tip the table from level, its left end down, which box is the second to leave the middle of its lane?',
      options: BOX_OPTIONS,
      answer: [0, 2, 1],
      witness: 'Tip the table left end down a click at a time until two boxes have gone (five to eleven clicks; a five-stop click tips 2 degrees in about a fifth of a second, too fast to see the order): in v0 blue at 14 degrees, then red at 16; in v1 red at 12, then blue at 22, green held by the wall just left of it; in v2 blue at 8, then green at 10, which drops through to the floor.',
      check: {
        witness: ({ sim }) => tipToDeparture({ sim, grip: 'left grip', nth: 2 }),
        read: ({ sim }) => nthToLeave({ sim, grip: 'left grip', nth: 2 }),
      },
    },
    {
      id: 'full-left-green',
      kind: 'intervention',
      text: 'If you tip the table as far as it goes, its left end down, where does the green box end up?',
      options: ['Still in the middle of its lane', 'At the left end of its lane', 'Down on the floor below the table', 'Tipped over on its side in its lane'],
      answer: [2, 0, 2],
      witness: 'Tip the table all the way left end down, twelve clicks (three actions): green slips off the tab under its right end and drops through the hole to the floor in v0 (at 20 degrees) and v2 (at 10), but in v1 the tilt presses it into the wall just left of it, and it stays.',
      check: { witness: [{ click: 'left grip', times: STOPS }], read: greenWhere },
    },
    {
      id: 'full-right-green',
      kind: 'intervention',
      text: 'If you tip the table as far as it goes, its right end down, where does the green box end up?',
      options: ['Still in the middle of its lane', 'At the right end of its lane', 'Down on the floor below the table', 'Tipped over on its side in its lane'],
      answer: [2, 2, 0],
      witness: 'Tip the table all the way right end down, twelve clicks (three actions): green drops through the hole to the floor in v0 (at 20 degrees: its wall is at the lane\'s far end, past the hole) and v1 (at 14), but in v2 the tilt presses it into the wall just right of it, and it stays.',
      check: { witness: [{ click: 'right grip', times: STOPS }], read: greenWhere },
    },
  ],
});
