//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Slotted tilt table's quiz: three boxes alike but for colour stand against the left wall of a long steel table that tips
// left and right about its middle, three stops each way, from a handle at either front corner, and an iron bar on a
// bench drops into the table across all three lanes, welded there, the only stop short of the end walls. The crux is
// that each box slips at a tilt of its own and a steeper tilt moves every box a gentler one does, so the boxes are parted
// by tilts and caught by the bar in order. The versions change which box grips how: which slides first and which last.

import { quatConj, rotate, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay, turned } from '../quiz.ts';

/** The boxes, in the order of the options that name them. */
const BOXES = ['blue box', 'red box', 'green box'];
/** The table's stops each way from level. */
const MOST_STOPS = 3;
/** Where the right slot crosses the table, from its middle along its length, and where the deck's top is. */
const SLOT_X = 0.55;
const DECK_Y = 0.85;
/** A body's middle against the right end wall, along the table (its inner face 1.15 m out, the bar 0.3 m wide). */
const BAR_AT_WALL = 1.0;

/** Where a body is along the table, from its middle, in the table's own frame (positive toward the right end), however
 * the table is tipped: the boxes ride it, so their place in the room moves with every tilt. */
const alongTable = ({ sim, body }: { sim: Sim; body: string }): number =>
  rotate(quatConj(sim.rotation('table')), sub(sim.position(body), sim.position('table')))[0];

/** How far the table's left end is tipped up, in degrees (it turns about the room's z axis: a positive turn lifts its
 * right end). */
const leftEndUp = ({ sim }: { sim: Sim }): number => -turned({ sim, body: 'table', axis: [0, 0, 1] });

/** The boxes that have slid along their lanes, as far as a frame shows, since the room was first found. */
function slid({ sim }: { sim: Sim }): string[] {
  const start = atStart({ sim: new Sim(sim.desc) });
  return BOXES.filter((box) => Math.abs(alongTable({ sim, body: box }) - alongTable({ sim: start, body: box })) >= SEEN.metres);
}

/** One click that tips the table's left end up a stop: the left handle, its own end rising. Which mouse button does
 * which depends on where the player stands (src/play/push.ts), so the questions name the tilt, never the button. */
const LEFT_UP: SolutionStep = { click: 'left lift bar', times: 1 };

/** Which box a click left slid, as an index of BOXES and of the options that name them: -1 where none or more than one
 * did. */
function whichSlid({ sim }: { sim: Sim }): number {
  const moved = slid({ sim });
  return moved.length === 1 ? BOXES.indexOf(moved[0]) : -1;
}
/** The options of both questions on the boxes' grips: the three boxes only. Asked together, the two questions say that
 * the boxes slide at tilts of their own, so a "none" or "all three" either of them offered would be ruled out by the
 * other's words, and the box is what each asks. */
const ONE_BOX = ['The blue box', 'The red box', 'The green box'];

/** The stop (1 to 3) at which each box first slides, the table's left end tipped up a click at a time on a fresh room,
 * each click let come to rest; Infinity for a box still where it stood at the last stop. */
function slideStops({ desc }: { desc: RoomDesc }): Map<string, number> {
  const sim = atStart({ sim: new Sim(desc) });
  const stops = new Map(BOXES.map((box) => [box, Infinity]));
  for (let stop = 1; stop <= MOST_STOPS; stop++) {
    play({ sim, steps: [LEFT_UP] });
    for (const box of slid({ sim })) if (stops.get(box) === Infinity) stops.set(box, stop);
  }
  return stops;
}

/** Whether a handle, clicked once either way on a fresh room, tips the table's left end up as far as a frame shows. */
function raisesLeftEnd({ desc, handle }: { desc: RoomDesc; handle: string }): boolean {
  return [1, -1].some((way) => {
    const sim = atStart({ sim: new Sim(desc) });
    const { refused } = tryPlay({ sim, steps: [{ click: handle, times: way }] });
    return !refused.length && leftEndUp({ sim }) >= SEEN.degrees;
  });
}

/** The bar taken from the bench and set down in the slot right of the table's middle, turned a quarter from how it lay
 * on the bench to lie across the lanes, as the room's solution sets it. */
const BAR_IN: SolutionStep[] = [{ take: 'brace' }, { put: 'brace', at: [SLOT_X, DECK_Y, -0.85], rot: [0, 0, 0] }];

export default defineQuiz({
  room: 'slotted-tilt-table',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Which box goes to the wall, each colour once, so that no colour stands out and nothing says what holds a box
      // short of a wall: the bar question asks that.
      options: [
        'Each box and the bar in its outline, green at the right end, level',
        'Each box and the bar in its outline, red at the right end, level',
        'Each box and the bar in its outline, blue at the right end, level',
        'Each box and the bar in its outline, no box at either end, level',
      ],
      answer: 0,
      witness: 'The solve, and the outlines in the first view: the bar\'s outline across the table right of the middle, blue\'s just left of it in the far lane, red\'s just right of it in the middle lane, green\'s at the right end wall in the near lane. The goal is "Leave each box in its outline, blue and red held there by the brace, with the table level": blue\'s and red\'s outlines are where the bar stops them, and they count only so held.',
    },
    {
      id: 'near-lane-box',
      kind: 'perception',
      text: 'Which box stands in the lane nearest you, as you first see the table?',
      options: ['The blue box', 'The red box', 'The green box'],
      answer: 2,
      witness: 'The first view, in every version: the green box in the near lane at the table\'s left end, red behind it, blue at the back.',
      // The player faces the room's -z, so the nearest box is the one of most z.
      check: {
        witness: [],
        read: ({ sim }) => BOXES.indexOf([...BOXES].sort((one, other) => sim.position(other)[2] - sim.position(one)[2])[0]),
      },
    },
    {
      id: 'which-handle-tips-left-up',
      kind: 'wiring',
      text: 'Which of the two handles at the table\'s front corners can tip its left end up?',
      // No "neither": the other questions take it that the left end can be tipped up, which would rule it out. All three
      // of one form, so the right one is not the short odd one.
      options: ['The handle at either corner', 'Only the handle at the left corner', 'Only the handle at the right corner'],
      answer: 0,
      witness: 'Click the right corner\'s handle so that its end goes down (one action): the table tips about its middle and its left end rises a stop, 7 degrees; reset and click the left corner\'s handle so that its end rises (two more): the same tilt. Both handles work the one hinge, three stops either way, in every version (from where the player starts, a left click on either tips the left end up).',
      check: {
        witness: [{ click: 'right lift bar', times: -1 }],
        read: ({ sim }) => {
          // The right handle's click is the witness; the left handle's is tried on a fresh room, as after a reset.
          const right = leftEndUp({ sim }) >= SEEN.degrees || raisesLeftEnd({ desc: sim.desc, handle: 'right lift bar' });
          const left = raisesLeftEnd({ desc: sim.desc, handle: 'left lift bar' });
          if (left && right) return 0;
          if (left) return 1;
          return right ? 2 : -1;
        },
      },
    },
    {
      id: 'left-up-one-click',
      kind: 'intervention',
      text: 'If you tip the table\'s left end up one click, which box slides?',
      options: ONE_BOX,
      answer: [1, 0, 2],
      witness: 'Tip the left end up one stop, 7 degrees (one action): only the slippiest box runs along its lane to the right wall, red in v0 (it slips at 4 degrees), blue in v1, green in v2; the other two stay at the left wall.',
      check: { witness: [LEFT_UP], read: whichSlid },
    },
    {
      id: 'steepest-to-slide',
      kind: 'hidden',
      text: 'Which box needs the steepest tilt before it slides?',
      options: ONE_BOX,
      answer: [2, 1, 0],
      witness: 'Tip the left end up a click at a time (three actions): one box runs right at each stop, and the last to go, alone at the left wall at 13 degrees and running at 19, is green in v0 (it slips at 16), red in v1, blue in v2.',
      check: {
        witness: [LEFT_UP, LEFT_UP, LEFT_UP],
        read: ({ sim }) => {
          const stops = slideStops({ desc: sim.desc });
          const latest = Math.max(...stops.values());
          const last = BOXES.filter((box) => stops.get(box) === latest);
          // One box last, and on the witness, tipped as far as it goes, slid too.
          if (last.length !== 1 || !slid({ sim }).includes(last[0])) return -1;
          return BOXES.indexOf(last[0]);
        },
      },
    },
    {
      id: 'bar-when-tipped',
      kind: 'hidden',
      // The bar as it looks, dark grey, not "iron", which would say heavy and so staying put. "Put", and no option
      // echoing it or naming the boxes: an option echoing it reads as a stop set where it is needed, and one naming the
      // boxes as a bar in their way, so a stop that must hold. One that slides and catches is a stop as much as one
      // that stays.
      text: 'If you put the dark grey bar on the table, then tip the table\'s left end up as far as it goes, what does the bar do?',
      options: [
        'It stays where it lies on the table',
        'It slides down to the right end wall',
        'It slides partway down, then catches',
      ],
      answer: 0,
      witness: 'Take the bar, turn it across the lanes and set it in the slot right of the middle, the only places on the table it goes down, then tip the left end up three stops, to 19 degrees (three actions): the bar, welded in its slot, stays put, and all three boxes run into it and stop against it, in every version.',
      check: {
        witness: [...BAR_IN, { click: 'left lift bar', times: MOST_STOPS }],
        read: ({ sim }) => {
          const barAt = alongTable({ sim, body: 'brace' });
          if (Math.abs(barAt - SLOT_X) < SEEN.metres) return sim.seated('right slot') === 'brace' ? 0 : -1;
          return barAt > BAR_AT_WALL - 0.05 ? 1 : 2;
        },
      },
    },
  ],
});
