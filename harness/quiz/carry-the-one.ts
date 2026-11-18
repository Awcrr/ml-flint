//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Funnels and flags' quiz: four rockers behind glass, stepping down to the right, each with a flag below it and a
// funnel above, and two steel balls on a stand. A ball dropped on a rocker tips it over, and stops in the small tray
// under it if the rocker rested with its right end down, or runs on down the chute to the next if not: the rockers count
// in binary. The crux is that both balls must end in trays: a ball in the funnel furthest right sets every flag to its
// outline at once and leaves the second ball nowhere to go. The room has one version, so no answer follows a version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

/** The rockers, left to right as the player faces the case: the first under the funnel furthest left. */
const ROCKERS = ['rocker 1', 'rocker 2', 'rocker 4', 'rocker 8'];
const BALLS = ['left ball', 'right ball'];
/** Where a ball comes to rest past every rocker: off the end of the last chute, in the case's far right step, the one
 * with no funnel or rocker. */
const PAST_THE_END = ROCKERS.length;

/** Where the mouth of a funnel is, by its number from the left (1 to 4), as the room seats a ball put in it. */
const mouthOf = ({ sim, funnel }: { sim: Sim; funnel: number }) => {
  const seat = sim.desc.seats.find((candidate) => candidate.name === `funnel ${funnel} mouth`);
  if (!seat) throw new Error(`no funnel ${funnel}`);
  return seat.at;
};

/** A ball taken from the stand and put in a funnel's mouth, by the funnel's number from the left: two actions. */
const drop = ({ sim, ball, funnel }: { sim: Sim; ball: string; funnel: number }): SolutionStep[] => [
  { take: ball }, { put: ball, at: mouthOf({ sim, funnel }) },
];

/** Which way each rocker rests, left to right: -1 with its right end down, 1 with its left end down (they rest 20
 * degrees over, on one stop or the other), 0 for one caught between. */
const leansOf = ({ sim }: { sim: Sim }): number[] => ROCKERS.map((rocker) => {
  const angle = turned({ sim, body: rocker, axis: [0, 0, 1] });
  if (angle <= -10) return -1;
  return angle >= 10 ? 1 : 0;
});

/**
 * Where a ball has come to rest: the rocker (0 to 3, from the left) in whose small tray it lies, PAST_THE_END for one
 * in the case's far right step, or null for one anywhere else (in the hand, on the stand, still falling). Each tray lies
 * under its rocker and to its left: a ball rests in it 28 cm left of the pivot and 23 cm below.
 */
function restingPlace({ sim, ball }: { sim: Sim; ball: string }): number | null {
  if (sim.held() === ball) return null;
  const [x, y, z] = sim.position(ball);
  // Behind the glass, in the channel the balls run in.
  if (z > -2.7) return null;
  const hubs = ROCKERS.map((rocker) => sim.position(rocker));
  const tray = hubs.findIndex((hub) => x > hub[0] - 0.34 && x < hub[0] - 0.04 && y > hub[1] - 0.32 && y < hub[1] - 0.14);
  if (tray >= 0) return tray;
  const last = hubs[hubs.length - 1];
  return x > last[0] + 0.3 && y < last[1] ? PAST_THE_END : null;
}

/** How the rockers rested and which trays held a ball before each of a run of drops, and where the dropped ball came
 * to rest: the drops played on a fresh room one by one, since a witness played through to rest keeps only where things
 * end. */
function watchDrops({ desc, drops }: { desc: RoomDesc; drops: { ball: string; funnel: number }[] }) {
  const sim = atStart({ sim: new Sim(desc) });
  return drops.map(({ ball, funnel }) => {
    const leans = leansOf({ sim });
    const held = ROCKERS.map((_, tray) => BALLS.some((other) => restingPlace({ sim, ball: other }) === tray));
    play({ sim, steps: drop({ sim, ball, funnel }) });
    return { leans, held, start: funnel - 1, landed: restingPlace({ sim, ball }) };
  });
}

// Where a ball dropped in a funnel comes to rest, from the rocker under that funnel. Asked only of a ball dropped in
// the first or the second funnel, where "that same rocker", "the next rocker to the right" and "the rocker furthest
// right" are three different rockers.
const REST = [
  'In the small tray under that same rocker',
  'In the small tray under the next rocker to the right',
  'In the small tray under the rocker furthest right',
  'In the far right step of the case, past every rocker',
];
const restOption = ({ start, landed }: { start: number; landed: number | null }): number => {
  const last = ROCKERS.length - 1;
  if (landed === null || start + 1 >= last) return -1;
  if (landed === PAST_THE_END) return 3;
  if (landed === start) return 0;
  if (landed === start + 1) return 1;
  return landed === last ? 2 : -1;
};

// How many flags match their outlines after a drop, asked of two funnels in the same words.
const MATCHING = ['None of them', 'Only one', 'Two of them', 'All but one', 'All of them'];
const matchingOption = ({ sim }: { sim: Sim }): number => {
  // Only once the ball has come to rest in the case: the third funnel's answer is also the first view's.
  if (BALLS.every((ball) => restingPlace({ sim, ball }) === null)) return -1;
  const total = sim.desc.outlines.length;
  const matched = sim.desc.outlines.filter((outline) => sim.insideOutline(outline.id)).length;
  if (matched === total) return 4;
  if (matched === total - 1) return 3;
  return matched <= 2 ? matched : -1;
};

/**
 * The rules a player might take for where a ball stops, each as where it would send a ball dropped on the rocker at
 * `start`, given how the rockers rested and which trays held a ball: on each rocker it reaches, the ball stops in that
 * rocker's tray or runs on to the next, and past the last it is PAST_THE_END. In the order of stops-when's options.
 */
const RULES: ((room: { leans: number[]; held: boolean[]; start: number }) => number)[] = [
  ({ leans, start }) => { let at = start; while (at < ROCKERS.length && leans[at] !== -1) at++; return at; },
  ({ leans, start }) => { let at = start; while (at < ROCKERS.length && leans[at] !== 1) at++; return at; },
  ({ held, start }) => { let at = start; while (at < ROCKERS.length && held[at]) at++; return at; },
  ({ start }) => start,
];

/** The hue (degrees) of a colour like '#f6d04d', and its lightness (0 to 1, the mean of its largest and smallest
 * channel). */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'carry-the-one',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option uses both balls and none puts one back on the stand, so neither "a goal uses every ball" nor
      // "a ball once dropped stays dropped" picks one out; they differ only in where the two balls end. Two lose no
      // ball past the rockers, worded alike (different trays, the same tray), so "nothing overflows" leaves a choice
      // and the right one is not the plain base of a narrower twin. With the flags in their outlines no hand can get
      // both balls into one tray, so "different small trays" is the room's goal as it can be met.
      options: [
        'Set each flag to its outline, both balls in different small trays',
        'Set each flag to its outline, both balls in the same small tray',
        'Set each flag to its outline, one in a tray, one in the far right step',
        'Set each flag to its outline, both balls in the far right step',
      ],
      answer: 0,
      witness: 'The solve: both balls down the third funnel from the left, the first knocking that rocker\'s flag down and carrying to the last, the second putting it back up; every flag in its outline, a ball in each of two trays (not one tray, and none in the far right step), both lamps under the top tray lit. One ball in the funnel furthest right sets every flag to its outline and lights one lamp of two, and the room is not solved. The goal is "Set the four flags to their outlines, with both balls in the small trays under the rockers."',
      check: {
        witness: ({ sim }) => [...drop({ sim, ball: 'left ball', funnel: 3 }), ...drop({ sim, ball: 'right ball', funnel: 3 })],
        read: ({ sim }) => {
          const flagsSet = sim.desc.outlines.every((outline) => sim.insideOutline(outline.id));
          if (!goalHolds({ sim }) || !flagsSet) return -1;
          // Where the two balls end in the solved room, binned into the options.
          const places = BALLS.map((ball) => restingPlace({ sim, ball }));
          if (places.some((place) => place === null)) return -1;
          const inTrays = places.filter((place) => place !== null && place < PAST_THE_END).length;
          if (inTrays === 2) return places[0] === places[1] ? 1 : 0;
          return inTrays === 1 ? 2 : 3;
        },
      },
    },
    {
      id: 'flag-colour',
      kind: 'perception',
      text: 'What colour are the flags that hang below the rockers?',
      options: ['Yellow', 'Red', 'Blue', 'White'],
      answer: 0,
      witness: 'The first view: a yellow flag (#f6d04d) on a dark staff below each of the red rockers, a teal outline over each.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The flag is the lowest of a rocker's parts, hanging from the staff below its pivot.
          const rocker = sim.desc.bodies.find((body) => body.id === ROCKERS[0])!;
          const flag = rocker.parts.reduce((lowest, part) => (part.at[1] < lowest.at[1] ? part : lowest));
          if (typeof flag.color !== 'string' || !flag.color.startsWith('#')) return -1;
          const { hue, lightness } = hueOf({ color: flag.color });
          if (lightness > 0.95) return 3;
          if (hue >= 40 && hue <= 65) return 0;
          if (hue < 20 || hue > 340) return 1;
          return hue >= 180 && hue <= 250 ? 2 : -1;
        },
      },
    },
    {
      id: 'second-funnel-ball',
      kind: 'intervention',
      text: 'If you drop a steel ball into the second funnel from the left, where does the ball come to rest?',
      options: REST,
      answer: 2,
      witness: 'A ball taken from the stand and put in the second funnel from the left (two actions): its rocker and the next rest with their left ends down, so the ball tips each and runs on down the chutes, a second apart, to the rocker furthest right, which rests right end down, tips and drops it in its tray.',
      check: {
        witness: ({ sim }) => drop({ sim, ball: 'left ball', funnel: 2 }),
        read: ({ sim }) => restOption({ start: 1, landed: restingPlace({ sim, ball: 'left ball' }) }),
      },
    },
    {
      id: 'third-funnel-flags',
      kind: 'intervention',
      text: 'If you drop a steel ball into the third funnel from the left, how many flags then match their outlines?',
      options: MATCHING,
      answer: 3,
      witness: 'The solution\'s first move, a ball put in the third funnel from the left (two actions): that rocker, in its outline, tips out of it and sends the ball on to the rocker furthest right, which tips into its outline and keeps the ball. Three flags of four match; had that rocker tipped alone, two would.',
      check: { witness: ({ sim }) => drop({ sim, ball: 'left ball', funnel: 3 }), read: matchingOption },
    },
    {
      id: 'right-funnel-flags',
      kind: 'intervention',
      text: 'If you drop a steel ball into the funnel furthest right, how many flags then match their outlines?',
      options: MATCHING,
      answer: 4,
      witness: 'The trap, a ball put in the funnel furthest right (two actions): its rocker, the only one not in its outline, tips into it and keeps the ball in its tray. Every flag matches its outline, one lamp of two lights, and the room is not solved.',
      check: { witness: ({ sim }) => drop({ sim, ball: 'left ball', funnel: 4 }), read: matchingOption },
    },
    {
      id: 'stops-when',
      kind: 'hidden',
      text: 'When does a ball dropped onto a rocker stop in the small tray under that rocker?',
      options: [
        'Only when the rocker was resting right end down',
        'Only when the rocker was resting left end down',
        'Only when that rocker\'s tray held no ball before',
        'Always, whichever way the rocker was resting',
      ],
      answer: 0,
      witness: 'A ball in the funnel furthest left, then the other in the second (four actions). The first rocker rests right end down, and the first ball stops in its tray; the second and third rest left end down, and the second ball runs on past both, their trays empty, to the last, which rests right end down, and stops there. The wedge on each rocker turns a ball onto its raised end, so a seesaw\'s roll to the lower end is wrong.',
      check: {
        witness: ({ sim }) => [...drop({ sim, ball: 'left ball', funnel: 1 }), ...drop({ sim, ball: 'right ball', funnel: 2 })],
        read: ({ sim }) => {
          const drops = watchDrops({ desc: sim.desc, drops: [{ ball: 'left ball', funnel: 1 }, { ball: 'right ball', funnel: 2 }] });
          // The drops watched one by one must end as the witness's own play did.
          if (BALLS.some((ball, index) => restingPlace({ sim, ball }) !== drops[index].landed)) return -1;
          const fitting = RULES.flatMap((rule, index) => (drops.every((dropped) => dropped.landed === rule(dropped)) ? [index] : []));
          return fitting.length === 1 ? fitting[0] : -1;
        },
      },
    },
    {
      id: 'same-funnel-twice',
      kind: 'hidden',
      text: 'If you drop both balls into the funnel furthest left, one after the other, where does the second come to rest?',
      options: REST,
      answer: 2,
      witness: 'Both balls down the funnel furthest left (four actions): the first tips the rocker over and stops in its tray; the rocker, left over the other way, tips back under the second and sends it on, past the next two (left ends down) to the rocker furthest right, which keeps it. A rocker keeps the way the last ball left it.',
      check: {
        witness: ({ sim }) => [...drop({ sim, ball: 'left ball', funnel: 1 }), ...drop({ sim, ball: 'right ball', funnel: 1 })],
        read: ({ sim }) => restOption({ start: 0, landed: restingPlace({ sim, ball: 'right ball' }) }),
      },
    },
  ],
});
