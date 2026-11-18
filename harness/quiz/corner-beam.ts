//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Corner beam's quiz: an L-shaped passage of low board walls on a steel floor, a long timber beam down the middle of its
// near leg, and the beam's outline round the corner, flat along the back wall. The robot is solid and pushes what it
// walks into. The crux is moving a long body round a tight corner with the robot's own body in the way: pushed round at
// its far end the beam sticks across the corner, its near end swung out into the lane the robot came down; pushed
// against a side wall it is stuck there; and the passage round the corner is too narrow for the robot beside it. The
// room has one version, so no answer follows the version.

import { quatFromEuler, rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { solutionOf } from '../../src/core/builder.ts';
import room from '../../src/rooms/corner-beam.ts';
import { atStart, defineQuiz, goalHolds, tryPlay, turned } from '../quiz.ts';

type Point = [number, number];

/** The beam's box: its length along its own x and its width across it. */
function beamBox({ sim }: { sim: Sim }): { halfLength: number; halfWidth: number } {
  const shape = sim.desc.bodies.find((body) => body.id === 'beam')!.parts[0].shape;
  if (shape.kind !== 'box') throw new Error('the beam is no box');
  return { halfLength: shape.size[0] / 2, halfWidth: shape.size[2] / 2 };
}

/**
 * Where the beam's two ends lie on the floor, (x, z): `far` the end that lies away from the player as first found, `near`
 * the end before it. Which end is which is fixed in the beam, so it is found from the beam as the room builds it.
 */
function beamEnds({ sim }: { sim: Sim }): { far: Point; near: Point } {
  const centre = sim.position('beam');
  const along = rotate(sim.rotation('beam'), [beamBox({ sim }).halfLength, 0, 0]);
  const plus: Point = [centre[0] + along[0], centre[2] + along[2]];
  const minus: Point = [centre[0] - along[0], centre[2] - along[2]];
  const built = sim.desc.bodies.find((body) => body.id === 'beam')!;
  const builtAlong = rotate(quatFromEuler(built.rot), [1, 0, 0]);
  const [spawnX, spawnZ] = sim.desc.spawn.at;
  // The beam's +x end as built lies further from the spawn than its middle does, or nearer.
  const plusIsFar = Math.hypot(built.at[0] + builtAlong[0] - spawnX, built.at[2] + builtAlong[2] - spawnZ)
    > Math.hypot(built.at[0] - spawnX, built.at[2] - spawnZ);
  return plusIsFar ? { far: plus, near: minus } : { far: minus, near: plus };
}

/** The beam's ends on the room as first found. */
const startEnds = ({ sim }: { sim: Sim }) => beamEnds({ sim: atStart({ sim: new Sim(sim.desc) }) });

/** How far the beam has turned about the vertical since the room was first found, in degrees, either way. */
const beamSwung = ({ sim }: { sim: Sim }): number => Math.abs(
  turned({ sim, body: 'beam', axis: [0, 1, 0] }) - turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: 'beam', axis: [0, 1, 0] }),
);

/** How far the beam's near end stands off the nearer wall across the passage, beam to wall: rays both ways across the
 * room at waist height (over the beam, under the walls' tops) from the end's middle, less the beam's half width. */
function nearEndClearance({ sim }: { sim: Sim }): number {
  const { near } = beamEnds({ sim });
  const toWalls = [1, -1].map((way) => sim.firstHitAlong({ from: [near[0], 0.5, near[1]], dir: [way, 0, 0], max: 20 })?.distance ?? 20);
  return Math.min(...toWalls) - beamBox({ sim }).halfWidth;
}

/**
 * The most the beam turned (degrees, either way, from the room as first found) over walks on a fresh room, watched step
 * by step as a play's frames follow it: a beam that swung round and slid back rests where one that never swung does,
 * which a witness played through to rest cannot tell apart. Each walk is the replay's (walkThere in
 * src/core/replay.ts): straight to its point, given up once held back a second.
 */
function swingWatched({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): number {
  const watched = atStart({ sim: new Sim(sim.desc) });
  const startAngle = turned({ sim: watched, body: 'beam', axis: [0, 1, 0] });
  const swing = () => Math.abs(turned({ sim: watched, body: 'beam', axis: [0, 1, 0] }) - startAngle);
  let most = 0;
  for (const step of steps) {
    if (!('walk' in step)) throw new Error('only walks are watched');
    watched.walkTo({ at: step.walk });
    let nearest = Infinity, since = 0;
    while (watched.body!.heading && since <= 60) {
      watched.step();
      most = Math.max(most, swing());
      const feet = watched.body!.feet(), off = Math.hypot(feet[0] - step.walk[0], feet[2] - step.walk[1]);
      if (off < nearest - 0.005) { nearest = off; since = 0; } else since++;
    }
    watched.walk({ velocity: [0, 0] });
    // Let it come to rest, as a replay does after each walk, watching it still.
    for (let frame = 0; frame < 240 && !watched.atRest(); frame++) { watched.step(); most = Math.max(most, swing()); }
  }
  return most;
}

/** Walks played tolerantly on a fresh room as first found: the room after them. */
function freshAfter({ sim, steps }: { sim: Sim; steps: SolutionStep[] }): Sim {
  const after = atStart({ sim: new Sim(sim.desc) });
  tryPlay({ sim: after, steps });
  return after;
}

/** How far it is across the room at waist height (over the beam, under the walls' tops) from a point, both ways along a
 * horizontal line: the width of a passage there, wall to wall. */
function across({ sim, at, line }: { sim: Sim; at: Point; line: Vec3 }): number {
  return [1, -1].reduce((sum, way) => {
    const hit = sim.firstHitAlong({ from: [at[0], 0.5, at[1]], dir: [line[0] * way, 0, line[2] * way], max: 20 });
    return sum + (hit?.distance ?? 20);
  }, 0);
}

// The walks, from the start: behind the beam's near end, facing down the passage, which turns left at its far end. The
// player faces the room's -z, so its right is +x.
/** Step to the beam's right, walk down beside it, and walk left into the middle of its side: it slides to the left wall,
 * and the robot is held there. */
const MIDDLE_TO_LEFT_WALL: SolutionStep[] = [{ walk: [0.42, 3.15] }, { walk: [0.42, 1.125] }, { walk: [-0.28, 1.125] }];
/** Then back behind its near end, as close to the wall as the robot goes, and forward into the end. */
const ALONG_THE_WALL: SolutionStep[] = [{ walk: [0, 3.15] }, { walk: [-0.45, 3.15] }, { walk: [-0.45, 1.5] }];
/** Push the beam straight down the passage (the solution's first walk), walk down its right side into the corner, and
 * walk on along the back wall into the side of its far end, toward the turn, until held. */
const ROUND_INTO_THE_TURN: SolutionStep[] = [
  { walk: [0, 0.42] }, { walk: [0.43, 0.175] }, { walk: [0.42, -2.725] }, { walk: [-1.2, -2.725] },
];
/** Then back up the beam's right side, the way the robot came (as the solution's fifth and sixth walks go), past where
 * its near end lies. */
const BACK_UP_THE_PASSAGE: SolutionStep[] = [{ walk: [0.44, -2.2] }, { walk: [0.44, 1.0] }];
/** Walk down the beam's left side into the corner, and on into the passage round it. */
const INTO_THE_FAR_PASSAGE: SolutionStep[] = [{ walk: [-0.42, 3.15] }, { walk: [-0.42, -2.65] }, { walk: [-1.5, -2.65] }];

export default defineQuiz({
  room: 'corner-beam',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Push the beam round the corner, to lie along the back wall',
        'Push the beam round the corner, right to the end of that passage',
        'Turn the beam end for end, back where it first lay',
        'Push the beam into the recess in the side wall, out of the way',
      ],
      answer: 0,
      witness: 'The solve: the beam goes round the corner as a ladder slides down a wall, until it lies flat along the far leg\'s back wall, its end against the near leg\'s outer wall, in its outline; the balloons fall. The goal is "Push the beam round the corner into its outline." The outline shows from the first view, an orange band at the foot of the back wall.',
      check: {
        witness: solutionOf(room),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const { far, near } = beamEnds({ sim });
          // Lying across the room (its ends level in z), its far end well round the corner, left of the start.
          return Math.abs(far[1] - near[1]) < 0.3 && far[0] < sim.desc.spawn.at[0] - 1.5 ? 0 : -1;
        },
      },
    },
    {
      id: 'turn-side',
      kind: 'perception',
      text: 'Which way does the passage turn at its far end?',
      // Three options: that it turns at all, the other questions say.
      options: ['To the left', 'To the right', 'Both ways, left and right'],
      answer: 0,
      witness: 'The first view: down the passage, its left wall turns away left at the back and the back wall runs on left behind it; the right wall runs on to the back wall, a recess in it near the end.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // From the start: how far the back wall is, then how far the walls are to either side just in front of it. A
          // side open for more than 1.5 m is a leg turning that way.
          const [x, z] = sim.desc.spawn.at;
          const ahead = sim.firstHitAlong({ from: [x, 0.5, z], dir: [0, 0, -1], max: 20 });
          if (!ahead) return -1;
          const nearBack = z - ahead.distance + 0.3;
          const open = (way: number) => (sim.firstHitAlong({ from: [x, 0.5, nearBack], dir: [way, 0, 0], max: 20 })?.distance ?? 20) > 1.5;
          const left = open(-1), right = open(1);
          if (left && right) return 2;
          if (left) return 0;
          return right ? 1 : -1;
        },
      },
    },
    {
      id: 'far-end-round',
      kind: 'intervention',
      text: 'If you push the beam down to the back wall, then push its far end round into the turn, what happens?',
      // Two ways of sticking, so that neither the habit of puzzles (the obvious move fails) nor the ladder jammed in a
      // corner (touching the inside corner and both outer walls) picks the right one.
      options: [
        'It swings right round into the passage beyond',
        'It sticks partway round, its near end clear of the walls',
        'It sticks partway round, its near end against a side wall',
        'It swings round, then slides back when you stop',
      ],
      answer: 1,
      witness: 'Walk straight on into the beam until its far end is at the back wall, then down its right side into the corner and along the back wall into its far end (walks, no action): the far end slides along the back wall into the turn\'s mouth and the beam comes to rest against the inner corner, stuck about 24 degrees round, the robot held in the corner beneath it. Its near end swings 20 to 35 cm toward the right wall and stops 30 cm or more off it, out in the passage (21 to 25 degrees round for every aim tried, and for the agent\'s steps). The brief\'s trap.',
      check: {
        witness: ROUND_INTO_THE_TURN,
        tolerant: true,
        read: ({ sim, refused }) => {
          const before = startEnds({ sim }), after = beamEnds({ sim }), swung = beamSwung({ sim });
          // Round: lying across the room (its ends level in z), its far end well into the turn, left of the near leg.
          if (Math.abs(after.far[1] - after.near[1]) < 0.5 && after.far[0] < before.far[0] - 1.5) return 0;
          // At rest unturned, or nearly: swung and slid back, as the walks watched say, or never swung (no option).
          const most = swingWatched({ sim, steps: ROUND_INTO_THE_TURN });
          if (swung < 5) return most >= 10 ? 3 : -1;
          // Turned part of the way and resting there, no more than a little back from the most it swung, the robot held
          // short of where it walked: stuck. Then its near end, clear of the walls by 12 cm or more, or against one.
          if (!(swung >= 10 && most - swung < 5 && refused.includes(ROUND_INTO_THE_TURN.length - 1))) return -1;
          const clearance = nearEndClearance({ sim });
          if (clearance >= 0.12) return 1;
          return clearance < 0.04 ? 2 : -1;
        },
      },
    },
    {
      id: 'walk-back',
      kind: 'intervention',
      text: 'If you push the beam down to the back wall and its far end round into the turn, what happens as you walk back up the passage?',
      options: [
        'You walk past it, and it stays just as it is',
        'You push its near end aside as you pass',
        'You cannot get past: it shuts you in the corner',
        'You walk past it, and it swings on round the corner',
      ],
      answer: 1,
      witness: 'The trap (as far-end-round), then back up the beam\'s right side the way the robot came (walks, no action), as a play does once held in the corner: the beam\'s near end has swung out across that lane, leaving 30 cm of the robot\'s 52, so the robot walks back pushing it 35 to 50 cm toward the middle, and the beam turns back to 11 to 15 degrees, its far end still at the turn\'s mouth. Walked straight back from where it was held, the robot pushes the whole beam flat against the left wall instead. It is no dead end: this is where the solution\'s nudge leaves the beam.',
      check: {
        witness: [...ROUND_INTO_THE_TURN, ...BACK_UP_THE_PASSAGE],
        tolerant: true,
        read: ({ sim }) => {
          const stuck = freshAfter({ sim, steps: ROUND_INTO_THE_TURN });
          const atStuck = beamEnds({ sim: stuck }), now = beamEnds({ sim });
          // Back up the passage past where its near end lay, or held short of it, shut in.
          if (sim.body!.feet()[2] < atStuck.near[1] + 0.3) return 2;
          const swungOn = beamSwung({ sim }) - beamSwung({ sim: stuck });
          if (swungOn >= 10) return 3;
          const pushedAside = Math.abs(now.near[0] - atStuck.near[0]);
          if (pushedAside >= 0.15) return 1;
          return pushedAside < 0.05 && Math.abs(swungOn) < 3 ? 0 : -1;
        },
      },
    },
    {
      id: 'against-a-wall',
      kind: 'hidden',
      text: 'If you push the beam sideways against a side wall, then walk into its near end from behind, what does it do?',
      options: [
        'It slides on along the wall, ahead of you',
        'One end of it swings out from the wall',
        'It stays put, and you slide past its end',
        'It stays put, and you are stopped behind it',
      ],
      answer: 2,
      witness: 'Walk down the beam\'s right side and into the middle of it: it slides left to the wall, unturned. Walk back behind its near end, as close to the wall as you go, and forward (walks, no action): you cannot stand on its line so near the wall, so you slip off the corner of its end and walk on beside it, and it moves 1 to 4 cm (the same against the right wall, and with the robot anywhere from 30 to 49 cm off the passage\'s middle). Stuck there, it wants the reset, which a hint says.',
      check: {
        witness: [...MIDDLE_TO_LEFT_WALL, ...ALONG_THE_WALL],
        tolerant: true,
        read: ({ sim }) => {
          // Where the middle push left it, on a fresh room: it must lie along the wall, slid well over.
          const pushed = freshAfter({ sim, steps: MIDDLE_TO_LEFT_WALL });
          const start = startEnds({ sim }), atWall = beamEnds({ sim: pushed }), now = beamEnds({ sim });
          if (!(atWall.near[0] < start.near[0] - 0.4 && atWall.far[0] < start.far[0] - 0.4)) return -1;
          // Out from the wall is +x, the wall being on the left.
          const out = Math.max(now.near[0] - atWall.near[0], now.far[0] - atWall.far[0]);
          const along = Math.abs(sim.position('beam')[2] - pushed.position('beam')[2]);
          if (out > 0.1) return 1;
          if (along > 0.2) return 0;
          if (along > 0.1) return -1;
          // Hardly moved: the robot beside it, past its near end, or still behind it.
          return sim.body!.feet()[2] < now.near[1] ? 2 : 3;
        },
      },
    },
    {
      id: 'far-passage-width',
      kind: 'hidden',
      text: 'How wide is the passage round the corner, compared with the one you start in?',
      // Two narrower options, the right one not the middling one: "narrower, but not barely enterable", the guess from
      // the words, picks a middling narrower option.
      options: ['Wider', 'About as wide', 'About three-quarters as wide', 'About half as wide'],
      answer: 3,
      witness: 'Walk down the beam\'s left side into the corner and on round it (walks, no action): the passage there is 70 cm wide to the near one\'s 1.5 m, room for the robot (52 cm) but not for the robot beside the beam (20 cm), so the beam is driven round from the near passage. It is out of sight from the start.',
      check: {
        witness: INTO_THE_FAR_PASSAGE,
        tolerant: true,
        read: ({ sim }) => {
          // Wall to wall across each passage: the near one at the start, side to side; the far one front to back, where
          // the walk round the corner ends (the robot there, or held short of it), whatever the robot did.
          const into = INTO_THE_FAR_PASSAGE[INTO_THE_FAR_PASSAGE.length - 1];
          if (!('walk' in into)) return -1;
          const far = across({ sim, at: into.walk, line: [0, 0, 1] });
          const near = across({ sim, at: sim.desc.spawn.at, line: [1, 0, 0] });
          // Three-quarters is 0.75 and half 0.5; the edges lie well clear of the 0.47 it is.
          const share = far / near;
          if (share >= 1.2) return 0;
          if (share >= 0.875) return 1;
          if (share >= 0.625) return 2;
          return share >= 0.35 ? 3 : -1;
        },
      },
    },
  ],
});
