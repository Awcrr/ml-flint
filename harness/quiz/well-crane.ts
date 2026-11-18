//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Well crane's quiz: an iron arm hangs from a pivot on a tall post, a bucket on a hook near its end, and a crank on the
// same axle swings it out through a sprung catch to stand level over a well, on the sprung bolt of a short post. The
// crux is that the catch slips under the loaded arm, which stalls and drops back to its post on the crank's last stop,
// while the bare arm goes out past the bolt. The versions mirror the machine (v1) and change the crank's stops (four, six
// or three), so which way the arm swings, how many clicks the crank takes, and what two clicks do follow the version.

import { Sim } from '../../src/core/sim.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, bin, defineQuiz, turned } from '../quiz.ts';

/** The crank's handle, by its name in the room. */
const CRANK = 'crank';

/** The way (Sim.click's dir) the crank turns from where it starts, as a player finds it: the one way a click on a fresh
 * room is not refused (the other is, the crank at its first stop). */
function outWay({ sim }: { sim: Sim }): 1 | -1 {
  const probe = atStart({ sim: new Sim(sim.desc) });
  return probe.click(probe.handle(CRANK).id, 1, 1).ok ? 1 : -1;
}

/** How many clicks take the crank from where it starts to its last stop, counted on a fresh room as a player counts
 * them: one click at a time, each let settle, until one is refused. */
function clicksToEnd({ sim }: { sim: Sim }): number {
  const way = outWay({ sim });
  const probe = atStart({ sim: new Sim(sim.desc) });
  const handleId = probe.handle(CRANK).id;
  let count = 0;
  while (count < 20 && probe.click(handleId, way, 1).ok) {
    count++;
    probe.settle(4);
  }
  return count;
}

/** The arm's angle from hanging (degrees, unsigned), and how far the crank's hub, its long lever, stands ahead of it. */
function armAndLag({ sim }: { sim: Sim }): { arm: number; lag: number } {
  const arm = turned({ sim, body: 'arm', axis: [0, 0, 1] }), hub = turned({ sim, body: 'hub', axis: [0, 0, 1] });
  return { arm: Math.abs(arm), lag: Math.abs(hub - arm) };
}

/** The hue (degrees) and saturation (0 to 1, the spread of the channels) of a colour like '#c85f52'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread };
}

/** The colour a body is drawn in, as the view gives it: its first part's own, or its role's in the room's palette. */
function drawnColour({ sim, body }: { sim: Sim; body: string }): string {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found) throw new Error(`no body ${body}`);
  const palette = paletteById(sim.desc.palette);
  const own = found.parts[0]?.color;
  if (typeof own === 'string') return own;
  if (typeof own === 'number') return palette.accents[own % palette.accents.length];
  return found.role === 'worked' ? palette.worked : found.role === 'fixed' ? palette.fixed : palette.cargo;
}

// Where the arm stands after a move, as a frame shows it: hanging against its post, partway out, level over the well
// (within 10 degrees of level, the crank's last stop putting it 3 past), or swung on past that.
const ARM_END = [
  'Out level, over the well',
  'Partway out, where it stopped',
  'Back down against its post',
  'Up past level, swung on over',
];
const armEndOption = ({ sim }: { sim: Sim }): number => [2, 1, 0, 3][bin({ value: armAndLag({ sim }).arm, edges: [5, 80, 100] })];

export default defineQuiz({
  room: 'well-crane',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The same arm in all four, and the bucket on its hook, high or low over the well, or set down on its rim or in
      // it. Read blind, the bucket on its hook against three places off it would be a crane's errand, and picked; and,
      // with one hook option down in the well, the hook above it would be where a level arm leaves a bucket with no
      // step more, and picked. So two leave it on its hook, high or low, and nothing in the words says how far it
      // hangs. The first view's outline and ghost show the bucket hanging on its hook high over the well.
      options: [
        'Swing the arm level over the well, the bucket on its hook high over it',
        'Swing the arm level over the well, the bucket on its hook low over it',
        'Swing the arm level over the well, the bucket set down in the well',
        'Swing the arm level over the well, the bucket set on the well\'s rim',
      ],
      answer: 0,
      witness: 'The solve: the bucket off, the bare arm cranked out past the bolt, the bucket hung back on its hook; balloons as the arm settles level in its outline over the well with the bucket in its ghost on the hook, high over the water. The first view shows both outlines. The goal is "Swing the crane arm out into its outline over the well, with the bucket on its hook."',
    },
    {
      // Read blind, the crank's colour would be picked red, the colour games give a control; the bucket's has no such
      // habit, a well's bucket in a picture as often wooden as iron. No option is green, the colour of its ghost over
      // the well.
      id: 'bucket-colour',
      kind: 'perception',
      text: 'What colour is the bucket?',
      options: ['Grey', 'Brown', 'Red', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the bucket hanging on the arm\'s hook by the foot of the tall post is drawn a slate grey (#6f7e8c) with darker iron bands, against the brown timber and floor; its ghost over the well is the goal\'s green outline.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, saturation } = hueOf({ color: drawnColour({ sim, body: 'bucket' }) });
          if (saturation < 0.2) return 0;
          if (hue >= 15 && hue < 40) return 1;
          if (hue >= 340 || hue < 15) return 2;
          return hue >= 40 && hue < 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'arm-swings-which-way',
      kind: 'wiring',
      text: 'When the crank is first turned, which way does the arm swing?',
      options: ['Up and out to the right', 'Up and out to the left', 'Neither way: only the crank turns', 'Neither way: the crank is locked'],
      answer: [0, 1, 0],
      witness: 'One click of the crank, the way it goes (one action; the other way is refused, the crank at its first stop): the arm swings up 14 to 29 degrees with the bucket on, its hook out to the right in v0 and v2, to the left in v1, the machine mirrored, towards the well. Which button turns it which way in play is set by the push rule at the spot clicked, not by the sign of a solution\'s click, so the question names neither.',
      check: {
        witness: ({ sim }) => [{ click: CRANK, times: outWay({ sim }) }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.length) return 3;
          // The hook hangs from a peg on the arm, under the pivot as first found: where it has swung to tells the way.
          const across = sim.position('hook')[0] - sim.position('post')[0];
          if (across > 0.1) return 0;
          if (across < -0.1) return 1;
          return Math.abs(turned({ sim, body: 'hub', axis: [0, 0, 1] })) > 5 ? 2 : -1;
        },
      },
    },
    {
      id: 'two-clicks',
      kind: 'intervention',
      text: 'If you turn the crank two clicks from where it starts, what does the arm do?',
      options: [
        'It swings out in step with the crank\'s long lever',
        'It stops partway, the long lever going on alone',
        'It stays hanging while the crank\'s long lever turns',
        'It swings right out to level, over the well',
      ],
      answer: [1, 0, 1],
      witness: 'Two clicks of the crank, the way it goes (one action). In v0 and v2 the stops are 24.5 and 32.7 degrees, so the second takes the lever past where the catch can hold the loaded arm (26 degrees in v0, 32 in v2): the arm stops at 26 or 33 as the lever goes on to 45 or 60, 19 or 27 degrees ahead. In v1 the stops are 16.3, and the arm is at 26 with the lever at 30, together; it is the third click there that leaves it behind.',
      check: {
        witness: ({ sim }) => [{ click: CRANK, times: 2 * outWay({ sim }) }],
        read: ({ sim }) => {
          const { arm, lag } = armAndLag({ sim });
          if (arm < 5) return 2;
          if (arm > 80) return 3;
          if (lag < 8) return 0;
          return lag >= 12 ? 1 : -1;
        },
      },
    },
    {
      id: 'crank-to-the-end',
      kind: 'intervention',
      text: 'If you turn the crank as far as it will go from where it starts, where does the arm end up?',
      options: ARM_END,
      answer: 2,
      witness: 'The crank clicked out to its last stop with the bucket on (one action, two in v1\'s six stops): the arm stalls at 26 degrees (33 in v2) as the lever goes on, and on the last click, the lever 52.5 degrees ahead, the catch goes over into its next notch and the arm drops back against the pad on the tall post, the lever left out at the top.',
      check: {
        witness: ({ sim }) => [{ click: CRANK, times: clicksToEnd({ sim }) * outWay({ sim }) }],
        read: armEndOption,
      },
    },
    {
      id: 'clicks-to-the-end',
      kind: 'hidden',
      text: 'How many single clicks turn the crank from where it starts until it goes no further?',
      options: ['Three', 'Four', 'Five', 'Six'],
      answer: [1, 3, 0],
      witness: 'The crank clicked out stop by stop until a click is refused ("It goes no further that way"), as the obvious first try does with the bucket on: four clicks in v0, six in v1, three in v2, the arm dropping back on the last of them. Two or three actions as the room counts them (the clicks, a Shift-click\'s worth to an action, then the refused one); a player counting one click at a time makes four to seven.',
      check: {
        witness: ({ sim }) => {
          const way = outWay({ sim });
          return [{ click: CRANK, times: clicksToEnd({ sim }) * way }, { click: CRANK, times: way }];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          // The clicks to the last stop all taken, and the one after refused.
          if (refused.length !== 1 || refused[0] !== 1) return -1;
          return [3, 4, 5, 6].indexOf(clicksToEnd({ sim }));
        },
      },
    },
  ],
});
