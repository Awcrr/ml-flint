//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rope dancer's quiz: a painted acrobat rocks on a knife edge on a post, a cup at each end of its pole and two hooks
// under each, an iron knob fast on one rod; a lantern and two unequal iron weights wait on a bench. The crux: weights
// in the cups leave it top-heavy, lying on a stop; only both hung on hooks stand it, on the one pair that cancels the
// knob. The versions move and size the knob (small right, middling left, big right, small left), so what a weight in
// the raised cup does, which way a hanging leans, and which hooks stand it all follow the version; a weight hung under
// the lowered end leaves it on its stop in all four.

import { add, quatConj, quatFromEuler, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, bin, defineQuiz, play, turned } from '../quiz.ts';

/** How far the acrobat leans, in degrees, + to the player's left: it starts on its right-hand stop, at -35. */
const leanOf = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'acrobat', axis: [0, 0, 1] });

/** Where a seat on the acrobat is now: its place as built, carried round with the acrobat from its pose as built. */
function seatNow({ sim, seat }: { sim: Sim; seat: string }): Vec3 {
  const seatDef = sim.desc.seats.find((candidate) => candidate.id === seat)!;
  const bodyDef = sim.desc.bodies.find((candidate) => candidate.id === seatDef.body)!;
  const onBody = rotate(quatConj(quatFromEuler(bodyDef.rot)), sub(seatDef.at, bodyDef.at));
  return add(sim.position(bodyDef.id), rotate(sim.rotation(bodyDef.id), onBody));
}

/** A weight taken from the bench and put in a seat where the seat is now: in a cup tipped to the acrobat's lean, as a
 * cup takes it; on a hook as carried, since it hangs free. Two actions. */
function seatWeight({ sim, weight, seat }: { sim: Sim; weight: string; seat: string }): SolutionStep[] {
  const at = add(seatNow({ sim, seat }), [0, 0.012, 0]);
  const tipped = seat.endsWith('cup');
  const put: SolutionStep = tipped ? { put: weight, at, rot: [0, 0, leanOf({ sim })] } : { put: weight, at };
  return [{ take: weight }, put];
}

/** The ways of hanging one weight under each end of the pole, as the options of `which-hooks` give them. */
const WAYS = [
  { heavy: 'right inner hook', light: 'left outer hook' },
  { heavy: 'right inner hook', light: 'left inner hook' },
  { heavy: 'left outer hook', light: 'right outer hook' },
  { heavy: 'left inner hook', light: 'right outer hook' },
];

/** A way of hanging the two weights, from the room as first found (four actions): the weight for a right-hand hook
 * first, which keeps the acrobat on its right-hand stop, so the left-hand hook is still where it was; then the
 * other. */
function hangSteps({ sim, way }: { sim: Sim; way: { heavy: string; light: string } }): SolutionStep[] {
  const hangs = [{ weight: 'heavy weight', seat: way.heavy }, { weight: 'light weight', seat: way.light }]
    .sort((first, second) => Number(second.seat.startsWith('right')) - Number(first.seat.startsWith('right')));
  return hangs.flatMap(({ weight, seat }) => seatWeight({ sim, weight, seat }));
}

/** Whether the acrobat stands upright: within 3 degrees (the right hooks settle within 0.2, the nearest wrong ones lean
 * 8 or more without the lantern). */
const upright = ({ sim }: { sim: Sim }): boolean => Math.abs(leanOf({ sim })) < 3;

/** Which of WAYS hangs on the hooks now, by index, or -1. */
const wayHung = ({ sim }: { sim: Sim }): number =>
  WAYS.findIndex((way) => sim.seated(way.heavy) === 'heavy weight' && sim.seated(way.light) === 'light weight');

// How the acrobat comes to rest after one weight goes on, from its right-hand stop: still on it (-30 or less), short of
// upright, upright within 4 degrees, or over to the left. A single weight leaves it on a stop (35 degrees one way or the
// other) in every version.
const SWING = ['It stays leaning the way it was', 'It rises partway, then stops short', 'It rises upright and stands', 'It swings over to the other side'];
/** Which of SWING's options the room shows, with the weight in the seat; -1 if it is not there. */
const swingOption = ({ sim, weight, seat }: { sim: Sim; weight: string; seat: string }): number => {
  if (sim.seated(seat) !== weight) return -1;
  const lean = leanOf({ sim });
  if (Math.abs(lean) < 4) return 2;
  if (lean >= 4) return 3;
  return lean <= -30 ? 0 : 1;
};

// How the acrobat comes to rest with both weights hung, whichever goes first: upright within 4 degrees (the right hooks
// settle within 0.2), or leaning one way, 8.6 degrees or more for the see-saw hangings that do not stand it.
const LEAN = ['It stands upright', 'It leans to the left', 'It leans to the right'];
/** Which of LEAN's options the room shows, with the weights hung as WAYS[way] has them; -1 if they hang otherwise. */
const leanOption = ({ sim, way }: { sim: Sim; way: number }): number =>
  (wayHung({ sim }) === way ? [2, 0, 1][bin({ value: leanOf({ sim }), edges: [-4, 4] })] : -1);

export default defineQuiz({
  room: 'rope-dancer',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option puts the lantern on the acrobat where it pulls it neither way, so that which-hooks (standing it
      // with the weights alone, the lantern still on the bench) rules none out; and the head, the showpiece and highest
      // load, has rivals as showy and high (held up in its hands, on its back) and the balancing toy's (hung low).
      options: [
        'Stand the acrobat upright, with the lantern on its head',
        'Stand the acrobat upright, with the lantern held up in its hands',
        'Stand the acrobat upright, with the lantern on its back',
        'Stand the acrobat upright, with the lantern hung under its feet',
      ],
      answer: 0,
      witness: 'The first view shows it: the outline of the upright acrobat on the post has the lantern\'s outline on its head. The solve: the lantern set in the socket on the acrobat\'s head, tipped to its lean, then one weight hung under each end on the hooks that cancel the knob; the acrobat swings upright into its outline and the room opens. The outline shows the lantern on the upright acrobat\'s head, and the cups and hooks take only the weights. The goal is "Stand the acrobat upright in its outline on the post, with the lantern on its head."',
    },
    {
      id: 'bench-side',
      kind: 'perception',
      text: 'As you first face the post, where is the bench with the lantern and the weights?',
      options: ['To the right of the post', 'To the left of the post', 'Behind the post, by the wall', 'Behind you'],
      answer: 0,
      witness: 'The first view, in every version: the bench stands to the right of the post and nearer, the lantern and the two iron weights on it.',
      // The player faces the room's -z, so the right is more x, and behind the post is less z than its.
      check: {
        witness: [],
        read: ({ sim }) => {
          const bench = sim.position('bench'), post = sim.position('post');
          if (bench[2] > sim.desc.spawn.at[1]) return 3;
          if (Math.abs(bench[0] - post[0]) < 0.3) return bench[2] < post[2] ? 2 : -1;
          return bench[0] > post[0] ? 0 : 1;
        },
      },
    },
    {
      id: 'smaller-in-left-cup',
      kind: 'intervention',
      text: 'If you set the smaller weight in the cup at the left end of the pole, what does the acrobat do?',
      options: SWING,
      answer: [3, 3, 0, 3],
      witness: 'Take the smaller weight and set it in the cup on the raised left end, tipped to match (two actions). It sits high above the knife edge, so the acrobat is top-heavy: in v0, v1 and v3 it swings across onto its left-hand stop; in v2 the big knob on the right rod holds it on its right-hand stop.',
      check: {
        witness: ({ sim }) => seatWeight({ sim, weight: 'light weight', seat: 'left cup' }),
        read: ({ sim }) => swingOption({ sim, weight: 'light weight', seat: 'left cup' }),
      },
    },
    {
      id: 'larger-on-right-outer',
      kind: 'intervention',
      text: 'If you hang the larger weight on the right outer hook, what does the acrobat do?',
      options: SWING,
      answer: 0,
      witness: 'Take the larger weight and hang it on the outer hook under the lowered right end (two actions), the hook nearest the bench. With one weight on, the acrobat is still top-heavy, and this one pulls the way it already leans: it stays on its right-hand stop in every version, whichever side the knob is on.',
      check: {
        witness: ({ sim }) => seatWeight({ sim, weight: 'heavy weight', seat: 'right outer hook' }),
        read: ({ sim }) => swingOption({ sim, weight: 'heavy weight', seat: 'right outer hook' }),
      },
    },
    {
      id: 'larger-left-inner',
      kind: 'intervention',
      text: 'If you hang the larger weight on the left inner hook and the smaller on the right outer hook, what does the acrobat do?',
      options: LEAN,
      answer: [2, 1, 2, 0],
      witness: 'Four actions: the smaller weight on the outer hook under the right end (the acrobat stays on its right-hand stop), then the larger on the inner hook under the left end, and it swings up; hung the other way round it ends the same. Heavy near and light far nearly balance as on a see-saw, so the knob decides: leaning right 9 degrees in v0 and 27 in v2 (knob on the right), left 10 in v1 (middling knob on the left), upright in v3 (its answer).',
      check: { witness: ({ sim }) => hangSteps({ sim, way: WAYS[3] }), read: ({ sim }) => leanOption({ sim, way: 3 }) },
    },
    {
      id: 'which-hooks',
      kind: 'hidden',
      text: 'Hanging one weight under each end of the pole, where must each go for the acrobat to stand upright?',
      options: [
        'The larger on the right inner hook, the smaller on the left outer',
        'The larger on the right inner hook, the smaller on the left inner',
        'The larger on the left outer hook, the smaller on the right outer',
        'The larger on the left inner hook, the smaller on the right outer',
      ],
      answer: [0, 1, 2, 3],
      witness: 'The weights of the solve (four actions): hung on the one pair of hooks whose pull cancels the knob\'s, the acrobat swings upright and stays, lantern or not; on any other pair it leans 8 degrees or more. A play finds it by hanging pairs and watching the lean: right inner and left outer in v0, both inner in v1, both outer with the larger on the left in v2, left inner and right outer in v3.',
      check: {
        // The one of the four ways that stands the acrobat, found by trying each on a fresh room; none, if not just one.
        witness: ({ sim }) => {
          const standing = WAYS.filter((way) => {
            const trial = atStart({ sim: new Sim(sim.desc) });
            play({ sim: trial, steps: hangSteps({ sim: trial, way }) });
            return upright({ sim: trial });
          });
          return standing.length === 1 ? hangSteps({ sim, way: standing[0] }) : [];
        },
        read: ({ sim }) => (upright({ sim }) ? wayHung({ sim }) : -1),
      },
    },
  ],
});
