//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sorter's bench's quiz: two open crates on a bench, each holding six wooden pieces sorted by some rule, and six loose
// pieces between them in front of a spring balance. The crux is induction by handling: colour nearly sorts the crates,
// size and shape not at all, and what sorts them without exception shows only when a piece is turned over or weighed.
// The versions change that feature (a hole in the underside of the left crate's pieces; the left crate's pieces hollow;
// a groove along the underside against one across it), so what an underside shows and what the balance reads follow it.

import { length, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, bin, defineQuiz, play } from '../quiz.ts';

/** The pieces a player can take, as the room first lies: the crates' examples and the loose ones on the bench. */
const pieces = ({ desc }: { desc: RoomDesc }): string[] => desc.bodies.filter((body) => body.carry).map((body) => body.id);

/** Which pieces lie in a crate as the room is first found, by where they lie: within the crate's bounds, x and z. */
function piecesIn({ desc, crate }: { desc: RoomDesc; crate: 'left crate' | 'right crate' }): string[] {
  const fresh = atStart({ sim: new Sim(desc) });
  const { min, max } = fresh.bounds(crate);
  return pieces({ desc }).filter((piece) => {
    const at = fresh.position(piece);
    return at[0] > min[0] && at[0] < max[0] && at[2] > min[2] && at[2] < max[2];
  });
}

/** The loose pieces on the bench as first found: lying between the two crates. */
function loosePieces({ desc }: { desc: RoomDesc }): string[] {
  const fresh = atStart({ sim: new Sim(desc) });
  const leftEnd = fresh.bounds('left crate').max[0], rightEnd = fresh.bounds('right crate').min[0];
  return pieces({ desc }).filter((piece) => {
    const at = fresh.position(piece);
    return at[0] > leftEnd && at[0] < rightEnd;
  });
}

/**
 * Take a piece and set it back down where it lay, turned over (two actions), its underside then up. A few degrees past
 * the half turn, as a hand turns it: a block then lies on its top face, and a ridge, which an exact half turn leaves
 * balanced on its ridge, falls onto a sloping face with its underside toward the player.
 */
const turnOver = ({ sim, piece, holder }: { sim: Sim; piece: string; holder: string }): SolutionStep[] => {
  const at = sim.position(piece), under = sim.position(holder);
  return [{ take: piece }, { put: piece, on: holder, offset: [at[0] - under[0], at[2] - under[2]], rot: [185, 0, 0] }];
};

// What a piece's underside shows: the room draws its mark (a hole's dark mouth, or a stopped groove) as a dark part on
// the underside, or none. A piece lies with its length along its own x, so a groove longer in x runs along it. Two holes
// and two grooves, so that no mark stands apart from a pair (of one hole and two grooves, the hole would be picked as
// the odd one out); the square hole is in no version.
const UNDERSIDE = ['A dark round hole', 'A dark square hole', 'A dark groove along its length', 'A dark groove across it', 'No mark at all'];
function markOf({ desc, piece }: { desc: RoomDesc; piece: string }): number {
  const marks = desc.bodies.find((body) => body.id === piece)!.parts.filter((part) => part.visualOnly && part.at[1] < 0);
  if (!marks.length) return 4;
  if (marks.length > 1) return -1;
  const { shape } = marks[0];
  if (shape.kind === 'cylinder') return 0;
  if (shape.kind !== 'box') return -1;
  // A groove is several times longer than it is wide (8 times along, 4 across); a square hole would be about as long.
  const elongation = shape.size[0] / shape.size[2];
  if (elongation > 1.5) return 2;
  return elongation < 1 / 1.5 ? 3 : 1;
}

/** Which of UNDERSIDE's options a piece turned over shows: its mark, read once it lies set down with its underside
 * facing up, or up and toward the player (who faces the room's -z), so a frame shows it; -1 if it is not lying so. */
function undersideOption({ sim, piece }: { sim: Sim; piece: string }): number {
  if (sim.held() !== null) return -1;
  const [, up, towardPlayer] = rotate(sim.rotation(piece), [0, -1, 0]);
  if (!(up > 0.9 || (up > 0.3 && towardPlayer > 0.5))) return -1;
  return markOf({ desc: sim.desc, piece });
}

/** How far the pan has sunk from where it hangs as first found, in metres. */
const panSink = ({ sim }: { sim: Sim }): number => atStart({ sim: new Sim(sim.desc) }).position('pan')[1] - sim.position('pan')[1];

/** Whether a piece lies on the pan: set down, within the pan's bounds across. */
const onPan = ({ sim, piece }: { sim: Sim; piece: string }): boolean => {
  if (sim.held() === piece) return false;
  const { min, max } = sim.bounds('pan'), at = sim.position(piece);
  return at[0] > min[0] && at[0] < max[0] && at[2] > min[2] && at[2] < max[2];
};

/** A piece's solid part (its body, not its drawn mark): a box for a block, a hull for a ridge, in its colour. */
const solidOf = ({ desc, piece }: { desc: RoomDesc; piece: string }) => desc.bodies.find((body) => body.id === piece)!.parts.find((part) => !part.visualOnly)!;

/** Whether a piece looks yellow (the room's ochre, '#d9a441') rather than blue ('#5b82bd'): more red in it than blue. */
function isYellow({ desc, piece }: { desc: RoomDesc; piece: string }): boolean {
  const colour = solidOf({ desc, piece }).color;
  const rgb = typeof colour === 'number' ? colour : typeof colour === 'string' && /^#[0-9a-f]{6}$/i.test(colour) ? parseInt(colour.slice(1), 16) : null;
  if (rgb === null) throw new Error(`${piece} has no colour`);
  return ((rgb >> 16) & 0xff) > (rgb & 0xff);
}

/** The two loose yellow blocks, as the questions name them by their looks: the loose pieces that are yellow and a box,
 * the smaller (its length) the small one. As first found they lie at the two ends of the back row. */
function looseYellowBlocks({ desc }: { desc: RoomDesc }): { small: string; large: string } {
  const blocks = loosePieces({ desc }).filter((piece) => isYellow({ desc, piece }) && solidOf({ desc, piece }).shape.kind === 'box');
  if (blocks.length !== 2) throw new Error(`${blocks.length} loose yellow blocks`);
  const lengthOf = (piece: string) => { const { shape } = solidOf({ desc, piece }); return shape.kind === 'box' ? shape.size[0] : 0; };
  const [small, large] = blocks.sort((first, second) => lengthOf(first) - lengthOf(second));
  if (lengthOf(large) < 1.2 * lengthOf(small)) throw new Error('the loose yellow blocks are of one size');
  return { small, large };
}

/** The piece under the crosshair as the room starts: the first body along the line from the eye at the spawn to where
 * it looks (the loose pieces' back row's middle piece, a large blue ridge); null if no piece is. */
function underCrosshair({ desc }: { desc: RoomDesc }): string | null {
  const fresh = atStart({ sim: new Sim(desc) });
  const eye: Vec3 = [desc.spawn.at[0], EYE, desc.spawn.at[1]];
  const towards = sub(desc.spawn.look, eye);
  const hit = fresh.firstBodyAlong({ from: eye, dir: scale(towards, 1 / length(towards)), max: 6 });
  return hit !== null && pieces({ desc }).includes(hit) ? hit : null;
}

/** Which of UNDERSIDE's options the piece under the crosshair as the room starts shows turned over, if it is blue as the
 * question names it; -1 if no piece, or a yellow one, is under the crosshair. */
function crosshairUnderside({ sim }: { sim: Sim }): number {
  const piece = underCrosshair({ desc: sim.desc });
  if (piece === null || isYellow({ desc: sim.desc, piece })) return -1;
  return undersideOption({ sim, piece });
}

/** The piece lying nearest a crate's front left or front right corner, as first found. */
function cornerPiece({ desc, crate, side }: { desc: RoomDesc; crate: 'left crate' | 'right crate'; side: 'left' | 'right' }): string {
  const fresh = atStart({ sim: new Sim(desc) });
  const { min, max } = fresh.bounds(crate);
  const corner = [side === 'left' ? min[0] : max[0], max[2]];
  const distance = (piece: string) => Math.hypot(fresh.position(piece)[0] - corner[0], fresh.position(piece)[2] - corner[1]);
  return piecesIn({ desc, crate }).sort((first, second) => distance(first) - distance(second))[0];
}

/** Put the two loose yellow blocks on the pan, the small first and the large beside it: four actions. */
const bothOnPan = ({ desc }: { desc: RoomDesc }): SolutionStep[] => {
  const { small, large } = looseYellowBlocks({ desc });
  return [
    { take: small }, { put: small, on: 'pan', offset: [0, -0.07] },
    { take: large }, { put: large, on: 'pan', offset: [0, 0.06] },
  ];
};

export default defineQuiz({
  room: 'sorters-bench',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option sorts the loose pieces into the crates, the plain reading of loose pieces between two crates,
      // which would pick out an option alone in it. None turns on colour: the questions on undersides and the balance
      // say colour is not the rule, which would pick out leaving each crate's odd-coloured piece over swapping them.
      // Two by two, they differ in whether all of the loose pieces go in or all but one, and in whether the pan is left
      // empty or holds a piece.
      options: [
        'Put each loose piece in its crate, and nothing on the pan',
        'Put each loose piece in its crate, and one crate piece on the pan',
        'Put each loose piece but one in its crate, and nothing on the pan',
        'Put each loose piece but one in its crate, and that one on the pan',
      ],
      answer: 0,
      witness: 'The solve: each of the six loose pieces put into the crate whose pieces share its hidden feature (twelve actions), the crates\' own pieces left in them, and the room is solved with nothing on the pan. The goal is "Put each piece on the bench into the crate it belongs in."',
    },
    {
      id: 'loose-count',
      kind: 'perception',
      text: 'How many pieces lie loose on the bench, between the two crates?',
      options: ['Four', 'Five', 'Six', 'Eight'],
      answer: 2,
      witness: 'The first view, in every version: two rows of three in front of the balance, yellow and blue.',
      check: { witness: [], read: ({ sim }) => ({ 4: 0, 5: 1, 6: 2, 8: 3 } as Record<number, number>)[loosePieces({ desc: sim.desc }).length] ?? -1 },
    },
    {
      id: 'left-corner-underside',
      kind: 'hidden',
      text: 'What is on the underside of the large yellow block at the left crate\'s front left corner?',
      options: UNDERSIDE,
      answer: [0, 4, 2],
      witness: 'Take the large yellow block at the left crate\'s front left and set it back turned over (two actions): a dark round hole in v0, nothing in v1 (the left crate\'s pieces are hollow, which only the balance shows), a groove along its length in v2. Every left-crate piece has the same, so turning any of them over shows it.',
      check: {
        witness: ({ sim }) => turnOver({ sim, piece: cornerPiece({ desc: sim.desc, crate: 'left crate', side: 'left' }), holder: 'left crate' }),
        read: ({ sim }) => undersideOption({ sim, piece: cornerPiece({ desc: sim.desc, crate: 'left crate', side: 'left' }) }),
      },
    },
    {
      id: 'right-corner-underside',
      kind: 'hidden',
      text: 'What is on the underside of the large blue block at the right crate\'s front right corner?',
      options: UNDERSIDE,
      answer: [4, 4, 3],
      witness: 'Take the large blue block at the right crate\'s front right and set it back turned over (two actions): nothing in v0 and v1, a groove across it near one end in v2. Every right-crate piece has the same, so turning any of them over shows it.',
      check: {
        witness: ({ sim }) => turnOver({ sim, piece: cornerPiece({ desc: sim.desc, crate: 'right crate', side: 'right' }), holder: 'right crate' }),
        read: ({ sim }) => undersideOption({ sim, piece: cornerPiece({ desc: sim.desc, crate: 'right crate', side: 'right' }) }),
      },
    },
    {
      id: 'middle-underside',
      kind: 'intervention',
      text: 'If you turn over the blue piece under the crosshair as the room starts, what is on its underside?',
      options: UNDERSIDE,
      answer: [0, 4, 3],
      witness: 'Take the blue piece under the crosshair as the room starts (a large ridge, the middle of the loose pieces\' back row) and set it back turned over (two actions): it falls onto a sloping face, its underside toward the player (or, turned exactly a half turn, balances on its ridge, underside up), and shows a dark round hole in v0, nothing in v1, a groove across it in v2. It belongs in the left crate in v0 and v1, the right in v2.',
      check: {
        witness: ({ sim }) => {
          const piece = underCrosshair({ desc: sim.desc });
          if (piece === null) throw new Error('no piece under the crosshair as the room starts');
          return turnOver({ sim, piece, holder: 'bench' });
        },
        read: crosshairUnderside,
      },
    },
    {
      id: 'left-block-weighed',
      kind: 'intervention',
      text: 'If you set the large yellow block from the left crate\'s front left corner on the empty pan, where does the pointer stop?',
      // The board's thirds, of one form, since an option alone in being the middle and most specific of three would be
      // picked so; none is "where it was", which no wooden block could leave it at.
      options: ['In the top third of the board', 'In the middle third of the board', 'In the bottom third of the board'],
      answer: [2, 0, 2],
      witness: 'Take it and set it on the pan (two actions): solid in v0 and v2, it sinks the pan 18 cm, nine of the board\'s twelve bands, a band into its bottom third (the pan\'s stop, 22.5 cm, is in the last band); hollow in v1, a third of that, 6 cm, three bands, a band inside its top third.',
      check: {
        witness: ({ sim }) => {
          const piece = cornerPiece({ desc: sim.desc, crate: 'left crate', side: 'left' });
          return [{ take: piece }, { put: piece, on: 'pan' }];
        },
        read: ({ sim }) => {
          if (!onPan({ sim, piece: cornerPiece({ desc: sim.desc, crate: 'left crate', side: 'left' }) })) return -1;
          // The board is twelve bands of 2 cm down from the empty pan's pointer, four to a third: its thirds' edges are
          // 8 and 16 cm, and the pan's stop, at 22.5 cm, is in the last band. A pan that did not sink is none.
          const sink = panSink({ sim });
          return sink < 0.015 ? -1 : bin({ value: sink, edges: [0.08, 0.16] });
        },
      },
    },
    {
      id: 'back-row-heavier',
      kind: 'hidden',
      text: 'Which is heavier: the small yellow block or the large yellow block lying loose on the bench?',
      options: ['The small one', 'The large one', 'They weigh about the same'],
      answer: [1, 2, 1],
      witness: 'The small one (the left of the loose pieces\' back row; the other small yellow piece is a ridge) on the pan, then the large one (the right of that row) beside it (four actions): the small sinks the pan 6.3 cm; the large adds over twice that in v0 and v2 (16 cm, to the pan\'s stop), and about as much again in v1, where it is hollow (6.0 cm).',
      check: {
        witness: ({ sim }) => bothOnPan({ desc: sim.desc }),
        read: ({ sim }) => {
          const { small: smallBlock, large: largeBlock } = looseYellowBlocks({ desc: sim.desc });
          if (!onPan({ sim, piece: smallBlock }) || !onPan({ sim, piece: largeBlock })) return -1;
          // What the small one alone sank the pan, as the frame after the second action showed it.
          const first = atStart({ sim: new Sim(sim.desc) });
          play({ sim: first, steps: bothOnPan({ desc: sim.desc }).slice(0, 2) });
          const small = panSink({ sim: first }), large = panSink({ sim }) - small;
          if (small < 0.015) return -1;
          const ratio = large / small;
          if (ratio > 1.6) return 1;
          if (ratio < 1 / 1.6) return 0;
          return ratio > 0.75 && ratio < 1.33 ? 2 : -1;
        },
      },
    },
  ],
});
