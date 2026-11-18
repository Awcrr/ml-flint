//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Electric eye's quiz: a lamp in a tall brass box shines a beam across the room from beside a grey disc (the
// photocell); on a bench lie a framed mirror and an open wooden box with two mirror plates inside at a right angle,
// and a table across the beam has three sockets. The crux is that the box sends the beam back beside itself however
// it is turned: from a side socket onto the brass on that side, rolled onto its side above the lamp. The versions move
// the disc (left of the lamp, right of it, above it), so which of those places is the disc follows the version.

import { rotate, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz, goalHolds } from '../quiz.ts';

/** Where the lamp stands, and the photocell's body, as the room builds them. */
const lampOf = ({ sim }: { sim: Sim }): Vec3 => sim.position(sim.desc.emitters[0].body);
const cellOf = ({ sim }: { sim: Sim }): string => sim.desc.receivers[0].body;

/**
 * Where the photocell stands from the lamp, as a player facing the brass box sees it: the player faces the room's -x
 * (the box's face looks along +x), so left is +z.
 */
function cellSide({ sim }: { sim: Sim }): 'left' | 'right' | 'above' | 'below' {
  const lamp = lampOf({ sim }), cell = sim.position(cellOf({ sim }));
  const up = cell[1] - lamp[1], left = cell[2] - lamp[2];
  if (Math.abs(up) > Math.abs(left)) return up > 0 ? 'above' : 'below';
  return left > 0 ? 'left' : 'right';
}

/** The stand's three sockets, left to right as a player facing the brass box sees them: where a piece set in each
 * goes (each socket is three seats at one point, for a piece standing or laid). */
const socketsLeftToRight = ({ sim }: { sim: Sim }): Vec3[] =>
  sim.desc.seats.filter((seat) => /^socket \d+ laid$/.test(seat.name)).map((seat) => seat.at).sort((first, second) => second[2] - first[2]);

const SOCKET = { left: 0, middle: 1, right: 2 } as const;
// The open wooden box's turns, as a body's rotation: tipped up from its back so its opening faces the lamp (the crease
// between its plates upright); that turned one 15-degree step about the vertical; that rolled a quarter onto its side
// (the crease level).
const POSE: Record<'tippedUp' | 'turnedStep' | 'rolled', Vec3> = { tippedUp: [0, 0, 0], turnedStep: [0, 15, 0], rolled: [90, 0, 0] };

/** Take the open wooden box from the bench and set it in a socket, so turned: two actions. */
const boxInto = ({ socket, pose }: { socket: keyof typeof SOCKET; pose: keyof typeof POSE }) =>
  ({ sim }: { sim: Sim }): SolutionStep[] => [
    { take: 'reflector' },
    { put: 'reflector', at: socketsLeftToRight({ sim })[SOCKET[socket]], rot: POSE[pose] },
  ];

/** Whether the open wooden box sits in that socket as asked: its crease upright or level, its opening turned so many
 * degrees from square on to the lamp (within 5). */
function boxSetAs({ sim, socket, upright, offSquare = 0 }: { sim: Sim; socket: keyof typeof SOCKET; upright: boolean; offSquare?: number }): boolean {
  if (sim.held() === 'reflector') return false;
  const at = sim.position('reflector'), socketAt = socketsLeftToRight({ sim })[SOCKET[socket]];
  if (Math.hypot(at[0] - socketAt[0], at[2] - socketAt[2]) > 0.03) return false;
  const rotation = sim.rotation('reflector');
  const crease = rotate(rotation, [0, 1, 0]), opening = rotate(rotation, [-1, 0, 0]);
  const creaseUpright = Math.abs(crease[1]) > 0.9, creaseLevel = Math.abs(crease[1]) < 0.1;
  // The lamp lies along the room's -x from the stand.
  const fromSquare = (Math.acos(Math.max(-1, Math.min(1, -opening[0]))) * 180) / Math.PI;
  return (upright ? creaseUpright : creaseLevel) && Math.abs(fromSquare - offSquare) < 5;
}

const BEAM_END = [
  'Straight back into the lamp',
  'Onto the grey disc near the lamp',
  'Onto bare brass near the lamp',
  'Far off to one side, onto a wall',
  'In the wooden box, going no further',
];
/**
 * Which of BEAM_END's places the lamp's beam ends at, as a frame shows it: on the photocell, which lights; back at the
 * brass box within 15 cm of the lamp's middle (the lamp and its bezel), or further out on the box's face (it reaches
 * 60 cm each way and above); a metre or more aside; or stopped at the wooden box without turning back (within 40 cm of
 * its corner). -1 for a beam that ran on past the stand, or ended anywhere else.
 */
function beamEndOption({ sim }: { sim: Sim }): number {
  const path = sim.beams[0], lamp = lampOf({ sim });
  const end = path[path.length - 1];
  if (path.length < 3) {
    const box = sim.position('reflector');
    return Math.hypot(end[0] - box[0], end[1] - box[1], end[2] - box[2]) < 0.4 ? 4 : -1;
  }
  if (sim.lit(cellOf({ sim }))) return 1;
  const backAtBox = Math.abs(end[0] - lamp[0]) < 0.25;
  const aside = Math.hypot(end[1] - lamp[1], end[2] - lamp[2]);
  if (backAtBox && aside < 0.15) return 0;
  if (backAtBox && aside < 0.6) return 2;
  return aside > 1 ? 3 : -1;
}

export default defineQuiz({
  room: 'electric-eye',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two of the options light the grey disc, so that reading the disc beside a lamp as the target (a light puzzle's
      // habit) does not pick one out: an electric eye is as often worked by cutting its beam as by bringing it. Every
      // option is of one shape, a place and then what to do with the beam there, so the cut-off is no odd extra step
      // that reads as a lure beside a plain right one.
      options: [
        'Bring the beam onto the grey disc and leave it there',
        'Bring the beam onto the grey disc, then cut it off',
        'Bring the beam back into the lamp and leave it there',
        'Bring the beam back into the lamp, then cut it off',
      ],
      answer: 0,
      witness: 'The solve: the open wooden box set in the socket on the grey disc\'s side (tipped up, or rolled onto its side for a disc above the lamp) sends the beam back onto the disc, which lights, and balloons fall at once, the beam still on it. The goal is "Light the photocell."',
      check: {
        // The room's own answer, found from where the disc stands: the box in the socket on its side, or rolled for one
        // above the lamp.
        witness: ({ sim }) => {
          const side = cellSide({ sim });
          if (side === 'above') return boxInto({ socket: 'middle', pose: 'rolled' })({ sim });
          return boxInto({ socket: side === 'left' ? 'left' : 'right', pose: 'tippedUp' })({ sim });
        },
        read: ({ sim }) => (goalHolds({ sim }) && sim.lit(cellOf({ sim })) ? 0 : -1),
      },
    },
    {
      id: 'disc-where',
      kind: 'perception',
      text: 'Where is the grey disc on the tall brass box, as you face the box?',
      options: ['Left of the lamp', 'Right of the lamp', 'Above the lamp', 'Below the lamp'],
      answer: [0, 1, 2],
      witness: 'The first view: the lamp, a pale yellow disc with the beam leaving it, and beside it the grey disc in a dark ring, to its left in v0, its right in v1, above it in v2.',
      check: { witness: [], read: ({ sim }) => ['left', 'right', 'above', 'below'].indexOf(cellSide({ sim })) },
    },
    {
      id: 'box-left',
      kind: 'intervention',
      text: 'If you set the open wooden box in the left socket on the table, tipped up to face the lamp, where does the beam end?',
      options: BEAM_END,
      answer: [1, 2, 2],
      witness: 'Take the box and set it in the left socket, tilted up so its opening faces the lamp (two actions): its corner stands 15 cm left of the beam, so the beam comes back 30 cm left of the lamp, onto the disc in v0 (solved), onto bare brass in v1 and v2.',
      check: {
        witness: boxInto({ socket: 'left', pose: 'tippedUp' }),
        read: ({ sim }) => (boxSetAs({ sim, socket: 'left', upright: true }) ? beamEndOption({ sim }) : -1),
      },
    },
    {
      id: 'box-right',
      kind: 'intervention',
      text: 'If you set the open wooden box in the right socket on the table, tipped up to face the lamp, where does the beam end?',
      options: BEAM_END,
      answer: [2, 1, 2],
      witness: 'Take the box and set it in the right socket, tilted up so its opening faces the lamp (two actions): the beam comes back 30 cm right of the lamp, onto the disc in v1 (solved), onto bare brass in v0 and v2.',
      check: {
        witness: boxInto({ socket: 'right', pose: 'tippedUp' }),
        read: ({ sim }) => (boxSetAs({ sim, socket: 'right', upright: true }) ? beamEndOption({ sim }) : -1),
      },
    },
    {
      id: 'box-rolled',
      kind: 'intervention',
      text: 'If you set the open wooden box in the middle socket on the table, tipped up to face the lamp and rolled onto its side, where does the beam end?',
      options: BEAM_END,
      answer: [2, 2, 1],
      witness: 'Take the box, tilt it up to face the lamp and roll it a quarter turn, and set it in the middle socket (two actions): the crease between its plates lies level 15 cm above the beam, so the beam comes back 30 cm above the lamp, onto the disc in v2 (solved), onto bare brass in v0 and v1.',
      check: {
        witness: boxInto({ socket: 'middle', pose: 'rolled' }),
        read: ({ sim }) => (boxSetAs({ sim, socket: 'middle', upright: false }) ? beamEndOption({ sim }) : -1),
      },
    },
    {
      id: 'box-turned',
      kind: 'hidden',
      // In a side socket, not the middle: from the middle the turned box sends the beam back into the lamp in every
      // version, which a reader who takes the box for a corner reflector answers unseen. From a side socket the same
      // knowledge says only "where the square box sends it", and which place that is follows the version.
      text: 'If you set the open wooden box in the right socket on the table, tipped up to face the lamp and turned 15 degrees, where does the beam end?',
      options: BEAM_END,
      answer: [2, 1, 2],
      witness: 'Take the box, tilt it up to face the lamp and turn it one 15-degree step either way about the vertical, and set it in the right socket (two actions): the beam comes back where it does from the box square on, 30 cm right of the lamp, onto the disc in v1 (solved), onto bare brass in v0 and v2, since a right-angled pair of mirrors returns a beam parallel however it is turned about their crease. A play that sets it square and then turns it (four actions) sees the beam stay put.',
      check: {
        witness: boxInto({ socket: 'right', pose: 'turnedStep' }),
        read: ({ sim }) => (boxSetAs({ sim, socket: 'right', upright: true, offSquare: 15 }) ? beamEndOption({ sim }) : -1),
      },
    },
  ],
});
