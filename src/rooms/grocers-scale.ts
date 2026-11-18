//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Grocer's scale: a shop's balance with a sack strapped in one of its pans and a brass rider hanging from a notched bar
// on its beam, and a basket of brass weights on the counter; about the shop, a brass scoop lying in a bin of peas, a
// tin under a barrel's tap and a stoneware crock holding the grocer's spoons. Bring the beam level, with the sack alone
// in its pan.
//
// The scene. A grocer's shop. The balance stands on the floor in front of the counter: a column on a base, a brass beam
// on a pin 1.65 m up, its arms 0.6 m to the hooks, and a needle hanging from the pin with a 2.2 kg iron bob near its
// tip, pointing at an index on an arm behind it. Each pan, 0.44 m across with a low rim roofed to a ridge, hangs 0.5 m
// under its hook on three cords and a free hinge at the pin's height, so what is in a pan counts, not where, and how
// much the pans carry does not change how far the beam leans. It leans about 10 degrees for each quarter kilogram one
// pan outweighs the other (10.07 to 10.10), up to its stops at 15. A sack of flour, 2.75 kg in the left pan in
// v0 (the variants, below, change its mass and its pan), is strapped down toward its pan's outer side, so the beam
// starts on its stop; the other pan is the weights' pan. Below the pin a steel bar stands out from the beam's face,
// thirteen notches cut in its top 2 cm apart, and from the middle one the rider hangs by its hook: a 0.75 kg brass
// weight, a cylinder under a steep cone. Any notch takes it, welded there to the beam, so it is moved along the bar by
// lifting it out and hanging it in another; at the end of the bar, 12 cm out either way, it does what 0.15 kg in a pan
// does, about a degree a notch. On the counter, in a low wicker basket (1 kg), stand four brass weights, 2, 1, 1 and
// half a kilogram. The rider and the weights are one metal, each drawn at the size its mass gives it, so size shows
// mass. Elsewhere, each at work: a brass scoop (1 kg) lying in the bin of dried peas against the left wall, a tin
// (1 kg) on the floor under the tap of the vinegar barrel on the right, and a stoneware crock (2 kg) of wooden spoons
// at the far end of the counter. The rider, the weights, the basket and the three vessels are all carried; the notches
// are the only seats, and take only the rider.
//
// The crux: the rider is the missing weight. Every weight and every vessel is a whole number of half kilograms and the
// sack is a quarter off one, so nothing but those, in the weights' pan, comes nearer than a quarter kilogram. The rider
// is a quarter off too, 0.75 kg: on its bar it is worth at most a fifth of that, but lifted off and set in the weights'
// pan it is worth all of it, and with the 2 kg it makes 2.75 against the sack's 2.75. Four actions.
//
// The trap is the scale's own way: weights in the weights' pan, then the rider walked out along its bar to finish. The
// 2 and the half kilogram leave the beam 10 degrees short and the 2 and a 1 10 degrees over; the rider hung a notch
// further out each time brings either a degree nearer, to 4.1 short or over, and then the bar ends. The decoys:
//   - The rider on its bar is the near-miss machine: thirteen notches, each a degree nearer, the last 0.1 kg (four
//     degrees) short. It is the answer, in use as something else.
//   - The weights are the near-miss pieces: whatever is swapped, the beam lands a quarter kilogram short or over.
//   - The vessels are the false insight, Beam scale's answer (the container counts as mass). Each is a whole number of
//     kilograms, the basket the weights stand in among them, so in a pan with any weights a vessel brings the beam to
//     the same near misses, and with the rider on its bar to the same four degrees: a player who knows Beam scale tries
//     them and sees them fail. With the rider in the pan a vessel does what a weight of its mass does, and no more.
//   - A piece beside the sack only moves the beam the wrong way, and the goal wants the sack alone in its pan.
// Nothing about the rider is hidden: it hangs in plain view, lifts like any piece, and its size and metal show its mass
// beside the weights'.
//
// Variants: what the sack weighs and which pan it is strapped in, and so which weight goes in with the rider, and in
// which pan. The rider, the weights, the vessels, the scale, the goal and the notes are the same in all three; the sack
// is drawn at the size its mass gives it.
//   v0  sack 2.75 in the left pan: the rider and the 2 kg in the right
//   v1  sack 1.75 in the right pan: the rider and a 1 kg in the left
//   v2  sack 1.25 in the left pan: the rider and the half kilogram in the right
// v0 also levels with the rider and the crock, or with any two of the five kilogram pieces (the two 1 kg weights, the
// basket, the scoop and the tin); v1 with the rider and any one of the five; v2 only with the rider and the half
// kilogram. The trap and the decoys are the same in all three, at each version's near misses: 2.5 and 3 kg in v0, 1.5
// and 2 in v1, 1 and 1.5 in v2. No answer lies on the way to another's: pieces added, in either pan, to anything that
// opens one version never open another, so a plan that only adds pieces passes through one version's answer at most. v1
// is kept from v0 and v2 by its pan: what opens it has every piece in the left pan, what opens them has every piece in
// the right, and a piece in a version's sack pan keeps that version shut. v0 and v2 are kept apart by the half
// kilogram, the one piece an odd number of half kilograms, every other a kilogram or more: v2 opens only with it and
// the rider, and v0, a whole number of kilograms with the rider, never with it. A player tells the versions apart by
// the sack's size and pan, and by trying the weights.
//
// Why it is built so. Masses that step: the sack's odd quarter is the puzzle, so the weights and the vessels step in
// half kilograms and the rider is the one piece a quarter off. The rider's bar ends where it is worth 0.15 kg, near
// enough to tempt and plainly short, and the rider is 0.75 kg, not a quarter, so that what it does in a pan is five
// times the most the bar makes of it, and its travel is short (a quarter-kilogram rider would need 36 cm of bar either
// way). The variants change the sack, not the rider, so the trap is the same in each. The sack alone: with pieces let
// in beside the sack, no masses keep three versions apart: a placement that opens a heavier version and pieces beside
// the sack worth the difference open a lighter one (searched: four weights and four vessels of half a kilogram to
// three, sacks to 6.25 kg in either pan, every placement in both pans; it holds only with every vessel 2.5 kg and a
// sack of 6.25). With the sack alone and every sack in the same pan, no vessels from half a kilogram to three keep
// three versions apart with these weights, and with any four weights the vessels had to weigh 6 kg together (searched
// likewise); with v1's sack in the other pan, only v0 and v2 need keeping apart, which kilogram vessels and the lone
// half kilogram do. A clicked joint on a piece the player carries breaks in this core, so the rider is carried and the
// notches are seats, each catching it within 6 cm. Nothing can share a load with the beam or a pan: the beam's top
// rises in a gable roofed to a slick ridge, its faces too steep for a piece to be set on them; the rider's cone rises
// at 60 degrees, for the same reason; the column ends in a point; the bar is only drawn; and the pans' rims are roofed,
// so a piece aimed at a rim goes into the pan rather than balancing on the rim and falling out, jolting the beam. The
// pans hang 1.15 m up (0.99 on the stops), higher than all the pieces stacked one on another, with nothing fixed within
// 0.3 m. (The crock stands upright: an upturned glass jar would sit on the beam like a hat.)
// The swing. A near miss and a piece that comes and goes (set on a pan and snatched back, taken out and put back, or
// pushed off a stack) can carry the beam to a turning point at level, where it lingers; how long depends on how far the
// near miss is from level in kilograms against everything the beam swings, and on how near level the goal wants it, not
// on how stiff the beam is. So the near miss is 0.1 kg, the pans weigh 0.5 kg and the sacks are light; the sack alone
// keeps what the weights' pan holds near level to a quarter kilogram over the sack, 3 kg at most (with both pans
// carrying everything, a timed take-and-put-back would hold the beam at level 61 frames of the 62 the goal wants, and a
// push after it would open the door); the goal wants the beam within 0.3 degrees, where the level placements settle
// within 0.06 (with the goal at half a degree timed play holds it up to 48 frames, and at 0.4 up to 44, or 52 with a
// stacked piece pushed off after); and the beam is damped only so much (angular damping 4): damped heavily (20, with
// 1.2 kg pans and the goal at a degree), a beam carried to level leaves it slowly, and can be held there over a second;
// damped less (2), it swings on past. The pans' hinges have friction 0.1: at 1, a load set off a pan's middle holds the
// beam up to half a degree from where the sums put it. The goal is the beam within 0.3 degrees, held a second, with the
// hand empty and no piece in the sack's pan (none within 0.34 m of the pan's axis, from 0.2 m under its floor to 0.7 m
// over it).
//
// So that it can be played with its goal hidden, the sack stands in the middle of its pan under a glass bell, a cone
// fast on the pan from the rim's ridge to a point 0.34 m over its floor, 54 degrees steep, so a piece set on it slides
// off over the rim and falls to the floor. Without the bell the sack alone in its pan would be the one part of the goal
// the room does not show: a load that levels the beam with a piece beside the sack would stay shut with no sign why.
// Nothing can go in beside it, so the alone check never bites. The pan hangs from the bell's point, by brass ribs up
// the glass where the other pan has cords, and the hanger is solid from the point to 5 cm under the beam, so nothing
// balances on the point. The bell is part of the pan, so the pans weigh 0.5 kg each, and it is over the sack's pan in
// every version, as the sack is.

import { defineRoom, level, part, type BodyRef } from '../core/builder.ts';
import type { Check, PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D = Math.PI / 180;

// The scale.
const SX = 0.6, Z0 = -0.9; // the column's x, and the plane the beam swings in
const PIVOT_Y = 1.65;
const ARM = 0.6; // pin to each pan's hook
const HANG = 0.5; // a pan's floor lies this far under its hook
const PAN_R = 0.22, PAN_RIM = 0.05, PAN_FLOOR = 0.02, PAN_KG = 0.5;
// The glass bell over the sack's pan: a cone from the rim's ridge to a point 0.34 m over the pan's floor, its sides 54
// degrees steep; its hanger is solid from the point up to this, 5 cm under the beam.
const BELL_R = PAN_R - 0.006, BELL_H = 0.34, HANGER_TOP = 0.42;
const LIMIT = 15 * D;
const BEAM_KG = 1.2, BEAM_L = 0.63, BEAM_T = 0.024, BEAM_BOTTOM = -0.03, GABLE = 0.32, ROOF = 0.02;
const NEEDLE = 0.42, BOB_DROP = 0.40;
const BOB_KG = 2.2;
const BOB_R = trig.cbrt((BOB_KG / 7800) * (3 / (4 * Math.PI)));
// The bar on the beam's face and its notches, either side of the middle one, each NOTCH further out.
const NOTCHES = 6, NOTCH = 0.02, BAR_Y = -0.005, BAR_Z = 0.062, BAR_END = NOTCHES * NOTCH + 0.045;

// The shop.
const COUNTER = { x0: -3.3, x1: 1.2, z0: -2.95, z1: -2.35, top: 0.9 };
const BIN = { x: -3.12, z: -0.45, w: 0.56, d: 0.5, h: 0.5, peas: 0.4 };
const BARREL = { x: 2.98, y: 0.45, z: -1.45, r: 0.27, len: 0.6 };
const BASKET_AT: Vec3 = [-0.85, COUNTER.top, -2.6];
const CHEESE_AT: Vec3 = [-1.95, COUNTER.top, -2.62];
const CROCK_AT: Vec3 = [-2.45, COUNTER.top, -2.62];

const BRASS = '#d4a83c', IRON = '#4b4a5c', STEEL = '#aab5ba', SACKING = '#c8b58a', STRAP = '#6b4a2e', WICKER = '#b98a4e';
const SHADOW = '#5a4a3a', TIN = '#c4ccd2', WOOD = '#9a6b3f', DARK_WOOD = '#6e4a2c', PEA = '#8fa64a', CHEESE = '#e8c25a', CARD = '#efe6cf', STONEWARE = '#bdb5a2', GLAZE = '#4a6a8a';

// The weights: one brass, so size shows mass; each a squat cylinder 1.5 times as tall as its radius, a knob drawn on top.
const METAL = 4000;
const wr = (kg: number) => trig.cbrt(kg / (METAL * Math.PI * 1.5));
const WEIGHTS = [
  { name: '2 kg weight', kg: 2 },
  { name: '1 kg weight', kg: 1 },
  { name: 'second 1 kg weight', kg: 1 },
  { name: 'half kg weight', kg: 0.5 },
];

// The rider: the same brass, a cylinder 0.9 times as tall as its radius under a cone whose sides rise at 60 degrees (so
// nothing can be set on it), and a hook drawn rising from its point, by which it hangs from a notch on the bar.
const RIDER_KG = 0.75;
const RISE = trig.tan(60 * D);
const RR = trig.cbrt(RIDER_KG / (METAL * Math.PI * (0.9 + RISE / 3))), RH = 0.9 * RR, RC = RISE * RR;
const HOOK = 0.024; // the hook's rise over the rider's point
const RIDER_Z = BAR_Z + 0.008; // the rider's axis stands just in front of the bar, its hook reaching back over it
const RIDER_BASE = BAR_Y + 0.008 - HOOK - RH - RC; // its foot, below the pin, hanging in a notch

/** A ring of `n` staves round the local Y axis through `c`, from radius r0 to r1 and height y0 to y1. */
const ring = (r0: number, r1: number, y0: number, y1: number, n: number, o: { color?: string | number; visualOnly?: boolean; c?: Vec3 } = {}): PartDef[] => {
  const out: PartDef[] = [];
  const c = o.c ?? [0, 0, 0];
  for (let k = 0; k < n; k++) {
    const pts: Vec3[] = [];
    for (const t of [k, k + 1]) {
      const a = (2 * Math.PI * t) / n;
      for (const rr of [r0, r1]) for (const y of [y0, y1]) pts.push([c[0] + rr * trig.cos(a), c[1] + y, c[2] + rr * trig.sin(a)]);
    }
    out.push(part.hull(pts, { color: o.color, visualOnly: o.visualOnly }));
  }
  return out;
};

/** A ring of `n` staves round the local Y axis, from radius r0 to r1, rising from y0 to a ridge at y1 between them. */
const roofedRing = (r0: number, r1: number, y0: number, y1: number, n: number): PartDef[] => Array.from({ length: n }, (_, k) => {
  const pts: Vec3[] = [];
  for (const t of [k, k + 1]) {
    const a = (2 * Math.PI * t) / n, c = trig.cos(a), sn = trig.sin(a), rm = (r0 + r1) / 2;
    pts.push([r0 * c, y0, r0 * sn], [r1 * c, y0, r1 * sn], [rm * c, y1, rm * sn]);
  }
  return part.hull(pts);
});

/** A thin rod from a to b (body coordinates), drawn only. */
const rod = (a: Vec3, b: Vec3, r: number, color?: string): PartDef => {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = trig.hypot(...d);
  const az = -trig.asin(d[0] / L) / D, ax = trig.atan2(d[2], d[1]) / D;
  return part.cylinder(r, L, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [ax, 0, az], color, visualOnly: true });
};

// The vessels, each drawn at the size its mass gives it (brass, tinplate, stoneware), scaled from a reference mass.
/** A brass scoop: a flared trough open at its mouth (−x), a back plate, and a handle out behind (+x). Origin under the bowl. */
const scoopParts = (kg: number): PartDef[] => {
  const k = trig.cbrt(kg / 1.0);
  const L = 0.17 * k, W = 0.11 * k, H = 0.065 * k, T = 0.008;
  return [
    part.box([L, T, W - 0.01], { at: [0, T / 2, 0] }),
    ...[-1, 1].map((s) => part.box([L, H, T], { at: [0, H / 2, s * (W / 2 - T / 2)], rot: [s * -12, 0, 0] })),
    part.box([T, H, W], { at: [L / 2 - T / 2, H / 2, 0] }),
    part.cylinder(0.011 * k, 0.12 * k, { at: [L / 2 + 0.058 * k, 0.045 * k, 0], rot: [0, 0, 80] }),
    part.ball(0.016 * k, { at: [L / 2 + 0.118 * k, 0.056 * k, 0], visualOnly: true }),
  ];
};
/** An open tin: a base, sixteen staves and a rolled rim drawn round the top. Origin under its base. */
const tinParts = (kg: number): PartDef[] => {
  const k = trig.cbrt(kg / 0.5);
  const R = 0.075 * k, H = 0.17 * k;
  return [
    part.cylinder(R, 0.006, { at: [0, 0.003, 0] }),
    ...ring(R - 0.004, R, 0.006, H, 16),
    ...ring(R - 0.002, R + 0.003, H - 0.006, H, 16, { visualOnly: true }),
  ];
};
/** A stoneware crock: a thick base, sixteen staves, a blue band, and three wooden spoons standing in it, drawn only. */
const crockParts = (kg: number): PartDef[] => {
  const k = trig.cbrt(kg / 1.5);
  const R = 0.075 * k, H = 0.18 * k, T = 0.01;
  return [
    part.cylinder(R, 0.012, { at: [0, 0.006, 0] }),
    ...ring(R - T, R, 0.012, H, 16),
    ...ring(R - 0.001, R + 0.002, H - 0.035 * k, H - 0.02 * k, 16, { visualOnly: true, color: GLAZE }),
    ...[0, 120, 240].flatMap((a) => {
      const c = trig.cos(a * D), sn = trig.sin(a * D), lean = 9;
      const foot: Vec3 = [0.025 * c, 0.02, 0.025 * sn];
      const top: Vec3 = [foot[0] + 0.27 * trig.sin(lean * D) * c, foot[1] + 0.27 * trig.cos(lean * D), foot[2] + 0.27 * trig.sin(lean * D) * sn];
      return [rod(foot, top, 0.005, WOOD), part.ball(0.022, { at: top, visualOnly: true, color: WOOD })];
    }),
  ];
};

/** The rider: a brass cylinder under a cone, and its hook drawn rising from the point, crooked back over the bar. Origin under its foot. */
const riderParts = (): PartDef[] => {
  const top = RH + RC, crook = top + HOOK, back = -0.016;
  return [
    part.cylinder(RR, RH, { at: [0, RH / 2, 0] }),
    part.hull([...Array.from({ length: 24 }, (_, k): Vec3 => [RR * trig.cos((k * 15) * D), RH, RR * trig.sin((k * 15) * D)]), [0, top, 0]]),
    part.ball(0.006, { at: [0, top - 0.002, 0], visualOnly: true }),
    rod([0, top - 0.004, 0], [0, crook, 0], 0.0025, IRON),
    rod([0, crook, 0], [0, crook, back], 0.0025, IRON),
    rod([0, crook, back], [0, crook - 0.012, back], 0.0025, IRON),
  ];
};

// The things that hold things: what each weighs, all of them whole kilograms.
const SCOOP_KG = 1.0, TIN_KG = 1.0, CROCK_KG = 2.0, BASKET_KG = 1.0;

// Each version: what the sack weighs, the pan it is strapped in (-1 left, 1 right), and the weight that makes it up
// with the rider in the other pan.
const VARIANTS = [
  { sack: 2.75, side: -1, weight: '2 kg weight' },
  { sack: 1.75, side: 1, weight: '1 kg weight' },
  { sack: 1.25, side: -1, weight: 'half kg weight' },
] as const;
const otherPan = (side: -1 | 1) => (side < 0 ? 'right pan' : 'left pan');

export default defineRoom({
  id: 'grocers-scale',
  number: 186,
  title: "Grocer's scale",
  group: 'Levers and weights',
  abilities: ['out-of-the-box', 'experimentation', 'quantitative-reasoning'],
  goal: 'Bring the beam level, with the sack alone in its pan.',
  notes: 'The beam swings on its pin, and the iron bob under it pulls it back toward level: it leans further the more one pan outweighs the other, up to its stops. Each pan hangs free from its end of the beam, so what is in it counts, not where. The rider hangs in a notch of the bar on the beam\'s face: the further out, the more it leans the beam that way. The weights and the rider are all one brass, so size shows mass.',
  palette: 'orchard',
  size: [7, 3, 6],
  spawn: { at: [0.1, 1.3], look: [0.35, 1.2, -1] },
  variants: VARIANTS,
  solution: (v) => [
    { take: 'rider' },
    { put: 'rider', on: otherPan(v.side), offset: [0.08 * v.side, 0] },
    { take: v.weight },
    { put: v.weight, on: otherPan(v.side), offset: [-0.08 * v.side, 0.06] },
  ],
  build(r, v) {
    // ---- The scale. ----
    // The stand: a base on the floor, a column behind the beam, a bracket forward to the pin, and the index plate the
    // needle points at, held out on an arm just behind the needle's tip.
    const tipY = PIVOT_Y - NEEDLE;
    const post = r.body({
      name: 'stand', at: [SX, 0, Z0], fixed: true, color: IRON, friction: 0,
      parts: [
        part.box([0.6, 0.05, 0.36], { at: [0, 0.025, -0.12] }),
        part.box([0.07, PIVOT_Y + 0.04, 0.07], { at: [0, (PIVOT_Y + 0.04) / 2, -0.16] }),
        // capped in a steep point, so nothing rests on it
        part.hull([[-0.035, PIVOT_Y + 0.04, -0.195], [0.035, PIVOT_Y + 0.04, -0.195], [-0.035, PIVOT_Y + 0.04, -0.125], [0.035, PIVOT_Y + 0.04, -0.125], [0, PIVOT_Y + 0.16, -0.16]]),
        part.ball(0.014, { at: [0, PIVOT_Y + 0.16, -0.16], visualOnly: true, color: BRASS }),
        part.box([0.05, 0.05, 0.11], { at: [0, PIVOT_Y, -0.08], visualOnly: true }),
        part.cylinder(0.012, 0.06, { at: [0, PIVOT_Y, -0.01], rot: [90, 0, 0], visualOnly: true, color: BRASS }),
        part.box([0.03, 0.03, 0.13], { at: [0, tipY - 0.03, -0.095], visualOnly: true }),
        part.box([0.2, 0.07, 0.008], { at: [0, tipY - 0.005, -0.028], visualOnly: true, color: CARD }),
        part.box([0.004, 0.05, 0.003], { at: [0, tipY - 0.005, -0.023], visualOnly: true, color: IRON, unlined: true }),
        ...[-1, 1].flatMap((s) => [1, 2, 3].map((n) => part.box([0.002, n === 3 ? 0.03 : 0.018, 0.003], {
          at: [s * n * 0.03, tipY + 0.005, -0.023], visualOnly: true, color: '#8a7a5a', unlined: true,
        }))),
      ],
    });
    // The beam: a brass plate whose top rises in a gable over the pin, both top edges roofed to a slick ridge, so a
    // piece let go on it slides off; the needle hangs from it, the bob welded on near its tip. A graduated bar runs
    // along its face, for the rider.
    const L = BEAM_L, t = BEAM_T / 2, top = GABLE - ROOF;
    const beam = r.body({
      name: 'beam', at: [SX, PIVOT_Y, Z0], mass: BEAM_KG, color: BRASS, friction: 0,
      angularDamping: 4,
      parts: [
        part.hull([
          ...[-L, L].flatMap((x) => [[x, BEAM_BOTTOM, -t], [x, BEAM_BOTTOM, t], [x, 0, -t], [x, 0, t], [x, ROOF, 0]] as Vec3[]),
          [0, top, -t], [0, top, t], [0, GABLE, 0],
        ]),
        // lightening holes, drawn dark
        ...([[-0.36, 0.06, 0.035], [0.36, 0.06, 0.035], [-0.19, 0.1, 0.045], [0.19, 0.1, 0.045], [0, 0.16, 0.065]] as Vec3[]).map(([x, y, rr]) =>
          part.cylinder(rr, BEAM_T + 0.002, { at: [x, y, 0], rot: [90, 0, 0], visualOnly: true, color: SHADOW })),
        part.cylinder(0.005, NEEDLE, { at: [0, -NEEDLE / 2, 0.02], color: IRON }),
        part.box([0.012, 0.03, 0.004], { at: [0, -NEEDLE + 0.015, 0.02], visualOnly: true, color: IRON }),
        // the bar, held out from the face on a bracket at each end, a notch cut in its top edge every NOTCH and a
        // graduation under each, the middle one longer
        part.box([2 * BAR_END, 0.01, 0.01], { at: [0, BAR_Y, BAR_Z], visualOnly: true, color: STEEL }),
        ...[-1, 1].map((s) => part.box([0.012, 0.014, BAR_Z - t + 0.005], { at: [s * BAR_END, BAR_Y, (BAR_Z + t) / 2], visualOnly: true, color: IRON })),
        ...Array.from({ length: 2 * NOTCHES + 1 }, (_, i) => (i - NOTCHES) * NOTCH).flatMap((x) => [
          part.box([0.005, 0.004, 0.0105], { at: [x, BAR_Y + 0.0035, BAR_Z], visualOnly: true, color: SHADOW, unlined: true }),
          part.box([0.0018, x === 0 ? 0.012 : 0.007, 0.001], { at: [x, BAR_Y - 0.009 - (x === 0 ? 0.0025 : 0), BAR_Z + 0.0055], visualOnly: true, color: IRON, unlined: true }),
        ]),
        ...[-1, 1].map((s) => part.cylinder(0.012, BEAM_T + 0.01, { at: [s * ARM, 0, 0], rot: [90, 0, 0], visualOnly: true, color: IRON })),
      ],
    });
    const bob = r.ball({ name: 'bob', at: [SX, PIVOT_Y - BOB_DROP, Z0 + 0.02], radius: BOB_R, mass: BOB_KG, color: IRON, friction: 0 });
    r.weld(beam, bob);
    r.hinge(post, beam, { at: [SX, PIVOT_Y, Z0], axis: [0, 0, 1], limits: [-LIMIT, LIMIT], friction: 0.5 });

    // The rider, hanging by its hook in the middle notch; a notch takes it anywhere along the bar, welded to the beam.
    const notchAt = (i: number): Vec3 => [SX + (i - NOTCHES) * NOTCH, PIVOT_Y + RIDER_BASE, Z0 + RIDER_Z];
    const rider = r.body({ name: 'rider', at: notchAt(NOTCHES), mass: RIDER_KG, carry: true, color: BRASS, friction: 0, parts: riderParts() });
    for (let i = 0; i <= 2 * NOTCHES; i++) {
      r.seat({ name: `notch ${i - NOTCHES}`, body: beam, at: notchAt(i), attach: 'weld', accepts: [rider], radius: 0.06, holding: i === NOTCHES ? rider : undefined });
    }

    // A pan: a brass dish with a rim, on three cords to a ring and a hanger, hooked to the end of the beam. The sack's
    // pan hangs instead from a glass bell over it, a cone from the rim's ridge too steep for a piece set on it to stay,
    // so nothing goes in beside the sack: three brass ribs run up the glass from the rim, where the cords would be, to
    // a knob on its point, and the hanger comes down to the knob, solid up to near the beam so nothing balances there.
    const pan = ({ sx, name, belled }: { sx: -1 | 1; name: string; belled: boolean }): BodyRef => {
      const x = SX + sx * ARM;
      const meet = HANG - 0.1;
      const cordFoot = (a: number, out: number): Vec3 => [out * trig.cos((a + 90) * D), PAN_RIM, out * trig.sin((a + 90) * D)];
      const hanging: PartDef[] = belled ? [
        part.hull([...Array.from({ length: 24 }, (_, k): Vec3 => [BELL_R * trig.cos(k * 15 * D), PAN_RIM, BELL_R * trig.sin(k * 15 * D)]), [0, BELL_H, 0]], { clear: true }),
        ...[0, 120, 240].map((a) => rod(cordFoot(a, BELL_R + 0.004), [0, BELL_H + 0.005, 0], 0.003, BRASS)),
        part.ball(0.014, { at: [0, BELL_H, 0], visualOnly: true }),
        part.cylinder(0.005, HANGER_TOP - BELL_H, { at: [0, (HANGER_TOP + BELL_H) / 2, 0], color: IRON }),
        part.cylinder(0.005, HANG - HANGER_TOP, { at: [0, (HANG + HANGER_TOP) / 2, 0], visualOnly: true, color: IRON }),
      ] : [
        ...[0, 120, 240].map((a) => rod(cordFoot(a, PAN_R - 0.01), [0, meet, 0], 0.003, IRON)),
        ...ring(0.012, 0.02, meet - 0.004, meet + 0.004, 10, { visualOnly: true, color: IRON }),
        part.cylinder(0.005, HANG - meet, { at: [0, (HANG + meet) / 2, 0], visualOnly: true, color: IRON }),
      ];
      const p = r.body({
        name, at: [x, PIVOT_Y - HANG, Z0], mass: PAN_KG, color: BRASS, friction: 0.9,
        angularDamping: 4, linearDamping: 1,
        parts: [
          part.cylinder(PAN_R, PAN_FLOOR, { at: [0, -PAN_FLOOR / 2, 0] }),
          ...roofedRing(PAN_R - 0.012, PAN_R, 0, PAN_RIM, 24),
          ...hanging,
        ],
      });
      r.hinge(beam, p, { at: [x, PIVOT_Y, Z0], axis: [0, 0, 1], friction: 0.1 });
      return p;
    };
    const leftPan = pan({ sx: -1, name: 'left pan', belled: v.side < 0 }), rightPan = pan({ sx: 1, name: 'right pan', belled: v.side > 0 });
    const sackPan = v.side < 0 ? leftPan : rightPan;

    // The sack, strapped down in the middle of its pan, under the bell, drawn at the size its mass gives it (k from
    // 3.25 kg).
    const k = trig.cbrt(v.sack / 3.25), sk = (p: Vec3): Vec3 => [p[0] * k, p[1] * k, p[2] * k];
    // Where a strap runs up the sack's front, (height, depth) at each bend: up the side and over the shoulder, to tuck
    // under the piece across the top, which lies on the sloping face toward its own end of the sack.
    const STRAP_PATH: [number, number][] = [[0, 0.085], [0.1, 0.09], [0.17, 0.06], [0.186, 0.044]];
    const TOP_ROLL = trig.atan2(0.21 - 0.17, 0.08 - 0.02); // that face's slope across the sack
    const TOP_Y = 0.19; // where the strap crosses it
    const STRAP_OUT = 0.002; // from the sack's face to the strap's middle
    /** A piece of strap across the sack at `across`, on its front (face 1) or back (face -1), from one bend of the path to the next. */
    const strapPiece = ({ across, face, from: [fromY, fromZ], to: [toY, toZ] }: { across: number; face: 1 | -1; from: [number, number]; to: [number, number] }): PartDef => {
      const length = trig.hypot(toY - fromY, toZ - fromZ);
      const outY = (-(toZ - fromZ) / length) * STRAP_OUT, outZ = ((toY - fromY) / length) * STRAP_OUT;
      return part.box(sk([0.016, length, 0.003]), {
        at: sk([across, (fromY + toY) / 2 + outY, face * ((fromZ + toZ) / 2 + outZ)]), rot: [(face * trig.atan2(toZ - fromZ, toY - fromY)) / D, 0, 0],
        visualOnly: true, color: STRAP,
      });
    };
    const sack = r.body({
      name: 'sack', at: [SX + v.side * ARM, PIVOT_Y - HANG, Z0], mass: v.sack, color: SACKING,
      parts: [
        part.hull(([
          [-0.1, 0, -0.085], [0.1, 0, -0.085], [-0.1, 0, 0.085], [0.1, 0, 0.085],
          [-0.105, 0.1, -0.09], [0.105, 0.1, -0.09], [-0.105, 0.1, 0.09], [0.105, 0.1, 0.09],
          [-0.08, 0.17, -0.06], [0.08, 0.17, -0.06], [-0.08, 0.17, 0.06], [0.08, 0.17, 0.06],
          [-0.02, 0.21, -0.02], [0.02, 0.21, -0.02], [-0.02, 0.21, 0.02], [0.02, 0.21, 0.02],
        ] as Vec3[]).map(sk)),
        part.cylinder(0.022 * k, 0.03 * k, { at: sk([0, 0.215, 0]), visualOnly: true }),
        part.cylinder(0.026 * k, 0.008 * k, { at: sk([0, 0.205, 0]), visualOnly: true, color: STRAP }),
        // two leather straps over it, buckled to the pan's floor
        ...[-1, 1].flatMap((s) => [
          ...([-1, 1] as const).flatMap((face) => STRAP_PATH.slice(1).map((to, i) => strapPiece({ across: s * 0.05, face, from: STRAP_PATH[i], to }))),
          part.box(sk([0.016, 0.003, 2 * STRAP_PATH[3][1]]), {
            at: sk([s * (0.05 + trig.sin(TOP_ROLL) * STRAP_OUT), TOP_Y + trig.cos(TOP_ROLL) * STRAP_OUT, 0]),
            rot: [0, 0, (-s * TOP_ROLL) / D], visualOnly: true, color: STRAP,
          }),
        ]),
      ],
    });
    r.weld(sackPan, sack);

    // ---- The shop. ----
    // The counter along the back wall, with shelves of stock over it.
    const C = COUNTER, cw = C.x1 - C.x0, cd = C.z1 - C.z0;
    r.body({
      name: 'counter', at: [(C.x0 + C.x1) / 2, 0, (C.z0 + C.z1) / 2], fixed: true, color: WOOD,
      parts: [
        part.box([cw, C.top - 0.04, cd - 0.04], { at: [0, (C.top - 0.04) / 2, -0.02] }),
        part.box([cw + 0.06, 0.04, cd + 0.03], { at: [0, C.top - 0.02, 0.0] }),
        ...Array.from({ length: 6 }, (_, i) => part.box([cw / 6 - 0.1, C.top - 0.24, 0.01], {
          at: [-cw / 2 + (i + 0.5) * (cw / 6), (C.top - 0.04) / 2, cd / 2 - 0.035], visualOnly: true, color: DARK_WOOD,
        })),
      ],
    });
    r.body({
      name: 'shelves', at: [(C.x0 + C.x1) / 2, 0, -2.86], fixed: true, color: DARK_WOOD,
      parts: [
        ...[1.45, 1.95].map((y) => part.box([cw - 0.2, 0.03, 0.26], { at: [0, y, 0] })),
        ...[-1, 0, 1].map((s) => part.box([0.03, 0.62, 0.24], { at: [s * (cw / 2 - 0.12), 1.68, 0] })),
        // stock: packets and bottles
        ...Array.from({ length: 9 }, (_, i) => part.box([0.12, 0.18, 0.1], { at: [-cw / 2 + 0.35 + i * 0.22, 1.465 + 0.09, 0], color: ['#c0503c', '#e0c060', '#5a7fa8'][i % 3] })),
        ...Array.from({ length: 10 }, (_, i) => part.cylinder(0.04, 0.22, { at: [-cw / 2 + 0.3 + i * 0.2, 1.965 + 0.11, 0], color: ['#3e6b4a', '#8a3b3b'][i % 2] })),
      ],
    });
    // On the counter: a roll of paper, a crock of spoons, a cheese on its board, a ledger, and the wicker basket the weights
    // stand in.
    r.body({
      name: 'counter things', at: [0, C.top, -2.62], fixed: true, color: CARD,
      parts: [
        part.box([0.32, 0.04, 0.24], { at: [-1.4, 0.02, 0.0], color: '#7a3b2e' }),
        part.cylinder(0.06, 0.36, { at: [-3.0, 0.06, -0.05], rot: [0, 0, 90] }),
        part.box([0.04, 0.06, 0.1], { at: [-3.2, 0.03, -0.05], color: DARK_WOOD }),
        part.box([0.04, 0.06, 0.1], { at: [-2.8, 0.03, -0.05], color: DARK_WOOD }),
        part.box([0.3, 0.02, 0.26], { at: [CHEESE_AT[0], 0.01, 0], color: WOOD }),
        part.cylinder(0.062, 0.07, { at: [CHEESE_AT[0], 0.02 + 0.035, 0], color: CHEESE }),
      ],
    });

    // The weights, standing in the basket.
    const gap = 0.014;
    const inner = WEIGHTS.reduce((s, w) => s + 2 * wr(w.kg), 0) + gap * (WEIGHTS.length + 1);
    const innerD = 2 * wr(2) + 2 * gap, BT = 0.012, BH = 0.05;
    const loose: BodyRef[] = [rider];
    loose.push(r.body({
      name: 'basket', at: BASKET_AT, mass: BASKET_KG, carry: true, color: WICKER, friction: 0.8,
      parts: [
        part.box([inner + 2 * BT, BT, innerD + 2 * BT], { at: [0, BT / 2, 0] }),
        ...[-1, 1].map((s) => part.box([inner + 2 * BT, BH, BT], { at: [0, BH / 2, s * (innerD + BT) / 2] })),
        ...[-1, 1].map((s) => part.box([BT, BH, innerD], { at: [s * (inner + BT) / 2, BH / 2, 0] })),
        // two darker bands round the outside, a strip on each wall, so they don't cross the inside under the weights
        ...[0.018, 0.034].flatMap((bandY) => [-1, 1].flatMap((side) => [
          part.box([inner + 2 * BT + 0.004, 0.006, 0.004], { at: [0, bandY, side * (innerD / 2 + BT)], visualOnly: true, color: '#9a6f3a', unlined: true }),
          part.box([0.004, 0.006, innerD + 2 * BT], { at: [side * (inner / 2 + BT), bandY, 0], visualOnly: true, color: '#9a6f3a', unlined: true }),
        ])),
        ...[-1, 1].map((s) => part.box([0.01, 0.035, 0.05], { at: [s * (inner / 2 + BT + 0.004), BH - 0.012, 0], visualOnly: true, color: '#9a6f3a' })),
      ],
    }));
    let wx = -inner / 2 + gap;
    for (const w of WEIGHTS) {
      const R = wr(w.kg), H = 1.5 * R;
      loose.push(r.body({
        name: w.name, at: [BASKET_AT[0] + wx + R, BASKET_AT[1] + BT + 0.001, BASKET_AT[2]], mass: w.kg, carry: true, color: BRASS,
        friction: 0.8, angularDamping: 2,
        parts: [
          part.cylinder(R, H, { at: [0, H / 2, 0] }),
          part.cylinder(0.3 * R, 0.18 * R, { at: [0, H + 0.09 * R, 0], visualOnly: true }),
          part.cylinder(0.48 * R, 0.22 * R, { at: [0, H + 0.29 * R, 0], visualOnly: true }),
        ],
      }));
      wx += 2 * R + gap;
    }

    // The stoneware crock the grocer keeps his spoons in.
    loose.push(r.body({ name: 'crock', at: CROCK_AT, mass: CROCK_KG, carry: true, color: STONEWARE, friction: 0.6, parts: crockParts(CROCK_KG) }));

    // The bin of dried peas against the left wall, the brass scoop lying in it.
    const B = BIN, bt = 0.025;
    const scoopX = -0.05; // the scoop's place along the bin
    // Peas strewn over the top, none under the scoop's floor, where they would show through it.
    const peaPlaces = Array.from({ length: 14 }, (_, i): Vec3 =>
      [((i * 37) % 11) / 11 * (B.w - 0.12) - (B.w - 0.12) / 2, B.peas - 0.006, ((i * 53) % 13) / 13 * (B.d - 0.12) - (B.d - 0.12) / 2]);
    const underScoop = ([peaX, , peaZ]: Vec3) => Math.abs(peaX - scoopX) < 0.1 && Math.abs(peaZ) < 0.05;
    r.body({
      name: 'bin', at: [B.x, 0, B.z], fixed: true, color: WOOD,
      parts: [
        part.box([B.w - 2 * bt, B.peas, B.d - 2 * bt], { at: [0, B.peas / 2, 0], color: PEA }),
        ...[-1, 1].map((s) => part.box([B.w, B.h, bt], { at: [0, B.h / 2, s * (B.d - bt) / 2] })),
        ...[-1, 1].map((s) => part.box([bt, B.h, B.d - 2 * bt], { at: [s * (B.w - bt) / 2, B.h / 2, 0] })),
        ...peaPlaces.filter((place) => !underScoop(place)).map((place) => part.ball(0.018, { at: place, visualOnly: true, color: '#7d9440', unlined: true })),
      ],
    });
    loose.push(r.body({ name: 'scoop', at: [B.x + scoopX, B.peas, B.z], mass: SCOOP_KG, carry: true, color: BRASS, friction: 0.6, parts: scoopParts(SCOOP_KG) }));

    // The barrel of vinegar on its cradle by the right wall, its tap over the tin on the floor.
    const K = BARREL;
    r.body({
      name: 'barrel', at: [K.x, 0, K.z], fixed: true, color: WOOD,
      parts: [
        ...[-1, 1].map((s) => part.box([0.08, K.y - K.r + 0.06, 0.5], { at: [s * 0.2, (K.y - K.r + 0.06) / 2, 0], color: DARK_WOOD })),
        part.cylinder(K.r, K.len, { at: [0, K.y, 0], rot: [0, 0, 90] }),
        ...[-0.24, -0.08, 0.08, 0.24].map((x) => part.cylinder(K.r + 0.006, 0.025, { at: [x, K.y, 0], rot: [0, 0, 90], visualOnly: true, color: IRON })),
        part.cylinder(0.018, 0.09, { at: [-K.len / 2 - 0.04, K.y - 0.16, 0], rot: [0, 0, 90], color: BRASS }),
        part.cylinder(0.014, 0.05, { at: [-K.len / 2 - 0.08, K.y - 0.185, 0], color: BRASS }),
        part.box([0.012, 0.05, 0.012], { at: [-K.len / 2 - 0.05, K.y - 0.125, 0], visualOnly: true, color: BRASS }),
      ],
    });
    loose.push(r.body({ name: 'tin', at: [K.x - K.len / 2 - 0.08, 0, K.z], mass: TIN_KG, carry: true, color: TIN, friction: 0.6, parts: tinParts(TIN_KG) }));

    // Level means within 0.3 degrees, and nothing in the hand: a piece taken off a pan and put back each time the beam
    // swings past level could otherwise keep a wrong beam hovering there.
    const handEmpty: Check = (s) => s.held() === null;
    // And the sack alone in its pan, as when weighing it: no piece within 0.34 m of that pan's axis, from 0.2 m under
    // its floor to 0.7 m over it. Without it, pieces beside the sack worth the difference would turn one version's
    // answer into another's.
    const alone: Check = (s) => {
      const [px, py, pz] = s.position(sackPan.id);
      return loose.every((b) => {
        const [x, y, z] = s.position(b.id);
        return trig.hypot(x - px, z - pz) > PAN_R + 0.12 || y < py - 0.2 || y > py + 0.7;
      });
    };
    r.goal(level(beam, 0.3), handEmpty, alone);
  },
});
