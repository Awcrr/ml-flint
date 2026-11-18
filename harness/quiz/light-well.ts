//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Light well's quiz: a lamp's level beam crosses a cellar over a stand with a cup on top, a round mirror lies face up on
// a table, and a square opening in the ceiling, off the beam's line, has a dark disc at its top. The crux is that the
// mirror, kept in the cup as it is carried, must be tipped up toward the lamp and turned toward the opening's side both.
// The versions move the opening (nearly over the beam, toward the front, far toward the back), so where a beam sent
// straight up ends, and how the glass is turned and tipped at the solve, follow the version; face up, it does the same.

import { solutionOf } from '../../src/core/builder.ts';
import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/light-well.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { atStart, bin, defineQuiz, goalHolds, play } from '../quiz.ts';

/** Half the opening's breadth inside, as the room builds its well (WELL_INSIDE_HALF): 70 cm square. */
const MOUTH_HALF = 0.35;
/** How far outside the opening a beam still ends at its edge: the timber rim round it is 5 cm wide. */
const RIM = 0.1;
/** The ceiling's boards are 10 cm thick, the well's walls standing on their top. */
const CEILING_THICKNESS = 0.1;

/** The mirror set in the cup on the stand, turned as a body's rot (degrees) as it is carried there. */
const intoCup = ({ sim, rot }: { sim: Sim; rot?: Vec3 }): SolutionStep => {
  const socket = sim.desc.seats.find((seat) => seat.id === 'socket');
  if (!socket) throw new Error('no cup on the stand');
  return { put: 'mirror', at: socket.at, ...(rot ? { rot } : {}) };
};

/** Which way the mirror's glass faces: its own +Y, the room builds it so. */
const glassFacing = ({ sim }: { sim: Sim }): Vec3 => rotate(sim.rotation('mirror'), [0, 1, 0]);

/** The lamp's beam as it now runs: its points from the lamp to where it ends. */
const lampBeam = ({ sim }: { sim: Sim }): Vec3[] => {
  const beam = sim.beams[0];
  if (!beam || beam.length < 2) throw new Error('no beam from the lamp');
  return beam;
};

/** The body the lamp's beam comes from. */
const lampOf = ({ sim }: { sim: Sim }): string => {
  const emitter = sim.desc.emitters[0];
  if (!emitter) throw new Error('no lamp');
  return emitter.body;
};

/** A body's colour as the first view shows it, named by its hue: its first part's colour, as the page draws it (a lamp's
 * first part with none given is drawn in the palette's first accent). */
function colourOf({ sim, body }: { sim: Sim; body: string }): string {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found) throw new Error(`no body ${body}`);
  const palette = paletteById(sim.desc.palette);
  const given = found.parts[0]?.color;
  const colour = given === undefined ? palette.accents[0] : colourIn({ palette, colour: given });
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread < 0.15) return 'grey';
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  const hue = (sector * 60 + 360) % 360;
  if (hue >= 340 || hue < 20) return 'red';
  if (hue >= 40 && hue < 70) return 'yellow';
  if (hue >= 90 && hue < 170) return 'green';
  return hue >= 190 && hue < 240 ? 'blue' : 'other';
}

/** Which way is the front of the room from the stand along the room's z: the side the player starts on. */
const frontSign = ({ sim }: { sim: Sim }): number => Math.sign(sim.desc.spawn.at[1] - sim.position('stand')[2]);

/** The moves that solve this room: of the room's own solutions, one for each place of the opening, the one that lights
 * the target here, played on a fresh room (two actions: the mirror taken, and set in the cup turned and tipped). */
const solving = new WeakMap<RoomDesc, SolutionStep[]>();
function solutionHere({ sim }: { sim: Sim }): SolutionStep[] {
  const known = solving.get(sim.desc);
  if (known) return known;
  for (let variant = 0; variant < (room.variants?.length ?? 1); variant++) {
    const steps = solutionOf(room, variant);
    const trial = atStart({ sim: new Sim(sim.desc) });
    play({ sim: trial, steps });
    if (goalHolds({ sim: trial })) { solving.set(sim.desc, steps); return steps; }
  }
  throw new Error('none of the room\'s solutions solves this room');
}

export default defineQuiz({
  room: 'light-well',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four of one form, "Send the beam ..., to ... ", two of them up the opening and alike in how much they say, so
      // that neither the opening named in other questions nor a more specific ending picks the right one out.
      options: [
        'Send the beam up the ceiling\'s opening, to end at its top',
        'Send the beam up the ceiling\'s opening, to go out through its top',
        'Send the beam back the way it came, to end in the lamp',
        'Send the beam round the room, to end on the wall at your back',
      ],
      answer: 0,
      witness: 'The solve: the mirror set in the cup tipped up toward the lamp and turned toward the opening\'s side, the beam goes up the opening onto the dark disc under its lid, which lights gold, and the game ends. The opening is closed at its top by the lid, so no beam leaves the room. The goal is "Light the target at the top of the light well."',
      check: { witness: solutionHere, read: ({ sim }) => (goalHolds({ sim }) && sim.lit('target') ? 0 : -1) },
    },
    {
      id: 'lamp-colour',
      kind: 'perception',
      // The lamp's colour, which no other question touches: where it stands would be half told by the others, whose
      // front and back are measured from facing it.
      text: 'What colour is the lamp?',
      options: ['Blue', 'Red', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the lamp is a short blue cylinder (accent 0 of the twilight palette, #7f9fd8) on a pale post by the left wall, its red beam running across the room over the stand.',
      check: {
        witness: [],
        read: ({ sim }) => ['blue', 'red', 'yellow', 'green'].indexOf(colourOf({ sim, body: lampOf({ sim }) })),
      },
    },
    {
      id: 'face-up-in-cup',
      kind: 'intervention',
      text: 'If you set the mirror in the cup on the stand just as it lay on the table, face up, where does the beam end?',
      options: ['At the stand, where the mirror sits', 'On the ceiling, straight above the stand', 'Across the room, as before', 'Back on the lamp it comes from'],
      answer: 0,
      witness: 'Take the mirror and set it in the cup without turning it (two actions): the glass lies just above the beam, which stops on the iron stem under the board, at the stand, and no longer crosses the room.',
      check: {
        witness: ({ sim }) => [{ take: 'mirror' }, intoCup({ sim })],
        read: ({ sim }) => {
          if (sim.seated('socket') !== 'mirror') return -1;
          const beam = lampBeam({ sim }), end = beam[beam.length - 1], stand = sim.position('stand');
          const fromStand = Math.hypot(end[0] - stand[0], end[2] - stand[2]);
          if (end[1] > 2.3) return fromStand < 0.3 ? 1 : -1;
          if (fromStand < 0.2) return 0;
          if (Math.hypot(end[0] - beam[0][0], end[2] - beam[0][2]) < 0.3) return 3;
          return end[0] - stand[0] > 2 ? 2 : -1;
        },
      },
    },
    {
      id: 'tipped-to-lamp',
      kind: 'intervention',
      text: 'If you set the mirror in the cup tipped 45 degrees, its glass toward the lamp, where does the beam end? Behind is further from where you start.',
      options: [
        'Inside the opening in the ceiling',
        'On the timber rim round the opening',
        'On the ceiling boards behind the opening',
        'On the ceiling boards in front of the opening',
      ],
      answer: [1, 2, 3],
      witness: 'Take the mirror and set it in the cup tipped three steps (45 degrees) toward the lamp (two actions): the beam goes straight up from the stand, in the lamp\'s own upright plane. In v0 it meets the rim at the opening\'s front edge, 4 cm short; in v1 the ceiling 40 cm behind the opening, which lies toward the front; in v2 the ceiling a metre in front of it, the opening far toward the back.',
      check: {
        // Turned about the room's z axis, the glass's face tips toward -x, where the lamp stands.
        witness: ({ sim }) => [{ take: 'mirror' }, intoCup({ sim, rot: [0, 0, 45] })],
        read: ({ sim }) => {
          const beam = lampBeam({ sim });
          const facing = glassFacing({ sim }), lamp = beam[0], mirror = sim.position('mirror');
          // The premise: the glass in the cup, tipped toward the lamp, and the beam turned there.
          if (sim.seated('socket') !== 'mirror' || facing[1] < 0.5 || (lamp[0] - mirror[0]) * facing[0] <= 0 || beam.length < 3) return -1;
          const end = beam[beam.length - 1], well = sim.position('well');
          const [acrossX, acrossZ] = [end[0] - well[0], end[2] - well[2]];
          const [outX, outZ] = [Math.max(0, Math.abs(acrossX) - MOUTH_HALF), Math.max(0, Math.abs(acrossZ) - MOUTH_HALF)];
          // Above the ceiling's underside within the opening's square: up inside it.
          if (end[1] > well[1] - CEILING_THICKNESS + 0.01 && outX === 0 && outZ === 0) return 0;
          if (Math.max(outX, outZ) < RIM) return 1;
          // Off the opening's front or back, not its sides; the front is where the player starts.
          if (outX >= outZ) return -1;
          return Math.sign(acrossZ) === frontSign({ sim }) ? 3 : 2;
        },
      },
    },
    {
      id: 'solved-turn',
      kind: 'hidden',
      // The turn named as seen from above, not by back and front: a guess that the opening lies further into the room
      // is right in v0 and v2, and which way of the clock that is turns on which side the lamp is on.
      text: 'When the room is solved, which way, seen from above, is the mirror\'s glass turned from facing the lamp squarely?',
      options: ['Turned clockwise', 'Turned anticlockwise', 'Not turned: square to the lamp'],
      answer: [0, 1, 0],
      witness: 'The solve (two actions: the mirror taken, and set in the cup tipped and turned): the glass faces up toward the lamp and turned toward the opening\'s side, seen from above 15 degrees clockwise (toward the back) in v0, 30 anticlockwise (toward the front) in v1 and 30 clockwise (toward the back) in v2. Facing the lamp squarely, the beam only rises in the lamp\'s upright plane, beside every opening.',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          // The turn about the upright from the way to the lamp to the way the glass faces, both seen from above:
          // positive about the room's +y (up) is anticlockwise seen from above.
          const facing = glassFacing({ sim }), lamp = lampBeam({ sim })[0], mirror = sim.position('mirror');
          const [toLampX, toLampZ] = [lamp[0] - mirror[0], lamp[2] - mirror[2]];
          const turned = (Math.atan2(toLampZ * facing[0] - toLampX * facing[2], toLampX * facing[0] + toLampZ * facing[2]) * 180) / Math.PI;
          if (Math.abs(turned) < 7.5) return 2;
          return turned > 0 ? 1 : 0;
        },
      },
    },
    {
      id: 'solved-tilt',
      kind: 'hidden',
      text: 'When the room is solved, how far is the mirror tipped from lying face up?',
      options: [
        'Not at all: it lies face up',
        'About a third of the way to upright',
        'About halfway to upright',
        'About two thirds of the way to upright',
        'All the way upright',
      ],
      answer: [2, 2, 3],
      witness: 'The solve (two actions): the glass is tipped 45 degrees from face up, three of the six steps to upright, in v0 and v1, and 60, four steps, in v2, whose opening lies furthest from the stand.',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const tipped = (Math.acos(Math.min(1, Math.max(-1, glassFacing({ sim })[1]))) * 180) / Math.PI;
          return bin({ value: tipped, edges: [7.5, 37.5, 52.5, 75] });
        },
      },
    },
  ],
});
