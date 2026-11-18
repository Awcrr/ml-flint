//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hall stand: hang a copper pot and a heavy lantern on a free-standing hall stand without tipping it over.
//
// The stand stands loose on the floor: an iron post on a square iron foot plate, with an arm reaching out to a
// hook on either side and a basket round the post on the foot plate. The pot and the lantern go one on each
// hook, either way round (the hooks are alike), and a ring of sandbag in the basket. A hook is a free hinge, so
// a load hangs plumb and pulls at its hook's distance from the post. The stand tips over an edge of its foot
// once its loads turn it that way harder than its whole weight holds it down about that edge; then it leans
// onto the padded trestle on that side and stays there. The sandbag, sitting on the post's line, adds nothing to
// the turning but adds to the weight holding the stand down about both edges, so it goes in first: the pot
// alone tips the stand, and so does the lantern. And a load already hung pulls against one hung across from it,
// so the load the stand cannot hold alone goes on last, across from the one it can.
//
// The variants differ in where the foot plate stands under the post, and so in which load the stand holds alone,
// and on which hook. Every variant has the same plate, stand, loads and trestles; the plate stands square under
// the post, or 10 cm off it, reaching 25 cm out on one side and 5 cm on the other (v1 and v2 are mirror images).
//     v0  plate square under the post   sandbag, the pot on either hook, then the lantern across from it
//     v1  plate reaching out left       sandbag, the lantern on the left hook, then the pot on the right
//     v2  plate reaching out right      sandbag, the lantern on the right hook, then the pot on the left
// On a square foot, with the sandbag in, the pot holds on either hook and the lantern on neither. On an offset
// foot the far edge holds much more and the near edge much less: with the sandbag in, the lantern holds on the
// far side's hook, and the pot tips the stand on the near side's, unless the lantern already hangs across from
// it; and the lantern on the near side's hook tips it whatever hangs across. So no variant's answer opens another:
// v0's, the pot first, tips an offset stand at once if the pot goes on the near side, and once the lantern goes
// across if it goes on the far side; v1's and v2's, the lantern first, tip a square stand at once, and the
// other offset stand too, where that side is the near one. A player tells them apart by looking at the foot,
// which on an offset stand reaches out past the basket on one side while the basket overhangs the plate's edge
// on the other, or by trying a load on a hook with the sandbag in and watching which way, if any, the stand
// goes over; taking the load off stands it up again.
//
// A leaning stand's high arm comes in over the trestle on its own side, so a load for that hook would hang into
// the trestle's pad and cannot go on: a leaning stand comes back up only when the load that tipped it comes off
// its hook. Masses (kg): stand 4 (its foot plate 2.1), sandbag 7, pot 2.5, lantern 5.5; the hooks are 0.6 m out
// and the foot 0.3 m across. Turning against holding, in kg m, on a square foot: the lantern alone 3.3 against
// 1.43 and the pot alone 1.5 against 0.97; with the sandbag in, the lantern 3.3 against 2.48 and the pot 1.5
// against 2.02; all three 1.8 against 2.85. On an offset foot, about the far edge, 25 cm out: the lantern there
// 1.92 against 2.54 with the sandbag in and 0.79 without; about the near edge, 5 cm out: the pot there with the
// sandbag in 1.38 against 0.76, and 4.33 once the lantern hangs across; the lantern there, with the pot across,
// 3.03 against 2.38. In the engine, on a square foot, the pot alone tips the stand from 1.33 kg, it holds the
// sandbag and the pot up to a pot of 3.64 kg, the lantern with the sandbag tips it from 3.63 kg, and all three
// hold up to a lantern of 7.69 kg. On an offset foot (either way, to a tenth), with the sandbag in, the lantern
// holds on the far side up to 7.1 kg, and with a sandbag of 4.7 kg or more; without it, the lantern there tips it
// from 2.3 kg (and so does the pot, just under its 2.5); the pot on the near side tips it from 1.4 kg; with the pot
// across on the far side, the lantern on the near side tips it from 4.3 kg; and the answer holds up to a pot of
// 7.7 kg.
//
// A load set on a hook starts at rest, so the stand never rocks more than a few hundredths of a degree on its way.
// Loads hung within half a second of each other, before the stand has gone far over, can go on in another order,
// but only onto the answer: with all three on, the wrong way round tips an offset stand within a second, before
// the goal holds. The foot is thick, 7 cm, and the post and arms slender, so the stand's weight, with the
// basket's, sits 0.35 m up, and 10 cm in from the near edge of an offset foot: a stand leaning on a trestle with
// nothing hung comes back up on either side of every foot. The trestles stand where a stand on a square foot leans
// 10 degrees; an offset stand leans 9.97 degrees onto the near side and 10.09 onto the far.
//
// So the room can be played with its goal hidden, the pot and the lantern have ghosts too: each of them on both hooks,
// four in all, overlapping in pairs, as the beams' are in Crossing trestles. With only the stand and the sandbag drawn,
// hanging the loads would read as optional, and the trap, the stand tipping, even as a sign not to hang them. Drawn on
// both hooks, they say that both loads hang, one on each, but not which goes where nor in what order; the goal takes
// either way round. They are as loose as the stand's own outline lets a hook move, so a load hung on its hook of a
// stand in its outline is always in its ghost, and the hooks' own checks still decide.

import { all, any, defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.0; // the plane of the stand's arms
const FOOT = 0.3, FOOT_T = 0.07; // the foot plate, square
const POST = 0.036, TOP = 1.55;
// The arms stand below eye height, so the player sees the round caps on their ends from above.
const ARM_Y = 1.4, REACH = 0.6, ARM = 0.035;
const HOOK_Y = ARM_Y - 0.075; // a hook's bend, where a load's hinge is
const STAND_KG = 4, BASKET_KG = 0.8, SANDBAG_KG = 7, POT_KG = 2.5, LANTERN_KG = 5.5;
/** A version of the room: where the middle of the foot plate stands from the post, + to the right (m). */
interface Variant { foot: number }
const OFF = 0.1; // how far the foot plate stands off the post in the offset variants
// The sandbag: an eight-sided ring that drops over the post onto the foot plate, so the post keeps it centred
// to within 2.4 cm, clear of the basket's walls.
const RING_IN = 0.042, RING_OUT = 0.11, RING_H = 0.085;
const BASKET_IN = 0.137, BASKET_T = 0.01, BASKET_H = 0.12;
// The trestles: a padded bar along z each side, its inner top edge where the post of a stand on a square foot
// meets it 10 degrees over.
// The pad is wide enough to stand 5 cm into the space a load would hang in from the far hook of a stand leaning
// the other way, and 15 cm clear of a load hanging from an upright stand.
const LEAN = (10 * Math.PI) / 180;
const PAD: Vec3 = [0.12, 0.06, 0.5];
const PAD_TOP = 1.26;
/** How far out the post's face is at height `y` when the stand is tipped by `a` over its foot's edge. */
const postFace = (y: number, a: number) => {
  const h = FOOT / 2 - POST / 2;
  return FOOT / 2 - h * trig.cos(a) + ((y - h * trig.sin(a)) / trig.cos(a)) * trig.sin(a);
};
const PAD_IN = postFace(PAD_TOP, LEAN);
// The pot and the lantern hang this far below their hooks.
const POT_BAIL = 0.18, POT_R = 0.075, POT_H = 0.11;
const LANTERN_BAIL = 0.09, LANTERN_R = 0.088, LANTERN_H = 0.3;
const BENCH: Vec3 = [-1.5, 0.5, -0.8]; // the bench top's centre
const IRON = '#3f3d44', STEEL = '#a9adb5', WICKER = '#c4955a', CANVAS = '#d6be8c', COPPER = '#c46d3b', BRASS = '#d1a238', WOOD = '#b98b55', WALNUT = '#7f5236', LEATHER = '#a8493a', CORD = '#6b4b32';

const T8 = trig.tan(Math.PI / 8);

/** An eight-sided ring, as eight wedge-shaped hulls: inner and outer flats at `ri` and `ro`, `h` tall. */
function ring(ri: number, ro: number, h: number): PartDef[] {
  return Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4, c = trig.cos(a), s = trig.sin(a);
    const pts: Vec3[] = [];
    for (const r of [ri, ro]) for (const t of [-1, 1]) for (const y of [-h / 2, h / 2]) {
      pts.push([r * c - t * r * T8 * s, y, r * s + t * r * T8 * c]);
    }
    return part.hull(pts);
  });
}

export default defineRoom<Variant>({
  id: 'hall-stand',
  number: 107,
  title: 'Hall stand',
  group: 'Building and stacking',
  abilities: ['planning'],
  goal: 'Hang the pot and the lantern on the hooks, one on each, and leave the sandbag in the basket, with the stand upright in its outline.',
  notes: 'The hall stand stands loose on its foot. Each hook lets its load swing free. A stand that tips leans on the padded trestle beside it. The sandbag ring drops over the post into the basket.',
  palette: 'sunroom',
  size: [6, 3, 6],
  spawn: { at: [-0.3, 1.1], look: [-0.3, 0.95, Z] },
  variants: [{ foot: 0 }, { foot: -OFF }, { foot: OFF }],
  solution: (v): SolutionStep[] => {
    // The sandbag first. On a foot square under the post, the pot next (on the left),
    // then the lantern across from it; on an offset foot, the lantern next on the side the foot reaches out to,
    // then the pot across from it.
    const lanternSide = v.foot === 0 ? 1 : Math.sign(v.foot);
    const hangLantern: SolutionStep[] = [{ take: 'lantern' }, { put: 'lantern', at: [lanternSide * REACH, HOOK_Y, Z] }];
    const hangPot: SolutionStep[] = [{ take: 'copper pot' }, { put: 'copper pot', at: [-lanternSide * REACH, HOOK_Y, Z] }];
    return [
      { take: 'sandbag' },
      { put: 'sandbag', at: [0.09, FOOT_T, Z] },
      ...(v.foot === 0 ? [...hangPot, ...hangLantern] : [...hangLantern, ...hangPot]),
    ];
  },
  build(r, v) {
    // The stand: the foot plate, the post and the arms are its solid parts; the hooks, the finial and the caps
    // on the arms' ends are drawn only. The foot is thick and the post and arms slender, so its weight, with the
    // basket's, sits 0.35 m up and a stand leaning on a trestle with nothing hung comes back up, on either side of
    // an offset foot too. The basket is welded on as a body of its own, so the stand's outline is the iron alone.
    // The two hooks are alike, bright steel, and either takes either load. The foot plate stands where the variant
    // puts it, square under the post or reaching further one way.
    const hook = (s: number): PartDef[] => [
      part.box([0.016, ARM_Y - HOOK_Y + 0.01, 0.016], { at: [s * REACH, (ARM_Y + HOOK_Y) / 2 - 0.005, 0], color: STEEL, visualOnly: true }),
      part.box([0.05, 0.016, 0.016], { at: [s * (REACH - 0.017), HOOK_Y - 0.008, 0], color: STEEL, visualOnly: true }),
      part.box([0.016, 0.035, 0.016], { at: [s * (REACH - 0.042), HOOK_Y + 0.01, 0], color: STEEL, visualOnly: true }),
      part.cylinder(0.05, 0.022, { at: [s * REACH, ARM_Y + ARM / 2 + 0.011, 0], visualOnly: true }),
    ];
    const stand = r.body({
      name: 'hall stand', at: [0, 0, Z], mass: STAND_KG - BASKET_KG, color: IRON, friction: 1.0, restitution: 0, angularDamping: 0.3,
      parts: [
        part.box([FOOT, FOOT_T, FOOT], { at: [v.foot, FOOT_T / 2, 0] }),
        part.box([POST, TOP - FOOT_T, POST], { at: [0, (TOP + FOOT_T) / 2, 0] }),
        part.box([2 * REACH + ARM, ARM, ARM], { at: [0, ARM_Y, 0] }),
        part.ball(0.035, { at: [0, TOP + 0.02, 0], visualOnly: true }),
        part.cylinder(0.03, 0.04, { at: [0, ARM_Y, 0], visualOnly: true }),
        ...hook(-1), ...hook(1),
      ],
    });
    const basket = r.body({
      name: 'basket', at: [0, FOOT_T + BASKET_H / 2, Z], mass: BASKET_KG, color: WICKER, friction: 0.6,
      parts: Array.from({ length: 8 }, (_, k) => {
        const a = (k * Math.PI) / 4, rr = BASKET_IN + BASKET_T / 2;
        return part.box([BASKET_T, BASKET_H, 2 * (BASKET_IN + BASKET_T) * T8], { at: [rr * trig.cos(a), 0, rr * trig.sin(a)], rot: [0, (-k * 180) / 4, 0] });
      }),
    });
    r.weld(stand, basket);

    // The trestles: a padded bar on two legs each side of the stand, across the arms' plane.
    for (const s of [-1, 1]) {
      const x = s * (PAD_IN + PAD[0] / 2);
      const legH = PAD_TOP - PAD[1];
      r.body({
        name: s < 0 ? 'left trestle' : 'right trestle', at: [x, 0, Z], fixed: true, color: WALNUT, friction: 0.8, restitution: 0,
        parts: [
          part.box(PAD, { at: [0, PAD_TOP - PAD[1] / 2, 0], color: LEATHER }),
          ...[-1, 1].map((sz) => part.box([0.05, legH, 0.05], { at: [s * 0.03, legH / 2, sz * (PAD[2] / 2 - 0.04)], rot: [0, 0, s * 2.5] })),
          ...[-1, 1].map((sz) => part.box([0.2, 0.04, 0.07], { at: [s * 0.06, 0.02, sz * (PAD[2] / 2 - 0.04)] })),
          part.box([0.03, 0.04, PAD[2] - 0.1], { at: [s * 0.015, 0.45, 0], visualOnly: true }),
        ],
      });
    }

    // The bench to the left, and the three loads on it, the lantern biggest.
    r.body({
      at: [BENCH[0], 0, BENCH[2]], fixed: true, color: WOOD,
      parts: [
        part.box([0.5, 0.05, 1.1], { at: [0, BENCH[1] - 0.025, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.05, BENCH[1] - 0.05, 0.05], { at: [sx * 0.2, (BENCH[1] - 0.05) / 2, sz * 0.48] })),
      ],
    });
    const sandbag = r.body({
      name: 'sandbag', at: [BENCH[0], BENCH[1] + RING_H / 2 + 0.002, BENCH[2] - 0.32], mass: SANDBAG_KG, carry: true,
      color: CANVAS, friction: 0.8, linearDamping: 0.5, angularDamping: 2,
      parts: [
        ...ring(RING_IN, RING_OUT, RING_H),
        // Cord tied round the ring at four places.
        ...[0, 1, 2, 3].map((k) => part.box([RING_OUT - RING_IN + 0.008, RING_H + 0.008, 0.014], {
          at: [((RING_IN + RING_OUT) / 2) * trig.cos(((2 * k + 1) * Math.PI) / 4), 0, ((RING_IN + RING_OUT) / 2) * trig.sin(((2 * k + 1) * Math.PI) / 4)],
          rot: [0, -((2 * k + 1) * 45), 0], color: CORD, visualOnly: true,
        })),
      ],
    });
    // The pot and the lantern: each one's origin is the top of its bail, which goes on a hook.
    const pot = r.body({
      name: 'copper pot', at: [BENCH[0], BENCH[1] + POT_BAIL + POT_H + 0.002, BENCH[2] + 0.02], mass: POT_KG, carry: true,
      color: COPPER, friction: 0.6, linearDamping: 1.5, angularDamping: 4,
      parts: [
        part.cylinder(POT_R, POT_H, { at: [0, -POT_BAIL - POT_H / 2, 0] }),
        part.cylinder(POT_R + 0.008, 0.012, { at: [0, -POT_BAIL - 0.006, 0], visualOnly: true }),
        ...[-1, 1].map((sx) => part.box([0.008, trig.hypot(POT_BAIL, POT_R - 0.035), 0.008], { at: [sx * (POT_R + 0.035) / 2, -POT_BAIL / 2, 0], rot: [0, 0, (sx * trig.atan2(POT_R - 0.035, POT_BAIL) * 180) / Math.PI], color: IRON, visualOnly: true })),
        part.box([0.07, 0.008, 0.008], { at: [0, -0.004, 0], color: IRON, visualOnly: true }),
      ],
    });
    const lantern = r.body({
      name: 'lantern', at: [BENCH[0], BENCH[1] + LANTERN_BAIL + LANTERN_H + 0.002, BENCH[2] + 0.34], mass: LANTERN_KG, carry: true,
      color: BRASS, friction: 0.6, linearDamping: 1.5, angularDamping: 4,
      parts: [
        part.cylinder(LANTERN_R, LANTERN_H, { at: [0, -LANTERN_BAIL - LANTERN_H / 2, 0], color: '#f6d77a' }),
        part.cylinder(LANTERN_R + 0.012, 0.035, { at: [0, -LANTERN_BAIL - LANTERN_H + 0.0175, 0], visualOnly: true }),
        part.cylinder(LANTERN_R + 0.006, 0.04, { at: [0, -LANTERN_BAIL - 0.02, 0], visualOnly: true }),
        part.cylinder(0.035, 0.05, { at: [0, -LANTERN_BAIL + 0.005, 0], visualOnly: true }),
        ...[0, 90, 180, 270].map((a) => part.box([0.012, LANTERN_H - 0.05, 0.012], {
          at: [(LANTERN_R + 0.002) * trig.cos((a * Math.PI) / 180), -LANTERN_BAIL - LANTERN_H / 2, (LANTERN_R + 0.002) * trig.sin((a * Math.PI) / 180)], visualOnly: true,
        })),
        ...[-1, 1].map((sx) => part.box([0.01, LANTERN_BAIL - 0.02, 0.01], { at: [sx * 0.03, -LANTERN_BAIL / 2, 0], visualOnly: true })),
        part.box([0.07, 0.01, 0.01], { at: [0, -0.005, 0], visualOnly: true }),
      ],
    });

    const hookSeat = (s: number, name: string) =>
      r.seat({ name, body: stand, at: [s * REACH, HOOK_Y, Z], attach: 'hinge', axis: [0, 0, 1], accepts: [pot, lantern], radius: 0.2 });
    const hooks = [hookSeat(-1, 'left hook'), hookSeat(1, 'right hook')];
    const BAG_Y = FOOT_T + RING_H / 2 + 0.003;
    r.seat({ name: 'basket seat', body: stand, at: [0, BAG_Y, Z], accepts: [sandbag], radius: 0.16 });

    const standUpright = r.outline(stand, { at: [0, 0, Z], horizontal: 0.04, vertical: 0.03, angle: 3 });
    const sandbagIn = r.outline(sandbag, { at: [0, BAG_Y, Z] });
    // Ghosts of the pot and the lantern on both hooks, four overlapping in pairs, so they show that both hang, one
    // on each, but not which goes where. Loose enough that a load hung on a hook of a stand anywhere in the stand's
    // outline (4 cm off and 3 degrees over move a hook 11 cm sideways and 6 cm up or down) is in its ghost: the
    // hooks' checks decide.
    const hungAt = ({ load, side }: { load: typeof pot; side: number }) =>
      r.outline(load, { at: [side * REACH, HOOK_Y, Z], horizontal: 0.12, vertical: 0.07 });
    const potOn = [hungAt({ load: pot, side: -1 }), hungAt({ load: pot, side: 1 })];
    const lanternOn = [hungAt({ load: lantern, side: -1 }), hungAt({ load: lantern, side: 1 })];
    r.goal(
      standUpright,
      sandbagIn,
      // A hook holds one load, so with both full the pot and the lantern are hung, one on each.
      ...hooks.map((h) => h.holds()),
      any(all(potOn[0], lanternOn[1]), all(potOn[1], lanternOn[0])),
    );
  },
});
