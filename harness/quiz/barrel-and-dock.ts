//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barrel and dock's quiz: a barrel lashed on a sledge out on the quay, a winch on a dock's deck whose cable runs over a
// notch in the deck's edge to the sledge, a screw lift (a grey plate in the quay, raised by a wheel on an iron post), and
// boards about the room, each in use as something else. The crux is that a ramp trades distance for force: the winch,
// too weak to lift the barrel straight up, hauls it up a board laid in the notch if the slope is shallow enough. The
// versions raise the deck and set the barrel further out, so which board is refused, stalls or solves follows the version.

import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { dot, length, sub, type Vec3 } from '../../src/core/math.ts';
import { EYE } from '../../src/core/tools.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { SEEN, defineQuiz, turned } from '../quiz.ts';

// As the room builds them: the z of the dock's face, and how far ahead of the barrel's origin its sledge's noses reach.
const FACE = -1.6;
const NOSE_REACH = 0.6;

/** The barrel's pitch, in degrees either way: the sledge rides up a board's foot about the room's x axis. */
const barrelTilt = ({ sim }: { sim: Sim }): number => Math.abs(turned({ sim, body: 'barrel', axis: [1, 0, 0] }));

/** The board taken, laid in the notch at the deck's edge (pointing out from the dock, as the notch takes it), then the
 * winch wound seven turns: four actions, the two Shift-clicks counted as the room counts them. */
const layAndWind = ({ sim, board }: { sim: Sim; board: string }): SolutionStep[] => {
  const notch = sim.desc.seats.find((seat) => seat.id === `notch for ${board}`);
  if (!notch) throw new Error(`no notch seat for ${board}`);
  return [{ take: board }, { put: board, at: notch.at, rot: [0, 0, 0] }, { click: 'winch', times: 7 }];
};

// What the barrel does when a board is laid in the notch and the winch wound, asked of three boards in the same words.
const BOARD = [
  'It is hauled up the board and over the edge',
  'It tips up onto the board\'s foot and stops',
  'It stops at the board\'s foot, still level',
  'The notch will not take the board at all',
];
/** Which of BOARD's options a laid board and the winding left: the put refused, the barrel behind the dock's face (on
 * the deck), tipped up 15 degrees or more short of it (24 to 32 where it stalls on these boards), or level (under 8, 3 at
 * most) with its noses at the board's foot. */
const boardOption = ({ sim, refused, board }: { sim: Sim; refused: number[]; board: string }): number => {
  if (refused.includes(1)) return 3;
  const barrel = sim.position('barrel');
  if (barrel[2] < FACE) return 0;
  const tilt = barrelTilt({ sim });
  if (tilt >= 15) return 1;
  const foot = sim.bounds(board).max[2];
  return tilt < 8 && Math.abs(barrel[2] - NOSE_REACH - foot) < 0.3 ? 2 : -1;
};

export default defineQuiz({
  room: 'barrel-and-dock',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Get the barrel onto the deck by the winch, upright on its sledge',
        'Get the barrel onto the deck by the winch, on its side on its sledge',
        'Get the barrel onto the deck by the winch, upright, off its sledge',
        'Get the barrel onto the deck by the winch, on its side, off its sledge',
      ],
      answer: 0,
      witness: 'The first view, in every version: the outline, a pale orange barrel standing upright on its sledge, on the deck in line with the notch, its front against the sill just in front of the winch. The barrel is lashed to its sledge (one body, which nothing parts) and stays upright; the solve (the version\'s board laid in the notch, the winch wound) draws it over the edge and across the deck until the sill stops it in the outline. The goal is "Get the barrel onto the dock, into its outline."',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The barrel's outline: on the deck, in line with the notch, its noses within 15 cm of the winch's frame (the
          // sill before the drum).
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'barrel');
          if (!outline || outline.at[2] > FACE) return -1;
          const frontToWinch = outline.at[2] - NOSE_REACH - sim.bounds('winch frame').max[2];
          if (Math.abs(outline.at[0]) > 0.3 || frontToWinch > 0.15) return -1;
          // Upright: the outline unturned from the barrel as built, which stands on end (taller than it is wide).
          const barrelBounds = sim.bounds('barrel');
          const barrelSize = sub(barrelBounds.max, barrelBounds.min);
          const upright = outline.rot.every((angle) => Math.abs(angle) < outline.angle) && barrelSize[1] > barrelSize[0];
          // On its sledge: the body the outline is of runs the sledge's length, over three times the barrel's width.
          const withSledge = barrelSize[2] > 3 * barrelSize[0] - 0.2;
          if (upright) return withSledge ? 0 : 2;
          return withSledge ? 1 : 3;
        },
      },
    },
    {
      id: 'stack-count',
      kind: 'perception',
      text: 'How many boards lie stacked on the quay beside the dock?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 1,
      witness: 'The first view, in every version: a stack of three pale boards on the quay right of the lift\'s post, three stepped edges at its near end.',
      check: { witness: [], read: ({ sim }) => sim.desc.bodies.filter((body) => body.id.startsWith('plank ')).length - 2 },
    },
    {
      id: 'wheel-click',
      kind: 'wiring',
      text: 'What does turning the blue wheel on the iron post on the quay anticlockwise, as you face it, do?',
      options: [
        'The grey plate at the dock\'s foot rises',
        'The winch on the deck winds in its cable',
        'The winch on the deck lets out its cable',
        'The wheel turns, and nothing else moves',
      ],
      answer: 0,
      witness: 'Three clicks turning the lift\'s crank anticlockwise as seen from the spawn (three actions, or one Shift-click for five): the wheel turns half a turn a click and the grey plate at the dock\'s foot rises a stop a click, 9, 13 or 17 cm in all by the version (one stop alone is 3 cm in v0, at the edge of sight); the winch and the barrel stay put. The way is checked in the read: the wheel\'s spin as it went (clickMotion, by the handle\'s way, times the way its joint moved) points at the eye at the spawn, at eye height, 18 degrees off the line of sight (the read asks for the TURN_SQUARE of push.ts), so it is seen face on, anticlockwise. Seen so, a push on its face turns it clockwise, which from the start it cannot go (its lowest stop: "It goes no further that way"); a pull turns it anticlockwise.',
      check: {
        witness: [{ click: 'lift crank', times: 3 }],
        read: ({ sim }) => {
          // The way the wheel turned, as the player first faces it: its spin for a click by the handle's way (clickMotion),
          // the way it went (the handle's way positive, in half turns), against the line of sight from the spawn at eye
          // height. Anticlockwise as seen is a spin toward the eye, near enough along the sight to be seen face on.
          const crank = sim.handle('lift crank');
          const crankHalfTurns = (crank.sign * sim.jointPosition(crank.joint)) / Math.PI;
          const spin = sim.clickMotion({ handleId: crank.id, at: sim.position('crank') })?.spin;
          const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
          const sight = sub(sim.position('crank'), eye);
          if (!spin) return -1;
          const towardEye = (-Math.sign(crankHalfTurns) * dot(spin, sight)) / (length(spin) * length(sight));
          if (towardEye < TURN_SQUARE) return -1;
          // The plate's rise from where the room builds it (flush with the quay, on its lowest stop), seen at 3 cm: 9 cm or
          // more after three clicks.
          const builtHeight = sim.desc.bodies.find((body) => body.id === 'lift')!.at[1];
          if (sim.position('lift')[1] - builtHeight >= SEEN.metres) return 0;
          // The winch's turns, whole turns counted, the handle's way (winding in, as the solution winds it) positive.
          const winch = sim.handle('winch');
          const winchTurns = (winch.sign * sim.jointPosition(winch.joint)) / (2 * Math.PI);
          if (winchTurns >= 0.5) return 1;
          if (winchTurns <= -0.5) return 2;
          return Math.abs(crankHalfTurns) >= 0.5 ? 3 : -1;
        },
      },
    },
    {
      id: 'wind-alone',
      kind: 'intervention',
      text: 'If you wind the winch again and again, where does the barrel end up?',
      options: [
        'At the dock\'s foot, sitting flat',
        'At the dock\'s foot, its front reared up the face',
        'Partway up the dock\'s face, hanging from the cable',
        'Up over the edge, onto the deck',
      ],
      answer: 0,
      witness: 'Two Shift-clicks on the winch (two actions): the barrel is dragged across the quay onto the grey plate, its noses against the dock\'s face, and stalls there, its sledge within 4 degrees of flat; the winch pulls well under its weight, so further turns leave it there.',
      check: {
        witness: [{ click: 'winch', times: 10 }],
        read: ({ sim }) => {
          const barrel = sim.position('barrel');
          if (barrel[2] < FACE) return 3;
          // Its noses within 20 cm of the face: at the dock's foot, or up it.
          if (Math.abs(barrel[2] - NOSE_REACH - FACE) > 0.2) return -1;
          if (barrel[1] > 0.15) return 2;
          const tilt = barrelTilt({ sim });
          if (tilt >= 15) return 1;
          return tilt < 8 ? 0 : -1;
        },
      },
    },
    {
      id: 'short-board',
      kind: 'intervention',
      text: 'If you lay the top board of the stack on the quay in the notch at the deck\'s edge, then wind the winch, what does the barrel do?',
      options: BOARD,
      answer: [1, 1, 2],
      witness: 'Take the top board of the stack (the 1.15 m plank), lay it in the notch, wind seven turns (four actions). In v0 and v1 it lies at 30 and 40 degrees: the barrel noses onto its foot, tips up 26 or 29 degrees and stalls. In v2 it lies at 54: the barrel stops against its foot, within 3 degrees of level.',
      check: {
        witness: ({ sim }) => layAndWind({ sim, board: 'plank 3' }),
        tolerant: true,
        read: ({ sim, refused }) => boardOption({ sim, refused, board: 'plank 3' }),
      },
    },
    {
      id: 'bench-top',
      kind: 'intervention',
      text: 'If you lay the workbench\'s top in the notch at the deck\'s edge, then wind the winch, what does the barrel do?',
      options: BOARD,
      answer: [0, 1, 1],
      witness: 'Take the workbench\'s top (its tools drop onto the shelf below), lay it in the notch, wind seven turns (four actions): v0\'s solution, the barrel hauled up the 19.6 degree slope onto the deck. In v1 and v2 the deck is higher and it lies at 24.8 and 31.5 degrees: the barrel tips up onto its foot and stalls.',
      check: {
        witness: ({ sim }) => layAndWind({ sim, board: 'bench top' }),
        tolerant: true,
        read: ({ sim, refused }) => boardOption({ sim, refused, board: 'bench top' }),
      },
    },
    {
      id: 'shelf-board',
      kind: 'intervention',
      text: 'If you lay the shelf board from the right wall in the notch at the deck\'s edge, then wind the winch, what does the barrel do?',
      options: BOARD,
      answer: [3, 0, 1],
      witness: 'Take the shelf board (its tins fall), lay it in the notch, wind seven turns (four actions). In v0 its foot would land under the sledge: its copy shows red and the room refuses it ("in the way"). In v1 it is the solution, at 19.6 degrees. In v2 it lies at 24.6: the barrel tips up onto its foot and stalls.',
      check: {
        witness: ({ sim }) => layAndWind({ sim, board: 'shelf board' }),
        tolerant: true,
        read: ({ sim, refused }) => boardOption({ sim, refused, board: 'shelf board' }),
      },
    },
    {
      id: 'long-board-fits',
      kind: 'hidden',
      text: 'Turned to point out from the dock, will the board across two crates by the front wall lie in the notch at the deck\'s edge?',
      options: [
        'Yes: it lies there, sloping down to the quay',
        'No: the room will not let it go there',
        'Yes, but it slides out when it is let go',
      ],
      answer: [1, 1, 0],
      witness: 'Take the board across the two crates (the seat\'s 2.8 m board; the rope coil on it falls), turn it a quarter turn (one Shift turn), set it in the notch (three actions). In v0 and v1 its foot would land under the sledge: its copy shows red and the room refuses it ("in the way"). In v2, the barrel further out, it seats at 19.6 degrees, the solution\'s first two moves.',
      check: {
        witness: ({ sim }) => layAndWind({ sim, board: 'long board' }).slice(0, 2),
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(1)) return 1;
          return sim.seated('notch for long board') === 'long board' ? 0 : 2;
        },
      },
    },
  ],
});
