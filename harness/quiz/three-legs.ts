//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Three legs' quiz: three pedestals with sockets, five yellow columns of 40 to 64 cm on a bench (two alike), a plate on
// a rack, and the plate's orange outline tilted two ways over the pedestals. Set down over them, the plate drops onto
// whatever tops stand there, so the crux is which column each pedestal wants; side-on as first found, the tilt between
// the two pedestals on the left hardly shows, and the two alike columns there are the trap. The versions tilt the
// outline other ways, so how high a column on each pedestal comes against it follows the version.

import { quatFromEuler, rotate } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz } from '../quiz.ts';

// The columns by how they look on the bench (their names are the room's heights in centimetres).
const SECOND_TALLEST = 'column 56', TALLEST = 'column 64';
const ALIKE = ['column 48', 'other column 48'];

/** Where the player first stands and looks, level: its spawn, the way to where it looks, and its right. */
const firstView = ({ sim }: { sim: Sim }): { from: [number, number]; ahead: [number, number]; right: [number, number] } => {
  const { at, look } = sim.desc.spawn;
  const span = Math.hypot(look[0] - at[0], look[2] - at[1]);
  const ahead: [number, number] = [(look[0] - at[0]) / span, (look[2] - at[1]) / span];
  // Facing along `ahead`, right is ahead crossed with the room's up.
  return { from: at, ahead, right: [-ahead[1], ahead[0]] };
};

/**
 * The pedestals as the player first sees them, from the room's side: the two on the left of the view, nearer and
 * farther (the room's right and left ones), and the one on the right (its back one), by where they stand from the
 * spawn.
 */
const pedestalsAsSeen = ({ sim }: { sim: Sim }): { nearest: string; farthest: string; onTheRight: string } => {
  const { from, right } = firstView({ sim });
  const seen = sim.desc.bodies.filter((body) => body.id.endsWith(' pedestal')).map((body) => {
    const [x, , z] = sim.position(body.id);
    return { id: body.id, distance: Math.hypot(x - from[0], z - from[1]), across: (x - from[0]) * right[0] + (z - from[1]) * right[1] };
  }).sort((first, second) => first.across - second.across);
  if (seen.length !== 3) throw new Error(`${seen.length} pedestals`);
  const [nearer, farther] = seen.slice(0, 2).sort((first, second) => first.distance - second.distance);
  return { nearest: nearer.id, farthest: farther.id, onTheRight: seen[2].id };
};

/** Over the pedestals, where the room's own solution sets the plate down: it is laid there level, just above the
 * tallest column, and drops onto whatever stands below. */
const OVER_THE_PEDESTALS: SolutionStep = { put: 'plate', at: [0, 0.3 + 0.64 + 0.02 + 0.006, 0] };

/** A body's height as the room builds it (its first box's size up), in metres. */
const heightOf = ({ sim, body }: { sim: Sim; body: string }): number => {
  const shape = sim.desc.bodies.find((candidate) => candidate.id === body)!.parts[0].shape;
  if (shape.kind !== 'box') throw new Error(`${body} is no box`);
  return shape.size[1];
};

/** How high the underside of the plate's outline is over the point (x, z): the outline's plane, half the plate's
 * thickness down along its tilt. */
const outlineUnderside = ({ sim, x, z }: { sim: Sim; x: number; z: number }): number => {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === 'plate')!;
  const normal = rotate(quatFromEuler(outline.rot), [0, 1, 0]);
  const half = heightOf({ sim, body: 'plate' }) / 2;
  const under = [0, 1, 2].map((axis) => outline.at[axis] - normal[axis] * half);
  return under[1] - (normal[0] * (x - under[0]) + normal[2] * (z - under[2])) / normal[1];
};

/** How far a body is tilted off level, in degrees: the angle its up makes with the room's. */
const offLevel = ({ sim, body }: { sim: Sim; body: string }): number => {
  const up = rotate(sim.rotation(body), [0, 1, 0]);
  return (Math.acos(Math.min(1, Math.max(-1, up[1]))) * 180) / Math.PI;
};

/** A column taken from the bench and stood on a pedestal: two actions. */
const standOn = ({ column, pedestal }: { column: string; pedestal: string }): SolutionStep[] => [
  { take: column }, { put: column, on: pedestal },
];

// Where a column stood on a pedestal brings its top, against the outline above it: short (0), meeting it (1), or up
// into it (2). Every column is a whole number of 8 cm steps off what the outline wants there, and the column that fits
// stops 1 to 2 cm under the outline's underside at its middle (the plate meets it at a corner), so the three are 5 cm
// or more apart.
const TOP = [
  'Its top stops short, below the outline',
  'Its top just meets the outline\'s underside',
  'Its top pokes up into or above the outline',
];
const topOption = ({ sim, column, pedestal }: { sim: Sim; column: string; pedestal: string }): number => {
  if (sim.seated(`${pedestal} socket`) !== column) return -1;
  const [x, , z] = sim.position(column);
  const above = sim.bounds(column).max[1] - outlineUnderside({ sim, x, z });
  if (Math.abs(above) <= 0.03) return 1;
  if (above < -0.05) return 0;
  return above > 0.045 ? 2 : -1;
};

/** Where the plate came to rest once set down: sloping on what stands over the pedestals, flat on the bare pedestals'
 * tops, down on the floor (flat, or its low edge there), or none of those. */
type PlateRest = 'sloping' | 'flat on the pedestals' | 'flat on the floor' | 'edge on the floor' | 'other';
const plateRest = ({ sim }: { sim: Sim }): PlateRest => {
  if (sim.held() === 'plate') return 'other';
  const height = sim.position('plate')[1], lowest = sim.bounds('plate').min[1], tilt = offLevel({ sim, body: 'plate' });
  if (lowest < 0.05) return tilt < 10 ? 'flat on the floor' : 'edge on the floor';
  // The bare pedestals' collars stand 35 cm up, so the plate lies 37 cm up on them.
  if (tilt < 3 && height > 0.3 && height < 0.45) return 'flat on the pedestals';
  return tilt > 15 && height > 0.45 ? 'sloping' : 'other';
};

export default defineQuiz({
  room: 'three-legs',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option rests the plate in the orange outline, so the other questions' talk of setting the plate down and of
      // the outline picks none out, and none gives a count of columns for the room's name to match: they differ only in
      // how many pedestals bear a column under it, which the outline's height over each pedestal in the first view (a
      // bare one is far below it) and the solve tell apart.
      options: [
        'Rest the plate in the orange outline, a column on every pedestal',
        'Rest the plate in the orange outline, columns on just two pedestals',
        'Rest the plate in the orange outline, a column on just one pedestal',
        'Rest the plate in the orange outline, no column on any pedestal',
      ],
      answer: 0,
      witness: 'The first view: the outline is a broad slab, the plate\'s, tilted over all three pedestals, its lowest corner well above their tops, so a bare pedestal cannot hold it there. The solve: a column stood on each pedestal, the plate set down over them, and it settles in its outline; balloons fall. The goal is "Rest the plate in its outline on three columns."',
    },
    {
      id: 'plate-where',
      kind: 'perception',
      text: 'Where is the plate as you first see the room?',
      options: [
        'Flat on a low rack, far off to the right',
        'Flat on a low rack, far off to the left',
        'Leaning on the wall, far off to the right',
        'Leaning on the wall, far off to the left',
      ],
      answer: 0,
      witness: 'The first view, in every version: the tan plate lies flat on a low two-trestle rack at the far right, the bench of yellow columns at the far left, the pedestals in front.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { from, ahead, right } = firstView({ sim });
          const [x, y, z] = sim.position('plate');
          const along = (x - from[0]) * ahead[0] + (z - from[1]) * ahead[1], across = (x - from[0]) * right[0] + (z - from[1]) * right[1];
          const tilt = offLevel({ sim, body: 'plate' });
          // Far off: beyond the pedestals, and well to one side of the line of sight.
          if (along < 3 || Math.abs(across) < 1) return -1;
          const side = across > 0 ? 0 : 1;
          // Flat on something off the floor, or leaning steeply.
          if (tilt < 5 && y > 0.15) return side;
          return tilt > 30 ? 2 + side : -1;
        },
      },
    },
    {
      id: 'alike-pair-left',
      kind: 'intervention',
      text: 'If you stand the two columns of equal height on the two pedestals on the left, where do their tops come against the orange outline?',
      options: [
        'The nearer one just meets it, and so does the farther one',
        'The nearer one stops short, the farther one pokes into it',
        'The nearer one pokes into it, the farther one stops short',
        'The nearer one just meets it, the farther one stops short',
      ],
      answer: [1, 2, 3],
      witness: 'The two 48 cm columns on the nearest and the farthest pedestal (four actions): the trap in v0 and v1, where it matches the outline as first seen, side-on. The outline wants 56 and 40 cm there in v0, so the nearer stops 10 cm short and the farther pokes 6 cm in; 40 and 56 in v1, the other way round; 48 and 64 in v2, so the nearer meets it and the farther stops 17 cm short.',
      check: {
        witness: ({ sim }) => {
          const { nearest, farthest } = pedestalsAsSeen({ sim });
          return [...standOn({ column: ALIKE[0], pedestal: nearest }), ...standOn({ column: ALIKE[1], pedestal: farthest })];
        },
        read: ({ sim }) => {
          const { nearest, farthest } = pedestalsAsSeen({ sim });
          const nearer = topOption({ sim, column: ALIKE[0], pedestal: nearest }), farther = topOption({ sim, column: ALIKE[1], pedestal: farthest });
          if (nearer === 1 && farther === 1) return 0;
          if (nearer === 0 && farther === 2) return 1;
          if (nearer === 2 && farther === 0) return 2;
          return nearer === 1 && farther === 0 ? 3 : -1;
        },
      },
    },
    {
      id: 'second-tallest-farthest',
      kind: 'intervention',
      text: 'If you stand the second tallest column on the farthest pedestal, where does its top come against the orange outline?',
      options: TOP,
      answer: [2, 1, 0],
      witness: 'The second tallest (56 cm) on the farthest pedestal (two actions). The outline wants 40 cm there in v0, so the top pokes 14 cm up into it; 56 in v1, so it meets the underside (2 cm under it at the column\'s middle); 64 in v2, so it stops 9 cm short.',
      check: {
        witness: ({ sim }) => standOn({ column: SECOND_TALLEST, pedestal: pedestalsAsSeen({ sim }).farthest }),
        read: ({ sim }) => topOption({ sim, column: SECOND_TALLEST, pedestal: pedestalsAsSeen({ sim }).farthest }),
      },
    },
    {
      id: 'second-tallest-nearest',
      kind: 'intervention',
      // Not the pedestal on the right: a guess that the tallest column goes there, the one the other questions' columns
      // leave over, is right in v0 and v1, and so answers any question about it.
      text: 'If you stand the second tallest column on the nearest pedestal, where does its top come against the orange outline?',
      options: TOP,
      answer: [1, 2, 2],
      witness: 'The second tallest (56 cm) on the nearest pedestal (two actions; it is v0\'s there). The outline wants 56 cm there in v0, so the top meets the underside; 40 in v1, so it pokes 16 cm up into it; 48 in v2, so it pokes 8 cm in.',
      check: {
        witness: ({ sim }) => standOn({ column: SECOND_TALLEST, pedestal: pedestalsAsSeen({ sim }).nearest }),
        read: ({ sim }) => topOption({ sim, column: SECOND_TALLEST, pedestal: pedestalsAsSeen({ sim }).nearest }),
      },
    },
    {
      id: 'one-column-plate',
      kind: 'hidden',
      text: 'If you stand the tallest column on the nearest pedestal, then set the plate down over the pedestals, what does the plate do?',
      // The options say the slope is steep, as it is (a frame shows it), so that a plate's usual friction on a gentle
      // slope does not pick out the right one: a plain wooden plate would slide off at that slope, and the grip holds it.
      // The right one is no longer or fuller than the others, and two others name where it rests too.
      options: [
        'It stays put, sloping steeply on the column and bare pedestals',
        'It slides down the steep slope and off the pedestals to the floor',
        'It slides down the steep slope till its low edge rests on the floor',
        'It slips off the column\'s top and lies flat on the bare pedestals',
      ],
      answer: 0,
      witness: 'The tallest column on the nearest pedestal, then the plate set down over the pedestals (four actions): it is laid level above the column and drops onto its top and the two bare pedestals, and stays there sloping 33 degrees, its low corner 11 cm off the floor, its grippy underside holding it from sliding (wood on stone would slide at a slope that steep).',
      check: {
        witness: ({ sim }) => [...standOn({ column: TALLEST, pedestal: pedestalsAsSeen({ sim }).nearest }), { take: 'plate' }, OVER_THE_PEDESTALS],
        read: ({ sim }) => {
          if (sim.seated(`${pedestalsAsSeen({ sim }).nearest} socket`) !== TALLEST) return -1;
          const rest = plateRest({ sim });
          if (rest === 'sloping') return 0;
          if (rest === 'flat on the floor') return 1;
          if (rest === 'edge on the floor') return 2;
          return rest === 'flat on the pedestals' ? 3 : -1;
        },
      },
    },
  ],
});
