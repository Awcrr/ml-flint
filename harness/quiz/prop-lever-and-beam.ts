//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Prop, lever and beam's quiz: an oak beam lies level on a stone post and a slick yellow prop; a gripper in a green
// frame grips a wooden plank (the room's push rod) and drives it into a bar behind the prop, which swings and draws the
// prop out, and the beam tips about the post's edge onto whatever block stands on one of three small stands under it.
// The crux is that a block's top stands a fixed drop below the beam, so the same block tips it steeper the nearer the
// post it stands. The versions change the red block's height and the stands', so where its top comes against the beam's
// outline follows.

import type { Vec3 } from '../../src/core/math.ts';
import { trig } from '../../src/core/exact-math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SeatDef, SolutionStep } from '../../src/core/types.ts';
import { SEEN, bin, defineQuiz, visiblyMoved } from '../quiz.ts';

/** A body's first part's size, a box in every body asked about here (a jaw's plate, the rod, a block, the beam). */
const boxSize = ({ sim, body }: { sim: Sim; body: string }): Vec3 => {
  const shape = sim.desc.bodies.find((candidate) => candidate.id === body)!.parts[0].shape;
  if (shape.kind !== 'box') throw new Error(`${body}'s first part is no box`);
  return shape.size;
};

/** Where a body was built, as the room is first found (the gripper's parts and the rod stand as built). */
const builtAt = ({ sim, body }: { sim: Sim; body: string }): Vec3 => sim.desc.bodies.find((candidate) => candidate.id === body)!.at;

/** The player's facing over the floor as it first stands (from the spawn toward what it looks at), and its right,
 * (-fz, fx) for a facing (fx, fz). */
const facingOf = ({ desc }: { desc: RoomDesc }): { forward: [number, number]; right: [number, number] } => {
  const { at: [spawnX, spawnZ], look } = desc.spawn;
  const facing = [look[0] - spawnX, look[2] - spawnZ], facingLength = trig.hypot(facing[0], facing[1]);
  const forward: [number, number] = [facing[0] / facingLength, facing[1] / facingLength];
  return { forward, right: [-forward[1], forward[0]] };
};

/** The seats of the small stands under the beam, left to right as the player first faces them (the left-hand one is
 * the furthest from the post under the beam). */
const standSeats = ({ sim }: { sim: Sim }): SeatDef[] => {
  const { right } = facingOf({ desc: sim.desc });
  const across = (seat: SeatDef) => seat.at[0] * right[0] + seat.at[2] * right[1];
  return sim.desc.seats.filter((seat) => /^bracket seat/.test(seat.name)).sort((a, b) => across(a) - across(b));
};

/** The red block taken from the pallet and set on the left-hand stand or the middle one: two actions. */
const redBlockOn = ({ stand }: { stand: 'left-hand' | 'middle' }) => ({ sim }: { sim: Sim }): SolutionStep[] => {
  const seats = standSeats({ sim });
  if (seats.length !== 3) throw new Error(`${seats.length} stands, not three`);
  const seat = stand === 'left-hand' ? seats[0] : seats[1];
  return [{ take: 'short catcher' }, { put: 'short catcher', at: seat.at }];
};

// Three options of one form, so that none reads as the block that fits.
const AGAINST_OUTLINE = ['Below the outline\'s underside', 'Level with the outline\'s underside', 'Above the outline\'s underside'];
/**
 * Where the red block's top stands against the beam's outline (the ghost, the beam tipped about the post's edge),
 * over the block's edge away from the post, where the tipping beam's underside meets it first: 2 cm or more below the
 * outline's underside, within 2 cm of it, or 2 cm or more up into it. The versions give 0, 4, 6 or 8 cm either way.
 */
const againstOutline = ({ sim }: { sim: Sim }): number => {
  if (sim.held() !== null || !standSeats({ sim }).some((seat) => sim.seated(seat.id) === 'short catcher')) return -1;
  const outline = sim.desc.outlines.find((candidate) => candidate.body === 'beam')!;
  if (outline.rot[0] !== 0 || outline.rot[1] !== 0) throw new Error('the outline tips about more than the room\'s z axis');
  const halfBeam = boxSize({ sim, body: 'beam' })[1] / 2;
  const [blockWidth, blockHeight] = boxSize({ sim, body: 'short catcher' });
  const block = sim.position('short catcher'), postX = sim.position('post')[0];
  const farX = block[0] + (block[0] < postX ? -1 : 1) * (blockWidth / 2);
  // The outline's lower face: the line through the point half the beam's height below its middle, at its tilt.
  const tilt = (outline.rot[2] * Math.PI) / 180;
  const underX = outline.at[0] + halfBeam * trig.sin(tilt), underY = outline.at[1] - halfBeam * trig.cos(tilt);
  const gap = block[1] + blockHeight - (underY + (farX - underX) * trig.tan(tilt));
  // A top past the outline's upper face pokes out above it altogether, which "above its underside" does not mean.
  if (gap > 2 * halfBeam) return -1;
  return bin({ value: gap, edges: [-0.02, 0.02] });
};

export default defineQuiz({
  room: 'prop-lever-and-beam',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Rest the beam in its outline, tipped down at its left end',
        'Rest the beam in its outline, tipped down at its right end',
        'Rest the beam in its outline, level and lower than it lies now',
        'Rest the beam in its outline, level and higher than it lies now',
      ],
      answer: 0,
      witness: 'The first view shows the beam\'s outline tipped 9 degrees about the post\'s left edge, its left end down; the solve leaves the beam in it, on the red block. The goal is "Leave the beam at rest in its outline."',
      // A turn about the room's z axis (the player faces -z, right is +x) lowers the left end when it is positive.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'beam')!;
          if (outline.rot[2] > 3) return 0;
          if (outline.rot[2] < -3) return 1;
          return outline.at[1] < sim.position('beam')[1] ? 2 : 3;
        },
      },
    },
    {
      id: 'frame-where',
      kind: 'perception',
      text: 'As you first face the beam, where does the tall green frame stand?',
      options: ['To the left of the beam', 'To the right of the beam', 'In front of the beam\'s middle', 'Behind the beam, by the back wall'],
      answer: 0,
      witness: 'The first view, in every version: the green frame on its floor track at the left, its jaws either side of the wooden plank, the beam on its post and the yellow prop to the right of it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { forward, right } = facingOf({ desc: sim.desc });
          const frame = sim.position('carriage'), beam = sim.position('beam'), halfBeam = boxSize({ sim, body: 'beam' })[0] / 2;
          const across = (frame[0] - beam[0]) * right[0] + (frame[2] - beam[2]) * right[1];
          const ahead = (frame[0] - beam[0]) * forward[0] + (frame[2] - beam[2]) * forward[1];
          if (across < -halfBeam) return 0;
          if (across > halfBeam) return 1;
          return ahead < 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'right-jaw-click',
      kind: 'wiring',
      // A click is one step, as the brief says; no "once", which would read as a hint that one is not enough.
      text: 'If you click the right-hand jaw in the green frame, pushing it in, what do the jaws do?',
      options: [
        'Only the right jaw moves in, stopping short of the plank',
        'Only the right jaw moves in, until it meets the plank',
        'Both move in together, stopping short of the plank',
        'Both move in together, until they meet the plank',
      ],
      answer: 2,
      witness: 'One click on the right jaw (one action; a left click on its outer face pushes it in, as the player is told a click works): both jaws, worked together, move 9 cm in, their faces still 8 cm clear of the wooden plank between them; the third click grips it.',
      check: {
        witness: [{ click: 'right jaw', times: 1 }],
        read: ({ sim, motion }) => {
          const rodX = sim.position('push rod')[0], rodHalf = boxSize({ sim, body: 'push rod' })[0] / 2;
          // How far each jaw has come in toward the rod's middle (out is negative), and how far its face stands off it.
          const inBy = (jaw: string) => Math.abs(builtAt({ sim, body: jaw })[0] - rodX) - Math.abs(sim.position(jaw)[0] - rodX);
          const clear = (jaw: string) => Math.abs(sim.position(jaw)[0] - rodX) - boxSize({ sim, body: jaw })[0] / 2 - rodHalf;
          if (inBy('right jaw') < SEEN.metres) return -1;
          // Short of the rod: its face 3 cm or more clear of it; meeting it: within a centimetre (closed, it grips).
          const short = clear('right jaw') > 0.03, meets = clear('right jaw') < 0.01;
          if (!short && !meets) return -1;
          if (!visiblyMoved({ motion, body: 'left jaw' })) return short ? 0 : 1;
          if (inBy('left jaw') < SEEN.metres) return -1;
          if (short && clear('left jaw') > 0.03) return 2;
          return meets && clear('left jaw') < 0.01 ? 3 : -1;
        },
      },
    },
    {
      id: 'gripped-low-push',
      kind: 'hidden',
      text: 'If you grip the wooden plank in the jaws, then push the green frame one stop away from you, what happens?',
      // Every option of one form, the plank's fate and the bar's; none names what the bar would do to the prop, which
      // would read as the room's intended chain.
      options: [
        'The plank meets the green bar, and swings it round',
        'The plank stops short, and the green bar does not move',
        'The plank slips in the jaws, and the frame moves on without it',
        'The plank rides up over the green bar, which does not move',
      ],
      answer: 1,
      witness: 'Three clicks closing a jaw, then the carriage pushed one stop away (two actions; a left click on its handle as the player faces it, -1 in Sim.click\'s terms): held low, the plank (the push rod) runs 10 cm back and butts the low stone kerb under the bar, 2 cm short of the bar\'s arm; the frame stalls there short of its stop and eases back to rest 3 cm from where it began, and the bar and the prop do not move. Raised one stop it clears the kerb; that is why the solution lifts it.',
      check: {
        witness: [{ click: 'right jaw', times: 3 }, { click: 'carriage', times: -1 }],
        read: ({ sim, motion }) => {
          const barTurned = visiblyMoved({ motion, body: 'bar' });
          if (barTurned) return visiblyMoved({ motion, body: 'prop' }) ? 0 : -1;
          const rodRose = sim.position('push rod')[1] - builtAt({ sim, body: 'push rod' })[1] > 0.1;
          const rodGone = motion.get('push rod')!.metres > 0.15, frameGone = motion.get('carriage')!.metres > 0.15;
          if (rodRose) return rodGone ? 3 : -1;
          if (frameGone) return rodGone ? -1 : 2;
          return rodGone ? -1 : 1;
        },
      },
    },
    {
      id: 'red-on-furthest',
      kind: 'intervention',
      // "Left-hand", as the first view shows it: "furthest from the grey post" would be ambiguous with the bar's grey
      // pivot post in view, and would point to the beam's free end, where a falling thing is caught.
      text: 'If you set the red block on the left-hand stand under the beam, where is its top against the beam\'s outline?',
      options: AGAINST_OUTLINE,
      answer: [2, 2, 1],
      witness: 'Take the red block from the pallet and set it on the left-hand stand, furthest from the post under the beam and under the beam\'s falling end, the trap (two actions). The outline\'s underside there is 16 cm under the level beam; the block\'s top is 8 cm (v0) or 10 cm (v1) under it, so it pokes 8 or 6 cm up into the outline, and in v2, a squat block, 16 cm, level with its underside.',
      check: { witness: redBlockOn({ stand: 'left-hand' }), read: againstOutline },
    },
    {
      id: 'red-on-middle',
      kind: 'intervention',
      text: 'If you set the red block on the middle stand under the beam, where is its top against the beam\'s outline?',
      options: AGAINST_OUTLINE,
      answer: [2, 1, 0],
      witness: 'Take the red block and set it on the middle stand (two actions). The outline\'s underside there is 12 cm under the level beam; the block\'s top is 8 cm under it in v0 (4 cm up into the outline), 12 cm in v1, whose two right-hand stands are 2 cm lower (level with its underside, the v1 answer), and 16 cm in v2 (4 cm below it).',
      check: { witness: redBlockOn({ stand: 'middle' }), read: againstOutline },
    },
  ],
});
