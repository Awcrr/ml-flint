//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Corner drive's quiz: a crank on a well's front post turns a level shaft back to a brass bevel gear over the well,
// where the drum's shaft meets it square in a bare stub, its own gear lying teeth up on a bench. The crux is that a
// bevel gear meshes only with its axis along its shaft and its teeth toward its mate: back first it sits on the stub and
// turns nothing. The versions change which way the drum's shaft runs from the corner (left, right, or up to a capstan),
// so which way the cord's drum lies, which way the gear's teeth face to mesh, and whether it goes on as it lies follow
// them. Every option list that names a way names all four (left, right, up, down), so the words favour none.

import { dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz, type Motion } from '../quiz.ts';

/** The ways the gear's teeth can face, as the player sees them (the room's +x is the player's right, its +y up), and
 * the turn of the gear, as a body's rot, that faces them so (built teeth up its local y, as it lies on the bench). */
const FACINGS: { teeth: Vec3; rot: Vec3 }[] = [
  { teeth: [-1, 0, 0], rot: [0, 0, 90] }, // to the left
  { teeth: [1, 0, 0], rot: [0, 0, -90] }, // to the right
  { teeth: [0, -1, 0], rot: [180, 0, 0] }, // down
  { teeth: [0, 1, 0], rot: [0, 0, 0] }, // up, as it lies
];
const TEETH_WAYS = ['To the left', 'To the right', 'Downward', 'Upward'];

/** Which way the loose gear's teeth face now, by its index in FACINGS, or -1 for none of them within 25 degrees. */
const teethFacing = ({ sim }: { sim: Sim }): number => {
  const teeth = rotate(sim.rotation('loose gear'), [0, 1, 0]);
  return FACINGS.findIndex((facing) => dot(facing.teeth, teeth) > 0.9);
};

/** The stub's seat, where the gear goes on the drum's shaft. */
const stubSeat = ({ sim }: { sim: Sim }) => sim.desc.seats.find((seat) => seat.name === 'stub')!;

/**
 * The corner, where the two shafts meet: on the crank's shaft, which runs level from the front post back over the well,
 * level with the stub front to back; and which way the drum's shaft runs from it, to the stub.
 */
function corner({ sim }: { sim: Sim }): { at: Vec3; drumWay: Vec3 } {
  const crank = sim.position('crank shaft'), stub = stubSeat({ sim }).at;
  const at: Vec3 = [crank[0], crank[1], stub[2]];
  const out = sub(stub, at);
  const run = length(out);
  return { at, drumWay: [out[0] / run, out[1] / run, out[2] / run] };
}

/** The gear taken from the bench and set on the stub with its teeth toward the crank's gear (face first) or away from it
 * (back first), as the room lays the drum's shaft. */
const gearOnStub = ({ sim, teeth }: { sim: Sim; teeth: 'toward' | 'away' }): SolutionStep[] => {
  const { drumWay } = corner({ sim });
  const facing = FACINGS.find((candidate) => dot(candidate.teeth, drumWay) * (teeth === 'away' ? 1 : -1) > 0.9)!;
  return [{ take: 'loose gear' }, { put: 'loose gear', at: stubSeat({ sim }).at, rot: facing.rot }];
};

/** The room's own first moves, the gear face first on the stub, then a Shift-click of the crank (five stops, a click as
 * the room counts it): the drum winds the bucket up some 19 cm. Three actions. */
const faceFirstAndWind = ({ sim }: { sim: Sim }): SolutionStep[] => [...gearOnStub({ sim, teeth: 'toward' }), { click: 'crank', times: 5 }];

/** Whether the bucket came up plainly over a witness: 10 cm or more (five clicks wind 19 cm, a centimetre of it slack). */
const bucketRose = ({ motion }: { motion: Motion }): boolean => motion.get('bucket')!.metres >= 0.1;

export default defineQuiz({
  room: 'corner-drive',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four stopping points, each one a place a hauled bucket is wanted and each the bucket's part against a thing of the
      // room: all of it out over the rim, its mouth up at the rim to reach in, up past the bench to swing onto it, wound
      // right up. So "just clear of the rim, to reach it" picks out no one of them, and none is a bare "as high as it
      // goes". None says where the drum lies, which would tell another question.
      options: [
        'Wind the bucket up until its bottom just clears the well\'s rim',
        'Wind the bucket up until its top just clears the well\'s rim',
        'Wind the bucket up until its bottom just clears the bench top',
        'Wind the bucket up until its handle is just under the drum',
      ],
      answer: 0,
      witness: 'The solve: the gear on the stub teeth toward the crank\'s gear, and twelve clicks of the crank wind the bucket into its pale green outline, its foot a centimetre or two over the stone rim, and balloons fall. The goal is "Wind the bucket up out of the well into its outline."',
    },
    {
      id: 'bench-where',
      kind: 'perception',
      text: 'Where does the bench stand, as you first face the well?',
      options: ['To the right of the well', 'To the left of the well', 'Beyond the well, by the far wall', 'Behind you, by the near wall'],
      answer: 0,
      witness: 'The first view, in every version: the bench, the brass gear lying on it, at the right of the frame, right of the well and nearer.',
      check: {
        witness: [],
        // Bearings from where the player stands, about the way it first looks, positive to its right.
        read: ({ sim }) => {
          const { at, look } = sim.desc.spawn;
          const ahead = [look[0] - at[0], look[2] - at[1]];
          const bearing = (point: Vec3) => {
            const across = [point[0] - at[0], point[2] - at[1]];
            return (Math.atan2(across[0] * -ahead[1] + across[1] * ahead[0], across[0] * ahead[0] + across[1] * ahead[1]) * 180) / Math.PI;
          };
          const reach = (point: Vec3) => Math.hypot(point[0] - at[0], point[2] - at[1]);
          const bench = sim.position('bench'), frame = sim.bounds('frame');
          const well: Vec3 = [(frame.min[0] + frame.max[0]) / 2, 0, (frame.min[2] + frame.max[2]) / 2];
          const off = bearing(bench) - bearing(well);
          if (Math.abs(bearing(bench)) > 100) return 3;
          if (off > 15) return 0;
          if (off < -15) return 1;
          return reach(bench) > reach(well) ? 2 : -1;
        },
      },
    },
    {
      id: 'as-it-lies',
      kind: 'intervention',
      text: 'If you take the gear from the bench and set it on the bare stub as it lay, what happens?',
      // No "just as it lay" or "without turning it", which lean to a misfit, and no gear that turns itself to fit, which
      // a puzzle's habits rule out. A misfit has three ways to go (refused, jammed part way, dropped into the well, as a
      // gear let go against a shaft square to its hole would), so a level stub picks out no one of them.
      options: [
        'The stub will not take it, and it stays in your hand',
        'The stub takes it, and it sits there lying as before',
        'The stub takes it part way, and it sticks there',
        'The stub will not hold it, and it drops into the well',
      ],
      answer: [0, 0, 1],
      witness: 'Take the gear and set it at the stub as it lay, teeth up (two actions, the obvious first try). In v0 and v1 the stub runs level, square to the gear\'s axis, and the put is refused ("It does not fit there"), the gear still in hand; in v2 the stub stands upright and the gear slides down onto it as it lay, teeth up, away from the crank\'s gear: back first.',
      check: {
        witness: ({ sim }) => [{ take: 'loose gear' }, { put: 'loose gear', at: stubSeat({ sim }).at }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(1)) return sim.held() === 'loose gear' ? 0 : -1;
          if (sim.seated('stub') === 'loose gear') return teethFacing({ sim }) === 3 ? 1 : -1;
          return sim.position('loose gear')[1] < stubSeat({ sim }).at[1] - 0.3 ? 3 : -1;
        },
      },
    },
    {
      id: 'back-first',
      kind: 'hidden',
      text: 'Will the bare stub take the gear from the bench with its teeth facing away from the crank\'s gear?',
      // One way it goes on and two it could not, each said on the screen: the stub not taking it so ("It does not fit
      // there"), or the crank's gear, at the corner where the gear's back comes back first, standing in the room it
      // would fill ("Something is in its way there"). So a round stub that takes a gear either way round still leaves a
      // "No"; none is a gear that turns itself or slips off.
      options: [
        'Yes, and it stays on that way round',
        'No, the crank\'s gear is in its way that way round',
        'No, it goes on only teeth toward that gear',
      ],
      answer: 0,
      witness: 'Take the gear and set it on the stub back first, its teeth away from the corner (two actions; in v2 that is the gear as it lies, in v0 and v1 rolled a quarter turn the wrong way): the stub takes it either face first, and it sits there plainly, its teeth facing down the stub, 2 cm clear of the crank\'s gear.',
      check: {
        witness: ({ sim }) => gearOnStub({ sim, teeth: 'away' }),
        tolerant: true,
        read: ({ sim, refused }) => {
          // Refused, the gear still in hand: whether the stub would take it but for something in its room.
          if (refused.includes(1)) {
            const stubId = stubSeat({ sim }).id;
            const blocked = sim.refusingSeats().some((seat) => seat.id === stubId && seat.reason === 'in the way');
            return blocked ? 1 : 2;
          }
          if (sim.seated('stub') !== 'loose gear') return -1;
          const teeth = rotate(sim.rotation('loose gear'), [0, 1, 0]), out = corner({ sim }).drumWay;
          return dot(teeth, out) > 0.9 ? 0 : -1;
        },
      },
    },
    {
      id: 'teeth-way',
      kind: 'hidden',
      text: 'Which way do the teeth of the gear from the bench face once it is on the stub and the crank turns the drum?',
      options: TEETH_WAYS,
      answer: [1, 0, 2],
      witness: 'Take the gear, set it on the stub with its teeth toward the crank\'s gear, and Shift-click the crank (three actions, the room\'s own first moves): the gears mesh, the drum turns and the bucket comes up. The teeth face right in v0 (the drum\'s shaft runs left from the corner), left in v1 (it runs right), down in v2 (it rises to the capstan). Back first the stub takes it too, and nothing turns but the crank\'s own gear.',
      check: {
        witness: faceFirstAndWind,
        read: ({ sim, motion }) => (bucketRose({ motion }) ? teethFacing({ sim }) : -1),
      },
    },
    {
      id: 'cord-winds-on',
      kind: 'wiring',
      text: 'When the crank winds the bucket up, what does the bucket\'s cord wind onto?',
      // All four ways a shaft can leave the corner square to the crank's, alike, so that no landmark or "level" picks
      // one out, nor tells the stub's way to the questions that turn on it.
      options: [
        'A drum on a shaft running left from the crank\'s gear',
        'A drum on a shaft running right from the crank\'s gear',
        'A drum on a shaft running up from the crank\'s gear',
        'A drum on a shaft running down from the crank\'s gear',
      ],
      answer: [0, 1, 2],
      witness: 'The gear face first on the stub and a Shift-click of the crank (three actions, the room\'s own first moves): the crank turns the drum\'s shaft through the two gears, and the cord winds onto its drum, 36 cm left of the corner in v0, 36 cm right in v1, and in v2 on the capstan up over the rail, the cord led back over a pulley. The drum and its cord show in the first view too.',
      check: {
        witness: faceFirstAndWind,
        // Where the cord leaves its drum, against the corner where the shafts meet.
        read: ({ sim, motion }) => {
          if (!bucketRose({ motion })) return -1;
          const top = sim.cablePath('cord')[0], from = corner({ sim }).at;
          const across = top[0] - from[0], up = top[1] - from[1];
          if (up > 0.3) return 2;
          if (up < -0.3) return 3;
          if (Math.abs(up) > 0.1) return -1;
          if (across < -0.15) return 0;
          return across > 0.15 ? 1 : -1;
        },
      },
    },
  ],
});
