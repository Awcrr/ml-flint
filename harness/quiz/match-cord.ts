//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Match cord's quiz: two weights hang on ropes over the ends of a plank, a ball in a cradle at its middle, and one cord
// joins the ropes, zigzagging across a board under a rail with a tuft of tinder at each of its eight crossings. A flint
// lock on a carriage lights the tuft beneath it, and fire runs both ways along the cord at one speed, so only the tuft
// halfway along the cord drops both weights together. The versions hang loops of extra cord over the board's edge, so
// which tufts drop the left weight first, and so what the third tuft does, follow the version.

import { add, dot, length, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, turned } from '../quiz.ts';

/** The tufts, left to right as the player faces the board: tuft 1 starts under the lock's pan. */
const TUFTS = Array.from({ length: 8 }, (_, index) => `tuft ${index + 1}`);

/** The tufts that have caught (alight now, or burnt out), by their number from the left. */
const caughtTufts = ({ sim }: { sim: Sim }): number[] =>
  TUFTS.flatMap((tuft, index) => (sim.alight(tuft) || sim.burnt(tuft) ? [index + 1] : []));

/** The moves that light a tuft, by its number from the left: the carriage clicked along to it from the first, then the
 * cock clicked once. */
const strikeAt = ({ tuft }: { tuft: number }): SolutionStep[] => [
  ...(tuft > 1 ? [{ click: 'carriage', times: tuft - 1 }] : []),
  { click: 'cock', times: 1 },
];

/**
 * How long after the cock's click over a tuft each rope burns through, in seconds: the same move as strikeAt, played on
 * a fresh room and watched step by step, as a play's frames follow it (a check's witness is played through to rest
 * before its read, which keeps no order of events). Infinity for a rope still whole 20 s on.
 */
function partings({ desc, tuft }: { desc: RoomDesc; tuft: number }): { left: number; right: number } {
  const sim = atStart({ sim: new Sim(desc) });
  if (tuft > 1) play({ sim, steps: [{ click: 'carriage', times: tuft - 1 }] });
  if (!sim.click(sim.handle('cock').id, 1, 1).ok) throw new Error('the cock refused its click');
  const struckAt = sim.time;
  const parted = { left: Infinity, right: Infinity };
  while (sim.time - struckAt < 20 && (parted.left === Infinity || parted.right === Infinity)) {
    sim.step();
    for (const side of ['left', 'right'] as const) {
      if (parted[side] === Infinity && sim.burnt(`${side} rope`)) parted[side] = sim.time - struckAt;
    }
  }
  return parted;
}

const FIRST_DOWN = ['The left weight', 'The right weight', 'Both at the same moment', 'Neither: the fire goes out first'];
/** Which of FIRST_DOWN's options a strike gave: the weight whose rope parted first, both where they parted within 0.2 s
 * of each other (they part on the same step at the cord's middle, 0.6 s or more apart anywhere else), or neither. */
function firstDownOption({ left, right }: { left: number; right: number }): number {
  if (left === Infinity && right === Infinity) return 3;
  if (Math.abs(left - right) < 0.2) return 2;
  return left < right ? 0 : 1;
}

/** The one tuft a witnessed strike lit, by its number from the left, or null where it lit none or more than one. */
function tuftLit({ sim }: { sim: Sim }): number | null {
  const lit = caughtTufts({ sim });
  return lit.length === 1 ? lit[0] : null;
}

/**
 * The tuft halfway along the cord from one rope to the other, by the cord as the room lays it (its fuse's points): the
 * one whose crossing lies nearest the middle of its length. Each tuft's place along the cord is where the cord passes
 * nearest it.
 */
function halfwayTuft({ sim }: { sim: Sim }): number {
  const path = sim.desc.fuses[0].points.map((point) => point.at);
  const pieces = path.slice(1).map((end, index) => ({ start: path[index], run: sub(end, path[index]) }));
  const total = pieces.reduce((sum, piece) => sum + length(piece.run), 0);
  const alongCord = (at: Vec3): number => {
    let best = { distance: Infinity, along: 0 }, before = 0;
    for (const { start, run } of pieces) {
      const runLength = length(run);
      const share = runLength > 0 ? Math.min(1, Math.max(0, dot(sub(at, start), run) / (runLength * runLength))) : 0;
      const distance = length(sub(at, add(start, scale(run, share))));
      if (distance < best.distance) best = { distance, along: before + share * runLength };
      before += runLength;
    }
    return best.along;
  };
  const offMiddle = TUFTS.map((tuft) => Math.abs(alongCord(sim.position(tuft)) - total / 2));
  return offMiddle.indexOf(Math.min(...offMiddle)) + 1;
}

/** The most an arm turns over a click on it (degrees), on a fresh room watched step by step for 4 s: an arm that swung
 * over and back rests where it began, which a witness played through to rest cannot tell from one that never moved. */
function armSwing({ desc, arm }: { desc: RoomDesc; arm: 'cock' | 'frizzen' }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startAngle = turned({ sim, body: arm, axis: [0, 0, 1] });
  if (!sim.click(sim.handle(arm).id, 1, 1).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, Math.abs(turned({ sim, body: arm, axis: [0, 0, 1] }) - startAngle));
  }
  return most;
}

// What a click on either of the carriage's two arms does, as first found: the left (the cock, a flint in its jaws) swings
// over onto the right and the tuft below catches; the right (the frizzen) tips over and stays, a toggle, lighting nothing.
// Asked of each arm in the same words, so that neither question marks one arm as the decoy.
const ARM = [
  'It tips over, and the tuft below catches fire',
  'It tips over and stays there, lighting nothing',
  'It tips over and springs back, lighting nothing',
  'It does not move, and lights nothing',
];
const armOption = ({ sim, arm }: { sim: Sim; arm: 'cock' | 'frizzen' }): number => {
  if (caughtTufts({ sim }).length) return 0;
  // Where the arm stood as first found (the cock leans 20 degrees left of upright, the frizzen stands upright).
  const startAngle = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: arm, axis: [0, 0, 1] });
  if (Math.abs(turned({ sim, body: arm, axis: [0, 0, 1] }) - startAngle) >= 45) return 1;
  // Back where it began at rest: whether it swung over on the way and back, or never moved.
  const most = armSwing({ desc: sim.desc, arm });
  if (most >= 45) return 2;
  return most < SEEN.degrees ? 3 : -1;
};

/** The hue (degrees) and lightness (0 to 1, the mean of the largest and smallest channel) of a colour like '#dcd6f0'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'match-cord',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Drop both weights onto the plank, the ball left at its middle',
        'Drop both weights onto the plank, the ball rolled to its left end',
        'Drop both weights onto the plank, the ball rolled to its right end',
        'Drop both weights onto the plank, the ball rolled off to the floor',
      ],
      answer: 0,
      witness: 'The solve: the carriage clicked along to the tuft halfway along the cord and the cock clicked; both ropes part on the same step, both weights land in their outlines at the plank\'s ends and the ball stays in its cradle, the plank level. The goal is "Drop both weights onto the plank, with the ball still in its cradle."',
    },
    {
      id: 'wall-colour',
      kind: 'perception',
      text: 'What colour are the walls of the room?',
      options: ['Pale purple', 'Pale green', 'Pale yellow', 'White'],
      answer: 0,
      witness: 'The first view, in every version: pale lavender walls behind the gallows, a darker purple floor (the room\'s twilight palette, walls #dcd6f0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, lightness } = hueOf({ color: paletteById(sim.desc.palette).wall });
          if (lightness > 0.97) return 3;
          // A pale blue-violet (#dcd6f0, hue 254) shows lavender in the first view: of the options, pale purple.
          if (hue >= 225 && hue <= 320) return 0;
          if (hue >= 90 && hue <= 160) return 1;
          return hue >= 40 && hue <= 70 ? 2 : -1;
        },
      },
    },
    {
      id: 'left-arm-click',
      kind: 'wiring',
      text: 'What does one click on the carriage\'s left arm do?',
      options: ARM,
      answer: 0,
      witness: 'Click the cock (the left arm, leaning left, a flint in its jaws) once (one action): it swings over onto the frizzen, sparks fall through the pan, and the first tuft catches; the cock stays down on its stop.',
      check: { witness: [{ click: 'cock', times: 1 }], read: ({ sim }) => armOption({ sim, arm: 'cock' }) },
    },
    {
      id: 'short-arm-click',
      kind: 'wiring',
      text: 'What does one click on the carriage\'s right arm do?',
      options: ARM,
      answer: 1,
      witness: 'Click the frizzen (the right arm, upright) once (one action): it tips 80 degrees over to the right, off the pan, and stays there, a toggle, lighting nothing. The first strike of the cock knocks it over the same way, so a play that strikes sees it stay down too.',
      check: { witness: [{ click: 'frizzen', times: 1 }], read: ({ sim }) => armOption({ sim, arm: 'frizzen' }) },
    },
    {
      id: 'first-strike-ball',
      kind: 'intervention',
      text: 'If you light the yellow tuft under the carriage as first found, what does the ball do?',
      options: [
        'It stays at the plank\'s middle',
        'It rolls to the plank\'s left end and stops',
        'It rolls off the plank\'s left end to the floor',
        'It rolls to the plank\'s right end and stops',
        'It rolls off the plank\'s right end to the floor',
      ],
      answer: 1,
      witness: 'Click the cock as first found (one action): the first tuft lights and the fire runs both ways along the cord. The first tuft is left of the cord\'s middle in every version, so the left rope parts first (0.6 to 3 s before the right), the plank tips left to its stop, and the ball rolls to the left end, where the lip of the weight\'s tray stops it on the plank.',
      check: {
        witness: strikeAt({ tuft: 1 }),
        read: ({ sim }) => {
          const ball = sim.position('ball'), plank = sim.position('plank');
          const leftward = ball[0] < plank[0];
          if (ball[1] < plank[1] - 0.4) return leftward ? 2 : 4;
          if (Math.abs(ball[0] - plank[0]) < 0.15) return 0;
          if (ball[0] < plank[0] - 0.5) return 1;
          return ball[0] > plank[0] + 0.5 ? 3 : -1;
        },
      },
    },
    {
      id: 'third-tuft',
      kind: 'intervention',
      text: 'If you light the third of the eight yellow tufts, counting from the left, which weight comes down first?',
      options: FIRST_DOWN,
      answer: [2, 0, 1],
      witness: 'The carriage clicked two stops along, then the cock (two actions). The third tuft is halfway along the cord in v0, so both ropes part on the same step (the solve); it is left of halfway in v1 (the sixth), so the left rope parts first (1.8 s before the right), and right of it in v2 (the second), so the right parts first (0.6 s): there the plank tips that way and the ball rolls out of its cradle. Asked of the third tuft, not the fourth beside the board\'s middle, so that in v0 neither the weight on its side of the board nor the other is right.',
      check: {
        witness: strikeAt({ tuft: 3 }),
        read: ({ sim }) => (tuftLit({ sim }) === 3 ? firstDownOption(partings({ desc: sim.desc, tuft: 3 })) : -1),
      },
    },
    {
      id: 'left-first-tufts',
      kind: 'hidden',
      text: 'Counting from the left, which of the eight yellow tufts, set alight, bring the left weight down first?',
      options: ['Only the first', 'The first two', 'The first three', 'The first four', 'The first five'],
      answer: [1, 4, 0],
      witness: 'Every tuft left of the one halfway along the cord drops the left weight first: the first two in v0 (halfway is the third: 8 bands of loop on the left, 2 on the right), the first five in v1 (the sixth: 2 and 8), only the first in v2 (the second: 10 and none). Strike at the last of them, then on a fresh room at the next (four actions at most): the left rope parts first, then both part on the same step, the solve. The first four, half the board, is the trap.',
      check: {
        // The last tuft short of halfway along the cord, as the room lays the cord.
        witness: ({ sim }) => strikeAt({ tuft: Math.max(1, halfwayTuft({ sim }) - 1) }),
        read: ({ sim }) => {
          const last = tuftLit({ sim });
          if (last === null) return -1;
          // Fire runs both ways at one speed, so a tuft further left only drops the left weight sooner: where the left
          // weight stops coming down first is the end of the run.
          const here = firstDownOption(partings({ desc: sim.desc, tuft: last }));
          const next = firstDownOption(partings({ desc: sim.desc, tuft: last + 1 }));
          if (here !== 0 || next === 0) return -1;
          // How many tufts drop the left weight first, as an option: one to five.
          return last <= 5 ? last - 1 : -1;
        },
      },
    },
  ],
});
