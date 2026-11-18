//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Net chute's quiz: a flat net of wooden plates round a pale run of boards on a tilted frame, a steel ball in a hopper at
// its head behind a gate, and a cup beyond its far end. The crux is mental folding: which plates fold up into walls on
// the downhill side of each stretch, which make each corner's end wall, which fold down into a ramp, and which must stay
// flat. The versions are three nets on the same run, so which plate rides up with each long wall (a lid, a tab or none)
// and whether the plate at the run's far end folds down follow the version.

import { quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, tryPlay, visiblyMoved, type Motion } from '../quiz.ts';

// The run as the room lays it (src/rooms/net-chute.ts), in the flat net's own terms: along its first stretch from the
// hopper's mouth, and across it toward the player, both downhill. Each stretch is a channel's width across; the first is
// four long, then the first corner's square, the second stretch across, and the last along again to its end.
const CHANNEL = 0.14;
const FIRST_STRETCH_END = 4 * CHANNEL, FIRST_CORNER_END = 5 * CHANNEL, LAST_STRETCH_END = 8 * CHANNEL;

/** A point in the board's own terms: along the first stretch, out of the boards' face, and across toward the player. */
interface Flat { along: number; out: number; across: number }
const flatOf = ({ sim, at }: { sim: Sim; at: Vec3 }): Flat => {
  const [along, out, across] = rotate(quatConj(sim.rotation('board')), sub(at, sim.position('board')));
  return { along, out, across };
};

/** A body's extent in the board's terms, along and across, from the corners of its box as it lies now. */
function flatBox({ sim, body }: { sim: Sim; body: string }): { along: [number, number]; across: [number, number] } {
  const { min, max } = sim.bounds(body);
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((corner) => flatOf({
    sim, at: [corner & 1 ? max[0] : min[0], corner & 2 ? max[1] : min[1], corner & 4 ? max[2] : min[2]],
  }));
  const alongs = corners.map((corner) => corner.along), acrosses = corners.map((corner) => corner.across);
  return { along: [Math.min(...alongs), Math.max(...alongs)], across: [Math.min(...acrosses), Math.max(...acrosses)] };
}

const middle = ([from, to]: [number, number]): number => (from + to) / 2;

// What else a long wall folded up takes with it: a plate hinged along its outer (free) edge, a lid; a tab hinged to its
// end; a plate across the stretch from it; or nothing.
const COMPANIONS = [
  'Nothing else: it folds up on its own',
  'A plate hinged along its outer edge',
  'A small tab hinged to one of its ends',
  'The plate across the stretch from it',
];
/**
 * Where a plate lay in the first view against a long wall as it lay then, as an option of COMPANIONS (1 to 3): beyond the
 * wall's outer edge and alongside it (1), beyond one of its ends (2), or on the far side of its hinge, across the stretch
 * (3); -1 anywhere else. The wall's hinge is on its edge nearest the run, its length along that edge.
 */
function placeAgainst({ first, wall, plate }: { first: Sim; wall: string; plate: string }): number {
  const wallBox = flatBox({ sim: first, body: wall }), hinge = flatOf({ sim: first, at: first.position(wall) });
  const lengthAlong = wallBox.along[1] - wallBox.along[0] > wallBox.across[1] - wallBox.across[0];
  const lengthKey = lengthAlong ? 'along' : 'across', outKey = lengthAlong ? 'across' : 'along';
  const outward = Math.sign(middle(wallBox[outKey]) - hinge[outKey]), reach = wallBox[outKey][1] - wallBox[outKey][0];
  const box = flatBox({ sim: first, body: plate });
  const out = (middle(box[outKey]) - hinge[outKey]) * outward, length = middle(box[lengthKey]);
  const alongWall = length > wallBox[lengthKey][0] && length < wallBox[lengthKey][1];
  if (out < -0.02) return 3;
  if (alongWall && out > 0.9 * reach) return 1;
  return !alongWall && out < reach + 0.02 ? 2 : -1;
}

/** The plates that moved visibly over a witness, but those it clicked. */
const movedWith = ({ sim, motion, clicked }: { sim: Sim; motion: Motion; clicked: string[] }): string[] =>
  [...new Set(sim.desc.handles.map((handle) => handle.body))]
    .filter((body) => !clicked.includes(body) && body !== 'gate' && visiblyMoved({ motion, body }));

/** Which of COMPANIONS one wall's fold up showed: every other plate that moved visibly with it, placed against it. */
function companionOption({ sim, motion, wall }: { sim: Sim; motion: Motion; wall: string }): number {
  const first = atStart({ sim: new Sim(sim.desc) });
  const kinds = new Set(movedWith({ sim, motion, clicked: [wall] }).map((plate) => placeAgainst({ first, wall, plate })));
  if (kinds.size === 0) return 0;
  return kinds.size === 1 ? [...kinds][0] : -1;
}

/** A plate hinged to the boards along the far side of the first stretch, lying beyond it in the first view (v2's back
 * wall), or null where the net has none. */
function farSidePlate({ sim }: { sim: Sim }): string | null {
  const found = sim.desc.handles.find((handle) => {
    const joint = sim.desc.joints.find((candidate) => candidate.id === handle.joint);
    if (joint?.kind !== 'hinge' || joint.a !== 'board') return false;
    const box = flatBox({ sim, body: handle.body });
    return box.across[1] < 0.01 && middle(box.along) < FIRST_STRETCH_END;
  });
  return found?.name ?? null;
}

// The long plates the lid question offers, as they look in the first view; the far side of the first stretch has a long
// plate only in v2, found by where it lies.
const LONG_PLATES = [
  'The one along the near side of the first stretch',
  'The one on the right of the stretch toward you',
  'The one along the near side of the last stretch',
  'The one along the far side of the first stretch',
];
/** The long plates in LONG_PLATES' order, by the room's names, and the far side's where the net has one. */
const longPlatesOf = ({ sim }: { sim: Sim }): string[] => {
  const farSide = farSidePlate({ sim });
  return ['first wall', 'second wall', 'third wall', ...(farSide ? [farSide] : [])];
};

const LEAVES = [
  'Over the near edge of its first stretch',
  'Over the far edge of its first stretch',
  'Straight on past its first corner',
  'Off the far end of its last stretch',
];
/**
 * Where the ball leaves the pale run once the gate is lifted on the room as first found, as an option of LEAVES: a fresh
 * room watched step by step, as a play's frames follow the ball (a check's witness is played through to rest, by when
 * the ball lies on the floor), and the ball's place in the board's terms the moment it has dropped 1.5 cm below where it
 * rests on the boards, off their edge. -1 where it never leaves them in 8 s, or leaves somewhere none of LEAVES says.
 */
function whereBallLeaves({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const resting = flatOf({ sim, at: sim.position('ball') }).out;
  if (!sim.click(sim.handle('gate').id, 1, 1).ok) return -1;
  const liftedAt = sim.time;
  while (sim.time - liftedAt < 8) {
    sim.step();
    const at = flatOf({ sim, at: sim.position('ball') });
    if (at.out > resting - 0.015) continue;
    if (at.along < FIRST_STRETCH_END) return at.across > CHANNEL / 2 ? 0 : 1;
    if (at.along > FIRST_CORNER_END - 0.02 && at.across < CHANNEL) return 2;
    return at.along > LAST_STRETCH_END ? 3 : -1;
  }
  return -1;
}

/** The plate hinged to the pale boards themselves furthest along the run: the one at its very end (v0's apron, which
 * carries the ramp; the ramp itself in the other nets). */
function endPlate({ sim }: { sim: Sim }): string {
  const onBoards = sim.desc.handles.filter((handle) => {
    const joint = sim.desc.joints.find((candidate) => candidate.id === handle.joint);
    return joint?.kind === 'hinge' && joint.a === 'board';
  });
  const alongOf = (body: string) => flatOf({ sim, at: sim.position(body) }).along;
  return onBoards.reduce((best, handle) => (alongOf(handle.body) > alongOf(best.body) ? handle : best)).name;
}

/** The hue spread (0 to 1, the largest channel less the smallest), lightness (their mean) and hue (degrees round the
 * colour wheel, red 0, green 120, blue 240) of a colour like '#4a5560'. */
const toneOf = ({ color }: { color: string }): { spread: number; lightness: number; hue: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const sector = spread === 0 ? 0
    : most === red ? ((green - blue) / spread + 6) % 6
    : most === green ? (blue - red) / spread + 2
    : (red - green) / spread + 4;
  return { spread, lightness: (most + least) / 2, hue: sector * 60 };
};

export default defineQuiz({
  room: 'net-chute',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four ends a ball run could want, about the cup, the run and the plates, none of them a near miss of the cup's.
      // The cup is in every one, so that how often it is named does not tell that it is there, and one other is a
      // target's end for it (knocked off its post), so that a cup does not pick out the end it catches the ball in.
      options: [
        'Roll the ball from the hopper so that it drops into the cup',
        'Roll the ball from the hopper to stop at the run\'s end, by the cup',
        'Roll the ball from the hopper into a box of folded plates by the cup',
        'Roll the ball from the hopper to knock the cup off its post',
      ],
      answer: 0,
      witness: 'The solve: the walls folded up, each corner\'s end wall up, the plate at the end of the run folded down into a ramp (v0\'s apron left flat), then the gate: the ball runs the chute, off the ramp\'s foot and drops into the cup, which stands fixed on its post, and balloons fall. The goal is "Roll the ball from the hopper into the cup."',
    },
    {
      id: 'ball-colour',
      kind: 'perception',
      // Four dark colours, so that none stands out as the odd one among bright decoys.
      text: 'What colour is the ball in the hopper?',
      options: ['Dark grey', 'Dark red', 'Dark green', 'Dark brown'],
      answer: 0,
      witness: 'The first view, in every version: the dark steel ball in the hopper at the head of the run, beside the red gate; the plates are light brown, the boards pale, the cup yellow.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const color = sim.desc.bodies.find((body) => body.id === 'ball')?.parts[0]?.color;
          if (typeof color !== 'string' || !color.startsWith('#')) return -1;
          const { spread, lightness, hue } = toneOf({ color });
          if (lightness > 0.5) return -1;
          if (spread < 0.15) return 0;
          if (hue < 15 || hue >= 345) return 1;
          if (hue >= 80 && hue < 170) return 2;
          return hue >= 15 && hue < 50 ? 3 : -1;
        },
      },
    },
    {
      id: 'second-wall-companion',
      kind: 'wiring',
      text: 'If you fold up the long plate on the right of the stretch that runs toward you, what else moves with it?',
      options: COMPANIONS,
      answer: [0, 1, 2],
      witness: 'Fold the second wall up (one action). In v0 it stands alone; in v1 the lid hinged along its free edge rides up with it, standing on as a taller wall; in v2 the end tab hinged to its far end, by the first corner, stands up with it across the end of the first stretch.',
      check: { witness: [{ click: 'second wall', times: 1 }], read: ({ sim, motion }) => companionOption({ sim, motion, wall: 'second wall' }) },
    },
    {
      id: 'lid-on-which-wall',
      kind: 'wiring',
      text: 'Which of these long plates, folded up, lifts a plate hinged along its outer edge with it?',
      options: LONG_PLATES,
      answer: [0, 1, 2],
      witness: 'Fold each long wall up in turn (three actions, four in v2 with its back wall): one carries a lid, hinged along its free edge, up with it, standing on as a taller wall: the first stretch\'s near wall in v0, the second stretch\'s in v1, the last stretch\'s in v2. v2\'s back wall, on the first stretch\'s far side, folds alone.',
      check: {
        witness: ({ sim }) => longPlatesOf({ sim }).map((plate) => ({ click: plate, times: 1 })),
        read: ({ sim, motion }) => {
          // Each plate that rose with the walls but was not clicked is put to the wall it lay alongside, beyond its outer
          // edge, in the first view: the wall that lifted it.
          const first = atStart({ sim: new Sim(sim.desc) }), walls = longPlatesOf({ sim: first });
          const riders = movedWith({ sim, motion, clicked: walls });
          const lifting = walls.flatMap((wall, index) => (riders.some((plate) => placeAgainst({ first, wall, plate }) === 1) ? [index] : []));
          return lifting.length === 1 ? lifting[0] : -1;
        },
      },
    },
    {
      id: 'gate-as-found',
      kind: 'intervention',
      text: 'If you lift the gate at the hopper as first found, where does the ball leave the pale run?',
      options: LEAVES,
      answer: 0,
      witness: 'Lift the gate (one action): the ball runs out along the first stretch and, the frame falling toward the player as well as along, drifts across it and drops over its near edge onto the flat wall there and off to the floor, 25 to 35 cm from the hopper, in every version.',
      check: { witness: [{ click: 'gate', times: 1 }], read: ({ sim }) => whereBallLeaves({ desc: sim.desc }) },
    },
    {
      id: 'plates-after-gate',
      kind: 'hidden',
      text: 'Once you have lifted the gate at the hopper, what will a click still move?',
      // The gate and the plates each held or free, so that "the controls lock once the ball is let go" (and so stay
      // locked until the reset, the ball gone) picks out every control held, not the plates alone.
      options: [
        'Any plate and the gate, as before',
        'Any plate, but not the gate',
        'The gate, but not any plate',
        'Neither the gate nor any plate',
      ],
      answer: 2,
      witness: 'Lift the gate (the obvious first try): within a second the ball has run off the near edge of the first stretch and dropped to the floor. Fold the last stretch\'s near wall, which the ball never reached, and the first stretch\'s, which it ran onto: neither moves. Then lower the gate (four actions): it comes down. The gate tipped a catch that let the glass down over the net, and every plate holds its stop until the reset (or an undo of the gate); the gate is not held.',
      check: {
        witness: [{ click: 'gate', times: 1 }, { click: 'third wall', times: 1 }, { click: 'first wall', times: 1 }, { click: 'gate', times: -1 }],
        tolerant: true,
        read: ({ motion, refused }) => {
          if (refused.includes(0)) return -1;
          const unreached = visiblyMoved({ motion, body: 'third wall' }), reached = visiblyMoved({ motion, body: 'first wall' });
          if (unreached !== reached) return -1;
          // The gate lowered again stands where it began, so it has not moved over the witness; held, it stands up.
          const gateFree = !refused.includes(3) && !visiblyMoved({ motion, body: 'gate' });
          if (reached) return gateFree ? 0 : 1;
          return gateFree ? 2 : 3;
        },
      },
    },
    {
      id: 'end-plate-down',
      kind: 'hidden',
      text: 'How far down does the plate hinged to the very end of the pale run fold?',
      // Of one form and about one length, none hedged; two that fold down and two that do not.
      options: [
        'Straight down, a quarter turn',
        'Part way down, to a slope',
        'Not down at all, only up',
        'Not at all, up or down',
      ],
      answer: [2, 1, 1],
      witness: 'Click the plate hinged to the end of the last stretch down (one action; where it will not go down, up as well, one more). In v0 that is the apron, which rests on a ledge and folds only up (the screen says it goes no further that way), carrying the ramp up on it; in v1 and v2 it is the ramp, which folds down 50 degrees and stops, a slope toward the cup.',
      check: {
        witness: ({ sim }) => [{ click: endPlate({ sim }), times: -1 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          const plate = endPlate({ sim: atStart({ sim: new Sim(sim.desc) }) });
          const degrees = motion.get(plate)!.degrees;
          if (refused.length || degrees < SEEN.degrees) {
            const { motion: up, refused: upRefused } = tryPlay({ sim, steps: [{ click: plate, times: 1 }] });
            const upDegrees = up.get(plate)!.degrees;
            if (!upRefused.length && upDegrees > 45) return 2;
            return upDegrees < SEEN.degrees ? 3 : -1;
          }
          return [-1, 1, 0, -1][bin({ value: degrees, edges: [SEEN.degrees, 70, 110] })];
        },
      },
    },
  ],
});
