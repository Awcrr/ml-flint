//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barge basin's quiz: a barge across a square basin, and one capstan winding two hawsers, each led round a bollard on
// the far or near quay to a hook that goes in an eye on the barge. The crux is the couple: one hook in each end turns it
// about its middle into its berth, and two timber piles off opposite corners let it turn only one way round. The versions
// move the piles (v2 against v0 and v1), so what the near hook alone does to the barge, in an end eye or the side eye,
// follows them; the bollards' side (v0 against v1) shows only in a solve's last clicks, past any short move, and no
// question asks it.

import type { Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { defineQuiz, turned, visiblyMoved } from '../quiz.ts';

/** Where a body lies as built (and as first found: the barge and the hooks rest where they are built). */
const builtAt = ({ sim, body }: { sim: Sim; body: string }): Vec3 => sim.desc.bodies.find((candidate) => candidate.id === body)!.at;

/** How the barge has moved since it was first found: across the room (+x to the player's right, +z toward the near
 * quay) and turned about the vertical, a positive turn taking its left end toward the near quay and its right end
 * toward the far one. */
function bargeMoved({ sim }: { sim: Sim }): { dx: number; dz: number; turn: number } {
  const start = builtAt({ sim, body: 'barge' }), now = sim.position('barge');
  return { dx: now[0] - start[0], dz: now[2] - start[2], turn: turned({ sim, body: 'barge', axis: [0, 1, 0] }) };
}

/** Of a list of the barge's seats, the one nearest where the near hook lies. */
function nearestToNearHook({ sim, seats }: { sim: Sim; seats: { at: Vec3 }[] }): Vec3 {
  const hook = sim.position('near hook');
  const distance = (at: Vec3) => Math.hypot(at[0] - hook[0], at[2] - hook[2]);
  return seats.reduce((best, seat) => (distance(seat.at) < distance(best.at) ? seat : best)).at;
}

/** The near hook set in the eye at the barge's right end nearer it, as carried (the end eyes take it so), then the
 * capstan turned five clicks, one Shift-click: three actions. */
const nearHookInRightEnd = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const barge = builtAt({ sim, body: 'barge' });
  const seats = sim.desc.seats.filter((seat) => seat.body === 'barge' && seat.at[0] - barge[0] > 1);
  return [
    { take: 'near hook' },
    { put: 'near hook', at: nearestToNearHook({ sim, seats }) },
    { click: 'capstan', times: 5 },
  ];
};

/** The near hook set in the eye midway along the barge's near side, turned a quarter turn as the eye asks (carried as
 * it is, the eye refuses it: "It goes in there turned another way"), then the capstan turned ten clicks, two
 * Shift-clicks: four actions. */
const nearHookInNearSide = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const seats = sim.desc.seats.filter((seat) => seat.body === 'barge' && seat.id.startsWith('near side eye'));
  return [
    { take: 'near hook' },
    { put: 'near hook', at: nearestToNearHook({ sim, seats }), yaw: 90 },
    { click: 'capstan', times: 10 },
  ];
};

// What the barge does with the near hook in its side eye and the capstan wound.
const BARGE_DOES = [
  'Its left end swings toward the near quay',
  'Its right end swings toward the near quay',
  'It comes straight across toward the near quay',
  'It slides endways, hardly turning at all',
];
/**
 * Which of BARGE_DOES's options the barge shows: a swing of 15 degrees or more either way (a free end goes 30 degrees or
 * more), or, turned under 8 degrees (a pile holds it at 3.5), a move of 15 cm or more along its length or across toward
 * the near quay, the other way under 10 cm (it slides 28 cm endways to the basin's wall).
 */
function bargeOption({ sim }: { sim: Sim }): number {
  const { dx, dz, turn } = bargeMoved({ sim });
  if (turn >= 15) return 0;
  if (turn <= -15) return 1;
  if (Math.abs(turn) >= 8) return -1;
  if (dz >= 0.15 && Math.abs(dx) < 0.1) return 2;
  return Math.abs(dx) >= 0.15 && Math.abs(dz) < 0.1 ? 3 : -1;
}

// What the barge does with the near hook in an end eye and the capstan wound: which end swings, or which way it slides,
// two by two. Read as pulling along its quay, the hawser would have an end eye tow the barge endways; with the slide
// split by its way, which only the room shows, that reason does not pick the right option out.
const END_PULL = [
  'Its left end swings toward the near quay',
  'Its right end swings toward the near quay',
  'The whole barge slides endways to the left',
  'The whole barge slides endways to the right',
];
/**
 * Which of END_PULL's options the barge shows: a swing of 15 degrees or more either way, as bargeOption reads it, or,
 * turned under 8 degrees and moved under 10 cm across, a slide of 15 cm or more along its length either way (it slides
 * 28 cm to the left, to the basin's wall).
 */
function endPullOption({ sim }: { sim: Sim }): number {
  const { dx, dz, turn } = bargeMoved({ sim });
  if (turn >= 15) return 0;
  if (turn <= -15) return 1;
  if (Math.abs(turn) >= 8 || Math.abs(dz) >= 0.1) return -1;
  if (dx <= -0.15) return 2;
  return dx >= 0.15 ? 3 : -1;
}

export default defineQuiz({
  room: 'turn-the-barge',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Turn the barge a quarter turn, where it lies',
        'Turn the barge end for end, where it lies',
        'Turn the barge a quarter turn, up against the far quay',
        'Turn the barge end for end, up against the far quay',
      ],
      answer: 0,
      witness: 'The first view: the barge\'s orange outline lies across it, the same spot turned a quarter turn; the solve: balloons fall when the barge comes round into it. The goal is "Turn the barge into its berth, a quarter turn from where it lies."',
      // The barge's outline: where it lies, turned about the vertical a quarter or a half turn, or set toward the far quay.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'barge');
          if (!outline) return -1;
          const here = sim.position('barge');
          const yaw = (((outline.rot[1] % 360) + 360) % 360);
          const quarter = Math.abs(yaw - 90) < 5 || Math.abs(yaw - 270) < 5, half = Math.abs(yaw - 180) < 5;
          const offset = Math.hypot(outline.at[0] - here[0], outline.at[2] - here[2]);
          if (offset < 0.05) return quarter ? 0 : half ? 1 : -1;
          if (outline.at[2] < here[2] - 0.2) return quarter ? 2 : half ? 3 : -1;
          return -1;
        },
      },
    },
    {
      id: 'capstan-where',
      kind: 'perception',
      text: 'Where does the capstan stand, as you first face the basin?',
      options: ['Off the basin\'s left side', 'Off the basin\'s right side', 'Off the basin\'s far side', 'On the quay nearest you'],
      answer: 0,
      witness: 'The first view: the blue capstan with its four bars stands on the floor beyond the basin\'s left wall, the hawsers running from it to the corner posts.',
      // The player faces the room's -z (spawn at z 2.6, looking toward -0.9), so the basin's left is less x and far less z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const basin = sim.bounds('basin'), capstan = sim.position('drum');
          if (capstan[0] < basin.min[0]) return 0;
          if (capstan[0] > basin.max[0]) return 1;
          if (capstan[2] < basin.min[2]) return 2;
          return capstan[2] > basin.max[2] - 0.3 ? 3 : -1;
        },
      },
    },
    {
      id: 'capstan-winds',
      kind: 'wiring',
      text: 'If you turn the capstan five clicks with nothing hooked, what do the two hooks do?',
      // Which hooks, by which way, two by two: neither that one capstan winds both nor that the other questions wind the
      // near quay's hook picks one option out; which way they slide is what the room shows.
      options: [
        'Both slide to the left, along their quays',
        'Both slide to the right, along their quays',
        'Only the near quay\'s hook slides, to the left',
        'Only the near quay\'s hook slides, to the right',
      ],
      answer: 0,
      witness: 'Turn the capstan five clicks, one Shift-click, with nothing hooked (one action): its one barrel takes in both hawsers alike, and once their slack is in (about four clicks where the bollards stand right of the quays\' middles, v0, two where they stand left, v1 and v2) both hooks slide to the left along their quays from the right-hand corners where they lay, toward the bollards, 33 cm in v0 and 82 cm in v1 and v2.',
      check: {
        witness: [{ click: 'capstan', times: 5 }],
        read: ({ sim, motion }) => {
          // Which way along the quays (the room's x, the player's right) a hook went, by 10 cm or more, or that it was
          // not seen to move.
          const way = (hook: string): 'left' | 'right' | 'still' | 'unclear' => {
            if (!visiblyMoved({ motion, body: hook })) return 'still';
            const along = sim.position(hook)[0] - builtAt({ sim, body: hook })[0];
            return along <= -0.1 ? 'left' : along >= 0.1 ? 'right' : 'unclear';
          };
          const far = way('far hook'), near = way('near hook');
          if (far === 'left' && near === 'left') return 0;
          if (far === 'right' && near === 'right') return 1;
          if (far === 'still' && near === 'left') return 2;
          return far === 'still' && near === 'right' ? 3 : -1;
        },
      },
    },
    {
      id: 'hook-stops',
      kind: 'hidden',
      text: 'If you turn the capstan ten clicks with nothing hooked, where is the near quay\'s hook then?',
      options: ['Against the bollard on the near quay', 'At the thin post at the quay\'s other end', 'Up against the capstan itself', 'Fallen off the quay into the basin'],
      answer: 0,
      witness: 'Turn the capstan ten clicks, two Shift-clicks, with nothing hooked (two actions): the near hook is drawn along the near quay until it fetches up against the bollard its hawser turns round, after about eight clicks, and the capstan is held back there; it stays on the quay, and never comes on past the bollard toward the corner post or the capstan.',
      check: {
        witness: [{ click: 'capstan', times: 10 }],
        read: ({ sim }) => {
          const hook = sim.position('near hook');
          // The near quay's bollard and corner post: the fixed bodies on the near quay's middle line, the bollard the one
          // nearer the quay's middle.
          const quayZ = builtAt({ sim, body: 'near hook' })[2];
          const posts = sim.desc.bodies.filter((body) => body.fixed && body.id !== 'basin' && Math.abs(body.at[2] - quayZ) < 0.05);
          const middleX = builtAt({ sim, body: 'barge' })[0];
          posts.sort((a, b) => Math.abs(a.at[0] - middleX) - Math.abs(b.at[0] - middleX));
          if (posts.length !== 2) return -1;
          // Below the quay's top (0.32 m) by 10 cm or more: off it, in the basin or on the floor.
          if (hook[1] < 0.22) return 3;
          const [bollard, corner] = posts.map((post) => Math.hypot(hook[0] - post.at[0], hook[2] - post.at[2]));
          const capstan = sim.position('drum');
          if (bollard < 0.25) return 0;
          if (corner < 0.3) return 1;
          return Math.hypot(hook[0] - capstan[0], hook[2] - capstan[2]) < 0.6 ? 2 : -1;
        },
      },
    },
    {
      id: 'near-hook-right-end',
      kind: 'intervention',
      text: 'If you set the near quay\'s hook in an iron eye at the barge\'s right end, then turn the capstan five clicks, what does the barge do?',
      options: END_PULL,
      answer: [2, 2, 1],
      witness: 'Take the near hook, set it in an eye at the barge\'s right end (the end nearer it, the likely first try), and turn the capstan five clicks (three actions): its hawser pulls the right end toward the near bollard, to its left. In v0 and v1 the piles stand off the barge\'s near right and far left corners, so the right end swings 3.5 degrees toward the near quay before both piles hold it, and the barge slides 28 cm endways to the left, to the basin\'s wall, and the capstan is held back. In v2 they stand off the other two corners, clear of that swing, and the right end swings 35 degrees toward the near quay (52 from the right end\'s far eye).',
      check: { witness: nearHookInRightEnd, read: endPullOption },
    },
    {
      id: 'near-hook-side-eye',
      kind: 'intervention',
      text: 'If you set the near quay\'s hook in the iron eye midway along the barge\'s near side, then turn the capstan ten clicks, what does the barge do?',
      options: BARGE_DOES,
      answer: [0, 0, 1],
      witness: 'Take the near hook, set it in the eye on the barge\'s near side, the eye facing it (carried as it is the eye refuses it, "It goes in there turned another way"; turned a quarter turn it goes in), and turn the capstan ten clicks, two Shift-clicks (four actions as the room counts them): its hawser draws the barge toward the near quay until the pile off its near side stops it, and it swings about that pile. In v0 and v1 that pile is off its near right corner, so its left end swings 30 degrees toward the near quay; in v2 off its near left corner, so its right end swings 38 degrees toward the near quay. Without the piles (tried on a copy of the room with them taken out) it comes straight across to the near quay\'s wall, unturned, in every version.',
      check: { witness: nearHookInNearSide, read: bargeOption },
    },
  ],
});
