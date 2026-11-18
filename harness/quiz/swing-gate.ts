//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Swing gate's quiz: a farm gate pulled shut by a coil spring on a stiff hinge, and a ball run on a raised trough through
// the gateway, from a lever at the top of a ramp to a cup beyond. The crux is that only the robot props the gate, and
// only walked open through the half of the gateway by its hinge post does it go to its stop, clear of the trough. The
// versions change which post it hangs on and which way it opens (v0 left and away from the player, v1 right and toward,
// v2 left and toward), so which way it opens, which half opens it fully and where it then lies follow them; the lever
// does not.

import { solutionOf } from '../../src/core/builder.ts';
import { quatAngle } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/swing-gate.ts';
import { atStart, defineQuiz, goalHolds, tryPlay, visiblyMoved } from '../quiz.ts';

// The player starts in front of the fence (the room's +z, the fence along z = 0), right of the trough (which runs along
// x = 0), facing the room's -z: so their left is -x, their right +x, their side of the fence +z, beyond it -z.

/** How far the gate stands open (degrees): its turn from where it hangs in a fresh room, shut. */
const openBy = ({ sim }: { sim: Sim }): number =>
  (quatAngle(sim.rotation('gate'), atStart({ sim: new Sim(sim.desc) }).rotation('gate')) * 180) / Math.PI;

/** Which side of the fence the gate opens to, by where its stop post stands: +1 the player's side, -1 beyond. */
const opensToward = ({ sim }: { sim: Sim }): 1 | -1 => (sim.position('gate stop')[2] > 0 ? 1 : -1);

/**
 * The walks up to the gate in one half of the gateway (-1 left of the trough, +1 right, as the player first faces it),
 * from one side of the fence (+1 the player's, -1 beyond, round through the gap at that end of the fence), and on into
 * it `depth` past the fence's line: round the front of the run first for the left half, and out round the pale stop
 * post where it stands on the player's side.
 */
const intoGate = ({ half, from, depth }: { half: 1 | -1; from: 1 | -1; depth: number }): SolutionStep[] => [
  ...(half < 0 ? [{ walk: [-0.8, 3.05] }] : []),
  ...(from > 0
    ? [{ walk: [half * 1.6, 1.0] }, { walk: [half * 0.6, 0.5] }]
    : [{ walk: [half * 3.1, 0.7] }, { walk: [half * 3.1, -0.8] }, { walk: [half * 0.6, -0.6] }]),
  { walk: [half * 0.6, -from * depth] },
] as SolutionStep[];

/** The walks into one half of the gateway from the side the gate opens away from, deep enough to take it to its stop
 * where it can go there. */
const pushThrough = ({ sim, half }: { sim: Sim; half: 1 | -1 }): SolutionStep[] =>
  intoGate({ half, from: -opensToward({ sim }) as 1 | -1, depth: 1.0 });

/** Whether the gate stands open as far as it goes (its stop is at 73 degrees): 1 at 68 or more, 0 at 60 or less, -1
 * between, where a frame would not tell. */
const fullyOpen = ({ sim }: { sim: Sim }): number => {
  const open = openBy({ sim });
  if (open >= 68) return 1;
  return open <= 60 ? 0 : -1;
};

/** The room's own solution in this version: round to the side the gate opens from, through its hinge half, and the
 * lever clicked with the robot holding the gate. */
const solutionHere = ({ sim }: { sim: Sim }): SolutionStep[] => solutionOf(room, sim.desc.variant);

/** The solution's walks, then on toward the stop post, until the gate stands against it and holds the robot back. */
const wideOpen = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const walks = solutionHere({ sim }).filter((step) => 'walk' in step) as Extract<SolutionStep, { walk: [number, number] }>[];
  const stand = walks[walks.length - 1].walk, stop = sim.position('gate stop');
  const toStop = Math.hypot(stop[0] - stand[0], stop[2] - stand[1]);
  const on: [number, number] = [stand[0] + ((stop[0] - stand[0]) / toStop) * 0.2, stand[1] + ((stop[2] - stand[1]) / toStop) * 0.2];
  return [...walks, { walk: on }];
};

/**
 * Where the ball goes after one click on the lever, on a fresh room watched step by step for 15 s (a witness played
 * through to rest keeps only where it ends): how near it came to the fence's line (its middle, in metres; the gate's
 * kick board stops it 11 cm short), how far from it it ended, and whether it went more than 15 cm past it, under the
 * gate.
 */
function ballRun({ desc }: { desc: RoomDesc }): { nearest: number; end: number; crossed: boolean } {
  const sim = atStart({ sim: new Sim(desc) });
  const rampSide = Math.sign(sim.position('ball')[2]);
  if (!sim.click(sim.handle('lever').id, 1, 1).ok) throw new Error('the lever refused its click');
  const clickedAt = sim.time;
  let nearest = Infinity, crossed = false;
  while (sim.time - clickedAt < 15) {
    sim.step();
    const along = rampSide * sim.position('ball')[2];
    nearest = Math.min(nearest, Math.abs(along));
    if (along < -0.15) crossed = true;
  }
  return { nearest, end: Math.abs(sim.position('ball')[2]), crossed };
}

export default defineQuiz({
  room: 'swing-gate',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four ends for the ball, none the right one with a condition added: since the lever's question names the ball,
      // the ball's goals read as likelier than the robot's, and the plain one than one with the gate shut behind.
      // Stopped short of the cup is the trap's end; stopped at the gate is one click's.
      options: [
        'Roll the ball through the gateway and into the cup',
        'Roll the ball through the gateway and knock the cup over',
        'Roll the ball through the gateway and stop it short of the cup',
        'Roll the ball down to the gate and stop it there',
      ],
      answer: 0,
      witness: 'The solve: round to the side the gate opens from, through its hinge half until the gate rests on the robot 70 degrees open, and the lever clicked (one action); the ball rolls through the gateway and drops into the cup, and balloons fall with the gate still held open. The goal is "Roll the ball through the gateway into the cup."',
      check: { witness: solutionHere, read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      // The gate's boards, not the fence's rails: three rails is the commonest post-and-rail fence, so the words alone
      // would give it; a field gate's stereotype is five bars, and this one has four.
      id: 'gate-boards',
      kind: 'perception',
      text: 'How many level boards run across the gate, leaving out its slanting brace?',
      options: ['Three', 'Four', 'Five', 'Six'],
      answer: 1,
      witness: 'The first view, in every version: the gate shut across the gateway, a top rail, two bars and a wide board along its foot, with one brace slanting across them.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const gate = sim.desc.bodies.find((body) => body.id === 'gate')!;
          // The boards are the gate's solid boxes a metre and more along it and unturned; the stiles are 8 or 9 cm
          // wide, the brace is turned, the iron straps are drawn only.
          const boards = gate.parts.filter((gatePart) => gatePart.shape.kind === 'box' && !gatePart.visualOnly
            && (gatePart.shape as { size: number[] }).size[0] > 1 && gatePart.rot.every((angle) => Math.abs(angle) < 1e-6));
          return boards.length - 3;
        },
      },
    },
    {
      id: 'lever-click',
      kind: 'wiring',
      text: 'What does one click on the lever at the top of the ramp do?',
      // Two ways the ball could meet the shut gate, alike in detail (one with the rebound a ball hitting a board is
      // expected to make), one under it and one with the lever working the gate.
      options: [
        'The ball rolls down to the gate, then back toward the ramp',
        'The ball rolls down to the gate, bounces, and rests against it',
        'The ball rolls down and on under the gate, past the fence',
        'The gate swings open, and the ball stays at the ramp\'s top',
      ],
      answer: 0,
      witness: 'Click the lever (one action): its arm swings up off the ball, which rolls down the ramp and along the trough to the shut gate, meets its bottom board 11 cm short of the fence and rests there two seconds, then rolls back a metre or so toward the ramp\'s foot (the trough rises a little toward the cup), rocking slowly there. The gate stirs a degree.',
      check: {
        witness: [{ click: 'lever', times: 1 }],
        read: ({ sim, motion }) => {
          if (visiblyMoved({ motion, body: 'gate' })) return visiblyMoved({ motion, body: 'ball' }) ? -1 : 3;
          const { nearest, end, crossed } = ballRun({ desc: sim.desc });
          if (crossed) return 2;
          if (nearest > 0.2) return -1;
          if (end > 0.35) return 0;
          return end < 0.25 ? 1 : -1;
        },
      },
    },
    {
      id: 'opens-which-way',
      kind: 'hidden',
      text: 'Which way does the gate swing open?',
      options: ['Away from the side you start on', 'Toward the side you start on', 'Either way, as it is pushed'],
      answer: [0, 1, 1],
      witness: 'Walk into the gate right of the trough from where you start: it swings away from you in v0, and stays shut on its stop, holding you back, in v1 and v2. Reset (one action) and walk round through the gap at the fence\'s right end and into it from beyond: it stays shut in v0, and swings toward the start side in v1 and v2. Walking only; the gate has no handle.',
      check: {
        witness: intoGate({ half: 1, from: 1, depth: 0.8 }),
        tolerant: true,
        read: ({ sim, motion }) => {
          const fromStartSide = visiblyMoved({ motion, body: 'gate' });
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const fromBeyond = visiblyMoved({ motion: tryPlay({ sim: fresh, steps: intoGate({ half: 1, from: -1, depth: 0.8 }) }).motion, body: 'gate' });
          if (fromStartSide && fromBeyond) return 2;
          if (fromStartSide) return 0;
          return fromBeyond ? 1 : -1;
        },
      },
    },
    {
      // Asked without "push", which reads as pushed from where you start, and so away from you.
      id: 'wide-open-where',
      kind: 'intervention',
      text: 'If you open the gate as far as it goes, where does it end up, as you first face it?',
      options: [
        'On your side of the fence, left of the trough',
        'On your side of the fence, right of the trough',
        'Beyond the fence, left of the trough',
        'Beyond the fence, right of the trough',
      ],
      answer: [2, 1, 0],
      witness: 'Walk round to the side the gate opens from and through its hinge half until it stands against the pale stop post, 73 degrees open, and holds you back (walking only, as the room\'s solution walks). It lies beyond the fence left of the trough in v0 (hung on the left post, opening away), on your side right of it in v1 (the right post, opening toward you), on your side left of it in v2 (the left post, toward you): its free end swings past the trough to the hinge post\'s side.',
      check: {
        witness: wideOpen,
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          // Only the last walk, on into the gate against its stop, may be held back (the stop post is fixed, so the
          // walks read the same from the room now).
          if (refused.some((step) => step < wideOpen({ sim }).length - 1)) return -1;
          if (motion.get('gate')!.degrees < 65) return -1;
          // The gate's origin is its free end.
          const [x, , z] = sim.position('gate');
          if (Math.abs(x) < 0.25 || Math.abs(z) < 0.5) return -1;
          return (z > 0 ? 0 : 2) + (x > 0 ? 1 : 0);
        },
      },
    },
    {
      // Not what the gate does when let go: a gate that stays open would make the puzzle trivial, so the words alone
      // give "swings slowly back shut", which no wording of a closing gate's options gets round. This is the crux:
      // walked open through its free half, the gate rests on the robot short of its stop, across the trough.
      // No "neither" option: wide-open-where's premise, the gate opened as far as it goes, would rule it out.
      id: 'open-fully-from',
      kind: 'hidden',
      text: 'From which half of the gateway, as you first face it, can you open the gate as far as it goes?',
      options: [
        'Only the half left of the trough',
        'Only the half right of the trough',
        'Either half, left or right',
      ],
      answer: [0, 1, 0],
      witness: 'From the side the gate opens away from (in front in v0; behind, through the gap at that end of the fence, in v1 and v2), walk through the gateway left of the trough a metre past the fence, then reset (one action) and do the same right of it. Through the half by the hinge post (left in v0 and v2, right in v1) the gate goes to its stop post, 72.5 degrees open, and holds you back; through the other half it swings out to 56 and back onto you at 38, its free end still across the trough. Walking only.',
      check: {
        witness: ({ sim }) => pushThrough({ sim, half: -1 }),
        tolerant: true,
        read: ({ sim, refused }) => {
          // Only the last walk, on into the gate, may be held back (by the gate against its stop).
          const last = pushThrough({ sim, half: 1 }).length - 1;
          if (refused.some((step) => step < pushThrough({ sim, half: -1 }).length - 1)) return -1;
          const left = fullyOpen({ sim });
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const { refused: refusedRight } = tryPlay({ sim: fresh, steps: pushThrough({ sim: fresh, half: 1 }) });
          if (refusedRight.some((step) => step < last)) return -1;
          const right = fullyOpen({ sim: fresh });
          if (left < 0 || right < 0) return -1;
          if (left && right) return 2;
          if (left) return 0;
          return right ? 1 : -1;
        },
      },
    },
  ],
});
