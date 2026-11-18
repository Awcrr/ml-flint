//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lever and portcullis's quiz: an iron grille at the left, a beam from its top to a post at the right, a blue A-frame
// under the beam that clicks along a floor rail, and a crank whose cable hauls the beam's right end down. The crux is
// that a lever trades force for travel: toward the grille the right end lands on its block with the grille short, and
// away from it the crank, which turns only so hard, stalls. The versions change the block, the lintel, the drum and the
// A-frame's start, so how far left it can go, and whether the crank still lifts two stops to the right, follow them.

import type { Sim } from '../../src/core/sim.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, defineQuiz, tryPlay, visiblyMoved, type Motion } from '../quiz.ts';

/** How far a body has risen from where the room builds it, in metres (down is negative). */
const risenBy = ({ sim, body }: { sim: Sim; body: string }): number =>
  sim.position(body)[1] - sim.desc.bodies.find((candidate) => candidate.id === body)!.at[1];

/** The spacing of a handle's stops, in metres: the cable a crank click winds in, or the A-frame's step along its rail. */
const stopSpacing = ({ sim, handle }: { sim: Sim; handle: string }): number => {
  const slide = sim.desc.joints.find((joint) => joint.id === sim.handle(handle).joint)!;
  return Math.abs(slide.stops![1] - slide.stops![0]);
};

/** How many crank clicks the intervention makes after moving the A-frame: two Shift-clicks, two actions. */
const CRANK_CLICKS = 10;

/** Whether the A-frame (its trestle) moved far enough along its rail over a move to be seen to. */
const aFrameMoved = ({ motion }: { motion: Motion }): boolean => visiblyMoved({ motion, body: 'trestle' });

/** The hue (degrees) of a colour like '#5f8fb0'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'lever-and-portcullis',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two about the lintel (the grille's top, its spikes) and two short of it, so that neither a portcullis's usual
      // goal, the spikes up out of the gateway, nor the lintel alone picks one out.
      options: [
        'Raise the grille until its top meets the lintel',
        'Raise the grille until its spikes reach the lintel',
        'Raise the grille until it hangs halfway to the lintel',
        'Raise the grille until its spikes just clear the sill',
      ],
      answer: 0,
      witness: 'The first view shows the grille\'s orange outline up in the frame, its top under the lintel; the solve (the A-frame clicked to the one stop that works, then the crank wound) ends as the grille comes up against the lintel into it. Its spikes cannot reach the lintel: the grille stops against it. The goal is "Raise the portcullis to its outline."',
    },
    {
      id: 'a-frame-colour',
      kind: 'perception',
      text: 'What colour is the A-frame that stands under the beam?',
      options: ['Blue', 'Red', 'Green', 'Bare wood'],
      answer: 0,
      witness: 'The first view, in every version: a steel-blue A-frame on a sled on the floor rail, the beam running through the cage of rollers on its top (the workshop palette\'s worked colour, #5f8fb0, as the crank\'s drum is).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const trestle = sim.desc.bodies.find((body) => body.id === 'trestle')!;
          const palette = paletteById(sim.desc.palette);
          const own = trestle.parts[0].color;
          const color = typeof own === 'string' ? own : trestle.role === 'worked' ? palette.worked : palette.fixed;
          const hue = hueOf({ color });
          if (hue >= 180 && hue <= 260) return 0;
          if (hue < 15 || hue > 340) return 1;
          if (hue >= 90 && hue < 160) return 2;
          return hue >= 15 && hue <= 45 ? 3 : -1;
        },
      },
    },
    {
      id: 'a-frame-right-clicks',
      kind: 'wiring',
      text: 'If you slide the A-frame toward the grille a stop at a time, how many stops does it go before it will go no further?',
      // One to four, as many as the rail's seven stops could leave that way from where the first view shows it.
      options: ['One stop', 'Two stops', 'Three stops', 'Four stops'],
      answer: [1, 0, 0],
      witness: 'Three clicks on the A-frame as first found, each sliding it a stop toward the grille (three actions; a Shift-click would do it in one): each slides it 25 cm left along the floor rail until it reaches the rail\'s left end, and there the screen says it goes no further. In v0 it starts at the third stop from the left and slides two; in v1 and v2 it starts at the second and slides one. The way was checked in the room: the witness\'s clicks (-1, against the handle\'s own way) carry the A-frame toward the grille, as the read confirms from where it ends against the grille\'s place, and the last click is refused at the rail\'s end. From the spawn that is to the left, across the line of sight (Sim.clickMotion gives +x for +1), so a push on the A-frame\'s right side does it.',
      check: {
        witness: [
          { click: 'fulcrum carriage', times: -1 },
          { click: 'fulcrum carriage', times: -1 },
          { click: 'fulcrum carriage', times: -1 },
        ],
        tolerant: true,
        // How many stops it slid toward the grille, to within a third of a stop, the last click refused at the rail's end
        // (the premise, "until it will go no further"); a slide away from the grille, or one still going, matches none.
        read: ({ sim, refused }) => {
          if (!refused.includes(2)) return -1;
          const step = stopSpacing({ sim, handle: 'fulcrum carriage' });
          const built = sim.desc.bodies.find((body) => body.id === 'trestle')!.at[0];
          const slid = sim.position('trestle')[0] - built;
          const towardGrille = Math.sign(sim.position('portcullis')[0] - built);
          const stops = (slid * towardGrille) / step;
          const nearest = Math.round(stops);
          if (Math.abs(stops - nearest) > 0.3) return -1;
          // The options' slides toward the grille, in stops, in their order; none, or any away, matches none.
          return [1, 2, 3, 4].indexOf(nearest);
        },
      },
    },
    {
      id: 'crank-tips-beam',
      kind: 'wiring',
      text: 'When you work the crank, what does the beam do?',
      options: [
        'Its right end goes down, its left end up',
        'Its right end goes up, its left end down',
        'It slides right through the A-frame',
        'It slides left through the A-frame',
      ],
      answer: 0,
      witness: 'A Shift-click of the crank the way it turns (one action; the other way is at its end): the cable, under the floor pulley, hauls the runner at the beam\'s right end 11 to 20 cm down its post, and the beam\'s left end lifts the yoke above the grille 5 to 14 cm; the beam slides along through the rollers by at most a centimetre.',
      check: {
        witness: [{ click: 'crank', times: 5 }],
        read: ({ sim }) => {
          const rightEnd = risenBy({ sim, body: 'runner' }), leftEnd = risenBy({ sim, body: 'pin' });
          if (rightEnd <= -SEEN.metres && leftEnd >= SEEN.metres) return 0;
          if (rightEnd >= SEEN.metres && leftEnd <= -SEEN.metres) return 1;
          if (Math.abs(rightEnd) >= SEEN.metres || Math.abs(leftEnd) >= SEEN.metres) return -1;
          const slid = sim.position('beam')[0] - sim.desc.bodies.find((body) => body.id === 'beam')!.at[0];
          if (slid >= SEEN.metres) return 2;
          return slid <= -SEEN.metres ? 3 : -1;
        },
      },
    },
    {
      id: 'two-stops-right',
      kind: 'intervention',
      text: 'If you move the A-frame two stops to the right, then work the crank, what happens?',
      options: [
        'The crank turns, and the grille rises off its sill',
        'The crank turns, but the grille stays on its sill',
        'The crank stalls, and the grille stays on its sill',
        'The grille rises a little, then the crank stalls',
      ],
      answer: [0, 2, 0],
      witness: 'Two left clicks on the A-frame, then two Shift-clicks of the crank (three actions): in v0 it stands at stop 4 and the grille rises 41 cm (at the lintel by the 12th click, the solve); in v1 at stop 3, where the fat drum cannot pull enough, the crank takes up the yoke\'s slack and gives up, held back, the grille still on its sill; in v2 at stop 3 the grille rises 13 cm.',
      check: {
        witness: [{ click: 'fulcrum carriage', times: 2 }, { click: 'crank', times: CRANK_CLICKS }],
        // Whether the grille rose plainly (3 cm) or stayed within a centimetre of its sill, and whether the runner at the
        // beam's right end came down most of the way the clicks sent it (the crank turned) or only a few centimetres,
        // the slack in the yoke taken up before it gave up (stalled: under two fifths). A stalled click is accepted and
        // then held back, not refused, so the runner's drop is what tells.
        read: ({ sim }) => {
          const grilleRise = risenBy({ sim, body: 'portcullis' });
          const runnerDrop = -risenBy({ sim, body: 'runner' });
          const sentDrop = CRANK_CLICKS * stopSpacing({ sim, handle: 'crank' });
          if (grilleRise >= SEEN.metres) {
            if (runnerDrop >= 0.8 * sentDrop) return 0;
            return runnerDrop < 0.6 * sentDrop ? 3 : -1;
          }
          if (grilleRise > 0.01) return -1;
          if (runnerDrop >= 0.6 * sentDrop) return 1;
          return runnerDrop < 0.4 * sentDrop ? 2 : -1;
        },
      },
    },
    {
      id: 'a-frame-after-crank',
      kind: 'hidden',
      text: 'If you work the crank, from when on can you no longer slide the A-frame?',
      // Thresholds, so that a load that pins the A-frame, the reading school physics gives, points to the grille
      // lifting, when its weight comes on, not to the first click, which leaves the grille on its sill.
      options: [
        'From the very first click',
        'Once the grille lifts off its sill',
        'Once the crank will turn no further',
        'Never, however far you crank',
      ],
      answer: 0,
      witness: 'One click of the crank, the grille not yet stirred, then a click on the A-frame toward the grille and one away from it (three actions): the beam has tipped a click\'s worth (the right end 2 to 4 cm down), the pawl on the A-frame\'s cage has dropped into the comb behind the beam, and both clicks are held back, the A-frame staying where it stood until the crank is wound back and the beam lies level. So the lock comes with the first click, before the grille has lifted or the crank reached its end.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim }) => {
          // The click must have gone through, the runner a centimetre or more down, with the grille still within a
          // centimetre of its sill, or the premise failed.
          if (risenBy({ sim, body: 'runner' }) > -0.01 || risenBy({ sim, body: 'portcullis' }) > 0.01) return -1;
          const left = aFrameMoved({ motion: tryPlay({ sim, steps: [{ click: 'fulcrum carriage', times: -1 }] }).motion });
          const right = aFrameMoved({ motion: tryPlay({ sim, steps: [{ click: 'fulcrum carriage', times: 1 }] }).motion });
          // Held both ways after one click: the first click locks it. Free either way, the lock (if any) comes later,
          // which this witness does not show, so the check fails rather than guess which.
          return left || right ? -1 : 0;
        },
      },
    },
  ],
});
