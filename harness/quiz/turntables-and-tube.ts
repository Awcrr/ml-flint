//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Turntables and tube's quiz: a lamp, two mirrors on cranked turntables, and a disc closing the far end of a long tube.
// The crux is that a mirror is a piece of its own: no setting of the turntables sends the beam straight down the tube,
// but the mirror the beam reaches second, lifted off and set down where the beam crosses the tube's line, does. The
// versions mirror the room (v1: the lamp before the right turntable) or move the right turntable nearer the mouth (v2),
// so whether a turn of the right turntable takes the beam off the left mirror, and where a one-stop turn of either
// sends the beam, follow the version.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import room from '../../src/rooms/turntables-and-tube.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

/** What the lamp's beam meets, in order: at each bend and at its end, the body there (null for a wall, the floor or the
 * ceiling), and where. The room has one lamp and no splitter, so one beam. */
function beamMeets({ sim }: { sim: Sim }): { body: string | null; at: Vec3 }[] {
  const path = sim.beams[0];
  const met: { body: string | null; at: Vec3 }[] = [];
  for (let index = 0; index + 1 < path.length; index++) {
    const from = path[index], to = path[index + 1];
    const run = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const runLength = Math.hypot(run[0], run[1], run[2]);
    const dir: Vec3 = [run[0] / runLength, run[1] / runLength, run[2] / runLength];
    // From just past the bend, so the ray does not find the mirror it leaves.
    const start: Vec3 = [from[0] + dir[0] * 1e-3, from[1] + dir[1] * 1e-3, from[2] + dir[2] * 1e-3];
    const hit = sim.firstHitAlong({ from: start, dir, max: runLength + 0.01 });
    met.push({ body: hit?.body ?? null, at: [to[0], to[1], to[2]] });
  }
  return met;
}

/** Where the beam meets a body (its first bend there), or null where it meets it nowhere. */
const meetingOn = ({ sim, body }: { sim: Sim; body: string }): Vec3 | null =>
  beamMeets({ sim }).find((met) => met.body === body)?.at ?? null;

/** What the beam does at a mirror in a room whose other turntable has been turned, against the room as first found:
 * meets it where it did (within 3 cm, SEEN), meets it 6 cm or more from there, or misses it. In every version the spot
 * either stays put to the millimetre or the beam misses the plate by far more than its width. */
function atMirror({ sim, mirror }: { sim: Sim; mirror: string }): number {
  const now = meetingOn({ sim, body: mirror });
  if (!now) return 2;
  const before = meetingOn({ sim: atStart({ sim: new Sim(sim.desc) }), body: mirror });
  if (!before) return -1;
  const moved = Math.hypot(now[0] - before[0], now[1] - before[1], now[2] - before[2]);
  if (moved < SEEN.metres) return 0;
  return moved >= 2 * SEEN.metres ? 1 : -1;
}

// Where the beam ends, as a frame shows it: on a wall of the room to one side of the tube or the other, on the outside
// of the tube, or inside it, on a wall of its bore. Asked of a turn of each turntable in the same words, so that neither
// question's options mark it.
const ENDS = [
  'On a wall of the room, left of the tube',
  'On a wall of the room, right of the tube',
  'On the outside of one of the tube\'s walls',
  'On the inside of one of the tube\'s walls',
];
/** The tube's bore, 26 cm across between walls 3 cm thick, on the room's middle line (x = 0): a beam ending within the
 * bore's half width and half a wall is inside the tube, one ending further out is on its outside. */
const BORE_HALF = 0.13, WALL = 0.03;
/** Which of ENDS the beam's end is, or -1 where it ends on anything else (a mirror, the lamp, the disc). */
function endOption({ sim }: { sim: Sim }): number {
  if (sim.lit('target')) return -1;
  const end = beamMeets({ sim }).at(-1);
  if (!end) return -1;
  const tube = sim.position('tube');
  if (end.body === 'tube') return Math.abs(end.at[0] - tube[0]) < BORE_HALF + WALL / 2 ? 3 : 2;
  if (end.body !== null) return -1;
  // A wall of the room: the back wall or a side wall, as half the room's width and depth (the floor and ceiling are not
  // at beam height).
  const halfWidth = sim.desc.size[0] / 2, halfDepth = sim.desc.size[2] / 2;
  const onWall = Math.abs(end.at[0]) >= halfWidth - 0.05 || Math.abs(end.at[2]) >= halfDepth - 0.05;
  if (!onWall) return -1;
  if (end.at[0] < tube[0] - 0.3) return 0;
  return end.at[0] > tube[0] + 0.3 ? 1 : -1;
}

/** How far a turntable has turned over a witness, in degrees about the vertical, anticlockwise seen from above positive
 * (right-handed about +y): from the room as first found. */
const turnOf = ({ sim, turntable }: { sim: Sim; turntable: string }): number => {
  const start = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: turntable, axis: [0, 1, 0] });
  return turned({ sim, body: turntable, axis: [0, 1, 0] }) - start;
};

/** Where the beam ends after one stop's turn of a turntable, as ENDS bins it, so long as it turned one stop (15
 * degrees) the way asked. */
const endAfterTurn = ({ sim, turntable, way }: { sim: Sim; turntable: string; way: 1 | -1 }): number => {
  const turn = turnOf({ sim, turntable }) * way;
  return turn > 7 && turn < 23 ? endOption({ sim }) : -1;
};

/** The moves that solve this room: of the room's own solutions, one for each version, the one that lights the disc
 * here, played on a fresh room. */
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

/** The hue (degrees) and lightness (0 to 1) of a colour like '#c85f52'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
}

export default defineQuiz({
  room: 'turntables-and-tube',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every one down the tube, so that the tube picks none out, and each to an end a beam puzzle sets: a spot at the
      // tube's end or on the wall beyond it, the lamp it came from, out through the lid. The disc is named in none, so
      // that a target at the end of a channel is not one option's alone.
      options: [
        'Send the beam down the tube, to stop at its far end',
        'Send the beam down the tube, to stop on the wall beyond it',
        'Send the beam down the tube, to shine up out of its glass lid',
        'Send the beam down the tube and back, to stop in the lamp',
      ],
      answer: 0,
      witness: 'The solve (two actions): the mirror the beam reaches second lifted off its turntable, turned a stop or two and set down on the floor where the beam crosses the tube\'s line; the beam runs straight down the tube and stops on the disc closing its far end, which lights, and the room is solved. The goal is "Light the target at the end of the tube." The beam cannot pass out of the far end onto the wall beyond (the disc closes it) nor rise to the lid (the mirrors turn only about the upright).',
      check: { witness: solutionHere, read: ({ sim }) => (goalHolds({ sim }) && sim.lit('target') ? 0 : -1) },
    },
    {
      id: 'turntable-colour',
      kind: 'perception',
      text: 'What colour are the two turntables on the floor?',
      options: ['Red', 'Blue', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: two round turntables on cream plinths, each with a crank on a short post, both red (the orchard palette\'s worked colour, #c85f52).',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The turntable's disc is given no colour of its own, so it is drawn in the palette's colour for worked parts.
          const disc = sim.desc.bodies.find((body) => body.id === 'left turntable')!;
          const color = disc.parts[0].color === undefined && disc.role === 'worked' ? paletteById(sim.desc.palette).worked : null;
          if (color === null) return -1;
          const { hue } = hueOf({ color });
          if (hue <= 20 || hue >= 340) return 0;
          if (hue >= 190 && hue <= 250) return 1;
          if (hue >= 90 && hue <= 160) return 2;
          return hue >= 40 && hue <= 65 ? 3 : -1;
        },
      },
    },
    {
      id: 'right-turn-at-left-mirror',
      kind: 'wiring',
      text: 'If you turn the right turntable one stop either way, what does the beam do at the mirror on the left turntable?',
      // Whether the right turntable drives the beam the left mirror gets: not if the lamp feeds the left one first, and
      // if it feeds the right, whether a stop takes the beam off or only along the plate is what the room's sizes decide.
      // Asked of the right turntable's turn, not the left's, so that its words do not say the beam runs from the left
      // mirror to the right, the order that, with school optics, would give away v0's answers to the two turns.
      options: [
        'It meets that mirror where it did before',
        'It meets that mirror, but somewhere else on it',
        'It no longer meets that mirror at all',
      ],
      answer: [0, 2, 0],
      witness: 'One click on the right turntable, either way (one action; the read tries the other way too, on a fresh room: a reset and a click more). v0 and v2: the lamp shines on the left mirror first, and turning the right one, which the beam reaches second, leaves the beam on the left mirror just where it was. v1, the room in a mirror: the lamp shines on the right mirror, and a stop swings the beam it sends across 30 degrees, off the left mirror altogether. Both ways give the same.',
      check: {
        witness: [{ click: 'right turntable', times: 1 }],
        read: ({ sim }) => {
          const otherWay = atStart({ sim: new Sim(sim.desc) });
          play({ sim: otherWay, steps: [{ click: 'right turntable', times: -1 }] });
          const outcomes = [sim, otherWay].map((turnedRoom) => atMirror({ sim: turnedRoom, mirror: 'left mirror' }));
          return outcomes[0] === outcomes[1] ? outcomes[0] : -1;
        },
      },
    },
    {
      id: 'left-anticlockwise',
      kind: 'intervention',
      text: 'If you turn the left turntable one stop anticlockwise, seen from above, where does the beam end?',
      options: ENDS,
      answer: [1, 0, 3],
      witness: 'One click on the left turntable, anticlockwise seen from above (one action; a left click from where the player starts in v0 and v2, a right click in v1). v0: the left mirror, fed by the lamp, slants the beam back across the front of the tube, behind the right turntable, onto the right wall near its back corner. v1: the left mirror, the second, runs the beam straight back beside the tube, 0.75 m off, onto the back wall left of it. v2: the left mirror throws the beam into the tube\'s mouth from the left, onto the inside of its right wall.',
      check: {
        witness: [{ click: 'left turntable', times: 1 }],
        read: ({ sim }) => endAfterTurn({ sim, turntable: 'left turntable', way: 1 }),
      },
    },
    {
      id: 'right-clockwise',
      kind: 'intervention',
      text: 'If you turn the right turntable one stop clockwise, seen from above, where does the beam end?',
      options: ENDS,
      answer: [1, 0, 2],
      witness: 'One click on the right turntable, clockwise seen from above (one action; a right click from where the player starts in v0 and v2, a left click in v1). v0: the right mirror, the second, runs the beam straight back beside the tube, 0.58 m off, onto the back wall right of it (the header\'s near miss). v1: the right mirror, fed by the lamp, slants the beam back across the front of the tube onto the left wall. v2: the right mirror, a third of a metre before the mouth, throws the beam back onto the outside of the tube\'s right wall, 35 cm behind the mouth.',
      check: {
        witness: [{ click: 'right turntable', times: -1 }],
        read: ({ sim }) => endAfterTurn({ sim, turntable: 'right turntable', way: -1 }),
      },
    },
    {
      id: 'right-mirror-click',
      kind: 'hidden',
      text: 'What does one click on the mirror on the right turntable do?',
      // Two that take a piece and two that turn one, so that the piece taken is not the one odd option.
      options: [
        'It lifts the mirror, stand and all, off the turntable',
        'It lifts the turntable, mirror and all, off its plinth',
        'It turns the turntable one stop, the mirror with it',
        'It turns the mirror one stop, the turntable staying still',
      ],
      answer: 0,
      witness: 'Click the right mirror\'s plate, pole or foot (one action, a take): the mirror on its stand is a piece of its own, in a socket on the turntable, and comes away into the hand (no longer drawn, a pale copy where it would land); the turntable stays where it was, and the beam it was turning runs straight on (to the right wall in v0 and v2, to the back wall in v1). The turntable is hinged to its plinth and never lifts. The same wherever on the mirror the click lands: the read checks that the mirror carries no handle, so no spot on it works the turntable either way (its crank is on its own post). The crux: set down where the beam crosses the tube\'s line, the mirror lights the disc.',
      check: {
        witness: [{ take: 'right mirror' }],
        read: ({ sim, motion }) => {
          // A click on a piece that carries no handle takes it, whatever spot it lands on; one that carried a handle
          // could work a part instead, one way or the other by the spot.
          if (sim.handlesOn('right mirror').length > 0) return -1;
          if (sim.held() === 'right mirror') return 0;
          if (sim.held() === 'right turntable') return 1;
          if (Math.abs(turnOf({ sim, turntable: 'right turntable' })) > 5) return 2;
          return motion.get('right mirror')!.degrees > 5 ? 3 : -1;
        },
      },
    },
  ],
});
