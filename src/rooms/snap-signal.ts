//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Signal beams: three signals on a bench, each a beam that tips when its pan is heavy enough. One of them remembers.
//
// Each signal is a beam rocking on a post between two stops, a pan hanging free from its right end and a painted
// signal arm on its left, with a counterweight on the arm side. While the pan holds less than the arm side is worth,
// the beam rests arm down; when it holds more, the pan end tips down onto its stop and the arm rises into its outline.
// Two of the beams are just that. The third also has a coil spring, pressed between a lever under its pivot and a
// bracket on the post below. The spring is over centre: it pushes the beam on towards whichever stop it is nearer, so
// the beam rests hard against one stop or the other. Its arm side is worth 6.5 kg at the pan and the spring 4 kg, so
// it snaps down only when its pan holds 10.5 kg or more, and once down it stays down until the pan holds less than
// 2.5 kg.
//
// The stand holds a 3 kg, a 4 kg and a 5 kg weight, 12 kg in all; bigger is heavier. One plain beam's arm side is
// worth 4.5 kg, so it tips with the 5 kg and not the 4, and the other's 3.5, so it tips with the 4 kg and not the 3.
// The sprung beam snaps down only with all three weights in its pan, so the weights look far too few: shared out by
// what each signal seems to need, the 5 and the 4 in the plain pans and the 3 in the sprung one, the sprung arm stays
// down, and no weight moved from there brings it up. The sprung beam has to be loaded with every weight first, and then
// the 5 kg and the 4 kg moved across to the plain beams they tip: the 3 kg left behind holds the sprung beam down. Only
// one load ever latches it, all three weights at once, and only one load finishes.
//
// Variants: which beam is sprung. The three beams stand alike in a row, and the spring, with its lever and bracket, is
// on the left one in v0, the middle one in v1 and the right one in v2. Each beam's counterweight is as big as its arm
// side is worth (they are all of one density): the sprung beam's 22.5 cm across, the 4.5 kg beam's 19 and the 3.5 kg
// beam's 17.
//   v0  left sprung, middle 4.5, right 3.5: every weight into the left pan, the 5 to the middle and the 4 to the right.
//   v1  middle sprung, right 4.5, left 3.5: every weight into the middle pan, the 5 to the right and the 4 to the left.
//   v2  right sprung, left 4.5, middle 3.5: every weight into the right pan, the 5 to the left and the 4 to the middle.
// The weights, the thresholds and the three counterweights are the same in every variant; only which beam has which
// changes. A player tells the variants apart by looking (the spring shows, and so do the counterweights), or by trying,
// cheaply: a pan loaded with all three and then lightened holds its beam down only if it is the sprung one, and one
// weight in a plain pan shows whether it tips that beam. The variants change which beam is sprung, not which weight
// stays behind on one sprung beam: a latch that holds while its pan holds enough holds through every sharing that
// leaves at least as much behind, so latched once, such answers could be tried from the one that leaves the most in the
// sprung pan to the one that leaves the least, opening every variant without loading it again. Any answers that differ
// only in how the weights are shared out fall to that. Here each variant's latch is a different beam's, made only by
// every weight in that one pan, which empties the other two, so nothing done towards one variant's answer carries over
// to another's. Played on another variant, a solution leaves that one's sprung beam up, never having held more than one
// weight.
//
// Every load the weights can make is at least 0.5 kg from a threshold, and a pan hangs free, so where a weight sits in
// it does not matter. The sprung beam lets go only when its pan is emptied, 2.5 kg short, and then leaves its outline
// within a quarter of a second, long before a plain beam that the same weight tips comes into its own. The spring's
// lever is long for its distance from the bracket, so its push stays near full strength until the beam is well on its
// way over, and the sprung beam is heavily damped: with 9 kg in its pan, 1.5 kg short, it cannot be knocked over
// centre, not by a weight toppling off another into the pan, nor by one falling from the bar above it (none takes it a
// third of the way). A pan's rims are too tall and too sharp to set a weight on, and the next beam's arm swings at
// least 17 cm clear of a pan.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const G = 9.81;
const BZ = -1.7; // the plane the beams swing in
const BENCH = 0.45; // bench top
const PY = 1.55; // pivot height
// The three pivots along the bench, left to right. Each beam has its arm to the left and its pan to the right, and
// reaches 1.11 m left of its pivot and 0.82 m right on a stop (1.17 and 0.86 level), so the next beam's arm swings at
// least 17 cm clear of this one's pan.
const XS = [-2.05, 0.15, 2.35];
const BEAMS = ['left', 'middle', 'right'] as const;
const A = 0.6; // pivot to pan hanger
const B = 0.75; // pivot to the arm end of the bar
const BLADE = 0.45; // the signal arm's length beyond the bar
const TIP = (22 * Math.PI) / 180; // each stop's tilt from level
const HANG = 0.55; // hanger to pan floor
// A pan is heavy for its size, so a load off to one side tips it little, and damped, so it soon stops swinging.
const M_PAN = 1.5, PAN_W = 0.52, PAN_D = 0.42, LIP = 0.075, PAN_DAMP = 3;
const CW_AT = 0.45; // counterweight's distance from the pivot, arm side
// The weights on the stand: name, mass (kg) and place along it. 12 kg in all.
const WEIGHTS = [['small weight', 3, -0.26], ['middle weight', 4, 0], ['big weight', 5, 0.26]] as const;
type WeightName = (typeof WEIGHTS)[number][0];
const massOf = ({ weight }: { weight: WeightName }) => WEIGHTS.find(([name]) => name === weight)![1];
// The sprung beam snaps down when its pan holds 10.5 kg: with all three weights (12 kg) and never with two (9 kg at
// most), 1.5 kg from either. It lets go below 2.5 kg, so any one weight holds it, the smallest by half a kilogram.
const SNAP_KG = 10.5, LETS_GO_KG = massOf({ weight: 'small weight' }) - 0.5;
// So its arm side is worth the mean of the two at the pan, and the spring half the gap: 6.5 kg and 4 kg.
const SPRUNG_KG = (SNAP_KG + LETS_GO_KG) / 2, SPRING_KG = (SNAP_KG - LETS_GO_KG) / 2;
/**
 * What a beam is in a variant: the sprung one, or a plain one named for the lightest weight that tips it alone. A plain
 * beam's arm side is worth half a kilogram less than that weight: the big weight's beam tips with the 5 kg and not the
 * 4, the middle weight's with the 4 and not the 3.
 */
type Role = 'sprung' | 'big weight' | 'middle weight';
const plainKg = ({ role }: { role: Exclude<Role, 'sprung'> }) => massOf({ weight: role }) - 0.5;
interface Variant {
  /** The left, middle and right beams. */
  roles: [Role, Role, Role];
}
const VARIANTS: Variant[] = [
  { roles: ['sprung', 'big weight', 'middle weight'] },
  { roles: ['middle weight', 'sprung', 'big weight'] },
  { roles: ['big weight', 'middle weight', 'sprung'] },
];
const panOf = ({ variant, role }: { variant: Variant; role: Role }) => `${BEAMS[variant.roles.indexOf(role)]} pan`;
// The spring: the lever under the pivot, the bracket below it and the spring's squeeze at a stop. The lever is long
// for its distance from the bracket and the spring soft for its squeeze, so its push on the beam stays near its full
// worth from either stop to about half way over (any further would leave the beam stalling between the stops): a
// load short of a threshold must be shoved that far before it can carry the beam on.
const LEVER = 0.25, ANCHOR = 0.3, PRESS = 0.5;
// The bar from the arm end to just short of the pan hanger, and the signal arm's centre: both measured along the
// beam from the pivot towards the pan.
const BAR0 = -B - 0.02, BAR1 = A - 0.05, BAR_C = (BAR0 + BAR1) / 2;
const ARM_C = -(B + BLADE / 2 - 0.03);
const BAR_V = (BAR1 - BAR0) * 0.06 * 0.05, ARM_V = BLADE * 0.14 * 0.026; // the bar's and the signal arm's volumes
/**
 * Each beam is one rigid body, bar, counterweight and signal arm of one density, so no welded part can rattle when the
 * beam is pressed hard against a stop, and every beam is of the same density, so a counterweight's size shows what its
 * arm side is worth. The counterweight (as long as it is wide) that leaves a beam `kg` heavier on the arm side, as felt
 * at the pan (pan included): its radius, and the beam's mass.
 */
const BEAM_DENSITY = 800;
const counterweight = ({ kg }: { kg: number }) => {
  const volume = (((kg + M_PAN) * A) / BEAM_DENSITY + BAR_V * BAR_C + ARM_V * ARM_C) / CW_AT;
  return { radius: trig.cbrt(volume / (2 * Math.PI)), mass: BEAM_DENSITY * (BAR_V + volume + ARM_V) };
};
const WEIGHT_DENSITY = 1500;
// The sprung beam is damped hard, so a weight dropped into its pan cannot knock it over centre; the plain beams
// remember nothing and may swing more freely.
const DAMP_SPRUNG = 40, DAMP_PLAIN = 5;
// How near its stop a beam must stand to count as in its outline, in degrees. Tight, since the sprung beam lets go
// slowly: a weight that both lets it go and tips a plain beam must not leave every arm up for the goal's second.
const OUTLINE_ANGLE = 2.5;

/**
 * A pan's rim, `along` long: a wall rising LIP above the floor, taller than the most a piece set down is lifted to
 * clear what it overlaps, and a peaked cap drawn along its top so steep that nothing can be set on it.
 */
function lip(along: number, at: [number, number], acrossX: boolean): PartDef[] {
  const t = 0.02, y0 = 0.015 + LIP;
  const size: Vec3 = acrossX ? [t, LIP, along] : [along, LIP, t];
  const pts: Vec3[] = [];
  for (const a of [-along / 2, along / 2]) for (const [c, y] of [[-t / 2, y0], [t / 2, y0], [0, y0 + 0.016]] as const) pts.push(acrossX ? [at[0] + c, y, at[1] + a] : [at[0] + a, y, at[1] + c]);
  return [part.box(size, { at: [at[0], 0.015 + LIP / 2, at[1]] }), part.hull(pts, { visualOnly: true })];
}

/** Rotate (x, y) about the origin by `a` radians, counter-clockwise seen from the front. */
const turn = (x: number, y: number, a: number): [number, number] => [x * trig.cos(a) - y * trig.sin(a), x * trig.sin(a) + y * trig.cos(a)];
const degOf = (r: number) => (r * 180) / Math.PI;

export default defineRoom<Variant>({
  id: 'snap-signal',
  number: 41,
  title: 'Signal beams',
  group: 'Springs',
  abilities: ['combined-mechanisms', 'planning', 'experimentation', 'quantitative-reasoning'],
  goal: 'Raise all three signal arms into their outlines at the same time.',
  notes: 'Each beam rocks on its post between two stops, a pan hanging from one end and a signal arm on the other. One of the beams also has a coil spring under its pivot. The three weights are carried and set down in a pan; bigger is heavier.',
  palette: 'orchard',
  size: [9, 3, 5.6],
  spawn: { at: [0.15, 2], look: [0.15, 1.1, BZ] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    // Every weight into the sprung pan, the biggest first; then the big weight and the middle one each across to the
    // plain pan it tips, leaving the small one to hold the sprung beam down.
    const sprungPan = panOf({ variant, role: 'sprung' });
    const biggestFirst = WEIGHTS.map(([name]) => name).reverse();
    const sprungSpots: [number, number][] = [[-0.12, 0.07], [0.12, 0.07], [0, -0.1]];
    return [
      ...biggestFirst.flatMap((name, index): SolutionStep[] => [{ take: name }, { put: name, on: sprungPan, offset: sprungSpots[index] }]),
      ...(['big weight', 'middle weight'] as const).flatMap((name): SolutionStep[] => [{ take: name }, { put: name, on: panOf({ variant, role: name }), offset: [0, 0] }]),
    ];
  },
  build(r, variant) {
    // The bench, a long low table along the back.
    const BENCH_X = XS[1], BENCH_L = XS[2] - XS[0] + 1;
    const legs = [-1, 0, 1].flatMap((e) => [-0.22, 0.22].map((dz) => part.box([0.08, BENCH - 0.05, 0.08], { at: [BENCH_X + e * (BENCH_L / 2 - 0.15), (BENCH - 0.05) / 2, dz] })));
    r.body({ at: [0, 0, BZ], fixed: true, parts: [part.box([BENCH_L, 0.05, 0.62], { at: [BENCH_X, BENCH - 0.025, 0] }), ...legs] });

    const signal = ({ index, role }: { index: number; role: Role }) => {
      const name = BEAMS[index];
      const sprung = role === 'sprung';
      const px = XS[index];
      const rest = TIP; // world turn of the beam at rest, pan end up
      const up = -TIP; // and tipped, pan end down
      const at = (u: number, v: number, a: number, z = BZ): Vec3 => {
        const [x, y] = turn(u, v, a);
        return [px + x, PY + y, z];
      };

      // The post: a foot on the bench, an axle through the beam, and a bracket under the pivot whose ends are the stops.
      const postZ = BZ - 0.09, postH = PY + 0.03 - BENCH;
      const stopW = 0.12, stopTop = -0.031 - stopW * trig.tan(TIP);
      const post = r.body({
        at: [px, BENCH, postZ], fixed: true,
        parts: [
          part.box([0.08, postH, 0.08], { at: [0, postH / 2, 0] }),
          part.box([0.26, 0.03, 0.22], { at: [0, 0.015, 0.05] }),
          part.cylinder(0.022, 0.15, { at: [0, PY - BENCH, 0.075], rot: [90, 0, 0] }),
          part.box([2 * stopW, 0.03, 0.12], { at: [0, PY - BENCH + stopTop - 0.015, 0.05] }),
          ...(sprung ? [part.box([0.07, 0.04, 0.16], { at: [0, PY - BENCH - ANCHOR - 0.02, 0.1] })] : []),
        ],
      });

      // The beam: a bar, the counterweight on the arm side (as big as the arm side is worth), the signal arm on the
      // end, a hub and (on the sprung one) the lever under the pivot.
      const { radius: cr, mass } = counterweight({ kg: role === 'sprung' ? SPRUNG_KG : plainKg({ role }) });
      const beam = r.body({
        name: `${name} beam`, at: [px, PY, BZ], rot: [0, 0, degOf(rest)], mass, role: 'cargo',
        parts: [
          part.box([BAR1 - BAR0, 0.06, 0.05], { at: [BAR_C, 0, 0] }),
          part.cylinder(cr, 2 * cr, { at: [-CW_AT, 0, 0], rot: [0, 0, 90], color: '#5d5f66' }),
          part.box([BLADE, 0.14, 0.026], { at: [ARM_C, 0, 0], color: 0 }),
          part.box([0.07, 0.142, 0.03], { at: [ARM_C - 0.15, 0, 0], color: '#fbf6ec', visualOnly: true }),
          part.cylinder(0.04, 2 * cr + 0.02, { at: [-CW_AT, 0, 0], rot: [0, 0, 90], color: '#5d5f66', visualOnly: true }),
          part.cylinder(0.045, 0.07, { rot: [90, 0, 0], visualOnly: true }),
          part.box([0.07, 0.03, 0.03], { at: [A - 0.035, 0, 0], visualOnly: true }),
          part.cylinder(0.025, 0.04, { at: [A, 0, 0], rot: [90, 0, 0], visualOnly: true }),
          ...(sprung ? [part.box([0.03, LEVER + 0.02, 0.025], { at: [0, -LEVER / 2, 0.04], visualOnly: true })] : []),
        ],
      });
      r.hinge(post, beam, { at: [px, PY, BZ], axis: [0, 0, -1], limits: [0, 2 * TIP], friction: sprung ? DAMP_SPRUNG : DAMP_PLAIN });

      // The pan, hanging from the right end.
      const hook = at(A, 0, rest);
      const panAt: Vec3 = [hook[0], hook[1] - HANG, BZ];
      const pan = r.body({
        name: `${name} pan`, at: panAt, mass: M_PAN, role: 'fixed', friction: 0.9,
        parts: [
          part.box([PAN_W, 0.03, PAN_D]),
          ...[-1, 1].flatMap((e) => [...lip(PAN_W, [0, e * (PAN_D / 2 - 0.01)], false), ...lip(PAN_D, [e * (PAN_W / 2 - 0.01), 0], true)]),
          // The bail: two rods from the pan's ends up to the hook.
          ...[-1, 1].map((e) => part.cylinder(0.009, trig.hypot(PAN_W / 2 - 0.02, HANG - 0.05), {
            at: [e * (PAN_W / 4 - 0.01), (HANG + 0.05) / 2, 0], rot: [0, 0, degOf(e * trig.atan2(PAN_W / 2 - 0.02, HANG - 0.05))], visualOnly: true,
          })),
          part.cylinder(0.022, 0.05, { at: [0, HANG, 0], rot: [90, 0, 0], visualOnly: true }),
        ],
      });
      r.hinge(beam, pan, { at: hook, axis: [0, 0, 1], friction: PAN_DAMP });

      if (sprung) {
        // Pressed between the lever's tip and the bracket: the force that makes the stop torque what the spring is
        // worth at the pan.
        const z = BZ + 0.04;
        const s = Math.sqrt(LEVER ** 2 + ANCHOR ** 2 - 2 * LEVER * ANCHOR * trig.cos(TIP));
        const force = (SPRING_KG * G * A * trig.cos(TIP) * s) / (LEVER * ANCHOR * trig.sin(TIP));
        r.spring(post, beam, {
          anchorA: [px, PY - ANCHOR, z], anchorB: at(0, -LEVER, rest, z),
          rest: s + PRESS, stiffness: force / PRESS, damping: 20,
        });
      }

      return r.outline(beam, { at: [px, PY, BZ], rot: [0, 0, degOf(up)], angle: OUTLINE_ANGLE });
    };
    const outlines = variant.roles.map((role, index) => signal({ index, role }));

    // The stand in front, with the weights: one density, so size shows mass.
    const SZ = BZ + 0.85, TOP = 0.72;
    r.body({
      at: [0, 0, SZ], fixed: true,
      parts: [part.box([0.8, 0.05, 0.36], { at: [0, TOP - 0.025, 0] }), part.box([0.1, TOP - 0.05, 0.1], { at: [0, (TOP - 0.05) / 2, 0] }), part.box([0.5, 0.04, 0.36], { at: [0, 0.02, 0] })],
    });
    const weight = (name: string, kg: number, x: number): BodyRef => {
      const k = trig.cbrt(kg / (WEIGHT_DENSITY * Math.PI * 1.3));
      return r.body({
        name, at: [x, TOP + (1.3 * k) / 2 + 0.002, SZ], mass: kg, carry: true, color: 2, friction: 0.9,
        parts: [part.cylinder(k, 1.3 * k)],
      });
    };
    for (const [name, kg, x] of WEIGHTS) weight(name, kg, x);

    r.goal(...outlines);
  },
});
