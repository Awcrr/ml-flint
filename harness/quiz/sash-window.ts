//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sash window's quiz: a heavy sash with a stone flower box in a cradle on its sill board, lifted from under the board by
// an iron lever that an orange crank turns through a sprung slip catch, to be latched up on a brass bolt, with a
// counterweight, iron discs and a timber prop as decoys. The crux is that the catch slips under the loaded sash but
// carries the bare one, so the box comes off before cranking and goes back once the window is on the bolt. The versions
// mirror the machine (v1), so which way the crank turns, and give it five, six or seven stops: both follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, tryPlay, turned } from '../quiz.ts';

/** The crank turns about the room's z axis, toward the player, who faces -z: a positive turn is anticlockwise as seen. */
const AXIS: [number, number, number] = [0, 0, 1];
/** How near the window must stand to its outline's height to be level with it, in metres: a little more than the
 * outline's own 2.5 cm. The bare window at the crank's last stop stands 6.7 cm above it, the loaded one 24 cm below. */
const LEVEL = 0.03;

/** The crank's last stop, in degrees from where it first stands, as the room's hinge gives its stops. */
function lastStop({ sim }: { sim: Sim }): number {
  const crank = sim.desc.joints.find((joint) => joint.id === sim.handle('crank').joint);
  if (!crank?.stops?.length) throw new Error('the crank has no stops');
  return Math.max(...crank.stops.map((stop) => Math.abs(stop))) * (180 / Math.PI);
}

/** A fresh room as the player first finds it. */
const fresh = ({ desc }: { desc: RoomDesc }): Sim => atStart({ sim: new Sim(desc) });

/** The way of a click (in a solution step's terms, 1 or -1) that turns the crank from where it first stands, found by
 * trying one on a fresh room: the other way, the lever hangs against its stop and the click is refused. */
function upWay({ desc }: { desc: RoomDesc }): 1 | -1 {
  const { refused } = tryPlay({ sim: fresh({ desc }), steps: [{ click: 'crank', times: 1 }] });
  return refused.length ? -1 : 1;
}

/** How many single clicks the crank takes from where it first stands to its last stop, clicked one at a time on a
 * fresh room until it goes no further; null if it never stops within twelve. */
function stopsToEnd({ desc }: { desc: RoomDesc }): number | null {
  const way = upWay({ desc });
  const sim = fresh({ desc });
  for (let clicks = 0; clicks < 12; clicks++) {
    const { refused } = tryPlay({ sim, steps: [{ click: 'crank', times: way }] });
    if (refused.length) return clicks;
  }
  return null;
}

/** The crank clicked from where it first stands to its last stop: one step, a Shift-click and up to two more. */
function toLastStop({ desc }: { desc: RoomDesc }): SolutionStep[] {
  const stops = stopsToEnd({ desc });
  if (stops === null) throw new Error('the crank never came to its last stop');
  return [{ click: 'crank', times: upWay({ desc }) * stops }];
}

/** How far a body has turned the way the crank lifts the window, in degrees from where it was built (the crank's hub
 * and the lever both hang as built). */
const lifted = ({ sim, body }: { sim: Sim; body: string }): number => upWay({ desc: sim.desc }) * turned({ sim, body, axis: AXIS });

/** How far the sash stands above where it first rests, in metres. */
const sashRise = ({ sim }: { sim: Sim }): number => sim.position('sash')[1] - fresh({ desc: sim.desc }).position('sash')[1];

/** How far the window's green outline stands above where the window first rests, in metres (37 cm). */
function outlineRise({ sim }: { sim: Sim }): number {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === 'sash');
  if (!outline) throw new Error('the window has no outline');
  return outline.at[1] - fresh({ desc: sim.desc }).position('sash')[1];
}

// How far up the lever swings, from hanging (0 degrees) to level (90): the loaded window stalls it at 34 degrees, the
// bare one lets it keep up with the crank to 64. The edges stand at 10, halfway (45) and 80, each 10 degrees or more
// from where it ends.
const SWING = [
  'It stays hanging straight down, or nearly',
  'It swings up less than halfway to level',
  'It swings up more than halfway to level',
  'It swings right up to level, or past it',
];
const swingOption = ({ sim }: { sim: Sim }): number => bin({ value: lifted({ sim, body: 'lever' }), edges: [10, 45, 80] });

export default defineQuiz({
  room: 'sash-window',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option keeps the flower box in its cradle, so that the plainest condition, putting a thing back where it
      // belongs, picks none out; they differ in what holds the window up, which the solve shows: the window settles
      // onto the bolt. Not the lever, which still presses under the board at the solve, so it would be half right.
      options: [
        'Hold the window up with the brass bolt, the flower box in its cradle',
        'Hold the window up with the timber prop, the flower box in its cradle',
        'Hold the window up with its iron weight, the flower box in its cradle',
      ],
      answer: 0,
      witness: 'The solve, and the outlines: the window\'s outline stands 37 cm up, its sill board level with the brass bolt, the flower box\'s outline in its cradle on it; put back, the box brings the bare window down off its 44 cm onto the bolt, which holds it at 37 while the prop stands by the wall and the iron weight hangs as ever. The goal is "Raise the sash onto its latch, with the flower box in its cradle on the sill."',
    },
    {
      id: 'box-place',
      kind: 'perception',
      text: 'As you first face the window, where on its sill board does the flower box stand?',
      options: ['At the middle of the board', 'Near the board\'s left end', 'Near the board\'s right end'],
      answer: [0, 2, 1],
      witness: 'The first view: the flower box between its two iron chocks at the middle of the sill board in v0, 54 cm right of it at the lever\'s end in v1 (mirrored), 54 cm left of it at the lever\'s end in v2.',
      // The player faces the room's -z, so right is more x; the board runs 1.24 m along the sash.
      check: {
        witness: [],
        read: ({ sim }) => {
          const offset = sim.position('flower box')[0] - sim.position('sash')[0];
          if (Math.abs(offset) < 0.15) return 0;
          if (offset <= -0.3) return 1;
          return offset >= 0.3 ? 2 : -1;
        },
      },
    },
    {
      id: 'crank-way',
      kind: 'wiring',
      text: 'As you face the window, which way does the orange crank turn to lift the window?',
      options: ['Clockwise', 'Anticlockwise', 'Either way'],
      answer: [1, 0, 1],
      witness: 'Three stops of the crank the way it turns from the start (one action): anticlockwise in v0 and v2, where the lever hangs on the left and its foot swings right under the sill board, clockwise in v1, mirrored; the window rises 13, 9 and 7 cm. A click the other way, on the room reset (two actions more), is refused: the lever hangs against its rubber stop.',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: 3 * upWay({ desc: sim.desc }) }],
        read: ({ sim }) => {
          const crank = turned({ sim, body: 'hub', axis: AXIS });
          if (Math.abs(crank) < SEEN.degrees || sashRise({ sim }) < SEEN.metres) return -1;
          // The other way from the start, on the room reset: refused, unless the crank lifts the window either way.
          const other = fresh({ desc: sim.desc });
          const { refused } = tryPlay({ sim: other, steps: [{ click: 'crank', times: -3 * upWay({ desc: sim.desc }) }] });
          if (!refused.length && sashRise({ sim: other }) >= SEEN.metres) return 2;
          return crank > 0 ? 1 : 0;
        },
      },
    },
    {
      id: 'crank-stops',
      kind: 'hidden',
      text: 'From where it first stands, how many single clicks turn the orange crank as far as it will go?',
      options: ['Four', 'Five', 'Six', 'Seven'],
      answer: [1, 2, 3],
      witness: 'A Shift-click the way the crank turns (five stops), then single clicks until it goes no further (four actions): five stops to its last in v0, six in v1, seven in v2, each to 67 degrees. The loaded window stalls 13 cm up whichever.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const way = upWay({ desc: sim.desc });
          return [{ click: 'crank', times: 5 * way }, { click: 'crank', times: way }, { click: 'crank', times: way }, { click: 'crank', times: way }];
        },
        read: ({ sim, refused }) => {
          const stops = stopsToEnd({ desc: sim.desc });
          if (stops === null || stops < 4 || stops > 7) return -1;
          // The witness's own count: the Shift-click's five and each single click taken before the first refused.
          const firstRefused = refused.length ? Math.min(...refused) : null;
          if (firstRefused === null) return -1;
          const counted = firstRefused === 0 ? stops : 5 + (firstRefused - 1);
          return counted === stops ? stops - 4 : -1;
        },
      },
    },
    {
      id: 'lever-at-top',
      kind: 'intervention',
      // How far the lever swings, not how it stands to the crank: asked against the crank, the question itself would
      // say the two could part.
      // "The dark lever", not "the dark iron lever": read blind, an iron lever can be taken to be heavy, and so to
      // swing partway at best.
      text: 'If you click the orange crank as far as it will go, how far up does the dark lever swing?',
      options: SWING,
      answer: 1,
      witness: 'The crank clicked the way it turns to its last stop (one or two actions, the obvious first try): the lever lifts the loaded window 13 cm and stalls 34 degrees up, less than halfway to level, while the crank goes on to 66 degrees and the catch slips, in every version.',
      check: {
        witness: ({ sim }) => toLastStop({ desc: sim.desc }),
        read: ({ sim }) => (lifted({ sim, body: 'hub' }) >= lastStop({ sim }) - SEEN.degrees ? swingOption({ sim }) : -1),
      },
    },
    {
      id: 'box-off-first',
      kind: 'hidden',
      text: 'If you set the flower box on the floor, then click the orange crank as far as it will go, what does the window do?',
      // Where the window ends against its green outline, plain in the first view: taking the box's weight off plainly
      // lets the window rise, but says nothing of how far, and the plain hope, that it comes to its outline, is wrong.
      // None names the bolt, so that the goal's bolt is not shown to be in the window's way.
      options: [
        'It rises and stops higher than its green outline',
        'It rises and stops level with its green outline',
        'It rises partway, then stops short of its green outline',
        'It hardly rises, staying far below its green outline',
      ],
      answer: 0,
      witness: 'The box taken and set on the floor (two actions, the solution\'s first), then the crank clicked the way it turns to its last stop (one or two): the bare window rises with every click, the lever within 2 degrees of the crank, to 44 cm, its sill board plainly above its green outline\'s at 37, and past the brass bolt, which it pushes back and springs out under, in every version. The catch only slips under the box, which leaves the window stalled 13 cm up, far short of the outline.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const way = upWay({ desc: sim.desc });
          return [{ take: 'flower box' }, { put: 'flower box', at: [way * 0.2, 0, -1.4] }, ...toLastStop({ desc: sim.desc })];
        },
        read: ({ sim, refused }) => {
          if (refused.includes(0) || refused.includes(1)) return -1;
          if (sim.held() === 'flower box' || sim.position('flower box')[1] > 0.3) return -1;
          // The crank refused goes no further that way, and the window stays where it stood; turned, it must reach its
          // last stop.
          if (!refused.includes(2) && lifted({ sim, body: 'hub' }) < lastStop({ sim }) - SEEN.degrees) return -1;
          const rise = sashRise({ sim });
          if (rise < SEEN.metres) return 3;
          const aboveOutline = rise - outlineRise({ sim });
          if (aboveOutline < -LEVEL) return 2;
          return aboveOutline <= LEVEL ? 1 : 0;
        },
      },
    },
  ],
});
