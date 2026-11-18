//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Geared mirrors' quiz: two lamps shine at each other along a floor track, and two mirrors on a carriage between them
// turn the beams towards the back; a crank on the left mirror turns it, and its small gear turns the right mirror the
// other way at half the rate, so the crank sets the angle between the beams and the carriage where they land. The crux
// is that only crossed beams, the left mirror's on the right target, light both targets. The versions move the targets,
// so where the carriage stands, which target is farther back and how wide the beams' angle is at the solve follow it.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import room from '../../src/rooms/geared-mirrors.ts';
import { atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** A beam as it leaves its mirror: where it meets the mirror and where it ends, in the floor plane [x, z], and the angle
 * it leaves at, in degrees from the track's right-hand way (+x) round towards the back wall (-z): 90 is straight back,
 * more is to the left. */
interface Leaving { from: [number, number]; to: [number, number]; angle: number }

/** Each lamp's beam as it leaves the mirror it meets, by the mirror: the left lamp's beam meets the left mirror. */
function beamsLeaving({ sim }: { sim: Sim }): { left: Leaving; right: Leaving } {
  const found: Partial<Record<'left' | 'right', Leaving>> = {};
  for (const path of sim.beams) {
    if (path.length < 3) continue;
    const side = path[0][0] < 0 ? 'left' : 'right';
    const mirror = sim.position(`${side} mirror`);
    // The beam's first bend is on its own mirror, or it is no beam this question can read.
    if (Math.hypot(path[1][0] - mirror[0], path[1][2] - mirror[2]) > 0.15) continue;
    const from: [number, number] = [path[1][0], path[1][2]], to: [number, number] = [path[2][0], path[2][2]];
    found[side] = { from, to, angle: (Math.atan2(-(to[1] - from[1]), to[0] - from[0]) * 180) / Math.PI };
  }
  if (!found.left || !found.right) throw new Error('a beam does not leave its mirror');
  return { left: found.left, right: found.right };
}

/** Where the two beams, as they leave their mirrors, cross before either ends, as how far behind the left mirror (in
 * metres, towards the back wall); null where their segments do not meet. */
function crossingDepth({ left, right }: { left: Leaving; right: Leaving }): number | null {
  const [leftRunX, leftRunZ] = [left.to[0] - left.from[0], left.to[1] - left.from[1]];
  const [rightRunX, rightRunZ] = [right.to[0] - right.from[0], right.to[1] - right.from[1]];
  const denominator = leftRunX * rightRunZ - leftRunZ * rightRunX;
  if (Math.abs(denominator) < 1e-9) return null;
  const gapX = right.from[0] - left.from[0], gapZ = right.from[1] - left.from[1];
  const alongLeft = (gapX * rightRunZ - gapZ * rightRunX) / denominator, alongRight = (gapX * leftRunZ - gapZ * leftRunX) / denominator;
  if (!(alongLeft > 0 && alongLeft < 1 && alongRight > 0 && alongRight < 1)) return null;
  return -alongLeft * leftRunZ;
}

/** How far the beams spread, in degrees: the left beam's angle less the right's. Positive, they fan apart (the left
 * mirror stands left of the right one); about nought, parallel; negative, they close in and cross. */
const spreadOf = ({ left, right }: { left: Leaving; right: Leaving }): number => left.angle - right.angle;

/** The target a beam ends on, by where it ends in the floor plane: the one within a target's reach of it, or null. */
function targetAt({ sim, end }: { sim: Sim; end: [number, number] }): 'left target' | 'right target' | null {
  for (const target of ['left target', 'right target'] as const) {
    const [targetX, , targetZ] = sim.position(target);
    if (Math.hypot(end[0] - targetX, end[1] - targetZ) < 0.2) return target;
  }
  return null;
}

/** The beams as the room is first found. */
const beamsAtStart = ({ desc }: { desc: RoomDesc }) => beamsLeaving({ sim: atStart({ sim: new Sim(desc) }) });

/** The moves that solve this room: of the room's own solutions, one for each layout of the targets, the one that lights
 * both targets here, played on a fresh room. */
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

/** The hue (degrees) of a colour like '#3f8fc4'. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

export default defineQuiz({
  room: 'geared-mirrors',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Three of the four light both targets, two of them at once, so that two beams on two targets read as "light both
      // at once" (a light puzzle's habit, by which a right one alone worded so would be picked) leaves two goals, not
      // one: the other at once with each target lit from the mirror on its own side, as the beams first run, which the
      // solve's crossed beams rule out.
      options: [
        'Light both targets at the same time',
        'Light both targets, one after the other',
        'Light one target with both beams at once',
        'Light both targets at once, each from the mirror on its own side',
      ],
      answer: 0,
      witness: 'The solve: the crank turned until the beams cross, the carriage moved until each lands on a target, and the game ends with both targets lit together, the left one from the right mirror and the right one from the left; a target lit alone, then dark as the other lights, ends nothing. The goal is "Light both targets at the same time."',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!(goalHolds({ sim }) && sim.lit('left target') && sim.lit('right target'))) return -1;
          // Each target lit from the mirror on the other side, so not from its own side's.
          return targetAt({ sim, end: beamsLeaving({ sim }).left.to }) === 'right target' ? 0 : 3;
        },
      },
    },
    {
      id: 'carriage-colour',
      kind: 'perception',
      text: 'What colour is the carriage that runs along the floor track?',
      options: ['Blue', 'Red', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: a blue carriage on the twin rails in the middle of the room, the two mirror shafts standing on it (the harbour palette\'s worked colour, #3f8fc4).',
      check: {
        witness: [],
        // The carriage is drawn in the palette's colour for a worked part, as it gives its box no colour of its own.
        read: ({ sim }) => {
          const hue = hueOf({ color: paletteById(sim.desc.palette).worked });
          if (hue >= 190 && hue <= 250) return 0;
          if (hue <= 20 || hue >= 340) return 1;
          if (hue >= 90 && hue <= 160) return 2;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-right-beam',
      kind: 'wiring',
      text: 'When a click of the crank swings the left mirror\'s beam, what does the right mirror\'s beam do?',
      options: [
        'It stays where it was',
        'It swings the same way, as far as the left one',
        'It swings the same way, but less far',
        'It swings the other way, as far as the left one',
        'It swings the other way, but less far',
      ],
      answer: 4,
      witness: 'One click of the crank (one action), either way: the left mirror turns 5 degrees and its beam swings 10; the big gear on the right mirror\'s shaft turns it half as far the other way, so its beam swings 5 degrees the other way (25 cm at the back wall against the left beam\'s 50).',
      check: {
        witness: [{ click: 'crank', times: -1 }],
        read: ({ sim }) => {
          const before = beamsAtStart({ desc: sim.desc }), after = beamsLeaving({ sim });
          const leftSwing = after.left.angle - before.left.angle, rightSwing = after.right.angle - before.right.angle;
          if (Math.abs(leftSwing) < 3) return -1;
          if (Math.abs(rightSwing) < 1.5) return 0;
          const same = Math.sign(leftSwing) === Math.sign(rightSwing);
          const share = Math.abs(rightSwing) / Math.abs(leftSwing);
          if (share >= 0.75 && share <= 1.33) return same ? 1 : 3;
          return share < 0.65 ? (same ? 2 : 4) : -1;
        },
      },
    },
    {
      id: 'three-clicks-right',
      kind: 'intervention',
      // Three clicks, not five: after five the beams cross, which "five clicks is a big swing" picks out from the words
      // alone; after three they run parallel, which no size of swing guessed at points to. One option crosses them, so
      // that crossing is not dwelt on (the solved-beams question asks where the solve sends the left beam).
      text: 'If you turn the crank three clicks so the left mirror\'s beam swings to the right, how do the two beams then run?',
      options: [
        'They spread further apart',
        'They still spread apart, but less',
        'They run side by side, parallel',
        'They cross over each other',
      ],
      answer: 2,
      witness: 'Three clicks of the crank the way that swings the left beam right (one action as the room counts it; the first clicks of every version\'s solution): the left beam swings from 120 to 90 degrees and the right one the other way from 75 to 90, so both run straight back, 35 cm apart. Two clicks leave a narrower fan, four cross them.',
      check: {
        witness: [{ click: 'crank', times: -3 }],
        read: ({ sim }) => {
          const atFirst = spreadOf(beamsAtStart({ desc: sim.desc }));
          const beams = beamsLeaving({ sim }), spread = spreadOf(beams);
          // A click changes the spread by 15 degrees, so 5 either side of each state is a wide margin.
          if (spread > atFirst + 5) return 0;
          if (Math.abs(spread) < 5) return 2;
          if (spread >= 5 && spread < atFirst - 5) return 1;
          return spread <= -5 && crossingDepth(beams) !== null ? 3 : -1;
        },
      },
    },
    {
      id: 'solved-carriage',
      kind: 'hidden',
      text: 'When the room is solved, where does the carriage stand?',
      options: [
        'Far to the left of where it started',
        'A little to the left of where it started',
        'A little to the right of where it started',
        'Far to the right of where it started',
      ],
      answer: [0, 3, 2],
      witness: 'The solve (three actions: the crank five to nine clicks, the carriage two to six stops): the one setting that lights both targets has the carriage five stops (1.25 m) left in v0, where the targets stand left of the middle, six stops (1.5 m) right in v1, where both stand right of it, and two stops (0.5 m) right in v2.',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const moved = sim.position('carriage')[0] - atStart({ sim: new Sim(sim.desc) }).position('carriage')[0];
          // A stop is a quarter metre: a little is one to three stops, far is four or more.
          if (Math.abs(moved) < 0.1) return -1;
          if (moved < 0) return moved < -0.875 ? 0 : 1;
          return moved > 0.875 ? 3 : 2;
        },
      },
    },
    {
      id: 'solved-beams',
      kind: 'hidden',
      // The target named by how far back it stands, not by its side, and the beams not named as crossed or fanned:
      // asked so, "the beams must cross" could be taken from the gears and the other questions' words. The left
      // mirror's beam lights the right target in every version, but whether that is the one farther back is the
      // version's, which the first view shows.
      text: 'When the room is solved, how does the left mirror\'s beam run?',
      options: [
        'To the target farther back, at a narrow angle to the other',
        'To the target farther back, at about a right angle to the other',
        'To the target nearer the front, at a narrow angle to the other',
        'To the target nearer the front, at about a right angle to the other',
      ],
      answer: [0, 2, 3],
      witness: 'The solve (three actions): in every version the beams are crossed, the left mirror\'s on the right target and the right mirror\'s on the left, which no fan or parallel pair fits. The right target is the one farther back in v0 (2.65 m behind the track, the left one 1.3 m) and the one nearer the front in v1 (1.55 m, the left one 1.9 m) and v2 (1.35 m, the left one 2.2 m). The beams cross at 45 degrees in v0 (six clicks of the crank) and 30 in v1 (five), and at a right angle in v2 (nine), whose targets stand far apart.',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const beams = beamsLeaving({ sim }), wide = Math.abs(spreadOf(beams));
          const lit = targetAt({ sim, end: beams.left.to });
          if (!lit) return -1;
          const other = lit === 'left target' ? 'right target' : 'left target';
          // How much farther back (towards the back wall, -z) the lit target stands than the other.
          const fartherBy = sim.position(other)[2] - sim.position(lit)[2];
          if (Math.abs(fartherBy) < 0.15) return -1;
          const angle = wide < 65 ? 0 : wide >= 75 && wide <= 115 ? 1 : -1;
          if (angle < 0) return -1;
          return (fartherBy > 0 ? 0 : 2) + angle;
        },
      },
    },
  ],
});
