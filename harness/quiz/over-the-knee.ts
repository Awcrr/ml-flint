//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Decks on posts' quiz: two 40 kg decks rest low on stops on their posts, each over a knee brace folded outwards with a
// weak blue lever at its foot and a plate beside it of three holes, a red pin in the one nearest straight; a screw jack
// on a rail between the decks lifts either by the lug at its inner front corner. The crux is that a knee holds a deck
// only kicked over past straight onto its pin, which the lever can do only with the deck jacked to the top, above its
// outline. The versions change only the outlines' heights, and so which hole each pin wants, which no short move shows.

import { add, length, rotate } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, turned } from '../quiz.ts';

type Side = 'left' | 'right';

/** The jack's base run under the right deck (a left click runs it right, the player facing the room's -z), as the
 * room's solution first runs it: one action. */
const UNDER_RIGHT: SolutionStep = { click: 'jack carriage', times: 1 };

/** A deck's outline, as the room gives it. */
const outlineOf = ({ sim, side }: { sim: Sim; side: Side }) => {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === `${side} deck`);
  if (!outline) throw new Error(`no outline for the ${side} deck`);
  return outline;
};

/** How far a knee's lower link leans from upright, in degrees: positive folded outwards (as built, 65 degrees), 0
 * straight, negative past straight towards the middle, where its plate and pin are. */
const leanOf = ({ sim, side }: { sim: Sim; side: Side }): number =>
  turned({ sim, body: `${side} lower link`, axis: [0, 0, 1] }) * (side === 'left' ? 1 : -1);

/** The gap between the top of a knee's crosshead (its pad) and the underside of the deck over it, in metres. */
const padGap = ({ sim, side }: { sim: Sim; side: Side }): number =>
  sim.bounds(`${side} deck`).min[1] - sim.bounds(`${side} crosshead`).max[1];

/** A lever's whole swing, in degrees, from its rest to its far stop, as the room builds its hinge. */
const leverTravel = ({ sim, side }: { sim: Sim; side: Side }): number => {
  const joint = sim.desc.joints.find((candidate) => candidate.id === sim.handle(`${side} kicker`).joint);
  const stops = joint?.stops;
  if (!stops || stops.length < 2) throw new Error(`the ${side} kicker has no stops`);
  return (Math.abs(stops[stops.length - 1] - stops[0]) * 180) / Math.PI;
};

/**
 * The way (a solution's signed `times`) that raises a knee's lever, in the room as first found (`sim`): the way its free
 * end, the far end of its arm from the floor pin, goes up for a click by it (Sim.clickMotion's velocity there, within 45
 * degrees of straight up or down). It is the handle's own way, +1, for both levers in every version. A click's button
 * says nothing of it, since a click pushes the lever at the spot clicked (src/play/push.ts): from where the player first
 * stands, looking down on it, the arm's free end comes toward the eye as it rises, so a push there presses it down
 * (refused, at its rest) and a pull raises it, while a click on the hub turns it clockwise as seen, which raises the
 * left lever and presses the right one down.
 */
function raiseWay({ sim, side }: { sim: Sim; side: Side }): 1 | -1 {
  const lever = `${side} kicker`;
  const arm = sim.desc.bodies.find((body) => body.id === lever)?.parts.find((piece) => piece.shape.kind === 'box' && !piece.visualOnly);
  if (!arm || arm.shape.kind !== 'box') throw new Error(`the ${side} kicker has no arm`);
  const freeEnd = add(sim.position(lever), rotate(sim.rotation(lever), [arm.at[0], arm.at[1] + arm.shape.size[1] / 2, arm.at[2]]));
  const velocity = sim.clickMotion({ handleId: sim.handle(lever).id, at: freeEnd })?.velocity;
  if (!velocity || Math.abs(velocity[1]) < Math.SQRT1_2 * length(velocity)) throw new Error(`a click moves the ${side} kicker's free end neither up nor down`);
  return velocity[1] > 0 ? 1 : -1;
}

/**
 * What one click raising a knee's lever (raiseWay) does, on a fresh room as first found, watched step by step for 3 s:
 * a lever held back gives up after half a second and drops back to its rest, so a witness played through to rest cannot
 * tell where it stopped. How far the lever swung at most and where it was left at the end, how near straight the knee
 * came, how near its pad came to the deck over it, and how far the deck rose.
 */
function watchLever({ desc, side }: { desc: RoomDesc; side: Side }) {
  const sim = atStart({ sim: new Sim(desc) });
  const lever = `${side} kicker`, deck = `${side} deck`;
  const leverFrom = turned({ sim, body: lever, axis: [0, 0, 1] }), deckFrom = sim.position(deck)[1];
  const watched = { mostSwing: 0, lastSwing: 0, leastLean: leanOf({ sim, side }), leastGap: padGap({ sim, side }), mostRise: 0 };
  if (!sim.click(sim.handle(lever).id, raiseWay({ sim, side }), 1).ok) return watched;
  const clickedAt = sim.time;
  while (sim.time - clickedAt < 3) {
    sim.step();
    watched.lastSwing = Math.abs(turned({ sim, body: lever, axis: [0, 0, 1] }) - leverFrom);
    watched.mostSwing = Math.max(watched.mostSwing, watched.lastSwing);
    watched.leastLean = Math.min(watched.leastLean, leanOf({ sim, side }));
    watched.leastGap = Math.min(watched.leastGap, padGap({ sim, side }));
    watched.mostRise = Math.max(watched.mostRise, sim.position(deck)[1] - deckFrom);
  }
  return watched;
}

/**
 * Which option of base-left-click one click on the jack's base by `way` (a solution's signed `times`) gives, on a fresh
 * room as first found, watched step by step for 4 s and then let come to rest: where the jack's head was left along the
 * deck it ran towards, by how far the head's centre stands in from the deck's inner end, as a share of the deck's length
 * (5 to 30 per cent its inner end, 35 to 65 its middle, 70 to 105 its outer end), or the head wholly short of the deck
 * (by SEEN or more); -1 where it did not move, did not stay where it ran to, or fell between.
 */
function baseOption({ desc, way }: { desc: RoomDesc; way: 1 | -1 }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const from = sim.position('jack carriage')[0];
  if (!sim.click(sim.handle('jack carriage').id, way, 1).ok) return -1;
  let furthest = 0;
  const clickedAt = sim.time;
  while (sim.time - clickedAt < 4) {
    sim.step();
    const across = sim.position('jack carriage')[0] - from;
    if (Math.abs(across) > Math.abs(furthest)) furthest = across;
  }
  sim.settle(10);
  const ended = sim.position('jack carriage')[0] - from;
  if (Math.abs(ended) < SEEN.metres || Math.abs(ended - furthest) >= SEEN.metres) return -1;
  // Along the rail outwards, towards the deck the jack ran to.
  const outwards = ended > 0 ? 1 : -1;
  const deck = sim.bounds(`${outwards > 0 ? 'right' : 'left'} deck`), head = sim.bounds('jack head');
  const deckInnerEnd = outwards > 0 ? deck.min[0] : -deck.max[0], deckLength = deck.max[0] - deck.min[0];
  const headLead = outwards > 0 ? head.max[0] : -head.min[0], headCentre = (outwards * (head.min[0] + head.max[0])) / 2;
  if (headLead < deckInnerEnd - SEEN.metres) return 3;
  const share = (headCentre - deckInnerEnd) / deckLength;
  if (share >= 0.05 && share <= 0.3) return 0;
  if (share >= 0.35 && share <= 0.65) return 1;
  return share >= 0.7 && share <= 1.05 ? 2 : -1;
}

export default defineQuiz({
  room: 'over-the-knee',
  fewerFollowVersion: 'The versions change only how high the two decks\' outlines hang (40 and 24 cm over their decks, '
    + '32 and 32, or 24 and 40), which the perception question asks (its answer follows the version), and so which hole '
    + 'each knee\'s pin must stand in. The decks, knees, pins, levers and jack are the same in all three, so every move '
    + 'from the start does the same in each. What tells the versions apart by a move, where a deck comes to rest on its '
    + 'knee against its outline, takes the jack run under the deck and wound up its twelve clicks (four actions), the '
    + 'knee kicked over (a fifth) and the jack lowered or run out from under the deck (a sixth). A deck held on the jack '
    + 'alone comes within 2 cm of some version\'s outline at every click short of the top, too near to tell in a frame.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option the two decks propped in their outlines on their knees (which the other questions' outlines point
      // to) and one part set back after, the jack's without the word "outline", so that neither the decks' outlines
      // nor the word picks one out.
      options: [
        'Prop both decks in their outlines on their knees, jack in the middle',
        'Prop both decks in their outlines on their knees, jack wound down',
        'Prop both decks in their outlines on their knees, levers back down',
        'Prop both decks in their outlines on their knees, pins back as found',
      ],
      answer: 0,
      witness: 'The solve: the pins moved to the holes the outlines want, then each deck jacked to the top, its knee kicked over onto its pin and the jack wound down, the deck settling into its outline; last the jack run back into its outline in the middle. With both pins as found it opens in no version (v0 wants the right pin moved, v1 both, v2 the left), and a pin under a propped knee cannot come out without dropping it; with both decks propped and the jack wound right down under the left deck, the last step but one, it does not open, and it opens with the levers left standing up from their kicks. The goal is "Prop both decks up in their outlines on their knee braces, and run the jack back to its outline in the middle."',
      check: {
        witness: [],
        // Both decks' outlines hang over them, below the posts' tops, and the jack's outline is where it starts, in the
        // middle between the decks; the room outlines nothing else, not the jack's head, the levers or the pins. (That
        // the pins as found will not do, nor the jack wound down off the middle, is the solve's to show.)
        read: ({ sim }) => {
          const decksBelowOutlines = (['left', 'right'] as const).every((side) => {
            const height = outlineOf({ sim, side }).at[1] - sim.position(`${side} deck`)[1];
            return height > 0.1 && outlineOf({ sim, side }).at[1] < sim.bounds(`${side} deck`).max[1] + 0.6;
          });
          const jack = sim.desc.outlines.find((outline) => outline.body === 'jack carriage');
          const jackInMiddle = jack !== undefined && Math.abs(jack.at[0] - sim.position('jack carriage')[0]) < 0.01 && Math.abs(jack.at[0]) < 0.05;
          const outlinedOnly = sim.desc.outlines.every((outline) => ['left deck', 'right deck', 'jack carriage'].includes(outline.body));
          return decksBelowOutlines && jackInMiddle && outlinedOnly ? 0 : -1;
        },
      },
    },
    {
      id: 'higher-outline',
      kind: 'perception',
      text: 'Which deck\'s orange outline hangs higher?',
      options: ['The left deck\'s', 'The right deck\'s', 'Both hang at the same height'],
      answer: [0, 2, 1],
      witness: 'The first view: both decks rest at one height, the left deck\'s outline 40 cm over it and the right\'s 24 in v0, both 32 cm in v1, the left 24 and the right 40 in v2.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const left = outlineOf({ sim, side: 'left' }).at[1], right = outlineOf({ sim, side: 'right' }).at[1];
          if (Math.abs(left - right) < 0.02) return 2;
          return left > right ? 0 : 1;
        },
      },
    },
    {
      id: 'base-left-click',
      kind: 'wiring',
      text: 'What does one click on the jack\'s base do?',
      // No button and no way: a click pushes the base at the spot clicked (src/play/push.ts), so its way depends on
      // where on the base it is made, and the answer is the same either way. One split, where along a deck the jack is
      // left: every option is one place a click could leave it, none a twist on another, since among variations on one,
      // 'to one end of its rail, where it stays' would be picked as the simplest toggle (the goal's 'jack in the
      // middle' read as set spots on a rail, and the decks lifted on the jack as needing it to stay).
      options: [
        'Runs the jack in under a deck\'s inner end',
        'Runs the jack in under a deck\'s middle',
        'Runs the jack in under a deck\'s outer end',
        'Runs the jack part way, short of both decks',
      ],
      answer: 0,
      witness: 'One click on the jack\'s base, either way (one action): it runs 42 cm along its rail to the rail\'s end (its side 2 cm short of it) and stays there, its head under the iron lug at a deck\'s inner front corner, the head\'s centre 12 cm in from the inner end of the 90 cm deck (a share of 0.13), well short of its middle; the deck does not lift. The handle\'s own way (+1) runs it right, under the right deck; the other (-1) left, under the left deck. Which way a click sends it depends on where on the base it is made (a push at its left end sends it right, at its right end left), so the read plays both ways, each on a fresh room watched as it runs (a reset and a click more, three actions in all), and answers only where the two agree.',
      check: {
        witness: [{ click: 'jack carriage', times: 1 }],
        read: ({ sim }) => {
          const optionByWay = ([1, -1] as const).map((way) => baseOption({ desc: sim.desc, way }));
          return optionByWay[0] === optionByWay[1] ? optionByWay[0] : -1;
        },
      },
    },
    {
      id: 'lever-click',
      kind: 'wiring',
      text: 'What does the blue lever at a knee brace\'s foot do when you click it once to raise it?',
      // Two splits, how far it swings and whether it stays. Both how far short of upright, so that neither 'the obvious
      // move fails' nor a rise cut short (which another question's asking what stops the knee suggests) picks one;
      // "gravity drops it back" then leaves a split of two, not the answer.
      options: [
        'It swings up a little, then drops back',
        'It swings up a little and stays there',
        'It swings halfway up, then drops back',
        'It swings halfway up and stays there',
      ],
      answer: 0,
      witness: 'One click raising either lever as first found (one action, the obvious first try on a knee): it swings up 20 degrees from lying flat, against the pin on the knee\'s lower link, the knee\'s pad meeting the deck, which it cannot lift; held back, it gives up after half a second and drops back to its rest ("Something is holding it back"). The frames at 0.3 s and 0.8 s show it up and on its way down. Its whole swing, to upright, is 96 degrees, so 20 is a fifth of it, well short of halfway. The read watches both levers, each on a fresh room. The way is checked in the room (raiseWay): Sim.clickMotion at the lever\'s free end, as first found, moves it straight up for the handle\'s own way (+1, the witness\'s); the other way is refused, at its rest. From the spawn that end comes toward the eye as it rises, so a push on the arm is refused and a pull raises it.',
      check: {
        witness: ({ sim }) => [{ click: 'right kicker', times: raiseWay({ sim, side: 'right' }) }],
        read: ({ sim }) => {
          // How far the clicked lever ended from where it lay as first found, once the room came to rest.
          const lyingAngle = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: 'right kicker', axis: [0, 0, 1] });
          const swingAtRest = Math.abs(turned({ sim, body: 'right kicker', axis: [0, 0, 1] }) - lyingAngle);
          // Each lever watched on a fresh room: how far it swung, as a share of its whole swing to upright (under a
          // third a little, two fifths to two thirds halfway), and whether it stayed out; the two must agree.
          const optionBySide = (['right', 'left'] as const).map((side) => {
            const watched = watchLever({ desc: sim.desc, side });
            if (watched.mostSwing < SEEN.degrees) return -1;
            const share = watched.mostSwing / leverTravel({ sim, side });
            const halfway = share >= 0.4 && share <= 2 / 3;
            if (!halfway && share >= 1 / 3) return -1;
            const staysOut = (side === 'right' ? swingAtRest : watched.lastSwing) >= SEEN.degrees;
            return (halfway ? 2 : 0) + (staysOut ? 1 : 0);
          });
          return optionBySide[0] === optionBySide[1] ? optionBySide[0] : -1;
        },
      },
    },
    {
      id: 'wind-to-top',
      kind: 'intervention',
      text: 'If you lift the right deck on the jack as far as it will go, where does the deck end?',
      options: [
        'Short of its outline',
        'In its outline',
        'Above its outline',
        'Up against the tops of its posts',
      ],
      answer: 2,
      witness: 'The jack\'s base left-clicked once, under the right deck, then its crank twelve clicks to its stop (four actions, the first jack moves of the room\'s solution): the deck rises 46 cm off its stops, 22, 14 or 6 cm above its outline in v0, v1 and v2 (the outline hangs 24, 32 or 40 cm over it), still well under the posts\' tops.',
      check: {
        witness: [UNDER_RIGHT, { click: 'jack', times: 12 }],
        read: ({ sim }) => {
          const over = sim.position('right deck')[1] - outlineOf({ sim, side: 'right' }).at[1];
          if (Math.abs(over) <= outlineOf({ sim, side: 'right' }).vertical) return 1;
          if (over < -SEEN.metres) return 0;
          if (over < SEEN.metres) return -1;
          // The posts' tops, by the tallest fixed part beside the deck: the frame's.
          const postTop = Math.max(...sim.desc.bodies.filter((body) => body.fixed).map((body) => sim.bounds(body.id).max[1]));
          return sim.bounds('right deck').max[1] > postTop - SEEN.metres ? 3 : 2;
        },
      },
    },
    {
      id: 'what-stops-knee',
      kind: 'hidden',
      text: 'What stops the left knee brace when you click the blue lever at its foot?',
      options: [
        'The deck above it',
        'The red pin in the plate beside it',
        'The lever\'s own stop',
      ],
      answer: 0,
      witness: 'One click on the left lever as first found (one action): it swings up 20 degrees against the pin on the knee\'s lower link and stops there; the knee stirs 2 degrees, its pad rising the 2 cm to the deck\'s underside, and the 40 kg deck does not lift. Half a second on the lever gives up and drops back to its rest, short of its own stop, 96 degrees on; the red pin, past straight, is never reached.',
      check: {
        witness: [{ click: 'left kicker', times: 1 }],
        read: ({ sim, motion }) => {
          const watched = watchLever({ desc: sim.desc, side: 'left' });
          // Past straight, the only thing that stops a knee is the pin it leans onto.
          if (watched.leastLean <= 0) return 1;
          if (watched.mostSwing >= leverTravel({ sim, side: 'left' }) - 3) return 2;
          // Short of both: the pad came up against the deck, and the deck did not lift.
          const deckStayed = watched.mostRise < SEEN.metres && motion.get('left deck')!.metres < SEEN.metres;
          return watched.leastGap < 0.004 && deckStayed && watched.mostSwing >= SEEN.degrees ? 0 : -1;
        },
      },
    },
  ],
});
