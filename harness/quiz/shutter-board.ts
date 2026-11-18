//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shutter board's quiz: a board of nine holes with four coloured pegs fixed in it behind glass, a wooden shutter held up
// over it by a bolt, and across the room an empty board of the same nine holes behind a glass sash, a tray of six pegs
// on a bench below it. The crux is memory: the bolt drops the shutter over the pattern for good, and its fall, on a
// cable over the ceiling, is what lifts the sash off the empty board, so the pattern must be learnt first. The versions
// change only which four colours stand in which holes, which the first view shows and only the solve tests.

import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { atStart, defineQuiz, visiblyMoved, whichMoved } from '../quiz.ts';

/** The hue (degrees, 0 to 360), how grey (the spread of the channels, 0 to 1) and how light (0 to 1) a colour like
 * '#d6342a' is. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number; light: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least, light = (most + least) / 2;
  if (spread === 0) return { hue: 0, spread, light };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread, light };
};

/** A peg's colour by the name a player gives it, or null for one that is none of the six plainly. */
const colourName = ({ color }: { color: string }): string | null => {
  const { hue, spread, light } = hueOf({ color });
  if (spread < 0.15) return light > 0.7 ? 'white' : light < 0.3 ? 'black' : null;
  if (spread < 0.3) return null;
  if (hue < 20 || hue >= 340) return 'red';
  if (hue >= 35 && hue < 70) return 'yellow';
  if (hue >= 100 && hue < 170) return 'green';
  return hue >= 200 && hue < 250 ? 'blue' : null;
};

/** The heads of the pegs fixed in the board under the shutter: the round parts of the board's body wider than its holes'
 * dark marks, where each stands and its colour. */
const fixedPegHeads = ({ sim }: { sim: Sim }): { at: Vec3; color: string }[] => {
  const board = sim.desc.bodies.find((body) => body.id === 'first board');
  if (!board) throw new Error('no first board');
  const origin = sim.position('first board');
  return board.parts
    .filter((part) => part.shape.kind === 'cylinder' && part.shape.radius > 0.02 && typeof part.color === 'string')
    .map((part) => ({ at: [origin[0] + part.at[0], origin[1] + part.at[1], origin[2] + part.at[2]] as Vec3, color: part.color as string }));
};

/** The dark marks of the board's nine holes, where each is. */
const holeMarks = ({ sim }: { sim: Sim }): Vec3[] => {
  const board = sim.desc.bodies.find((body) => body.id === 'first board')!;
  const origin = sim.position('first board');
  return board.parts
    .filter((part) => part.shape.kind === 'cylinder' && part.shape.radius < 0.02 && part.visualOnly)
    .map((part) => [origin[0] + part.at[0], origin[1] + part.at[1], origin[2] + part.at[2]] as Vec3);
};

/** Whether a peg's head stands at a hole's mark, within 3 cm either way (the holes are 15 cm apart). */
const standsAt = ({ head, mark }: { head: { at: Vec3 }; mark: Vec3 }): boolean =>
  Math.abs(head.at[0] - mark[0]) < 0.03 && Math.abs(head.at[1] - mark[1]) < 0.03;

/** The first of the board's holes with no peg in it, as the room is built. */
const emptyHole = ({ sim }: { sim: Sim }): Vec3 => {
  const heads = fixedPegHeads({ sim });
  const hole = holeMarks({ sim }).find((mark) => !heads.some((head) => standsAt({ head, mark })));
  if (!hole) throw new Error('every hole of the first board holds a peg');
  return hole;
};

/** A point on the bench top beside the tray, clear of the tray, and one on the floor in the room's middle. */
const besideTray = ({ sim }: { sim: Sim }): Vec3 => {
  const bench = sim.bounds('bench'), tray = sim.bounds('tray');
  return [(tray.max[0] + bench.max[0]) / 2, bench.max[1], (bench.min[2] + bench.max[2]) / 2];
};
const onFloor = ({ sim }: { sim: Sim }): Vec3 => {
  const bench = sim.bounds('bench');
  return [bench.min[0] - 0.4, 0, bench.min[2] - 0.8];
};

/** The shutter's height as first found, on a fresh room. */
const shutterStart = ({ sim }: { sim: Sim }): number => atStart({ sim: new Sim(sim.desc) }).position('shutter')[1];

const BAR = 'bolt';
/** The peg the witnesses take: the tray's first, white in every version. */
const PEG = 'white peg';

// The bottom row's pegs in each option, by colour name.
const BOTTOM_ROW = [['yellow'], ['blue', 'red'], ['green'], ['white', 'black']];

export default defineQuiz({
  room: 'shutter-board',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two readings of the copy (as each board is seen from in front of it, or each peg on the same side of the room,
      // the one other reading the room's header names) by two counts of pegs used, so that the habit of copying a shown
      // pattern picks out two options, not one. The counts are of pegs used, not left over, and neither is the tray's
      // six, so neither the habit of leaving spare pieces nor that of using every one picks a count. None speaks of
      // holes left empty, which would tell the perception question that the pattern has gaps.
      options: [
        'Copy the board with coloured pegs onto the empty one, four pegs used',
        'Copy the board with coloured pegs onto the empty one, five pegs used',
        'Mirror the board with coloured pegs onto the empty one, four pegs used',
        'Mirror the board with coloured pegs onto the empty one, five pegs used',
      ],
      answer: 0,
      witness: 'The solve (nine actions): the bolt drawn, then each of the four colours on the first board taken from the tray and set in the same hole of the second, as each board looks from in front of it, the other five holes left empty and two of the six pegs unused; balloons fall. The goal is "Fill the second board with pegs to match the first." Looking at the first board, in the first view or from nearer, shows its four pegs, which rules out five used.',
    },
    {
      id: 'bottom-row',
      kind: 'perception',
      text: 'In the board with coloured pegs, which pegs are in the bottom row?',
      options: ['A yellow one, and no other', 'A blue one and a red one', 'A green one, and no other', 'A white one and a black one'],
      answer: [0, 1, 2],
      witness: 'The first view: the board behind glass under the raised shutter, its bottom row as the player faces it holding a yellow peg in the middle in v0, a blue peg at the left and a red at the right in v1, a green peg at the right in v2.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const marks = holeMarks({ sim });
          if (marks.length !== 9) return -1;
          const bottom = Math.min(...marks.map((mark) => mark[1]));
          const names = fixedPegHeads({ sim }).filter((head) => Math.abs(head.at[1] - bottom) < 0.03).map((head) => colourName(head));
          if (names.includes(null)) return -1;
          const shown = [...new Set(names as string[])].sort().join(',');
          return BOTTOM_ROW.findIndex((colours) => [...colours].sort().join(',') === shown);
        },
      },
    },
    {
      id: 'bar-moves',
      kind: 'wiring',
      text: 'Apart from the wooden panel, what does one click on the bar sticking out beside it move?',
      // Each option names a part of its own, so none is singled out by being named, and none is the glass over the
      // coloured pegs, which would tell peg-in-pattern that a glass covers that board.
      options: ['The glass on the opposite wall', 'The tray of pegs on the bench', 'The board with coloured pegs', 'Nothing but the bar itself'],
      answer: 0,
      witness: 'Click the bolt once (one action, the solution\'s first and the brief\'s trap): it draws back 7 cm, the shutter falls 68 cm over the first board, and the glass sash on the opposite wall rises as far off the second board, pulled by the cable from the shutter\'s head over the ceiling; turning round shows it up. The tray and the first board are fixed.',
      check: {
        witness: [{ click: BAR, times: 1 }],
        // The bar moves whatever else does, and the question takes the panel's fall as given, so only the glass, the tray
        // and the board tell the options apart.
        read: ({ motion }) => {
          if (!visiblyMoved({ motion, body: 'shutter' })) return -1;
          return whichMoved({ motion, options: [['sash'], ['tray'], ['first board'], []] });
        },
      },
    },
    {
      id: 'bar-twice',
      kind: 'intervention',
      text: 'If you click the bar sticking out beside the wooden panel twice, where is the panel then?',
      options: ['Down at the bottom of its frame', 'Up at the top, where it started', 'Stopped partway down its frame'],
      answer: 0,
      witness: 'Click the bolt twice (two actions; the second click of a part on its end stop works it back, as a right click does): the first drops the shutter over the first board, the second pushes the bolt back in, 4 cm over the fallen shutter\'s head, and the shutter stays down. Nothing raises it again but starting the room over.',
      check: {
        witness: [{ click: BAR, times: 1 }, { click: BAR, times: -1 }],
        read: ({ sim, motion }) => {
          // The bar is back in where it started, as the second click leaves it.
          if (motion.get(BAR)!.metres > 0.01) return -1;
          const drop = shutterStart({ sim }) - sim.position('shutter')[1];
          if (drop > 0.6) return 0;
          if (Math.abs(drop) < 0.03) return 1;
          return drop > 0.1 && drop < 0.5 ? 2 : -1;
        },
      },
    },
    {
      id: 'peg-in-pattern',
      kind: 'intervention',
      text: 'If you take a peg from the tray and set it in an empty hole of the board with coloured pegs, where is that peg then?',
      // Two outcomes where the peg goes and two where it does not, so that neither the habit of a peg board taking any
      // peg nor the habit of the obvious move failing picks one out.
      options: ['Standing in that hole', 'Still held in your hand', 'Back in its hole in the tray', 'On the floor under the board'],
      answer: 1,
      witness: 'Take a peg and set it at an empty hole of the first board (two actions: a peg in hand tried in the holes in plain view at the start): the glass in front of the board stops it, the put is refused, and the peg stays in the hand. The same in every empty hole of every version, with the shutter up.',
      check: {
        witness: ({ sim }) => [{ take: PEG }, { put: PEG, at: emptyHole({ sim }) }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (sim.held() === PEG) return refused.includes(1) ? 1 : -1;
          const at = sim.position(PEG), hole = emptyHole({ sim });
          if (Math.abs(at[0] - hole[0]) < 0.05 && Math.abs(at[1] - hole[1]) < 0.05 && Math.abs(at[2] - hole[2]) < 0.08) return 0;
          if (sim.desc.seats.some((seat) => seat.id.startsWith('tray hole') && sim.seated(seat.id) === PEG)) return 2;
          return at[1] < 0.2 ? 3 : -1;
        },
      },
    },
    {
      id: 'set-down',
      kind: 'hidden',
      text: 'Can a peg from the tray be set down on the bench beside the tray, or on the floor?',
      options: ['Yes, on either one', 'On the bench, but not on the floor', 'On the floor, but not on the bench', 'On neither of them'],
      answer: 3,
      witness: 'Take a peg and set it on the bench beside the tray, then on the floor (three actions; a fourth, taking it back off the bench, only had it gone down there): both are refused, since a peg goes only into a hole of the tray or of the empty board, so the pattern cannot be laid out on the floor before the shutter is dropped.',
      check: {
        // The second take is refused while the peg is still in the hand, and takes it back off the bench had it gone down
        // there, so the floor is tried either way.
        witness: ({ sim }) => [
          { take: PEG }, { put: PEG, at: besideTray({ sim }) },
          { take: PEG }, { put: PEG, at: onFloor({ sim }) },
        ],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          const onBench = !refused.includes(1), onTheFloor = !refused.includes(3);
          if (onBench && onTheFloor) return 0;
          if (onBench) return 1;
          if (onTheFloor) return 2;
          return sim.held() === PEG ? 3 : -1;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change only which four colours stand in which holes of the board under the shutter, '
    + 'which the first view shows (the perception question asks the bottom row, and its answer follows the version) and '
    + 'only the solve tests (nine actions: the bolt, then four takes and puts), since the room says nothing of a peg in a '
    + 'right or a wrong hole until all nine are right. The bolt, the shutter, the cable, the sash, the tray and its order, '
    + 'the glass over the first board and every hole of the second taking any peg are the same in all three, so every '
    + 'move of four actions or fewer (the bolt clicked once or twice, a peg taken, refused at the first board, on the '
    + 'bench or the floor, or set in the open board) does the same in each.',
});
