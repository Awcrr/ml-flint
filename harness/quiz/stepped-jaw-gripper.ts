//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stepped-jaw gripper's quiz: a blue gantry on a floor track, a bar on it raising two C-shaped jaws, a wide yellow slab on
// stands and a small red one on a block. The crux is that the jaws' faces pinch the red slab by friction while their
// shelves carry the yellow: one step closed lifts the yellow alone, and opening a step drops only the red. The versions
// change where the red slab starts (under the yellow in v0, at a station of its own in v1 and v2) and where the outlines
// stand, so what the gantry stands over one click toward the player, and what opening the jaws a step drops, follow it.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, play, visiblyMoved } from '../quiz.ts';

/** The slabs as the player sees them: the wide one yellow, the small one red. */
const YELLOW = 'wide slab', RED = 'small slab';

/** How far a slab must rise to have come up with the jaws, in metres: the bar lifts them 26 cm. */
const LIFTED = 0.15;

/** The jaws closed by so many steps (one action), then raised by a click on the bar (one more). */
const closeAndRaise = ({ steps }: { steps: number }): SolutionStep[] => [
  { click: 'left jaw', times: steps },
  { click: 'crosspiece', times: 1 },
];

const SLABS = ['Both slabs', 'Only the yellow slab', 'Only the red slab', 'Neither slab'];
/** Which of SLABS's options a pair of answers for the yellow and the red slab is. */
const slabsOption = ({ yellow, red }: { yellow: boolean; red: boolean }): number => {
  if (yellow && red) return 0;
  if (yellow) return 1;
  return red ? 2 : 3;
};

/** Each slab's height as the room is first found. */
const startHeights = ({ sim }: { sim: Sim }): Record<string, number> => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  return { [YELLOW]: fresh.position(YELLOW)[1], [RED]: fresh.position(RED)[1] };
};

/** Which slabs stand well above where they started. */
const upNow = ({ sim }: { sim: Sim }): Record<string, boolean> => {
  const start = startHeights({ sim });
  return { [YELLOW]: sim.position(YELLOW)[1] - start[YELLOW] > LIFTED, [RED]: sim.position(RED)[1] - start[RED] > LIFTED };
};

/** The track's stations, 0.4 m apart (the room's PITCH), and how near along the track to a station's middle a thing
 * must be to be at it: a station's own slab or block is 0 off its middle and its stands 0.16, the next station's
 * stands 0.24 and its slab 0.4. */
const STATION_PITCH = 0.4, AT_STATION = 0.2;

/** Where along the track (z) the station the gantry stands at is, or null where it has stopped between two. */
const gantryStation = ({ sim }: { sim: Sim }): number | null => {
  const home = sim.desc.bodies.find((body) => body.id === 'carriage')!.at[2];
  const station = home + Math.round((sim.position('carriage')[2] - home) / STATION_PITCH) * STATION_PITCH;
  return Math.abs(sim.position('carriage')[2] - station) < 0.1 ? station : null;
};

// Both empty stands and an empty block are options, so that a goal-like spot (the goal question names an outline on
// stands and one on a block) picks out neither.
const OVER = ['The red slab', 'The yellow slab', 'A pair of empty stands', 'An empty block', 'Nothing but the track'];
/** Which of OVER's options the gantry stands over: a slab first, then a pair of stands (the fixed bodies with sloping
 * cheeks, one at each side of a station along the track), then a block, else nothing; -1 for a gantry stopped between
 * stations. */
const overOption = ({ sim }: { sim: Sim }): number => {
  const station = gantryStation({ sim });
  if (station === null) return -1;
  const atStation = ({ body }: { body: string }) => Math.abs(sim.position(body)[2] - station) < AT_STATION;
  if (atStation({ body: YELLOW })) return 1;
  if (atStation({ body: RED })) return 0;
  const fixedUnder = sim.desc.bodies.filter((body) => body.fixed && atStation({ body: body.id }));
  const stands = fixedUnder.filter((body) => body.parts.some((candidate) => candidate.shape.kind === 'hull'));
  if (stands.length >= 2) return 2;
  // A block (a plinth) is a fixed body of one narrow box; the track's one fixed body is far longer and of many.
  const blocks = fixedUnder.filter((body) => body.parts.length === 1 && body.parts[0].shape.kind === 'box');
  return blocks.length ? 3 : 4;
};

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#5f8fb0'. */
const hslOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const saturation = spread / (1 - Math.abs(2 * lightness - 1));
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation, lightness };
};

export default defineQuiz({
  room: 'stepped-jaw-gripper',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'Where does this room want you to leave the two slabs?',
      // Each option puts each slab in an outline of its own, so that "two slabs, two outlines" picks none out: which
      // slab goes on the stands, by which slab the other outline is on a block or on the floor.
      options: [
        'The yellow in the outline on stands, the red in the one on a block',
        'The red in the outline on stands, the yellow in the one on a block',
        'The yellow in the outline on stands, the red in the one on the floor',
        'The red in the outline on stands, the yellow in the one on the floor',
      ],
      answer: 0,
      witness: 'Looking round shows two orange outlines, a wide one over a pair of stands (pedestals) and a small one over a low block (a plinth), none on the floor; both are in the first view of v0 and v1, and in v2 the small one, at the far end of the track, is half hidden behind the wide one. The solve sets the red slab in the small one and the yellow in the wide one, and the room is solved when both lie there. The goal is "Leave each slab in its outline: the wide slab on a pair of pedestals, and the small slab on a plinth."',
    },
    {
      id: 'gantry-colour',
      kind: 'perception',
      text: 'What colour is the gantry standing over the track?',
      options: ['Blue', 'Orange', 'Green', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: a blue gantry (posts, top beam and the bar under it) straddles the two rails at the middle of the track, its jaws a darker blue.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const palette = paletteById(sim.desc.palette);
          const gantry = sim.desc.bodies.find((body) => body.id === 'carriage')!;
          // The gantry's frame is drawn in its role's colour unless the room gives its parts one.
          const frame = gantry.parts.find((candidate) => !candidate.visualOnly && candidate.shape.kind === 'box')!;
          const color = frame.color !== undefined ? colourIn({ palette, colour: frame.color }) : gantry.role === 'worked' ? palette.worked : palette.fixed;
          const { hue, saturation } = hslOf({ color });
          if (saturation < 0.15) return 3;
          if (hue >= 180 && hue <= 250) return 0;
          if (hue >= 15 && hue <= 45) return 1;
          return hue >= 90 && hue <= 160 ? 2 : -1;
        },
      },
    },
    {
      id: 'left-jaw-handle',
      kind: 'wiring',
      text: 'What does a click on the left jaw\'s handle move?',
      options: ['The left jaw alone', 'The right jaw alone', 'The left and right jaws', 'The bar the jaws hang from'],
      answer: 2,
      witness: 'Click the left jaw\'s handle once (one action): both jaws close in 12 cm together, for the right jaw steps with the left, though each has a handle of its own; the bar they hang from stays where it is. The right jaw\'s handle works both the same way. The other questions say "both jaws", which a player closing each jaw on its own would say as well.',
      check: {
        witness: [{ click: 'left jaw', times: 1 }],
        read: ({ motion }) => {
          // The bar carries the jaws, so a bar that moved is that option whatever the jaws did.
          if (visiblyMoved({ motion, body: 'crosspiece' })) return 3;
          const left = visiblyMoved({ motion, body: 'left jaw' }), right = visiblyMoved({ motion, body: 'right jaw' });
          if (left && right) return 2;
          if (left) return 0;
          return right ? 1 : -1;
        },
      },
    },
    {
      id: 'one-step-raise',
      kind: 'intervention',
      text: 'If you close both jaws one step, then raise them, what comes up with them?',
      options: SLABS,
      answer: 1,
      witness: 'Click a jaw once, then the bar they hang from (two actions, the first of v1\'s and v2\'s solutions): the jaws\' shelves, now in under the yellow slab\'s edges, lift it off its stands; the faces stand 4 cm clear of the red slab\'s sides in v0, so it stays on its block, and in v1 and v2 it is at another station.',
      check: {
        witness: closeAndRaise({ steps: 1 }),
        read: ({ sim }) => {
          const up = upNow({ sim });
          return slabsOption({ yellow: up[YELLOW], red: up[RED] });
        },
      },
    },
    {
      id: 'pull-gantry',
      kind: 'intervention',
      text: 'If you pull the gantry toward you with one click, what does it then stand over?',
      options: OVER,
      answer: [2, 4, 0],
      witness: 'Right-click the gantry\'s handle once from where the room is first seen (one action; v2\'s solution makes the same move third, with the yellow slab lifted): the gantry runs one station, 40 cm, toward the near end of the track and stops, leaving the yellow slab on its stands. In v0 it then stands over the empty pair of stands under the wide outline, in v1 over bare track (the small outline\'s block is a station further on), in v2 over the red slab on its block. A push the other way with the bar down catches the open jaws on the home stands\' cheeks and springs back, so the question asks the pull, which runs freely in every version.',
      check: {
        witness: [{ click: 'carriage', times: 1 }],
        read: overOption,
      },
    },
    {
      id: 'open-a-step',
      kind: 'hidden',
      text: 'If you close both jaws fully and raise them, then open them one step, what drops?',
      options: SLABS,
      answer: [2, 3, 3],
      witness: 'Jaws closed fully, the bar raised, then a jaw clicked open one stop (three actions; the first two are v0\'s solution\'s first): the faces part 8 cm and the red slab, held by their squeeze alone, drops at once in v0, while the shelves still carry the yellow slab by 4 cm a side; in v1 and v2 only the yellow was lifted, and it stays up.',
      check: {
        witness: closeAndRaise({ steps: 2 }),
        read: ({ sim }) => {
          const before: Record<string, number> = { [YELLOW]: sim.position(YELLOW)[1], [RED]: sim.position(RED)[1] };
          const up = upNow({ sim });
          // The third action, on the same room: the jaws opened one stop.
          play({ sim, steps: [{ click: 'left jaw', times: -1 }] });
          const dropped = ({ slab }: { slab: string }) => up[slab] && before[slab] - sim.position(slab)[1] > LIFTED;
          return slabsOption({ yellow: dropped({ slab: YELLOW }), red: dropped({ slab: RED }) });
        },
      },
    },
  ],
});
