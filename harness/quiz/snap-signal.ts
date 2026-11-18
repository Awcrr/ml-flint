//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Signal beams' quiz: three beams on a bench, each tipping its pan end down and its signal arm up into its outline when
// its pan holds enough, and three weights on a stand in front. The crux is that one beam is sprung over centre: it holds
// even the two largest weights, snaps down only with all three, and once down stays down on the smallest. The versions
// change which beam is sprung (left, middle or right), and with it which plain beam tips with the middle-sized weight,
// so what the middle-sized weight, or the two largest, do to a named beam follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, turned } from '../quiz.ts';

type Beam = 'left' | 'middle' | 'right';
// Each beam turns about the room's z axis: built resting arm down at +22 degrees, it tips to -22 on its pan's stop.
const BEAM_AXIS: Vec3 = [0, 0, 1];

/** One weight taken from the stand and set in a beam's pan, at a spot in it: two actions. */
const setIn = ({ weight, beam, offset = [0, 0] }: { weight: string; beam: Beam; offset?: [number, number] }): SolutionStep[] => [
  { take: weight }, { put: weight, on: `${beam} pan`, offset },
];

/** How far a beam has turned from where it rests as first found toward its pan's stop, in degrees: 0 as first found,
 * 44 on the stop. */
const riseOf = ({ sim, beam, start }: { sim: Sim; beam: Beam; start: number }): number =>
  start - turned({ sim, body: `${beam} beam`, axis: BEAM_AXIS });

/**
 * The most a beam rose over the takes and puts of a witness, in degrees, played by hand on a fresh room and watched
 * step by step (four seconds after each put, a second after each take), as a play's frames follow it: a beam that tipped
 * and fell back rests where it began, which a witness played through to rest cannot tell from one that never moved.
 */
function mostRisen({ desc, beam, steps }: { desc: RoomDesc; beam: Beam; steps: SolutionStep[] }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const start = turned({ sim, body: `${beam} beam`, axis: BEAM_AXIS });
  let most = 0;
  const watch = ({ seconds }: { seconds: number }) => {
    const until = sim.time + seconds;
    while (sim.time < until) {
      sim.step();
      most = Math.max(most, riseOf({ sim, beam, start }));
    }
  };
  for (const step of steps) {
    if ('take' in step) {
      if (!sim.take(step.take).ok) return NaN;
      watch({ seconds: 1 });
    } else if ('put' in step && 'on' in step) {
      // Where the replay sets a piece put on a body: on the surface below a point just over the body's top.
      const centre = sim.position(step.on);
      const at = sim.surfaceBelow(centre[0] + (step.offset?.[0] ?? 0), centre[2] + (step.offset?.[1] ?? 0), sim.bounds(step.on).max[1] + 0.05);
      if (!at || !sim.place(at).ok) return NaN;
      watch({ seconds: 4 });
    } else return NaN;
  }
  return most;
}

// What a load set in a pan does to that beam's signal arm, as first found: a plain beam tips onto its pan's stop and its
// arm comes into its outline, or stays as it was; a beam is never left between its stops, nor does it tip and come back.
// The options do not say "outline": that every arm has a risen outline would tell the goal question's answer.
const ARM = [
  'It rises all the way and stays up',
  'It stays down where it started',
  'It rises part way and stops there',
  'It rises all the way, then falls back',
];
/** Which of ARM's options a witness left the beam in: in its outline, never moved, part way, or up and back. */
const armOption = ({ sim, beam, steps }: { sim: Sim; beam: Beam; steps: SolutionStep[] }): number => {
  const body = `${beam} beam`;
  const start = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body, axis: BEAM_AXIS });
  const rise = riseOf({ sim, beam, start });
  const outline = sim.desc.outlines.find((candidate) => candidate.body === body);
  if (!outline) return -1;
  if (sim.insideOutline(outline.id)) return 0;
  // Near the stop but out of the outline is none of the options; risen plainly but short of it is part way.
  if (rise >= 40) return -1;
  if (rise >= SEEN.degrees) return 2;
  // Back where it began at rest: whether it rose on the way and fell back, or never moved.
  const most = mostRisen({ desc: sim.desc, beam, steps });
  if (most < SEEN.degrees) return 1;
  return most >= 40 ? 3 : -1;
};

/** An ARM question's check: the witness, and the named beam's arm read after it. */
const armCheck = ({ beam, steps }: { beam: Beam; steps: SolutionStep[] }) => ({
  witness: steps,
  read: ({ sim }: { sim: Sim }) => armOption({ sim, beam, steps }),
});

/** The hue (degrees), lightness and spread (0 to 1) of a colour like '#e9b84a'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, spread };
};

const TWO_LARGEST: SolutionStep[] = [
  ...setIn({ weight: 'big weight', beam: 'left', offset: [-0.12, 0.07] }),
  ...setIn({ weight: 'middle weight', beam: 'left', offset: [0.12, 0.07] }),
];

export default defineQuiz({
  room: 'snap-signal',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two outcomes by two conditions, worded alike, so that neither the plainest option nor the stereotype of three
      // signals picks one out. Both outcomes are the signal arms', as every other question asks after an arm, which
      // would pick an arm's outcome over a beam's. Every solve leaves no weight on the stand: the sprung beam latches
      // only on all three weights and then needs one to stay down, the 4.5 kg plain beam the largest and the 3.5 kg one
      // the middle-sized, 12 kg in all, so "one weight left on the stand" cannot be met; and no beam, so no arm, rests
      // level between its stops.
      options: [
        'Raise all three signal arms at once, no weight left on the stand',
        'Raise all three signal arms at once, one weight left on the stand',
        'Level all three signal arms at once, no weight left on the stand',
        'Level all three signal arms at once, one weight left on the stand',
      ],
      answer: 0,
      witness: 'The solve: every weight into the sprung beam\'s pan, then the largest and the middle-sized moved across to the plain beams they tip; balloons fall when all three arms stand in their outlines together, a weight in every pan and none on the stand. The goal is "Raise all three signal arms into their outlines at the same time."',
    },
    {
      id: 'weights-colour',
      kind: 'perception',
      text: 'What colour are the weights on the stand in front of the bench?',
      options: ['Yellow', 'Dark grey', 'Red', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: three golden yellow cylinders of three sizes on the stand (accent #e9b84a), beside dark grey counterweights, red signal arms and green outlines on the beams behind.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const palette = paletteById(sim.desc.palette);
          const colours = sim.desc.bodies.filter((body) => body.carry).map((body) => colourIn({ palette, colour: body.parts[0].color ?? palette.cargo }));
          if (new Set(colours).size !== 1) return -1;
          const { hue, lightness, spread } = hueOf({ color: colours[0] });
          if (spread < 0.15) return lightness < 0.5 ? 1 : -1;
          if (hue >= 35 && hue <= 70) return 0;
          if (hue < 20 || hue >= 340) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      // Not the largest weight here: "a heavy weight tips a beam" is right on two beams of three, so that, asked of the
      // middle beam, school physics alone gives v0's answer. The largest is asked only with the left beam, sprung in
      // v0, in two-largest-in-left.
      id: 'middle-sized-in-middle',
      kind: 'intervention',
      text: 'If you set the middle-sized weight in the middle beam\'s pan, what does that beam\'s signal arm do?',
      options: ARM,
      answer: [1, 1, 0],
      witness: 'Take the middle-sized weight and set it in the middle pan (two actions). The 4 kg tips only the 3.5 kg plain beam, the middle one in v2, whose arm rises into its outline and stays; the middle beam is the 4.5 kg one in v0 and the sprung one in v1, and its arm stays down.',
      check: armCheck({ beam: 'middle', steps: setIn({ weight: 'middle weight', beam: 'middle' }) }),
    },
    {
      id: 'middle-sized-in-left',
      kind: 'intervention',
      text: 'If you set the middle-sized weight in the left beam\'s pan, what does that beam\'s signal arm do?',
      options: ARM,
      answer: [1, 0, 1],
      witness: 'Take the middle-sized weight and set it in the left pan (two actions). The 4 kg tips only the 3.5 kg plain beam, the left one in v1, whose arm rises into its outline and stays; the left beam is sprung in v0 and the 4.5 kg one in v2, and its arm stays down.',
      check: armCheck({ beam: 'left', steps: setIn({ weight: 'middle weight', beam: 'left' }) }),
    },
    {
      id: 'middle-sized-in-right',
      kind: 'intervention',
      text: 'If you set the middle-sized weight in the right beam\'s pan, what does that beam\'s signal arm do?',
      options: ARM,
      answer: [0, 1, 1],
      witness: 'Take the middle-sized weight and set it in the right pan (two actions). The right beam is the 3.5 kg plain one in v0, and the 4 kg tips it, its arm into its outline; it is the 4.5 kg one in v1 and the sprung one in v2, and its arm stays down.',
      check: armCheck({ beam: 'right', steps: setIn({ weight: 'middle weight', beam: 'right' }) }),
    },
    {
      id: 'two-largest-in-left',
      kind: 'hidden',
      text: 'If you set the two largest weights together in the left beam\'s pan, what does that beam\'s signal arm do?',
      options: ARM,
      answer: [1, 0, 0],
      witness: 'The largest weight, then the middle-sized, set in the left pan (four actions). In v0 the left beam is the sprung one: its spring holds it on its stop against the 9 kg, 1.5 kg short of what snaps it, though its counterweight looks worth far less, and its arm never stirs. In v1 and v2 the left beam is plain and the largest alone tips it, its arm up into its outline to stay.',
      check: armCheck({ beam: 'left', steps: TWO_LARGEST }),
    },
  ],
});
