//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pegs, pulley and cargo's quiz: six pegs, a crate behind the one a pulley block stands on, and a rope from the crate
// through the block and over a tall post's wheel to a hanging weight, which drags the crate straight toward whichever
// peg the block is set in. The crux is that each pull starts where the last left the crate, which must run square down
// a lane to swing a one-way flag round. The versions move pegs, flags and outline, so what the outline's peg does to
// the weight, and to the crate when the block is back, and what stops the crate for the furthest peg, follow them.

import { Sim } from '../../src/core/sim.ts';
import type { SeatDef, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, visiblyMoved } from '../quiz.ts';

const BLOCK = 'pulley block';

/** A point's plan (x, z). */
const planOf = (at: readonly number[]): [number, number] => [at[0], at[2]];
const apart = (a: [number, number], b: [number, number]): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The pegs: the seats the block goes into, one in each plinth. */
const pegsOf = ({ sim }: { sim: Sim }): SeatDef[] => sim.desc.seats.filter((seat) => seat.accepts?.includes(BLOCK));

/** The peg the block stands on as the room is built, right in front of the player. */
const firstPeg = ({ sim }: { sim: Sim }): SeatDef => {
  const found = pegsOf({ sim }).find((seat) => seat.holding === BLOCK);
  if (!found) throw new Error('no peg holds the block');
  return found;
};

/** The crate's outline. */
const crateOutline = ({ sim }: { sim: Sim }) => {
  const found = sim.desc.outlines.find((outline) => outline.body === 'crate');
  if (!found) throw new Error('no outline for the crate');
  return found;
};

/** The peg nearest the crate's outline, whose plinth the outline stands against. */
const outlinePeg = ({ sim }: { sim: Sim }): SeatDef => {
  const outline = planOf(crateOutline({ sim }).at);
  return pegsOf({ sim }).reduce((best, seat) => (apart(planOf(seat.at), outline) < apart(planOf(best.at), outline) ? seat : best));
};

/** The peg furthest from where the player first stands. */
const furthestPeg = ({ sim }: { sim: Sim }): SeatDef => {
  const stand = sim.desc.spawn.at;
  return pegsOf({ sim }).reduce((best, seat) => (apart(planOf(seat.at), stand) > apart(planOf(best.at), stand) ? seat : best));
};

/** The block taken from wherever it stands and put into a peg: two actions. */
const seatOn = ({ peg }: { peg: SeatDef }): SolutionStep[] => [{ take: BLOCK }, { put: BLOCK, at: peg.at }];

type Box = { min: readonly number[]; max: readonly number[] };

/** How far apart two boxes are, along the axis they are furthest apart on: 0 where they touch or overlap. */
const gapBetween = ({ first, second }: { first: Box; second: Box }): number =>
  Math.max(0, ...[0, 1, 2].map((axis) => Math.max(first.min[axis] - second.max[axis], second.min[axis] - first.max[axis])));

/** The low rails beside the lanes, each a box of the room's one fixed rails body. */
const railBoxes = ({ sim }: { sim: Sim }): Box[] => {
  const rails = sim.desc.bodies.find((body) => body.id === 'lane rails');
  if (!rails) return [];
  return rails.parts.flatMap((railPart) => {
    if (railPart.shape.kind !== 'box') return [];
    const size = railPart.shape.size, middle = [0, 1, 2].map((axis) => rails.at[axis] + railPart.at[axis]);
    return [{ min: middle.map((value, axis) => value - size[axis] / 2), max: middle.map((value, axis) => value + size[axis] / 2) }];
  });
};

/** Whether the crate has come to rest touching (within 3 cm of) a flag's leaf or a low rail, which holds it there. */
const crateHeldByFlagOrRail = ({ sim }: { sim: Sim }): boolean => {
  const crate = sim.bounds('crate');
  return [sim.bounds('flag 1'), sim.bounds('flag 2'), ...railBoxes({ sim })].some((box) => gapBetween({ first: crate, second: box }) < 0.03);
};

/**
 * Which side of the first peg the crate rests against, as the player faces the room (x to the right, z toward the
 * player): its left or right side, behind it near where the crate began, or in front of it; -1 for none of those.
 */
const sideOfFirstPeg = ({ sim }: { sim: Sim }): number => {
  const peg = planOf(firstPeg({ sim }).at), crate = planOf(sim.position('crate'));
  const across = crate[0] - peg[0], toward = crate[1] - peg[1];
  if (toward > 0.25 && Math.abs(across) < 0.3) return 3;
  if (Math.abs(toward) < 0.35) {
    if (across < -0.3) return 0;
    if (across > 0.3) return 1;
  }
  // Behind it: the crate began against the plinth's far face, 0.38 m behind the peg.
  return toward < -0.25 && Math.abs(across) < 0.3 ? 2 : -1;
};

export default defineQuiz({
  room: 'pegs-pulley-and-cargo',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Knock both flags aside with the crate, then leave it in its outline',
        'Bring the crate into its outline, leaving both flags standing',
        'Knock both flags aside with the crate, then leave it beyond the flags',
        'Bring the crate beyond the flags, leaving both flags standing',
      ],
      answer: 0,
      witness: 'The solve, and the outlines: each flag has a ghost of its leaf swung round, and the crate one against a plinth. The block on the peg beside the outline at once draws the crate into it (v0, v1) and the room is not solved, both flags standing. The goal is "Knock both flags aside with the crate and leave it in its outline."',
    },
    {
      id: 'post-side',
      kind: 'perception',
      text: 'Where does the tall post with a wheel at its top stand, as you first face the room?',
      options: ['On your left', 'On your right', 'Straight ahead, at the far wall', 'Just behind the crate'],
      answer: 0,
      witness: 'The first view, in every version: the gallows, a post 2.8 m tall with a sheave under its arm and the weight hanging from it, stands left of the pegs, some 20 degrees left of the crosshair.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { at: stand, look } = sim.desc.spawn;
          const post = planOf(sim.position('gallows'));
          if (apart(post, planOf(sim.position('crate'))) < 0.6) return 3;
          const ahead = [look[0] - stand[0], look[2] - stand[1]], size = Math.hypot(ahead[0], ahead[1]);
          const forward = [ahead[0] / size, ahead[1] / size], right = [-forward[1], forward[0]];
          const off = [post[0] - stand[0], post[1] - stand[1]];
          const bearing = (Math.atan2(off[0] * right[0] + off[1] * right[1], off[0] * forward[0] + off[1] * forward[1]) * 180) / Math.PI;
          if (bearing < -10) return 0;
          return bearing > 10 ? 1 : 2;
        },
      },
    },
    {
      id: 'outline-peg-weight',
      kind: 'intervention',
      text: 'If you take the pulley block to the peg the crate\'s outline stands against, where does the hanging weight end?',
      options: [
        'Up near the wheel at the top of the post',
        'Higher than it hung, but well below the wheel',
        'Lower than it hung, near the floor',
        'Just where it hung before',
      ],
      answer: [1, 2, 0],
      witness: 'Take the block and put it in the peg the outline stands against (two actions): the weight rises or falls by as much as the rope\'s run from the crate through the block to the wheel grows or shrinks. In v0 that peg is right of the crate, further from the post, and the weight ends 0.56 m higher, 1.3 m below the wheel; in v1 it is the peg at the post\'s foot, and the weight comes down to 9 cm off the floor; in v2 it is far back on the left, the crate catches short on flag 1\'s post, and the weight ends 30 cm under the wheel. (In v2 peg B\'s plinth stands 25 cm right of the outline, and on B the weight ends well below the wheel: hence "stands against", which only the far left plinth does.)',
      check: {
        witness: ({ sim }) => seatOn({ peg: outlinePeg({ sim }) }),
        read: ({ sim }) => {
          const startHeight = atStart({ sim: new Sim(sim.desc) }).position('weight')[1];
          const rise = sim.position('weight')[1] - startHeight;
          const weight = sim.bounds('weight'), postTop = sim.bounds('gallows').max[1];
          if (Math.abs(rise) < SEEN.metres) return 3;
          // The post stands 2.88 m to its arm's top: within 0.9 m of it the weight hangs up by the wheel.
          if (rise > 0) return postTop - weight.max[1] < 0.9 ? 0 : 1;
          return weight.min[1] < 0.35 ? 2 : -1;
        },
      },
    },
    {
      id: 'outline-peg-and-back',
      kind: 'intervention',
      text: 'If you take the pulley block to the peg the crate\'s outline stands against, then back to its first peg, where does the crate end?',
      options: [
        'Against the first peg\'s left side',
        'Against the first peg\'s right side',
        'Behind the first peg, near where it began',
        'In front of the first peg, on your side',
      ],
      answer: [1, 0, 2],
      witness: 'The block to the peg the outline stands against, then back to its first peg (four actions). Every pull runs straight from where the last left the crate, and a slantwise one stops where it meets the plinth: in v0 the crate, in its outline on the right, comes back against the first plinth\'s right side; in v1, from the outline on the left, against its left side; in v2, caught short behind the peg, it comes back against the far face 20 cm left of where it began (as it does from peg B, 25 cm right of the outline).',
      check: {
        witness: ({ sim }) => [...seatOn({ peg: outlinePeg({ sim }) }), ...seatOn({ peg: firstPeg({ sim }) })],
        read: sideOfFirstPeg,
      },
    },
    {
      id: 'furthest-peg',
      kind: 'hidden',
      text: 'If you take the pulley block to the peg furthest from you, what happens?',
      // What stops the crate: its peg's plinth (school physics), the rope run out with the weight up at the wheel (what
      // "furthest" suggests, never so: dragging lowers the weight), a flag or rail in its way ("among the flags", so that
      // no option is hedged or alone in naming the rails), or a refused put.
      options: [
        'The crate is dragged right up to that peg\'s plinth',
        'The crate is dragged until it catches among the flags',
        'The crate is dragged until the weight meets the wheel',
        'The crate stays put, as the block will not go in there',
      ],
      answer: [1, 1, 3],
      witness: 'Take the block and put it in the peg furthest from where the player starts (two actions). In v0 (peg A, back left) and v1 (peg B, back right) it goes in and the crate is dragged 60 cm, up flag 2\'s lane against that flag\'s back, which holds it 1.2 m short, the weight 1.3 m and 0.9 m under the post\'s top (v1\'s peg A, as far back to the eye, catches it short on the end of flag 2\'s left rail, among the flags: the same option). In v2 the furthest is the spare peg at the back of the column of flags, beyond the rope\'s reach: the weight cannot rise so far, the put is refused and the block stays in hand.',
      check: {
        witness: ({ sim }) => seatOn({ peg: furthestPeg({ sim }) }),
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(1)) return sim.held() === BLOCK && !visiblyMoved({ motion, body: 'crate' }) ? 3 : -1;
          const peg = furthestPeg({ sim });
          if (sim.seated(peg.id) !== BLOCK || !visiblyMoved({ motion, body: 'crate' })) return -1;
          // Against the peg's plinth, the crate's middle stands within half the plinth and half the crate of the peg's
          // each way, 0.38 m, and a few centimetres more for a crate turned a little.
          const crate = planOf(sim.position('crate')), at = planOf(peg.at);
          if (Math.max(Math.abs(crate[0] - at[0]), Math.abs(crate[1] - at[1])) < 0.45) return 0;
          // Up at the wheel, which hangs 16 cm under the arm's top, the weight's top is within 35 cm of the post's.
          if (sim.bounds('gallows').max[1] - sim.bounds('weight').max[1] < 0.35) return 2;
          return crateHeldByFlagOrRail({ sim }) ? 1 : -1;
        },
      },
    },
    {
      id: 'carry-block',
      kind: 'hidden',
      text: 'If you lift the pulley block off its peg and carry it across the room, what does the hanging weight do?',
      options: [
        'It hangs just where it was as you go',
        'It rises toward the wheel as you go',
        'It sinks toward the floor as you go',
        'It swings out toward you as you go',
      ],
      answer: 0,
      witness: 'Take the block (one action), and walk or wait: while the block is in hand the rope is drawn to it, but pulls as if the block still stood on the peg it was taken from, so the weight hangs where it was however far the block is carried (and the crate stays against its plinth), where the rope through a carried block would haul it up. Only a put moves the weight, by what the new peg takes up or pays out.',
      check: {
        witness: [{ take: BLOCK }, { wait: 3 }],
        read: ({ sim, motion }) => {
          if (sim.held() !== BLOCK) return -1;
          if (!visiblyMoved({ motion, body: 'weight' })) return 0;
          const rise = sim.position('weight')[1] - atStart({ sim: new Sim(sim.desc) }).position('weight')[1];
          if (rise >= SEEN.metres) return 1;
          return rise <= -SEEN.metres ? 2 : 3;
        },
      },
    },
  ],
});
