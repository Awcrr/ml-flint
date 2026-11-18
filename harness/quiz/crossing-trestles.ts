//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crossing trestles' quiz: two timber beams to lay level in two outlines that cross, the upper a hand's breadth over
// the lower, each beam end over a fixed grey pedestal or a slim column short of it, and a row of props on the right to
// build the gaps up (a red post, flat teal blocks, a tall one, a middling one). The crux is that only the post fits on
// the column beside the lower beam. The versions change the three wide pedestals' heights, so how a bare beam lies and
// which pedestal the post fills follow the version; that only the upper outline takes a beam unturned is the same in all.

import { quatFromEuler, rotate, add, sub, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { OutlineDef, SolutionStep } from '../../src/core/types.ts';
import { defineQuiz, tryPlay } from '../quiz.ts';

/** The beam every check lays: either goes in either outline, and the two lie alike by the left wall. */
const BEAM = 'beam 1';

type Which = 'lower' | 'upper';

/** The beam's outline, the lower or the upper: the room gives each beam one in each, at two heights. */
const outlineOf = ({ sim, which }: { sim: Sim; which: Which }): OutlineDef => {
  const outlines = sim.desc.outlines.filter((outline) => outline.body === BEAM).sort((first, second) => first.at[1] - second.at[1]);
  return which === 'lower' ? outlines[0] : outlines[outlines.length - 1];
};

/** A box body's size as the room builds it (length, height, width), in metres. */
const sizeOf = ({ sim, body }: { sim: Sim; body: string }): Vec3 => {
  const shape = sim.desc.bodies.find((candidate) => candidate.id === body)!.parts[0].shape;
  if (shape.kind !== 'box') throw new Error(`${body} is no box`);
  return shape.size;
};

/** The underside of an outline: its centre's height less half the beam's. */
const undersideOf = ({ sim, which }: { sim: Sim; which: Which }): number =>
  outlineOf({ sim, which }).at[1] - sizeOf({ sim, body: BEAM })[1] / 2;

/** Where the beam's two ends are now, the middles of its end faces. */
const beamEnds = ({ sim }: { sim: Sim }): [Vec3, Vec3] => {
  const out = rotate(sim.rotation(BEAM), [sizeOf({ sim, body: BEAM })[0] / 2, 0, 0]);
  return [add(sim.position(BEAM), out), sub(sim.position(BEAM), out)];
};

/** Whether the beam has laid itself along an outline: off the floor, its middle over the outline's (within 25 cm in
 * plan) and running along it (within 15 degrees in plan), as a set-down near an outline lays it. */
const laidAlong = ({ sim, which }: { sim: Sim; which: Which }): boolean => {
  const outline = outlineOf({ sim, which });
  const outlineRuns = rotate(quatFromEuler(outline.rot), [1, 0, 0]), beamRuns = rotate(sim.rotation(BEAM), [1, 0, 0]);
  const planCosine = Math.abs(outlineRuns[0] * beamRuns[0] + outlineRuns[2] * beamRuns[2])
    / (Math.hypot(outlineRuns[0], outlineRuns[2]) * Math.hypot(beamRuns[0], beamRuns[2]));
  const at = sim.position(BEAM);
  return sim.bounds(BEAM).min[1] > 0.1 && Math.hypot(at[0] - outline.at[0], at[2] - outline.at[2]) < 0.25
    && planCosine > Math.cos((15 * Math.PI) / 180);
};

/** A beam laid in an outline as the room's solution lays it: taken, turned to run along it, and set down there. Three
 * actions for the lower outline (a take, a quarter turn, the put), which runs square to the beams as they lie; two for
 * the upper, which takes a beam as it lay, so it is put unturned, as a player would. */
const layIn = ({ sim, which }: { sim: Sim; which: Which }): SolutionStep[] => {
  const outline = outlineOf({ sim, which });
  return [{ take: BEAM }, which === 'lower' ? { put: BEAM, at: outline.at, rot: outline.rot } : { put: BEAM, at: outline.at }];
};

// How a beam laid in an outline comes to rest, on whatever stands under its ends: level in the outline (within 2 cm),
// level well below it, or sloping down to one end. Bare, every pair of supports differs by 18 cm or more but the upper
// pair in v2, which are level 36 cm short; a slope of 18 cm over the supports drops the ends 21 cm apart. Both outlines'
// ends are named by their side as the player first faces the room, so that neither question says which way an outline
// runs (the upper slants away to the right, its left end over the column), which would tell which takes a beam unturned.
const REST = ['Level, in its outline', 'Level, but well below its outline', 'Sloping down to its left end', 'Sloping down to its right end'];
const restOption = ({ sim, which }: { sim: Sim; which: Which }): number => {
  if (!laidAlong({ sim, which })) return -1;
  // Left is less x: the player faces the room's -z.
  const [left, right] = [...beamEnds({ sim })].sort((one, other) => one[0] - other[0]);
  const drop = left[1] - right[1];
  if (Math.abs(drop) < 0.04) {
    const off = sim.position(BEAM)[1] - outlineOf({ sim, which }).at[1];
    if (Math.abs(off) <= 0.02) return 0;
    return off < -0.05 ? 1 : -1;
  }
  if (drop <= -0.08) return 2;
  return drop >= 0.08 ? 3 : -1;
};

// The three wide pedestals, as post-fits' options name them by where they stand in the first view: front left, front
// right, back. Named so, not by the outline end each is under, so that no question singles out one end of an outline
// (a question on the post under the lower outline's left end would have that end taken for the low one) and none
// sets the upper outline's pedestal apart as the higher one, where a post would seem to fall short.
const WIDE = ['lower left pedestal', 'lower right pedestal', 'upper far pedestal'];

/** The outline a pedestal stands under: the one whose footprint, in plan, its middle lies within. */
const outlineOver = ({ sim, pedestal }: { sim: Sim; pedestal: string }): Which => {
  const at = sim.position(pedestal);
  const [beamLength, , beamWidth] = sizeOf({ sim, body: BEAM });
  const over = (['lower', 'upper'] as const).find((which) => {
    const outline = outlineOf({ sim, which });
    const runs = rotate(quatFromEuler(outline.rot), [1, 0, 0]);
    const [east, south] = [at[0] - outline.at[0], at[2] - outline.at[2]];
    return Math.abs(east * runs[0] + south * runs[2]) <= beamLength / 2 && Math.abs(east * runs[2] - south * runs[0]) <= beamWidth;
  });
  if (!over) throw new Error(`no outline over ${pedestal}`);
  return over;
};

/** How far the red post, stood upright on a pedestal, falls short of the underside of the outline over it (less than
 * nothing where it would stand up into it): every wide pedestal is a whole number of 18 cm short of its outline. */
const postShortOn = ({ sim, pedestal }: { sim: Sim; pedestal: string }): number =>
  undersideOf({ sim, which: outlineOver({ sim, pedestal }) }) - sim.bounds(pedestal).max[1] - sizeOf({ sim, body: 'post' })[1];

/** Where a wide pedestal stands as the player first faces the room (looking along -z): at the back if it stands well
 * behind the other two, else at the front left or right of the one beside it; post-fits' option. */
const placeOf = ({ sim, pedestal }: { sim: Sim; pedestal: string }): number => {
  const at = sim.position(pedestal);
  const others = WIDE.filter((other) => other !== pedestal).map((other) => sim.position(other));
  if (others.every((other) => at[2] < other[2] - 0.6)) return 2;
  const beside = others.find((other) => Math.abs(other[2] - at[2]) < 0.3);
  if (!beside) return -1;
  return at[0] < beside[0] ? 0 : 1;
};

export default defineQuiz({
  room: 'crossing-trestles',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two pairs on the props, how many are left over and how many each end stands on, so that no option stands apart;
      // none says where a prop goes, which post-fits asks (a distractor with the post under the lower outline would
      // have the post taken for one that fills a lower pedestal). None says how the beams meet: the upper's crossing
      // clear of the lower is the outlines' own, and of a pair of clear and touching, the room's name and its two
      // outlines would pick the clear one. Every answer leaves the middling block over, which fits no gap, and builds
      // one gap of two flat blocks.
      options: [
        'Lay both beams level in their outlines, one prop left over',
        'Lay both beams level in their outlines, no prop left over',
        'Lay both beams level in their outlines, each end on one prop',
        'Lay both beams level in their outlines, each end on two props',
      ],
      answer: 0,
      witness: 'The solve: the post on the column, the two flat blocks, the one flat block and the tall block on the three wide pedestals as the version wants, then a beam laid in each outline; both lie level in them, the upper 13 cm clear over the lower, the middling block left by the wall (it fits no gap, in either of the room\'s answers) and one gap built of two flat blocks, and balloons fall. The goal is "Lay both beams level in their outlines, the upper crossing over the lower."',
    },
    {
      id: 'beams-where',
      kind: 'perception',
      text: 'Where do the two wooden beams lie when you first see the room?',
      // Every option on the floor, so that what another question says of a beam's lying tells nothing here.
      options: ['On the floor at the left', 'On the floor at the right', 'On the floor in front of you', 'On the floor at the back'],
      answer: 0,
      witness: 'The first view, in every version: two brown beams side by side on the floor at the left, running away from you, the props in a row on the right and the grey pedestals between.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const beams = sim.desc.bodies.filter((body) => body.id.startsWith('beam ')).map((body) => body.id);
          if (!beams.every((beam) => sim.bounds(beam).max[1] < 0.2)) return -1;
          // The player faces the room's -z from its spawn, so the left is less x than the spawn's, and the back the
          // quarter of the room furthest from it.
          const [spawnX, spawnZ] = sim.desc.spawn.at;
          const places = beams.map((beam) => sim.position(beam));
          if (places.every((at) => at[0] < spawnX - 1)) return 0;
          if (places.every((at) => at[0] > spawnX + 1)) return 1;
          if (places.every((at) => at[2] > spawnZ - 2)) return 2;
          return places.every((at) => at[2] < -sim.desc.size[2] / 4) ? 3 : -1;
        },
      },
    },
    {
      id: 'lower-bare',
      kind: 'intervention',
      text: 'If you lay a beam in the lower outline before setting anything under it, how does it come to rest?',
      options: REST,
      answer: [2, 2, 3],
      witness: 'Take a beam, turn it a quarter turn and set it down at the lower outline (three actions): it lays itself along the outline onto the two bare pedestals under its ends, the left 18 cm lower than the right in v0 (31.5 and 49.5 cm) and v1 (13.5 and 31.5), so it slopes 6 degrees down to the left; in v2 the right is 36 cm lower (49.5 and 13.5), so it slopes 12 degrees down to the right.',
      check: { witness: ({ sim }) => layIn({ sim, which: 'lower' }), read: ({ sim }) => restOption({ sim, which: 'lower' }) },
    },
    {
      id: 'upper-bare',
      kind: 'intervention',
      text: 'If you lay a beam in the upper outline before setting anything under it, how does it come to rest?',
      options: REST,
      answer: [3, 2, 1],
      witness: 'Take a beam and set it down at the upper outline as it lay (two actions): it lays itself along the outline onto the slim column under its left end, the nearer (58.5 cm), and the bare pedestal under its right end, the farther, 40.5 cm in v0, so it slopes down to the right; 76.5 cm in v1, so it slopes down to the left; 58.5 cm in v2, so it lies level, 36 cm below the outline.',
      check: { witness: ({ sim }) => layIn({ sim, which: 'upper' }), read: ({ sim }) => restOption({ sim, which: 'upper' }) },
    },
    {
      id: 'post-fits',
      kind: 'hidden',
      text: 'On which wide grey pedestal does the red post, stood upright, reach exactly up to the outline above it?',
      options: ['The one at the front left', 'The one at the front right', 'The one at the back'],
      answer: [0, 1, 2],
      witness: 'Take the post and stand it on the wide pedestal whose gap under its outline looks as deep as the post is tall (two actions, the brief\'s trap): its top comes level with the outline\'s underside on the front left pedestal, under the lower outline\'s left end, in v0; on the front right one, under the lower\'s right end, in v1; on the one at the back, under the upper\'s right end, in v2. Every other wide pedestal is 18 or 36 cm off the post\'s height, so on it the post stops well below the outline or stands up into it.',
      check: {
        // The trap move: the post on the wide pedestal whose gap the room makes nearest its height.
        witness: ({ sim }) => {
          const nearest = [...WIDE].sort((one, other) => Math.abs(postShortOn({ sim, pedestal: one })) - Math.abs(postShortOn({ sim, pedestal: other })))[0];
          return [{ take: 'post' }, { put: 'post', on: nearest }];
        },
        read: ({ sim }) => {
          // Only one wide pedestal comes within 9 cm of the post's height, so the post fills no other.
          const close = WIDE.filter((pedestal) => Math.abs(postShortOn({ sim, pedestal })) < 0.09);
          if (close.length !== 1) return -1;
          const [pedestal] = close;
          // And the post stands upright on it, its top level (within 1.5 cm) with the underside of the outline over it.
          const post = sim.bounds('post'), postAt = sim.position('post'), pedestalAt = sim.position(pedestal);
          const upright = post.max[1] - post.min[1] > 0.8 * sizeOf({ sim, body: 'post' })[1];
          const standsOn = Math.abs(post.min[1] - sim.bounds(pedestal).max[1]) < 0.03
            && Math.hypot(postAt[0] - pedestalAt[0], postAt[2] - pedestalAt[2]) < 0.25;
          const level = Math.abs(post.max[1] - undersideOf({ sim, which: outlineOver({ sim, pedestal }) })) <= 0.015;
          return upright && standsOn && level ? placeOf({ sim, pedestal }) : -1;
        },
      },
    },
    {
      id: 'unturned',
      kind: 'hidden',
      text: 'Which outline takes a beam you set down unturned, just as you picked it up?',
      options: ['Both outlines', 'Only the lower outline', 'Only the upper outline', 'Neither outline'],
      answer: 2,
      witness: 'Take a beam and set it down unturned at the lower outline, then take it again and set it down unturned at the upper (four actions at most): the beams lie running away from you, square to the lower outline, which refuses it as the wrong way round (the page says so; the simulator\'s put at a point sets it down loose, and it drops to the floor, so the check reads either as not taken, and the second take then picks it up off the floor); the upper outline runs 30 degrees off them, inside the 40 a beam may be off, so there it lays itself along the outline onto the column and the pedestal at the back. The question does not say where the beams lie, which the perception question asks.',
      check: {
        tolerant: true,
        witness: ({ sim }) => [{ take: BEAM }, { put: BEAM, at: outlineOf({ sim, which: 'lower' }).at }],
        read: ({ sim, refused }) => {
          const lowerTakes = !refused.includes(1) && laidAlong({ sim, which: 'lower' });
          // Then the same beam, taken again from wherever it went, set down at the upper outline as it was carried: the
          // witness's third and fourth actions.
          const upper = tryPlay({ sim, steps: [{ take: BEAM }, { put: BEAM, at: outlineOf({ sim, which: 'upper' }).at }] });
          const upperTakes = !upper.refused.includes(1) && laidAlong({ sim, which: 'upper' });
          if (lowerTakes) return upperTakes ? 0 : 1;
          return upperTakes ? 2 : 3;
        },
      },
    },
  ],
});
