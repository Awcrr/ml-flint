//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Form board's quiz: five flat coloured pieces, cut on a 10 cm grid, lie apart on a workshop bench beside the square
// frame they were cut from, its glass lid standing open. Laid flat they fill the frame exactly and the lid shuts on
// them. The crux is working out how the five tile the square, and that one of the two pieces that are not their own
// mirror image must be turned over. The versions are three dissections, the colours the same and the shapes other, so
// how far the red and the purple pieces reach across the frame, and which piece turned over is a shape of its own,
// follow the version.

import { add, quatFromEuler, rotate, scale, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** The room's grid: every piece is cut on 10 cm squares (CELL in the room's file). */
const SQUARE = 0.1;

/** Where a piece lies in the frame's inside as the room marks it (the zone the goal holds the pieces in): its middle,
 * mid-thickness of a piece lying flat on the floor, and its width. */
function frameInside({ sim }: { sim: Sim }): { middle: Vec3; width: number } {
  const zone = sim.desc.zones.find((candidate) => candidate.id === 'frame inside');
  if (!zone) throw new Error('no zone frame inside');
  return { middle: zone.at, width: zone.size[0] };
}

/** A piece taken from the bench and laid in the empty frame, aimed at its middle: two actions. */
const layInFrame = ({ sim, piece }: { sim: Sim; piece: string }): SolutionStep[] =>
  [{ take: piece }, { put: piece, at: frameInside({ sim }).middle }];

/** Whether a piece lies inside the frame, below the top of its sides (the lid stops on anything above them). */
function liesInFrame({ sim, piece }: { sim: Sim; piece: string }): boolean {
  if (sim.held() === piece) return false;
  const { middle, width } = frameInside({ sim });
  const bounds = sim.bounds(piece), rim = sim.bounds('frame').max[1], reach = width / 2 + 0.01;
  return bounds.max[1] < rim
    && bounds.min[0] > middle[0] - reach && bounds.max[0] < middle[0] + reach
    && bounds.min[2] > middle[2] - reach && bounds.max[2] < middle[2] + reach;
}

/** How much of the frame's width a piece laid in it spans its longest way, as the reach questions' options (REACH):
 * all, three quarters, half or a quarter, by the whole squares it spans; -1 where it does not lie in the frame. */
const REACH = ['All of it', 'Three quarters of it', 'Half of it', 'A quarter of it'];
function reachOption({ sim, piece }: { sim: Sim; piece: string }): number {
  if (!liesInFrame({ sim, piece })) return -1;
  const bounds = sim.bounds(piece);
  // A piece is set in 1.5 mm from its squares' outline, so it spans a few millimetres short of whole squares.
  const quarters = (4 * Math.max(bounds.max[0] - bounds.min[0], bounds.max[2] - bounds.min[2])) / frameInside({ sim }).width;
  if (Math.abs(quarters - Math.round(quarters)) > 0.2) return -1;
  return [-1, 3, 2, 1, 0][Math.round(quarters)] ?? -1;
}

/** Whether a piece stands above the top of the frame's sides. */
const standsProud = ({ sim, piece }: { sim: Sim; piece: string }): boolean =>
  sim.held() !== piece && sim.bounds(piece).max[1] > sim.bounds('frame').max[1] + 0.005;

/** How far the lid has swung from open toward shut, as a share of the way to its last stop (shut). */
function lidShare({ sim }: { sim: Sim }): number {
  const joint = sim.desc.joints.find((candidate) => candidate.id === sim.handle('lid').joint);
  if (!joint?.stops) throw new Error('the lid has no stops');
  return sim.jointPosition(joint.id) / Math.max(...joint.stops);
}

/** Whether the lid is shut as the goal has it: within half a degree of its last stop. */
function lidShut({ sim }: { sim: Sim }): boolean {
  const joint = sim.desc.joints.find((candidate) => candidate.id === sim.handle('lid').joint)!;
  return sim.jointPosition(joint.id) > Math.max(...joint.stops!) - (0.5 * Math.PI) / 180;
}

/** A piece's squares where it lies now, as [across, along] in squares from the least of each way: the middle of each
 * of its parts, each a square, seen from above. */
function outlineOf({ sim, piece }: { sim: Sim; piece: string }): [number, number][] {
  const body = sim.desc.bodies.find((candidate) => candidate.id === piece);
  if (!body) throw new Error(`no body ${piece}`);
  const at = sim.position(piece), rot = sim.rotation(piece);
  const middles = body.parts.map((part) => {
    if (part.shape.kind !== 'hull') throw new Error(`${piece}'s parts are not its squares`);
    const corners = part.shape.points;
    const centre = scale(corners.reduce((sum, corner) => add(sum, corner), [0, 0, 0] as Vec3), 1 / corners.length);
    return add(at, rotate(rot, add(part.at, rotate(quatFromEuler(part.rot), centre))));
  });
  const leastAcross = Math.min(...middles.map((middle) => middle[0])), leastAlong = Math.min(...middles.map((middle) => middle[2]));
  return middles.map((middle) => [Math.round((middle[0] - leastAcross) / SQUARE), Math.round((middle[2] - leastAlong) / SQUARE)]);
}

/** An outline as a key that is the same wherever it lies: its squares from the least of each way, sorted. */
function keyOf({ squares }: { squares: [number, number][] }): string {
  const leastAcross = Math.min(...squares.map((square) => square[0])), leastAlong = Math.min(...squares.map((square) => square[1]));
  return squares.map(([across, along]) => `${across - leastAcross},${along - leastAlong}`).sort().join(' ');
}

/** Whether one outline is the other turned flat on the bench, by none, one, two or three quarter turns. */
function sameTurnedFlat({ outline, other }: { outline: [number, number][]; other: [number, number][] }): boolean {
  let turning = outline;
  for (let quarter = 0; quarter < 4; quarter++) {
    if (keyOf({ squares: turning }) === keyOf({ squares: other })) return true;
    turning = turning.map(([across, along]) => [-along, across]);
  }
  return false;
}

/** Whether a piece lies face up as built (its own up pointing up), so that turning it over is turning it to face down. */
const faceUp = ({ sim, piece }: { sim: Sim; piece: string }): boolean => rotate(sim.rotation(piece), [0, 1, 0])[1] > 0;

/** The pieces the mirror-image question offers, and the two its witness turns over. */
const TURN_OPTIONS = ['purple piece', 'green piece', 'yellow piece', 'orange piece'];
const TURNED = ['purple piece', 'green piece'];

/** The hue of a colour like '#e07a4a', in degrees. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

export default defineQuiz({
  room: 'form-board',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lays every piece in the frame, since a form board's pieces all go in, and two shut the lid, since
      // the lid's click is asked too: "every piece, then shut it" reads as a form board's usual goal, with the lid
      // question behind it, and would be picked against options that leave a piece out or the lid open. None lays a
      // piece on the glass, and none says "flat": both would say that pieces here can rest on one another (no-room).
      options: [
        'Lay every piece in the frame, then shut its lid',
        'Lay every piece in the frame, then shut and reopen its lid',
        'Lay every piece in the frame, leaving its lid open',
      ],
      answer: 0,
      witness: 'The solve: balloons fall when the last piece is in and the lid comes down on the frame\'s sides, so the lid is to end shut, not opened again; with every piece in and the lid left open, nothing happens. The goal is "Lay the five pieces flat in the frame and shut its lid."',
    },
    {
      id: 'single-square-colour',
      kind: 'perception',
      text: 'What colour is the piece that is a single square?',
      options: ['Orange', 'Yellow', 'Green', 'Purple'],
      answer: 0,
      witness: 'The first view: the small orange square at the front of the pieces, nearest the frame, in every version.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const singles = sim.desc.bodies.filter((body) => body.carry && body.parts.length === 1);
          if (singles.length !== 1 || singles[0].parts[0].color === undefined) return -1;
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: singles[0].parts[0].color }) });
          if (hue >= 10 && hue < 32) return 0;
          if (hue >= 35 && hue < 65) return 1;
          if (hue >= 80 && hue < 160) return 2;
          return hue >= 250 && hue < 310 ? 3 : -1;
        },
      },
    },
    {
      id: 'lid-click',
      kind: 'wiring',
      text: 'What does a click on the dark bar along the top of the open glass lid do?',
      options: [
        'Swings the lid all the way shut',
        'Swings the lid part way down',
        'Tips the lid further back, wider open',
        'Leaves the lid just where it is',
      ],
      answer: 1,
      witness: 'Click the lid\'s grip once (one action): the lid swings 35 of its 105 degrees down toward the frame and stays on that stop, a third of the way; three clicks shut it.',
      check: {
        witness: [{ click: 'lid', times: 1 }],
        read: ({ sim }) => {
          if (lidShut({ sim })) return 0;
          const share = lidShare({ sim });
          if (share >= 0.1 && share < 0.9) return 1;
          if (share < -0.05) return 2;
          return Math.abs(share) < 0.05 ? 3 : -1;
        },
      },
    },
    {
      id: 'red-reach',
      kind: 'intervention',
      text: 'If you lay the red piece in the empty frame, how much of the frame\'s width can it span at most?',
      options: REACH,
      answer: [0, 1, 0],
      witness: 'Take the red piece and lay it in the frame (two actions: the solution\'s first in every version, and a piece of five, the largest, which a largest-first try lays first); the frame is four squares across. In v0 it is an N of five, four squares long: all of it. In v1 an F of five, three squares each way: three quarters (aimed at the frame\'s middle it has no place within 6 cm and lies loose, half a square off the grid, but flat). In v2 a Y of five, four squares long: all of it.',
      check: {
        witness: ({ sim }) => layInFrame({ sim, piece: 'red piece' }),
        read: ({ sim }) => reachOption({ sim, piece: 'red piece' }),
      },
    },
    {
      id: 'no-room',
      kind: 'hidden',
      text: 'What happens if you set a piece down in the frame where another piece already lies?',
      options: [
        'It rests on top of the other piece',
        'It is refused and stays in your hand',
        'It swaps with the other, which comes to your hand',
        'It pushes the other piece out of its way',
      ],
      answer: 0,
      witness: 'Lay the red piece in the frame, then set the orange one down on it (four actions): the orange goes down loose where aimed, on top of the red, standing 1.5 cm above the frame\'s sides. No seat takes it there, and none free lies within its 6 cm reach. (Aimed within 6 cm of a free place, near the other piece\'s edge, a put goes there instead, so "it slides into the nearest empty place" is no option: it could be right.)',
      check: {
        tolerant: true,
        witness: ({ sim }) => [...layInFrame({ sim, piece: 'red piece' }), { take: 'orange piece' }, { put: 'orange piece', on: 'red piece' }],
        read: ({ sim, refused }) => {
          // Where the red piece lay before the orange came down on it, on a fresh room laid the same way.
          const laid = atStart({ sim: new Sim(sim.desc) });
          play({ sim: laid, steps: layInFrame({ sim: laid, piece: 'red piece' }) });
          if (!liesInFrame({ sim: laid, piece: 'red piece' })) return -1;
          const before = laid.position('red piece'), after = sim.position('red piece');
          const redMoved = Math.hypot(after[0] - before[0], after[2] - before[2]) >= SEEN.metres;
          if (refused.includes(3) || sim.held() === 'orange piece') return 1;
          if (sim.held() === 'red piece') return 2;
          if (redMoved) return 3;
          return standsProud({ sim, piece: 'orange piece' }) ? 0 : -1;
        },
      },
    },
    {
      id: 'purple-reach',
      kind: 'intervention',
      text: 'If you lay the purple piece in the empty frame, how much of the frame\'s width can it span at most?',
      options: REACH,
      answer: [2, 1, 0],
      witness: 'Take the purple piece and lay it in the frame (two actions); the frame is four squares across. In v0 it is a square of four, two squares each way: half. In v1 an S of four, three squares its long way: three quarters. In v2 an N of five, four squares long: all of it.',
      check: {
        witness: ({ sim }) => layInFrame({ sim, piece: 'purple piece' }),
        read: ({ sim }) => reachOption({ sim, piece: 'purple piece' }),
      },
    },
    {
      id: 'turned-over',
      kind: 'hidden',
      text: 'Which of these pieces, once turned over, never matches its first outline however it is turned flat?',
      options: ['The purple piece', 'The green piece', 'The yellow piece', 'The orange piece'],
      answer: [1, 0, 0],
      witness: 'Turn the purple piece over and set it back on the bench, then the green (four actions); the yellow is a bar and the orange a square, the same turned over. v0: the green is an S (lying as a Z), and turned over no flat turn brings it back; the purple, a square, matches. v1 and v2: the purple (an S, an N) never matches; the green (an L of three, a bar) does.',
      check: {
        witness: ({ sim }) => TURNED.flatMap((piece): SolutionStep[] => {
          const at = sim.position(piece);
          return [{ take: piece }, { put: piece, at: [at[0], sim.bounds(piece).min[1], at[2]], rot: [faceUp({ sim, piece }) ? 180 : 0, 0, 0] }];
        }),
        read: ({ sim }) => {
          const first = atStart({ sim: new Sim(sim.desc) });
          // The witness must have turned each of its two over, and laid it flat.
          if (TURNED.some((piece) => faceUp({ sim, piece }) === faceUp({ sim: first, piece }))) return -1;
          const neverMatches = TURN_OPTIONS.map((piece) => {
            const before = outlineOf({ sim: first, piece });
            // The two the witness turned over, as they lie now; the others as turning over would lay them, mirrored.
            const over = TURNED.includes(piece) ? outlineOf({ sim, piece }) : before.map(([across, along]): [number, number] => [-across, along]);
            return !sameTurnedFlat({ outline: over, other: before });
          });
          const which = neverMatches.flatMap((never, index) => (never ? [index] : []));
          return which.length === 1 ? which[0] : -1;
        },
      },
    },
  ],
});
