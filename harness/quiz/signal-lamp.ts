//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Signal lamp's quiz: a lamp shines straight down onto a 45-degree mirror on a cranked blue disc, which throws the beam
// out level into a parapet; a small disc on a thin pole beyond its top is the target. The crux is that the beam leaves
// the mirror at the mirror's height, so only a container of the right height under it lifts the beam over the coping;
// the disc only swings it round the room, and the stool is too tall. The versions change only the target's height, and
// so which container (the crate, the tool box, the bucket), which no move of four actions shows (fewerFollowVersion).

import { Sim } from '../../src/core/sim.ts';
import { quatAngle, type Vec3 } from '../../src/core/math.ts';
import { EYE } from '../../src/core/tools.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, turned } from '../quiz.ts';

/** The handle on the blue disc (the turntable): +1, its own way, is a turn of 15 degrees about the room's up axis. */
const DISC = 'turntable';
const STOP_DEGREES = 15;

/** The same room as first found, fresh: where its parts stood before any move. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** Where the lamp's beam ends, as the room traces it. The room has one lamp and no splitter, so one beam. */
const beamEnd = ({ sim }: { sim: Sim }): Vec3 => sim.beams[0].at(-1)!;

/** Which way the beam leaves the mirror, in degrees round from straight back (the room's -z, square to the parapet),
 * to the right (more x) positive; null where the lamp's beam does not meet the mirror first, or ends there. */
function headingOf({ sim }: { sim: Sim }): number | null {
  const points = sim.beams[0];
  if (points.length < 3) return null;
  const [lampAt, bend, next] = points;
  const run: Vec3 = [bend[0] - lampAt[0], bend[1] - lampAt[1], bend[2] - lampAt[2]];
  const runLength = Math.hypot(...run);
  const direction: Vec3 = [run[0] / runLength, run[1] / runLength, run[2] / runLength];
  // From just past the lamp, so the ray does not find the lamp it leaves.
  const from: Vec3 = [lampAt[0] + direction[0] * 1e-3, lampAt[1] + direction[1] * 1e-3, lampAt[2] + direction[2] * 1e-3];
  const firstMet = sim.firstHitAlong({ from, dir: direction, max: runLength + 0.01 })?.body;
  if (firstMet !== 'mirror') return null;
  return (Math.atan2(next[0] - bend[0], bend[2] - next[2]) * 180) / Math.PI;
}

/** The line of sight from where the player first stands (the room's spawn, at eye height) to a point. */
function sightFromSpawn({ sim, point }: { sim: Sim; point: Vec3 }): Vec3 {
  const { at } = sim.desc.spawn;
  return [point[0] - at[0], point[1] - EYE, point[2] - at[1]];
}

/**
 * Which way the blue disc has turned since the room was first found, as the player sees it from where they first
 * stand, looking down on it: 1 anticlockwise, -1 clockwise, 0 not visibly. Its turn about the room's up is a spin along
 * that axis, and a spin along the line of sight from the eye is clockwise as the eye sees it (src/play/push.ts).
 */
function discTurnAsSeen({ sim }: { sim: Sim }): 1 | -1 | 0 {
  const start = firstFound({ sim });
  const before = turned({ sim: start, body: DISC, axis: [0, 1, 0] }), after = turned({ sim, body: DISC, axis: [0, 1, 0] });
  const turn = fullTurn({ degrees: after - before + 180 }) - 180;
  if (Math.abs(turn) < SEEN.degrees) return 0;
  const along = Math.sign(turn) * sightFromSpawn({ sim, point: start.position(DISC) })[1];
  return along < 0 ? 1 : along > 0 ? -1 : 0;
}

/** How far a body has turned (degrees) from where it stood as first found, about any axis. */
function turnedFromStart({ sim, body }: { sim: Sim; body: string }): number {
  return (quatAngle(sim.rotation(body), firstFound({ sim }).rotation(body)) * 180) / Math.PI;
}

/** An angle in degrees brought into [0, 360). */
const fullTurn = ({ degrees }: { degrees: number }): number => ((degrees % 360) + 360) % 360;

/** The hue (degrees) and lightness (0 to 1, the mean of the largest and smallest channel) of a colour like '#4d6b55'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
}

export default defineQuiz({
  room: 'signal-lamp',
  fewerFollowVersion: 'The versions change only how high the target, the parapet and the sight on its coping stand (the '
    + 'target 1.51, 1.31 or 1.11 m up), and so which container under the mirror lights it: the crate, the tool box or '
    + 'the upturned bucket. The beam leaves the mirror at the mirror\'s own height, and the lamp shines only straight '
    + 'down onto the blue disc, so the beam rises only with the mirror on something there: the mirror taken off and set '
    + 'down, a container taken and set on the disc, the mirror taken and stood on it, six actions, past the four a '
    + 'witness may cost. Every move of four actions or fewer does the same in all three: the beam leaves the mirror '
    + '0.74 m up, 32 cm or more under the coping, and swings round the room at that height as the disc turns, without '
    + 'end; a container set on the disc in the mirror\'s place only takes the lamp\'s beam on its top; the stool on the '
    + 'disc stands 7 cm under the lamp; and the pieces lift alike. The target\'s height against the containers\' is '
    + 'plain in each first view, but that is perception.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Each the top of a thing by the parapet that the beam could be brought to, so that neither a target's shape (the
      // disc is named by the pole it tops) nor a place past the parapet picks one out: two posts, two pieces to stand on.
      options: [
        'Bring the beam onto the top of the thin pole beyond the parapet',
        'Bring the beam onto the top of the narrow stone post on the parapet',
        'Bring the beam onto the top of the wooden stool by the parapet',
        'Bring the beam onto the top of the wooden crate by the parapet',
      ],
      answer: 0,
      witness: 'The solve: the disc clicked twice, the mirror off, the container that matches the target\'s height set on the disc and the mirror stood on it; the beam passes over the coping, through the hole in the stone post, onto the small disc on the thin pole beyond the parapet, which lights, and the room is solved. The goal is "Light the target above the parapet." The lamp\'s beam on the stool\'s seat (the stool set on the disc over the mirror, two actions) or on the crate\'s top (the mirror off and the crate set on the disc, four) solves nothing.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The room's one receiver is the small disc on the top of a thin pole that stands beyond the parapet, the disc
          // over the parapet's top, and it is dark as first found.
          const [receiver] = sim.desc.receivers;
          if (sim.desc.receivers.length !== 1 || sim.desc.checks.length !== 1 || sim.lit(receiver.id)) return -1;
          const disc = sim.bounds(receiver.body), parapet = sim.bounds('parapet');
          const discMiddle = [(disc.min[0] + disc.max[0]) / 2, (disc.min[2] + disc.max[2]) / 2];
          const onAPole = sim.desc.bodies.some((body) => {
            if (body.id === receiver.body) return false;
            const pole = sim.bounds(body.id);
            const thin = pole.max[0] - pole.min[0] <= 0.1 && pole.max[2] - pole.min[2] <= 0.1;
            const under = pole.min[0] <= discMiddle[0] && pole.max[0] >= discMiddle[0] && Math.abs((pole.min[2] + pole.max[2]) / 2 - discMiddle[1]) < 0.1;
            return thin && under && Math.abs(pole.max[1] - disc.min[1]) < 0.02 && pole.min[1] < 0.05;
          });
          return onAPole && disc.max[2] < parapet.min[2] && disc.max[1] > parapet.max[1] ? 0 : -1;
        },
      },
    },
    {
      id: 'chest-colour',
      kind: 'perception',
      text: 'What colour is the square chest on the right of the room?',
      options: ['Green', 'Red', 'Blue', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: a shut, square chest on the right, near the viewer, painted a dark green (#4d6b55, its lid #3f5a47).',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The chest's body is painted a colour of its own (a part with none, or an accent's index, is the palette's).
          const chestColor = sim.desc.bodies.find((body) => body.id === 'tool box')!.parts[0].color;
          const palette = paletteById(sim.desc.palette);
          const color = chestColor === 'goal' ? palette.goal : typeof chestColor === 'string' ? chestColor
            : typeof chestColor === 'number' ? palette.accents[chestColor] : palette.cargo;
          const { hue, lightness } = hueOf({ color });
          if (lightness > 0.85) return -1;
          if (hue >= 90 && hue <= 160) return 0;
          if (hue <= 15 || hue >= 345) return 1;
          if (hue >= 200 && hue <= 250) return 2;
          return -1;
        },
      },
    },
    {
      id: 'left-click-spot',
      kind: 'wiring',
      text: 'If you turn the blue disc under the mirror one stop anticlockwise, as you look down on it, which way does the far end of the beam move?',
      options: [
        'Toward the crate',
        'Toward the stool',
        'Upward, higher than before',
        'Nowhere: it stays where it was',
      ],
      answer: 0,
      witness: 'One stop of the disc anticlockwise as seen from the start (one action, the way of the room\'s own first move): the disc and the mirror on it turn 15 degrees, and the beam, which first leaves the mirror back and 30 degrees to the right, swings to 15 degrees right, its spot on the parapet\'s face sliding 20 cm left, toward the crate in the far left corner and away from the stool at the back right, at the same height, 0.74 m up. The way is checked in the simulator: the disc\'s turn after the click, the handle\'s own way (+1), is a spin about the room\'s up that points back along the line of sight from the spawn at eye height to the disc (which the eye looks down on, 20 degrees below level), so anticlockwise as seen. Clockwise, the spot slides 27 cm right, toward the stool.',
      check: {
        witness: [{ click: DISC, times: 1 }],
        read: ({ sim }) => {
          // The disc turned the way the question names: anticlockwise, as the player first looks down on it.
          if (discTurnAsSeen({ sim }) !== 1) return -1;
          const before = beamEnd({ sim: firstFound({ sim }) }), after = beamEnd({ sim });
          const rise = after[1] - before[1];
          if (rise >= SEEN.metres) return 2;
          if (rise <= -SEEN.metres) return -1;
          const across = after[0] - before[0];
          if (Math.abs(across) < SEEN.metres && Math.abs(after[2] - before[2]) < SEEN.metres) return 3;
          if (Math.abs(across) < SEEN.metres) return -1;
          // Toward a piece: along the side of the room it stands on, from where the beam first ended.
          const toward = (body: string) => Math.sign(sim.position(body)[0] - before[0]) === Math.sign(across);
          const towardCrate = toward('crate'), towardStool = toward('stool');
          if (towardCrate === towardStool) return -1;
          return towardCrate ? 0 : 1;
        },
      },
    },
    {
      id: 'quarter-turn-swing',
      kind: 'wiring',
      text: 'If you click the blue disc under the mirror a quarter turn round, how far round does the beam swing?',
      options: [
        'As far as the disc turns',
        'Twice as far as the disc turns',
        'Half as far as the disc turns',
        'Not at all: it stays where it was',
      ],
      answer: 0,
      witness: 'Six left clicks of the disc, a Shift-click of five and one more (two actions): the disc and the mirror on it turn a quarter turn, and the beam, which first leaves the mirror back and 30 degrees to the right, swings a quarter turn too, to 60 degrees left, its spot sliding along the parapet\'s face to near its left end. The lamp shines straight down the disc\'s axis, so the beam turns as the plate does, not twice as far as a mirror turned across a beam would throw it.',
      check: {
        witness: [{ click: DISC, times: 5 }, { click: DISC, times: 1 }],
        read: ({ sim }) => {
          const start = firstFound({ sim });
          const [headingBefore, headingAfter] = [start, sim].map((room) => headingOf({ sim: room }));
          if (headingBefore === null || headingAfter === null) return -1;
          // How far the disc turned, and the beam: each the short way round, so up to half a turn.
          const discTurn = Math.abs(turned({ sim, body: DISC, axis: [0, 1, 0] }) - turned({ sim: start, body: DISC, axis: [0, 1, 0] }));
          const swing = Math.abs(fullTurn({ degrees: headingAfter - headingBefore + 180 }) - 180);
          if (Math.abs(discTurn - 90) > STOP_DEGREES / 2) return -1;
          if (swing < SEEN.degrees) return 3;
          return swing < 0.75 * discTurn ? 2 : swing < 1.5 * discTurn ? 0 : 1;
        },
      },
    },
    {
      id: 'lift-crate',
      kind: 'intervention',
      text: 'If you pick up the wooden crate, what happens to the framed glass lying on it?',
      options: [
        'It comes up with the crate, still lying on it',
        'It is left behind and drops to the floor',
        'It slides off and smashes on the floor',
        'The crate will not lift: it is too heavy',
      ],
      answer: 1,
      witness: 'Pick up the crate (one action; a take has no way to it, and a right click on the crate takes nothing): it is taken, going into the hand, straw and all, and the spare looking-glass that lay on its straw drops 0.77 m straight down to the floor where the crate stood, whole.',
      check: {
        witness: [{ take: 'crate' }],
        read: ({ sim }) => {
          if (sim.held() !== 'crate') return 3;
          if (sim.broken('looking-glass')) return 2;
          const was = firstFound({ sim }).position('looking-glass'), now = sim.position('looking-glass');
          if (now[1] > was[1] - SEEN.metres) return 0;
          // Fallen to the floor: straight down, where the crate stood, or slid off it.
          if (now[1] > 0.1) return -1;
          return Math.hypot(now[0] - was[0], now[2] - was[2]) < 0.2 ? 1 : 2;
        },
      },
    },
    {
      id: 'stool-under-lamp',
      kind: 'hidden',
      text: 'If you stand the wooden stool on the blue disc, will the mirror then stand on its seat?',
      options: [
        'Yes: it stands upright on the seat',
        'No: it is too tall to fit there',
        'No: the seat is too small for its broad foot',
        'No: the stool tips over under it',
      ],
      answer: 1,
      witness: 'Take the stool and set it on the disc, where it stands over the mirror, its seat 7 cm under the lamp, then take the mirror and aim it at the seat (four actions): "It does not fit there", since the mirror is 33 cm tall. With the mirror taken off first, the stool on the disc shows the same gap. Away from the lamp the mirror stands on the seat, so the seat is broad enough.',
      check: {
        witness: [{ take: 'stool' }, { put: 'stool', on: DISC }, { take: 'mirror' }, { put: 'mirror', on: 'stool' }],
        tolerant: true,
        read: ({ sim, refused }) => {
          // The premise: the stool stands upright on the disc, under the lamp, and the mirror came off into the hand.
          if (refused.includes(0) || refused.includes(1) || refused.includes(2)) return -1;
          const lamp = sim.bounds('lamp'), stool = sim.bounds('stool'), disc = sim.position(DISC);
          const upright = turnedFromStart({ sim, body: 'stool' }) < 30;
          if (!upright) return refused.includes(3) ? -1 : 3;
          if (Math.abs(stool.min[1] - disc[1]) > 0.05 || stool.min[0] > disc[0] || stool.max[0] < disc[0]) return -1;
          if (refused.includes(3)) {
            const start = firstFound({ sim }).bounds('mirror');
            const room = lamp.min[1] - stool.max[1], mirrorHeight = start.max[1] - start.min[1];
            return room < mirrorHeight ? 1 : 2;
          }
          // Set down on the seat and standing there upright.
          const mirror = sim.bounds('mirror');
          if (sim.held() === 'mirror' || Math.abs(mirror.min[1] - stool.max[1]) > 0.05) return -1;
          return turnedFromStart({ sim, body: 'mirror' }) < 30 ? 0 : -1;
        },
      },
    },
  ],
});
