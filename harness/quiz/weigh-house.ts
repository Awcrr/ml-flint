//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Weigh-house's quiz: five crates alike but for a coloured band round each on a pallet by the left wall, a beam balance
// whose pans take one crate each, a rack from a red end to a white end, and a spring scale hung in the doorway. The crux
// is that the balance says only which of two is heavier, going right over onto its stop for any difference, so the
// order is built from weighings of two. The versions change which band is which mass, so which way a weighing tips,
// and so every weighing here, follows the version; the beam going right over onto its stop does not.

import type { SolutionStep } from '../../src/core/types.ts';
import type { Sim } from '../../src/core/sim.ts';
import { defineQuiz, turned } from '../quiz.ts';

/** One crate taken from the pallet and set in a pan, then another in the other pan: four actions, a weighing. */
const weigh = ({ left, right }: { left: string; right: string }): SolutionStep[] => [
  { take: left }, { put: left, on: 'left pan' },
  { take: right }, { put: right, on: 'right pan' },
];

/** The beam's turn about the room's z axis, in degrees: the left pan down is a positive turn, on its stop at 6.9. */
const beamAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'beam', axis: [0, 0, 1] });

// The beam rests on a stop at 6.9 degrees either way (the needle's bob against a peg, the pans 6.6 cm up and down) or
// level within 0.03 when empty. Binned with 1.4 degrees of margin under the stop.
const BEAM = [
  'Left pan down, as far as it will go',
  'Left pan down, but only part of the way',
  'Level, neither pan down',
  'Right pan down, but only part of the way',
  'Right pan down, as far as it will go',
];
const beamOption = ({ sim }: { sim: Sim }): number => {
  const angle = beamAngle({ sim });
  if (angle >= 5.5) return 0;
  if (angle >= 1.5) return 1;
  if (angle > -1.5) return 2;
  return angle > -5.5 ? 3 : 4;
};

/** Which of a "which weighs more" question's options a weighing left, its first crate in the left pan: the left pan
 * down on its stop, the right pan, or level; -1 for a beam left part way, which no option is. */
const heavierOption = ({ sim }: { sim: Sim }): number => {
  const angle = beamAngle({ sim });
  if (angle >= 5.5) return 0;
  if (angle <= -5.5) return 1;
  return Math.abs(angle) < 1.5 ? 2 : -1;
};

/** The hue of a colour like '#3466c9', in degrees. */
const hueOf = ({ colour }: { colour: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

/** The colour of the band round a crate: the drawn part round its middle (centred on it, not as tall as the crate). */
const bandColour = ({ sim, crate }: { sim: Sim; crate: string }): string | undefined => {
  const body = sim.desc.bodies.find((candidate) => candidate.id === crate)!;
  const band = body.parts.find((piece) => piece.visualOnly && Math.abs(piece.at[1]) < 0.01 && piece.shape.kind === 'box'
    && piece.shape.size[1] < 0.15);
  return typeof band?.color === 'string' ? band.color : undefined;
};

/** The carried crate standing nearest where the player starts, across the floor. */
const nearestCrate = ({ sim }: { sim: Sim }): string => {
  const [startX, startZ] = sim.desc.spawn.at;
  const crates = sim.desc.bodies.filter((body) => body.carry).map((body) => {
    const [x, , z] = sim.position(body.id);
    return { id: body.id, distance: Math.hypot(x - startX, z - startZ) };
  });
  return crates.reduce((best, crate) => (crate.distance < best.distance ? crate : best)).id;
};

export default defineQuiz({
  room: 'weigh-house',
  questions: [
    {
      id: 'nearest-band',
      kind: 'perception',
      text: 'What colour is the band round the crate nearest you, as you first face the room?',
      options: ['Red', 'Orange', 'Yellow', 'Green', 'Blue'],
      answer: 4,
      witness: 'The first view, the same in every version: five crates in a row on a pallet along the left wall, the blue-banded one at the near end, then green, yellow, orange and red toward the back wall.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = bandColour({ sim, crate: nearestCrate({ sim }) });
          if (!colour) return -1;
          const hue = hueOf({ colour });
          if (hue < 0) return -1;
          if (hue >= 345 || hue < 15) return 0;
          if (hue < 40) return 1;
          if (hue < 70) return 2;
          if (hue >= 90 && hue < 160) return 3;
          return hue >= 190 && hue < 250 ? 4 : -1;
        },
      },
    },
    {
      id: 'orange-and-red',
      kind: 'intervention',
      text: 'If you set the red-banded crate in the balance\'s right pan and the orange-banded one in its left pan, how does the beam come to rest?',
      options: BEAM,
      answer: [0, 0, 4],
      witness: 'The solution\'s first weighing (four actions): the red-banded crate into the right pan, the orange-banded one into the left. The orange one is the heavier in v0 (12 kg against 8) and v1 (16 against 10), and the beam swings over onto the left pan\'s stop; the red one in v2 (14 against 10), and it stays on the right pan\'s. Either way it goes as far as it will, the bob against a peg, as it does for any difference.',
      check: {
        witness: [{ take: 'red crate' }, { put: 'red crate', on: 'right pan' }, { take: 'orange crate' }, { put: 'orange crate', on: 'left pan' }],
        read: beamOption,
      },
    },
    {
      id: 'green-or-blue',
      kind: 'hidden',
      text: 'Which weighs more, the green-banded crate or the blue-banded crate?',
      options: ['The green-banded crate', 'The blue-banded crate', 'They weigh the same'],
      answer: [0, 0, 1],
      witness: 'The two crates nearest the player weighed against each other (four actions): the green-banded one in the left pan, the blue-banded one in the right. The left pan goes down on its stop in v0 (16 kg against 10) and v1 (14 against 8), the right in v2 (8 against 12).',
      check: { witness: weigh({ left: 'green crate', right: 'blue crate' }), read: heavierOption },
    },
    {
      id: 'orange-or-yellow',
      kind: 'hidden',
      text: 'Which weighs more, the orange-banded crate or the yellow-banded crate?',
      options: ['The orange-banded crate', 'The yellow-banded crate', 'They weigh the same'],
      answer: [1, 0, 1],
      witness: 'The two weighed against each other (four actions): the orange-banded one in the left pan, the yellow-banded one in the right. The right pan goes down on its stop in v0 (14 kg against 12) and v2 (16 against 10), the left in v1 (16 against 12).',
      check: { witness: weigh({ left: 'orange crate', right: 'yellow crate' }), read: heavierOption },
    },
    {
      // In place of a question on the spring scale, whose answer (it bottoms out under any crate but the lightest) is
      // the same in every version and what an overloaded scale does by school physics and puzzle habit, and which named
      // a crate as heavy for the other questions. The two ends of the row, the red one the crate the goal's "red end"
      // makes a player try first; 2 kg apart in every version, and the red-heaviest guess is wrong in v0.
      id: 'red-or-blue',
      kind: 'hidden',
      text: 'Which weighs more, the red-banded crate or the blue-banded crate?',
      options: ['The red-banded crate', 'The blue-banded crate', 'They weigh the same'],
      answer: [1, 0, 0],
      witness: 'The crates at the two ends of the pallet weighed against each other (four actions): the red-banded one in the left pan, the blue-banded one in the right. The right pan goes down on its stop in v0 (10 kg against 8), the left in v1 (10 against 8) and v2 (14 against 12): 2 kg apart in every version, and the beam still goes right over.',
      check: { witness: weigh({ left: 'red crate', right: 'blue crate' }), read: heavierOption },
    },
  ],
});
