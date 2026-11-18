//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Searchlight training gear's quiz: a mirror on a turntable throws a lamp's beam across the room, at a target on a
// ringed board. The handwheel facing the player turns it through a small brass gear, 45 degrees of beam a click, its
// stops either side of the target; the one at the right side turns nothing until the steel roller (a worm, the fine
// gear) is set in where the brass gear stands. The versions move the target (26 degrees right, 35 left, 55 left), so
// which side of the board the quick gear's first stops leave the beam follows the version. Clicks are asked as the wheel
// turns, seen, and the beam's end as seen from the start, left or right of the board.

import type { Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, defineQuiz } from '../quiz.ts';

// Where the worm's open bearings stand, in front of the bronze wheel (the room's solution puts it there).
const BEARINGS_AT: Vec3 = [0, 1.12, 0.58];

/** A heading across the floor, from one point to another, in degrees from straight back (the room's -z, which the player
 * first faces), left of it positive. */
const headingOf = ({ from, to }: { from: Vec3; to: Vec3 }): number =>
  (Math.atan2(-(to[0] - from[0]), -(to[2] - from[2])) * 180) / Math.PI;

/** The turn from one heading to another, in degrees, from -180 to 180. */
const turnBetween = ({ from, to }: { from: number; to: number }): number => {
  const turn = (((to - from) % 360) + 360) % 360;
  return turn > 180 ? turn - 360 : turn;
};

// Where a turn of the handwheel facing the player leaves the beam's end, as first found: left or right of the ringed
// board as seen from where the player starts, on it, back at the lamp, or at the mirror. Sides, not "short of" and "past",
// so that a blind guess that the coarse gear overshoots (the mirror doubling its turn) names no option: which side is
// past depends on where the beam starts and which way it swings, which only the room shows. The stops put the beam 45
// degrees apart, each 10 degrees of beam or more from the target as seen from the mirror and 5 or more as seen from the
// start; the read asks 3 degrees at the eye, and the side seen to agree with the side of the swing from the mirror.
const BEAM = [
  'It ends left of the ringed board',
  'It ends right of the ringed board',
  'It ends on the ringed board',
  'It ends back at the lamp',
  'It ends at the mirror',
];
function beamOption({ sim }: { sim: Sim }): number {
  const path = sim.beams[0];
  const axis = sim.position('turntable');
  if (path.length < 2 || Math.hypot(path[1][0] - axis[0], path[1][2] - axis[2]) >= 0.4) return -1;
  // Edge-on to the lamp, the mirror's frame stops the beam: it ends there.
  if (path.length === 2) return 4;
  const end = path[path.length - 1], target = sim.position('target');
  if (sim.lit('target') || Math.hypot(end[0] - target[0], end[2] - target[2]) < 0.35) return 2;
  const thrown = headingOf({ from: path[1], to: end });
  if (Math.abs(turnBetween({ from: headingOf({ from: path[1], to: path[0] }), to: thrown })) < 10) return 3;
  const eye: Vec3 = [sim.desc.spawn.at[0], 0, sim.desc.spawn.at[1]];
  const seen = turnBetween({ from: headingOf({ from: eye, to: target }), to: headingOf({ from: eye, to: end }) });
  const swung = turnBetween({ from: headingOf({ from: path[1], to: target }), to: thrown });
  if (Math.abs(seen) < 3 || Math.sign(seen) !== Math.sign(swung)) return -1;
  return seen > 0 ? 0 : 1;
}

/** The hue of a colour like '#3f8fc4', in degrees. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

export default defineQuiz({
  room: 'searchlight-gear',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Each a place for the beam and what to do with it there, as Electric eye's. Two put the beam on the ringed
      // board's middle, so that reading the board as a target and its middle as the bullseye leaves two goals, not one:
      // held there, or swept on and off it, a searchlight's training drill. The other two do the same at the lamp, a
      // beam sent back to its source.
      options: [
        'Bring the beam onto the middle of the ringed board and leave it there',
        'Bring the beam onto the middle of the ringed board, then off it again',
        'Bring the beam back onto the lamp and leave it there',
        'Bring the beam back onto the lamp, then off it again',
      ],
      answer: 0,
      witness: 'The solve: the brass gear lifted onto its peg, the steel roller set in its bearings, and the right-side handwheel cranked until the beam lights the target\'s middle, when balloons fall. The goal is "Light the target with the searchlight\'s beam."',
    },
    {
      id: 'lamp-colour',
      kind: 'perception',
      text: 'What colour is the lamp that shines on the mirror?',
      options: ['Blue', 'Red', 'Brass yellow', 'Black'],
      answer: 0,
      witness: 'The first view, in every version: the lamp, a blue drum on a pale post at the left, shines its red beam onto the mirror (the harbour palette\'s first accent, #3f8fc4).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: sim.desc.emitters[0].color ?? 0 }) });
          if (hue >= 190 && hue <= 250) return 0;
          if (hue <= 15 || hue >= 340) return 1;
          return hue >= 35 && hue <= 60 ? 2 : -1;
        },
      },
    },
    {
      id: 'side-handwheel',
      kind: 'wiring',
      text: 'What does one click of the handwheel at the right side turn?',
      // Three options of a drive not yet whole (the shaft spinning idle, a gear turning short of the mirror, the wheel
      // held), so that reading the roller question's steel roller as a piece the right side lacks does not pick out the
      // right one.
      options: [
        'The mirror, a little at a time',
        'The mirror, a long way at a time',
        'The small brass gear, but not the mirror',
        'Its own shaft, and nothing else',
        'Nothing: the handwheel will not turn',
      ],
      answer: 3,
      witness: 'One click of the right-side handwheel (one action): it turns a quarter turn, its shaft with it, and nothing else moves, the beam where it was. Its shaft ends at a pair of empty open bearings, where the steel roller (the worm) goes.',
      check: {
        witness: [{ click: 'side handwheel', times: 1 }],
        read: ({ motion }) => {
          const mirror = motion.get('turntable')!.degrees, gear = motion.get('pinion')!.degrees;
          if (mirror >= 10) return 1;
          if (mirror >= 0.1) return 0;
          if (gear >= SEEN.degrees) return 2;
          const handwheel = motion.get('side handwheel')!.degrees;
          if (handwheel < SEEN.degrees) return 4;
          return handwheel >= 45 ? 3 : -1;
        },
      },
    },
    {
      id: 'one-click-anticlockwise',
      kind: 'intervention',
      text: 'If you turn the handwheel facing you one click anticlockwise, where does the beam end, as seen from where you start?',
      options: BEAM,
      answer: [0, 1, 1],
      witness: 'One click of the front handwheel anticlockwise as seen (one action): the mirror turns 22.5 degrees and the beam swings 45 degrees left, from the back right corner to the middle of the back wall. In v0 the board stands 26 degrees right, so the beam ends left of it (18 degrees, seen from the start); in v1 (35 left) and v2 (55 left) it ends right of the board, 24 and 38 degrees.',
      check: { witness: [{ click: 'front handwheel', times: 1 }], read: beamOption },
    },
    {
      id: 'two-clicks-anticlockwise',
      kind: 'intervention',
      text: 'If you turn the handwheel facing you two clicks anticlockwise, where does the beam end, as seen from where you start?',
      options: BEAM,
      answer: [0, 0, 1],
      witness: 'Two clicks of the front handwheel anticlockwise as seen (two actions, or one click of two stops; the first step of v1\'s and v2\'s solutions): the beam swings 90 degrees left, onto the left wall by the back left corner. It ends left of v0\'s board (26 right) and of v1\'s (35 left, 10 degrees of beam short of the corner), 50 and 8 degrees seen from the start, and right of v2\'s, which stands nearer on the left wall 55 degrees left, 5 degrees seen from the start and 10 from the mirror.',
      check: { witness: [{ click: 'front handwheel', times: 2 }], read: beamOption },
    },
    {
      id: 'one-click-clockwise',
      kind: 'intervention',
      text: 'If you turn the handwheel facing you one click clockwise, where does the beam end, as seen from where you start?',
      options: BEAM,
      answer: 4,
      witness: 'One click of the front handwheel clockwise as seen (one action, what a left click on its hub does from where the player starts): the mirror turns 22.5 degrees the other way and stands edge-on to the lamp, so the lamp\'s beam ends on the mirror\'s frame and no beam goes on across the room.',
      check: { witness: [{ click: 'front handwheel', times: -1 }], read: beamOption },
    },
    {
      id: 'roller-in',
      kind: 'hidden',
      text: 'If you take the steel roller off the small table and set it in by the gears under the mirror, what happens?',
      options: [
        'It goes in, and the mirror swings a little',
        'It goes in, and nothing else moves',
        'It will not go in: something is in its way',
        'It will not go in: it must be turned round first',
      ],
      answer: 2,
      witness: 'Take the steel roller (the worm, finely threaded) from its rest and aim it at its open bearings in front of the bronze wheel (two actions): its pale copy shows red and the put is refused, "Something is in its way there", since the small brass gear stands where the roller would lie. Only once the gear is lifted out does it go in.',
      check: {
        witness: [{ take: 'worm' }, { put: 'worm', at: BEARINGS_AT }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) {
            // Still in the hand: why its bearings refuse it, as the player is told.
            const reason = sim.refusingSeats().find((seat) => seat.id === 'bearings')?.reason;
            if (reason === 'in the way') return 2;
            return reason === 'wrong way round' ? 3 : -1;
          }
          if (sim.seated('bearings') !== 'worm') return -1;
          return motion.get('turntable')!.degrees >= 0.1 ? 0 : 1;
        },
      },
    },
  ],
});
