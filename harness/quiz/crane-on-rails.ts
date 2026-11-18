//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crane on rails' quiz: a slewing crane on a rail carriage, a crate on a stand in the fork at its arm's tip, and a lock
// pin with a red disc head through a lug on the carriage, holding it at home. The crux: the crane must lift its own
// pin, its fork swung in under the disc and raised. The versions mirror the room (v1) and move the arm's stops and the
// pin's, so the stop at which the fork comes over the pin, swung toward the far end of the track or away, follows the
// version: the first or the second in v0, the first or the third in v1, the second or the third in v2.

import { scale, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** How far apart two bodies stand across the floor, in metres, heights aside. */
const acrossFloor = ({ sim, from, to }: { sim: Sim; from: string; to: string }): number => {
  const [fromAt, toAt] = [sim.position(from), sim.position(to)];
  return Math.hypot(fromAt[0] - toAt[0], fromAt[2] - toAt[2]);
};

/** The fork stands over the pin: its middle within 15 cm of the pin across the floor (each stop lies a metre round
 * from the next or more, so the fork at any other stop is half a metre off it or more). */
const forkOverPin = ({ sim }: { sim: Sim }): boolean => acrossFloor({ sim, from: 'fork', to: 'pin' }) < 0.15;

/** Which way along the floor the track's far end lies from home: the way the carriage's slide runs to its last stop. */
function farEndward({ sim }: { sim: Sim }): Vec3 {
  const joint = sim.desc.joints.find((candidate) => candidate.id === sim.handle('carriage').joint)!;
  const stops = joint.stops!;
  return scale(joint.axis, stops[stops.length - 1] - stops[0]);
}

/** Where a point on the floor stands from the track's middle line, in metres: across it, signed (one side plus, the
 * other minus), and along it from the carriage, plus toward the far end. */
function fromTrack({ sim, at: [x, z] }: { sim: Sim; at: [number, number] }): { across: number; along: number } {
  const along = farEndward({ sim }), carriageAt = sim.position('carriage');
  const norm = Math.hypot(along[0], along[2]);
  return {
    across: ((x - carriageAt[0]) * along[2] - (z - carriageAt[2]) * along[0]) / norm,
    along: ((x - carriageAt[0]) * along[0] + (z - carriageAt[2]) * along[2]) / norm,
  };
}
const onFloor = ({ sim, body }: { sim: Sim; body: string }): [number, number] => {
  const at = sim.position(body);
  return [at[0], at[2]];
};

/** The way of a click on the arm's handle (1, the handle's way, or -1) that swings the fork toward the track's far end,
 * found by trying one on a fresh room. */
function towardFarEnd({ desc }: { desc: RoomDesc }): 1 | -1 {
  const sim = atStart({ sim: new Sim(desc) });
  const farward = farEndward({ sim });
  const before = sim.position('fork');
  play({ sim, steps: [{ click: 'jib', times: 1 }] });
  const after = sim.position('fork');
  const along = (after[0] - before[0]) * farward[0] + (after[2] - before[2]) * farward[2];
  return along > 0 ? 1 : -1;
}

/** On a fresh room, the arm clicked a stop at a time toward the far end, or away from it: at which stop (1 for the
 * first) the fork first stands over the pin, or null within four. */
function stopAtPin({ desc, toward }: { desc: RoomDesc; toward: boolean }): number | null {
  const way = towardFarEnd({ desc }) * (toward ? 1 : -1);
  const sim = atStart({ sim: new Sim(desc) });
  for (let stop = 1; stop <= 4; stop++) {
    play({ sim, steps: [{ click: 'jib', times: way }] });
    if (forkOverPin({ sim })) return stop;
  }
  return null;
}

/** The clicks that bring the fork over the pin, the arm swung toward the far end or away from it: one click a stop,
 * each its own step, as a player makes them and as witnessCost then counts them (a step of several stops it would
 * count as one Shift-click, which jumps them all and shows none on the way). */
function toPin({ desc, toward }: { desc: RoomDesc; toward: boolean }): SolutionStep[] {
  const stop = stopAtPin({ desc, toward });
  if (stop === null) throw new Error('the fork never came over the pin');
  const way = towardFarEnd({ desc }) * (toward ? 1 : -1);
  return Array.from({ length: stop }, (): SolutionStep => ({ click: 'jib', times: way }));
}

/** How high the fork stands over where it started, in metres: down at the start, 26 cm up when raised. */
const forkRaise = ({ sim }: { sim: Sim }): number =>
  sim.position('fork')[1] - atStart({ sim: new Sim(sim.desc) }).position('fork')[1];

export default defineQuiz({
  room: 'crane-on-rails',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do? Sides are as you first face the room.',
      // Every option sets the crate in its outline at the far end, and none names the stand, so that a stand waiting
      // for the crate picks none out ("the stand at the far end" would be picked among floor, rails and deck, as a
      // pick-and-place puzzle's second stand). They differ in where at the far end: beyond the track or this side of
      // it as you start (the mirrored v1 swaps the two), or on the track itself.
      options: [
        'Set the crate in its outline at the far end, beyond the track',
        'Set the crate in its outline at the far end, this side of the track',
        'Set the crate in its outline at the far end, between the rails',
        'Set the crate in its outline at the far end, on the carriage\'s deck',
      ],
      answer: [0, 1, 0],
      witness: 'The first view: the crate\'s outline, an orange box, stands on the stand at the track\'s far end, beyond the track from you in v0 and v2 and on your side of it in v1, the room mirrored. The solve: the pin lifted out on the fork and stood on bare floor, the crate lifted, the carriage run to the far end and the fork let down; balloons fall with the crate in the outline on the far stand. The goal is "Set the crate in its outline on the stand at the far end of the track."',
      // Where the crate's outline stands: at the far end, past half the carriage's run from home; then which side of
      // the track's line, against the side the player starts on, or within 40 cm of the line, up on the deck or down
      // between the rails (as crate-side reads the crate).
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'crate')!.at;
          const place = fromTrack({ sim, at: [outline[0], outline[2]] });
          const eye = fromTrack({ sim, at: sim.desc.spawn.at });
          if (place.along < 0.5 * Math.hypot(...farEndward({ sim }))) return -1;
          if (Math.abs(place.across) < 0.4) return outline[1] > 0.3 ? 3 : 2;
          return Math.sign(place.across) === Math.sign(eye.across) ? 1 : 0;
        },
      },
    },
    {
      id: 'crate-side',
      kind: 'perception',
      text: 'As you first face the room, where does the crate stand?',
      options: ['Beyond the track from you', 'Between you and the track', 'On the track, between the rails', 'On the carriage, beside the tower'],
      answer: [0, 1, 0],
      witness: 'The first view, the track running across it from near right to far left: the crate on its stand in the fork beyond the track in v0 and v2, on your side of it in v1, the room mirrored.',
      // Which side of the track's line the crate stands on, against the side the player starts on (its spawn), each by
      // its offset across the track from the carriage; within 40 cm of the line it is on the track or the carriage.
      check: {
        witness: [],
        read: ({ sim }) => {
          const crate = fromTrack({ sim, at: onFloor({ sim, body: 'crate' }) });
          const eye = fromTrack({ sim, at: sim.desc.spawn.at });
          if (Math.abs(crate.across) < 0.4) return Math.abs(crate.along) < 0.4 ? 3 : 2;
          return Math.sign(crate.across) === Math.sign(eye.across) ? 1 : 0;
        },
      },
    },
    {
      id: 'stop-at-post',
      kind: 'wiring',
      text: 'If you swing the crane\'s arm toward the far end of the track a stop at a time, at which stop is its fork over the red-topped post?',
      options: ['The first', 'The second', 'The third', 'The fourth'],
      answer: [0, 0, 1],
      witness: 'The arm clicked toward the far end a stop at a time (one or two clicks, the solution\'s first move, one or two actions): the fork comes over the post at the first stop in v0 (a third of a turn, ahead on the left) and v1 (a third of a turn the other way, ahead on the right), and at the second in v2, past bare floor ahead on the right at a sixth of a turn to the post straight out on the left at half a turn.',
      check: {
        witness: ({ sim }) => toPin({ desc: sim.desc, toward: true }),
        read: ({ sim }) => {
          const stop = stopAtPin({ desc: sim.desc, toward: true });
          return stop !== null && forkOverPin({ sim }) ? stop - 1 : -1;
        },
      },
    },
    {
      id: 'post-other-way',
      kind: 'hidden',
      text: 'If you swing the crane\'s arm away from the far end of the track a stop at a time, at which stop is its fork over the red-topped post?',
      options: ['The fourth', 'The third', 'The first', 'The second'],
      answer: [3, 1, 1],
      witness: 'The arm clicked away from the far end a stop at a time (two or three clicks, two or three actions): the fork comes over the post at the second stop in v0, past bare floor behind on the left by the track\'s near end; at the third in v1, past bare floor behind on the right and straight across the track; and at the third in v2, past bare floor behind on the right and behind on the left.',
      check: {
        witness: ({ sim }) => toPin({ desc: sim.desc, toward: false }),
        read: ({ sim }) => {
          const stop = stopAtPin({ desc: sim.desc, toward: false });
          return stop !== null && forkOverPin({ sim }) ? [2, 3, 1, 0][stop - 1] ?? -1 : -1;
        },
      },
    },
    {
      id: 'swing-crate',
      kind: 'intervention',
      text: 'If you swing the crane\'s arm one stop, what happens to the crate?',
      // No option says the crate stands on a stand, so that "the fork starts under it, not lifted" does not leave only
      // the crate staying put (as a stand named would, "the question calls it its stand"): a crate on a fork let
      // down may as well ride round on it or be pushed. None has the arm held back, which the other questions, swinging
      // it stop by stop either way, rule out.
      options: [
        'It swings round with the arm, riding on the fork',
        'It is knocked down onto the floor by the fork',
        'It stays where it is as the fork swings away',
        'It is pushed a little way round, still upright',
      ],
      answer: 2,
      witness: 'One click of the arm either way (one action): it swings a stop round and the crate stays on its stand, unmoved, since the fork starts down, its lips 3 cm under the crate\'s board, and slides out from under it; its arms pass either side of the crate without touching it.',
      check: {
        witness: [{ click: 'jib', times: 1 }],
        // The arm swung (else no option); then the crate unmoved; down on the floor; on the fork at its new stop; or
        // moved but left behind, still upright (tilted under 30 degrees).
        read: ({ sim, motion }) => {
          if (motion.get('jib')!.degrees < SEEN.degrees) return -1;
          if (motion.get('crate')!.metres < SEEN.metres) return 2;
          if (sim.position('crate')[1] < 0.35) return 1;
          if (acrossFloor({ sim, from: 'crate', to: 'fork' }) < 0.15) return 0;
          return motion.get('crate')!.degrees < 30 ? 3 : -1;
        },
      },
    },
    {
      id: 'lift-post',
      kind: 'hidden',
      text: 'If you swing the crane\'s arm until its fork is at the red-topped post, then raise the fork, what does the post do?',
      options: ['It stays put; the fork rises alone', 'It rises with the fork', 'It tips over and falls', 'It rises a little, then jams'],
      answer: 1,
      witness: 'The arm swung to the post with the fork down (one or two clicks), then the fork raised (one), the solution\'s first two moves, two or three actions: the fork\'s lips have slid in under the disc, which stands 4 cm over them, and lift the post 22 cm, its foot clear of the carriage\'s lug.',
      check: {
        witness: ({ sim }) => [...toPin({ desc: sim.desc, toward: true }), { click: 'fork', times: 1 }],
        // Risen 15 cm or more with the fork; risen less, held back short; not moved, the fork risen without it; or tipped.
        read: ({ sim, motion }) => {
          if (motion.get('pin')!.degrees >= 30) return 2;
          const pinRise = sim.position('pin')[1] - atStart({ sim: new Sim(sim.desc) }).position('pin')[1];
          if (pinRise >= 0.15) return 1;
          if (pinRise >= SEEN.metres) return 3;
          return motion.get('pin')!.metres < SEEN.metres && forkRaise({ sim }) >= 0.1 ? 0 : -1;
        },
      },
    },
  ],
});
