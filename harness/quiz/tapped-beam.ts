//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pegged beam and lamp's quiz: a counterweighted beam with hooks along it, three shutters on a rail by a grey disc,
// each a plate with one ringed hole, and a lamp whose light runs under the beam and stops on the first plate it meets.
// The crux is that no hole meets the light on the level beam, and no shutter alone tips it: two far out on its right
// tip it down, each hook dropping in proportion to its distance from the hub and those left of it rising. The versions
// change how high each shutter's hole stands against the light, so where the light falls on a shutter follows them.

import { add, rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, play, turned } from '../quiz.ts';

const SHUTTERS = ['yellow shutter', 'purple shutter', 'teal shutter'];
/** The colour of a shutter's ring, which frames its hole (the room's METAL). */
const RING_COLOUR = '#4c5a66';
/** How far off the light a hole's middle must stand for the light to fall on its plate or ring: the bore is 6 cm across,
 * and every hole in the room misses the light by 5 cm or more where it does not line up. */
const BORE_RADIUS = 0.03;

/** The beam's hooks, by body, from its left end to its right, as the room places them. */
const hooksLeftToRight = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.map((body) => body.id).filter((id) => id.startsWith('hook '))
    .sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);

/** The hook `fromEnd` places in from the beam's right end (0 the last). */
const hookFromRightEnd = ({ sim, fromEnd }: { sim: Sim; fromEnd: number }): string => {
  const hooks = hooksLeftToRight({ sim });
  return hooks[hooks.length - 1 - fromEnd];
};

/** A shutter taken and hung on a hook (two actions): put where the hook hangs, so that it takes it. */
const hangOn = ({ sim, shutter, hook }: { sim: Sim; shutter: string; hook: string }): SolutionStep[] =>
  [{ take: shutter }, { put: shutter, at: sim.position(hook) }];

/** Whether the beam is down on its lower stop (14.5 degrees, the right end down, a negative turn about z), not level. */
const beamDown = ({ sim }: { sim: Sim }): boolean => turned({ sim, body: 'beam', axis: [0, 0, 1] }) < -5;

/** Where a shutter's hole stands, in the room: the middle of its ring's parts, carried by the shutter's pose. */
function holeAt({ sim, shutter }: { sim: Sim; shutter: string }): Vec3 {
  const body = sim.desc.bodies.find((candidate) => candidate.id === shutter)!;
  const ring = body.parts.filter((part) => part.color === RING_COLOUR);
  const middle = [0, 1, 2].map((axis) => ring.reduce((sum, part) => sum + part.at[axis], 0) / ring.length) as Vec3;
  return add(sim.position(shutter), rotate(sim.rotation(shutter), middle));
}

/** Where the lamp's light ends now, and on what: the shutter whose plate it stops on (one not in the hand), the disc
 * if lit, or null for anything else. */
function lightEnds({ sim }: { sim: Sim }): { on: string | null; at: Vec3 } {
  const path = sim.beams[0];
  const at = path[path.length - 1];
  if (sim.lit('target')) return { on: 'target', at };
  const on = SHUTTERS.find((shutter) => sim.held() !== shutter && Math.abs(sim.position(shutter)[0] - at[0]) < 0.06);
  return { on: on ?? null, at };
}

/**
 * Where the light falls now, as a frame shows it, as the light questions' options have it about one shutter: on its plate
 * above its hole (0), below it (1), or through it onto the shutter next in the light (2); -1 where it falls nowhere of
 * those (the disc among them), or too near the hole's edge to tell.
 */
function lightOption({ sim, shutter, beyond }: { sim: Sim; shutter: string; beyond: string }): number {
  const { on, at } = lightEnds({ sim });
  if (on === shutter) {
    const off = holeAt({ sim, shutter })[1] - at[1];
    if (off > BORE_RADIUS) return 1;
    if (off < -BORE_RADIUS) return 0;
    return -1;
  }
  return on === beyond ? 2 : -1;
}

/** Where the beam's right end stands now, as the options of the question on two shutters by the hub have it: down on
 * its lower stop (0, the stop 14.5 degrees down), partway down (1), or level where it started (2); -1 between those. */
function rightEndOption({ sim }: { sim: Sim }): number {
  const degrees = turned({ sim, body: 'beam', axis: [0, 0, 1] });
  if (degrees <= -12) return 0;
  if (degrees < -5 && degrees > -11) return 1;
  if (Math.abs(degrees) < 2) return 2;
  return -1;
}

export default defineQuiz({
  room: 'tapped-beam',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two outcomes by two places for the shutters, each place one that bars the shortcut of taking every shutter out
      // of the light, so that "a puzzle's goal stops the shortcut" picks out neither condition.
      options: [
        'Light the grey disc, with all three shutters hung on the beam',
        'Keep the grey disc dark, with all three shutters hung on the beam',
        'Light the grey disc, with one shutter left on the rail',
        'Keep the grey disc dark, with one shutter left on the rail',
      ],
      answer: 0,
      witness: 'The solve (six actions): the shutter with the highest hole on its hook right of the hub, the next on its hook (the beam tips down), the one whose hole is under the light on its hook left of the hub; the light runs through all three holes onto the disc, which lights, and balloons fall, the beam down on its lower stop. A shutter left on the rail always stops the light, every hole there 5 cm or more off it. The goal is "Light the target through the holes in all three shutters, hung on the beam."',
    },
    {
      id: 'hooks-left',
      kind: 'perception',
      text: 'How many hooks hang on the beam, left of its round hub?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 1,
      witness: 'The first view, in every version: three dark hooks on the short stretch between the dark block and the hub, seven on the long stretch to its right.',
      check: {
        witness: [],
        read: ({ sim }) => hooksLeftToRight({ sim }).filter((hook) => sim.position(hook)[0] < sim.position('beam')[0]).length - 2,
      },
    },
    {
      id: 'two-by-hub',
      kind: 'hidden',
      text: 'Hung on the two hooks just right of the beam\'s hub, what do two shutters do to the beam?',
      // Two shutters hung near the hub, not far out: the pair that tips the beam (far out on its right) is what a
      // puzzle's "one fails, two works" would pick, so the count of shutters it takes would be answered blind from
      // genre.
      options: ['Its right end goes all the way down', 'Its right end goes partway down', 'Its right end stays where it is'],
      answer: 2,
      witness: 'Take the teal shutter and hang it on the hook just right of the hub, then the purple on the next hook out (four actions): the beam stays level on its stop, since two shutters so near the hub (0.6 shutter-metres) are far short of the counterweight (1.5), the same in every version, since the shutters weigh alike. Two on the two hooks at its right end (2.6) tip it down onto its lower stop, 14.5 degrees.',
      check: {
        witness: ({ sim }) => {
          const [nearest, next] = hooksLeftToRight({ sim }).filter((hook) => sim.position(hook)[0] > sim.position('beam')[0]);
          return [
            ...hangOn({ sim, shutter: 'teal shutter', hook: nearest }),
            ...hangOn({ sim, shutter: 'purple shutter', hook: next }),
          ];
        },
        read: ({ sim }) => rightEndOption({ sim }),
      },
    },
    {
      id: 'holes-below-light',
      kind: 'hidden',
      text: 'How many of the shutters have their holes lower than the lamp\'s light, as they hang on the rail?',
      options: ['None of them', 'One of them', 'Two of them', 'All three of them'],
      answer: 1,
      witness: 'The light shows each hole against it in turn: the teal\'s in the first view, the purple\'s once the teal is taken (one action), the yellow\'s once the teal is put back and the yellow hung on the beam, which stays level (three more, four in all). One is below it in every version (the teal by 10 cm in v0, the yellow by 5 in v1, the purple by 15 in v2), the other two 15 to 35 cm over it: so one shutter must hang where the tipped beam lifts it.',
      check: {
        witness: ({ sim }) => [
          { take: 'teal shutter' }, { put: 'teal shutter', at: sim.position('teal shutter') },
          ...hangOn({ sim, shutter: 'yellow shutter', hook: hookFromRightEnd({ sim, fromEnd: 0 }) }),
        ],
        read: ({ sim }) => {
          // What the light showed along the way, watched again on a fresh room: the teal's hole in the first view, the
          // purple's while the teal is in the hand; and the yellow's now, hung on the beam, which must still be level for
          // its hole to stand as high as on the rail. The light on a plate above its hole: that hole is below the light.
          if (beamDown({ sim })) return -1;
          const watched = atStart({ sim: new Sim(sim.desc) });
          const tealShows = lightOption({ sim: watched, shutter: 'teal shutter', beyond: 'purple shutter' });
          play({ sim: watched, steps: [{ take: 'teal shutter' }] });
          const purpleShows = lightOption({ sim: watched, shutter: 'purple shutter', beyond: 'yellow shutter' });
          const yellowShows = lightOption({ sim, shutter: 'yellow shutter', beyond: 'teal shutter' });
          const shows = [yellowShows, purpleShows, tealShows];
          if (shows.some((option) => option !== 0 && option !== 1)) return -1;
          return shows.filter((option) => option === 0).length;
        },
      },
    },
    {
      id: 'purple-left-end',
      kind: 'intervention',
      text: 'If you hang the purple shutter on the hook at the beam\'s left end, where does the lamp\'s light fall?',
      options: [
        'On the purple shutter, above its hole',
        'On the purple shutter, below its hole',
        'Through the purple\'s hole, on the teal',
      ],
      answer: [1, 1, 0],
      witness: 'Take the purple shutter, the rail\'s middle one, and hang it on the hook at the beam\'s left end, the nearest the rail (two actions): the beam stays level on its stop, so the purple\'s hole stands as high as on the rail, and the light, meeting the purple first, falls on it 15 cm under its hole in v0 and 25 cm under in v1 (on the plate below the ring), 15 cm over it in v2 (on the plate above the ring).',
      check: {
        witness: ({ sim }) => hangOn({ sim, shutter: 'purple shutter', hook: hooksLeftToRight({ sim })[0] }),
        read: ({ sim }) => lightOption({ sim, shutter: 'purple shutter', beyond: 'teal shutter' }),
      },
    },
    {
      id: 'yellow-right-end',
      kind: 'intervention',
      text: 'If you hang the yellow shutter on the hook at the beam\'s right end, where does the lamp\'s light fall?',
      options: [
        'On the yellow shutter, above its hole',
        'On the yellow shutter, below its hole',
        'Through the yellow\'s hole, on the teal',
      ],
      answer: [1, 0, 1],
      witness: 'Take the yellow shutter and hang it on the hook at the beam\'s right end (two actions): the beam stays level, since no shutter alone tips it, so the light falls on the yellow one with its hole as high as on the rail: 35 cm over the light in v0 and 25 cm over in v2 (the light on the plate below the ring), 5 cm under it in v1 (the light on the top of the ring). Had the beam tipped, the hook\'s 35 cm drop would line its hole up in v0.',
      check: {
        witness: ({ sim }) => hangOn({ sim, shutter: 'yellow shutter', hook: hookFromRightEnd({ sim, fromEnd: 0 }) }),
        read: ({ sim }) => lightOption({ sim, shutter: 'yellow shutter', beyond: 'teal shutter' }),
      },
    },
  ],
});
