//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fire curtain's quiz: an iron curtain on a sprung sill between glass panes, hung by a chain at each end from a drum on
// a toothed wheel, each wheel turned by a worm on one line shaft worked by a hand wheel; the right worm lifts out. The
// crux: each end rises by its worm's threads times its drum's size, the worms as found alike; and with the curtain off
// its sill no worm goes back in. The versions change only the right drum, so which end the hand wheel raises faster and
// by how much, and so where the right end falls from as its worm comes out, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { SEEN, atStart, bin, defineQuiz, play, turned, type Check } from '../quiz.ts';

const Z_AXIS: Vec3 = [0, 0, 1];
/** Half the curtain's width and height (metres), as the room builds it: 1.8 by 0.6 m. */
const HALF_WIDTH = 0.9, HALF_HEIGHT = 0.3;

/** How high the curtain's top corners stand (metres), left and right as the player faces it (the room's -z, +x to the
 * right): from its middle and its tilt about the room's z axis, which turns its right end up. */
function cornerHeights({ sim }: { sim: Sim }): { left: number; right: number } {
  const middle = sim.position('curtain');
  const tilt = (turned({ sim, body: 'curtain', axis: Z_AXIS }) * Math.PI) / 180;
  const heightAt = ({ along }: { along: number }) => middle[1] + Math.sin(tilt) * along + Math.cos(tilt) * HALF_HEIGHT;
  return { left: heightAt({ along: -HALF_WIDTH }), right: heightAt({ along: HALF_WIDTH }) };
}

/** How far each top corner of the curtain stands above where it stood as the room was first found (metres). */
function risen({ sim }: { sim: Sim }): { left: number; right: number } {
  const start = cornerHeights({ sim: atStart({ sim: new Sim(sim.desc) }) });
  const now = cornerHeights({ sim });
  return { left: now.left - start.left, right: now.right - start.right };
}

/** The hand wheel clicked on so many stops (a play's Shift-click works five, one action). */
const crank = ({ times }: { times: number }): SolutionStep[] => [{ click: 'crank', times }];

/** The right worm lifted out of its bearings: the worm the room puts there, of three threads like the left one. */
const LIFT_OUT: SolutionStep = { take: 'worm 3' };

/** The right bearings, under the right toothed wheel, where the worm goes back in. */
const bearingsOf = ({ sim }: { sim: Sim }) => sim.desc.seats.find((seat) => seat.name === 'bearings')!;

/**
 * The right worm set back into its bearings after some moves (`before`, which end with it in hand), read into options
 * in the order: back in with the curtain as it was, back in turning the hand wheel, refused with something in the way,
 * refused as turned the wrong way round. Whether the hand wheel turned is judged against the same moves on a fresh room.
 */
const wormBack = ({ before }: { before: SolutionStep[] }): Check => ({
  witness: ({ sim }) => [...before, { put: 'worm 3', at: bearingsOf({ sim }).at }],
  tolerant: true,
  read: ({ sim, refused }) => {
    const put = before.length;
    if (refused.some((step) => step < put)) return -1;
    if (!refused.includes(put)) {
      const without = atStart({ sim: new Sim(sim.desc) });
      play({ sim: without, steps: before });
      const axis: Vec3 = [1, 0, 0];
      const turnedBy = Math.abs(turned({ sim, body: 'crank', axis }) - turned({ sim: without, body: 'crank', axis }));
      return Math.min(turnedBy, 360 - turnedBy) >= SEEN.degrees ? 1 : 0;
    }
    const why = sim.refusingSeats().find((seat) => seat.id === bearingsOf({ sim }).id)?.reason;
    if (why === 'in the way') return 2;
    return why === 'wrong way round' ? 3 : -1;
  },
});

export default defineQuiz({
  room: 'fire-curtain',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option level, so that a curtain's usual goal picks none out, and none naming the outline, so that the
      // game's habit of marking a goal picks none out: they differ in how far up, which the outline in the first view
      // shows (its foot a third of the way down the curtain as found).
      options: [
        'Raise the curtain level, by about two thirds of its height',
        'Raise the curtain level, by about a third of its height',
        'Raise the curtain level, by about its whole height',
        'Raise the curtain level, by about one and a half times its height',
      ],
      answer: 0,
      witness: 'The first view, and the solve: the orange outline is the curtain raised 40 cm, two thirds of its 60 cm height, and level, its foot across the curtain a third of the way down from its top. The found worm into the empty cradle, the matching spare into the right bearings, and 43 clicks bring the curtain level into it, where it must hold a second. The goal is "Raise the iron curtain level into its outline."',
      // The outline, from the room: how far above the curtain as found, against the curtain's height, and level.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'curtain');
          if (!outline || outline.rot.some((angle) => Math.abs(angle) > 1)) return -1;
          const rise = outline.at[1] - sim.position('curtain')[1];
          return [1, 0, 2, 3][bin({ value: rise / (2 * HALF_HEIGHT), edges: [0.5, 0.83, 1.25] })];
        },
      },
    },
    {
      id: 'hand-wheel-where',
      kind: 'perception',
      text: 'Where is the hand wheel with the blue handle, as you first face the curtain?',
      // Two mirrored pairs, high or low at either end, naming no shaft, so that neither a lone mirrored pair nor a
      // guess that a hand wheel sits on its shaft picks one out.
      options: [
        'High up, at the left end of the frame',
        'High up, at the right end of the frame',
        'Low down, at the left end of the frame',
        'Low down, at the right end of the frame',
      ],
      answer: 0,
      witness: 'The first view, in every version: a dark disc with a blue handle at the top left, just outside the frame\'s top left corner, at the left end of the line shaft that runs along the rail over the glass, left of the curtain\'s left end.',
      // The player faces the room's -z, the right more x; high is above the curtain's top as found.
      check: {
        witness: [],
        read: ({ sim }) => {
          const wheel = sim.position('crank'), curtain = sim.position('curtain');
          const curtainTop = curtain[1] + HALF_HEIGHT;
          const highOrLow = wheel[1] < curtainTop ? 2 : 0;
          if (wheel[0] < curtain[0] - HALF_WIDTH) return highOrLow;
          return wheel[0] > curtain[0] + HALF_WIDTH ? highOrLow + 1 : -1;
        },
      },
    },
    {
      id: 'ends-rise',
      kind: 'wiring',
      text: 'Which end of the curtain does the hand wheel raise faster?',
      // Which end and by how much, the same either way, so that neither a guess at which end runs ahead nor a pair of
      // ratios picks one out.
      options: [
        'The right end, and by far',
        'The right end, but only a little',
        'Neither end: it raises both alike',
        'The left end, but only a little',
        'The left end, and by far',
      ],
      answer: [0, 1, 3],
      witness: 'Four Shift-clicks of the hand wheel (twenty clicks, four actions), the worms as found: the left end rises 18 cm in every version, the right 59 cm in v0 (its drum three times the left\'s, the curtain cocked 13 degrees), 28 cm in v1 (one and a half times, 3 degrees) and 14 cm in v2 (three quarters, 1.5 degrees, the right end 5 cm behind).',
      check: {
        witness: crank({ times: 20 }),
        read: ({ sim }) => {
          const { left, right } = risen({ sim });
          if (left < SEEN.metres && right < SEEN.metres) return -1;
          const ratio = right / Math.max(left, 1e-6), gap = Math.abs(right - left);
          if (ratio >= 0.92 && ratio <= 1.08) return 2;
          if (gap < SEEN.metres) return -1;
          if (ratio >= 2.2) return 0;
          if (ratio >= 1.15 && ratio <= 1.9) return 1;
          if (ratio >= 0.53 && ratio <= 0.87) return 3;
          return ratio <= 0.45 ? 4 : -1;
        },
      },
    },
    {
      id: 'lift-out-raised',
      kind: 'intervention',
      text: 'If you click the hand wheel fifteen times, then lift out the worm under the right toothed wheel, what does the curtain\'s right end do?',
      // Where it falls from, well or a little above or below the left end, the same either way: knowing that it falls,
      // and guessing which end runs ahead, still leaves how far ahead, the version, to tell.
      options: [
        'It falls, from well above the left end to below it',
        'It falls, from a little above the left end to below it',
        'It falls, from a little below the left end to lower still',
        'It falls, from well below the left end to lower still',
        'It stays where it was, held up by its chain',
      ],
      answer: [0, 1, 2],
      witness: 'Three Shift-clicks of the hand wheel, then take the right worm (four actions): its wheel is freed and the right end falls onto the sill (sprung 2 cm up under it), the left end staying 14 cm up on its chain. Before it fell the right end stood 30 cm above the left in v0 (44 against 13 cm up, cocked 10 degrees), 7 cm above in v1 (21 against 14, 2 degrees) and 4 cm below in v2 (10 against 14).',
      check: {
        witness: [...crank({ times: 15 }), LIFT_OUT],
        read: ({ sim }) => {
          if (sim.held() !== 'worm 3') return -1;
          // How the curtain stood just before the worm came out: the same clicks on a fresh room.
          const before = atStart({ sim: new Sim(sim.desc) });
          play({ sim: before, steps: crank({ times: 15 }) });
          const was = risen({ sim: before }), now = risen({ sim });
          if (Math.abs(was.right - now.right) < SEEN.metres) return 4;
          // Fallen: plainly, the left end staying, to below the left end.
          if (was.right - now.right < SEEN.metres || Math.abs(was.left - now.left) >= SEEN.metres) return -1;
          if (now.left - now.right < SEEN.metres) return -1;
          // How far the right end stood above the left before: well (a curtain cocked 5 degrees or more) or a little.
          const ahead = was.right - was.left;
          return [3, -1, 2, -1, 1, -1, 0][bin({ value: ahead, edges: [-0.15, -0.12, -0.025, 0.025, 0.12, 0.15] })];
        },
      },
    },
    {
      id: 'worm-back-raised',
      kind: 'hidden',
      text: 'If you click the hand wheel ten times, lift out the worm under the right toothed wheel and set it back, what happens?',
      options: [
        'It goes back in, and the curtain stays as it is',
        'It goes back in, turning the hand wheel a little',
        'It will not go in: something is in its way there',
        'It will not go in unless it is turned another way',
      ],
      answer: 2,
      witness: 'Two Shift-clicks of the hand wheel, take the right worm and set it back in its bearings (four actions): refused, "Something is in its way there". With the left end still up on its chain the sill springs up under the curtain, and its trip rod stands in the journal\'s place in the right bearings, so no worm, that one or a spare, goes in until the hand wheel is wound back to its start, in every version.',
      check: wormBack({ before: [...crank({ times: 10 }), LIFT_OUT] }),
    },
    {
      id: 'worm-back-left-raised',
      kind: 'hidden',
      text: 'If you lift out the worm under the right toothed wheel, then click the hand wheel five times, will the worm go back in?',
      // The right end and its drum never move, so a guess that the worm meets its wheel as it left it says it goes in.
      options: [
        'Yes, and the curtain stays as it is',
        'Yes, but it turns the hand wheel a little',
        'No: something is in its way there',
        'No: it fits only turned another way',
      ],
      answer: 2,
      witness: 'Take the right worm, one Shift-click of the hand wheel, and set the worm back (three actions): the left end rises 5 cm alone, the right end staying down on the sill (sprung 2 cm up under it) and its drum at its stop, and the put is refused, "Something is in its way there", in every version. With either end up the sill springs up under the curtain, and its trip rod stands in the right bearings.',
      check: wormBack({ before: [LIFT_OUT, ...crank({ times: 5 })] }),
    },
  ],
});
