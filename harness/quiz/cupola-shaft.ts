//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cupola shaft's quiz: on a boarded panel a crank turns a sloping iron shaft that stops short of a corner, where an
// upright shaft rises to a drum winding a lantern's cord; six brass bevel gears, two small and pointed, two medium and
// two large and flat, stand on a bench, to go onto the shafts' square ends. The crux is that a pair meshes only when its
// two cones fill the corner, so the medium pair, the gears everyone pictures for a corner, never does. The versions
// change the corner (60, 105 or 120 degrees, the sloping shaft rising or falling to its crank), so which way the shaft
// the crank turns runs, which pair will not go on, which stands apart and which meets tooth to tooth follow the version.

import { add, dot, length, normalize, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, tryPlay, visiblyMoved } from '../quiz.ts';

/** A gear's toothed cone, as the room gives it: the radius of its teeth's back and its cone angle (degrees). */
function bevelOf({ desc, gear }: { desc: RoomDesc; gear: string }): { radius: number; cone: number } | null {
  const body = desc.bodies.find((candidate) => candidate.id === gear);
  const part = body?.parts.find((candidate) => candidate.shape.kind === 'bevel');
  return part ? (part.shape as unknown as { radius: number; cone: number }) : null;
}

/** The six gears by how they look, two of each size, by the radius of their teeth: small, medium, large. */
function gearsBySize({ desc }: { desc: RoomDesc }): { small: string[]; medium: string[]; large: string[] } {
  const gears = desc.bodies.map((body) => body.id).filter((gear) => bevelOf({ desc, gear }))
    .sort((first, second) => bevelOf({ desc, gear: first })!.radius - bevelOf({ desc, gear: second })!.radius);
  if (gears.length !== 6) throw new Error(`${gears.length} gears, not six`);
  return { small: gears.slice(0, 2), medium: gears.slice(2, 4), large: gears.slice(4, 6) };
}

type End = 'sloping' | 'upright';

/** A gear put on a shaft's square end, turned point first at the corner, as the end takes it. */
function putOn({ desc, gear, end }: { desc: RoomDesc; gear: string; end: End }): SolutionStep {
  const seat = desc.seats.find((candidate) => candidate.id === `${end} seat`);
  if (!seat) throw new Error(`no ${end} seat`);
  return { put: gear, at: seat.at, rot: seat.rot };
}

/** One gear taken from the bench and put on the sloping shaft's square end, then the other on the upright's: four
 * actions, as the room's solution puts its pair on. */
const pairOn = ({ desc, first, second }: { desc: RoomDesc; first: string; second: string }): SolutionStep[] => [
  { take: first }, putOn({ desc, gear: first, end: 'sloping' }),
  { take: second }, putOn({ desc, gear: second, end: 'upright' }),
];

/**
 * How far apart the toothed cones of the gears on the two square ends stand, in degrees: the angle between their axes
 * (each pointing from the gear's back to its point, at the corner) less their two cone angles. About 0 where they roll
 * on each other along a line, tooth to tooth; the wedge between them where they stand apart. NaN unless both ends hold
 * a gear.
 */
function coneGap({ sim }: { sim: Sim }): number {
  const onSloping = sim.seated('sloping seat'), onUpright = sim.seated('upright seat');
  if (!onSloping || !onUpright) return NaN;
  const pointing = (gear: string) => rotate(sim.rotation(gear), [0, 1, 0]);
  const between = (Math.acos(Math.min(1, Math.max(-1, dot(pointing(onSloping), pointing(onUpright))))) * 180) / Math.PI;
  return between - bevelOf({ desc: sim.desc, gear: onSloping })!.cone - bevelOf({ desc: sim.desc, gear: onUpright })!.cone;
}

// What putting a pair on the two square ends does, asked of the small, the medium and the large pair in the same words,
// so that no question marks one pair as the answer or the decoy.
const PAIR = [
  'Neither will go on',
  'One goes on, but the other will not',
  'Both go on, with a gap between their teeth',
  'Both go on, their teeth meeting',
];
/**
 * Which of PAIR's options a pair put on by pairOn, played tolerantly, gave. Where the sloping shaft's end refused the
 * first gear, it is tried on the upright's too (a third action): refused there as well, neither goes on. Both on, their
 * cones within 4 degrees of each other meet tooth to tooth (the room meshes them within 3), and 8 or more apart stand
 * apart with a wedge between them (the nearest wrong pair stands 15 apart).
 */
function pairOption({ sim, refused, first }: { sim: Sim; refused: number[]; first: string }): number {
  if (refused.includes(1)) {
    if (sim.held() !== first) return -1;
    const again = tryPlay({ sim, steps: [putOn({ desc: sim.desc, gear: first, end: 'upright' })] });
    return again.refused.length ? 0 : -1;
  }
  if (refused.length === 1 && refused[0] === 3) return 1;
  if (refused.length) return -1;
  const gap = coneGap({ sim });
  if (Math.abs(gap) <= 4) return 3;
  return gap >= 8 ? 2 : -1;
}

/** The check of putting one of a size on each square end: the first of the two on the sloping shaft's, the second on
 * the upright's. */
const pairCheck = ({ size }: { size: 'small' | 'medium' | 'large' }) => ({
  tolerant: true,
  witness: ({ sim }: { sim: Sim }) => {
    const [first, second] = gearsBySize({ desc: sim.desc })[size];
    return pairOn({ desc: sim.desc, first, second });
  },
  read: ({ sim, refused }: { sim: Sim; refused: number[] }) => pairOption({ sim, refused, first: gearsBySize({ desc: sim.desc })[size][0] }),
});

// Which two gears meet tooth to tooth on the square ends: the three pairs of one size, and two of the three mixed pairs
// (the small with the large, a right angle's pair, which no version has, is left out to keep to five options).
const WHICH = [
  'Both of the small gears',
  'Both of the medium gears',
  'Both of the large gears',
  'A medium gear and a large one',
  'A small gear and a medium one',
];
const whichPairs = ({ desc }: { desc: RoomDesc }): [string, string][] => {
  const { small, medium, large } = gearsBySize({ desc });
  return [[small[0], small[1]], [medium[0], medium[1]], [large[0], large[1]], [medium[0], large[0]], [small[0], medium[0]]];
};
/** What a pair does put on the square ends of a fresh room as first found, as PAIR's option; worked out once a room. */
const outcomes = new WeakMap<RoomDesc, number[]>();
function pairOutcomes({ desc }: { desc: RoomDesc }): number[] {
  let found = outcomes.get(desc);
  if (!found) {
    found = whichPairs({ desc }).map(([first, second]) => {
      const sim = atStart({ sim: new Sim(desc) });
      const { refused } = tryPlay({ sim, steps: pairOn({ desc, first, second }) });
      return pairOption({ sim, refused, first });
    });
    outcomes.set(desc, found);
  }
  return found;
}
/** The player's right as it first stands, at the spawn facing its look: the facing turned a quarter turn clockwise
 * from above. */
function rightOfView({ sim }: { sim: Sim }): Vec3 {
  const { at, look } = sim.desc.spawn;
  const facing = sub(look, [at[0], look[1], at[1]]);
  return normalize([-facing[2], 0, facing[0]]);
}

// Which way a shaft runs from the shafts' corner, up or down, to the left or the right as the first view shows it.
const RUNS = [
  'The one running up and left from the shafts\' corner',
  'The one running down and left from the shafts\' corner',
  'The one running up and right from the shafts\' corner',
  'The one running down and right from the shafts\' corner',
];
/**
 * Which of RUNS a shaft is: the way from its origin, its square end by the corner, to the middle of its solid parts.
 * The sloping shaft rises at a slope of 0.53 in v0 and falls at 0.30 and 0.53 in v1 and v2 (15 and 30 degrees), and
 * runs 0.85 to 0.97 of its length to the left; under 0.1 either way, or a third sideways, is none of them (the upright
 * shaft, straight up, is none).
 */
function runOption({ sim, shaft }: { sim: Sim; shaft: string }): number {
  const { min, max } = sim.bounds(shaft);
  const along = sub(scale(add(min, max), 0.5), sim.position(shaft));
  const rise = along[1] / length(along), side = dot(along, rightOfView({ sim })) / length(along);
  if (Math.abs(rise) < 0.1 || Math.abs(side) < 0.3) return -1;
  return (rise > 0 ? 0 : 1) + (side > 0 ? 2 : 0);
}

/** The size of each gear, by gearsBySize. */
const sizeOf = ({ desc, gear }: { desc: RoomDesc; gear: string }): string => {
  const sizes = gearsBySize({ desc });
  return (['small', 'medium', 'large'] as const).find((size) => sizes[size].includes(gear)) ?? 'none';
};

export default defineQuiz({
  room: 'cupola-shaft',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Hoist the lantern up to the top of its mast',
        'Hoist the lantern up through the hatch in the ceiling',
        'Hoist the lantern up level with the shafts\' corner',
        'Hoist the lantern just clear of its bracket',
      ],
      answer: 0,
      witness: 'The solve: the pair that fills the corner on the two square ends and the crank wound, until the lantern stands in its outline at the top of the mast. The goal is "Hoist the lantern to the top of its mast."',
    },
    {
      id: 'gears-where',
      kind: 'perception',
      text: 'Where do the brass gears stand, as you first see the room?',
      options: ['On a bench to your left', 'On a bench to your right', 'On pegs along the boarded panel', 'In a row on the floor'],
      answer: 0,
      witness: 'The first view, in every version: six brass gears on pegs on a timber bench at the left, the boarded panel with the shafts ahead and the lantern\'s mast at its right.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { small, medium, large } = gearsBySize({ desc: sim.desc });
          const gears = [...small, ...medium, ...large].map((gear) => sim.position(gear));
          const { at } = sim.desc.spawn;
          const right = rightOfView({ sim });
          const backWall = -sim.desc.size[2] / 2;
          if (gears.every((gear) => gear[1] < 0.3)) return 3;
          if (gears.every((gear) => gear[2] < backWall + 0.3)) return 2;
          if (!gears.every((gear) => gear[1] > 0.6 && gear[1] < 1.6)) return -1;
          const side = gears.map((gear) => dot(sub(gear, [at[0], gear[1], at[1]]), right));
          if (side.every((offset) => offset < -0.5)) return 0;
          return side.every((offset) => offset > 0.5) ? 1 : -1;
        },
      },
    },
    {
      id: 'crank-turns',
      kind: 'wiring',
      text: 'Which shaft does one click of the red crank turn?',
      // Named by the way each runs from the corner, not as sloping or upright: so named, the sloping shaft alone would
      // be picked, by reasoning that the shafts are not yet joined and that the upright one, to the cupola, hoists.
      // Every option here is a shaft on its own and none is the upright one, so only the view or the click tells which.
      options: RUNS,
      answer: [0, 1, 1],
      witness: 'Click the crank once as first found (one action): the shaft it stands on turns an eighth of a turn, its red handle swinging round, and the upright shaft stays still. That shaft runs up and to the left from the corner in v0 (rising 30 degrees to the crank), down and to the left in v1 and v2 (falling 15 and 30 degrees).',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim, motion }) => {
          const turning = ['sloping shaft', 'upright shaft'].filter((shaft) => visiblyMoved({ motion, body: shaft }));
          return turning.length === 1 ? runOption({ sim, shaft: turning[0] }) : -1;
        },
      },
    },
    {
      id: 'small-pair',
      kind: 'intervention',
      text: 'If you put one of the two small gears on each shaft\'s square end, what happens?',
      options: PAIR,
      answer: [3, 2, 2],
      witness: 'Take a small gear, put it on the sloping shaft\'s square end, then the other on the upright\'s (four actions, each turned point first at the corner). Their cones of 30 degrees fill the 60 degree corner of v0 and meet tooth to tooth; in v1 and v2 they stand 45 and 60 degrees apart, a wide wedge between them.',
      check: pairCheck({ size: 'small' }),
    },
    {
      id: 'medium-pair',
      kind: 'intervention',
      text: 'If you put one of the two medium gears on each shaft\'s square end, what happens?',
      options: PAIR,
      answer: [1, 2, 2],
      witness: 'Take a medium gear, put it on the sloping shaft\'s square end, then the other on the upright\'s (four actions), the trap. In v0 the second will not go on, its cone running 30 degrees into the first\'s (its copy shows red); in v1 and v2 both go on and stand 15 and 30 degrees apart, a wedge between their teeth.',
      check: pairCheck({ size: 'medium' }),
    },
    {
      id: 'large-pair',
      kind: 'intervention',
      text: 'If you put one of the two large gears on each shaft\'s square end, what happens?',
      options: PAIR,
      answer: [0, 1, 3],
      witness: 'Take a large gear and put it on the sloping shaft\'s square end, then the other on the upright\'s (four actions). In v0 the first goes on neither end (tried on the sloping one and then the upright, three actions), its cone alone filling the corner up to the other shaft\'s end; in v1 the second will not go on; in v2 their cones of 60 degrees fill the 120 degree corner and meet tooth to tooth.',
      check: pairCheck({ size: 'large' }),
    },
    {
      id: 'which-pair-meets',
      kind: 'hidden',
      text: 'Which two gears, one on each shaft\'s square end, meet tooth to tooth?',
      options: WHICH,
      answer: [0, 3, 2],
      witness: 'The solve\'s first four moves, a gear on each square end: the two small ones in v0 (60 degrees), a medium one and a large one, either on either shaft, in v1 (105), the two large ones in v2 (120), their two cones adding up to the corner. Every other pair of the options either will not go on or stands apart, as the pairs of one size show.',
      check: {
        // The pair of the options that meets, found by putting each on a fresh room: the pair the solution puts on, and
        // the player's four actions; the other pairs' outcomes only hold the question to one right answer.
        witness: ({ sim }) => {
          const pairs = whichPairs({ desc: sim.desc }), found = pairOutcomes({ desc: sim.desc });
          const [first, second] = pairs[Math.max(0, found.indexOf(3))];
          return pairOn({ desc: sim.desc, first, second });
        },
        read: ({ sim, refused }) => {
          const onSloping = sim.seated('sloping seat'), onUpright = sim.seated('upright seat');
          if (!onSloping || !onUpright || pairOption({ sim, refused, first: onSloping }) !== 3) return -1;
          const seen = [sizeOf({ desc: sim.desc, gear: onSloping }), sizeOf({ desc: sim.desc, gear: onUpright })].sort().join('+');
          const index = whichPairs({ desc: sim.desc })
            .findIndex((pair) => pair.map((gear) => sizeOf({ desc: sim.desc, gear })).sort().join('+') === seen);
          // One right answer: no other option's pair meets.
          const meeting = pairOutcomes({ desc: sim.desc }).flatMap((outcome, option) => (outcome === 3 ? [option] : []));
          return meeting.length === 1 && meeting[0] === index ? index : -1;
        },
      },
    },
  ],
});
