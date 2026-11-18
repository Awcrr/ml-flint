//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drawbridge and pans: raise a heavy bridge leaf with two weights and four hanging pans, one on two falls
// of cable and three on a single fall, and stop it at its outline.
//
// The leaf lies across a ditch, hinged at its near end; a ratchet on the hinge lets it rise but not fall
// while the pawl is down. From the leaf's tip four cables run up to pulleys on a gantry behind the hinge and
// down to four iron pans: far, far middle, near middle and near. The near pan's cable is tied to a hook on the
// gantry, runs down round a block on the tip and back up over its pulley, so it pulls the tip with twice its pan's
// weight but drops twice as far; that pan hangs lower than the others. The other three are single falls: tied to an
// eye on the tip, over the pulley, down to the pan. Under each pan is a timber buffer it lands on: 8 cm high under
// the near pan and under two of the single falls, 46 to 49 cm under the third, which so has that much less drop.
// The leaf's outline stands at 66 degrees, twenty short of its stop.
//
// A leaf hauled from above is heavy to start and light to finish. Lying flat, it takes about 30 kg on one
// fall (all four pans included) to move; at 45 degrees about 14, at 66 about 8. Both weights in a single
// fall pull 22.5: nothing moves. One in the two-fall pan and one in a single fall pull 27.5: nothing. Both in the
// two-fall pan pull 32.5 and the leaf swings up, until that pan lands on its low buffer with the leaf at 45
// degrees and it stops dead: the strong pan has run out of drop, and looks like the wrong choice. The pawl holds the
// leaf there while the weights go across to a single fall, and there are three. One weight alone in any pulls 12.5,
// not enough; both in one pull 17.5 and take the leaf on. The short one, over the high buffer, lands with the leaf
// in its outline, and what is left hanging, the two long pans empty, pulls 5 against the 8 it would take to lift the
// leaf further: it stays there. A long one, over a low buffer, has drop to spare and carries the leaf through its
// outline in a twentieth of a second and on to its stop, where nothing brings it back but the reset: so near upright
// the leaf weighs less on the cable than the long pans do empty, and the pawl lifted lets nothing fall. One weight in
// each of two single falls goes the same way: if one of them is the short pan, once it lands the other goes on with
// its weight.
//
// Variants: which single fall is the short one.
//     v0  short far, long far middle and near middle        both weights near, then both far
//     v1  short far middle, long far and near middle        both weights near, then both far middle
//     v2  short near middle, long far and far middle        both weights near, then both near middle
// The pan on two falls is the near one in every variant, and that is what keeps the answers apart. With it varied as
// well, two answers with different two-fall pans could always be played one after the other without a reset, a single
// fall from flat doing nothing. With it the same, every variant behaves alike until the leaf leaves 45 degrees. From
// flat, of the fifteen ways the two weights can stand (each on the bench or in a pan) only both in the near pan moves
// the leaf; from 45 only both in the short pan takes it to its outline, both in a long pan or one in each of two
// single falls take it past to its stop, and the rest leave it at 45 to 45.3. So any placing of the weights that opens
// one variant sends the other two past their outlines for good, and no run of steps without a reset, each let come to
// rest, opens two of them. A guess between the single falls is right one time in three, and a wrong one costs the
// reset and the first half again.
// A player tells the variants apart by looking: the short pan's buffer stands 46 to 49 cm high, the others' 8 cm. Or
// by trying, a wrong single fall costing the reset. One weight in each of two single falls, one of them the short
// pan, takes the leaf on past its outline at three to six degrees a second: a quick hand can see which pan landed,
// take the weight off the other within two seconds, and lift the pawl to let the leaf back onto the short pan.
// The ratchet holds the leaf wherever it stops, so it can be caught in its outline by hand: both weights in a long
// pan, one taken off once the leaf is going (past about 52 degrees, or it stops) and the other in the fifth of a
// second the leaf then takes to cross its outline. That is a catch at speed, not a plan: scripted play and the
// solution replays let the room come to rest after every move, and cannot make it. The outline stands where the
// three single falls' pans together, empty, can just not lift the leaf, and asks for it within 0.3 of a degree, to
// keep that window short: higher, the empty pans would carry a leaf let go below the outline up into it, where the
// short pan's landing would hold it.
//
// Physics. The pans are 2.5 kg and count in every pull. A weight set in a pan is welded to its seat, so it
// cannot creep across the tray as the pan jolts, and the seats cover the whole tray, so the second weight
// cannot be stacked on the first. The hinge's damping keeps the first rise to about four and a quarter seconds and
// the second, from 45 degrees to 66, to about two and a half, so a pan lands gently and the leaf hardly overshoots: by
// whatever way the short pan takes it there, the leaf comes to rest at 65.8 to 66.1 degrees. The high buffer's height,
// and how low the pan on two falls hangs over its low buffer, come from the cables' runs (and the few millimetres the
// pans rise as the leaf settles on the banks), so whichever pan is short lands at 66, and the pan on two falls at 45.
// Margins, found by changing the weights' mass, alike in every variant: both in the two-fall pan lift the leaf from
// 4.3 kg a weight up, one there and one in a single fall from 5.7 kg, both in one single fall from 8.5 to 8.7 kg; from
// 45 degrees one weight alone in a single fall needs 6.8 to 7.2 kg. At the outline the empty long pans would each have
// to weigh 3.9 to 4.1 kg to lift the leaf on (they are 2.5), so a weight of about 3 kg in one does it.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.0; // the bridge's centre line runs along x at this depth
const HX = -0.2; // the hinge, at the near end of the leaf
const BANK = 0.68; // top of both banks; the leaf lies on them
const T = 0.06; // leaf thickness
const HY = BANK + T / 2; // hinge axis height
const LEAF: Vec3 = [0.8, T, 0.7];
const LEAF_MASS = 36.0;
const UP = 86; // degrees: the leaf's upper stop
const OUTLINE = 66; // degrees: the leaf's outline, below its stop
const OUTLINE_ANGLE = 0.3; // how near the outline's attitude the leaf must stand, degrees

const GX = HX - 0.5; // the pulleys' axles, behind the hinge
const PY = HY + 1.0; // and above it
const PR = 0.06; // pulley radius
const PAN_X = GX - PR; // pans hang under the back of their pulleys
const BAIL = 0.36; // pan floor to the bail's top, where the cable is tied
const PAN_FLOOR = 1.23; // the single falls' pans start with their floors this high
const PAN_MASS = 2.5;
const WEIGHT = 5;
const LOW_BUFFER = 0.08; // under the pan on two falls and the long single falls
const TWO_FALL_LANDS = 45; // degrees: the pan on two falls lands on its buffer with the leaf here
const PAN_SETTLE = 0.004; // the single falls' pans hang this much higher than built once the leaf settles on the banks
const TWO_FALL_SETTLE = 0.008; // and the pan on two falls this much

type PanName = 'far' | 'far middle' | 'near middle' | 'near';
type Pan = { name: PanName; depth: number; tipDepth: number; postSide: number };
/**
 * The four pans, across the gantry from the far side to the near: each hangs under its pulley at `depth`, and its
 * cable meets the leaf's tip at `tipDepth`, round a block there on two falls or at an eye on one. The outer two ride
 * on the gantry's posts, on the side `postSide`.
 */
const PANS: Pan[] = [
  { name: 'far', depth: Z - 0.66, tipDepth: Z - 0.3, postSide: -1 },
  { name: 'far middle', depth: Z - 0.22, tipDepth: Z - 0.1, postSide: 0 },
  { name: 'near middle', depth: Z + 0.22, tipDepth: Z + 0.1, postSide: 0 },
  { name: 'near', depth: Z + 0.66, tipDepth: Z + 0.26, postSide: 1 },
];
/** The pan on two falls, in every variant: tied to the gantry's hook, down round a block on the tip, back up. */
const TWO_FALL_PAN: PanName = 'near';
const HOOK_DEPTH = Z + 0.4;

interface Variant {
  /** The single fall over the high buffer, which lands with the leaf in its outline. The other two are long. */
  shortPan: PanName;
}
const VARIANTS: Variant[] = [{ shortPan: 'far' }, { shortPan: 'far middle' }, { shortPan: 'near middle' }];

const rad = (d: number) => (d * Math.PI) / 180;
const distance = ({ from, to }: { from: Vec3; to: Vec3 }): number => trig.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]);
/** A point on the flat leaf, where it is with the leaf raised `degrees`. */
const raised = ({ point, degrees }: { point: Vec3; degrees: number }): Vec3 => {
  const cosine = trig.cos(rad(degrees)), sine = trig.sin(rad(degrees));
  return [HX + (point[0] - HX) * cosine - (point[1] - HY) * sine, HY + (point[0] - HX) * sine + (point[1] - HY) * cosine, point[2]];
};
/** Where a cable comes onto its pulley, at depth `depth`. */
const pulleyTop = ({ depth }: { depth: number }): Vec3 => [GX + 0.042, PY + 0.042, depth];
/** Where a single fall is tied on the tip of the flat leaf. */
const eye = ({ pan }: { pan: Pan }): Vec3 => [HX + LEAF[0] - 0.04, BANK + T + 0.03, pan.tipDepth];
/** The block on the tip, and the points where the cable on two falls comes onto it from the hook and leaves it. */
const BLOCK_X = HX + LEAF[0] - 0.07, BLOCK_Y = BANK + T + 0.05;
const blockPoints = ({ pan }: { pan: Pan }): [Vec3, Vec3, Vec3] => {
  const towardPulley = Math.sign(pan.depth - HOOK_DEPTH); // the block's side the strand up to the pulley leaves
  return [
    [BLOCK_X, BLOCK_Y, pan.tipDepth - towardPulley * 0.06],
    [BLOCK_X + 0.06, BLOCK_Y, pan.tipDepth],
    [BLOCK_X, BLOCK_Y, pan.tipDepth + towardPulley * 0.06],
  ];
};
const HOOK: Vec3 = [GX + 0.04, PY + 0.04, HOOK_DEPTH];
/** The length of a pan's cable that changes as the leaf rises, with the leaf raised `degrees`. */
const run = ({ pan, degrees }: { pan: Pan; degrees: number }): number => {
  if (pan.name !== TWO_FALL_PAN) return distance({ from: raised({ point: eye({ pan }), degrees }), to: pulleyTop({ depth: pan.depth }) });
  const [onto, , off] = blockPoints({ pan });
  return distance({ from: HOOK, to: raised({ point: onto, degrees }) })
    + distance({ from: raised({ point: off, degrees }), to: pulleyTop({ depth: pan.depth }) });
};
const twoFall = PANS.find((pan) => pan.name === TWO_FALL_PAN)!;
/** The pan on two falls hangs lower than the others, so that it lands on its low buffer with the leaf partway up. */
const TWO_FALL_FLOOR = LOW_BUFFER - TWO_FALL_SETTLE + run({ pan: twoFall, degrees: 0 }) - run({ pan: twoFall, degrees: TWO_FALL_LANDS });
const floorOf = ({ pan }: { pan: Pan }): number => (pan === twoFall ? TWO_FALL_FLOOR : PAN_FLOOR);
/** The high buffer under the short single fall: its pan lands on it with the leaf in its outline. */
const highBuffer = ({ pan }: { pan: Pan }): number => PAN_FLOOR + PAN_SETTLE - (run({ pan, degrees: 0 }) - run({ pan, degrees: OUTLINE }));
const IRON = '#7d828a';
const TIMBER = '#9b7653';
const SLOT = '#3a332c';

export default defineRoom<Variant>({
  id: 'drawbridge-two-falls',
  number: 60,
  title: 'Drawbridge and pans',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Raise the drawbridge to its outline.',
  notes: 'Each pan hangs on a cable from the tip of the bridge. Under each pan stands a timber buffer it comes to rest on. While the pawl beside the hinge is down, the bridge can rise but not fall. The weights can be carried and set in the pans.',
  palette: 'orchard',
  size: [7, 3.2, 6],
  // Behind the gantry and to the near side: the four buffers in a row under their pans, the leaf beyond.
  spawn: { at: [-2.6, 1.4], look: [-0.4, 0.5, Z - 0.15] },
  variants: VARIANTS,
  solution: ({ shortPan }): SolutionStep[] => [
    { take: 'weight 1' }, { put: 'weight 1', on: `${TWO_FALL_PAN} pan`, offset: [0.09, 0] },
    { take: 'weight 2' }, { put: 'weight 2', on: `${TWO_FALL_PAN} pan`, offset: [-0.09, 0] },
    { take: 'weight 1' }, { put: 'weight 1', on: `${shortPan} pan`, offset: [0.09, 0] },
    { take: 'weight 2' }, { put: 'weight 2', on: `${shortPan} pan`, offset: [-0.09, 0] },
  ],
  build(r, variant) {
    // The near bank, a pier under the hinge with the pawl's post on it, and the far bank across the ditch.
    const pawlAt: Vec3 = [HX - 0.24, HY + 0.12, Z + 0.43];
    const postH = pawlAt[1] - BANK + 0.03;
    const pier = r.body({
      name: 'pier', at: [HX - 0.15, 0, Z], fixed: true,
      parts: [
        part.box([0.3, BANK, 1.0], { at: [0, BANK / 2, 0] }),
        part.box([0.05, postH, 0.03], { at: [pawlAt[0] - HX + 0.15, BANK + postH / 2, pawlAt[2] - Z + 0.03] }),
        // Bearings for the hinge pin.
        ...[-1, 1].map((s) => part.box([0.08, 0.07, 0.04], { at: [0.15, BANK + 0.035, s * 0.38], color: TIMBER })),
        // The slot the ratchet wheel turns in, down through the pier's top and front at its corner.
        part.box([0.11, 0.004, 0.05], { at: [0.095, BANK, 0.43], color: SLOT, visualOnly: true, unlined: true }),
        part.box([0.004, 0.08, 0.05], { at: [0.15, BANK - 0.04, 0.43], color: SLOT, visualOnly: true, unlined: true }),
      ],
    });
    const farX = HX + 0.92;
    r.body({
      name: 'far bank', at: [farX, 0, Z], fixed: true,
      parts: [
        part.box([0.4, BANK - 0.002, 1.0], { at: [0, (BANK - 0.002) / 2, 0] }),
        // Water in the ditch.
        part.box([farX - 0.2 - HX, 0.01, 1.0], { at: [-(farX - 0.2 - HX) / 2 - 0.2, 0.005, 0], color: '#7fa7cf', visualOnly: true }),
      ],
    });

    // The leaf, hinged at its near end. At its tip a block for the cable on two falls, and an eye for each other.
    const tip = LEAF[0] / 2;
    const tipFittings = PANS.flatMap((pan) => pan.name === TWO_FALL_PAN
      ? [
        part.cylinder(0.06, 0.03, { at: [tip - 0.07, T / 2 + 0.05, pan.tipDepth - Z], color: IRON, visualOnly: true }),
        part.cylinder(0.015, 0.05, { at: [tip - 0.07, T / 2 + 0.025, pan.tipDepth - Z], color: IRON, visualOnly: true }),
      ]
      : [part.box([0.05, 0.05, 0.02], { at: [tip - 0.04, T / 2 + 0.025, pan.tipDepth - Z], color: IRON, visualOnly: true })]);
    const leaf = r.body({
      name: 'drawbridge', at: [HX + tip, HY, Z], mass: LEAF_MASS, role: 'cargo', color: '#b98a5a', friction: 0.6,
      parts: [
        part.box(LEAF),
        ...[-0.175, 0, 0.175].map((z) => part.box([LEAF[0] - 0.02, 0.004, 0.008], { at: [0, T / 2, z], color: '#8f6a45', visualOnly: true })),
        part.cylinder(0.035, LEAF[2] + 0.06, { at: [-tip, 0, 0], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        ...tipFittings,
        // The ratchet wheel on the hinge pin, beside the leaf.
        part.gear(0.09, 0.03, 14, { at: [-tip, 0, 0.43], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });

    // The pawl: a lever on the post, its tooth resting on the ratchet wheel. Lifted, it lets the leaf fall.
    const pawl = r.body({
      name: 'pawl', at: pawlAt, mass: 0.4, role: 'worked',
      parts: [part.box([0.28, 0.04, 0.03], { at: [0.065, 0, 0] }), part.box([0.035, 0.05, 0.03], { at: [0.19, -0.025, 0] })],
    });
    const lever = r.hinge(pier, pawl, {
      at: pawlAt, axis: [0, 0, 1], stops: [0, rad(28)], start: 0, stiffness: 40, damping: 6, maxForce: 20,
      handle: { name: 'pawl', at: [0, 0, 0.015], normal: [0, 0, 1], look: 'crank' },
    });
    r.hinge(pier, leaf, {
      at: [HX, HY, Z], axis: [0, 0, 1], limits: [-0.03, rad(UP)], friction: 250,
      stiffness: 8000, damping: 500, maxForce: 800,
      ratchet: { dir: 1, pawl: lever, engaged: 0 },
    });

    // The gantry behind the hinge: two posts the outer pans ride on, a beam, four pulleys, and the hook the cable
    // on two falls is tied to.
    const top = PY + 0.2;
    const postAt = 0.25;
    const gantry = r.body({
      name: 'gantry', at: [PAN_X, 0, Z], fixed: true, color: TIMBER,
      parts: [
        part.box([0.07, top, 0.07], { at: [0, top / 2, PANS[0].depth - Z - postAt] }),
        part.box([0.07, top, 0.07], { at: [0, top / 2, PANS[PANS.length - 1].depth - Z + postAt] }),
        part.box([0.16, 0.08, PANS[PANS.length - 1].depth - PANS[0].depth + 2 * postAt + 0.1], { at: [PR, top + 0.04, 0] }),
        ...PANS.flatMap((pan) => [
          part.cylinder(PR, 0.03, { at: [PR, PY, pan.depth - Z], rot: [90, 0, 0], color: IRON, visualOnly: true }),
          part.box([0.03, top - PY, 0.05], { at: [PR, (top + PY) / 2, pan.depth - Z], visualOnly: true }),
        ]),
        part.box([0.02, top - PY - 0.04, 0.02], { at: [PR + 0.04, (top + PY + 0.04) / 2, HOOK_DEPTH - Z], color: IRON, visualOnly: true }),
      ],
    });

    // A pan: an iron tray on a bail, riding on a slide. A weight set in it is pinned in place there.
    const hangPan = ({ name, depth, postSide, floor }: { name: string; depth: number; postSide: number; floor: number }): BodyRef => {
      const y = floor + 0.0175;
      const tray = r.body({
        name, at: [PAN_X, y, depth], mass: PAN_MASS, role: 'cargo', color: IRON, friction: 0.9,
        parts: [
          part.box([0.4, 0.035, 0.4]),
          part.box([0.4, 0.06, 0.02], { at: [0, 0.045, 0.19] }),
          part.box([0.4, 0.06, 0.02], { at: [0, 0.045, -0.19] }),
          part.box([0.02, 0.06, 0.36], { at: [0.19, 0.045, 0] }),
          part.box([0.02, 0.06, 0.36], { at: [-0.19, 0.045, 0] }),
          part.box([0.02, BAIL, 0.02], { at: [0, BAIL / 2, 0.19], visualOnly: true }),
          part.box([0.02, BAIL, 0.02], { at: [0, BAIL / 2, -0.19], visualOnly: true }),
          part.box([0.03, 0.03, 0.4], { at: [0, BAIL, 0], visualOnly: true }),
          // The guide that rides the post beside it, for the two outer pans.
          ...(postSide ? [part.box([0.11, 0.12, 0.05], { at: [0, 0.04, postSide * postAt], visualOnly: true })] : []),
        ],
      });
      r.slide(gantry, tray, { at: [PAN_X, y, depth], axis: [0, 1, 0], limits: [-1.4, 0.1], friction: 3 });
      for (const [end, dx] of [['back', -0.09], ['front', 0.09]] as const) {
        r.seat({ name: `${name} ${end}`, body: tray, at: [PAN_X + dx, y + 0.0175 + 0.051, depth], radius: 0.22, attach: 'weld' });
      }
      return tray;
    };

    // Each pan, its buffer, and its cable. The pan on two falls lands on its buffer with the leaf partway up, the
    // short single fall on its high one with the leaf in its outline, and the long ones' low buffers are below where
    // the leaf's stop leaves them. One fall: an eye on the tip, over its pulley, down to the pan. Two falls: from the
    // hook down round the block and back up, over its pulley, down to the pan.
    const overPulley = ({ depth }: { depth: number }): [BodyRef, Vec3][] => [[gantry, pulleyTop({ depth })], [gantry, [GX - PR, PY, depth]]];
    for (const pan of PANS) {
      const tray = hangPan({ name: `${pan.name} pan`, depth: pan.depth, postSide: pan.postSide, floor: floorOf({ pan }) });
      const bufferHeight = pan.name === variant.shortPan ? highBuffer({ pan }) : LOW_BUFFER;
      r.box({ name: `${pan.name} buffer`, at: [PAN_X, bufferHeight / 2, pan.depth], size: [0.3, bufferHeight, 0.3], fixed: true, color: TIMBER });
      const bail: [BodyRef, Vec3] = [tray, [PAN_X, floorOf({ pan }) + BAIL, pan.depth]];
      r.cable({
        name: `${pan.name} cable`,
        points: pan.name === TWO_FALL_PAN
          ? [[gantry, HOOK], ...blockPoints({ pan }).map((point): [BodyRef, Vec3] => [leaf, point]), ...overPulley({ depth: pan.depth }), bail]
          : [[leaf, eye({ pan })], ...overPulley({ depth: pan.depth }), bail],
      });
    }

    // The bench with the two weights.
    r.box({ name: 'bench', at: [1.65, 0.25, -1.5], size: [0.6, 0.5, 0.4], fixed: true, color: TIMBER });
    [1.5, 1.8].forEach((x, i) => r.body({
      name: `weight ${i + 1}`, at: [x, 0.551, -1.5], mass: WEIGHT, carry: true, friction: 0.9,
      parts: [part.cylinder(0.07, 0.1), part.cylinder(0.02, 0.03, { at: [0, 0.065, 0], visualOnly: true })],
    }));

    r.goal(r.outline(leaf, {
      at: [HX + trig.cos(rad(OUTLINE)) * tip, HY + trig.sin(rad(OUTLINE)) * tip, Z], rot: [0, 0, OUTLINE], angle: OUTLINE_ANGLE,
    }));
  },
});
