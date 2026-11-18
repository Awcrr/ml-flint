//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Timber deck and ram's quiz: a heavy deck on two sills under a level outline, a ram on a carriage clicked from one
// sill's slot to the other, and two short steep (orange) and two long shallow (yellow) wedges on a table. The crux: a
// steep wedge lifts its end only in the ram's last clicks and is squeezed out once the ram draws back, a shallow one
// lifts a little each click and stays; and the ram, while out, holds the carriage. The versions change which sill stands
// lower (neither, the right, the left), so which end lies lower and how high a long wedge brings the left end follow it.

import { boundPoints } from '../../src/core/bounds.ts';
import { add, quatFromEuler, rotate } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, play, type Motion } from '../quiz.ts';

/** The deck's size as the room builds it (its first part, the plank box): length, thickness, depth. */
const deckSize = ({ sim }: { sim: Sim }): [number, number, number] => {
  const shape = sim.desc.bodies.find((body) => body.id === 'deck')!.parts[0].shape;
  if (shape.kind !== 'box') throw new Error('the deck is no box');
  return shape.size;
};

/**
 * How far the top of the deck's end on one side (-1 the left, 1 the right, as the player faces it) stands above the top
 * of the outline's same end, in centimetres: below it is negative. The outline is level, as the room builds it.
 */
function endAboveOutline({ sim, side }: { sim: Sim; side: -1 | 1 }): number {
  const [length, thickness] = deckSize({ sim });
  const outline = sim.desc.outlines.find((candidate) => candidate.body === 'deck')!;
  const corner = add(sim.position('deck'), rotate(sim.rotation('deck'), [(side * length) / 2, thickness / 2, 0]));
  return (corner[1] - (outline.at[1] + thickness / 2)) * 100;
}

/** The slot in front of the ram: the one of the two sills' seats nearest the carriage along the rail. */
const slotInFront = ({ sim }: { sim: Sim }) => {
  const carriage = sim.position('carriage')[0];
  return sim.desc.seats.reduce((best, seat) => (Math.abs(seat.at[0] - carriage) < Math.abs(best.at[0] - carriage) ? seat : best));
};

/** A wedge taken from the table and set in the slot in front of the ram, then the ram clicked forward so many times
 * (five a Shift-click): three actions for five clicks, four for ten. */
const driveIn = ({ sim, wedge, clicks }: { sim: Sim; wedge: string; clicks: number }): SolutionStep[] => [
  { take: wedge }, { put: wedge, at: slotInFront({ sim }).at }, { click: 'ram', times: clicks },
];

/**
 * How far a wedge's thin end lies in front of the deck's front edge, in metres (behind it is negative): the thin end is
 * the point of the wedge nearest the back of the room, the way the ram drives it, and the deck's front edge faces the
 * ram. The deck turns only about the room's front-to-back axis, so its edges keep their places front to back.
 */
function thinEndBeforeDeck({ sim, wedge }: { sim: Sim; wedge: string }): number {
  const body = sim.desc.bodies.find((candidate) => candidate.id === wedge)!;
  const local = body.parts.flatMap((wedgePart) => boundPoints(wedgePart.shape).map((point) => add(wedgePart.at, rotate(quatFromEuler(wedgePart.rot), point))));
  const thinEnd = Math.min(...local.map((point) => add(sim.position(wedge), rotate(sim.rotation(wedge), point))[2]));
  const [, , depth] = deckSize({ sim });
  return thinEnd - (sim.position('deck')[2] + depth / 2);
}

// Where five clicks of the ram (one Shift-click) take a wedge set in front of it, asked of each kind in the same words,
// so that neither the words nor "a wedge must travel before it bites" tells which kind is the one still short: the
// first view does, by their lengths. Five clicks take a wedge 19 cm on, so a short one's thin end stops 14 cm short of
// the deck's front edge and a long one's goes 19 cm in under it; the edges between the options lie 3 cm off the deck's
// front and back edges.
const WEDGE_AFTER_FIVE = [
  'It slides along, still short of the deck',
  'It slides in under the deck\'s front edge',
  'It slides right under the deck and out behind',
  'It stays where it was set, the ram short of it',
];
const FIVE_CLICKS = 5;
const wedgeAfterFive = ({ sim, motion, wedge }: { sim: Sim; motion: Motion; wedge: string }): number => {
  if (motion.get(wedge)!.metres < SEEN.metres) return 3;
  const before = thinEndBeforeDeck({ sim, wedge });
  if (before > 0.03) return 0;
  return before < -(deckSize({ sim })[2] + 0.03) ? 2 : 1;
};

/**
 * The most the carriage runs from where it began over a click on it, in metres, on a fresh room watched step by step
 * for 6 s: a carriage that ran across and back rests where it began, which a witness played through to rest cannot tell
 * from one that never moved.
 */
function carriageFarthest({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startX = sim.position('carriage')[0];
  if (!sim.click(sim.handle('carriage').id, 1, 1).ok) return 0;
  const clickedAt = sim.time;
  let farthest = 0;
  while (sim.time - clickedAt < 6) {
    sim.step();
    farthest = Math.max(farthest, Math.abs(sim.position('carriage')[0] - startX));
  }
  return farthest;
}

/** Whether a click on the carriage leaves it where it is (it moves less than SEEN) after some moves, on a fresh room. */
function carriageHeldAfter({ desc, moves }: { desc: RoomDesc; moves: ({ sim }: { sim: Sim }) => SolutionStep[] }): boolean {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: moves({ sim }) });
  return play({ sim, steps: [{ click: 'carriage', times: 1 }] }).get('carriage')!.metres < SEEN.metres;
}

const LONG_WEDGE = 'shallow wedge 1', SHORT_WEDGE = 'steep wedge 1';

export default defineQuiz({
  room: 'wedges-that-stay',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises the whole deck level into its outline, since another question names the outline at the
      // deck's end, and so "the whole deck, level, into its outline" would be picked from among options that raise one
      // end or go to the posts; they differ in what else it wants, which the solve shows: the balloons fall as the
      // deck comes into its outline on two wedges, a yellow one among them, the ram still pressing the last, and two
      // wedges left on the table.
      options: [
        'Raise the deck level into its outline, and leave it there',
        'Raise the deck level into its outline, then draw the ram back',
        'Raise the deck level into its outline, on the two orange wedges',
        'Raise the deck level into its outline, on all four wedges',
      ],
      answer: 0,
      witness: 'The solve: the room is solved a second after the deck comes level into its outline on two wedges, one under each end, with the ram still out against the last one driven in (at a leaning deck\'s low end it must stay there, or the steep wedge is squeezed out) and two wedges left on the table. The goal is "Raise the deck level into its outline."',
    },
    {
      id: 'wedges-where',
      kind: 'perception',
      text: 'Where do the wedges lie as you first see the room?',
      options: ['On a table to the right of the deck', 'On a table to the left of the deck', 'On the floor in front of the deck', 'On top of the deck itself'],
      answer: 0,
      witness: 'The first view, in every version: two short orange wedges and two long yellow ones on a table to the right of the deck.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const deck = sim.position('deck'), [length] = deckSize({ sim });
          const wedges = sim.desc.bodies.filter((body) => body.id.includes('wedge')).map((body) => sim.position(body.id));
          const off = wedges.map((at) => at[0] - deck[0]);
          if (wedges.every((at) => at[1] > deck[1] + 0.15) && off.every((x) => x > length / 2)) return 0;
          if (wedges.every((at) => at[1] > deck[1] + 0.15) && off.every((x) => x < -length / 2)) return 1;
          if (wedges.every((at) => at[1] < 0.15 && at[2] > deck[2])) return 2;
          return off.every((x) => Math.abs(x) < length / 2) ? 3 : -1;
        },
      },
    },
    {
      id: 'carriage-click',
      kind: 'wiring',
      text: 'What does one click on the carriage do, as first found?',
      // Two by two: to the deck's other end or the rail's, and stopping there or coming back, so that neither "a carriage
      // shuttles to the far end" nor "a click takes it from one end stop to the other", either of which fits the right
      // one, picks out one, and no option shares more with the rest than another does; and none leaves
      // it standing, which carriage-held's words rule out.
      options: [
        'It runs to the deck\'s other end, and stops',
        'It runs to the deck\'s other end, and back',
        'It runs to the rail\'s other end, and stops',
        'It runs to the rail\'s other end, and back',
      ],
      answer: 0,
      witness: 'Click the carriage once (one action): it runs 1.36 m along the rail from the left slot to the right, the ram riding on it, and stays there, in front of the deck\'s right end and 20 cm short of the rail\'s. It has a stop at each slot and none between, so either click takes it across, and the next brings it back.',
      check: {
        witness: [{ click: 'carriage', times: 1 }],
        read: ({ sim, motion }) => {
          const stays = motion.get('carriage')!.metres;
          const back = stays < SEEN.metres;
          const ran = back ? carriageFarthest({ desc: sim.desc }) : stays;
          // The slots are 1.36 m apart; the carriage, 24 cm wide, would run 1.56 m to stand at the rail's end.
          if (ran < 1) return -1;
          return (ran > 1.46 ? 2 : 0) + (back ? 1 : 0);
        },
      },
    },
    {
      id: 'carriage-held',
      kind: 'hidden',
      text: 'When will a click on the carriage not move it?',
      // Two options hold the carriage by the ram clicked forward, one whatever it presses and one only while it presses a
      // wedge (a loaded ram jams), and the third names the ram too, so that neither which options name the ram nor "a
      // ram pushed out blocks its carriage", which fits the right one, picks out one; and the right
      // one is a cause, not "nothing happens".
      options: [
        'Whenever the ram is clicked forward at all',
        'Only while the ram is pressing a wedge under the deck',
        'Only while a wedge is set in front of the ram',
        'Never: a click on it always moves it',
      ],
      answer: 0,
      witness: 'Click the ram forward once, with nothing in front of it, then the carriage (two actions, the controls tried in turn): the ram\'s head, one stop (4 cm) out, sits between the slot\'s cheeks and the carriage stays where it is, though the ram presses nothing (and the click is spent: it does not go on across once the ram is drawn back). With the ram right back, a wedge set in front of it does not hold the carriage, and the solution crosses so.',
      check: {
        witness: [{ click: 'ram', times: 1 }, { click: 'carriage', times: 1 }],
        read: ({ sim, motion }) => {
          if (motion.get('carriage')!.metres < SEEN.metres) return 0;
          // Not held with the ram out and pressing nothing: whether it is held while the ram presses a wedge under the
          // deck, or with a wedge set in front of the ram drawn back.
          if (carriageHeldAfter({ desc: sim.desc, moves: ({ sim: fresh }) => driveIn({ sim: fresh, wedge: LONG_WEDGE, clicks: 10 }) })) return 1;
          const wedgeSet = ({ sim: fresh }: { sim: Sim }): SolutionStep[] => [{ take: SHORT_WEDGE }, { put: SHORT_WEDGE, at: slotInFront({ sim: fresh }).at }];
          return carriageHeldAfter({ desc: sim.desc, moves: wedgeSet }) ? 2 : 3;
        },
      },
    },
    {
      id: 'long-wedge-ten',
      kind: 'intervention',
      text: 'If you set a yellow wedge in front of the ram, then click the ram forward ten times, how high does the deck\'s left end come?',
      options: [
        'It rises above its outline',
        'It comes up about level with its outline',
        'It rises, but stays well below its outline',
        'It does not rise at all',
      ],
      answer: [1, 0, 2],
      witness: 'A long wedge set in the left slot and the ram clicked ten times (four actions, two Shift-clicks): it lifts the left end 5.4 cm, a little each click from the second, the right end staying put. The left end lay 6 cm under its outline in v0 and comes up within 1 cm of it (0.6 cm under); 2.5 cm under in v1, the high end, and goes 2.9 cm above it; 9.5 cm under in v2, the low end, and stays 4.2 cm below.',
      check: {
        witness: ({ sim }) => driveIn({ sim, wedge: LONG_WEDGE, clicks: 10 }),
        read: ({ sim }) => {
          const now = endAboveOutline({ sim, side: -1 });
          const rose = now - endAboveOutline({ sim: atStart({ sim: new Sim(sim.desc) }), side: -1 });
          if (rose < 1) return 3;
          return [2, 1, 0][bin({ value: now, edges: [-2.4, 1.2] })];
        },
      },
    },
    {
      id: 'short-wedge-five',
      kind: 'intervention',
      text: 'If you set an orange wedge in front of the ram, then click the ram forward five times, what does the wedge do?',
      options: WEDGE_AFTER_FIVE,
      answer: 0,
      witness: 'A short wedge set in the left slot and the ram Shift-clicked once (three actions): it slides 19 cm along the slot between its cheeks, and its thin end stops 14 cm short of the deck\'s front edge, the deck unmoved. It reaches the shoe only at the ninth click, and lifts the end in the last few of the stroke.',
      check: {
        witness: ({ sim }) => driveIn({ sim, wedge: SHORT_WEDGE, clicks: FIVE_CLICKS }),
        read: ({ sim, motion }) => wedgeAfterFive({ sim, motion, wedge: SHORT_WEDGE }),
      },
    },
    {
      id: 'long-wedge-five',
      kind: 'intervention',
      text: 'If you set a yellow wedge in front of the ram, then click the ram forward five times, what does the wedge do?',
      options: WEDGE_AFTER_FIVE,
      answer: 1,
      witness: 'A long wedge set in the left slot and the ram Shift-clicked once (three actions): it slides 19 cm along the slot and its thin end goes 19 cm in under the deck\'s front edge, under the shoe, which it has begun to lift (2 cm at the deck\'s end).',
      check: {
        witness: ({ sim }) => driveIn({ sim, wedge: LONG_WEDGE, clicks: FIVE_CLICKS }),
        read: ({ sim, motion }) => wedgeAfterFive({ sim, motion, wedge: LONG_WEDGE }),
      },
    },
    {
      id: 'lower-end',
      kind: 'hidden',
      text: 'Which end of the deck lies lower, as first found?',
      options: ['The left end', 'The right end', 'Neither: it lies level'],
      answer: [2, 1, 0],
      witness: 'Its lean, 2.5 degrees in v1 and v2, the blocks under the low end 6 cm lower and its end 9.5 cm under the outline against the high end\'s 2.5; plainly so when a long wedge is driven under the left end, ten clicks (four actions): the left end comes up level with its outline in v0, as the right end lies as far under its own as the left did; it goes above its outline in v1, the right end still 9.5 cm under; and it stays 4 cm short in v2, the right end only 2.5 cm under.',
      check: {
        witness: ({ sim }) => driveIn({ sim, wedge: LONG_WEDGE, clicks: 10 }),
        read: ({ sim }) => {
          // Where the ends lay as first found, each against its outline: 6 cm apart on a leaning deck.
          const start = atStart({ sim: new Sim(sim.desc) });
          const lean = endAboveOutline({ sim: start, side: -1 }) - endAboveOutline({ sim: start, side: 1 });
          if (Math.abs(lean) < 1.5) return 2;
          return lean < 0 ? 0 : 1;
        },
      },
    },
  ],
});
