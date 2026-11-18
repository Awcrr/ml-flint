//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Balance and water jar's quiz: a balance leaning toward a brass weight, a jar of water with a stand in it on its other
// pan, and an arm on a post whose rod reaches into the water, its hook taking a piece only raised and swung round. The
// crux is that a hung piece adds its bulk to the jar and a piece on the stand its whole weight; hanging one and lowering
// it is six actions, so no question asks it. The versions change the brass by a kilogram, about 4 degrees in every lean,
// which no short move shows plainly (fewerFollowVersion), so every answer here is the same in all three.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/balance-and-jar.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay, turned, visiblyMoved } from '../quiz.ts';

/** The beam's lean, degrees: positive with the jar's (left) end down, negative with the brass weight's. */
const lean = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'beam', axis: [0, 0, 1] });

/** Where the beam rests as found: a fresh room in the same version, let come all the way to rest. */
const restAsFound = ({ sim }: { sim: Sim }): number => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: [] });
  return lean({ sim: fresh });
};

/** A piece taken from its peg and set on the stand in the jar's front half (9 cm in front of the jar's middle). */
const onStand = (piece: string): SolutionStep[] => [{ take: piece }, { put: piece, on: 'jar', offset: [0, 0.09] }];

// Where the balance comes to rest after a piece is set on the stand, as found leaning toward the brass. Every piece
// weighs more than the jar's side lacks (1.5, 2.5 or half a kilogram), so each swings the beam over toward the jar, 6
// degrees past level or more in every version: read with 3 degrees' margin. Staying put is within 2 degrees of the rest
// as found; less far toward the brass is 5 degrees nearer level or more.
const BALANCE = [
  'It stays as it was, leaning toward the brass',
  'It leans toward the brass still, but less far',
  'It comes to rest level, neither side lower',
  'It swings over until it leans toward the jar',
];
const balanceOption = ({ sim }: { sim: Sim }): number => {
  const after = lean({ sim }), first = restAsFound({ sim });
  if (after >= 3) return 3;
  if (Math.abs(after) <= 1) return 2;
  if (after > -3) return -1;
  if (Math.abs(after - first) < 2) return 0;
  return after - first >= SEEN.degrees ? 1 : -1;
};

/** Where the hook stands with the arm raised and swung round, as the room's solution hangs its piece there. */
const HOOK_SWUNG = (solutionOf(room, 0)[3] as { at: Vec3 }).at;

/**
 * Whether the hook takes the round iron weight where it stands after `before`, carried as taken from its peg or turned
 * `yaw` degrees, on a fresh room in the same version: at `at`, or with the arm over the jar where `at` is not given.
 */
const hookTakes = ({ sim, before, yaw, at }: { sim: Sim; before: SolutionStep[]; yaw?: number; at?: Vec3 }): boolean => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const hook = fresh.desc.seats.find((seat) => seat.id === 'hook')!;
  play({ sim: fresh, steps: [...before, { take: 'iron weight' }] });
  // The hook's pin as built, carried with the arm: its pose as found, lifted with the collar where `before` lifts it.
  const lifted = fresh.position('collar')[1] - atStart({ sim: new Sim(sim.desc) }).position('collar')[1];
  const where: Vec3 = at ?? [hook.at[0], hook.at[1] + lifted, hook.at[2]];
  const { refused } = tryPlay({ sim: fresh, steps: [{ put: 'iron weight', at: where, ...(yaw ? { yaw } : {}) }] });
  return refused.length === 0 && fresh.seated('hook') === 'iron weight';
};

export default defineQuiz({
  room: 'balance-and-jar',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four level, since a balance's stereotype is level, and would pick out a right option alone level among
      // three that are not: they differ in how many of the rack's pieces end in the jar, which only the solve shows.
      options: [
        'Bring the beam level, with one piece from the rack in the jar',
        'Bring the beam level, with two pieces from the rack in the jar',
        'Bring the beam level, with all three pieces from the rack in the jar',
        'Bring the beam level, with no piece from the rack in the jar',
      ],
      answer: 0,
      witness: 'The solve: the right piece hung on the hook swung out, the arm swung back and lowered, and the room opens with the beam level, that one piece hanging in the jar\'s water and the stand empty. The stand takes one piece and the hook one, so three never go in; and every other state, none in the jar or two (one stood, one hung), rests 2.16 degrees or more off level in every version (the room\'s 171 plays). The goal is "Bring the balance to hang level."',
    },
    {
      id: 'rack-where',
      kind: 'perception',
      text: 'As you first face the room, where is the rack that the pieces hang on?',
      options: ['To the left of everything else', 'To the right of everything else', 'In the middle, in front of the jar', 'At the back, behind the balance'],
      answer: 0,
      witness: 'The first view, in every version: the oak rack with its three pieces on the far left, then the arm\'s post, the jar and the balance.',
      // The player faces the room's -z, so left is less x, and the back is less z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const middle = (id: string): Vec3 => { const { min, max } = sim.bounds(id); return [0, 1, 2].map((axis) => (min[axis] + max[axis]) / 2) as Vec3; };
          const rack = sim.bounds('rack'), balance = middle('post'), jar = middle('jar');
          const others = sim.desc.bodies.filter((body) => body.id !== 'rack' && !body.wall && !['sandstone block', 'granite block', 'iron weight'].includes(body.id)).map((body) => sim.bounds(body.id));
          if (others.every((other) => rack.max[0] < other.min[0])) return 0;
          if (others.every((other) => rack.min[0] > other.max[0])) return 1;
          const at = middle('rack');
          if (at[2] < balance[2] - 0.3) return 3;
          return Math.abs(at[0] - jar[0]) < 0.3 && at[2] > jar[2] ? 2 : -1;
        },
      },
    },
    {
      id: 'knob-click',
      kind: 'wiring',
      text: 'What does one click on the brown knob on the left of the arm\'s post do?',
      // A swing off the jar among the options, as plausible a knob's work as raising, since the hook-takes question says
      // the arm swings; and that question does not say the hook hangs in the jar, which would say it must rise.
      options: [
        'Raises the arm and its rod up the post',
        'Lowers the arm and its rod down the post',
        'Swings the arm and its rod round, off the jar',
        'Moves nothing: the arm stays where it is',
      ],
      answer: 0,
      witness: 'Click the knob on the collar once (one action): the collar slides 38 cm up the post, carrying the arm with it, and the rod\'s foot comes up out of the jar; the arm does not swing (that is the handle on the arm, and only with the collar up).',
      check: {
        witness: [{ click: 'collar', times: 1 }],
        read: ({ sim, motion }) => {
          const was = atStart({ sim: new Sim(sim.desc) }).position('bracket'), now = sim.position('bracket');
          // A swing round the post: off the jar (toward the player) 30 degrees or more, or none of the options.
          if (motion.get('bracket')!.degrees >= SEEN.degrees) return turned({ sim, body: 'bracket', axis: [0, -1, 0] }) >= 30 ? 2 : -1;
          const risen = now[1] - was[1];
          if (risen >= 0.1) return 0;
          if (risen <= -SEEN.metres) return 1;
          return visiblyMoved({ motion, body: 'bracket' }) ? -1 : 3;
        },
      },
    },
    {
      id: 'hook-takes',
      kind: 'hidden',
      text: 'When will the hook at the foot of the arm\'s rod take a piece?',
      // Three swung round, since one swing off the jar, toward the rack, alone among them would be picked from the
      // words as the likeliest and the most specific; and none says where the hook is as found, which would say the
      // knob must raise it.
      options: [
        'With the arm left as you first find it',
        'With the arm swung round, off the jar',
        'With the arm swung round and the piece given a quarter turn',
        'With the arm swung round off the jar and back over it',
      ],
      answer: 1,
      witness: 'The knob clicked, then the handle on the arm, then a piece taken from its peg and set on the hook (four actions, the solution\'s first): with the arm raised and swung round toward the player, beside the rack, it goes on as it came off its peg, not turned. Tried in the jar as first found (the obvious first try), out there turned a quarter turn, or with the arm swung out and back over the jar, it is refused: a latch hangs across the pin until a stop holds it aside out there, and the eye goes on only with its hole along the pin. The read tries those on fresh rooms only to show the other options wrong.',
      check: {
        witness: [...solutionOf(room, 0).slice(0, 2), { take: 'iron weight' }, { put: 'iron weight', at: HOOK_SWUNG }],
        read: ({ sim }) => {
          if (sim.seated('hook') !== 'iron weight' || turned({ sim, body: 'bracket', axis: [0, -1, 0] }) < 60) return -1;
          // One condition only: the hook refuses a piece in the jar as first found, swung out but turned a quarter turn,
          // and over the jar again once swung out and back.
          const [raise, swingOut] = solutionOf(room, 0);
          const swingBack: SolutionStep = { click: 'bracket', times: -1 };
          const elsewhere: { before: SolutionStep[]; yaw?: number; at?: Vec3 }[] = [
            { before: [] },
            { before: [raise, swingOut], yaw: 90, at: HOOK_SWUNG },
            { before: [raise, swingOut, swingBack] },
          ];
          return elsewhere.some(({ before, yaw, at }) => hookTakes({ sim, before, yaw, at })) ? -1 : 1;
        },
      },
    },
    {
      id: 'iron-on-stand',
      kind: 'intervention',
      text: 'If you set the smallest piece from the rack on the stand in the jar, where does the balance come to rest?',
      options: BALANCE,
      answer: 3,
      witness: 'Take the small round iron weight and set it on the stand (two actions): its whole 4 kg goes on the jar\'s side, more than that side lacks, and the beam swings over from 7, 11 and 3 degrees toward the brass (the first look) to 10, 6 and 14 toward the jar.',
      check: { witness: onStand('iron weight'), read: balanceOption },
    },
    {
      id: 'grey-on-stand',
      kind: 'intervention',
      // The piece by its peg, not its size: "middle-sized" reads as heavy enough to swing the beam over.
      text: 'If you set the piece from the rack\'s middle peg on the stand in the jar, where does the balance come to rest?',
      options: BALANCE,
      answer: 3,
      witness: 'Take the grey granite block from the rack\'s middle peg and set it on the stand (two actions): three times the iron\'s size, it weighs 4 kg like it, and swings the beam over just as far, to 10, 6 and 14 degrees toward the jar.',
      check: { witness: onStand('granite block'), read: balanceOption },
    },
  ],
  fewerFollowVersion: 'The versions change only the brass weight, by a kilogram, about 4 degrees in every lean the beam '
    + 'takes. As found it leans 7, 11 and 3 degrees toward the brass at the first look (6.3, 10.35 and 2.16 at rest); a '
    + '4 kg piece on the stand swings it to 10, 6 and 14 toward the jar, and the sandstone onto its stop or a degree short '
    + 'of it. Whether a 4 kg piece leaves the beam further over than it first leaned splits the versions, but on v0 it '
    + 'turns on 7.4 degrees (6.3 at rest) against 10.1, a gap under the 5 a frame plainly shows. What tells them apart '
    + 'plainly, a piece hung and lowered, levelling the beam only with the version\'s own, takes six actions: up, out, '
    + 'take, hang, in, down.',
});
