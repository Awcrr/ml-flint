//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Anchorage's quiz: a bay at low tide, five pairs of marks along its back and left walls (a short post on the sand, a
// tall one on the bank behind it, painted alike), a chart on a stand by the start, and a purple marker to set down on
// the sand over a wreck. The crux is that each line on the chart is a line of sight: the wreck is where both charted
// pairs stand in line at once, not where the cross falls measured off the chart, a sketch that draws every line square
// to its shore. The versions change which two pairs the chart's lines run through, so which pair along each wall the
// goal depends on, and which way from square the charted back pair's real line runs, follow the version.

import type { Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz, goalHolds } from '../quiz.ts';

/** A place on the floor, (x, z): x to the right as one faces the back wall, z toward the front. */
type Point = [number, number];
/** A pair of marks on the floor: its short post on the sand and its tall one on the bank behind it. */
interface Pair { near: Point; far: Point }

/** The pairs along each wall, by the room's names for them, in the order the questions' options give them. */
const BACK_PAIRS = ['red', 'black and white', 'blue'];
const LEFT_PAIRS = ['yellow', 'green'];

/** Where a pair's two posts stand now. */
function postsOf({ sim, pair }: { sim: Sim; pair: string }): Pair {
  const near = sim.position(`${pair} near mark`), far = sim.position(`${pair} far mark`);
  return { near: [near[0], near[2]], far: [far[0], far[2]] };
}

/** Where the line of sight through one pair's posts crosses another's. */
function crossingOf({ one, other }: { one: Pair; other: Pair }): Point {
  const oneAlong: Point = [one.near[0] - one.far[0], one.near[1] - one.far[1]];
  const otherAlong: Point = [other.near[0] - other.far[0], other.near[1] - other.far[1]];
  const across = oneAlong[0] * otherAlong[1] - oneAlong[1] * otherAlong[0];
  const apart: Point = [other.near[0] - one.near[0], other.near[1] - one.near[1]];
  const along = (apart[0] * otherAlong[1] - apart[1] * otherAlong[0]) / across;
  return [one.near[0] + oneAlong[0] * along, one.near[1] + oneAlong[1] * along];
}

/** How far a place is from the line of sight through a pair's two posts (metres). */
function offSightLine({ at, pair }: { at: Point; pair: Pair }): number {
  const along: Point = [pair.near[0] - pair.far[0], pair.near[1] - pair.far[1]];
  return Math.abs((at[0] - pair.near[0]) * along[1] - (at[1] - pair.near[1]) * along[0]) / Math.hypot(along[0], along[1]);
}

/**
 * The pairs the chart's lines run through, read off the chart as a player reads it: each line is a long thin stroke on
 * the board, and its pair is the one whose two dots, in the colour of its posts, lie on the stroke.
 */
function chartedPairs({ sim }: { sim: Sim }): string[] {
  const chart = sim.desc.bodies.find((body) => body.id === 'chart')!;
  const pairs = sim.desc.bodies.filter((body) => body.id.endsWith(' near mark'))
    .map((body) => ({ name: body.id.replace(/ near mark$/, ''), colour: body.parts[0].color }));
  const dots = chart.parts.filter((part) => part.shape.kind === 'cylinder');
  // A line is a box 3 mm wide and tens of centimetres long, laid on the paper and turned about the board's normal; the
  // cross's bars are wider and short, the shore's patches wide.
  const strokes = chart.parts.flatMap((part) => (part.shape.kind === 'box' && part.shape.size[1] < 0.004 && part.shape.size[0] > 0.1
    ? [{ at: part.at, angle: (part.rot[2] * Math.PI) / 180, halfLength: part.shape.size[0] / 2 }] : []));
  return strokes.map(({ at, angle, halfLength }) => {
    const along: Point = [Math.cos(angle), Math.sin(angle)];
    const onStroke = dots.filter((dot) => {
      const offset: Point = [dot.at[0] - at[0], dot.at[1] - at[1]];
      return Math.abs(offset[0] * along[1] - offset[1] * along[0]) < 0.002 && Math.abs(offset[0] * along[0] + offset[1] * along[1]) <= halfLength + 0.01;
    });
    const pair = pairs.find((candidate) => onStroke.filter((dot) => dot.color === candidate.colour).length >= 2);
    if (!pair) throw new Error('a line on the chart runs through no pair');
    return pair.name;
  });
}

/** The marker taken from beside the chart and set down on the sand at a place: two actions. */
function setDownAt({ sim, at }: { sim: Sim; at: Point }): SolutionStep[] {
  return [{ take: 'marker' }, { put: 'marker', at: [at[0], sim.bounds('sand').max[1], at[1]] }];
}

/** Where the lines of sight through the chart's two pairs cross in the bay: where both stand in line at once. */
function chartedCrossing({ sim }: { sim: Sim }): Point {
  const [one, other] = chartedPairs({ sim }).map((pair) => postsOf({ sim, pair }));
  return crossingOf({ one, other });
}

/**
 * Where a place on the floor lies as one first faces the bay from the start: how far ahead, how far to the right (both
 * metres), and its bearing (degrees, positive to the right, 0 dead ahead).
 */
function fromStart({ sim, at }: { sim: Sim; at: Point }): { forward: number; across: number; bearing: number } {
  const { at: start, look } = sim.desc.spawn;
  const facing: Point = [look[0] - start[0], look[2] - start[1]], size = Math.hypot(facing[0], facing[1]);
  const ahead: Point = [facing[0] / size, facing[1] / size], right: Point = [-ahead[1], ahead[0]];
  const offset: Point = [at[0] - start[0], at[1] - start[1]];
  const forward = offset[0] * ahead[0] + offset[1] * ahead[1], across = offset[0] * right[0] + offset[1] * right[1];
  return { forward, across, bearing: (Math.atan2(across, forward) * 180) / Math.PI };
}

/** Where the marker's foot stands, on the floor. */
function markerAt({ sim }: { sim: Sim }): Point {
  const at = sim.position('marker');
  return [at[0], at[2]];
}

/**
 * Which of a wall's pairs stand in line where the marker counts, as option indices: the witness sets it down where the
 * chart's two pairs' lines cross, and the room must count it there; a pair stands in line there if its line of sight
 * passes within 30 cm of the marker's foot (the other pairs' lines pass 0.9 m or more from every version's spot).
 */
function inLineWhereItCounts({ sim, wallPairs }: { sim: Sim; wallPairs: string[] }): number[] | null {
  if (!goalHolds({ sim })) return null;
  const at = markerAt({ sim });
  return wallPairs.flatMap((pair, index) => (offSightLine({ at, pair: postsOf({ sim, pair }) }) < 0.3 ? [index] : []));
}

/**
 * Whether, from an eye over a place, a pair's short post stands right in front of its tall one: a sight from eye height
 * to the tall post's foot meets the short post first. The sight starts a little toward the posts, clear of the marker's
 * own pole standing at the place.
 */
function shortPostInFront({ sim, pair, at }: { sim: Sim; pair: string; at: Point }): boolean {
  const near = postsOf({ sim, pair }).near;
  const far = sim.position(`${pair} far mark`), foot = sim.bounds(`${pair} far mark`).min[1] + 0.1;
  const toFar: Point = [far[0] - at[0], far[2] - at[1]], flat = Math.hypot(toFar[0], toFar[1]);
  const eye: Vec3 = [at[0] + (toFar[0] / flat) * 0.3, EYE, at[1] + (toFar[1] / flat) * 0.3];
  const sight: Vec3 = [far[0] - eye[0], foot - eye[1], far[2] - eye[2]], reach = Math.hypot(...sight);
  const toNear = Math.hypot(near[0] - eye[0], near[1] - eye[2]);
  const hit = sim.clearAlong(eye, [sight[0] / reach, sight[1] / reach, sight[2] / reach], reach);
  return Math.abs(hit - toNear) <= 0.3;
}

/** Facing the back wall, which way a place lies from straight out from a pair's short post, in degrees: negative is to
 * the left (less x), 0 straight out toward the front. */
function bearingFrom({ sim, pair, at }: { sim: Sim; pair: string; at: Point }): number {
  const near = postsOf({ sim, pair }).near;
  return (Math.atan2(at[0] - near[0], at[1] - near[1]) * 180) / Math.PI;
}

export default defineQuiz({
  room: 'anchorage',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do with the purple pole? Ahead, left and right are as you first face the bay.',
      options: [
        'Set it down where the chart\'s cross marks, ahead and to your left',
        'Set it down where the chart\'s cross marks, ahead and to your right',
        'Set it down where the chart\'s cross marks, straight ahead of you',
      ],
      answer: 0,
      // Every option sets it down where the chart's cross marks, so that neither "a cross on a chart marks the spot"
      // nor "a marker is planted out in the bay, not held, not on the chart" picks one out (both would pick a pole let
      // go on the sand, among held and on-the-chart ones); they differ in which way that place lies from the start,
      // which the solve shows and the sketch, read as a map, gets wrong in v2.
      witness: 'The solve: the marker taken and set down where both charted pairs stand in line at once, which the chart\'s cross marks (two actions); the room counts it there once it is let go, 34, 38 and 25 degrees left of the way the start faces in v0, v1 and v2 (the sketch read as a map puts v2\'s cross 22 degrees right, v0\'s and v1\'s left). The goal is "Set the marker on the sand over the wreck the chart marks."',
      // The room's goal counts the marker only once it is let go (src/rooms/anchorage.ts, standsOverWreck).
      check: {
        witness: ({ sim }) => setDownAt({ sim, at: chartedCrossing({ sim }) }),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          // Dead ahead within 10 degrees, ahead to a side from 15 to 75; the wrecks lie 25 to 38 degrees left.
          const { forward, bearing } = fromStart({ sim, at: markerAt({ sim }) });
          if (forward <= 0) return -1;
          if (Math.abs(bearing) < 10) return 2;
          if (Math.abs(bearing) < 15 || Math.abs(bearing) > 75) return -1;
          return bearing < 0 ? 0 : 1;
        },
      },
    },
    {
      id: 'chart-where',
      kind: 'perception',
      text: 'Where is the chart on its stand, as you first face the bay?',
      options: [
        'Just ahead of you, a little to the right',
        'Just ahead of you, a little to the left',
        'Just behind you, a little to the right',
        'Just behind you, a little to the left',
      ],
      answer: 0,
      // Every option has it close at hand, so that "a chart stands by the start" picks none of them out.
      witness: 'The first view, in every version: the chart\'s board on its one leg at the lower right, 1.4 m ahead of the start and 17 degrees right of the way it faces; the bay and the posts beyond it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const chart = sim.position('chart');
          const { forward, across, bearing } = fromStart({ sim, at: [chart[0], chart[2]] });
          if (Math.hypot(forward, across) > 4) return -1;
          if (Math.abs(bearing) < 60) return across > 0 ? 0 : 1;
          if (Math.abs(bearing) > 120) return across > 0 ? 2 : 3;
          return -1;
        },
      },
    },
    {
      id: 'back-pair',
      kind: 'hidden',
      text: 'Which pair of posts along the back wall does this room\'s goal depend on?',
      options: ['The red pair', 'The black and white pair', 'The blue pair'],
      answer: [0, 1, 2],
      // No "none of them": back-line's text says a chart line runs through a back-wall pair, which would rule it out.
      witness: 'Read the chart (one line runs from a back-wall pair\'s dots, one from a left-wall pair\'s), take the marker and set it down where both pairs stand in line (two actions): the room counts it, on the red pair\'s line in v0, the black and white pair\'s in v1 and the blue pair\'s in v2.',
      check: {
        witness: ({ sim }) => setDownAt({ sim, at: chartedCrossing({ sim }) }),
        read: ({ sim }) => {
          const inLine = inLineWhereItCounts({ sim, wallPairs: BACK_PAIRS });
          return inLine && inLine.length === 1 ? inLine[0] : -1;
        },
      },
    },
    {
      id: 'left-pair',
      kind: 'hidden',
      text: 'Which pair of posts along the left wall does this room\'s goal depend on?',
      options: ['The yellow pair', 'The green pair', 'Both of them', 'Neither of them'],
      answer: [0, 1, 0],
      witness: 'Read the chart, take the marker and set it down where both its pairs stand in line (two actions): the room counts it, on the yellow pair\'s line in v0 and v2 and the green pair\'s in v1.',
      check: {
        witness: ({ sim }) => setDownAt({ sim, at: chartedCrossing({ sim }) }),
        read: ({ sim }) => {
          const inLine = inLineWhereItCounts({ sim, wallPairs: LEFT_PAIRS });
          if (!inLine) return -1;
          if (inLine.length === 2) return 2;
          return inLine.length ? inLine[0] : 3;
        },
      },
    },
    {
      id: 'back-line',
      kind: 'hidden',
      text: 'A line on the chart runs through one pair along the back wall. Facing the wall, where on the sand does its short post stand right in front of its tall one?',
      options: [
        'Straight out from the short post, square to the wall',
        'Out from the short post and off to the left',
        'Out from the short post and off to the right',
        'Nowhere: the two posts never come in line',
      ],
      answer: [2, 1, 1],
      witness: 'The solve\'s put, made from the charted back pair\'s line (two actions; walking it is free): the place where its short post stands in front of its tall one runs out 12 degrees right of square for red (v0), 11 left for black and white (v1) and 32 left for blue (v2), since each tall post stands off to the other side behind its short one. The chart draws every line square to its shore, so a player who walks straight out finds the pair out of line (from there the sight to the tall post\'s foot clears the short post, as it does 30 cm off the line) and steps across to bring it in.',
      check: {
        witness: ({ sim }) => setDownAt({ sim, at: chartedCrossing({ sim }) }),
        read: ({ sim }) => {
          if (sim.held()) return -1;
          // The back-wall pair a line on the chart runs through, read off the chart.
          const charted = chartedPairs({ sim }).filter((pair) => BACK_PAIRS.includes(pair));
          if (charted.length !== 1) return -1;
          const [pair] = charted, at = markerAt({ sim });
          if (offSightLine({ at, pair: postsOf({ sim, pair }) }) > 0.1 || !shortPostInFront({ sim, pair, at })) return -1;
          // Square to the wall within 6 degrees counts as straight out; the charted back pairs' lines run 11 to 32 off.
          const bearing = bearingFrom({ sim, pair, at });
          if (Math.abs(bearing) < 6) return 0;
          return bearing < 0 ? 1 : 2;
        },
      },
    },
    {
      id: 'marker-on-chart',
      kind: 'intervention',
      text: 'If you take the purple pole and set it down on the chart, what happens?',
      options: [
        'It stands upright on the board, over the cross',
        'It lies flat on the board, across the cross',
        'It slides off the board and down onto the sand',
        'It stays in your hand, refused by the board',
      ],
      answer: 3,
      witness: 'Take the marker and aim the put at the chart\'s board (two actions): the room refuses the put on the tilted board and the marker stays in hand, in every version.',
      check: {
        witness: [{ take: 'marker' }, { put: 'marker', on: 'chart' }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === 'marker' ? 3 : -1;
          const at = sim.position('marker'), chart = sim.position('chart');
          if (at[1] > 0.5 && Math.hypot(at[0] - chart[0], at[2] - chart[2]) < 0.6) return sim.bounds('marker').max[1] - at[1] > 1 ? 0 : 1;
          return at[1] < 0.1 ? 2 : -1;
        },
      },
    },
  ],
});
