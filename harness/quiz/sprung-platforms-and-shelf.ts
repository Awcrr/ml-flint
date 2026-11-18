//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sprung platforms and shelf's quiz: two platforms on coil springs, a green outline below each where it must settle, a
// narrow shelf between them, and four long planks and two square slabs of one oak on a bench. The crux is that one
// platform's springs are half as stiff, so a piece sinks it twice as far, and only the two slabs together suit the
// outline that wants 7 kg. The versions change which platform is soft and how deep each outline hangs, so which sinks
// further and where the slabs take the left one follow the version; a platform staying level, and a plank, do not.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, turned } from '../quiz.ts';

const PLATFORMS = ['left platform', 'right platform'] as const;
type Platform = (typeof PLATFORMS)[number];

// Where a piece lies on a platform, as the room's solution sets them (its seats): a plank turned a quarter from how it
// lies across the bench, along the platform, 7.5 cm to the front of the middle; a slab 15 cm left or right of that.
const PLANK_FRONT: [number, number] = [0, 0.075];
const SLAB_PLACE = 0.15;

/** A piece taken from the bench and set on a platform, at an offset from its middle: two actions. */
const setOn = ({ piece, platform, offset }: { piece: string; platform: Platform; offset: [number, number] }): SolutionStep[] => [
  { take: piece }, { put: piece, on: platform, offset, rot: [0, 0, 0] },
];

/** How far a platform stands above the green outline hung for it, in metres (below it, negative), by the room's own
 * outline. */
function aboveOutline({ sim, platform }: { sim: Sim; platform: Platform }): number {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === platform);
  if (!outline) throw new Error(`no outline for ${platform}`);
  return sim.position(platform)[1] - outline.at[1];
}

/** A colour's hue in degrees, or -1 for a grey (its channels within 8% of each other). */
function hueOf({ colour }: { colour: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread < 0.08) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

export default defineQuiz({
  room: 'sprung-platforms-and-shelf',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two loads crossed with the shelf used or left empty, every option sending each platform to its outline. No
      // option counts the pieces on the shelf, so a guess at how many pieces there are picks none out; every option
      // names the shelf; and a pair of pieces (as slabs-on-left sets) and a balance (as slab-at-one-end hints) each
      // point to two options. Equal weight is what the crux rules out: the outlines want unlike loads, the deeper
      // (soft-sprung) one the lighter.
      options: [
        'Two pieces on each platform, at its outline; the rest on the shelf',
        'Two pieces on each platform, at its outline; the shelf left empty',
        'Equal weight on each platform, at its outline; the rest on the shelf',
        'Equal weight on each platform, at its outline; the shelf left empty',
      ],
      answer: 0,
      witness: 'The solve: two pieces on each platform bring it down into the green outline hung below it, and the last two planks lie end to end in the shelf, whose floor is painted in the outlines\' colour; balloons fall. The loads are never equal: 7 and 10 kg in v0, 7 and 5 in v1, 4 and 7 in v2. The goal is "Settle each platform at its ghost carrying two pieces lying flat, and lay the other two pieces flat on the shelf, between its rims."',
    },
    {
      id: 'platform-colour',
      kind: 'perception',
      text: 'What colour are the two platforms?',
      options: ['Blue', 'Red', 'Yellow', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: both platforms, with their end boards, are blue (the orchard palette\'s fourth accent, #6b93c9), on grey coils, the outlines green and the pieces oak.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const palette = paletteById(sim.desc.palette);
          const hues = PLATFORMS.map((platform) => {
            const colour = sim.desc.bodies.find((body) => body.id === platform)!.parts[0].color;
            return colour === undefined ? Number.NaN : hueOf({ colour: colourIn({ palette, colour }) });
          });
          const options = hues.map((hue) => {
            if (Number.isNaN(hue)) return -1;
            if (hue < 0) return 3;
            if (hue >= 180 && hue <= 250) return 0;
            if (hue >= 340 || hue <= 15) return 1;
            return hue >= 40 && hue <= 65 ? 2 : -1;
          });
          return options[0] === options[1] ? options[0] : -1;
        },
      },
    },
    {
      id: 'sinks-further',
      kind: 'hidden',
      text: 'Which platform sinks further when the same piece is set on it?',
      options: ['The left platform', 'The right platform', 'Both sink about as far'],
      answer: [0, 1, 0],
      witness: 'The thickest plank (6 kg) set on the left platform, then taken off and set on the right (four actions): it sinks the soft-sprung platform 11.8 cm and the stiff one 5.9 cm, so the left sinks further in v0 and v2 and the right in v1. Any piece sinks the soft one twice as far. The stiff coils are of heavier wire, a little narrower, which only a close look shows.',
      check: {
        witness: setOn({ piece: 'plank 6', platform: 'left platform', offset: PLANK_FRONT }),
        read: ({ sim, motion }) => {
          const leftSank = motion.get('left platform')!.metres;
          const rightSank = play({ sim, steps: setOn({ piece: 'plank 6', platform: 'right platform', offset: PLANK_FRONT }) }).get('right platform')!.metres;
          if (Math.max(leftSank, rightSank) < SEEN.metres) return -1;
          // 5.9 cm apart in every version: within 1.5 cm is about as far.
          if (Math.abs(leftSank - rightSank) < 0.015) return 2;
          return leftSank > rightSank ? 0 : 1;
        },
      },
    },
    {
      id: 'slabs-on-left',
      kind: 'intervention',
      text: 'If you set both square slabs side by side on the left platform, where does the platform come to rest?',
      options: ['Above its green outline, short of it', 'Level with its green outline', 'Below its green outline, past it'],
      answer: [1, 1, 2],
      witness: 'The two slabs (7 kg) set side by side across the left platform (four actions): in v0 the soft springs take them 13.7 cm down into the outline hung 13.7 cm below, in v1 the stiff springs 6.9 cm into the outline 6.9 cm below, and in v2 the soft springs 13.7 cm, 5.9 cm past the outline hung 7.8 cm below.',
      check: {
        witness: [
          ...setOn({ piece: 'slab 2', platform: 'left platform', offset: [-SLAB_PLACE, 0] }),
          ...setOn({ piece: 'slab 5', platform: 'left platform', offset: [SLAB_PLACE, 0] }),
        ],
        read: ({ sim }) => {
          const above = aboveOutline({ sim, platform: 'left platform' });
          // The goal judges the outline to 4 mm; every miss here is 5.9 cm.
          if (Math.abs(above) < 0.01) return 1;
          if (above >= SEEN.metres) return 0;
          return above <= -SEEN.metres ? 2 : -1;
        },
      },
    },
    {
      id: 'slab-at-one-end',
      kind: 'intervention',
      text: 'If you set the thicker square slab at the left end of the left platform, what do the two platforms do?',
      // Whether the left one stays level crossed with whether the right one moves, so that a guided platform's
      // staying level, which genre alone would pick, points to two options; a balance's other pan rising
      // is as plausible blind as two platforms on springs of their own.
      options: [
        'The left sinks and stays level; the right stays put',
        'The left sinks and stays level; the right rises',
        'The left sinks, tipping toward the slab; the right stays put',
        'The left sinks, tipping toward the slab; the right rises',
      ],
      answer: 0,
      witness: 'The thicker slab (5 kg) set in the left half of the left platform (two actions): the platform sinks 9.8 cm (soft springs) or 4.9 cm (stiff) and stays level, since it rides on a slide between its two guide posts, so where on it a piece lies does not matter; the right platform, on a frame and springs of its own, stays where it was.',
      check: {
        witness: setOn({ piece: 'slab 5', platform: 'left platform', offset: [-SLAB_PLACE, 0] }),
        read: ({ sim, motion }) => {
          if (motion.get('left platform')!.metres < SEEN.metres) return -1;
          // The player faces the room's -z, so a positive turn about z lifts the platform's right end, its left down.
          const tilt = turned({ sim, body: 'left platform', axis: [0, 0, 1] });
          const left = Math.abs(tilt) < 2 ? 0 : tilt >= SEEN.degrees ? 2 : -1;
          // The right platform's rise against where it stands in the room as first found.
          const rise = sim.position('right platform')[1] - atStart({ sim: new Sim(sim.desc) }).position('right platform')[1];
          const right = Math.abs(rise) < SEEN.metres ? 0 : rise > 0 ? 1 : -1;
          return left < 0 || right < 0 ? -1 : left + right;
        },
      },
    },
    {
      id: 'plank-unturned',
      kind: 'intervention',
      text: 'If you set a long plank on the left platform without turning it, how does it lie?',
      options: [
        'Across it, ends out over its front and back',
        'Along it, lying between its two end boards',
        'Tipped up, one end resting on an end board',
        'It will not go down on the platform at all',
      ],
      answer: 0,
      witness: 'The plank at the bench\'s left end taken and set on the left platform as carried (two actions): planks lie across the bench, pointing at the back wall, so it lies flat across the platform, 56 cm long on a top 30 cm deep, its ends 13 cm out over the front and back, and the platform sinks. Only turned a quarter does a plank lie along a platform between its end boards, where the goal counts it.',
      check: {
        witness: [{ take: 'plank 4' }, { put: 'plank 4', on: 'left platform' }],
        read: ({ sim }) => {
          if (sim.held() === 'plank 4') return 3;
          const plank = sim.bounds('plank 4'), top = sim.bounds('left platform');
          const tilted = Math.abs(turned({ sim, body: 'plank 4', axis: [1, 0, 0] })) >= 6 || Math.abs(turned({ sim, body: 'plank 4', axis: [0, 0, 1] })) >= 6;
          if (tilted) return 2;
          const outFront = plank.max[2] - top.max[2], outBack = top.min[2] - plank.min[2];
          if (outFront >= SEEN.metres && outBack >= SEEN.metres) return 0;
          return plank.max[0] - plank.min[0] > 0.5 && outFront < 0.01 && outBack < 0.01 ? 1 : -1;
        },
      },
    },
  ],
});
