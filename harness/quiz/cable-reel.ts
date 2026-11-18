//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cable reel's quiz: a wooden reel on short rails, its cable wound under the hub and led up over the head of a boom on a
// tall post at the right, down to a winch at the post's foot; a second drum on the post lets the boom down a stop a click.
// The crux is that a haul rolls the reel toward the post unless the boom is let down to the one stop where the cable rises
// steeply enough to roll it the other way, onto its outline. The versions change the hub (middling, fat, thin) and with it
// that stop: three stops down rolls the fat reel left and the others right, and the fat reel's cable starts a click slack.

import { add, rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

/** Where a body was built, before anything moved it. */
const builtAt = ({ sim, body }: { sim: Sim; body: string }): Vec3 => sim.desc.bodies.find((candidate) => candidate.id === body)!.at;

/** How far a point lies to the right of the player's eye and ahead of it, as the player first faces the room. */
function asFirstFaced({ sim, at }: { sim: Sim; at: Vec3 }): { right: number; ahead: number } {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  const forwardLength = Math.hypot(look[0] - eyeX, look[2] - eyeZ);
  const [forwardX, forwardZ] = [(look[0] - eyeX) / forwardLength, (look[2] - eyeZ) / forwardLength];
  const [offX, offZ] = [at[0] - eyeX, at[2] - eyeZ];
  // Facing (forwardX, forwardZ) with y up, the right hand points along (-forwardZ, forwardX).
  return { right: -forwardZ * offX + forwardX * offZ, ahead: forwardX * offX + forwardZ * offZ };
}

/** Where the sheave at the boom's head is now: the boom's part farthest out along its length from the heel pin. */
function boomHead({ sim }: { sim: Sim }): Vec3 {
  const boom = sim.desc.bodies.find((candidate) => candidate.id === 'boom')!;
  const outward = Math.max(...boom.parts.map((boomPart) => boomPart.at[0]));
  return add(sim.position('boom'), rotate(sim.rotation('boom'), [outward, 0, 0]));
}

// What the reel does after a haul, asked in the same words of three (one click from the start, and hauling on with the
// boom let down one stop or three), so that no question's options mark it as the odd one.
const REEL = ['It rolls to the right', 'It rolls to the left', 'It stays where it is', 'It lifts off its rails'];
/** Which of REEL's options the reel's place shows: rolled 3 cm or more to the right or left of where it was built, as
 * the player first faces the room, lifted 3 cm or more, or none of these. */
function reelOption({ sim }: { sim: Sim }): number {
  const start = builtAt({ sim, body: 'reel' }), now = sim.position('reel');
  if (now[1] - start[1] >= SEEN.metres) return 3;
  const rolled = asFirstFaced({ sim, at: now }).right - asFirstFaced({ sim, at: start }).right;
  if (rolled >= SEEN.metres) return 0;
  return rolled <= -SEEN.metres ? 1 : 2;
}

// How far along its rails a goal of "a short way" lies, at most: the outline is 10 to 13 cm from the reel, and the
// rails run on 80 cm and more past the reel either way.
const SHORT_WAY = 0.3;

export default defineQuiz({
  room: 'cable-reel',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do? Left and right are as you first face the room.',
      // Two ways by two distances, all rolls of the reel along its rails, so that no option stands out by its shape.
      options: [
        'Roll the reel a short way to the left along its rails',
        'Roll the reel a short way to the right along its rails',
        'Roll the reel to the far left end of its rails',
        'Roll the reel to the far right end of its rails',
      ],
      answer: 0,
      witness: 'The first view shows the reel\'s outline overlapping it, 10 to 13 cm to its left, away from the post, the rails running on 80 cm and more either side; the solve: balloons fall when a haul with the boom at its stop rolls the reel onto it. The goal is "Roll the cable reel onto its outline."',
      // Where the outline lies from the reel as first found: a short way (under SHORT_WAY) or farther, to its left or right.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines[0].at, reel = sim.position('reel');
          const off = asFirstFaced({ sim, at: outline }).right - asFirstFaced({ sim, at: reel }).right;
          if (Math.abs(off) < SEEN.metres) return -1;
          if (Math.abs(off) <= SHORT_WAY) return off < 0 ? 0 : 1;
          return off < 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'post-side',
      kind: 'perception',
      text: 'As you first face the room, where does the tall post with the red drums stand?',
      options: ['Toward the right', 'Toward the left', 'Straight ahead', 'Behind you'],
      answer: 0,
      witness: 'The first view, in every version: the tall grey post with its leaning boom and two red drums stands near the right wall, the reel on its rails left of it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { right, ahead } = asFirstFaced({ sim, at: sim.position('winch drum') });
          if (ahead <= 0) return 3;
          const bearing = (Math.atan2(right, ahead) * 180) / Math.PI;
          if (Math.abs(bearing) < 10) return 2;
          return bearing > 0 ? 0 : 1;
        },
      },
    },
    {
      // Which way the boom's control drives its head, asked by left and right so that neither a crane's usual layout
      // nor where its drums sit on the post (the upper one by the boom's heel) gives it away.
      id: 'boom-head',
      kind: 'wiring',
      text: 'If you let the boom down one stop, which way does its head swing? Left and right are as you first face the room.',
      options: ['It swings to the left', 'It swings to the right', 'It swings toward you', 'It swings away from you'],
      answer: 0,
      witness: 'One click on the upper red drum (one action) pays out the rope from the mast\'s top: the boom swings 9 degrees farther out over the rails, its head 44 cm to the left, away from the post, and 11 cm down.',
      check: {
        witness: [{ click: 'boom', times: 1 }],
        read: ({ sim }) => {
          const before = asFirstFaced({ sim, at: boomHead({ sim: atStart({ sim: new Sim(sim.desc) }) }) });
          const after = asFirstFaced({ sim, at: boomHead({ sim }) });
          const [rightward, aheadward] = [after.right - before.right, after.ahead - before.ahead];
          if (Math.max(Math.abs(rightward), Math.abs(aheadward)) < SEEN.metres) return -1;
          if (Math.abs(rightward) >= Math.abs(aheadward)) return rightward < 0 ? 0 : 1;
          return aheadward < 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'one-haul',
      kind: 'intervention',
      text: 'If you haul in the reel\'s cable by one click, what does the reel do? Left and right are as you first face the room.',
      options: REEL,
      answer: [0, 2, 0],
      witness: 'One click of the winch that winds the reel\'s cable (one action), the obvious first try. With the middling and the thin hub the cable is nearly taut, and the reel rolls 11 cm to the right, toward the post, past the catch and up to the end of its travel. The fat reel\'s cable hangs a click and more slack (12 cm), so the first click only draws it tight and the reel stays; the second rolls it right.',
      check: { witness: [{ click: 'winch', times: 1 }], read: reelOption },
    },
    {
      id: 'one-stop-haul',
      kind: 'hidden',
      text: 'If you let the boom down one stop, then keep hauling in the reel\'s cable, what does the reel do? Left and right are as you first face the room.',
      options: REEL,
      answer: 0,
      witness: 'The boom let down one stop (one action), then the winch hauled 15 clicks (three Shift-clicks): the first three to five draw in the slack the boom gave, then the reel rolls 11 cm to the right, toward the post, past the catch and up to the end of its travel, in every version (the fat reel from the 6th click to the 13th). One stop leaves the cable rising too gently, its pull passing above where the reel touches the rails: the trap, as hauling at the start is.',
      check: { witness: [{ click: 'boom', times: 1 }, { click: 'winch', times: 15 }], read: reelOption },
    },
    {
      id: 'three-stops-haul',
      kind: 'hidden',
      text: 'If you let the boom down three stops, then keep hauling in the reel\'s cable, what does the reel do? Left and right are as you first face the room.',
      options: REEL,
      answer: [0, 1, 0],
      witness: 'The boom let down three stops (one action as the room counts it, three clicks), then the winch hauled 15 clicks (three Shift-clicks): the first 10 to 13 draw in the slack the boom gave, then the reel rolls. Which way turns on the angle at which a hub of its size comes to rest, which cannot be seen: three stops is the fat reel\'s stop, where the cable rises steeply enough to roll it 12 cm left onto its outline (the solve, at the 14th click); the middling and thin reels roll 11 cm right, toward the post, and are caught.',
      check: { witness: [{ click: 'boom', times: 3 }, { click: 'winch', times: 15 }], read: reelOption },
    },
  ],
});
