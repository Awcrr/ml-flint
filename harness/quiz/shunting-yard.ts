//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shunting yard's quiz: a sliding-block board on a low table, nine wooden blocks each sliding only along its own groove,
// a cell a click, and stopping against any block in its way; the red block lies in the row of the frame's one gap, to be
// slid out onto the ledge beyond. The crux is that the blocks across the red block's row leave it only once others have
// moved. The versions are three layouts of the same blocks, so which block stops the red one, which block across its
// row one click clears and which way, and which way the grey block slides all follow the version.

import { dot, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved } from '../quiz.ts';

const CELL = 0.17; // a cell's side, as the room builds it
const CELLS = 6; // the board is six cells across
const BLOCKS = ['red block', 'yellow block', 'blue block', 'teal block', 'orange block', 'pink block', 'violet block', 'grey block', 'green block'];
// The ways a block slides, as the player faces the board from its near side: the far side is the room's -z.
const RIGHT: Vec3 = [1, 0, 0], LEFT: Vec3 = [-1, 0, 0], AWAY: Vec3 = [0, 0, -1], TOWARD_YOU: Vec3 = [0, 0, 1];
const WAYS = [RIGHT, LEFT, AWAY, TOWARD_YOU];

/** A cell of the board: its column from the left, its row from the far side, as the room's maps draw them. */
type Cell = [number, number];
type Click = Extract<SolutionStep, { click: string }>;

/** The board's cells each block covers as it stands, read from where the blocks are in the room: a cell's middle lies
 * inside a block's bounds, which stop 6 mm short of its cells' edges, so the middles are 79 mm clear of them. */
function cellsOf({ sim }: { sim: Sim }): Map<string, Cell[]> {
  const [boardX, , boardZ] = sim.position('board');
  const offset = (index: number) => (index - (CELLS - 1) / 2) * CELL;
  return new Map(BLOCKS.map((block) => {
    const { min, max } = sim.bounds(block);
    const covered: Cell[] = [];
    for (let column = 0; column < CELLS; column++) {
      for (let row = 0; row < CELLS; row++) {
        const x = boardX + offset(column), z = boardZ + offset(row);
        if (x > min[0] && x < max[0] && z > min[2] && z < max[2]) covered.push([column, row]);
      }
    }
    return [block, covered];
  }));
}

/** The row the red block lies in. */
const redRowOf = ({ cells }: { cells: Map<string, Cell[]> }): number => cells.get('red block')![0][1];

/** Whether a block covers a cell of the given row. */
const inRow = ({ cells, block, row }: { cells: Map<string, Cell[]>; block: string; row: number }): boolean =>
  cells.get(block)!.some(([, blockRow]) => blockRow === row);

/** The other blocks across the red block's row, from left to right by the first cell of it each covers. */
function acrossRedRow({ cells }: { cells: Map<string, Cell[]> }): { block: string; column: number }[] {
  const row = redRowOf({ cells });
  return BLOCKS.filter((block) => block !== 'red block' && inRow({ cells, block, row }))
    .map((block) => ({ block, column: Math.min(...cells.get(block)!.filter(([, blockRow]) => blockRow === row).map(([column]) => column)) }))
    .sort((first, second) => first.column - second.column);
}

/** The click that slides a block a stop the given way (a positive count a left click), or null where its groove runs
 * square to that way, read from its slide's axis and its handle's sign. */
function clickToward({ sim, block, way }: { sim: Sim; block: string; way: Vec3 }): Click | null {
  const handle = sim.handle(block);
  const joint = sim.desc.joints.find((candidate) => candidate.id === handle.joint)!;
  const along = dot(joint.axis, way);
  if (Math.abs(along) < 0.5) return null;
  return { click: block, times: Math.sign(along) * handle.sign };
}

/** Whether a click would step its block at all, not at the end of its travel that way (where the room refuses it). */
function canClick({ sim, step }: { sim: Sim; step: Click }): boolean {
  const handle = sim.handle(step.click);
  const joint = sim.desc.joints.find((candidate) => candidate.id === handle.joint)!;
  const next = sim.stop(handle.joint) + handle.sign * Math.sign(step.times);
  return next >= 0 && next < joint.stops!.length;
}

/** A block's clicks each way along its groove, from the room as first found, leaving out one the room would refuse. */
const clicksAlong = ({ sim, block, ways }: { sim: Sim; block: string; ways: Vec3[] }): Click[] => ways
  .map((way) => clickToward({ sim, block, way }))
  .filter((step): step is Click => step !== null && canClick({ sim, step }));

/** The ways a block slides from the room as first found: each way tried with one click on a fresh room, kept where the
 * block then moved visibly that way. */
function waysItSlides({ sim, block }: { sim: Sim; block: string }): Vec3[] {
  return WAYS.filter((way) => {
    const trial = atStart({ sim: new Sim(sim.desc) });
    const step = clickToward({ sim: trial, block, way });
    if (!step || !canClick({ sim: trial, step })) return false;
    const before = trial.position(block);
    const motion = play({ sim: trial, steps: [step] });
    return visiblyMoved({ motion, body: block }) && dot(sub(trial.position(block), before), way) >= SEEN.metres;
  });
}

const OUT_OF_ROW = [
  'Yes, by sliding it toward you',
  'Yes, by sliding it away from you',
  'No: it cannot move either way',
  'No: it moves, but stays across the row',
];
/** Which of OUT_OF_ROW's options a block meets: each way tried with one click on a fresh room, and whether it then
 * moved at all and still lies across the red block's row. */
function outOfRow({ sim, block }: { sim: Sim; block: string }): number {
  const row = redRowOf({ cells: cellsOf({ sim: atStart({ sim: new Sim(sim.desc) }) }) });
  const outcomes = [TOWARD_YOU, AWAY].map((way) => {
    const trial = atStart({ sim: new Sim(sim.desc) });
    const step = clickToward({ sim: trial, block, way });
    if (!step || !canClick({ sim: trial, step })) return 'stays';
    const motion = play({ sim: trial, steps: [step] });
    if (!visiblyMoved({ motion, body: block })) return 'stays';
    return inRow({ cells: cellsOf({ sim: trial }), block, row }) ? 'across' : 'out';
  });
  const [toward, away] = outcomes;
  if (toward === 'out' && away === 'out') return -1;
  if (toward === 'out') return 0;
  if (away === 'out') return 1;
  return outcomes.includes('across') ? 3 : 2;
}

/** The blocks across the red block's row in the room as first found. */
const acrossAtStart = ({ sim }: { sim: Sim }): { block: string; column: number }[] =>
  acrossRedRow({ cells: cellsOf({ sim: atStart({ sim: new Sim(sim.desc) }) }) });

// The blocks as they look: the room's violet block is purple in every first view.
const STOPPERS = ['orange block', 'yellow block', 'violet block', 'teal block'];
const CLEARERS = ['teal block', 'yellow block', 'violet block', 'grey block', 'orange block'];
const COUNTS = ['Seven', 'Eight', 'Ten', 'Nine'];
const COUNT_WORDS: Record<number, string> = { 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten' };

export default defineQuiz({
  room: 'shunting-yard',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Slide the red block halfway out through the gap, onto the ledge',
        'Slide the red block out through the gap, just clear of the board',
        'Slide the red block out through the gap, off the ledge\'s end',
        'Slide the red block out through the gap, to the ledge\'s end',
      ],
      answer: 3,
      witness: 'The first view shows the green outline at the far end of the ledge beyond the gap; the solve: balloons fall when the red block reaches it, against the ledge\'s end lip (a stop short, just clear of the board, it is a cell from the outline). The goal is "Slide the red block out through the gap in the frame."',
    },
    {
      id: 'block-count',
      kind: 'perception',
      text: 'How many blocks lie on the board?',
      options: COUNTS,
      answer: 3,
      witness: 'The first view: nine blocks of nine colours on the board in every layout, six two cells long and three three.',
      check: { witness: [], read: ({ sim }) => COUNTS.indexOf(COUNT_WORDS[sim.desc.bodies.filter((body) => BLOCKS.includes(body.id)).length]) },
    },
    {
      id: 'grey-slides',
      kind: 'wiring',
      text: 'Which way does a click slide the grey block?',
      options: ['Toward you or away from you', 'To your left or to your right', 'Whichever way you push it', 'It does not slide either way'],
      answer: [3, 0, 1],
      witness: 'The grey block clicked each way along its groove (one or two actions): in v0 it stands upright under the red block against the near frame and moves neither way; in v1 it stands upright by the gap and slides a cell toward you or away; in v2 it lies along the second row and slides a cell left (the orange block holds it on the right).',
      check: {
        witness: ({ sim }) => clicksAlong({ sim, block: 'grey block', ways: WAYS }),
        read: ({ sim }) => {
          const ways = waysItSlides({ sim, block: 'grey block' });
          const sideways = ways.includes(RIGHT) || ways.includes(LEFT), lengthways = ways.includes(AWAY) || ways.includes(TOWARD_YOU);
          if (sideways && lengthways) return 2;
          if (lengthways) return 0;
          return sideways ? 1 : 3;
        },
      },
    },
    {
      id: 'red-right',
      kind: 'intervention',
      text: 'If you try to slide the red block to the right, which block stops it?',
      options: ['The orange block', 'The yellow block', 'The purple block', 'The teal block'],
      answer: [0, 1, 2],
      witness: 'One click on the red block to the right: it presses against the block beside it and goes back to its stop, the orange in v0, the yellow in v1, the purple (the room\'s violet block) in v2 (v0\'s teal stands across the row further on).',
      check: {
        witness: ({ sim }) => [clickToward({ sim, block: 'red block', way: RIGHT })!],
        read: ({ sim, motion }) => {
          if (visiblyMoved({ motion, body: 'red block' })) return -1;
          const cells = cellsOf({ sim });
          const front = Math.max(...cells.get('red block')!.map(([column]) => column));
          const first = acrossRedRow({ cells }).find(({ column }) => column > front);
          return first && first.column === front + 1 ? STOPPERS.indexOf(first.block) : -1;
        },
      },
    },
    {
      id: 'which-clears',
      kind: 'hidden',
      text: 'Which block lying across the red block\'s row can be slid out of it with one click?',
      options: ['The teal block', 'The yellow block', 'The purple block', 'The grey block', 'The orange block'],
      answer: [4, 3, 4],
      witness: 'Each of the two blocks across the red row clicked toward you and away (three or four actions): one leaves the row (v0\'s orange toward you, v1\'s grey toward you, v2\'s orange away), the other is held both ways (v0\'s teal, v1\'s yellow, v2\'s purple).',
      check: {
        witness: ({ sim }) => acrossRedRow({ cells: cellsOf({ sim }) }).flatMap(({ block }) => clicksAlong({ sim, block, ways: [TOWARD_YOU, AWAY] })),
        read: ({ sim }) => {
          const clearing = acrossAtStart({ sim }).filter(({ block }) => outOfRow({ sim, block }) <= 1);
          return clearing.length === 1 ? CLEARERS.indexOf(clearing[0].block) : -1;
        },
      },
    },
    {
      id: 'rightmost-across',
      kind: 'hidden',
      text: 'Can the rightmost block lying across the red block\'s row be slid out of it with one click?',
      options: OUT_OF_ROW,
      answer: [2, 0, 1],
      witness: 'The rightmost block across the red row clicked toward you and away (two actions, one where it stands at the end of its travel): v0\'s teal is held by the pink block and the frame; v1\'s grey leaves the row a cell toward you; v2\'s orange leaves it a cell away.',
      check: {
        witness: ({ sim }) => clicksAlong({ sim, block: acrossRedRow({ cells: cellsOf({ sim }) }).at(-1)!.block, ways: [TOWARD_YOU, AWAY] }),
        read: ({ sim }) => outOfRow({ sim, block: acrossAtStart({ sim }).at(-1)!.block }),
      },
    },
  ],
});
