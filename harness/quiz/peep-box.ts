//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Peep box's quiz: a closed box on legs, its front painted, a slit in each side, and inside six posts of six colours in
// six of nine sockets on a 3 by 3 grid; on a bench to its right a board of nine sockets, turned a quarter, and a rack of
// six pegs in the posts' colours. The crux is putting the four slits' views together, each hiding the posts behind the
// nearest in each line and each turned by the side it is seen from. The versions move every post, so where each stands
// and which corners stand empty follow the version; that a peg goes down only in a socket or on the floor does not.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz } from '../quiz.ts';

/** The pitch of the box's grid of sockets (PITCH in the room): the posts stand this far apart, middle to middle. */
const SOCKET_PITCH = 0.1;

/** A socket of the box as the player first faces it: column -1 on the left to 1 on the right, row -1 at the back (the
 * side away from the start) to 1 at the front (the side toward it). */
type Cell = readonly [column: number, row: number];

/** The way the player first faces the box, from the start toward the box's middle, squared to the box's nearest side
 * (the box stands square to the room), and the player's right, on the floor (x, z). */
function startFrame({ sim }: { sim: Sim }): { facing: [number, number]; right: [number, number] } {
  const box = sim.position('cabinet');
  const [spawnX, spawnZ] = sim.desc.spawn.at;
  const [towardX, towardZ] = [box[0] - spawnX, box[2] - spawnZ];
  const facing: [number, number] = Math.abs(towardX) > Math.abs(towardZ) ? [Math.sign(towardX), 0] : [0, Math.sign(towardZ)];
  // Seen from above, x to the right and z down the page: a quarter turn clockwise.
  return { facing, right: [-facing[1], facing[0]] };
}

/** The socket a post stands in, as the player first faces the box, or null where it stands off the grid. */
function cellOf({ sim, post }: { sim: Sim; post: string }): Cell | null {
  const box = sim.position('cabinet'), at = sim.position(post);
  const { facing, right } = startFrame({ sim });
  const offset = [at[0] - box[0], at[2] - box[2]];
  const across = (offset[0] * right[0] + offset[1] * right[1]) / SOCKET_PITCH;
  // Toward the player is the front: against the way it faces.
  const toward = -(offset[0] * facing[0] + offset[1] * facing[1]) / SOCKET_PITCH;
  const [column, row] = [Math.round(across), Math.round(toward)];
  if (Math.abs(across - column) > 0.2 || Math.abs(toward - row) > 0.2 || Math.abs(column) > 1 || Math.abs(row) > 1) return null;
  return [column, row];
}

/** The posts inside the box: the fixed bodies named for a colour of peg. */
const postsOf = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies
  .filter((body) => body.fixed && body.id.endsWith(' post') && sim.desc.bodies.some((peg) => peg.id === `${body.id.slice(0, -' post'.length)} peg`))
  .map((body) => body.id);

/** The post standing in a socket, or null where it stands empty. */
function postAt({ sim, cell }: { sim: Sim; cell: Cell }): string | null {
  return postsOf({ sim }).find((post) => {
    const found = cellOf({ sim, post });
    return found !== null && found[0] === cell[0] && found[1] === cell[1];
  }) ?? null;
}

/**
 * The moves that set a post's peg in the board's socket the goal wants it in: its take, and its put in the board socket
 * named for the post's cell in the box's own frame (the room names the board's sockets by the box's cells, its front the
 * painted side), the room's own solution's two moves for that peg.
 */
function setPeg({ sim, post }: { sim: Sim; post: string }): SolutionStep[] {
  const box = sim.position('cabinet'), at = sim.position(post);
  const column = Math.round((at[0] - box[0]) / SOCKET_PITCH), row = Math.round((at[2] - box[2]) / SOCKET_PITCH);
  const seat = sim.desc.seats.find((candidate) => candidate.id === `board ${['back', 'middle', 'front'][row + 1]} ${['left', 'middle', 'right'][column + 1]}`);
  if (!seat) throw new Error(`no board socket for ${post}`);
  const peg = `${post.slice(0, -' post'.length)} peg`;
  return [{ take: peg }, { put: peg, at: seat.at }];
}

/** Whether, after a witness set a post's peg in its socket, the room's goal counts that peg right and only it, as it
 * counts none in the room as first found: so the witness is the move the goal asks for. */
function goalCountsOne({ sim }: { sim: Sim }): boolean {
  const start = atStart({ sim: new Sim(sim.desc) });
  if (sim.desc.checks.some((goalCheck) => goalCheck(start))) return false;
  return sim.desc.checks.filter((goalCheck) => goalCheck(sim)).length === 1;
}

// Where a post stands, as the player first faces the box: one list for the white post and the black, the five sockets
// either stands in over the versions (white: back middle, middle right, back right; black: middle right, front left,
// back left). Two lists of their own each named the other post's places among their distractors, so that where they
// overlapped, and which places one left over, read as hints to the other question and to empty-corners; one list shared
// says nothing of which post stands where. It leaves out the front right corner, which empty-corners balances.
type Places = [string, Cell][];
const PLACES: Places = [
  ['At the middle of its back side', [0, -1]],
  ['At the middle of its right side', [1, 0]],
  ['In its back right corner', [1, -1]],
  ['In its front left corner', [-1, 1]],
  ['In its back left corner', [-1, -1]],
];
/** Which of a list of places a post stands in, after a witness that set its peg where the goal wants it. */
const placeOption = ({ sim, post, places }: { sim: Sim; post: string; places: Places }): number => {
  const cell = cellOf({ sim, post });
  if (!cell || !goalCountsOne({ sim })) return -1;
  return places.findIndex(([, [column, row]]) => column === cell[0] && row === cell[1]);
};

// The three posts that stand there over the versions, and the red, which never does: four options of one form, where an
// odd-shaped "None: that socket is empty" stood out as the one to rule out.
const FRONT_MIDDLE: [string, string][] = [
  ['The yellow post', 'yellow post'], ['The green post', 'green post'], ['The blue post', 'blue post'], ['The red post', 'red post'],
];

// Three pairs that stand empty in some version (the left side's in v0, back left and front right in v1, the front's in
// v2) and two that never do. The place list (PLACES) never names the front right corner, so a guess that it stands empty
// is answered by three of these options, the right side's pair among them, which is never right.
const EMPTY_CORNERS: [string, Cell[]][] = [
  ['The two on its left side', [[-1, -1], [-1, 1]]],
  ['The two on its front side', [[-1, 1], [1, 1]]],
  ['Its back left and front right', [[-1, -1], [1, 1]]],
  ['Its back right and front left', [[1, -1], [-1, 1]]],
  ['The two on its right side', [[1, -1], [1, 1]]],
];

/** The hue (degrees, -1 for a grey) and lightness (0 to 1) of a colour like '#6c44a8'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread < 0.08) return { hue: -1, lightness: (most + least) / 2 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
}

/** The colour of the box's side toward the start: of the box's parts, those that stand furthest toward it (the outer
 * layer of that side's wall, round its slit), all one colour, or null. */
function nearSideColour({ sim }: { sim: Sim }): string | null {
  const cabinet = sim.desc.bodies.find((body) => body.id === 'cabinet')!;
  const { facing } = startFrame({ sim });
  const toward = (at: readonly number[]) => -(at[0] * facing[0] + at[2] * facing[1]);
  const furthest = Math.max(...cabinet.parts.map((part) => toward(part.at)));
  const colours = new Set(cabinet.parts.filter((part) => toward(part.at) > furthest - 0.005).map((part) => part.color));
  const [colour] = [...colours];
  return colours.size === 1 && typeof colour === 'string' ? colour : null;
}

export default defineQuiz({
  room: 'peep-box',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do? The board\'s edges are named as you see them from the start.',
      // Every option copies the posts' layout onto the board, unmirrored, and they differ only in which of its edges, as
      // seen from the start, stands for the box's front: the near one (the brief's trap, the board read as it lies before
      // the player), the right one (its painted edge, the room's), the far one and the left one. Options of the board or
      // the rack, as the posts stand or mirrored, would let the words alone pick the board (the rack holds the pegs at
      // the start) and the unmirrored copy (mirroring the less usual twist).
      options: [
        'Copy the posts\' layout to the board, its right edge as the box\'s front',
        'Copy the posts\' layout to the board, its near edge as the box\'s front',
        'Copy the posts\' layout to the board, its left edge as the box\'s front',
        'Copy the posts\' layout to the board, its far edge as the box\'s front',
      ],
      answer: 0,
      witness: 'The solve: each peg set in the board\'s socket for the cell its post stands in, the board\'s painted edge, its right edge as seen from the start, for the box\'s painted front, so the layout turned a quarter from the box, not laid with the board\'s near edge for the front (twelve actions). The goal is "Set each peg in the board\'s socket that matches where the post of its colour stands in the box."',
    },
    {
      id: 'near-side-colour',
      kind: 'perception',
      text: 'What colour is the side of the box that faces you at the start?',
      options: ['Purple', 'Oak brown', 'Dark green', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: the box on its tall legs to the left, its near side painted deep purple (#6c44a8) round the slit, its right side plain oak.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = nearSideColour({ sim });
          if (!colour || !colour.startsWith('#')) return -1;
          const { hue, lightness } = hueOf({ color: colour });
          if (hue < 0) return 3;
          if (hue >= 250 && hue <= 320) return 0;
          if (hue >= 15 && hue <= 45 && lightness < 0.7) return 1;
          return hue >= 90 && hue <= 160 ? 2 : -1;
        },
      },
    },
    {
      id: 'front-middle-post',
      kind: 'hidden',
      text: 'Inside the box, which post stands at the middle of its front, the side that faces you at the start?',
      options: FRONT_MIDDLE.map(([option]) => option),
      answer: [0, 1, 2],
      witness: 'Walk up to the slit in the box\'s front and look straight in (walking, free): the middle of the three posts it shows stands at the front, none of its sides showing, yellow in v0, green in v1, blue in v2, never the red (the first view already shows a sliver of its left side through the slit, and in v0 the red post set back to its left). The check sets that post\'s peg in its socket on the board (two actions, the solve\'s), and the goal counts it.',
      check: {
        witness: ({ sim }) => setPeg({ sim, post: postAt({ sim, cell: [0, 1] }) ?? 'red post' }),
        read: ({ sim }) => {
          const post = postAt({ sim, cell: [0, 1] });
          if (post === null || !goalCountsOne({ sim })) return -1;
          // Seen straight in through the front slit, at the eye's height, from 30 cm out: the first thing the line meets.
          const box = sim.position('cabinet'), { facing } = startFrame({ sim });
          const front = sim.bounds('cabinet');
          const outside = -facing[0] * (front.max[0] - box[0]) - facing[1] * (front.max[2] - box[2]) + 0.3;
          const eye = sim.position(post)[1] + 0.02;
          const hit = sim.firstHitAlong({ from: [box[0] - facing[0] * outside, eye, box[2] - facing[1] * outside], dir: [facing[0], 0, facing[1]], max: 2 });
          if (hit?.body !== post) return -1;
          return FRONT_MIDDLE.findIndex(([, name]) => name === post);
        },
      },
    },
    {
      id: 'white-post-where',
      kind: 'hidden',
      text: 'Inside the box, where does the white post stand, as you face the box from the start?',
      options: PLACES.map(([option]) => option),
      answer: [0, 1, 2],
      witness: 'Look in through the slits (walking, free): v0\'s white post is the middle one through the back slit, at the back; v1\'s the middle one through the right side\'s, and set back on the right through the front\'s; v2\'s the rightmost through the right side\'s (whose right is the box\'s back) and the leftmost through the back\'s (whose left is the box\'s right), so the back right corner. The check sets the white peg in its socket (two actions), and the goal counts it.',
      check: {
        witness: ({ sim }) => setPeg({ sim, post: 'white post' }),
        read: ({ sim }) => placeOption({ sim, post: 'white post', places: PLACES }),
      },
    },
    {
      id: 'black-post-where',
      kind: 'hidden',
      text: 'Inside the box, where does the black post stand, as you face the box from the start?',
      options: PLACES.map(([option]) => option),
      answer: [1, 3, 4],
      witness: 'Look in through the slits (walking, free): v0\'s black post shows only through the right side\'s slit, in its middle; v1\'s is the leftmost through the front slit, at the front, and the rightmost through the left side\'s; v2\'s is the rightmost through the back slit and the leftmost through the left side\'s, so the back left corner. The check sets the black peg in its socket (two actions), and the goal counts it.',
      check: {
        witness: ({ sim }) => setPeg({ sim, post: 'black post' }),
        read: ({ sim }) => placeOption({ sim, post: 'black post', places: PLACES }),
      },
    },
    {
      id: 'empty-corners',
      kind: 'hidden',
      text: 'Which two of the corner sockets inside the box stand empty, as you face the box from the start?',
      options: EMPTY_CORNERS.map(([option]) => option),
      answer: [0, 2, 1],
      witness: 'Look in through two slits (walking, free): a post set back behind an empty corner shows narrower than one at the front, and the post beside it shows its side. v0: the left side\'s slit shows both its end posts set back (so do the front\'s left end and the back\'s right end, the box\'s left); v1: the front\'s right end and the back\'s right end; v2: the front slit\'s two end posts. The check sets the red peg in its socket (two actions, the solve\'s first), and the goal counts it.',
      check: {
        witness: ({ sim }) => setPeg({ sim, post: 'red post' }),
        read: ({ sim }) => {
          if (!goalCountsOne({ sim })) return -1;
          const corners: Cell[] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
          const empty = corners.filter((cell) => postAt({ sim, cell }) === null);
          return EMPTY_CORNERS.findIndex(([, cells]) => cells.length === empty.length
            && cells.every((cell) => empty.some((corner) => corner[0] === cell[0] && corner[1] === cell[1])));
        },
      },
    },
    {
      id: 'peg-on-bench',
      kind: 'intervention',
      text: 'If you set a peg down on the bench top, between the rack and the board, what happens?',
      // Where the peg ends: on the bench, in hand, on the floor, in a socket. None names the board's sockets or the rack
      // as the pegs' home, which the goal's options would read as hints.
      options: [
        'It stands on the bench where you set it',
        'It is refused, and stays in your hand',
        'It drops to the floor beside the bench',
        'It snaps into the nearest socket',
      ],
      answer: 1,
      witness: 'Take the red peg and set it on the bench top between the rack and the board, about 20 cm from the nearest socket of either (two actions): the put is refused ("It goes only in its place, or on the floor") and the peg stays in hand, in every version. A peg goes down only in a socket, on the board or in the rack, or on the floor; a put within 7 cm of a board socket goes into it.',
      check: {
        witness: ({ sim }) => {
          const rack = sim.bounds('rack'), board = sim.bounds('board'), bench = sim.position('bench');
          // Halfway between the rack's end and the board's edge nearest it, along the bench.
          const z = rack.min[2] > board.max[2] ? (rack.min[2] + board.max[2]) / 2 : (rack.max[2] + board.min[2]) / 2;
          const at = sim.surfaceBelow(bench[0], z, 2);
          if (!at) throw new Error('no bench top between the rack and the board');
          return [{ take: 'red peg' }, { put: 'red peg', at }];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === 'red peg' ? 1 : -1;
          if (sim.desc.seats.some((candidate) => sim.seated(candidate.id) === 'red peg')) return 3;
          const height = sim.position('red peg')[1], benchTop = sim.bounds('bench').max[1];
          // Standing on the bench top, or down on the floor, well below it.
          if (height > benchTop - 0.02) return 0;
          return height < benchTop / 2 ? 2 : -1;
        },
      },
    },
  ],
});
