//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cork in the tube's quiz: Aesop's crow in joined vessels. Three wide glass jars and a narrow tube stand in a row on a
// table, water at one level in all four, a cork float well down in the tube, a peg on the wall beside it, and iron
// ingots and pine blocks on a bench behind. The crux is that a sunk ingot raises the water by its volume, and only in
// the jar whose pipe runs into the tube does the tube's water rise with it: one ingot there lifts the cork, two leave
// it inside the tube, three bring it out. The versions change which jar is joined, so what an ingot does follows them.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

/** The three jars, left to right as the player first faces the table, by the room's names for their tanks. */
const JARS = ['far left jar', 'left jar', 'right jar'] as const;
type Jar = (typeof JARS)[number];
const TUBE = 'tube';
const VESSELS = [...JARS, TUBE];

/** Where the cork's brass ring stands over its origin, its top (the room's RING_R and half its RING_WIRE). */
const RING_TOP_ABOVE_ORIGIN = 0.0075 + 0.0022 / 2;

/** Set so many ingots, one after another, in a jar's mouth, where the room's seat drops each in: two actions each. */
const ingotsIn = ({ sim, jar, count }: { sim: Sim; jar: Jar; count: number }): SolutionStep[] => {
  const mouth = sim.desc.seats.find((seat) => seat.body === jar)!.at;
  return Array.from({ length: count }, (_, index) => `ingot ${index + 1}`)
    .flatMap((ingot): SolutionStep[] => [{ take: ingot }, { put: ingot, at: mouth }]);
};

/** The jar whose pipe runs into the tube, as the room lays its one water pipe (the others are capped and carry none). */
const joinedJar = ({ sim }: { sim: Sim }): Jar => {
  // A pipe's end is a tank's or a body's; only a tank's has a tank.
  const tankOf = (end: { tank: string } | { body: string | null }) => ('tank' in end ? end.tank : undefined);
  const pipe = sim.desc.water!.pipes.find((candidate) => tankOf(candidate.from) === TUBE || tankOf(candidate.to) === TUBE)!;
  return (tankOf(pipe.from) === TUBE ? tankOf(pipe.to) : tankOf(pipe.from)) as Jar;
};

/** The vessels whose water rose visibly (SEEN) since the room as first found, by the room's names for them. */
const risen = ({ sim }: { sim: Sim }): string[] => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  return VESSELS.filter((vessel) => sim.waterLevel(vessel) - fresh.waterLevel(vessel) >= SEEN.metres);
};

// What the cork does after ingots go into a jar: stays (rises less than SEEN), rises with its ring still a centimetre or
// more under the tube's rim (one ingot in the joined jar leaves it 12 cm under, two 4.2 cm), rises with its ring a
// centimetre or more over the rim (three bring it 3.6 cm out), or sinks.
const CORK = [
  'It stays where it is',
  'It rises, but stays inside the tube',
  'It rises until it stands out of the tube\'s mouth',
  'It sinks lower in the tube',
];
const corkOption = ({ sim }: { sim: Sim }): number => {
  const tube = sim.desc.water!.tanks.find((tank) => tank.id === TUBE)!;
  const rim = tube.at[1] + tube.size[1] / 2;
  const rise = sim.position('cork')[1] - atStart({ sim: new Sim(sim.desc) }).position('cork')[1];
  if (rise <= -SEEN.metres) return 3;
  if (rise < SEEN.metres) return 0;
  const ringOverRim = sim.position('cork')[1] + RING_TOP_ABOVE_ORIGIN - rim;
  if (ringOverRim <= -0.01) return 1;
  return ringOverRim >= 0.01 ? 2 : -1;
};

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#faf1e2'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / (1 - Math.abs(2 * lightness - 1)), lightness };
};

export default defineQuiz({
  room: 'cork-in-the-tube',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Hang the cork on the wall beside the tube',
        'Float the cork up until it pokes out of the tube',
        'Set the cork down on the bench behind you',
        'Drop the cork into the jar right of the tube',
      ],
      answer: 0,
      // The peg is left out of the right option: named only there, a peg says "hang it here" to a reader who has never
      // seen the room. The first view shows it, and the cork's outline hanging under it.
      witness: 'The solve: three ingots set in the jar whose pipe runs into the tube lift the cork until its ring stands 3.6 cm out of the mouth; taken there and hung by its ring on the peg on the wall beside the tube, in the outline drawn under it, the room opens. The goal is "Hang the cork on the peg by its ring."',
    },
    {
      // The walls, not the cork's red top: asked of the cork's top, the words alone would give red, a float's paint.
      id: 'wall-colour',
      kind: 'perception',
      text: 'What colour are the walls of the room?',
      options: ['Cream', 'Pale blue', 'Pale green', 'Pale grey'],
      answer: 0,
      witness: 'The first view, in every version: the wall behind the table fills the top half of the frame, a warm cream (the orchard palette\'s walls, #faf1e2, drawn a light beige).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, saturation, lightness } = hueOf({ color: paletteById(sim.desc.palette).wall });
          if (lightness < 0.6) return -1;
          if (saturation < 0.12) return 3;
          if (hue >= 20 && hue <= 70) return 0;
          if (hue >= 180 && hue <= 260) return 1;
          return hue >= 80 && hue <= 170 ? 2 : -1;
        },
      },
    },
    {
      id: 'joined-jar',
      kind: 'hidden',
      text: 'Which jar is joined to the tube?',
      options: ['The jar at the far left', 'The jar just left of the tube', 'The jar right of the tube'],
      answer: [1, 2, 0],
      // Three options, not four: the two-ingot question's "the jar joined to the tube" says one jar is, which would rule
      // out an "All three jars" or a "None of them".
      witness: 'An ingot set in the jar whose pipe runs into the tube (two actions; v0 the one just left of it, v1 the one right of it, v2 the far left one, its pipe along the table\'s front): its water and the tube\'s rise 7.9 cm together and no other jar\'s moves. An ingot in a capped jar, tried first, raises only that jar\'s water. Traced in the first view, the joined pipe meets the tube with a flange; the others stop capped short of it.',
      check: {
        witness: ({ sim }) => ingotsIn({ sim, jar: joinedJar({ sim }), count: 1 }),
        read: ({ sim }) => {
          const rose = risen({ sim });
          if (!rose.includes(TUBE)) return -1;
          const jarsRisen = JARS.filter((jar) => rose.includes(jar));
          return jarsRisen.length === 1 ? JARS.indexOf(jarsRisen[0]) : -1;
        },
      },
    },
    {
      id: 'one-ingot-left-jar',
      kind: 'intervention',
      text: 'If you set an iron ingot in the jar just left of the tube, what does the cork do?',
      options: CORK,
      answer: [1, 0, 0],
      witness: 'One ingot set in the jar just left of the tube (two actions). v0: its pipe runs into the tube, so its water and the tube\'s rise 7.9 cm together and the cork with them, its ring still 12 cm under the rim. v1, v2: its pipe is capped short of the tube; its own water rises 8.5 cm and the cork stays where it was.',
      check: { witness: ({ sim }) => ingotsIn({ sim, jar: 'left jar', count: 1 }), read: corkOption },
    },
    {
      // The jar right of the tube with one ingot, as the jar left of it: the two jars beside the tube asked alike, so no
      // count singles one out. The far left jar is asked of only in joined-jar: "far left" reads as far from the tube,
      // so not joined, which the words alone would give as the answer.
      id: 'one-ingot-right-jar',
      kind: 'intervention',
      text: 'If you set an iron ingot in the jar right of the tube, what does the cork do?',
      options: CORK,
      answer: [0, 1, 0],
      witness: 'One ingot set in the jar right of the tube (two actions). v1: its pipe runs into the tube, so its water and the tube\'s rise 7.9 cm together and the cork with them, its ring still 12 cm under the rim. v0, v2: its pipe is capped short of the tube; its own water rises 8.5 cm and the cork stays where it was.',
      check: { witness: ({ sim }) => ingotsIn({ sim, jar: 'right jar', count: 1 }), read: corkOption },
    },
    {
      id: 'two-ingots-joined-jar',
      kind: 'intervention',
      text: 'If you set two iron ingots in the jar joined to the tube, what does the cork do?',
      options: CORK,
      answer: 1,
      witness: 'Two ingots set in the jar whose pipe runs into the tube (four actions, the solution\'s first four; v0 the jar just left of the tube, v1 the one right of it, v2 the far left one): the cork rises 15.7 cm, but its ring stays 4.2 cm under the rim, out of reach. A third ingot brings it 3.6 cm out.',
      check: { witness: ({ sim }) => ingotsIn({ sim, jar: joinedJar({ sim }), count: 2 }), read: corkOption },
    },
  ],
});
