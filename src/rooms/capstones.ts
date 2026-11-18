//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Capstones: three pillars of different heights, and a capstone on each to raise into a ghost beside it.
//
// Each ghost floats just beyond its pillar, over open floor, with its underside at one height for all three:
// the left and right ones behind their pillars, the middle one in front of it. On the low table lie three long
// beams, 20, 12 and 8 cm tall, and three short blocks, 20, 16 and 8 cm, to build with. Height is not the whole of
// it: a capstone stays up only on something that reaches out under it, and only a long beam laid across a pillar's
// top, pointing at the ghost, reaches that far. A short block set out far enough to carry a capstone tips off the
// pillar. So every pillar needs a beam of its own, and the gaps between the pillars' tops and the ghosts decide
// which. In v0 the gaps are 20, 28 and 12 cm, left to right: the right pillar can only take the 12 cm beam, the
// left then only the 20 cm beam, and the middle makes up its 28 cm from the 20 cm block with the 8 cm beam on top.
// The middle pillar's gap is the biggest and seems to want the tallest beam, but that leaves the left pillar only
// the 20 cm block, which is the right height and drops its capstone.
//
// Variants: the pillars' heights change, and with them the gaps and which beam each pillar takes. The table, the
// beams and blocks, the ghosts and the capstones are the same in all three. Each pillar has a different gap in each
// variant, and each beam goes on a different pillar in each:
//   v0  gaps 20, 28, 12 cm   left the 20 cm beam; middle the 8 cm beam on the 20 cm block; right the 12 cm beam
//   v1  gaps 28, 20, 16 cm   left the 12 cm beam on the 16 cm block; middle the 20 cm beam; right the 8 cm beam on
//                            the 8 cm block
//   v2  gaps 36, 12, 20 cm   left the 8 cm beam on the 20 cm and 8 cm blocks; middle the 12 cm beam; right the 20 cm
//                            beam
// Each is worked out as v0 is, from the gap only one beam can fill. In each variant just one pillar's gap has a single
// stack of one beam and any blocks that fills it, and each of the other two has two or three until that one is built,
// so the gaps cannot be filled one at a time, each on its own; and in each the tallest beam on the biggest gap leaves
// some pillar no beam that fits. In v1 the one to start from is the right pillar's 16 cm, no beam's height: only the
// 8 cm beam on the 8 cm block makes it with a beam, and the 16 cm block, the right height on its own, drops its
// capstone. Then the middle's 20 cm can only be the 20 cm beam (the 12 cm one would want the 8 cm block, now used),
// and the left's 28 cm is the 12 cm beam on the 16 cm block. The tallest beam on the biggest gap, on the 8 cm block,
// leaves the middle only the 20 cm block and the right no beam that fits. In v2 it is the middle's 12 cm, which only
// the 12 cm beam fills. The right's 20 cm is then the 20 cm beam (the 12 cm one on the 8 cm block is gone), and the
// left's 36 cm the 8 cm beam on the 20 cm and 8 cm blocks, the last of its three ways (the 20 cm beam on the 16 cm
// block, the 12 cm beam on the 16 cm and 8 cm). The tallest beam on the biggest gap, the left's, on the 16 cm block,
// leaves the right only the 20 cm block, the right height, which drops its capstone. In each, the gaps allow only
// that variant's way of giving every pillar a beam, counting every face a fallen piece can lie on, so no variant's
// stacks open another: built on another variant's pillars, they leave each capstone 4 to 16 cm off its ghost, and at
// least two of the three 8 cm or more. A player tells the variants apart by looking at the gap between each pillar's
// top and its ghost, for every pillar stands at a different height in each (the left 110, 102 and 94 cm, the middle
// 102, 110 and 118, the right 118, 114 and 110), or by trying: a beam laid on a pillar, with the capstone on its end,
// shows at once whether it sits in the ghost, under it or over it.
//
// Every piece measures a whole number of 4 cm steps every way, and the beams are wider than they are tall and
// longer than any ghost is high, so whichever face a piece ends up on after a fall, a stack that is not the answer
// is 4 cm or more too tall or too short. That is all that keeps a wrong stack out of its ghost, and stacks give:
// where two pieces meet they sink a little into each other, the more the heavier the load on the lighter piece, so a
// stack loaded toward one edge leans on its contacts before it tips. Loaded toward the ghost (its beam slid out, or a
// spare block set on the beam) it sinks; loaded on the beam's other end it leans back and lifts its capstone; and as
// it tips it goes slowly at first, its capstone creeping through the ghost's height for a second or more. With 8 kg
// beams on 2.5 kg blocks and a ghost that takes 2 cm and 6 degrees, that lets wrong stacks in: two blocks and a
// beam 4 cm too tall, with the beam slid 8 cm toward the ghost and nothing else, hold their capstone 1.8 cm over
// its ghost, tilted 2.2 degrees, and open the door, as they do with a spare block set on the capstone; slid 8.8 cm,
// they tip off slowly enough to open it on the way down. So the beams weigh 5 kg and the blocks 8, which keeps the
// load on the light pieces small, and a capstone counts only within 1 cm of its ghost's height and 2 degrees of
// level. However it is loaded, a wrong stack comes to rest no nearer its ghost than 2.2 cm, and to sink or rise the
// rest of the way by tipping it leans more than 2 degrees first. The answers' capstones sit within 7 mm under their
// ghosts and 0.6 degrees of level wherever the beam is laid, from 8 cm back to 7 cm toward the ghost, past which it
// tips off. A block set out on a beam's end tips the beam off unless something heavy holds the other end down; held
// so, it carries a capstone, but gives no pillar a beam it would not get anyway. The capstones are alike, so any
// capstone counts in any ghost.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { add, dot, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, SolutionStep } from '../core/types.ts';

const PZ = -1.75; // the line of the pillars
const X0 = -0.3; // the middle pillar, a little left of centre so the door stands clear
const PILLAR = 0.26;
const LX = X0 - 1.8, MX = X0, RX = X0 + 1.8;
const PILLARS: [string, number, -1 | 1][] = [
  // name, x, which way its ghost lies (-1 towards the back wall, +1 towards the player)
  ['left', LX, -1],
  ['middle', MX, 1],
  ['right', RX, -1],
];
const CAP: Vec3 = [0.4, 0.1, 0.3];
const UNDER = 1.3; // every ghost's underside
const OUT = 0.4; // ghost centre from pillar centre
const BEAM_LONG = 1.4;
const BEAM_WIDE = 0.32;
const BLOCK = 0.24;

const TABLE_Y = 0.4;
const TABLE_Z = 0.45;

// The variants: the pillars' heights, left to right, and so the gaps under the ghosts, with what each pillar takes,
// bottom first, a beam on top.
type Variant = { heights: readonly [number, number, number]; stacks: readonly (readonly string[])[] };
const VARIANTS: readonly Variant[] = [
  { heights: [1.1, 1.02, 1.18], stacks: [['beam 20'], ['block 20', 'beam 8'], ['beam 12']] }, // gaps 20, 28, 12
  { heights: [1.02, 1.1, 1.14], stacks: [['block 16', 'beam 12'], ['beam 20'], ['block 8', 'beam 8']] }, // 28, 20, 16
  { heights: [0.94, 1.18, 1.1], stacks: [['block 20', 'block 8', 'beam 8'], ['beam 12'], ['beam 20']] }, // 36, 12, 20
];

export default defineRoom<Variant>({
  id: 'capstones',
  number: 48,
  title: 'Capstones',
  group: 'Building and stacking',
  abilities: ['planning', 'quantitative-reasoning'],
  goal: 'Rest each capstone on its outline beside its pillar.',
  notes: 'The three capstones are alike. The long beams and the short blocks on the table stack on the pillars and on each other; the wheel turns a carried piece.',
  palette: 'twilight',
  size: [8, 3, 6.5],
  spawn: { at: [X0 + 1.9, 2.7], look: [X0 - 0.2, 0.85, -1.5] },
  variants: VARIANTS,
  solution: ({ stacks }) => [0, 2, 1].flatMap((i): SolutionStep[] => {
    // Each capstone comes off its pillar onto the floor beside it, the pillar is built up, and it goes back on the
    // beam's end. Each piece goes on top of the one before, so played on another variant a solution builds its own
    // stacks on that variant's pillars, where a put at a fixed height would be refused by a taller pillar.
    const [name, x, side] = PILLARS[i], cap = `${name} capstone`, stack = stacks[i];
    return [
      { take: cap }, { put: cap, at: [x + (i === 2 ? -0.5 : 0.5), 0, PZ + 0.35] },
      ...stack.flatMap((piece, k): SolutionStep[] => [{ take: piece }, { put: piece, on: k ? stack[k - 1] : `${name} pillar` }]),
      { take: cap }, { put: cap, on: stack[stack.length - 1], offset: [0, side * OUT] },
    ];
  }),
  build(r, { heights }) {
    // The pillars, each on a low plinth, with its capstone lying on top to begin with.
    const caps: BodyRef[] = [];
    const ghosts: Vec3[] = [];
    PILLARS.forEach(([name, x, side], i) => {
      const h = heights[i];
      r.body({
        name: `${name} pillar`, at: [x, 0, PZ], fixed: true,
        parts: [
          part.box([PILLAR, h, PILLAR], { at: [0, h / 2, 0] }),
          part.box([0.42, 0.05, 0.42], { at: [0, 0.025, 0] }),
          part.box([PILLAR + 0.03, 0.03, PILLAR + 0.03], { at: [0, h - 0.06, 0], visualOnly: true }),
        ],
      });
      caps.push(r.box({
        name: `${name} capstone`, at: [x, h + CAP[1] / 2 + 0.002, PZ], size: CAP, mass: 0.8, carry: true,
        color: 4, friction: 0.7,
      }));
      ghosts.push([x, UNDER + CAP[1] / 2, PZ + side * OUT]);
    });

    // The low table and what lies on it: three long beams along its length, three short blocks beside them.
    const tw = 1.8, td = 1.6, top = 0.05;
    r.body({
      name: 'table', at: [X0, 0, TABLE_Z], fixed: true,
      parts: [
        part.box([tw, top, td], { at: [0, TABLE_Y - top / 2, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) =>
          part.box([0.07, TABLE_Y - top, 0.07], { at: [sx * (tw / 2 - 0.08), (TABLE_Y - top) / 2, sz * (td / 2 - 0.08)] }))),
      ],
    });
    // The beams are light and the blocks heavy: where pieces meet, a stack gives under the load it carries, most where a
    // light piece carries a heavy one, so light beams on heavy blocks keep every stack stiff (see the header).
    const beam = (tall: number, x: number) => {
      const at: Vec3 = [X0 + x, TABLE_Y + tall / 2 + 0.001, TABLE_Z];
      return { tall, at, ref: r.box({ name: `beam ${Math.round(tall * 100)}`, at, size: [BEAM_WIDE, tall, BEAM_LONG], mass: 5, carry: true, color: 2, friction: 0.7 }) };
    };
    const block = (tall: number, z: number) => {
      const at: Vec3 = [X0 + 0.64, TABLE_Y + tall / 2 + 0.001, TABLE_Z + z];
      return { tall, at, ref: r.box({ name: `block ${Math.round(tall * 100)}`, at, size: [BLOCK, tall, BLOCK], mass: 8, carry: true, color: 3, friction: 0.7 }) };
    };
    const pieces = [beam(0.12, -0.62), beam(0.2, -0.22), beam(0.08, 0.18), block(0.16, -0.45), block(0.08, 0), block(0.2, 0.45)];

    // On each pillar's top a place for each piece, lying as it lies on the table, and one for a capstone, its own to
    // begin with, centred on the top, so that a put aimed at a pillar from across the room finds its top, a quarter
    // of a metre across, instead of passing it to the wall behind. The pieces of one height share a place. A piece's
    // place takes it lying flat, either face up, within 20 degrees of square to the pillars' line (a block at any
    // quarter turn), and sets it square and face up as it lay on the table; a capstone's takes it as it is carried. A
    // beam's places for a capstone (below) are fixed on it, and set down as carried, a beam laid upside down, which
    // looks the same, held them underneath, so that every capstone put on its end fell to the floor, and one turned
    // 15 degrees about the vertical held them 10 cm to one side, past the 6 cm its ghost allows. It does not take a
    // piece on its side or on end, or a beam turned a quarter (a player's put there is refused as the wrong way
    // round; a solution's goes down loose where aimed): no answer lays one so, and a beam turned a
    // quarter reaches no ghost. Every pillar has the same places in every variant, and a piece set there stands as
    // the solution sets it, so they choose no piece and no pillar: only the stack's height decides.
    const heightsOf = [...new Set(pieces.map((piece) => piece.tall))];
    const ofHeight = (tall: number) => pieces.filter((piece) => piece.tall === tall).map((piece) => piece.ref);
    PILLARS.forEach(([name, x], i) => {
      const top = heights[i] + 0.002;
      for (const tall of heightsOf) {
        r.seat({ name: `${name} pillar top, ${Math.round(tall * 100)} cm`, at: [x, top + tall / 2, PZ], radius: 0.12, accepts: ofHeight(tall) });
      }
      r.seat({ name: `${name} pillar top, capstone`, at: [x, top + CAP[1] / 2, PZ], radius: 0.12, accepts: caps, orient: 'keep', holding: caps[i] });
    });
    // So too a place on each block's top for any other piece, centred, taking it and setting it as a pillar's does,
    // and a place for a capstone at each end of each beam, on its top face as it lies on the table, as far out as a
    // ghost stands from its pillar: where the solution sets them. They go with the piece they are on, and choose no
    // piece or pillar either. (A seat's point is given where its piece is built, on the table.)
    for (const { tall, at, ref } of pieces.filter((piece) => piece.ref.id.startsWith('block'))) {
      for (const other of heightsOf) {
        r.seat({ name: `${ref.id} top, ${Math.round(other * 100)} cm`, body: ref, at: add(at, [0, tall / 2 + other / 2 + 0.002, 0]), radius: 0.12, accepts: ofHeight(other) });
      }
    }
    for (const { tall, at, ref } of pieces.filter((piece) => piece.ref.id.startsWith('beam'))) {
      for (const end of [-1, 1]) {
        r.seat({ name: `${ref.id} end ${end < 0 ? 'back' : 'front'}, capstone`, body: ref, at: add(at, [0, tall / 2 + CAP[1] / 2 + 0.002, end * OUT]), radius: 0.12, accepts: caps, orient: 'keep' });
      }
    }

    // Each ghost is drawn for one capstone, but any capstone resting level in it counts: within 6 cm of it sideways, 1 cm
    // up or down, and 2 degrees of level. A wrong stack is 4 cm out, and one that sinks or rises towards its ghost on
    // the edge of tipping leans more than that before it is near (see the header).
    caps.forEach((c, i) => r.outline(c, { at: ghosts[i] }));
    const axes: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const restsIn = (at: Vec3): Check => (s) => caps.some((c) => {
      if (s.held() === c.id) return false;
      const p = s.position(c.id), q = s.rotation(c.id);
      if (trig.hypot(p[0] - at[0], p[2] - at[2]) > 0.06 || Math.abs(p[1] - at[1]) > 0.01) return false;
      return axes.every((e) => Math.abs(dot(rotate(q, e), e)) >= trig.cos((2 * Math.PI) / 180));
    });
    r.goal(...ghosts.map(restsIn));
  },
});
