//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Twin mirror's quiz: a lamp's beam crosses to a mirror on the right stand, back to a box-like mirror on the left stand
// (two plates in a V, its back to the player) and on to a screen on the right wall, where a pink tube set at a slant
// leads to a target behind it. The crux is that the V turns the beam through a fixed angle however it is turned, so the
// left stand only slides the beam along, square-on, and the slant has to come from the right stand. The room has one
// version, so no answer follows the version.

import { quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { solutionOf } from '../../src/core/builder.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import room from '../../src/rooms/twin-mirror.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** The two clicked mirrors, by the room's names for their bodies and handles: the right stand's, which the lamp's beam
 * meets first, and the left stand's, the V of two plates that sends it on to the screen. */
const RIGHT = 'plain mirror';
const LEFT = 'twin mirror';
const TARGET = 'target';

/** A fresh room as first found, beside the one a check has played on. */
const fresh = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** A fresh room with some moves played on it. */
const after = ({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): Sim => {
  const trial = fresh({ sim });
  play({ sim: trial, steps });
  return trial;
};

/** The lamp's beam as the room traces it now, from the lamp to where it ends. The room has one lamp and no splitter. */
function beam({ sim }: { sim: Sim }): Vec3[] {
  if (sim.desc.emitters.length !== 1 || sim.beams.length !== 1) throw new Error('expected one lamp and one beam');
  return sim.beams[0];
}

/** Which way a stretch of beam runs, seen from above: degrees from the room's +x (into the right wall, square to the
 * screen) toward +z. */
const heading = ({ from, to }: { from: Vec3; to: Vec3 }): number => (Math.atan2(to[2] - from[2], to[0] - from[0]) * 180) / Math.PI;

/** How far apart two headings are, in degrees, the short way round. */
const apart = ({ first, second }: { first: number; second: number }): number => Math.abs((((first - second) % 360) + 540) % 360 - 180);

/** What a stretch of the beam runs into at its far end, by its index along the beam (1 for the stretch from the lamp):
 * the body there, or null for the room's walls. */
function stretchMeets({ sim, index }: { sim: Sim; index: number }): string | null {
  const path = beam({ sim });
  const from = path[index - 1], to = path[index];
  const run = sub(to, from), runLength = Math.hypot(...run);
  const dir: Vec3 = [run[0] / runLength, run[1] / runLength, run[2] / runLength];
  // From 2 cm short of its end, so the ray finds what the stretch ends on and not the mirror it leaves.
  const short = Math.min(0.02, runLength / 2);
  const hit = sim.firstHitAlong({ from: sub(to, [dir[0] * short, dir[1] * short, dir[2] * short]), dir, max: short + 0.03 });
  return hit?.body ?? null;
}

/** What the beam ends on: the body its last stretch runs into, or null for the room's walls. */
const endsOn = ({ sim }: { sim: Sim }): string | null => stretchMeets({ sim, index: beam({ sim }).length - 1 });

/** The screen on the right wall: the fixed body thin across the room's width and a metre or so along it. */
function screenOf({ sim }: { sim: Sim }): string {
  const found = sim.desc.bodies.filter((body) => {
    if (!body.fixed) return false;
    const { min, max } = sim.bounds(body.id);
    return max[0] - min[0] < 0.05 && max[2] - min[2] > 0.8;
  });
  if (found.length !== 1) throw new Error('no one screen');
  return found[0].id;
}

/** The tube through the screen: the fixed body with a glass lid (a clear part). */
function tubeOf({ sim }: { sim: Sim }) {
  const found = sim.desc.bodies.filter((body) => body.fixed && body.parts.some((piece) => piece.clear));
  if (found.length !== 1) throw new Error('no one tube');
  return found[0];
}

/**
 * The tube's frame: from the room to the tube's own coordinates (its bore along x), how long the bore is, how far its
 * inner faces stand from its middle across (z) and up (y), and where along x its open end is: the end away from the
 * target behind the screen.
 */
function tubeFrame({ sim }: { sim: Sim }) {
  const tube = tubeOf({ sim });
  const boxes = tube.parts.flatMap((piece) => (piece.shape.kind === 'box' ? [{ size: piece.shape.size, at: piece.at }] : []));
  const bore = Math.max(...boxes.map((box) => box.size[0]));
  // The inner faces: the side walls stand out across the tube's z, the floor and lid across its y.
  const innerZ = Math.min(...boxes.filter((box) => Math.abs(box.at[2]) > 0.01).map((box) => Math.abs(box.at[2]) - box.size[2] / 2));
  const innerY = Math.min(...boxes.filter((box) => Math.abs(box.at[1]) > 0.01).map((box) => Math.abs(box.at[1]) - box.size[1] / 2));
  const local = (at: Vec3): Vec3 => rotate(quatConj(sim.rotation(tube.id)), sub(at, sim.position(tube.id)));
  const mouth = local(sim.position(TARGET))[0] < 0 ? bore / 2 : -bore / 2;
  return { local, bore, innerZ, innerY, mouth };
}

/** Where a point lies in the tube: how far in from its open end along its bore (negative outside it), how long the bore
 * is, and whether the point is within the bore's walls (on their inner faces counts). */
function inTube({ sim, point }: { sim: Sim; point: Vec3 }): { along: number; bore: number; within: boolean } {
  const { local, bore, innerZ, innerY, mouth } = tubeFrame({ sim });
  const here = local(point);
  const along = mouth > 0 ? mouth - here[0] : here[0] - mouth;
  return { along, bore, within: Math.abs(here[2]) <= innerZ + 0.003 && Math.abs(here[1]) <= innerY };
}

/** The heading of the beam's last stretch, where it ends on the screen; null where it ends anywhere else. */
function screenHeading({ sim }: { sim: Sim }): number | null {
  if (sim.lit(TARGET) || endsOn({ sim }) !== screenOf({ sim })) return null;
  const path = beam({ sim });
  return heading({ from: path[path.length - 2], to: path[path.length - 1] });
}

/** The heading of the stretch of beam from the right stand's mirror to the left stand's, as the beam runs now: the
 * stretch that, as first found, leaves the one and meets the other. */
function betweenHeading({ sim }: { sim: Sim }): number {
  const path = beam({ sim });
  return heading({ from: path[1], to: path[2] });
}

/** The colour of a body's first part, as the room's palette draws it, as hue (degrees) and lightness (0 to 1). */
function colourOf({ sim, body }: { sim: Sim; body: string }): { hue: number; lightness: number } {
  const piece = sim.desc.bodies.find((candidate) => candidate.id === body)!.parts[0];
  const palette = paletteById(sim.desc.palette);
  const color = colourIn({ palette, colour: piece.color ?? palette.fixed });
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
}

// Where the beam ends after one click of the right stand's mirror, as first found.
// Named so that none of them says which stand the beam meets first, which-swings-between's answer.
const RIGHT_ONCE = ['On the screen, at a new spot', 'On the screen, where it was', 'On a wall, missing the screen', 'On the tube, short of the screen'];
/** Which of RIGHT_ONCE's options the beam shows now. */
function rightOnceOption({ sim }: { sim: Sim }): number {
  if (sim.lit(TARGET)) return -1;
  const ends = endsOn({ sim });
  if (ends === null) return 2;
  if (ends === tubeOf({ sim }).id) return 3;
  if (ends !== screenOf({ sim })) return -1;
  const now = beam({ sim }), was = beam({ sim: fresh({ sim }) });
  const end = now[now.length - 1], first = was[was.length - 1];
  return Math.hypot(end[0] - first[0], end[2] - first[2]) >= SEEN.metres ? 0 : 1;
}

// Where the beam ends after one click of the left stand's mirror, one way and the other. Two of the four have the two
// ways differ and two have them alike, and each of the three places is named in two of them, so that neither the tube
// nor an odd one out picks one; none says the beam goes down the tube, which the goal question asks.
type LeftEnd = 'tube' | 'mirror' | 'screen';
const LEFT_ONCE: { option: string; ends: [LeftEnd, LeftEnd] }[] = [
  { option: 'In the tube one way, stopped in the mirror the other', ends: ['tube', 'mirror'] },
  { option: 'In the tube one way, further along the screen the other', ends: ['tube', 'screen'] },
  { option: 'On the screen at a new spot, whichever way you click', ends: ['screen', 'screen'] },
  { option: 'Stopped in the mirror, whichever way you click', ends: ['mirror', 'mirror'] },
];
/** Where the beam ends now, as LEFT_ONCE names it: in the tube (well in at its open end and within its walls, or on the
 * target behind it), stopped in the left stand's mirror, or on the screen a visible way from where it first was; null
 * for anywhere else (the tube's outside, a wall). */
function leftOnceEnd({ sim }: { sim: Sim }): LeftEnd | null {
  if (sim.lit(TARGET)) return 'tube';
  const ends = endsOn({ sim });
  if (ends === LEFT) return 'mirror';
  const path = beam({ sim }), end = path[path.length - 1];
  if (ends === tubeOf({ sim }).id) {
    const { along, bore, within } = inTube({ sim, point: end });
    return within && along > SEEN.metres && along < bore - SEEN.metres ? 'tube' : null;
  }
  if (ends !== screenOf({ sim })) return null;
  const was = beam({ sim: fresh({ sim }) }), first = was[was.length - 1];
  return Math.hypot(end[0] - first[0], end[2] - first[2]) >= SEEN.metres ? 'screen' : null;
}

export default defineQuiz({
  room: 'twin-mirror',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Each a place for the beam and what to do with it there, as Electric eye's. Two send the beam down the tube to
      // its far end, so that reading the tube that the other questions name as where the beam should go (as a blind
      // reader would) leaves two goals, not one: held there, or brought there and taken off again. The other two do
      // the same at the lamp, a beam sent back to its source.
      options: [
        'Bring the beam down the tube to its far end and leave it there',
        'Bring the beam down the tube to its far end, then off it again',
        'Bring the beam back onto the lamp and leave it there',
        'Bring the beam back onto the lamp, then off it again',
      ],
      answer: 0,
      witness: 'The solve (two actions as the room counts them, five clicks): the right stand\'s mirror clicked once, then the left stand\'s four stops the way that, from the start, would lose the beam in it; the beam goes down the tube at its slant and lights the target behind the screen at its far end, and the room is solved at once, the beam still on it. The goal is "Light the target at the end of the tube."',
      check: { witness: solutionOf(room, 0), read: ({ sim }) => (goalHolds({ sim }) && sim.lit(TARGET) ? 0 : -1) },
    },
    {
      id: 'tube-colour',
      kind: 'perception',
      text: 'What colour is the tube that sticks out of the screen?',
      options: ['Pink', 'Blue', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view: a square tube sticks out of the cream screen on the right wall behind the right stand, drawn in the twilight palette\'s fourth accent, a rose pink (#e0748f).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, lightness } = colourOf({ sim, body: tubeOf({ sim }).id });
          if ((hue >= 300 || hue <= 10) && lightness > 0.55) return 0;
          if (hue >= 190 && hue <= 250) return 1;
          if (hue >= 40 && hue <= 70) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'which-swings-between',
      kind: 'wiring',
      text: 'Clicking which stand\'s mirror swings the stretch of beam between the two stands?',
      options: ['The right one', 'The left one', 'Either of them', 'Neither of them'],
      answer: 0,
      witness: 'Click the left stand\'s mirror once, then on a fresh room (a reset) the right stand\'s once (three actions). The lamp\'s beam meets the right stand\'s mirror first and is sent back to the left stand\'s: the left stand\'s click leaves that stretch where it was (its far end slides a centimetre along it), the right stand\'s swings it 15 degrees.',
      check: {
        witness: [{ click: LEFT, times: 1 }],
        read: ({ sim }) => {
          const start = fresh({ sim });
          // As first found, the lamp's beam meets the right stand's mirror, and its second stretch the left stand's.
          if (stretchMeets({ sim: start, index: 1 }) !== RIGHT || stretchMeets({ sim: start, index: 2 }) !== LEFT) return -1;
          const was = betweenHeading({ sim: start });
          const leftSwings = apart({ first: betweenHeading({ sim }), second: was }) >= SEEN.degrees;
          const rightTurned = after({ sim, steps: [{ click: RIGHT, times: 1 }] });
          const rightSwings = apart({ first: betweenHeading({ sim: rightTurned }), second: was }) >= SEEN.degrees;
          if (rightSwings && leftSwings) return 2;
          if (rightSwings) return 0;
          return leftSwings ? 1 : 3;
        },
      },
    },
    {
      id: 'right-once',
      kind: 'intervention',
      text: 'If you click the right stand\'s mirror once, where does the beam end?',
      options: RIGHT_ONCE,
      answer: 2,
      witness: 'Click the right stand\'s mirror once (one action): its beam swings 15 degrees, meets the left stand\'s V on one plate only (or bounces about in it), and goes off to a wall, nowhere near the screen: across to the near wall one way, back past the lamp to the left wall the other. The read tries both ways (a reset and a click more).',
      check: {
        witness: [{ click: RIGHT, times: 1 }],
        read: ({ sim }) => {
          const oneWay = rightOnceOption({ sim });
          const otherWay = rightOnceOption({ sim: after({ sim, steps: [{ click: RIGHT, times: -1 }] }) });
          return oneWay === otherWay ? oneWay : -1;
        },
      },
    },
    {
      id: 'left-once',
      kind: 'intervention',
      text: 'If you click the left stand\'s mirror once, where does the beam end?',
      options: LEFT_ONCE.map(({ option }) => option),
      answer: 0,
      witness: 'Click the left stand\'s mirror once each way (three actions, with a reset, or two clicks back): one way the V\'s corner, a dark block, turns into the beam, which stops there and goes no further; the other way the beam, slid 6 cm along and still square to the screen, goes in at the tube\'s open end and stops on its inside wall some 15 cm in, the tube being set 15 degrees from square. Neither way does the beam stay on the screen.',
      check: {
        witness: [{ click: LEFT, times: 1 }],
        read: ({ sim }) => {
          const oneWay = leftOnceEnd({ sim });
          const otherWay = leftOnceEnd({ sim: after({ sim, steps: [{ click: LEFT, times: -1 }] }) });
          if (oneWay === null || otherWay === null) return -1;
          return LEFT_ONCE.findIndex(({ ends }) => (ends[0] === oneWay && ends[1] === otherWay) || (ends[0] === otherWay && ends[1] === oneWay));
        },
      },
    },
    {
      id: 'what-sets-angle',
      kind: 'hidden',
      text: 'Turning which stand\'s mirror decides the angle at which the beam meets the screen?',
      options: ['Only the right one', 'Only the left one', 'Both, each adding to it', 'Neither: the angle never changes'],
      answer: 0,
      witness: 'The solve\'s start (three actions, four clicks): the right stand\'s mirror once (the beam goes off to a wall), then the left stand\'s twice, the way that from the start would lose the beam in it (after one the beam dies on a plate\'s dark end): the beam is back on the screen, now 15 degrees from square, 13 cm past the hole; one more click of the left stand slides it 7 cm along at the same slant. As first found it meets the screen square-on, and the left stand\'s clicks alone only slide it.',
      check: {
        witness: [{ click: RIGHT, times: 1 }, { click: LEFT, times: 2 }, { click: LEFT, times: 1 }],
        read: ({ sim }) => {
          const atEnd = screenHeading({ sim });
          const caught = after({ sim, steps: [{ click: RIGHT, times: 1 }, { click: LEFT, times: 2 }] });
          const atCatch = screenHeading({ sim: caught });
          const atFirst = screenHeading({ sim: fresh({ sim }) });
          if (atEnd === null || atCatch === null || atFirst === null) return -1;
          // The last click must have moved the spot visibly, or it shows nothing of the left stand's turn.
          const path = beam({ sim }), caughtPath = beam({ sim: caught });
          const spot = path[path.length - 1], caughtSpot = caughtPath[caughtPath.length - 1];
          if (Math.hypot(spot[0] - caughtSpot[0], spot[2] - caughtSpot[2]) < SEEN.metres) return -1;
          const rightSets = apart({ first: atCatch, second: atFirst }) >= SEEN.degrees;
          const leftSets = apart({ first: atEnd, second: atCatch }) >= SEEN.degrees;
          if (rightSets && leftSets) return 2;
          if (rightSets) return 0;
          return leftSets ? 1 : 3;
        },
      },
    },
  ],
});
