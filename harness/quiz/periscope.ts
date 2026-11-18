//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lamp and sight hole's quiz: a lamp shines level at a stone wall through the lowest brackets of an iron frame, and
// higher in the wall a sight hole leads into a glass tube with a disc at its far end; two mirrors stand on a wooden
// stand. The crux is that one mirror only turns the beam, at twice its tilt, and never sends it level down the tube;
// two tilted alike, one above the other, do. The versions change how high the hole is, so which pair of brackets is
// level with it, and where one mirror's beam slanting up at the wall meets it, follow the version.

import { solutionOf } from '../../src/core/builder.ts';
import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/periscope.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** The frame's sockets, lowest first, as the room names its seats: the lowest on the beam's line, the rest 10 cm apart. */
const SOCKETS = Array.from({ length: 9 }, (_, index) => `socket ${index}`);
/** Half the sight hole's breadth, as the room builds it (HOLE_HALF): 8 cm square. */
const HOLE_HALF = 0.04;

/** The seat a piece is set in, by name, as a put step at its place. */
const putIn = ({ sim, piece, seat, rot }: { sim: Sim; piece: string; seat: string; rot?: Vec3 }): SolutionStep => {
  const found = sim.desc.seats.find((candidate) => candidate.id === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return { put: piece, at: found.at, ...(rot ? { rot } : {}) };
};

/** A mirror taken from the stand, tilted so many 15 degree steps about its pins, its top toward the wall (the room's -z,
 * a negative turn about x, as the room's solution tilts it), and set in the frame's lowest brackets: two actions. */
const oneMirrorTilted = ({ steps }: { steps: number }) => ({ sim }: { sim: Sim }): SolutionStep[] => [
  { take: 'mirror 1' },
  putIn({ sim, piece: 'mirror 1', seat: SOCKETS[0], rot: [-15 * steps, 0, 0] }),
];

// Where the lamp's beam ends, after one mirror in the lowest brackets: asked of two tilts in the same words, so that
// neither marks itself.
const BEAM_END = [
  'On the wall\'s face, above the sight hole',
  'Into the sight hole',
  'On the wall\'s face, below the sight hole',
  'Over the top of the wall',
  'Up and back, over the lamp',
];
/**
 * Which of BEAM_END's options the lamp's beam shows now: where it first crosses the plane of the wall's face (its
 * front, with the iron collar), against the hole's middle (the tube's, which the room centres on it) and the wall's top;
 * or, never reaching the wall, heading back up past the lamp.
 */
function beamEndOption({ sim }: { sim: Sim }): number {
  const beam = sim.beams[0];
  if (!beam || beam.length < 2) return -1;
  const wall = sim.bounds('wall'), face = wall.max[2], top = wall.max[1];
  const holeHeight = sim.position('tube')[1];
  for (let index = 1; index < beam.length; index++) {
    const [from, to] = [beam[index - 1], beam[index]];
    if (from[2] < face || to[2] > face) continue;
    const share = (from[2] - face) / (from[2] - to[2]);
    const height = from[1] + share * (to[1] - from[1]);
    if (height >= top) return 3;
    // Gone in past the face: through the hole, wherever it then stops.
    if (to[2] < face - 0.02 && Math.abs(height - holeHeight) <= HOLE_HALF + 0.01) return 1;
    if (Math.abs(to[2] - face) > 0.02) return -1;
    if (height > holeHeight + HOLE_HALF) return 0;
    return height < holeHeight - HOLE_HALF ? 2 : -1;
  }
  const end = beam[beam.length - 1], lamp = beam[0];
  return end[2] > lamp[2] && end[1] > lamp[1] + 0.5 ? 4 : -1;
}

/** The moves that solve this room: of the room's own solutions, one for each height of the hole, the one that lights
 * the target here, played on a fresh room (four actions: each mirror taken, and set in the frame tilted). */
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

/** The hue (degrees) and lightness (0 to 1) of a colour like '#5f8fb0'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

/** How far a mirror's plate is tilted from upright, in degrees: its own up from the vertical. */
const tiltOf = ({ sim, piece }: { sim: Sim; piece: string }): number => {
  const up = rotate(sim.rotation(piece), [0, 1, 0]);
  return (Math.acos(Math.min(1, Math.max(-1, up[1]))) * 180) / Math.PI;
};

export default defineQuiz({
  room: 'periscope',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four of one form, "Send the beam ..., to ...", two of them down the tube behind the sight hole and alike in how
      // much they say, so that neither the hole named in other questions nor a target-like disc picks the right one
      // out; and none of them near the collar round the hole, which reads as a near miss. Two ways (the tube, the
      // frame) by two ends (to stop, to pass out), each word in two options, so that no word the options share most
      // points to the right one, as "to stop" in three of them would. The disc closing the tube's far
      // end shows past the wall's right end in the first view.
      options: [
        'Send the beam down the glass tube, to stop at its far end',
        'Send the beam down the glass tube, to pass out of its far end',
        'Send the beam up the iron frame, to stop on its top bar',
        'Send the beam up the iron frame, to pass out over its top',
      ],
      answer: 0,
      witness: 'The solve: a mirror tilted three steps in the lowest brackets sends the beam straight up the frame, and the other, tilted alike in the brackets level with the hole, sends it on level through the hole and down the tube onto the disc that closes its far end, which lights, and the game ends. The goal is "Light the target at the end of the tube."',
      check: { witness: solutionHere, read: ({ sim }) => (goalHolds({ sim }) && sim.lit('target') ? 0 : -1) },
    },
    {
      id: 'lamp-colour',
      kind: 'perception',
      text: 'What colour is the lamp?',
      options: ['Blue', 'Red', 'Black', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the lamp, a blue drum on a pale post at the front left, its red beam running to the wall (the palette\'s first accent, #5f8fb0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const lamp = sim.desc.bodies.find((body) => body.id === 'lamp')!;
          const drum = lamp.parts.find((piece) => piece.shape.kind === 'cylinder');
          if (!drum || drum.color === undefined) return -1;
          const { hue, lightness } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: drum.color }) });
          if (lightness < 0.2) return 2;
          if (hue >= 180 && hue <= 250) return 0;
          if (hue < 20 || hue > 340) return 1;
          return hue >= 35 && hue <= 60 ? 3 : -1;
        },
      },
    },
    {
      id: 'five-steps',
      kind: 'intervention',
      text: 'If you tilt a mirror five steps, its top toward the wall, and set it in the iron frame\'s lowest brackets, where does the beam end?',
      options: BEAM_END,
      answer: [0, 1, 2],
      witness: 'Take a mirror, tilt it five steps (75 degrees) facing the wall, and set it in the lowest brackets (two actions): the beam leaves it 30 degrees up toward the wall and meets the wall\'s plane 47.5 cm over the lamp\'s line. In v0 that is on the face 19 cm over the hole\'s middle; in v1 it goes into the hole and stops on its sides 8 cm in, the disc dark (the tube takes only a level beam); in v2 it is on the face 21 cm under the hole\'s middle.',
      check: { witness: oneMirrorTilted({ steps: 5 }), read: beamEndOption },
    },
    {
      id: 'four-steps',
      kind: 'intervention',
      text: 'If you tilt a mirror four steps, its top toward the wall, and set it in the iron frame\'s lowest brackets, where does the beam end?',
      options: BEAM_END,
      answer: 3,
      witness: 'Take a mirror, tilt it four steps (60 degrees) facing the wall, and set it in the lowest brackets (two actions): the beam leaves it 60 degrees up toward the wall, crosses the wall\'s plane 40 cm over its top, and ends on the ceiling beyond it, in every version.',
      check: { witness: oneMirrorTilted({ steps: 4 }), read: beamEndOption },
    },
    {
      id: 'level-brackets',
      kind: 'hidden',
      text: 'Which pair of brackets on the iron frame is level with the sight hole, counting the lowest pair as the first?',
      options: ['The fourth', 'The fifth', 'The sixth', 'The seventh', 'The eighth'],
      answer: [0, 2, 4],
      witness: 'The solve (four actions): the second mirror, tilted alike over the first, sends the beam level from its brackets, through the hole and onto the disc only from the pair level with the hole: the fourth from the lowest in v0, the sixth in v1, the eighth in v2. A pair off, its level beam meets the wall\'s face 10 cm above or below the hole, plain beside the collar. From in front the sight line over the frame makes the hole look a pair or more higher; from beside the frame it lines up.',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!sim.lit('target')) return -1;
          // The higher of the two mirrors' sockets: the one that sent the beam level through the hole.
          const held = SOCKETS.flatMap((socket, index) => (index > 0 && sim.seated(socket) ? [index] : []));
          if (held.length !== 1) return -1;
          const option = held[0] - 3;
          return option >= 0 && option < 5 ? option : -1;
        },
      },
    },
    {
      id: 'back-on-stand',
      kind: 'hidden',
      text: 'If you tilt a mirror in hand, then set it back in its place on the wooden stand, what happens?',
      // All four of one form and about one length. A slot that holds a plate upright could as well refuse a tilted one
      // as stand it up again, so neither that nor the frame's brackets keeping a tilt (as the other questions' premises
      // suggest) picks the right one out.
      options: [
        'It goes in, and stands upright as at first',
        'It goes in, and stays at the tilt you gave it',
        'It will not go in until you tilt it back upright',
        'It goes in, then tips over to lie flat',
      ],
      answer: 0,
      witness: 'Take a mirror, tilt it three steps and set it back in its place on the stand (two actions): it goes in and stands upright again, as it first stood, where the frame\'s brackets keep a mirror at the tilt it is carried at.',
      check: {
        tolerant: true,
        witness: ({ sim }) => [{ take: 'mirror 1' }, putIn({ sim, piece: 'mirror 1', seat: 'rack 1', rot: [-45, 0, 0] })],
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === 'mirror 1' ? 2 : -1;
          if (sim.seated('rack 1') !== 'mirror 1') return -1;
          const tilt = tiltOf({ sim, piece: 'mirror 1' });
          if (tilt < 7.5) return 0;
          if (tilt > 30 && tilt < 60) return 1;
          return tilt > 75 ? 3 : -1;
        },
      },
    },
  ],
});
