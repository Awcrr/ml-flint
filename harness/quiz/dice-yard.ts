//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Dice yard's quiz: a wooden cube with a colour on each face stands on the front left flag of a stone yard, among potted
// shrubs and a low brick wall, and walking into one of its sides tips it a quarter turn onto the next flag. It is to be
// brought onto the dark flag in the back right corner red face down. The crux is keeping track of the faces through the
// tips. The versions turn the cube differently at the start and move the shrubs and the wall, so which colour a first
// tip brings up, which is underneath, and how far the cube goes up the yard's left side follow the version.

import { describe as build, solutionOf, variantCount } from '../../src/core/builder.ts';
import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import diceYard from '../../src/rooms/dice-yard.ts';
import { atStart, defineQuiz, goalHolds } from '../quiz.ts';

/** How far behind a side of the cube the robot's middle stands before it walks in (5 cm off the face, as the room's
 * solution stands it), and how far short of where the cube is to end it stops (4 cm off its face there). */
const BEHIND = 0.56, SHORT = 0.55;

/** The colours of the cube's faces as the player names them. */
type Colour = 'red' | 'blue' | 'green' | 'yellow' | 'white' | 'black';

/** A paint's name, from its colour as the room gives it ('#c8322c'): white and black by lightness, the rest by hue. */
function colourName({ hex }: { hex: string }): Colour | null {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (lightness > 0.85 && spread < 0.15) return 'white';
  if (lightness < 0.2 && spread < 0.15) return 'black';
  if (spread < 0.15) return null;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  const hue = (sector * 60 + 360) % 360;
  if (hue < 20 || hue >= 340) return 'red';
  if (hue >= 35 && hue < 70) return 'yellow';
  if (hue >= 90 && hue < 170) return 'green';
  return hue >= 190 && hue < 260 ? 'blue' : null;
}

/** The colour of the cube's painted face that points a way in the room now (up is [0, 1, 0], toward the player as first
 * found [0, 0, 1]): the panel whose middle, turned as the cube is, points that way within 8 degrees. */
function faceToward({ sim, way }: { sim: Sim; way: Vec3 }): Colour | null {
  const cube = sim.desc.bodies.find((body) => body.id === 'cube')!;
  for (const panel of cube.parts) {
    if (!panel.visualOnly || typeof panel.color !== 'string') continue;
    const out = rotate(sim.rotation('cube'), panel.at);
    const size = Math.hypot(...out);
    if (size > 0 && (out[0] * way[0] + out[1] * way[1] + out[2] * way[2]) / size > Math.cos((8 * Math.PI) / 180)) return colourName({ hex: panel.color });
  }
  return null;
}

/** The cube's side, which is the flags' pitch: a tip lands it one flag on. */
function cubeSide({ sim }: { sim: Sim }): number {
  const solid = sim.desc.bodies.find((body) => body.id === 'cube')!.parts.find((part) => !part.visualOnly && part.shape.kind === 'box');
  if (!solid || solid.shape.kind !== 'box') throw new Error('the cube has no solid box');
  return solid.shape.size[0];
}

/** How many flags the cube has gone from where it stood as first found, along the room's x (east) and z (south), each
 * rounded to whole flags; null where it stands off a flag's middle by 3 cm or more. */
function flagsGone({ sim }: { sim: Sim }): { east: number; south: number } | null {
  const was = atStart({ sim: new Sim(sim.desc) }).position('cube'), now = sim.position('cube'), side = cubeSide({ sim });
  const east = (now[0] - was[0]) / side, south = (now[2] - was[2]) / side;
  if (Math.abs(east - Math.round(east)) * side >= 0.03 || Math.abs(south - Math.round(south)) * side >= 0.03) return null;
  return { east: Math.round(east), south: Math.round(south) };
}

/** Walk up behind the side of the cube facing the player as first found (the room's south), then on into it to stop
 * short of the flag `flags` along: a tip a flag. The walk from where the robot starts comes at the cube from the front. */
const fromFront = ({ sim, flags }: { sim: Sim; flags: number }): SolutionStep[] => {
  const [x, , z] = sim.position('cube'), side = cubeSide({ sim });
  return [{ walk: [x, z + BEHIND] }, { walk: [x, z - flags * side + SHORT] }];
};

/** Walk round onto the walkway at the cube's left (the room's west), by its front left corner as the room's solution
 * does, then on into its left side to stop short of the next flag: one tip. */
const fromLeft = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const [x, , z] = sim.position('cube'), side = cubeSide({ sim });
  return [{ walk: [x - 0.712, z + 0.712] }, { walk: [x - BEHIND, z] }, { walk: [x + side - SHORT, z] }];
};

/** The room's own solution for the room as built: that of the version whose build lays the same bodies, the same
 * colours on the cube's faces. Only the goal's check uses it, to see where the solve leaves the cube. */
function ownSolution({ sim }: { sim: Sim }): SolutionStep[] {
  const laid = ({ desc }: { desc: RoomDesc }) => JSON.stringify(desc.bodies.map((body) => [body.id, body.at, body.parts.map((part) => part.color)]));
  const here = laid({ desc: sim.desc });
  for (let variant = 0; variant < variantCount(diceYard); variant++) {
    if (laid({ desc: build(diceYard, variant) }) === here) return solutionOf(diceYard, variant);
  }
  throw new Error('no version of the room is built as this one');
}

/** Which back corner of the yard the cube stands on, by the flags' extent: within 3 cm of the middle of the back right
 * or back left flag, or neither. */
function backCorner({ sim }: { sim: Sim }): 'right' | 'left' | null {
  const flags = sim.bounds('flags'), half = cubeSide({ sim }) / 2, cube = sim.position('cube');
  const near = (x: number) => Math.hypot(cube[0] - x, cube[2] - (flags.min[2] + half)) < 0.03;
  if (near(flags.max[0] - half)) return 'right';
  return near(flags.min[0] + half) ? 'left' : null;
}

/** The index of the colour in a question's options, as read from the room, or -1. */
const optionOf = ({ colour, options }: { colour: Colour | null; options: string[] }): number =>
  colour === null ? -1 : options.findIndex((option) => option.toLowerCase() === colour);

// Each colour question has five of the six colours: the three right in some version, and two never right. Read blind,
// the colour left out can be taken for the face opposite the answer (as on a Rubik's cube, white opposite yellow and
// blue opposite green, and red opposite black in place of orange), which would pick the v0 answer of a question of what
// a tip brings up that left out its pair. So they leave out a colour whose pair, by that or by the room's own die (red
// and blue, green and yellow, white and black), is not the v0 answer: green for the front tip (its pairs blue and
// yellow), black for the left tip (red and white). The underside's leaves out red, which no version starts face down.
const FRONT_TOP = ['White', 'Black', 'Blue', 'Red', 'Yellow'];
const UNDERSIDE = ['Blue', 'Yellow', 'Green', 'Black', 'White'];
const LEFT_TOP = ['Green', 'Red', 'White', 'Yellow', 'Blue'];

export default defineQuiz({
  room: 'dice-yard',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Red in every option, the corner and which way up told apart: with red against another colour, red alone would
      // stand out blind, and "the dark flag" would mark the place as the one a puzzle wants. "Corner", not "flag": a
      // reader may take a flag for a banner, and the cube on a corner's paving stone is in the corner.
      options: [
        'Tip the cube into the back right corner, red face down',
        'Tip the cube into the back right corner, red face on top',
        'Tip the cube into the back left corner, red face down',
        'Tip the cube into the back left corner, red face on top',
      ],
      answer: 0,
      witness: 'The solve: the cube tipped onto the dark paving stone in the back right corner (the socket, a ring cut round a square painted the red of the cube\'s red face), red face down; the room is solved. The goal is "Tip the cube onto the socket so that it rests there with its red face down." The back left corner is a plain stone, which the cube reaches tipped straight up the yard\'s left side in v1 and v2.',
      check: {
        // The room's own solution, all walks: where it leaves the cube, and which way its red face points, with the goal
        // met there and nowhere else.
        witness: ownSolution,
        read: ({ sim }) => {
          const corner = backCorner({ sim });
          const redDown = faceToward({ sim, way: [0, -1, 0] }) === 'red', redUp = faceToward({ sim, way: [0, 1, 0] }) === 'red';
          if (!corner || redDown === redUp) return -1;
          const option = (corner === 'right' ? 0 : 2) + (redDown ? 0 : 1);
          return goalHolds({ sim }) === (option === 0) ? option : -1;
        },
      },
    },
    {
      id: 'shrub-count',
      kind: 'perception',
      text: 'How many potted shrubs stand in the yard?',
      options: ['Three', 'Four', 'Five', 'Six'],
      answer: 2,
      witness: 'The first view, in every version: five terracotta pots with clipped shrubs on five flags, one of them behind the low brick wall\'s end in v1 and v2, its shrub showing over it.',
      check: { witness: [], read: ({ sim }) => sim.desc.bodies.filter((body) => body.id.startsWith('planter')).length - 3 },
    },
    {
      id: 'front-walk-on',
      kind: 'intervention',
      // Asked of tipping it over and over, not of one walk: in v1 and v2 one walk on 10 degrees or more off square (the
      // robot faces 17 degrees off at the start) meets the cube's corner after a tip or two and is held after one, two or
      // three, where a player re-aims and tips it on. In v0 every walk that tips it is held after one, by the shrub.
      text: 'If you tip the cube over and over toward the back wall, how many times does it go over before it stops?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: [0, 3, 3],
      witness: 'Walk up behind the cube\'s near side and on up the yard\'s left column, re-aiming if the walk is held at the cube\'s corner (walking costs nothing): it tips onto the next paving stone, and in v0 the shrub on the stone after stops it there, the robot held behind it; in v1 and v2 the column is clear and it tips on, stone after stone, four times, to the back wall.',
      check: {
        // The walk on aims past the back wall, square, so the robot is held behind the cube wherever it stops: a refused
        // walk is how the walk ends, not a failed move.
        witness: ({ sim }) => {
          const [x, , z] = sim.position('cube');
          return [{ walk: [x, z + BEHIND] }, { walk: [x, -sim.desc.size[2] / 2 + 0.3] }];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          const gone = flagsGone({ sim });
          if (!gone || gone.east !== 0 || gone.south > -1 || gone.south < -4) return -1;
          return -gone.south - 1;
        },
      },
    },
    {
      id: 'front-tip-top',
      kind: 'intervention',
      text: 'If you walk into the side of the cube facing you at the start until it tips over once, which colour is then on top?',
      options: FRONT_TOP,
      answer: [0, 1, 2],
      witness: 'Walk into the cube\'s near side from the front and stop as it lands on the next flag (walking costs nothing): it tips away over its far edge, so the face that was toward you comes up, white in v0, black in v1, blue in v2.',
      check: {
        witness: ({ sim }) => fromFront({ sim, flags: 1 }),
        read: ({ sim }) => {
          const gone = flagsGone({ sim });
          if (!gone || gone.east !== 0 || gone.south !== -1) return -1;
          return optionOf({ colour: faceToward({ sim, way: [0, 1, 0] }), options: FRONT_TOP });
        },
      },
    },
    {
      id: 'underside',
      kind: 'hidden',
      text: 'What colour is the cube\'s underside as you first find it?',
      options: UNDERSIDE,
      answer: [0, 1, 2],
      witness: 'Tip the cube once by walking into its near side (walking costs nothing): the face that was underneath comes round to face you, blue in v0, yellow in v1, green in v2. Walking round it shows the other five faces too.',
      check: {
        witness: ({ sim }) => fromFront({ sim, flags: 1 }),
        read: ({ sim }) => {
          const gone = flagsGone({ sim });
          if (!gone || gone.east !== 0 || gone.south !== -1) return -1;
          // What the tip shows, the face now toward the player, is the one that was down as first found.
          const shown = faceToward({ sim, way: [0, 0, 1] });
          const down = faceToward({ sim: atStart({ sim: new Sim(sim.desc) }), way: [0, -1, 0] });
          return shown === down ? optionOf({ colour: shown, options: UNDERSIDE }) : -1;
        },
      },
    },
    {
      id: 'left-tip-top',
      kind: 'intervention',
      text: 'If you walk into the cube\'s left side until it tips over once, which colour is then on top?',
      options: LEFT_TOP,
      answer: [0, 1, 2],
      witness: 'Walk round onto the walkway at the cube\'s left, where its left face shows, then into it and stop as it lands on the next flag along the front row (walking costs nothing): the left face comes up, green in v0, red in v1, white in v2. The first tip of the solution in v0 and v2.',
      check: {
        witness: fromLeft,
        read: ({ sim }) => {
          const gone = flagsGone({ sim });
          if (!gone || gone.east !== 1 || gone.south !== 0) return -1;
          return optionOf({ colour: faceToward({ sim, way: [0, 1, 0] }), options: LEFT_TOP });
        },
      },
    },
  ],
});
