//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lamp arm's quiz: a long boom on a post, a lantern at its tip, held near 30 degrees by a pin (the T-handle below its
// hub), and a spring from the boom up to a block clicked along a level rail behind the post. The crux is that the spring
// balances the boom at one stop of the block only: drawn there, the pin leaves the boom put and its weak motor can carry
// it to 60; drawn in front the boom drops onto its rest, behind it runs up upright, and a catch holds it till reset. The
// versions move the spring's ring on the boom, so the stop that balances (two, four or six marks along) follows them.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/lamp-arm.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { atStart, bin, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

/** The boom's angle above level, in degrees: it is built turned up 30 degrees about the room's z axis, on its pin. */
const boomAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'lamp boom', axis: [0, 0, 1] });

/** The block moved so many marks along the rail from where it starts (one click a mark), then the pin drawn. */
const blockThenPin = ({ marks }: { marks: number }): SolutionStep[] => [
  { click: 'spring slider', times: marks },
  { click: 'locking pin', times: 1 },
];

// Where the boom ends, by its angle: on its rest at 20 (the catch holds it within 2.1 degrees of it), pinned in the
// middle of the pin's play near 30 (where a balanced boom stays when the pin is drawn), or upright on its buffer at 90.
// Starting pinned it leans at 26 to 27, but no witness here ends there.
const BOOM_ENDS = ['Low, down on its rest', 'About where it started', 'Higher, but short of upright', 'Upright, against its stop'];
const boomEnd = ({ sim }: { sim: Sim }): number => bin({ value: boomAngle({ sim }), edges: [25, 40, 80] });

// The stops the balancing question offers (its options, in order), in marks along the rail from where the block starts.
// One mark is offered as well as two, so that a reader who takes the four marks of another question's premise to lift
// the boom too far is left two stops short of four to choose between, not only v0's.
const BALANCE_MARKS = [1, 2, 4, 6, 8];

/** The colour the boom's beam (its longest part) is drawn in, as the view draws it: its own, or its role's. */
function beamColour({ sim }: { sim: Sim }): string {
  const boom = sim.desc.bodies.find((body) => body.id === 'lamp boom')!;
  const lengthOf = (boomPart: (typeof boom.parts)[number]): number => (boomPart.shape.kind === 'box' ? Math.max(...boomPart.shape.size) : 0);
  const beam = boom.parts.reduce((longest, boomPart) => (lengthOf(boomPart) > lengthOf(longest) ? boomPart : longest));
  const palette = paletteById(sim.desc.palette);
  if (beam.color !== undefined) return colourIn({ palette, colour: beam.color });
  return boom.role === 'worked' ? palette.worked : boom.role === 'fixed' ? palette.fixed : palette.cargo;
}

/** A colour's option in the perception question, by its hue and lightness: pale blue, dark red, dark green or black. */
function colourOption({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread < 0.15) return lightness < 0.3 ? 3 : -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  const hue = (sector * 60 + 360) % 360;
  if (hue >= 190 && hue < 250) return lightness > 0.5 ? 0 : -1;
  if (hue >= 345 || hue < 15) return 1;
  return hue >= 90 && hue < 170 ? 2 : -1;
}

/**
 * The stop, of those the balancing question offers, at which drawing the pin leaves the boom about where it started (as
 * boomEnd bins it): each tried on a fresh room, as a player tries one at a time with a reset between. Where none does,
 * or more than one (so no one right answer), none at all: the pin drawn as first found, which drops the boom, and the
 * read then fails.
 */
function balancingMarks({ sim }: { sim: Sim }): number {
  const found = BALANCE_MARKS.filter((marks) => {
    const trial = atStart({ sim: new Sim(sim.desc) });
    play({ sim: trial, steps: blockThenPin({ marks }) });
    return boomEnd({ sim: trial }) === 1;
  });
  return found.length === 1 ? found[0] : 0;
}

// The goal's options, the boom held at each of its motor's stops (upright, the buffer, is an end in BOOM_ENDS).
const GOAL_ANGLES = [30, 45, 60, 75];

export default defineQuiz({
  room: 'lamp-arm',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: GOAL_ANGLES.map((angle) => `Hold the boom raised to ${angle} degrees`),
      answer: 2,
      witness: 'The first view shows the boom\'s orange outline standing at 60 degrees, and the solve (the block moved to the stop that balances, the pin drawn, the boom clicked up two stops) holds the boom in it. The goal is "Hold the lamp boom in its outline, raised to 60 degrees."',
      check: {
        witness: ({ sim }) => solutionOf(room, sim.desc.variant),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const angle = boomAngle({ sim });
          return GOAL_ANGLES.findIndex((option) => Math.abs(option - angle) < 5);
        },
      },
    },
    {
      id: 'boom-colour',
      kind: 'perception',
      // Not what hangs from the boom's tip: the room's name, Lamp arm, tells a reader that it is a lantern.
      text: 'What colour is the long boom on top of the post?',
      options: ['Pale blue', 'Dark red', 'Dark green', 'Jet black'],
      answer: 0,
      witness: 'The first view, in every version: the boom reaching up to the right from the top of the post is pale blue (the twilight palette\'s colour for a part a click works, #7f9fd8); its hub and fork are dark, the outline over it orange.',
      check: { witness: [], read: ({ sim }) => colourOption({ color: beamColour({ sim }) }) },
    },
    {
      id: 'block-far-pinned',
      kind: 'wiring',
      text: 'If you move the block on the rail above the post all the way left, what does the boom do?',
      options: ['It tips up a little way', 'It tips down a little way', 'It swings up to stand upright', 'It does not move'],
      answer: 0,
      witness: 'Eight clicks of the block (two actions, a Shift-click and three): the spring\'s top end goes back with it and pulls the boom up, which tips 7 to 8 degrees up within the pin\'s play (the lantern rises some 20 cm) and stops on the pin, in every version.',
      check: {
        witness: [{ click: 'spring slider', times: 8 }],
        read: ({ sim }) => {
          const angle = boomAngle({ sim });
          const tipped = angle - boomAngle({ sim: atStart({ sim: new Sim(sim.desc) }) });
          if (angle >= 80) return 2;
          if (tipped >= 4) return 0;
          if (tipped <= -4) return 1;
          return Math.abs(tipped) < 2 ? 3 : -1;
        },
      },
    },
    {
      id: 'four-marks-then-rod',
      kind: 'intervention',
      text: 'If you move the block on the rail four marks left, then click the handle just below the boom\'s hub, where does the boom come to rest?',
      options: BOOM_ENDS,
      answer: [3, 1, 0],
      witness: 'Four clicks of the block, then the pin drawn (two actions). Four marks along is behind the stop that balances in v0 (two marks), so the spring overpulls and the boom runs up to its buffer and the catch holds it; it is that stop in v1, so the boom stays in the middle of the pin\'s play near 30; it is in front of it in v2 (six marks), so the boom drops onto its rest and is caught.',
      check: { witness: blockThenPin({ marks: 4 }), read: boomEnd },
    },
    {
      id: 'rod-then-block-far',
      kind: 'hidden',
      text: 'If you click the handle just below the boom\'s hub, then move the block on the rail all the way left, where does the boom come to rest?',
      options: BOOM_ENDS,
      answer: 0,
      witness: 'The pin drawn as first found, then eight clicks of the block (three actions). With the block where it starts, in front of the stop that balances in every version, the boom drops onto its rest, and a catch above the hub drops behind the cam plate and holds it: the block sent to the far end, where the spring would run it upright, leaves it there, within 2 degrees of its rest.',
      check: {
        witness: [{ click: 'locking pin', times: 1 }, { click: 'spring slider', times: 8 }],
        read: boomEnd,
      },
    },
    {
      id: 'marks-that-balance',
      kind: 'hidden',
      text: 'How far left must the block on the rail go, so that clicking the handle just below the boom\'s hub leaves the boom where it is?',
      options: ['One mark', 'Two marks', 'Four marks', 'Six marks', 'Eight marks'],
      answer: [1, 2, 3],
      witness: 'The solve\'s first two moves (two actions, three in v2, where six clicks are a Shift-click and one): the block clicked to the stop on the line from the pivot through the spring\'s ring as it stands with the boom upright (two marks along in v0, the ring on the boom\'s line; four in v1 and six in v2, the ring on a lug), then the pin drawn: the boom stays where it was, near 30. One stop short of it the boom drops onto its rest; one past it runs up upright. One mark, the obvious first try of a click and the pin, drops it in every version, and eight runs it upright in every version.',
      check: {
        witness: ({ sim }) => blockThenPin({ marks: balancingMarks({ sim }) }),
        read: ({ sim }) => {
          if (boomEnd({ sim }) !== 1) return -1;
          const marks = sim.stop(sim.handle('spring slider').joint);
          return BALANCE_MARKS.indexOf(marks);
        },
      },
    },
  ],
});
