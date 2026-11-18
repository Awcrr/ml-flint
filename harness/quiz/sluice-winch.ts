//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sluice winch's quiz: a planked gate hung from a shaft over a culvert, lifted by a crank through a pair of gears, an idler
// on a stud above them, a pawl on the gate's shaft, spare gears on a pegboard and a gauge. The crux is gear reduction: the
// crank pulls only so hard, so its big wheel on the gate's pinion stalls the gate low, the pawl holding it, and only a
// small pinion on the crank driving a big wheel on the gate lifts it. The versions change the shafts' spacing (54, 64 or
// 44 teeth), so whether the idler's gear fits on either shaft beside the other's gear follows the version.

import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, play, turned } from '../quiz.ts';

/** The gate swings up to the right as its shaft turns anticlockwise from the front: a positive turn about +z, from
 * hanging as built. */
const gateAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'sluice gate', axis: [0, 0, 1] });

/** The places a gear goes, by the start of their seats' names: each shaft, the stud and the gauge's arbor have a seat
 * for every gear at each of several turns, all at one point; a peg has one. */
type Place = 'crank shaft' | 'gate shaft' | 'stud' | 'peg 5';

/** Where a place takes a gear, as the room lays it. */
function placeAt({ sim, place }: { sim: Sim; place: Place }): Vec3 {
  const seat = sim.desc.seats.find((candidate) => candidate.name.startsWith(`${place} `) || candidate.name === place);
  if (!seat) throw new Error(`no seat at ${place}`);
  return seat.at;
}

/** The gear seated at a place now, or null. */
function gearAt({ sim, place }: { sim: Sim; place: Place }): string | null {
  for (const seat of sim.desc.seats.filter((candidate) => candidate.name.startsWith(`${place} `) || candidate.name === place)) {
    const holder = sim.seated(seat.id);
    if (holder) return holder;
  }
  return null;
}

/** How far a gear's teeth reach from its axle (metres): the furthest corner of its tooth hulls. */
function tipRadius({ sim, gear }: { sim: Sim; gear: string }): number {
  const body = sim.desc.bodies.find((candidate) => candidate.id === gear);
  if (!body) throw new Error(`no body ${gear}`);
  return Math.max(...body.parts.flatMap((part) => (part.shape.kind === 'hull'
    ? part.shape.points.map((point) => Math.hypot(point[0] + part.at[0], point[1] + part.at[1]))
    : [])));
}

/** The peg in the middle of the pegboard's bottom row, empty in every version: where a gear taken off goes. */
const SPARE_PEG: Place = 'peg 5';

/**
 * The stud's gear, the top one of the three, moved onto a shaft in place of that shaft's own gear: the shaft's gear
 * taken off and hung on the empty peg, then the stud's taken and set on the shaft (four actions). Worked out from the
 * room as first found, whose gears differ by version.
 */
function studGearOnto({ sim, shaft }: { sim: Sim; shaft: 'crank shaft' | 'gate shaft' }): SolutionStep[] {
  const shaftGear = gearAt({ sim, place: shaft }), studGear = gearAt({ sim, place: 'stud' });
  if (!shaftGear || !studGear) throw new Error('a gear missing from the winch as first found');
  return [
    { take: shaftGear }, { put: shaftGear, at: placeAt({ sim, place: SPARE_PEG }) },
    { take: studGear }, { put: studGear, at: placeAt({ sim, place: shaft }) },
  ];
}

/** The fit questions' options, in the same order for both shafts but for the gear named. */
const fitOptions = ({ gear }: { gear: string }): string[] => [
  `Yes: it goes on in place of the ${gear}`,
  'No: it is too big to fit in there',
  'No: it is too small to mesh with anything',
];

/**
 * Which of the fit questions' options the stud's gear, tried on a shaft by studGearOnto, came to: on it (0), or refused
 * with its teeth reaching into the other shaft's gear (1), too big for the spacing beside it, the pale copy red where
 * they meet. Never 2: a gear too small to mesh goes on all the same. -1 for anything else (the first three moves
 * refused, or a refusal with room to spare).
 */
function fitOption({ sim, refused, shaft }: { sim: Sim; refused: number[]; shaft: 'crank shaft' | 'gate shaft' }): number {
  if (refused.some((step) => step < 3)) return -1;
  const tried = gearAt({ sim: atStart({ sim: new Sim(sim.desc) }), place: 'stud' });
  if (!tried) return -1;
  if (!refused.length) return gearAt({ sim, place: shaft }) === tried ? 0 : -1;
  if (sim.held() !== tried) return -1;
  const other: Place = shaft === 'gate shaft' ? 'crank shaft' : 'gate shaft';
  const otherGear = gearAt({ sim, place: other });
  if (!otherGear) return -1;
  const [shaftAt, otherAt] = [placeAt({ sim, place: shaft }), placeAt({ sim, place: other })];
  const spacing = Math.hypot(shaftAt[0] - otherAt[0], shaftAt[1] - otherAt[1]);
  return tipRadius({ sim, gear: tried }) + tipRadius({ sim, gear: otherGear }) > spacing ? 1 : -1;
}

/**
 * How far the gate and the crank turned at most (degrees, either way) while a click of the crank played out, on a fresh
 * room as first found with the green lever clicked first: the frames show the gate's rise even where it sinks back.
 */
function crankClickPeaks({ sim }: { sim: Sim }): { gate: number; crank: number } {
  const watched = atStart({ sim: new Sim(sim.desc) });
  play({ sim: watched, steps: [{ click: 'pawl', times: 1 }] });
  const crankAngle = () => turned({ sim: watched, body: 'crank', axis: [0, 0, 1] });
  const [gateFrom, crankFrom] = [gateAngle({ sim: watched }), crankAngle()];
  if (!watched.click(watched.handle('crank').id, 1, 1).ok) return { gate: 0, crank: 0 };
  let gatePeak = 0, crankPeak = 0;
  // Five seconds: the gate tops out within one and is back down within three.
  for (let frame = 0; frame < 300; frame++) {
    watched.step();
    gatePeak = Math.max(gatePeak, Math.abs(gateAngle({ sim: watched }) - gateFrom));
    crankPeak = Math.max(crankPeak, Math.abs(crankAngle() - crankFrom));
  }
  return { gate: gatePeak, crank: crankPeak };
}

export default defineQuiz({
  room: 'sluice-winch',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two heights by two sides, so that neither the usual way a swinging gate opens (level) nor a side picks one out.
      options: [
        'Swing the gate up to the right until it sticks out level',
        'Swing the gate up to the left until it sticks out level',
        'Swing the gate up to the right until it is halfway to level',
        'Swing the gate up to the left until it is halfway to level',
      ],
      answer: 0,
      witness: 'The first view and the solve: the gate\'s orange outline stands out level to the right of its shaft (86 degrees, within 16), the way the first click of the crank swings it, and balloons fall when the small pinion on the crank and the big wheel on the gate lift it there. The goal is "Raise the sluice gate to its outline."',
    },
    {
      id: 'gate-bands',
      kind: 'perception',
      text: 'How many dark bands run across the planks of the gate?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 1,
      witness: 'The first view, in every version: the gate, four upright planks over the culvert\'s mouth, has two iron straps across it, one near its top and one near its foot.',
      check: {
        witness: [],
        // The straps: thin iron boxes as wide as the shutter, drawn on its face.
        read: ({ sim }) => {
          const gate = sim.desc.bodies.find((body) => body.id === 'sluice gate')!;
          const straps = gate.parts.filter((part) => part.shape.kind === 'box' && part.shape.size[0] > 0.4 && part.shape.size[1] < 0.05);
          return straps.length - 1;
        },
      },
    },
    {
      id: 'crank-five',
      kind: 'intervention',
      text: 'If you click the crank five times, how far does the gate swing up?',
      options: [
        'It rises a little way, then stops',
        'It rises about halfway to level, then stops',
        'It rises until it sticks out level',
        'It swings right up to stand upright',
      ],
      answer: 0,
      witness: 'A Shift-click of the crank (five stops, one action, the obvious first try): the gate swings up 12 to 16 degrees and stalls there, the crank held back ("something is holding it back") and barely turned, since the big wheel on the crank driving the small one on the gate gives the gate too little force; the clicks after the first lift it no further, the pawl holding it.',
      check: {
        witness: [{ click: 'crank', times: 5 }],
        read: ({ sim }) => {
          const angle = gateAngle({ sim });
          if (angle < SEEN.degrees) return -1;
          // A little way, halfway (45), level (90) or upright (180), split midway or so between them.
          return bin({ value: angle, edges: [30, 65, 125] });
        },
      },
    },
    {
      id: 'lets-down',
      kind: 'wiring',
      text: 'Once the green lever by the gate\'s gear has been clicked, what does a click of the crank do?',
      // The lever clicked with the gate still hanging, so that nothing says it holds the gate; the options are what such
      // a lever could be: a pawl let go (the right one), a pawl set or none at all, a clutch and a brake.
      options: [
        'The gate rises, then sinks back to hang shut',
        'The gate rises, then stays up at that height',
        'The crank turns, but the gate stays shut',
        'The crank will not turn, and the gate stays shut',
      ],
      answer: 0,
      witness: 'Click the green lever above right of the gate\'s gear, then the crank (two actions): the lever\'s click lifts its nose (the pawl) off a ratchet wheel on the gate\'s shaft, and it stays lifted; the crank\'s click swings the gate up 11 to 15 degrees, as it does with the pawl down, but with nothing to hold it the gate sinks back to hang shut over the next two seconds, the crank too weak to hold it.',
      check: {
        witness: [{ click: 'pawl', times: 1 }, { click: 'crank', times: 1 }],
        read: ({ sim }) => {
          const peaks = crankClickPeaks({ sim });
          if (peaks.gate >= SEEN.degrees) return gateAngle({ sim }) < SEEN.degrees ? 0 : 1;
          return peaks.crank >= SEEN.degrees ? 2 : 3;
        },
      },
    },
    {
      id: 'idler-matters',
      kind: 'hidden',
      text: 'With the top gear of the three taken off, how high does the crank lift the gate?',
      options: [
        'As high as it does with that gear on',
        'Higher than it does with that gear on',
        'Not at all: the crank turns on its own',
      ],
      answer: 0,
      witness: 'Click the crank, then take the top gear of the three (the idler on its stud, above the crank\'s) off, hang it on a peg, and click again (four actions): the first click stalls the gate 11 to 15 degrees up; without the stud\'s gear the crank is held back as before and the gate rises no further. That gear only meshes the crank\'s and turns freely on its stud, so it carries no force.',
      check: {
        witness: ({ sim }) => {
          const studGear = gearAt({ sim, place: 'stud' });
          if (!studGear) throw new Error('no gear on the stud as first found');
          return [
            { click: 'crank', times: 1 },
            { take: studGear }, { put: studGear, at: placeAt({ sim, place: SPARE_PEG }) },
            { click: 'crank', times: 1 },
          ];
        },
        read: ({ sim }) => {
          if (gearAt({ sim, place: 'stud' })) return -1;
          // Where the first click left the gate and the crank, on a fresh room.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          play({ sim: fresh, steps: [{ click: 'crank', times: 1 }] });
          const raised = gateAngle({ sim: fresh });
          if (raised < SEEN.degrees) return -1;
          const furtherUp = gateAngle({ sim }) - raised;
          if (furtherUp >= SEEN.degrees) return 1;
          if (Math.abs(furtherUp) >= 3) return -1;
          // The crank's turn since the first click: a quarter turn if the gear it lost had been its drive.
          const crankTurned = Math.abs(turned({ sim, body: 'crank', axis: [0, 0, 1] }) - turned({ sim: fresh, body: 'crank', axis: [0, 0, 1] }));
          return crankTurned >= 45 ? 2 : 0;
        },
      },
    },
    {
      id: 'idler-on-gate',
      kind: 'hidden',
      text: 'With the gate\'s gear taken off its shaft, will the top gear of the three go on in its place?',
      options: fitOptions({ gear: 'gate\'s gear' }),
      answer: [1, 0, 1],
      witness: 'Take the gate\'s gear off, hang it on a peg, take the top gear of the three (the stud\'s idler) and set it on the gate\'s shaft (four actions). Two gears fit side by side when their teeth add up to the shafts\' spacing or less: v0\'s 30 beside the crank\'s 34 is 64 teeth at a spacing of 54, and v2\'s 44 beside the 30 is 74 at 44, so it is too big: the pale copy shows red against the crank\'s gear and it will not go on ("in the way"); v1\'s 14 beside the 44 is 58 at 64, and it goes on, meshing nothing.',
      check: {
        tolerant: true,
        witness: ({ sim }) => studGearOnto({ sim, shaft: 'gate shaft' }),
        read: ({ sim, refused }) => fitOption({ sim, refused, shaft: 'gate shaft' }),
      },
    },
    {
      id: 'idler-on-crank',
      kind: 'hidden',
      text: 'With the crank\'s gear taken off its shaft, will the top gear of the three go on in its place?',
      options: fitOptions({ gear: 'crank\'s gear' }),
      answer: [0, 0, 1],
      witness: 'Take the crank\'s gear off, hang it on a peg, take the top gear of the three (the stud\'s idler) and set it on the crank\'s shaft (four actions). v0\'s 30 beside the gate\'s 20 is 50 teeth at a spacing of 54, and v1\'s 14 beside the 20 is 34 at 64, so both go on, meshing nothing; v2\'s 44 beside the gate\'s 14 is 58 at 44, too big: the pale copy shows red against the gate\'s gear ("in the way").',
      check: {
        tolerant: true,
        witness: ({ sim }) => studGearOnto({ sim, shaft: 'crank shaft' }),
        read: ({ sim, refused }) => fitOption({ sim, refused, shaft: 'crank shaft' }),
      },
    },
  ],
});
