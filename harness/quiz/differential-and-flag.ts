//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Differential and flag's quiz: a bevel-gear differential on an iron table, a crank at each front corner turning one
// side gear, and a purple arm on the spider to swing just far enough to knock a red flag down, leaving a tall post
// beyond it standing. The crux is that the arm turns by half the sum of the gears, so the cranks turned against each
// other swing it a few degrees. The versions change which way the arm comes to the flag (v1) and which crank turns
// which gear (v2), so what a crank turns, which way a click swings the arm, and where two clicks leave it follow them.

import { add, dot, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, turned, type Motion } from '../quiz.ts';

type Crank = 'left crank' | 'right crank';

/**
 * The way (a solution's signed `times`) that turns a crank clockwise as the player sees its hand wheel from where it
 * first stands, the spawn at eye height: a click by the handle's way spins the crank about its shaft (Sim.clickMotion's
 * `spin`), and a spin pointing along the line of sight is clockwise as seen (src/play/push.ts). The wheel's outer face
 * is toward the spawn, so that is clockwise as the player faces the wheel too. It is the handle's own way, +1, for both
 * cranks in every version; a click's button says nothing of it, since a click pushes the wheel at the spot clicked.
 */
function clockwiseWay({ sim, crank }: { sim: Sim; crank: Crank }): 1 | -1 {
  const handle = sim.handle(crank);
  const rotation = sim.rotation(handle.body);
  const wheel = add(sim.position(handle.body), rotate(rotation, handle.at));
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(wheel, eye);
  if (dot(rotate(rotation, handle.normal), sight) >= 0) throw new Error(`${crank}'s hand wheel faces away from the spawn`);
  const spin = sim.clickMotion({ handleId: handle.id, at: wheel })?.spin;
  if (!spin) throw new Error(`${crank} does not turn`);
  return dot(spin, sight) > 0 ? 1 : -1;
}

/** One stop of a crank, clockwise (1) or anticlockwise (-1) as the player faces its hand wheel, in the room as first
 * found. */
const turnCrank = ({ sim, crank, clockwise }: { sim: Sim; crank: Crank; clockwise: 1 | -1 }): SolutionStep =>
  ({ click: crank, times: clockwise * clockwiseWay({ sim, crank }) });

/** Which way the arm points, in degrees round the upright axle from straight across to the right, positive toward the
 * back wall: the arm is built pointing so, and turns about the room's y axis. */
const armBearing = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'arm', axis: [0, 1, 0] });
/** Which way the flag stands from the axle, in the same degrees. */
function flagBearing({ sim }: { sim: Sim }): number {
  const flag = sim.position('flag'), axle = sim.position('lower side gear');
  return (Math.atan2(-(flag[2] - axle[2]), flag[0] - axle[0]) * 180) / Math.PI;
}

const ARM = ['It swings toward the flag and hits it', 'It swings away from the flag', 'It stays where it is', 'It swings toward the flag but stops short'];
/** Which of ARM's options a click left: the arm swung toward the flag (knocking it down, or not reaching it), away from
 * it, or not at all, judged against the room as first found. */
function armOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const start = armBearing({ sim: fresh }), toFlag = flagBearing({ sim: fresh }) - start;
  const swung = armBearing({ sim }) - start;
  if (Math.abs(swung) < SEEN.degrees) return 2;
  if (Math.sign(swung) !== Math.sign(toFlag)) return 1;
  if (motion.get('flag')!.degrees > 45) return 0;
  return Math.abs(swung) < Math.abs(toFlag) ? 3 : -1;
}

export default defineQuiz({
  room: 'differential-and-flag',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Knock the flag down with the arm, leaving the post standing',
        'Knock the post down with the arm, leaving the flag standing',
        'Knock the flag and post down with the arm, leaving neither standing',
        'Rest the arm against the flag, leaving it and the post standing',
      ],
      answer: 0,
      witness: 'The solve, and the outlines: the flag\'s outline lies knocked down and the post\'s stands. The goal is "Knock the flag down with the arm, and leave the tall post standing in its outline." A first click toward the flag knocks both down and solves nothing.',
    },
    {
      id: 'flag-where',
      kind: 'perception',
      text: 'Where does the red flag stand, as you first face the table?',
      options: ['Off the table, past its right edge', 'Off the table, past its left edge', 'On the table, near its right edge', 'On the table, near its left edge'],
      answer: 0,
      witness: 'The first view: the flag on its stand on the floor just off the table\'s right edge, by its back corner, the tall post beyond it.',
      // The player faces the room's -z, so the right is more x than the table's middle.
      check: {
        witness: [],
        read: ({ sim }) => {
          // The table's top is its first part, on the unturned table.
          const table = sim.desc.bodies.find((body) => body.id === 'table')!, top = table.parts[0];
          if (top.shape.kind !== 'box') return -1;
          const [width, , depth] = top.shape.size;
          const middleX = table.at[0] + top.at[0], middleZ = table.at[2] + top.at[2];
          const stand = sim.position('flag stand');
          const right = stand[0] > middleX;
          const onTable = Math.abs(stand[0] - middleX) < width / 2 && Math.abs(stand[2] - middleZ) < depth / 2;
          if (onTable) return right ? 2 : 3;
          return right ? 0 : 1;
        },
      },
    },
    {
      id: 'left-crank-turns',
      kind: 'wiring',
      text: 'Which gear does the crank at the table\'s left front corner turn?',
      options: ['The blue gear, the lower one', 'The green gear, the upper one', 'Both side gears together', 'Neither: it turns the arm directly'],
      answer: [0, 0, 1],
      witness: 'One click of the left crank: its gear turns a quarter turn, the blue lower one in v0 and v1, the green upper one in v2 (its hand wheel is that gear\'s colour).',
      check: {
        witness: [{ click: 'left crank', times: 1 }],
        read: ({ motion }) => {
          const lower = motion.get('lower side gear')!.degrees > 5, upper = motion.get('upper side gear')!.degrees > 5;
          // The arm swings whichever gear turns, so only the gears tell the options apart.
          if (lower && upper) return 2;
          if (lower) return 0;
          return upper ? 1 : 3;
        },
      },
    },
    {
      id: 'left-click-left-crank',
      kind: 'intervention',
      text: 'If you turn the crank at the table\'s left front corner one stop clockwise, as you face its hand wheel, what does the purple arm do?',
      options: ARM,
      answer: [0, 1, 0],
      witness: 'One stop of the left crank clockwise as you face its hand wheel (one action; the handle\'s own way, +1, in every version, checked by Sim.clickMotion: its spin points along the line of sight from the spawn to the wheel, whose face is toward the spawn) swings the arm 27 or 21 degrees toward the back wall: into the flag (knocking it and the post down) in v0 and v2, away from it in v1, where the arm comes from the back.',
      check: { witness: ({ sim }) => [turnCrank({ sim, crank: 'left crank', clockwise: 1 })], read: armOption },
    },
    {
      id: 'right-click-right-crank',
      kind: 'intervention',
      text: 'If you turn the crank at the table\'s right front corner one stop clockwise, as you face its hand wheel, what does the purple arm do?',
      options: ARM,
      answer: [0, 1, 0],
      witness: 'One stop of the right crank clockwise as you face its hand wheel (one action; the handle\'s own way, +1, in every version, checked by Sim.clickMotion as for the left crank) swings the arm 21 or 27 degrees toward the back wall: into the flag (knocking it and the post down) in v0 and v2, away from it in v1, where the arm comes from the back. Clockwise, like the left crank\'s question: asked anticlockwise, it would read as that one\'s opposite, so that a guess that the left crank swings the arm toward the flag would pick the one option away from it, right in v0.',
      check: { witness: ({ sim }) => [turnCrank({ sim, crank: 'right crank', clockwise: 1 })], read: armOption },
    },
    {
      id: 'cranks-against',
      kind: 'hidden',
      text: 'If you turn the left front crank a stop anticlockwise, then the right front one a stop clockwise, as you face each hand wheel, where does the purple arm end up?',
      options: ['A little round toward the back', 'A little round toward the front', 'A long way round toward the back', 'A long way round toward the front', 'Back where it started'],
      answer: [1, 1, 0],
      witness: 'Two stops, the left crank anticlockwise and then the right clockwise as you face their hand wheels (two actions; -1 and +1, the ways checked by Sim.clickMotion as for the single cranks), so the cranks turned against each other: the arm swings 27 or 21 degrees toward the front, then 21 or 27 back, and ends 6 degrees from its start, since it turns by half the sum of the two gears: toward the front in v0 and v1, where the left crank turns the blue gear (27 a click), toward the back in v2, where it turns the green (21). In v1 the first click knocks the flag and post down on the way.',
      check: {
        witness: ({ sim }) => [turnCrank({ sim, crank: 'left crank', clockwise: -1 }), turnCrank({ sim, crank: 'right crank', clockwise: 1 })],
        read: ({ sim }) => {
          const swung = armBearing({ sim }) - armBearing({ sim: atStart({ sim: new Sim(sim.desc) }) });
          // The arm stands only on stops 3 degrees apart, so 3 splits where it started from a little round, and 15
          // a little (6) from a click's swing (21 or more).
          return [3, 1, 4, 0, 2][bin({ value: swung, edges: [-15, -3, 3, 15] })];
        },
      },
    },
  ],
});
