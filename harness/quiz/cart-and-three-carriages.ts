//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cart and three carriages' quiz: a slick deck with a lane down it, a grey iron block standing in the lane, a blue cart
// on a rail behind it, and three red carriages round the deck whose bars push and never pull. The crux is that the
// cart's bar clears the grey block and rides over it, so the light wooden block must be slid into the lane first to
// carry the cart's push to it. The versions change how long the light wooden block is and so how far down the lane the
// grey block stands, so where the same push of the cart leaves the grey block follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, bin, defineQuiz, play, visiblyMoved, whichMoved, type Motion } from '../quiz.ts';

/** The far carriage slid as far as its track goes (two stops), which puts the spacer across the lane. */
const SPACER_IN: SolutionStep = { click: 'far carriage', times: 2 };
/** The side carriage's whole run along the cart's rail, ten stops (two Shift-clicks). */
const SIDE_ALL = 10;

/**
 * Where the grey block (the room's iron block) ended, as BLOCK's options: in the lane, well short of its end or just
 * short of it; out of it, just past its end or on near the deck's front edge; or fallen off the deck. Both questions
 * that push it share these, split as finely on each side of the lane's end, so that neither the five stops' being less
 * than the whole run nor the whole run's seeming to finish the push points to one option. The lane ends 7 cm before
 * the chock (the dark wooden block) as first found. The pushes asked of leave the block's middle 50 cm (v0's five
 * stops) or 20 cm (v1's) short of the lane's end, 10 cm past it (v2's five stops), or its front 6 cm short of the deck's
 * front edge (v0's whole run), each 7 cm or more from an edge of its bin; or shove it off the deck. Every push asked of
 * moves it, so no option says it stays where it stood.
 */
const BLOCK = [
  'It stops in the lane, well short of its end',
  'It stops in the lane, just short of its end',
  'It stops just out of the lane\'s end',
  'It stops near the front edge of the deck',
  'It goes off the front edge of the deck',
];
function blockOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  if (!visiblyMoved({ motion, body: 'iron block' })) return -1;
  const firstFound = atStart({ sim: new Sim(sim.desc) });
  const [, startHeight] = firstFound.position('iron block');
  const [, blockHeight, blockAlong] = sim.position('iron block');
  if (blockHeight < startHeight - 0.05) return 4;
  const laneEnd = firstFound.bounds('chock').min[2] - 0.07, deckFront = firstFound.bounds('deck').max[2];
  const { min, max } = firstFound.bounds('iron block'), halfBlock = (max[2] - min[2]) / 2;
  // Well short: its middle 35 cm or more short of the lane's end; just short: more than 5 cm short; near the front edge:
  // its front within 13.5 cm of the deck's front edge; just out of the lane's end between.
  return bin({ value: blockAlong, edges: [laneEnd - 0.35, laneEnd - 0.05, deckFront - halfBlock - 0.135] });
}

/** The hue of a colour like '#c85f52', in degrees. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

/** The colour a worked body is drawn in, its role's in the room's palette, where its first part is given no colour of
 * its own (as the view draws it: src/view/scene.ts); null for any other body. */
function drawnColour({ sim, body }: { sim: Sim; body: string }): string | null {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  if (found.parts[0].color !== undefined || found.role !== 'worked') return null;
  return paletteById(sim.desc.palette).worked;
}

export default defineQuiz({
  room: 'cart-and-three-carriages',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four about the grey block, which the other questions follow down the lane, and none naming the outline,
      // which would mark its option as the goal. Three of them at the front, where the other questions push the block,
      // differing only in which side of the lane; the lane's own end is the likeliest guess for a push down it.
      options: [
        'Push the grey block to the front of the deck, right of the lane',
        'Push the grey block to the front of the deck, left of the lane',
        'Push the grey block to the front of the deck, at the lane\'s end',
        'Push the grey block off the front edge of the deck',
      ],
      answer: 0,
      witness: 'The first view shows a green outline of the grey block\'s size near the front of the deck, right of the lane and its rail, at the right end of the row the dark wooden block stands on; the solve: balloons fall when the grey block stands in it. The goal is "Push the iron block into its outline."',
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines[0];
          if (outline.body !== 'iron block') return -1;
          // The player faces the room's -z, so the front is more z than the deck's middle and the right more x. The
          // grey block stands in the middle of the lane as first found: the outline is beside the lane where its middle
          // is a block and a half or more to one side of the block's, at the lane's end where half a block or less.
          const { min, max } = sim.bounds('deck');
          const [outlineAcross, , outlineAlong] = outline.at;
          if (outlineAlong > max[2]) return 3;
          if (outlineAlong < (min[2] + max[2]) / 2) return -1;
          const block = sim.bounds('iron block'), blockWidth = block.max[0] - block.min[0];
          const aside = outlineAcross - sim.position('iron block')[0];
          if (Math.abs(aside) <= blockWidth / 2) return 2;
          if (aside >= 1.5 * blockWidth) return 0;
          return aside <= -1.5 * blockWidth ? 1 : -1;
        },
      },
    },
    {
      id: 'near-carriage-colour',
      kind: 'perception',
      text: 'What colour is the carriage nearest you, at the front of the deck?',
      options: ['Red', 'Blue', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the carriage on its track across the front is red, as the other two are (the room\'s orchard palette, worked parts #c85f52).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = drawnColour({ sim, body: 'near carriage' });
          if (!colour) return -1;
          const hue = hueOf({ color: colour });
          if (hue < 20 || hue >= 340) return 0;
          if (hue >= 200 && hue < 260) return 1;
          if (hue >= 90 && hue < 160) return 2;
          return hue >= 40 && hue < 70 ? 3 : -1;
        },
      },
    },
    {
      // The near carriage's, not the back-left one's: the two questions that work the back-left carriage before the
      // back-right one say it sets something up for the cart, and the two that drive the cart say what the back-right
      // one moves, so a question on the back-left carriage is half answered by them. Nothing else says what stands at
      // the front, so nothing points to the dark wooden block here.
      id: 'near-moves',
      kind: 'wiring',
      text: 'What does one click of the carriage nearest you move?',
      options: ['The dark wooden block', 'The light wooden block', 'The grey block', 'Nothing: it moves on its own'],
      answer: 0,
      witness: 'Click the near carriage once (one action; the other way it stands at its stop and goes no further): its bar, just left of the dark wooden block, slides it 14 cm to the right along the front row; nothing else moves, in every version.',
      check: {
        witness: [{ click: 'near carriage', times: 1 }],
        read: ({ motion }) => whichMoved({ motion, options: [['chock'], ['spacer'], ['iron block'], []] }),
      },
    },
    {
      id: 'cart-meets-block',
      kind: 'hidden',
      text: 'If you move the back-right carriage as far as it goes, what happens when the blue cart reaches the grey block?',
      // Four ways the cart's push could fail, not one, since the two questions that move the back-left carriage first
      // say that the cart alone is not the whole of the solve.
      options: [
        'It pushes the grey block down the lane ahead of it',
        'It passes over the grey block and leaves it standing',
        'It stops against the grey block and goes no further',
        'It tips the grey block over onto its side',
        'It shoves the grey block sideways out of the lane',
      ],
      answer: 1,
      witness: 'The side carriage clicked to the end of its track (ten stops, two Shift-clicks), the trap: the cart\'s bar, 4 cm above the grey block\'s top, rides over it to the end of the rail, and the block stands where it stood, in every version.',
      check: {
        witness: [{ click: 'side carriage', times: SIDE_ALL }],
        read: ({ sim, motion }) => {
          if (motion.get('iron block')!.degrees > 45) return 3;
          if (visiblyMoved({ motion, body: 'iron block' })) {
            // Out of the lane sideways: its middle moved more across the lane than along it.
            const startAt = atStart({ sim: new Sim(sim.desc) }).position('iron block'), endAt = sim.position('iron block');
            return Math.abs(endAt[0] - startAt[0]) > Math.abs(endAt[2] - startAt[2]) ? 4 : 0;
          }
          // The cart's front (its bar) past the block's front face: it went over; short of it, it stopped there.
          return sim.bounds('cart').max[2] > sim.bounds('iron block').max[2] + SEEN.metres ? 1 : 2;
        },
      },
    },
    {
      id: 'cart-stays',
      kind: 'hidden',
      text: 'If you move the back-right carriage one stop, then one stop back, where is the blue cart?',
      options: [
        'Back at its start',
        'One stop along from its start',
        'At its start: it never moved',
        'Two or more stops along from its start',
      ],
      answer: 1,
      witness: 'The side carriage clicked one stop and back (two actions): its bar stands behind the cart and pushes it 14 cm along the rail, then goes back without it; the cart stays where it was left, in every version, so only the reset brings it back.',
      check: {
        witness: [{ click: 'side carriage', times: 1 }, { click: 'side carriage', times: -1 }],
        read: ({ sim }) => {
          const startZ = atStart({ sim: new Sim(sim.desc) }).position('cart')[2];
          const once = atStart({ sim: new Sim(sim.desc) });
          play({ sim: once, steps: [{ click: 'side carriage', times: 1 }] });
          const onceZ = once.position('cart')[2], nowZ = sim.position('cart')[2];
          if (Math.abs(onceZ - startZ) < SEEN.metres) return 2;
          if (Math.abs(nowZ - startZ) < SEEN.metres) return 0;
          if (Math.abs(nowZ - onceZ) < SEEN.metres) return 1;
          return Math.abs(nowZ - startZ) > Math.abs(onceZ - startZ) ? 3 : -1;
        },
      },
    },
    {
      id: 'five-stops',
      kind: 'intervention',
      text: 'If you move the back-left carriage as far as it goes, then the back-right one five stops, where does the grey block end up?',
      options: BLOCK,
      answer: [0, 1, 2],
      witness: 'Two actions (the far carriage twice, the side carriage Shift-clicked once): the cart catches the light wooden block in the lane, which shoves the grey block on two stops. The 20 cm block (v0) leaves it mid-lane, well short of the lane\'s end (its front 41 cm short); the 50 cm block (v1) just short of it (11 cm); the 80 cm block (v2) brings it just out of the lane\'s end onto the front row, beside the dark wooden block, the solution\'s count.',
      check: { witness: [SPACER_IN, { click: 'side carriage', times: 5 }], read: blockOption },
    },
    {
      id: 'all-the-way',
      kind: 'intervention',
      text: 'If you move the back-left carriage as far as it goes, then the back-right one as far as it goes, where does the grey block end up?',
      options: BLOCK,
      answer: [3, 4, 4],
      witness: 'Three actions (the far carriage twice, the side carriage to the end of its track, ten stops in two Shift-clicks): with the 20 cm block (v0) the grey block goes a stop past the front row, 16 cm out of the lane\'s end, and stops near the deck\'s front edge, 6 cm short of it; with the 50 and 80 cm blocks (v1, v2) it is shoved off the front of the deck.',
      check: { witness: [SPACER_IN, { click: 'side carriage', times: SIDE_ALL }], read: blockOption },
    },
  ],
});
