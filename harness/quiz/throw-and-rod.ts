//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Magazine and chute's quiz: a crank turns a big gear half a turn a click, and a rod from a pin on it drives a long bar
// along a lane, pushing a green block off its end into a bin; a second green block rests on the bar in a glass box over
// the lane and drops once the bar's end is drawn back past it. The crux is to stop the stroke between that block and a
// red catch behind the box, which drops past it and holds the bar back: the yellow post (the rod's end) moves the stroke
// 15 cm a click, the pin 5. The versions move the box along the lane, so what clicks of the post do there follow them.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** One click of the yellow post (the rod's block on the bar), the way it goes from the start: the bar slides back. */
const POST_CLICK: SolutionStep = { click: 'rod block', times: 1 };

/** How close to an edge between two options the bar's end may stop and still be read: a frame shows 2 cm plainly. */
const MARGIN = 0.02;

/** The bar's end by the green block on the lane (the paddle): the ram's solid parts' far end toward the bin. */
const barEnd = ({ sim }: { sim: Sim }): number => sim.bounds('ram').max[0];

/** The glass box over the lane, from its back wall's back face to its front wall's front face, along the lane. */
const boxSpan = ({ sim }: { sim: Sim }): { back: number; front: number } => {
  const glass = sim.bounds('magazine glass');
  return { back: glass.min[0], front: glass.max[0] };
};

/** The same room as first found, to compare with. */
const fresh = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** Whether the green block in the glass box has dropped off the bar's top onto the lane (5.5 cm down when it does). */
const boxBlockDropped = ({ sim }: { sim: Sim }): boolean =>
  sim.position('magazine block')[1] < fresh({ sim }).position('magazine block')[1] - SEEN.metres;

/** Which way along the lane the bin lies from the bar, as a sign of x (+1: the bin is at the room's +x). */
const towardBin = ({ sim }: { sim: Sim }): number => {
  const bin = sim.desc.zones.find((zone) => zone.id === 'bin')!;
  return Math.sign(bin.at[0] - sim.position('ram')[0]);
};

/** Where the bar's end stands against the glass box: 0 short of it (on the bin's side), 1 under it, 2 past it (on the
 * gears' side), or -1 within MARGIN of the box's front or back, too near to tell. The bin lies at the room's +x. */
const againstBox = ({ sim }: { sim: Sim }): number => {
  const end = barEnd({ sim }), box = boxSpan({ sim });
  if (Math.abs(end - box.front) < MARGIN || Math.abs(end - box.back) < MARGIN) return -1;
  if (end > box.front) return 0;
  return end > box.back ? 1 : 2;
};

/** The hue (degrees) and saturation (0 to 1, the spread of the channels) of a colour like '#e07a4a'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread };
};

/** Two colours mixed half and half, as a painted zone (drawn at half opacity) shows over the part under it. */
const halfAndHalf = ({ over, under }: { over: string; under: string }): string => '#' + [1, 3, 5]
  .map((start) => Math.round((parseInt(over.slice(start, start + 2), 16) + parseInt(under.slice(start, start + 2), 16)) / 2).toString(16).padStart(2, '0'))
  .join('');

export default defineQuiz({
  room: 'throw-and-rod',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option delivers both blocks to the bin, since two blocks and a bin point to "both into the bin" over
      // options that send one; they differ in what else holds, which plays show: the slab rides a guide and never
      // leaves the box, the room is solved with the bar forward, and no solve leaves out the post or the crank. No
      // option names the red catch, which would tell where the bar stops in overshoot-and-back.
      options: [
        'Get both green blocks into the bin, the glass box\'s dark slab left in',
        'Get both green blocks into the bin, the blue bar back where it started',
        'Get both green blocks into the bin, the yellow post never clicked',
        'Get both green blocks into the bin, the crank never clicked',
      ],
      answer: 0,
      witness: 'The solve (four actions): the pin and the yellow post clicked so the bar\'s end draws back just past the box\'s block, which drops, then the crank and the post clicked home push both blocks off the lip, the lane\'s block ahead, down the chute into the bin, and the room is solved there, the bar\'s end 35 to 40 cm forward of where it started. The goal is "Feed both blocks down the chute into the bin." The dark slab over the box\'s block rides a guide: it settles 3 cm when the block drops and never leaves the glass box. Without the post the pin and the crank draw the bar back 10 cm at most, short of the box, so its block never drops; without the crank the bar never comes forward of where it started, so neither block reaches the lip.',
    },
    {
      id: 'bin-floor',
      kind: 'perception',
      text: 'What colour is the floor of the bin?',
      options: ['Orange', 'Grey', 'Green', 'Blue'],
      answer: 0,
      witness: 'The first view, in every version: the bin on its stand past the right end of the bench, its floor painted a pale orange (the workshop palette\'s goal colour, #e07a4a, at half opacity over the cream of the bench).',
      // The bin's floor is the bench's (no colour of its own, so the palette's colour for fixed parts), and the bin a
      // painted zone over it in the goal colour, drawn at half opacity (src/view/scene.ts).
      check: {
        witness: [],
        read: ({ sim }) => {
          const bin = sim.desc.zones.find((zone) => zone.id === 'bin');
          const palette = paletteById(sim.desc.palette);
          const floor = bin?.look === 'paint' ? halfAndHalf({ over: palette.goal, under: palette.fixed }) : palette.fixed;
          const { hue, saturation } = hueOf({ color: floor });
          if (saturation < 0.12) return 1;
          if (hue >= 12 && hue < 45) return 0;
          if (hue >= 90 && hue < 185) return 2;
          return hue >= 190 && hue < 250 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-click',
      kind: 'intervention',
      text: 'If you click the crank on the small gear once, what happens to the green block near the lane\'s end?',
      options: [
        'The blue bar pushes it off the lane, down into the bin',
        'The blue bar pushes it along, but it stops short of the end',
        'It stays put; the blue bar draws back away from it',
        'It stays put; the gears turn but the bar does not',
      ],
      answer: 0,
      witness: 'One click of the crank, either way (one action): the big gear turns half a turn, its pin from the back to the front, and the bar comes forward 30 cm, pushing the block off the lip and down the chute into the bin.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim, motion }) => {
          if (sim.inZone('block', 'bin')) return 0;
          if (motion.get('block')!.metres >= SEEN.metres) return 1;
          if (motion.get('ram')!.metres < SEEN.metres) return 3;
          return (barEnd({ sim }) - barEnd({ sim: fresh({ sim }) })) * towardBin({ sim }) < 0 ? 2 : -1;
        },
      },
    },
    {
      id: 'post-click',
      kind: 'wiring',
      text: 'If you click the yellow post on the blue bar once, what moves?',
      // Every option moves the bar, and none says which way: the other questions tell that post clicks draw the bar's
      // end toward the glass box. What they leave open is what the post does.
      options: [
        'The blue bar slides; the post stays where it is',
        'The post and the blue bar slide opposite ways',
        'The post and the blue bar slide together',
        'The big gear turns, and the post and bar with it',
      ],
      answer: 0,
      witness: 'One click of the yellow post, the way it goes from the start (one action; the other way it goes no further): it steps 15 cm along the bar toward the bar\'s end, but the rod holds it where it is, so the bar slides 15 cm back under it, away from the bin; the post and the big gear stay put.',
      check: {
        witness: [POST_CLICK],
        read: ({ sim, motion }) => {
          if (motion.get('disc')!.degrees >= SEEN.degrees) return 3;
          const postMoved = motion.get('rod block')!.metres >= SEEN.metres, barMoved = motion.get('ram')!.metres >= SEEN.metres;
          if (!barMoved) return -1;
          if (!postMoved) return 0;
          const start = fresh({ sim });
          const post = sim.position('rod block')[0] - start.position('rod block')[0], bar = sim.position('ram')[0] - start.position('ram')[0];
          return Math.sign(post) === Math.sign(bar) ? 2 : 1;
        },
      },
    },
    {
      id: 'pin-and-post',
      kind: 'wiring',
      text: 'Compared with one click of the yellow post, which way does one click of the pin on the big gear move the blue bar?',
      // Which way, not how far: that a pin on a gear makes the finer step is what a reader knows of cranks.
      options: ['The same way as the post\'s click', 'The opposite way to the post\'s click', 'Neither way; the bar does not move'],
      answer: 0,
      witness: 'One click of the pin, then one of the yellow post, each the way it goes from the start (two actions; the other way neither goes any further): the pin steps out along its slot and draws the rod, the post and the bar back 5 cm, away from the bin; the post\'s click slides the bar 15 cm further back, the same way.',
      check: {
        witness: [{ click: 'crank pin', times: 1 }],
        read: ({ sim, motion }) => {
          const start = fresh({ sim });
          const byPin = sim.position('ram')[0] - start.position('ram')[0];
          if (motion.get('ram')!.metres < SEEN.metres) return 2;
          const before = sim.position('ram')[0];
          play({ sim, steps: [POST_CLICK] });
          const byPost = sim.position('ram')[0] - before;
          if (Math.abs(byPost) < SEEN.metres) return -1;
          return Math.sign(byPin) === Math.sign(byPost) ? 0 : 1;
        },
      },
    },
    {
      id: 'post-three-times',
      kind: 'intervention',
      text: 'If you click the yellow post three times, where does the blue bar\'s end nearer the bin come to rest?',
      options: ['Short of the glass box', 'Under the glass box', 'Past the glass box'],
      answer: [2, 1, 0],
      witness: 'Three clicks of the yellow post (three actions) draw the bar\'s end back 45 cm. In v0, where the box\'s back stands 35 cm behind it, the end goes 10 cm past the box and its block drops onto the lane (the red catch with it); in v1 (55 cm) it stops under the box, 6 cm inside its front; in v2 (65 cm) it stops 4 cm short of the box.',
      check: {
        witness: [POST_CLICK, POST_CLICK, POST_CLICK],
        read: ({ sim }) => {
          const where = againstBox({ sim }), dropped = boxBlockDropped({ sim });
          // Past the box, its block drops; short of it or under it, the block still rests on the bar.
          if (where === 2) return dropped ? 2 : -1;
          return dropped ? -1 : where;
        },
      },
    },
    {
      id: 'post-first-under',
      kind: 'intervention',
      text: 'Clicking the yellow post one click at a time, on which click does the blue bar\'s end nearer the bin first go under the glass box?',
      options: ['The first', 'The second', 'The third', 'The fourth'],
      answer: [1, 2, 3],
      witness: 'The yellow post clicked once at a time (four actions at most), the bar\'s end drawn back 15 cm a click: it first goes under the glass box on the second click in v0 (the box\'s front 19 cm behind it), the third in v1 (40 cm) and the fourth in v2 (50 cm), each time 6 to 11 cm inside the box\'s front, the click before 4 to 9 cm short of it.',
      check: {
        witness: [POST_CLICK, POST_CLICK, POST_CLICK, POST_CLICK],
        read: ({ sim }) => {
          // Watched click by click on a fresh room, as a player clicking one at a time sees it.
          const watched = fresh({ sim });
          for (let click = 1; click <= 4; click++) {
            play({ sim: watched, steps: [POST_CLICK] });
            const where = againstBox({ sim: watched });
            if (where < 0) return -1;
            if (where === 1) return click - 1;
            if (where === 2) return -1; // past the box with no click under it: it went by in one step
          }
          return -1;
        },
      },
    },
    {
      id: 'overshoot-and-back',
      kind: 'hidden',
      text: 'If you Shift-click the yellow post, then Shift-click it back the other way, where does the blue bar come to rest?',
      options: [
        'With its end back where it started, near the lane\'s end',
        'With its end just past the glass box, on the gears\' side',
        'With its end under the glass box, against its green block',
        'With its end still far back, where the first Shift-click left it',
      ],
      answer: 1,
      witness: 'A Shift-click of the yellow post, then a Shift-click back (two actions): the post goes to its last stop and the bar\'s end 80 cm back, past the box and the red catch behind it, so the box\'s block drops and the catch drops in front of the bar\'s end. Clicked back, the bar comes forward only until the catch holds it, its end just past the box on the gears\' side: against the catch in v0 and v2, 1.4 cm from the box, and 1 cm short of it in v1, 5 cm from the box, where the stalled post settles back to its nearest stop.',
      check: {
        witness: [{ click: 'rod block', times: 5 }, { click: 'rod block', times: -5 }],
        read: ({ sim }) => {
          const end = barEnd({ sim }), start = barEnd({ sim: fresh({ sim }) });
          const farBack = fresh({ sim });
          play({ sim: farBack, steps: [{ click: 'rod block', times: 5 }] });
          const box = boxSpan({ sim });
          if (Math.abs(end - start) < 0.05) return 0;
          // Held by the dropped catch, 1 to 2.3 cm past the box's back wall: the bar's end stops within 10 cm of the box.
          if (end < box.back && end > box.back - 0.1) return 1;
          if (end >= box.back && end <= box.front) return 2;
          return Math.abs(end - barEnd({ sim: farBack })) < 0.05 ? 3 : -1;
        },
      },
    },
  ],
});
