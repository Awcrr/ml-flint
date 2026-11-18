//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two balances: two beam balances side by side, each with a block strapped to one pan. Share four loose blocks
// between them so both beams hang level at once.
//
// Each beam is 1.3 m long and swings on a pin 1.5 m up its post. A 14 kg iron bob hangs 0.55 m under the pin, so a beam
// leans 5 degrees for each kilogram one pan outweighs the other, and from about 2 kg it rests on its stops at 10
// degrees. So a beam shows which side is heavier, and by how much up to 2 kg. A pan (0.45 x 0.35 m, low rims) hangs 0.7
// m below each end of a beam on a free hinge, so where a block sits in a pan does not matter. The outer pan of each
// balance has a reference block strapped down at its back, leaving room in front for blocks beside it: 3 kg on the left
// balance and 6 kg on the right in v0, other masses in the other variants (below). So both beams start on their stops,
// leaning outward. Four loose blocks of 1, 2, 4 and 8 kg wait on a bench in front, in every variant. All six blocks are
// cubes of one stone, so size shows mass.
//
// A beam is level when its two pans carry the same. Making up each reference on its empty pan takes 1 + 2 on the
// left and 2 + 4 on the right. Both need the 2 kg block, and with it on either balance the other cannot be made up
// from what is left. The 8 kg block, heavier than either reference, looks like a spare. But a block beside a
// reference adds to the reference's side, so a balance also levels on a difference: 4 against 3 + 1 on the left,
// and 8 against 6 + 2 on the right. Because the masses double, that is the only division.
//
// Variants: the two references change, and with them the answer; the loose blocks stay 1, 2, 4 and 8 kg.
//     v0  3 kg left, 6 kg right    4 against 3 + 1 on the left, 8 against 6 + 2 on the right
//     v1  6 kg left, 5 kg right    8 against 6 + 2 on the left, 1 + 4 against 5 on the right
//     v2  2 kg left, 11 kg right   2 against 2 on the left, 4 + 8 against 11 + 1 on the right
// Each is the only way to level both beams with these blocks, and the trap stands in each: making up both references on
// their empty pans needs one block twice (v0 the 2 kg, for 1 + 2 and 2 + 4; v1 the 4 kg, for 2 + 4 and 1 + 4; v2 the
// 2 kg, for 2 and 1 + 2 + 8), so at least one balance levels only on a difference, a block set beside its reference. Of
// the 225 pairs of references from 1 to 15 kg, 36 have one answer, 12 of those use every block and need a difference,
// and with v0 these two put the blocks furthest apart: no block goes on the same pan in v0 and v1, and one only in v0
// and v2 (the 8 kg, right inner) and in v1 and v2 (the 4 kg, right inner). Every answer uses all four blocks, so none
// lies on the way to another, and moving the blocks from one answer to a second never passes through the third's, which
// sets a block where neither of the others does (v0 the 4 kg, v1 the 8 kg and v2 the 2 kg, each on the left inner pan).
// Played on another variant, an answer leaves a beam on its stop and the other 5 degrees out or on its stop too. In
// each variant, of the 625 ways of leaving each block on the bench or setting it on one of the four pans, only its
// answer levels both beams, and every other leaves a beam at least 4.8 degrees out. A player tells the
// variants apart by the references' sizes, a cube's side growing about a centimetre a kilogram near 5 kg: v0's left one
// is small, v2's two plainly unlike, v1's two nearly alike, the left the bigger. Or by weighing, cheaply: a loose block
// opposite a reference leans its beam 5 degrees a kilogram, onto its stop from 2, so the 4 kg block on the right inner
// pan lifts that beam half way off its stop in v1 and leaves it there in v0 and v2.
//
// Physics. Blocks count only in pans. A block resting on a beam part way out would count for part of its weight
// and let a beam be levelled by fine placement, so the beam is a brass plate whose top rises in a gable to 36 cm
// over the pin. Its two top edges are roofed to a ridge too steep to set a block on, and slick, sloping 26 degrees
// against the 14 degrees a block holds on them. A block let go anywhere on a beam slides off an end, even one
// balanced exactly on the ridge's line (a straight beam would hold a block there long enough to open the room).
// The gable puts some of the beam's weight above the pin, and the bob is sized to make up for it. Each post's
// column stands behind its beam and rises above the gable to a finial, so a block on the column top cannot touch the
// beam. The stop lugs are drawn only. The inner pans of the two balances stand 45 cm apart, wider than any block.
// Pan floors hang 80 cm up, so the four blocks stacked on the floor (51 cm) cannot prop a pan or the bob. A beam's
// swing is damped by its body's angular damping rather than by friction at its pin, which would hold it a little off
// level. Its pans' hinges have some friction so their swing settles. A beam comes to rest within about 3 s
// of the last block (4 in v2, whose right pans carry 12 kg each), within 0.15 degrees of level. Within the usual 2
// degrees, taking a block off a pan and putting it back each time the beam swung past level could keep a wrong beam
// hovering there through the 1 s hold. So the goal allows 1 degree and wants the hand empty, which the answer, using
// every block, always leaves it. With the hand empty for the whole second nothing changes on the pans, and a beam a
// kilogram or more out swings through the band in well under a second.

import { defineRoom, level, part, type BodyRef } from '../core/builder.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.2; // the plane the beams swing in
const POSTS = [-1.1, 1.1]; // the posts' x
const PIVOT_Y = 1.5;
const ARM = 0.65; // pin to each pan's hook
const HANG = 0.7; // a pan's floor hangs this far below its hook
const PAN_Y = PIVOT_Y - HANG;
const PAN_W = 0.45, PAN_D = 0.35, RIM = 0.04, WALL = 0.015, FLOOR = 0.03, PAN_KG = 2;
const BEAM_KG = 3, BEAM_T = 0.03, BEAM_BOTTOM = -0.035, GABLE = 0.36, ROOF = 0.03; // the beam's plate, its gable and the roof of its top edges
const BOB_DROP = 0.55, BOB_KG = 14;
const BOB_R = trig.cbrt((BOB_KG / 7800) * (3 / (4 * Math.PI))); // iron
const LIMIT = (10 * Math.PI) / 180;
const STONE = 1500; // the blocks' density, kg per cubic metre
const side = (kg: number) => trig.cbrt(kg / STONE);
const COLUMN_Z = -0.13, COLUMN_TOP = 2.05; // the post's column, behind the beam and rising past its gable

// Each version: the two reference blocks' masses (left, right), and where the loose blocks go to level both beams.
type Pans = { inner: readonly number[]; outer: readonly number[] };
const VARIANTS: readonly { refs: readonly [number, number]; left: Pans; right: Pans }[] = [
  { refs: [3, 6], left: { inner: [4], outer: [1] }, right: { inner: [8], outer: [2] } },
  { refs: [6, 5], left: { inner: [8], outer: [2] }, right: { inner: [4, 1], outer: [] } },
  { refs: [2, 11], left: { inner: [2], outer: [] }, right: { inner: [8, 4], outer: [1] } },
];

/** Take a block and set it on a pan, an offset (x, z) from the pan's middle if given. */
const setOn = ({ kg, pan, offset }: { kg: number; pan: string; offset?: [number, number] }): SolutionStep[] =>
  [{ take: `${kg} kg block` }, offset ? { put: `${kg} kg block`, on: pan, offset } : { put: `${kg} kg block`, on: pan }];

const BLOCK = '#6fc0b0', IRON = '#4b4a5c', BRASS = '#c9a13b', SHADOW = '#5a4a3a', WOOD = '#a7845e';

/** A thin rod from a to b (body coordinates), drawn only. */
const rod = (a: Vec3, b: Vec3, r: number, color?: string): PartDef => {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = trig.hypot(...d);
  const az = -trig.asin(d[0] / L) * (180 / Math.PI), ax = trig.atan2(d[2], d[1]) * (180 / Math.PI);
  return part.cylinder(r, L, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [ax, 0, az], color, visualOnly: true });
};

export default defineRoom({
  id: 'two-balances',
  number: 139,
  title: 'Two balances',
  group: 'Levers and weights',
  abilities: ['experimentation', 'quantitative-reasoning'],
  goal: 'Bring both balance beams level.',
  notes: 'Each beam swings on its post, the iron bob under its pin pulling it back toward level: it leans further the more one pan outweighs the other, up to its stops. Each pan hangs free from its end of the beam, so what is in it counts, not where. All six blocks are one stone, the two strapped down included, so size shows weight. The four loose ones can be set on any pan.',
  palette: 'twilight',
  size: [7, 3, 6],
  spawn: { at: [0, 1.9], look: [0, 0.95, Z] },
  variants: VARIANTS,
  // Two blocks on one inner pan stand side by side; a block beside a reference goes in front of it.
  solution: (variant) => (['left', 'right'] as const).flatMap((hand) => [
    ...variant[hand].inner.flatMap((kg, index, blocks) =>
      setOn({ kg, pan: `${hand} inner pan`, offset: blocks.length > 1 ? [index === 0 ? -0.1 : 0.1, 0] : undefined })),
    ...variant[hand].outer.flatMap((kg) => setOn({ kg, pan: `${hand} outer pan`, offset: [0, 0.09] })),
  ]),
  build(r, { refs }) {
    const balance = (X: number, hand: 'left' | 'right', refKg: number): BodyRef => {
      const out = hand === 'left' ? -1 : 1; // the side the reference hangs on
      // The post: a base, a column behind the beam rising past it to a finial, the pin forward to the beam, and the
      // stop lugs under the beam, which it reaches at 10 degrees (drawn only: the limits stop it).
      const lugX = 0.2, lugTop = BEAM_BOTTOM * trig.cos(LIMIT) - lugX * trig.sin(LIMIT);
      const post = r.body({
        name: `${hand} post`, at: [X, 0, Z], fixed: true,
        parts: [
          part.box([0.5, 0.04, 0.4], { at: [0, 0.02, -0.1] }),
          part.box([0.09, COLUMN_TOP, 0.09], { at: [0, COLUMN_TOP / 2, COLUMN_Z] }),
          part.ball(0.05, { at: [0, COLUMN_TOP + 0.03, COLUMN_Z], visualOnly: true }),
          part.cylinder(0.014, 0.12, { at: [0, PIVOT_Y, -0.06], rot: [90, 0, 0], visualOnly: true, color: BRASS }),
          part.box([2 * lugX + 0.03, 0.025, 0.02], { at: [0, PIVOT_Y + lugTop - 0.0125, COLUMN_Z + 0.055], visualOnly: true }),
          ...[-1, 1].map((s) => part.box([0.03, 0.025, 0.1], { at: [s * lugX, PIVOT_Y + lugTop - 0.0125, -0.025], visualOnly: true })),
        ],
      });
      // The beam: a brass plate whose top rises in a gable to 36 cm over the pin, both top edges roofed to a ridge
      // and slick, so a block let go anywhere on it slides off an end; the bob's rod under it.
      const L = ARM + 0.03, t = BEAM_T / 2, top = GABLE - ROOF;
      const beam = r.body({
        name: `${hand} beam`, at: [X, PIVOT_Y, Z], mass: BEAM_KG, color: BRASS, friction: 0, angularDamping: 10,
        parts: [
          part.hull([
            ...[-L, L].flatMap((x) => [[x, BEAM_BOTTOM, -t], [x, BEAM_BOTTOM, t], [x, 0, -t], [x, 0, t], [x, ROOF, 0]] as Vec3[]),
            [0, top, -t], [0, top, t], [0, GABLE, 0],
          ]),
          part.cylinder(0.012, BOB_DROP + BEAM_BOTTOM, { at: [0, (BEAM_BOTTOM - BOB_DROP) / 2, 0], color: IRON }),
          part.cylinder(0.03, BEAM_T + 0.012, { rot: [90, 0, 0], visualOnly: true, color: IRON }),
          // Three lightening holes, drawn dark.
          ...([[-0.3, 0.06, 0.045], [0.3, 0.06, 0.045], [0, 0.16, 0.07]] as Vec3[]).map(([x, y, rr]) =>
            part.cylinder(rr, BEAM_T + 0.002, { at: [x, y, 0], rot: [90, 0, 0], visualOnly: true, color: SHADOW })),
          ...[-1, 1].map((s) => part.cylinder(0.016, BEAM_T + 0.008, { at: [s * ARM, 0, 0], rot: [90, 0, 0], visualOnly: true, color: IRON })),
        ],
      });
      r.hinge(post, beam, { at: [X, PIVOT_Y, Z], axis: [0, 0, 1], limits: [-LIMIT, LIMIT], friction: 1 });
      const bob = r.ball({ name: `${hand} bob`, at: [X, PIVOT_Y - BOB_DROP, Z], radius: BOB_R, mass: BOB_KG, color: IRON });
      r.weld(beam, bob);

      // A pan: a tray with low rims on four cords from a ring, hooked to the end of the beam.
      const pan = (sx: -1 | 1, name: string): BodyRef => {
        const x = X + sx * ARM;
        const cx = PAN_W / 2 - 0.02, cz = PAN_D / 2 - 0.02, ring = HANG - 0.06;
        const p = r.body({
          name, at: [x, PAN_Y, Z], mass: PAN_KG, color: BRASS, friction: 0.9, angularDamping: 3,
          parts: [
            part.box([PAN_W, FLOOR, PAN_D], { at: [0, -FLOOR / 2, 0] }),
            ...[-1, 1].map((s) => part.box([PAN_W, RIM, WALL], { at: [0, RIM / 2, (s * (PAN_D - WALL)) / 2] })),
            ...[-1, 1].map((s) => part.box([WALL, RIM, PAN_D - 2 * WALL], { at: [(s * (PAN_W - WALL)) / 2, RIM / 2, 0] })),
            ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => rod([a * cx, RIM, b * cz], [0, ring, 0], 0.004, IRON)),
            part.cylinder(0.005, HANG - ring, { at: [0, (HANG + ring) / 2, 0], visualOnly: true, color: IRON }),
            part.ball(0.014, { at: [0, ring, 0], visualOnly: true, color: IRON }),
          ],
        });
        r.hinge(beam, p, { at: [x, PIVOT_Y, Z], axis: [0, 0, 1], friction: 4 });
        return p;
      };
      const outer = pan(out as -1 | 1, `${hand} outer pan`);
      pan(-out as -1 | 1, `${hand} inner pan`);

      // The reference: a block of the same stone, strapped down at the back of the outer pan.
      const s = side(refKg), rz = -(PAN_D / 2 - WALL) + s / 2 + 0.005;
      const ref = r.body({
        name: `${hand} reference block`, at: [X + out * ARM, PAN_Y, Z + rz], mass: refKg, color: BLOCK,
        parts: [
          part.box([s, s, s], { at: [0, s / 2, 0] }),
          part.box([s + 0.012, 0.006, 0.03], { at: [0, s + 0.003, 0], visualOnly: true, color: IRON }),
          ...[-1, 1].map((k) => part.box([0.006, s, 0.03], { at: [k * (s / 2 + 0.003), s / 2, 0], visualOnly: true, color: IRON })),
          ...[-1, 1].map((k) => part.box([0.03, 0.008, 0.04], { at: [k * (s / 2 + 0.018), 0.004, 0], visualOnly: true, color: IRON })),
          ...[-1, 1].map((k) => part.cylinder(0.008, 0.008, { at: [k * (s / 2 + 0.022), 0.012, 0], visualOnly: true, color: IRON })),
        ],
      });
      r.weld(outer, ref);
      return beam;
    };
    const left = balance(POSTS[0], 'left', refs[0]);
    const right = balance(POSTS[1], 'right', refs[1]);

    // The bench in front, and the four loose blocks on it.
    const BENCH: Vec3 = [0, 0.7, -0.15];
    r.body({
      name: 'bench', at: [BENCH[0], 0, BENCH[2]], fixed: true, color: WOOD,
      parts: [
        part.box([1.5, 0.05, 0.42], { at: [0, BENCH[1] - 0.025, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => part.box([0.05, BENCH[1] - 0.05, 0.05], { at: [a * 0.68, (BENCH[1] - 0.05) / 2, b * 0.16] })),
      ],
    });
    [2, 8, 1, 4].forEach((kg, i) => {
      const s = side(kg);
      r.box({ name: `${kg} kg block`, at: [BENCH[0] - 0.5 + i * 0.33, BENCH[1] + s / 2 + 0.001, BENCH[2]], size: [s, s, s], mass: kg, carry: true, color: BLOCK, friction: 0.5 });
    });

    // Level means within 1 degree: the answer settles within a fifth of that, and a kilogram off leans a beam 5. And
    // nothing in the hand, which the answer never needs since it uses every block: a block taken off a pan and put
    // back each time the beam swings past level could otherwise keep a wrong beam hovering there.
    const handEmpty: Check = (s) => s.held() === null;
    r.goal(level(left, 1), level(right, 1), handEmpty);
  },
});
