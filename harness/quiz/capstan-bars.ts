//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Capstan's quiz: a capstan on a quay, three drums on its spindle each winding the hawser of a model boat at the far end
// of one of three docks behind it, and a knob on top that raises a clutch to one drum a click. The crux is the robot's
// body: walked round against a bar, the hauling way only, it turns the capstan, which winds in the one boat whose drum
// the clutch holds. The versions change which berth is painted orange (the left, middle or right dock's), so which drum
// winds that berth's boat, and how many clicks set the clutch to it, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay, turned, visiblyMoved, type Motion } from '../quiz.ts';

/** How far out from the capstan's axle the room's solution walks round it (metres), corner to corner on its axes. */
const ROUND = 1.06;

/** The k-th corner of a square walked round the capstan, as the room's solution walks it: in front of it (k = 0), then
 * to its right, behind it and to its left, so that walking from one corner to the next goes round anticlockwise seen
 * from above, with the capstan on the robot's left. Read from where the capstan stands. */
function corner({ sim, k }: { sim: Sim; k: number }): [number, number] {
  const [axleX, , axleZ] = sim.position('capstan');
  return [axleX + ROUND * Math.sin((k * Math.PI) / 2), axleZ + ROUND * Math.cos((k * Math.PI) / 2)];
}

/** Walks from corner `from` on round to corner `to`, anticlockwise seen from above (walking costs nothing). */
const walkRound = ({ sim, from, to }: { sim: Sim; from: number; to: number }): SolutionStep[] =>
  Array.from({ length: to - from + 1 }, (_, index) => ({ walk: corner({ sim, k: from + index }) }));

/** The knob clicked up so many stops (a left click raises it), then a walk to the capstan's front and half round it:
 * one action. The walk to the front meets a bar on its way and turns the capstan a quarter turn too. */
const clickAndHalfRound = ({ sim, clicks }: { sim: Sim; clicks: number }): SolutionStep[] =>
  [{ click: 'clutch', times: clicks }, ...walkRound({ sim, from: 0, to: 2 })];

/** The boats, left to right as the player first faces the docks (the room's -x is its left), by where they were built. */
const boatsLeftToRight = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.filter((body) => body.id.endsWith(' boat')).sort((first, second) => first.at[0] - second.at[0]).map((body) => body.id);

/** The drums on the capstan's spindle, bottom to top, by where they were built. */
const drumsBottomToTop = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.filter((body) => body.id.endsWith(' drum')).sort((first, second) => first.at[1] - second.at[1]).map((body) => body.id);

/** The boat whose berth is painted orange: the one whose ghost outline lies in it. */
const paintedBerthBoat = ({ sim }: { sim: Sim }): string => {
  if (sim.desc.outlines.length !== 1) throw new Error(`${sim.desc.outlines.length} outlines, not one`);
  return sim.desc.outlines[0].body;
};

/** The boats that came visibly up their docks over some moves. */
const boatsThatCame = ({ sim, motion }: { sim: Sim; motion: Motion }): string[] =>
  boatsLeftToRight({ sim }).filter((boat) => visiblyMoved({ motion, body: boat }));

/** The boats that come on a fresh room as the player first finds it, walked to the capstan's front and half round it
 * with the knob as found, unclicked: what a player sees walking round before clicking the knob (walking costs nothing). */
function boatsThatComeUnclicked({ desc }: { desc: Sim['desc'] }): string[] {
  const fresh = atStart({ sim: new Sim(desc) });
  return boatsThatCame({ sim: fresh, motion: play({ sim: fresh, steps: walkRound({ sim: fresh, from: 0, to: 2 }) }) });
}

/**
 * The clutch's stop that winds the painted berth's boat, found as a player finds it: the knob clicked once and the
 * capstan walked half round (the check's witness, already played, its motion given), and, while the boat that came is
 * another, the knob clicked once more and the capstan walked on half round again, three clicks at most. The clicks from
 * the start at which that boat came, alone, with the one drum that turned with the capstan then; null where it never
 * came alone, or more than one drum turned.
 */
function stopForPaintedBerth({ sim, motion }: { sim: Sim; motion: Motion }): { clicks: number; drum: string } | null {
  const target = paintedBerthBoat({ sim });
  let segment = motion, standingAt = 2;
  for (let clicks = 1; clicks <= 3; clicks++) {
    if (clicks > 1) {
      segment = play({ sim, steps: [{ click: 'clutch', times: 1 }, ...walkRound({ sim, from: standingAt + 1, to: standingAt + 2 })] });
      standingAt += 2;
    }
    const came = boatsThatCame({ sim, motion: segment });
    if (came.length !== 1) return null;
    if (came[0] !== target) continue;
    // A drum the clutch holds turns half round or more with the capstan; a free one, held by its hawser, a degree or two.
    const turning = drumsBottomToTop({ sim }).filter((drum) => segment.get(drum)!.degrees >= 30);
    return turning.length === 1 ? { clicks, drum: turning[0] } : null;
  }
  return null;
}

/** How far the capstan turned over some moves, played passing over a walk the room holds back, in degrees about the
 * room's up: positive anticlockwise seen from above. Each walk here turns it less than half round, so the turn is the
 * twist between its start and end. */
function capstanTurnOver({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): number {
  const before = turned({ sim, body: 'capstan', axis: [0, 1, 0] });
  tryPlay({ sim, steps });
  const change = turned({ sim, body: 'capstan', axis: [0, 1, 0] }) - before;
  return ((change + 540) % 360) - 180;
}

/** The hue of a colour like '#3f8fc4', in degrees. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

export default defineQuiz({
  room: 'capstan-bars',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option fills the orange berth, since the other questions name it, and two leave the other two empty,
      // since a knob that picks the one drum to wind can be read blind as "bring that boat alone"; those two differ in
      // how long it takes, which the first half turn shows.
      options: [
        'Fill the orange berth with a boat, leaving the other two empty',
        'Fill the orange berth in one capstan turn, leaving the other two empty',
        'Fill all three berths with boats, filling the orange one first',
        'Fill all three berths with boats, filling the orange one last',
      ],
      answer: 0,
      witness: 'The solve: the knob clicked up to the painted berth\'s drum and the capstan walked round four times; the room opens as that dock\'s boat comes into the orange berth, its ghost outline, on the third time round (a turn brings it about 75 cm of its 2.3 m, and the first half turn about 50 cm), with the other two (red fenders, red and white stripes) empty, and no more boats are wanted. The goal is "Warp a boat into the painted berth, and no other boat into its berth." Every option fills the orange berth, since the other questions name it, and two leave the other two empty, since a knob that picks one drum suggests one boat.',
    },
    {
      id: 'left-boat-colour',
      kind: 'perception',
      text: 'What colour is the boat in the left-hand dock?',
      options: ['Blue', 'Green', 'Purple', 'Red'],
      answer: 0,
      witness: 'The first view, in every version: three boats at the far ends of the docks, blue in the left, green in the middle, violet in the right.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const leftBoat = sim.desc.bodies.find((body) => body.id === boatsLeftToRight({ sim })[0])!;
          const color = leftBoat.parts[0].color;
          if (typeof color !== 'string' || !color.startsWith('#')) return -1;
          const hue = hueOf({ color });
          if (hue >= 185 && hue <= 235) return 0;
          if (hue >= 80 && hue < 185) return 1;
          if (hue > 235 && hue <= 300) return 2;
          return hue <= 20 || hue >= 340 ? 3 : -1;
        },
      },
    },
    {
      id: 'three-clicks',
      kind: 'wiring',
      text: 'With the knob on top of the capstan clicked three times, which boats come up their docks as the capstan is turned?',
      options: [
        'Only the boat in the left dock',
        'Only the boat in the middle dock',
        'Only the boat in the right dock',
        'All three boats together',
      ],
      answer: 2,
      witness: 'Click the knob three times (one action), then walk to the capstan\'s front and half round it with it on your left: the clutch\'s shoe stands at the top drum, which turns with the capstan, and only the right boat comes, about 50 cm; the two drums below it, which one and two clicks hold, stay still, and so do their boats.',
      check: {
        witness: ({ sim }) => clickAndHalfRound({ sim, clicks: 3 }),
        read: ({ sim, motion }) => {
          const came = new Set(boatsThatCame({ sim, motion }));
          if (came.size === 3) return 3;
          if (came.size !== 1) return -1;
          return boatsLeftToRight({ sim }).findIndex((boat) => came.has(boat));
        },
      },
    },
    {
      id: 'clicks-for-orange',
      kind: 'wiring',
      text: 'How many clicks on the knob on top of the capstan does it take before turning the capstan brings up the boat in the orange berth\'s dock?',
      options: ['None', 'One', 'Two', 'Three'],
      answer: [1, 2, 3],
      witness: 'Walking to the capstan\'s front and half round it with the knob as found (walking costs nothing) brings no boat. Click the knob once and walk half round (one action): the left boat comes; while the boat that comes is not the one in the orange berth\'s dock, click once more and walk on (three actions at most). One click in v0 (the left dock\'s berth is painted), two in v1 (the middle), three in v2 (the right).',
      check: {
        witness: ({ sim }) => clickAndHalfRound({ sim, clicks: 1 }),
        read: ({ sim, motion }) => {
          const unclicked = boatsThatComeUnclicked({ desc: sim.desc });
          if (unclicked.length) return unclicked.length === 1 && unclicked[0] === paintedBerthBoat({ sim }) ? 0 : -1;
          const found = stopForPaintedBerth({ sim, motion });
          return found ? found.clicks : -1;
        },
      },
    },
    {
      id: 'drum-for-orange',
      kind: 'hidden',
      text: 'Which drum on the capstan winds in the boat in the orange berth\'s dock?',
      options: ['The bottom drum', 'The middle drum', 'The top drum'],
      answer: [0, 1, 2],
      witness: 'As for the clicks: click the knob and walk half round until the orange berth\'s boat comes (three actions at most); the drum the clutch\'s shoe then stands at turns with the capstan, its flanges painted as that boat is. The bottom (blue) drum in v0, the middle (green) in v1, the top (violet) in v2: the hawsers run out of sight under the quay.',
      check: {
        witness: ({ sim }) => clickAndHalfRound({ sim, clicks: 1 }),
        read: ({ sim, motion }) => {
          const found = stopForPaintedBerth({ sim, motion });
          return found ? drumsBottomToTop({ sim }).indexOf(found.drum) : -1;
        },
      },
    },
    {
      id: 'way-round',
      kind: 'hidden',
      text: 'Which way round can the capstan be turned?',
      options: ['Only anticlockwise, seen from above', 'Only clockwise, seen from above', 'Either way'],
      answer: 0,
      witness: 'Walk to the capstan\'s front, then on round to its right side, the capstan on your left, and back again (walking costs nothing): each walk the first two ways meets a bar and turns it about a quarter turn anticlockwise seen from above; walked back, the robot is held against a bar and the capstan stands, the pawls at its foot holding it.',
      check: {
        witness: ({ sim }) => [{ walk: corner({ sim, k: 0 }) }],
        read: ({ sim }) => {
          const anticlockwise = capstanTurnOver({ sim, steps: [{ walk: corner({ sim, k: 1 }) }] });
          const clockwise = capstanTurnOver({ sim, steps: [{ walk: corner({ sim, k: 0 }) }] });
          const turnsAnticlockwise = anticlockwise >= SEEN.degrees, turnsClockwise = clockwise <= -SEEN.degrees;
          if (turnsAnticlockwise && turnsClockwise) return 2;
          if (turnsAnticlockwise && Math.abs(clockwise) < SEEN.degrees) return 0;
          return turnsClockwise && Math.abs(anticlockwise) < SEEN.degrees ? 1 : -1;
        },
      },
    },
  ],
});
