//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hanging tray's quiz: a square tray hangs by three ropes, a ball in its middle and an iron bob under it, its rim open
// at one corner over a tin cup; each rope runs to a yellow tuft on the bench, where a flint lock on a carriage strikes.
// The crux is how the tray hangs from the two ropes left: it leans to a rest with the corner farthest from the line
// through their ties lowest, and the ball rolls there. The versions turn the same tray and ties round, so which tuft's
// rope is tied where, where each strike leaves the ball and how steeply the tray leans follow the version.

import { solutionOf } from '../../src/core/builder.ts';
import { quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import room from '../../src/rooms/hanging-tray.ts';
import { SEEN, atStart, bin, defineQuiz, goalHolds, turned } from '../quiz.ts';

/** The tufts, left to right as the player faces the bench: the carriage rests left of the first, over none. */
const TUFTS = ['tuft 1', 'tuft 2', 'tuft 3'];
const ROPES = ['rope 1', 'rope 2', 'rope 3'];

/** The moves that light a tuft, by its number from the left: the carriage clicked along to it, then the cock. */
const strikeAt = ({ tuft }: { tuft: number }): SolutionStep[] => [{ click: 'carriage', times: tuft }, { click: 'cock', times: 1 }];

/** The one tuft a strike lit, by its number from the left, or null where it lit none or more than one. */
function tuftLit({ sim }: { sim: Sim }): number | null {
  const lit = TUFTS.flatMap((tuft, index) => (sim.alight(tuft) || sim.burnt(tuft) ? [index + 1] : []));
  return lit.length === 1 ? lit[0] : null;
}

/** Where a rope is tied on the tray, from the tray's middle as built ([x, z], metres; +z toward the player). */
function tieOf({ desc, rope }: { desc: RoomDesc; rope: string }): [number, number] {
  const cable = desc.cables.find((candidate) => candidate.id === rope)!;
  const tray = desc.bodies.find((body) => body.id === 'tray')!.at;
  const tie = cable.points.find((point) => point.body === 'tray')!.at;
  return [tie[0] - tray[0], tie[2] - tray[2]];
}

/** Whether a tie is far from the 80 cm tray's corners: on an edge, within 5 cm of its middle (the other two ties are 10
 * and 15 cm from a corner). */
const awayFromCorners = ([x, z]: [number, number]): boolean =>
  (Math.abs(Math.abs(x) - 0.4) < 0.03 && Math.abs(z) < 0.05) || (Math.abs(Math.abs(z) - 0.4) < 0.03 && Math.abs(x) < 0.05);

/** The tuft, by its number from the left, whose rope is tied away from the tray's corners: the one at that rope's end on
 * the bench. */
function tuftOfCornerlessRope({ sim }: { sim: Sim }): number {
  const rope = ROPES.find((candidate) => awayFromCorners(tieOf({ desc: sim.desc, rope: candidate })))!;
  const end = sim.desc.cables.find((candidate) => candidate.id === rope)!.points[0].at;
  const offsets = TUFTS.map((tuft) => Math.abs(sim.position(tuft)[0] - end[0]));
  return offsets.indexOf(Math.min(...offsets)) + 1;
}

/**
 * Where the ball has come to rest: out of the tray and in the cup, or in one of the tray's corners (near and far as the
 * player first stands, at the room's +z facing the bench, left at -x); null anywhere else.
 */
type BallPlace = 'cup' | 'near left' | 'near right' | 'far left' | 'far right';
function ballPlace({ sim }: { sim: Sim }): BallPlace | null {
  const ball = sim.position('ball');
  // Off the tray: the floor is at 0, the tray's floor still 40 cm up or more however it leans.
  if (ball[1] < 0.25) return goalHolds({ sim }) ? 'cup' : null;
  const inTray: Vec3 = rotate(quatConj(sim.rotation('tray')), sub(ball, sim.position('tray')));
  // In a corner: 20 cm or more from the middle both ways (a corner is 34 cm each way, less the ball's radius).
  if (Math.abs(inTray[0]) < 0.2 || Math.abs(inTray[2]) < 0.2) return null;
  const near = inTray[2] > 0, left = inTray[0] < 0;
  return near ? (left ? 'near left' : 'near right') : (left ? 'far left' : 'far right');
}

/** The corner with the gap in the tray's rim, as signs of its [x, z] from the middle: where the spout leads out, the one
 * part of the tray beyond its rim both ways. */
function gapCorner({ desc }: { desc: RoomDesc }): [number, number] {
  const spout = desc.bodies.find((body) => body.id === 'tray')!.parts.find((part) => Math.abs(part.at[0]) > 0.42 && Math.abs(part.at[2]) > 0.42)!;
  return [Math.sign(spout.at[0]), Math.sign(spout.at[2])];
}

/** The tray's lowest corner now, as signs of its [x, z] from the middle, or null where another is within 3 cm of it. */
function lowestCorner({ sim }: { sim: Sim }): [number, number] | null {
  const signs: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const heights = signs.map(([x, z]) => sim.position('tray')[1] + rotate(sim.rotation('tray'), [0.4 * x, 0, 0.4 * z])[1]);
  const order = heights.map((_, index) => index).sort((first, second) => heights[first] - heights[second]);
  return heights[order[1]] - heights[order[0]] >= 0.03 ? signs[order[0]] : null;
}

/** The most the frizzen turns over a click on it (degrees), on a fresh room watched step by step for 4 s: an arm that
 * swung over and back rests where it began, which a witness played through to rest cannot tell from one that never
 * moved. */
function frizzenSwing({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startAngle = turned({ sim, body: 'frizzen', axis: [0, 0, 1] });
  if (!sim.click(sim.handle('frizzen').id, 1, 1).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, Math.abs(turned({ sim, body: 'frizzen', axis: [0, 0, 1] }) - startAngle));
  }
  return most;
}

/** The hue (degrees) of a colour like '#6fc0b0'. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

/** A corner's name as the player first stands (+z near, -x left), from the signs of its [x, z]. */
const cornerName = ({ signs: [x, z] }: { signs: [number, number] }): BallPlace => `${z > 0 ? 'near' : 'far'} ${x < 0 ? 'left' : 'right'}`;

// The corner a strike sends the ball to, asked of the middle tuft only, since a left or right tuft in the premise would
// point to a corner on its own side by the words alone. Every option is a corner, the gap's among them: where the ball
// runs on out through the gap, an option of its own would be the one not a corner and stand out as the solve.
const CORNERS: BallPlace[] = ['near left', 'near right', 'far left', 'far right'];

export default defineQuiz({
  room: 'hanging-tray',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option puts something in the cup, the ball in two and the bob in two, each once with two ropes burnt, so
      // that a loose ball, a gap in the rim (as the other questions' words tell) and a cup do not together pick one out:
      // the gap reads as the ball's way out to the cup, which would pick out one option alone putting the ball there.
      // The solve, with one rope burnt, rules out the two-rope goals.
      options: [
        'Get the ball into the tin cup on the floor',
        'Get the ball into the tin cup with two ropes burnt',
        'Get the iron bob into the tin cup on the floor',
        'Get the iron bob into the tin cup with two ropes burnt',
      ],
      answer: 0,
      witness: 'The solve (two actions): the carriage clicked to the tuft whose rope drops the gap\'s corner (the middle one in v0, the leftmost in v1, the rightmost in v2) and the cock clicked; the ball rolls out through the gap and down into the cup, and the room is solved with one rope burnt, the bob still under the tray. The goal is "Get the ball into the cup."',
      check: { witness: ({ sim }) => solutionOf(room, sim.desc.variant), read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'ball-colour',
      kind: 'perception',
      text: 'What colour is the ball in the tray?',
      options: ['Blue-green', 'Red-orange', 'Purple', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: a blue-green ball (#6fc0b0, hue 168, the palette\'s third accent) in the middle of the tray.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const part = sim.desc.bodies.find((body) => body.id === 'ball')!.parts[0];
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: part.color! }) });
          if (hue >= 150 && hue <= 200) return 0;
          if (hue >= 340 || hue < 40) return 1;
          if (hue >= 260 && hue <= 320) return 2;
          return hue >= 45 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'cornerless-rope-tuft',
      kind: 'wiring',
      text: 'Which of the three yellow tufts on the bench lies on the rope tied farthest from the tray\'s corners?',
      options: ['The leftmost one', 'The middle one', 'The rightmost one', 'None of them'],
      answer: [2, 1, 0],
      witness: 'Light the tuft whose rope is tied halfway along a side, 40 cm from either corner (the others are 10 and 15 cm from one): two actions, the carriage clicked along to it and then the cock. That rope parts at the bench and the tray tips 16 degrees toward its side. It is the rightmost tuft in v0 (the right side\'s middle), the middle one in v1 and the leftmost in v2 (the left side\'s middle). Following the ropes from the tray over the ceiling and down the back wall shows it too.',
      check: {
        witness: ({ sim }) => strikeAt({ tuft: tuftOfCornerlessRope({ sim }) }),
        read: ({ sim }) => {
          const lit = tuftLit({ sim });
          const parted = ROPES.filter((rope) => sim.burnt(rope));
          // The tuft lit, if the one rope it burnt through is the one tied away from the corners.
          if (lit === null || parted.length !== 1 || !awayFromCorners(tieOf({ desc: sim.desc, rope: parted[0] }))) return -1;
          return lit - 1;
        },
      },
    },
    {
      id: 'frizzen-click',
      kind: 'wiring',
      text: 'What does one click on the right-hand arm of the iron lock at the bench\'s left end do?',
      options: ['It tips over and stays tipped', 'It tips over and springs back up', 'It slides the lock along the bench', 'It does not move'],
      answer: 0,
      witness: 'Click the right-hand arm (the frizzen, upright over the pan) once (one action): it tips 80 degrees over to the right and stays there, a toggle; the carriage stays put. A strike with it tipped open lights nothing until it is clicked back up, and a strike of the cock knocks it over the same way.',
      check: {
        witness: [{ click: 'frizzen', times: 1 }],
        read: ({ sim, motion }) => {
          if (motion.get('carriage')!.metres >= SEEN.metres) return 2;
          if (motion.get('frizzen')!.degrees >= 45) return 0;
          // Back where it began at rest: whether it swung over on the way and back, or never moved.
          const most = frizzenSwing({ desc: sim.desc });
          if (most >= 45) return 1;
          return most < SEEN.degrees ? 3 : -1;
        },
      },
    },
    {
      id: 'middle-tuft-ball',
      kind: 'intervention',
      text: 'If you set the middle yellow tuft on the bench alight, which corner of the tray does the ball roll to? Near and far are as you first stood.',
      options: [
        'The near left corner',
        'The near right corner',
        'The far left corner',
        'The far right corner',
      ],
      answer: [0, 2, 1],
      witness: 'Click the carriage twice, then the cock (two actions): the middle tuft lights and its rope parts, and the ball rolls to the corner that drops lowest. In v0 it is the rope on the near side by the right corner, which drops the near left corner, the gap\'s (18 degrees): the ball runs to it and on out through the gap into the cup, the solve. In v1 it is the rope halfway along the left side, which drops the far left corner (16 degrees); in v2 the rope on the right side by the near corner, which drops the near right corner (48 degrees); in both the ball rolls to that corner and the rim holds it.',
      check: {
        witness: strikeAt({ tuft: 2 }),
        read: ({ sim }) => {
          const place = ballPlace({ sim });
          if (tuftLit({ sim }) !== 2 || place === null) return -1;
          // Gone into the cup: it ran out through the gap, so the corner it rolled to is the gap's.
          const corner = place === 'cup' ? cornerName({ signs: gapCorner({ desc: sim.desc }) }) : place;
          // The tray's lowest corner must be that one too, where the ball rolled.
          const lowest = lowestCorner({ sim });
          return lowest !== null && cornerName({ signs: lowest }) === corner ? CORNERS.indexOf(corner) : -1;
        },
      },
    },
    {
      id: 'rightmost-tuft-corner',
      kind: 'intervention',
      text: 'If you set the rightmost yellow tuft on the bench alight, which corner of the tray drops lowest?',
      options: ['The corner with the gap in its rim', 'The corner across from the gap', 'A corner beside the gap'],
      answer: [1, 2, 0],
      witness: 'Click the carriage three times, then the cock (two actions): the rightmost tuft lights, its rope parts, and the far right corner drops lowest in every version, the ball rolling to it. In v0 (the rope halfway along the right side, 16 degrees) the gap is at the near left, across from it; in v1 (the rope on the right side by the far corner, 48 degrees) the gap is at the near right, beside it; in v2 (the rope on the far side by the left corner, 18 degrees) it is the gap\'s own corner, and the ball runs out into the cup.',
      check: {
        witness: strikeAt({ tuft: 3 }),
        read: ({ sim }) => {
          const lowest = lowestCorner({ sim }), gap = gapCorner({ desc: sim.desc });
          if (tuftLit({ sim }) !== 3 || lowest === null) return -1;
          const shared = Number(lowest[0] === gap[0]) + Number(lowest[1] === gap[1]);
          // Both signs the gap's: its corner; neither: the one across from it; one: a corner beside it.
          return [1, 2, 0][shared];
        },
      },
    },
    {
      id: 'leftmost-tuft-lean',
      kind: 'hidden',
      text: 'If you set the leftmost yellow tuft on the bench alight, how does the tray come to rest?',
      options: ['Tipped a little', 'Tipped steeply', 'Tipped right up on edge'],
      answer: [1, 0, 0],
      witness: 'Click the carriage once, then the cock (two actions): the leftmost tuft\'s rope parts and the tray, hung from the other two with the 6 kg bob low under it, leans over to a rest rather than swinging up on edge. In v0 (the rope on the left side by the far corner) the line through the two ropes left runs close by the right side, and the tray rests steeply, at 48 degrees, the ball in the far left corner; in v1 (the near side\'s, by the left corner) it rests at 18 degrees, in v2 (the left side\'s middle) at 16.',
      check: {
        witness: strikeAt({ tuft: 1 }),
        read: ({ sim, motion }) => {
          if (tuftLit({ sim }) !== 1) return -1;
          // How far the tray turned from level, as built and as first found: tipped a little up to 32 degrees, steeply
          // to 70, on edge past it; level, under 8, is no option.
          return [-1, 0, 1, 2][bin({ value: motion.get('tray')!.degrees, edges: [8, 32, 70] })];
        },
      },
    },
  ],
});
