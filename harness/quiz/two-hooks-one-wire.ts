//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hanging picture frame's quiz: a red frame with a brass clock set right of centre in its painting hangs crooked on a
// wire run freely over two hooks, each sliding along its half of a picture rail (the right one starting at the end of
// its travel), with three cups along the frame's bottom rail and three brass weights on a side table. The crux is that
// the hooks only move the frame up, down and along its wire, and only weight set in a cup turns it square. The versions
// move the clock, so whether a given weight in a given cup turns the frame short of square, to it or past it, follows
// them.

import { add, quatConj, quatFromEuler, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, tryPlay, turned } from '../quiz.ts';

/** How far the frame hangs from square, in degrees: negative low on the right, as it hangs as first found. */
const tiltOf = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'frame', axis: [0, 0, 1] });

/** Where a cup on the frame stands now, in the room: where it was built on the frame, carried with the frame since. */
function cupAt({ sim, cup }: { sim: Sim; cup: string }): Vec3 {
  const seat = sim.desc.seats.find((candidate) => candidate.id === cup);
  const frame = sim.desc.bodies.find((candidate) => candidate.id === 'frame');
  if (!seat || !frame) throw new Error(`no ${cup} on the frame`);
  const onFrame = rotate(quatConj(quatFromEuler(frame.rot)), sub(seat.at, frame.at));
  return add(sim.position('frame'), rotate(sim.rotation('frame'), onFrame));
}

// The cups, as the first view shows them along the bottom of the frame's left half: cup 1 nearest its middle (15 cm out),
// cup 3 leftmost (45 cm out).
const CUP = { rightmost: 'cup 1', middle: 'cup 2', leftmost: 'cup 3' } as const;
// The brass weights, sized by mass.
const WEIGHT = { smallest: '1 kg weight', middleSized: '2 kg weight' } as const;

/** A brass weight taken from the table and set in a cup on the frame as first found: two actions. A cup takes a weight
 * only while it stands within 20 degrees of upright (the seat's shape tolerance), and the frame as first found leans 16
 * at most; narrowed hooks lean it 21.5 in v0, and a weight put at a cup then drops to the floor. */
const setInCup = ({ weight, cup }: { weight: string; cup: string }) => ({ sim }: { sim: Sim }): SolutionStep[] => [
  { take: weight }, { put: weight, at: cupAt({ sim, cup }) },
];

// What a weight in a cup does to the crooked frame, in categories a frame shows: a step of 0.15 kg m in the cups turns
// it about 3 degrees with the hooks where they start, and every set asked of here ends 2.6 degrees or more from square
// or within 0.05 of it. The last option, never right since the cups all stand on the side that rights the frame, is
// there so that the options do not say so.
const TURN = [
  'It stays as crooked as it was',
  'It turns toward square, but stops short',
  'It turns until it hangs square',
  'It turns past square, crooked the other way',
  'It tips further, more crooked than before',
];
/** Which of TURN's options the frame shows now, against how it hung as first found. */
function turnOption({ sim }: { sim: Sim }): number {
  const tiltAtStart = tiltOf({ sim: atStart({ sim: new Sim(sim.desc) }) });
  const tiltNow = tiltOf({ sim });
  if (Math.abs(tiltNow - tiltAtStart) < 2) return 0;
  // Turned away from square: further the way it leant.
  if (Math.sign(tiltNow - tiltAtStart) === Math.sign(tiltAtStart)) return 4;
  if (Math.abs(tiltNow) <= 1) return 2;
  // Turned toward square and still on the side it started on, or past it.
  return Math.sign(tiltNow) === Math.sign(tiltAtStart) ? 1 : 3;
}

/** How high the frame hangs, in metres. */
const frameHeight = ({ sim }: { sim: Sim }): number => sim.position('frame')[1];

/** The frame's colour, as FRAME_COLOUR's options name it, from its top and bottom rails: -1 for none of them. */
function frameColour({ sim }: { sim: Sim }): number {
  const frame = sim.desc.bodies.find((candidate) => candidate.id === 'frame');
  const rails = frame?.parts.filter((railPart) => railPart.shape.kind === 'box' && railPart.shape.size[0] >= 0.9) ?? [];
  const colours = new Set(rails.map((railPart) => railPart.color));
  const [colour] = [...colours];
  if (colours.size !== 1 || typeof colour !== 'string' || !/^#[0-9a-f]{6}$/i.test(colour)) return -1;
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const brightest = Math.max(red, green, blue), darkest = Math.min(red, green, blue);
  const lightness = (brightest + darkest) / 2;
  if (lightness < 0.2) return 2;
  const saturation = brightest === darkest ? 0 : (brightest - darkest) / (1 - Math.abs(2 * lightness - 1));
  if (lightness > 0.85 && saturation < 0.3) return 3;
  if (saturation < 0.35 || brightest !== red) return -1;
  // Hue, in degrees from red toward yellow: a brick red stands near 20, brass near 43.
  const hue = (60 * (green - blue)) / (brightest - darkest);
  if (hue >= 0 && hue < 30) return 0;
  return hue >= 35 && hue <= 60 ? 1 : -1;
}
const FRAME_COLOUR = ['Red', 'Gold', 'Black', 'White'];

export default defineQuiz({
  room: 'two-hooks-one-wire',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option hangs the frame square in its outline, since one option alone with the outline (a game's habit of
      // marking a goal) and needing both the hooks and the weights the other questions ask of would be picked so; they
      // differ in what else it wants, which the solve shows.
      options: [
        'Hang the frame square in its outline, and leave it hanging there',
        'Hang the frame square in its outline, every brass weight in a cup',
        'Hang the frame square in its outline, its hooks as wide as they go',
        'Hang the frame square in its outline, its hooks left where they are',
      ],
      answer: 0,
      witness: 'The solve: the hooks clicked to their places and the one weight that squares the frame set in its cup (the 2 kg in the middle cup in v0, the 1 kg in the leftmost in v1, the 1 kg in the rightmost in v2); the frame settles square in the green outline and the room is solved once it has hung there a second, with the other weights still on the table. The goal is "Hang the picture frame square in its outline on the wall." The distractors are never what the room takes for solved: three weights in the cups turn the frame 11 steps of 0.15 kg m or more against the 1 to 4 a clock asks, so it never hangs square; and the hooks both 60 cm out (as wide as they go) or where they start (35 and 60 cm out) are no version\'s setting (45 and 45, 30 and 40, 55 and 60), so a frame squared there hangs 2 cm or more off its outline.',
    },
    {
      id: 'frame-colour',
      kind: 'perception',
      text: 'What colour is the picture frame hanging on the wall?',
      options: FRAME_COLOUR,
      answer: 0,
      witness: 'The first view, in every version: the frame\'s four rails are a brick red (#c0653a), plainly redder than the brass clock and weights.',
      check: { witness: [], read: frameColour },
    },
    {
      id: 'hook-raises-frame',
      kind: 'wiring',
      text: 'As first found, which hook can you slide along the rail to raise the frame?',
      options: ['Only the left hook', 'Only the right hook', 'Either hook', 'Neither hook'],
      answer: 0,
      witness: 'Three actions: the left hook slid five stops out (a Shift-click) raises the frame 14 cm, the hooks further apart; the right hook, at the end of its travel, refuses a click out ("It goes no further that way"), though 15 cm of rail shows beyond it; slid five stops in, it lowers the frame 14 cm. The left hook in, one stop at most, lowers it too.',
      check: {
        witness: [{ click: 'left hook', times: 5 }, { click: 'right hook', times: -1 }, { click: 'right hook', times: 5 }],
        tolerant: true,
        // Watched move by move on a fresh room, as a play's frames show each: the witness played through keeps only where
        // the frame ended.
        read: ({ sim }) => {
          const watched = atStart({ sim: new Sim(sim.desc) });
          const raises = ({ steps }: { steps: SolutionStep[] }): boolean => {
            const before = frameHeight({ sim: watched });
            const { refused } = tryPlay({ sim: watched, steps });
            return !refused.length && frameHeight({ sim: watched }) - before >= SEEN.metres;
          };
          // The left hook out, toward the rail's left end; then the right hook out, toward its right end, and in.
          const leftRaises = raises({ steps: [{ click: 'left hook', times: 5 }] });
          const rightOutRaises = raises({ steps: [{ click: 'right hook', times: -1 }] });
          const rightRaises = raises({ steps: [{ click: 'right hook', times: 5 }] }) || rightOutRaises;
          if (leftRaises && rightRaises) return 2;
          if (leftRaises) return 0;
          return rightRaises ? 1 : 3;
        },
      },
    },
    {
      id: 'hook-slides-in',
      kind: 'hidden',
      // Which hook, not how far the left one goes, since asking how far implies "a little way, then no further", a
      // puzzle's usual stop.
      text: 'Which hook slides further toward the middle of the rail?',
      options: ['The left hook', 'The right hook', 'Both go as far', 'Neither moves that way'],
      answer: 1,
      witness: 'Click each hook toward the rail\'s middle (two actions, up to five stops each): the left hook starts 35 cm left of the middle, one stop short of the inner end of its travel (30 cm out), so it slides 5 cm and the rest of the click is refused ("It goes no further that way"); the right hook starts 60 cm right of it, at the outer end of its travel, and slides all five stops, 25 cm, with one more to go.',
      check: {
        witness: [{ click: 'left hook', times: -5 }, { click: 'right hook', times: 5 }],
        tolerant: true,
        read: ({ sim }) => {
          const start = atStart({ sim: new Sim(sim.desc) });
          // How far each went toward the middle (the left hook stands left of it, the right one right): a stop is 5 cm.
          const leftIn = sim.position('left hook')[0] - start.position('left hook')[0];
          const rightIn = start.position('right hook')[0] - sim.position('right hook')[0];
          if (Math.max(leftIn, rightIn) < 0.02) return 3;
          if (Math.abs(leftIn - rightIn) < SEEN.metres) return 2;
          return leftIn > rightIn ? 0 : 1;
        },
      },
    },
    {
      id: 'smallest-leftmost',
      kind: 'intervention',
      text: 'If you set the smallest brass weight in the leftmost of the frame\'s three cups, what does the frame do?',
      options: TURN,
      answer: [1, 2, 3],
      witness: 'Take the smallest weight and set it in the leftmost cup (two actions): 0.45 kg m against the clock\'s 0.6, 0.45 and 0.15 kg m. In v0 the frame turns from 16 degrees low on the right to 3; in v1 it comes square; in v2 it turns past, 6 degrees low on the left.',
      check: { witness: setInCup({ weight: WEIGHT.smallest, cup: CUP.leftmost }), read: turnOption },
    },
    {
      id: 'middle-sized-middle',
      kind: 'intervention',
      text: 'If you set the middle-sized brass weight in the middle one of the frame\'s three cups, what does the frame do?',
      options: TURN,
      answer: [2, 3, 3],
      witness: 'Take the middle-sized weight and set it in the middle cup (two actions): 0.6 kg m. In v0 the frame comes square (v0\'s solution weight); in v1 it turns past, 2.6 degrees low on the left, and in v2 past by 7.8.',
      check: { witness: setInCup({ weight: WEIGHT.middleSized, cup: CUP.middle }), read: turnOption },
    },
    {
      id: 'middle-sized-rightmost',
      kind: 'intervention',
      text: 'If you set the middle-sized brass weight in the rightmost of the frame\'s three cups, what does the frame do?',
      options: TURN,
      answer: [1, 1, 3],
      witness: 'Take the middle-sized weight and set it in the rightmost cup, nearest the frame\'s middle (two actions): 0.3 kg m. In v0 the frame turns from 16 degrees low on the right to 5, in v1 from 12 to 2.6, short of square both; in v2 it turns past, 2.6 degrees low on the left.',
      check: { witness: setInCup({ weight: WEIGHT.middleSized, cup: CUP.rightmost }), read: turnOption },
    },
  ],
});
