//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scale and shelf, with a toy: a beam scale under a high shelf, a ball in one pan, a catch holding the beam level by the
// other arm, three iron weights on a table, and on the windowsill a toy seesaw held by a little catch of its own. The
// crux is that a beam held level and overloaded throws: the catch pulled bare only lifts the ball to the top of its
// swing, while the 5 kg weight set in the empty pan first, the catch holding, flings it into the basket. The versions
// mirror the scale (ball left in v0, right in v1), so which end of the beam is the heavier follows the version.

import { length, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, goalHolds, turned } from '../quiz.ts';

/** Where a body stands in the room as the player first finds it: on a fresh room come to rest. */
const asFound = ({ sim, body }: { sim: Sim; body: string }) => atStart({ sim: new Sim(sim.desc) }).position(body);

/** The scale's two pans, the one the ball starts in and the empty one, by where the room builds them. */
function pans({ sim }: { sim: Sim }): { ballPan: string; emptyPan: string } {
  const built = (id: string) => sim.desc.bodies.find((body) => body.id === id)!.at;
  const ball = built('ball');
  const offBall = (pan: string) => Math.abs(built(pan)[0] - ball[0]);
  return offBall('left pan') < offBall('right pan') ? { ballPan: 'left pan', emptyPan: 'right pan' } : { ballPan: 'right pan', emptyPan: 'left pan' };
}

/** The beam's turn about the room's z axis, in degrees from level: positive with its left end down. */
const beamTurn = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'beam', axis: [0, 0, 1] });

/** One click on the scale's catch as first found: it slides out to its stop. */
const PULL_CATCH: SolutionStep = { click: 'arrest', times: 1 };

/** What the beam does with a weight set in one of its pans, the catch untouched. */
const WEIGHTED = ['Neither end moves', 'The weighted end sinks part of the way', 'The weighted end sinks all the way to its stop'];
/** Which of WEIGHTED the beam did: level within 2 degrees; or the weighted pan down, on its stop (34 degrees) from 30, part
 * of the way from SEEN; or no option (the other end down, or a turn too small to see). */
function weightedOption({ sim, weightedPan }: { sim: Sim; weightedPan: string }): number {
  const angle = Math.abs(beamTurn({ sim }));
  if (angle < 2) return 0;
  if (sim.position(weightedPan)[1] > asFound({ sim, body: weightedPan })[1]) return -1;
  if (angle >= 30) return 2;
  return angle >= SEEN.degrees ? 1 : -1;
}

/** The hue (degrees), saturation (the spread of the channels, 0 to 1) and lightness (0 to 1) of a colour like '#6b93c9'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread, lightness };
}

const BALL_COLOURS = ['Blue', 'Red', 'White', 'Yellow'];
/** The scale's ball's colour as the first view draws it, as one of BALL_COLOURS, or -1 for none of them. */
function ballColour({ sim }: { sim: Sim }): number {
  const colour = sim.desc.bodies.find((body) => body.id === 'ball')?.parts[0]?.color;
  if (colour === undefined) return -1;
  const { hue, saturation, lightness } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
  if (saturation < 0.15) return lightness > 0.85 ? 2 : -1;
  if (hue >= 190 && hue < 250) return 0;
  if (hue >= 345 || hue < 15) return 1;
  return hue >= 40 && hue < 70 ? 3 : -1;
}

export default defineQuiz({
  room: 'scale-and-shelf-toy',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Get the scale\'s ball into the basket on the high shelf',
        'Get the scale\'s ball onto the toy\'s little shelf',
        'Get the toy\'s green ball into the basket on the high shelf',
        'Get the toy\'s green ball onto the toy\'s little shelf',
      ],
      answer: 0,
      witness: 'The solve: the 5 kg weight set in the empty pan, the catch pulled, and the ball is flung from its pan into the basket on the shelf over the scale, and balloons fall. The goal is "Get the ball into the basket on the high shelf." The options cross the two balls with the two shelves, so that "the goal is the scale\'s ball\'s" picks two of them.',
      check: { witness: ({ sim }) => [{ take: 'weight 5' }, { put: 'weight 5', on: pans({ sim }).emptyPan }, PULL_CATCH], read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'ball-colour',
      kind: 'perception',
      text: 'What colour is the ball in the scale\'s pan?',
      options: BALL_COLOURS,
      answer: 0,
      witness: 'The first view, in both versions: a blue ball sits in the pan at the beam\'s left end (v0) or right end (v1), its top showing over the brass rim. No other question gives its colour; the toy\'s ball, named green, is not among the options.',
      check: { witness: [], read: ballColour },
    },
    // No question names the scale's catch or asks what pulling it does to the ball. A premise that clicks it tells a
    // reader a catch holds the beam, which gives away the two questions on a weight set in a pan; and its outcome, the
    // ball riding up and staying in its pan, is what a puzzle's "the obvious way up falls short" picks. This question
    // asks of the same click in words that pick no side.
    {
      id: 'heavier-end',
      kind: 'hidden',
      text: 'As the room starts, which end of the scale\'s beam is the heavier?',
      options: ['The left end', 'The right end', 'Neither end'],
      answer: [1, 0],
      witness: 'One click on the scale\'s catch (one action, the trap): it slides out and the beam creeps 34 degrees down to its stop on the catch\'s side, the far side from the ball, which is 0.05 kg the heavier with the ball in its pan: the right end in v0, the left in v1.',
      check: {
        witness: [PULL_CATCH],
        read: ({ sim }) => {
          const angle = beamTurn({ sim });
          if (angle > 15) return 0;
          if (angle < -15) return 1;
          return Math.abs(angle) < 3 ? 2 : -1;
        },
      },
    },
    {
      id: 'largest-held',
      kind: 'hidden',
      text: 'If you set the largest dark weight in the scale\'s empty pan, what does the beam do?',
      options: WEIGHTED,
      answer: 0,
      witness: 'The solution\'s first two steps: the 5 kg weight taken from the table and set in the empty pan (two actions). The beam stays level within a degree: the catch, its lips round the bar, holds it under the heaviest load.',
      check: {
        witness: ({ sim }) => [{ take: 'weight 5' }, { put: 'weight 5', on: pans({ sim }).emptyPan }],
        read: ({ sim }) => weightedOption({ sim, weightedPan: pans({ sim }).emptyPan }),
      },
    },
    {
      id: 'smallest-in-left',
      kind: 'intervention',
      text: 'If you set the smallest dark weight in the scale\'s left pan, what does the beam do?',
      options: WEIGHTED,
      answer: 0,
      witness: 'The 0.25 kg weight taken from the table and set in the left pan (two actions): beside the ball in v0, its side now 0.2 kg the heavier; in the empty pan in v1, the catch\'s side now 0.3 kg the heavier. The beam stays level within half a degree in both: the catch, its lips round the bar from the front, holds it either way. The pan is named by its side, not as the ball\'s, so that a reader cannot take the ball\'s end to be down on its stop already.',
      check: {
        witness: [{ take: 'weight 0.25' }, { put: 'weight 0.25', on: 'left pan' }],
        read: ({ sim }) => weightedOption({ sim, weightedPan: 'left pan' }),
      },
    },
    {
      id: 'toy-catch',
      kind: 'wiring',
      text: 'If you click the red handle on the toy seesaw by the window, what does the toy\'s green ball do?',
      options: [
        'It goes down with its end of the seesaw',
        'It goes up with its end of the seesaw',
        'It is thrown up onto the toy\'s little shelf',
        'It is thrown off the seesaw onto the sill',
      ],
      answer: 0,
      witness: 'One click on the toy\'s catch (one action): it slides out and the bare plank tips 34 degrees onto its stop, the cup\'s end the heavier, so the pea goes down 26 cm in its cup and nothing is thrown. Only with the block in the tray first does the plank throw the pea onto its shelf.',
      check: {
        witness: [{ click: 'toy catch', times: 1 }],
        read: ({ sim }) => {
          const pea = sim.position('pea'), start = asFound({ sim, body: 'pea' });
          if (length(sub(pea, sim.position('toy cup'))) < 0.08) {
            const rise = pea[1] - start[1];
            if (rise < -0.1) return 0;
            return rise > 0.1 ? 1 : -1;
          }
          const shelf = sim.bounds('toy shelf');
          const overShelf = pea[0] > shelf.min[0] && pea[0] < shelf.max[0] && pea[2] > shelf.min[2] && pea[2] < shelf.max[2];
          if (overShelf && pea[1] > start[1] + 0.2) return 2;
          return pea[1] < start[1] ? 3 : -1;
        },
      },
    },
  ],
});
