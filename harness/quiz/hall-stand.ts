//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hall stand's quiz: a loose iron hall stand, an arm to a hook on either side and a basket round its post on its foot
// plate, padded trestles either side to catch it, and a copper pot, a big lantern and a sandbag ring on a bench. The
// crux is that a load alone tips the empty stand, the sandbag dropped in first holds it down, and a tipped stand's high
// hook takes nothing. The versions set the foot square under the post (v0) or reaching out left (v1) or right (v2), so
// which load a hook holds with the sandbag in follows the version; the tipped stand refusing the pot is the same in all.

import { solutionOf } from '../../src/core/builder.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/hall-stand.ts';
import { atStart, defineQuiz, play, turned } from '../quiz.ts';

const STAND = 'hall stand';
type Load = 'copper pot' | 'lantern';
type Hook = 'left hook' | 'right hook';

/** Where a seat is as the room builds it, the stand upright: where a hook takes a load as first found. */
const builtAt = ({ sim, seat }: { sim: Sim; seat: string }): Vec3 => sim.desc.seats.find((candidate) => candidate.id === seat)!.at;

/** A load taken from the bench and hung on a hook of the stand as first found: two actions. */
const hang = ({ sim, load, hook }: { sim: Sim; load: Load; hook: Hook }): SolutionStep[] =>
  [{ take: load }, { put: load, at: builtAt({ sim, seat: hook }) }];

/** Where the room's own solution drops the sandbag over the post, onto the foot plate inside the basket. */
const SANDBAG_AT = (solutionOf(room, 0).find((step) => 'put' in step && step.put === 'sandbag') as { at: Vec3 }).at;
/** The sandbag ring taken from the bench and dropped into the basket: two actions. */
const dropSandbag: SolutionStep[] = [{ take: 'sandbag' }, { put: 'sandbag', at: SANDBAG_AT }];

// How the stand ends up: upright, or tipped over an edge of its foot onto the trestle on that side, where it rests 10
// degrees over. It turns about the room's z axis, a positive turn leaning it left as the player faces it.
const ENDS = ['Standing upright', 'Leaning on the left trestle', 'Leaning on the right trestle'];
const endOption = ({ sim }: { sim: Sim }): number => {
  const lean = turned({ sim, body: STAND, axis: [0, 0, 1] });
  if (Math.abs(lean) < 3) return 0;
  if (lean > 6 && lean < 15) return 1;
  return lean < -6 && lean > -15 ? 2 : -1;
};

/** The fixed body the loads stand on as first found: the bench, by its bounds round the lantern. */
const benchOf = ({ sim }: { sim: Sim }): string | undefined => {
  const lantern = sim.position('lantern');
  return sim.desc.bodies.find((body) => {
    if (!body.fixed) return false;
    const { min, max } = sim.bounds(body.id);
    return lantern[0] >= min[0] && lantern[0] <= max[0] && lantern[2] >= min[2] && lantern[2] <= max[2] && max[1] < lantern[1];
  })?.id;
};

export default defineQuiz({
  room: 'hall-stand',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two things hung, one on each hook, the pot and the lantern or the lantern and the sandbag ring against it, by
      // the third in the basket or on the bench. Two use every item, and three have the sandbag steadying the stand, in
      // the basket or as a counterweight on a hook, so that no option alone uses every item with the sandbag steadying
      // it. The first view's ghosts (a load on each hook, the sandbag in the basket) and the solve tell them apart. No
      // option hangs both loads on one hook, which a reader rules out unseen as unbalanced.
      options: [
        'Hang the pot and the lantern, with the sandbag in the basket',
        'Hang the pot and the lantern, with the sandbag back on the bench',
        'Hang the lantern and the sandbag, with the pot in the basket',
        'Hang the lantern and the sandbag, with the pot back on the bench',
      ],
      answer: 0,
      witness: 'The solve: the sandbag in the basket, then the pot and the lantern one on each hook in the order the foot allows, the stand upright in its outline; balloons fall. The first view shows ghosts of both loads on both hooks, and of the sandbag in the basket. The goal is "Hang the pot and the lantern on the hooks, one on each, and leave the sandbag in the basket, with the stand upright in its outline."',
    },
    {
      id: 'bench-side',
      kind: 'perception',
      text: 'As you first face the stand, where is the bench?',
      options: ['To its left', 'To its right', 'Behind it', 'Behind you'],
      answer: 0,
      witness: 'The first view, in every version: the bench with the lantern, the copper pot and the sandbag on it stands to the left of the stand, a little nearer.',
      // The player faces the room's -z, so the left is less x and behind it less z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const bench = benchOf({ sim });
          if (!bench) return -1;
          const at = sim.position(bench), stand = sim.position(STAND);
          if (at[2] > sim.desc.spawn.at[1]) return 3;
          if (Math.abs(at[0] - stand[0]) < 0.5) return at[2] < stand[2] ? 2 : -1;
          return at[0] < stand[0] ? 0 : 1;
        },
      },
    },
    {
      id: 'sandbag-then-lantern',
      kind: 'intervention',
      text: 'If you drop the sandbag ring into the basket, then hang the lantern on the left hook, how does the stand end up?',
      options: ENDS,
      answer: [1, 0, 1],
      witness: 'Four actions, the first of v1\'s solution: the sandbag into the basket, then the lantern on the left hook. On the square foot (v0) the lantern still tips the stand onto the left trestle; where the foot reaches out left (v1) the stand holds it upright; where it reaches out right (v2), the left edge only 5 cm out, it tips left.',
      check: { witness: ({ sim }) => [...dropSandbag, ...hang({ sim, load: 'lantern', hook: 'left hook' })], read: endOption },
    },
    {
      id: 'sandbag-then-lantern-right',
      kind: 'intervention',
      text: 'If you drop the sandbag ring into the basket, then hang the lantern on the right hook, how does the stand end up?',
      options: ENDS,
      answer: [2, 2, 0],
      witness: 'Four actions, the first of v2\'s solution: the sandbag into the basket, then the lantern on the right hook. On the square foot (v0) the lantern still tips the stand onto the right trestle; where the foot reaches out left (v1), the right edge only 5 cm out, it tips right; where it reaches out right (v2) the stand holds it upright.',
      check: { witness: ({ sim }) => [...dropSandbag, ...hang({ sim, load: 'lantern', hook: 'right hook' })], read: endOption },
    },
    {
      id: 'sandbag-then-pot',
      kind: 'intervention',
      text: 'If you drop the sandbag ring into the basket, then hang the copper pot on the left hook, how does the stand end up?',
      options: ENDS,
      answer: [0, 0, 1],
      witness: 'Four actions, the first of v0\'s solution: the sandbag into the basket, then the pot on the left hook. The stand holds it upright on the square foot (v0) and where the foot reaches out left (v1); where it reaches out right (v2), the left edge only 5 cm out, the pot tips it onto the left trestle.',
      check: { witness: ({ sim }) => [...dropSandbag, ...hang({ sim, load: 'copper pot', hook: 'left hook' })], read: endOption },
    },
    {
      id: 'lantern-then-pot',
      kind: 'hidden',
      text: 'If you hang the lantern on the left hook, then the copper pot on the right hook, where does the pot end up?',
      options: ['Hanging from the right hook', 'Still held in your hand', 'Fallen to the floor below', 'Lying on the right trestle'],
      answer: 1,
      witness: 'Four actions: the lantern on a hook, the obvious first try, then the pot across from it, the obvious mend once the stand tips. The lantern alone tips the empty stand onto the left trestle in every version, which lifts the right arm in over the right trestle, so the pot aimed at the right hook where it now is will not go on ("in the way") and stays in the hand. (Set in the air where the hook first was, it drops to the floor; a player aims at the hook it sees.) A leaning stand comes back up only when the load that tipped it comes off.',
      check: {
        witness: ({ sim }) => {
          const first: SolutionStep[] = [...hang({ sim, load: 'lantern', hook: 'left hook' }), { take: 'copper pot' }];
          // Where the right hook is once the lantern has gone on, as a player aims the pot at it: the same moves played
          // on a fresh room, the pot in hand.
          const trial = atStart({ sim: new Sim(sim.desc) });
          play({ sim: trial, steps: first });
          const hook = [...trial.openSeats(), ...trial.refusingSeats()].find((seat) => seat.id === 'right hook');
          return [...first, { put: 'copper pot', at: hook ? hook.at : builtAt({ sim, seat: 'right hook' }) }];
        },
        // The pot's put is refused when the hook is in the way, which the player's screen says.
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.some((step) => step !== 3)) return -1;
          if (sim.held() === 'copper pot') return refused.includes(3) ? 1 : -1;
          if (sim.seated('right hook') === 'copper pot') return 0;
          const pot = sim.bounds('copper pot');
          if (pot.min[1] < 0.05) return 2;
          const trestle = sim.bounds('right trestle');
          const onTrestle = pot.min[1] > trestle.max[1] - 0.05 && pot.max[0] > trestle.min[0] && pot.min[0] < trestle.max[0];
          return onTrestle ? 3 : -1;
        },
      },
    },
  ],
});
