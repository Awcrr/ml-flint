//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Goods lift and call push's quiz: a cage wound up its shaft by a motor that runs only while a relay is in, the relay's
// coil fed through a call push (a brass button in a dark box) that a jab of the pole presses for a moment, and a board of
// six brass pads under it, three wired to the relay, with a brass link for the gap between any two. The crux is that the
// relay can hold itself in, the link across its contact's pad and its coil's feed. The versions move the wires along the
// pads, so which gap does that, and what a jab does with the link in the first, second or fifth gap, follow the version.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/call-push-lift.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** The room's own jab at the call push, from its solution: the same stand and aim in every version. */
const JAB = solutionOf(room).find((step) => 'jab' in step) as Extract<SolutionStep, { jab: string }>;

/** How many gaps the board has between its pads, as the room builds them (seats `gap 1`, `gap 2`, ... from the left). */
const gapCount = ({ desc }: { desc: RoomDesc }): number => desc.seats.filter((seat) => /^gap \d+$/.test(seat.name)).length;

/** The moves that set the link in a gap, numbered from the left, take the pole and jab the push: four actions. */
const linkThenJab = ({ desc, gap }: { desc: RoomDesc; gap: number }): SolutionStep[] => [
  { take: 'link' },
  { put: 'link', at: desc.seats.find((seat) => seat.name === `gap ${gap}`)!.at },
  { take: 'pole' },
  JAB,
];

/**
 * What the cage does over some moves, played on a fresh room and watched at every step of the physics: how far it rose
 * at most and where it came to rest, in metres above where it stood, and whether it came to rest in the goal's outline
 * at the landing. A witness played through to rest cannot tell a cage that jumped and sank back from one that never
 * moved, and a jab's jump is over in a second and a half, which the play's frames show (at 0.3, 0.8 and 1.5 s).
 */
function cageOver({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): { most: number; rest: number; landed: boolean } {
  const sim = atStart({ sim: new Sim(desc) });
  const foot = sim.position('cage')[1];
  let most = 0;
  // Every step the replay takes, through settle and run too, comes through here.
  const step = sim.step.bind(sim);
  sim.step = () => { step(); most = Math.max(most, sim.position('cage')[1] - foot); };
  play({ sim, steps });
  return { most, rest: sim.position('cage')[1] - foot, landed: goalHolds({ sim }) };
}

/** The gaps, numbered from the left, in which the link lets one jab bring the cage up to the landing, each tried on a
 * fresh room; once a room's version, since every question asks it of the same room. */
const landingGapsOf = new WeakMap<RoomDesc, number[]>();
function landingGaps({ desc }: { desc: RoomDesc }): number[] {
  if (!landingGapsOf.has(desc)) {
    const gaps = Array.from({ length: gapCount({ desc }) }, (_, index) => index + 1);
    landingGapsOf.set(desc, gaps.filter((gap) => cageOver({ desc, steps: linkThenJab({ desc, gap }) }).landed));
  }
  return landingGapsOf.get(desc)!;
}

/** The moves that solve the room as the room itself has it: the link in the one gap that brings the cage up, then a
 * jab (gap 1 where no single gap does, which the read then refuses). */
const solvingMoves = ({ desc }: { desc: RoomDesc }): SolutionStep[] => {
  const gaps = landingGaps({ desc });
  return linkThenJab({ desc, gap: gaps.length === 1 ? gaps[0] : 1 });
};

// What the cage does after a jab, asked in the same words of the link in the first, the second and the fifth gap. The
// landing is 1.4 m up the shaft and a jab alone lifts the cage 18 cm: up to 40 cm is a little, from there to 1.1 m
// about halfway, each with a wide margin.
const CAGE = [
  'It stays on its blocks and does not rise',
  'It rises a little, then sinks back down',
  'It rises a little and stays there',
  'It rises halfway, then sinks back down',
  'It rises to the loft floor and stays there',
];
const A_LITTLE = 0.4, SHORT_OF_LANDING = 1.1;
function cageOption({ most, rest, landed }: { most: number; rest: number; landed: boolean }): number {
  if (most < SEEN.metres) return 0;
  if (landed) return 4;
  if (most < A_LITTLE) return rest < SEEN.metres ? 1 : 2;
  return most < SHORT_OF_LANDING && rest < SEEN.metres ? 3 : -1;
}
const cageRead = ({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): number => cageOption(cageOver({ desc: sim.desc, steps }));

/** The hue (degrees) and lightness (0 to 1, the mean of the largest and smallest channel) of a colour like '#46617a'
 * or 0x46617a, as a part's colour may be given either way. */
const hueOf = ({ color }: { color: string | number }): { hue: number; lightness: number } => {
  const hex = typeof color === 'number' ? `#${color.toString(16).padStart(6, '0')}` : color;
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'call-push-lift',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the cage to the loft floor and leave it there',
        'Raise the cage to the loft floor, then lower it again',
        'Raise the cage to the loft floor, the pole back on its hooks',
        'Raise the cage halfway to the loft floor and leave it there',
      ],
      answer: 0,
      witness: 'The solve: the link in the gap between the red and yellow wires\' pads, then one jab of the push, and the cage climbs to rest in its outline level with the loft floor, its top under the springs, and the room is solved there with the pole still in hand. The goal is "Bring the lift\'s cage up to the landing."',
      check: { witness: ({ sim }) => solvingMoves({ desc: sim.desc }), read: ({ sim }) => (goalHolds({ sim }) && landingGaps({ desc: sim.desc }).length === 1 ? 0 : -1) },
    },
    {
      id: 'motor-colour',
      kind: 'perception',
      text: 'What colour is the motor beside the drum at the head of the shaft?',
      options: ['Blue', 'Red', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: a slate-blue motor on a bracket right of the drum at the head of the shaft, the red and black wires at its end (its can #46617a).',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The motor's can, the first of its parts: the rest are its dark end caps and brass posts.
          const can = sim.desc.bodies.find((body) => body.id === 'motor')!.parts[0].color!;
          const { hue, lightness } = hueOf({ color: can });
          if (lightness < 0.12 || lightness > 0.9) return -1;
          if (hue >= 190 && hue <= 250) return 0;
          if (hue < 15 || hue > 340) return 1;
          if (hue >= 90 && hue <= 160) return 2;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'first-gap-jab',
      kind: 'intervention',
      text: 'If you set the brass link between the first and second pads from the left, then jab the brass button in the dark box, what does the cage do?',
      options: CAGE,
      answer: [4, 1, 1],
      witness: 'Take the link, set it in the first gap, take the pole and jab the push (four actions). In v0 it joins the relay\'s contact and its coil\'s feed (red and yellow): the relay holds itself in and the cage climbs to the loft floor and stays. In v1 it joins a bare pad and the coil\'s return (black), in v2 two bare pads: the cage jumps 18 cm and sinks back onto its blocks, as with no link.',
      check: {
        witness: ({ sim }) => linkThenJab({ desc: sim.desc, gap: 1 }),
        read: ({ sim }) => cageRead({ sim, steps: linkThenJab({ desc: sim.desc, gap: 1 }) }),
      },
    },
    {
      id: 'second-gap-jab',
      kind: 'intervention',
      text: 'If you set the brass link between the second and third pads from the left, then jab the brass button in the dark box, what does the cage do?',
      options: CAGE,
      answer: [0, 0, 1],
      witness: 'Take the link, set it in the second gap, take the pole and jab the push (four actions). In v0 it joins the coil\'s feed and return (yellow and black): the jab shorts the cell through the push and nothing moves. In v1 it joins the return and the relay\'s contact (black and red): the relay pulls in, shorts the cell, drops at once and chatters, and the motor never turns. In v2 both pads are bare: the cage jumps 18 cm and sinks back.',
      check: {
        witness: ({ sim }) => linkThenJab({ desc: sim.desc, gap: 2 }),
        read: ({ sim }) => cageRead({ sim, steps: linkThenJab({ desc: sim.desc, gap: 2 }) }),
      },
    },
    {
      id: 'fifth-gap-jab',
      kind: 'intervention',
      text: 'If you set the brass link between the fifth and sixth pads from the left, then jab the brass button in the dark box, what does the cage do?',
      options: CAGE,
      answer: [1, 1, 4],
      witness: 'Take the link, set it in the fifth gap, the one by its rest, take the pole and jab the push (four actions). In v0 and v1 both pads are bare: the cage jumps 18 cm and sinks back onto its blocks, as with no link. In v2 it joins the coil\'s feed and the relay\'s contact (yellow and red): the relay holds itself in and the cage climbs to the loft floor and stays.',
      check: {
        witness: ({ sim }) => linkThenJab({ desc: sim.desc, gap: 5 }),
        read: ({ sim }) => cageRead({ sim, steps: linkThenJab({ desc: sim.desc, gap: 5 }) }),
      },
    },
    {
      id: 'landing-gap',
      kind: 'hidden',
      text: 'Counting from the left, in which gap between the pads must the brass link sit to solve the room?',
      options: ['The first', 'The second', 'The third', 'The fourth', 'The fifth'],
      answer: [0, 2, 4],
      witness: 'Take the link, set it in the gap between the pads of the red wire (the relay\'s contact) and the yellow (its coil\'s feed), take the pole and jab the push (four actions): the relay\'s own contact keeps its coil fed after the push springs back, and the cage climbs to the landing in 2.7 s and stays. That gap is the first in v0, the third in v1 and the fifth in v2; with the link in any other gap a jab leaves the cage on its blocks or jumps it 18 cm and back.',
      check: {
        witness: ({ sim }) => solvingMoves({ desc: sim.desc }),
        read: ({ sim }) => {
          const gaps = landingGaps({ desc: sim.desc });
          // The one gap that brings the cage up, tried on the room, as an option; none or more than one is no option.
          return goalHolds({ sim }) && gaps.length === 1 ? gaps[0] - 1 : -1;
        },
      },
    },
  ],
});
