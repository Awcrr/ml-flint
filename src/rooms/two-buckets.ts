//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two buckets: one windlass, two buckets, and no crank setting that holds both of them up.
//
// A windlass hangs from a beam over an open pit. Its crank turns one drum, and two ropes leave the drum in opposite
// directions, each over a pulley and down to a bucket, so a turn that hauls in one rope pays out the other: the two
// buckets work like a well's, one coming up as the other goes down, and while both hang they are 1.56 m up between
// them. At the start both hang halfway down the pit, 0.78 m up. One is empty (6 kg); the other is heaped with stones
// (12 kg). The crank is strong enough to lift the empty bucket alone, or the full one while the empty one goes down
// on the other rope and balances it, but not the full one alone. On each side wall, under the rim, an iron fork lies
// folded on a stone ledge; swung out on its pin, it reaches across its bucket's path.
//
// The full bucket is cranked up first, to the top of its travel, the empty one sinking to just off the floor; its
// fork goes out under it, and the crank goes back the other way. The full bucket settles on its fork and its rope
// goes slack, so the crank, freed of it, brings the empty bucket up alone, past its own ledge; that fork goes out,
// and a click back sets it down. The trap is the other order. The empty bucket looks the easy one, and it can be
// cranked up past its ledge and set down on its fork first, but then nothing balances the full one and the crank
// cannot lift it: the full bucket rises 15 cm, sinks back, pulling the empty one up off its fork, and the crank
// gives up and runs back to the end of its travel. A fork swung out too early stops its bucket under the ledge, and
// the crank gives up there. There is still no crank setting with both buckets up.
//
// Variants: which bucket is full, and how the ropes are wound on the drum. Wound over, both ropes leave the top of
// the drum and run level to the tops of their pulleys, and a left click hauls in the left rope; wound under, they
// leave from underneath it and slant up to the pulleys, and a left click hauls in the right one. So the answer is
// which fork goes out first (the full bucket's) and which way the crank turns first (the way that raises it):
//     v0  the left bucket full, the ropes over    3 left clicks, left fork, 6 right clicks, right fork, 1 left
//     v1  the right bucket full, the ropes over   3 right clicks, right fork, 6 left clicks, left fork, 1 right
//     v2  the left bucket full, the ropes under   3 right clicks, left fork, 6 left clicks, right fork, 1 right
// No variant's answer opens another: played on another variant, an answer either sets the empty bucket on its fork
// first, which leaves the full one on its rope near the floor, or swings a fork out over a bucket that is still low,
// the empty one or the full one, which stops that bucket under its ledge. Either way one bucket never reaches its
// fork. The last click needs no finding: once both forks are out under them, the buckets rest on them at
// every crank stop but the two ends. The goal, the notes, the parts and their counts are the same in all three.
// A player tells them apart by looking: the stones show over the full bucket's rim, and the ropes run level off the
// top of the drum or slant up from under it. Or by trying: a click shows which bucket comes up, and the empty bucket
// set on its fork first shows, undoably, that the crank cannot lift the full one alone.
//
// Every crank stop winds 0.25 m of rope, and the crank has seven, three either side of the start, from one bucket at
// the top of its travel to the other; the lower bucket then hangs 3 cm off the floor, so until the full bucket rests
// on its fork the empty one is always on the other rope. The forks sit halfway between the top two stops, so a bucket
// at the top always clears its fork, by 12.5 cm, and one click down always lands it. The crank's strength is 13 N m:
// the empty bucket alone, or the full one against the empty one, takes 9.4, and the full one alone 18.7. A bucket
// pulled up under a fork meets it with the square iron swivel its rope is tied to, 0.3 of a click past a stop, so
// the crank gives up cleanly and settles back on that stop. The forks swing on upright pins: a bucket's weight never
// loads a fork's motor, and a fork can stop a bucket but never scoop one up. Pulled from under a bucket, a slick fork
// lets it drop (the full one may ride it a few seconds towards the wall first). A fork weighs 6 kg: one of 2.5 kg
// leans on its pin under the full bucket, which slides off it sideways within a minute. The drum weighs 20 kg: with a
// crank this weak, one of 60 kg runs 0.4 of a click past its stop when a Shift click sends the full bucket down.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import { rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

type Side = -1 | 1; // left, right
interface Variant {
  /** The side of the bucket heaped with stones. */
  full: Side;
  /** How both ropes leave the drum: over its top, or from underneath it. */
  wound: 'over' | 'under';
}
const VARIANTS: Variant[] = [
  { full: -1, wound: 'over' }, // the left bucket full, the ropes over the top: a left click raises it
  { full: 1, wound: 'over' }, // the right bucket full, the ropes over the top: a right click raises it
  { full: -1, wound: 'under' }, // the left bucket full, the ropes from underneath: a right click raises it
];
/** Which way a click raises a bucket: +1 a left click, -1 a right one. Wound over, the top of the drum turns
 * towards the right on a left click and hauls in the left rope; wound under, its underside turns left and hauls in
 * the right one. */
const raises = ({ side, wound }: { side: Side; wound: Variant['wound'] }): 1 | -1 => ((side < 0) === (wound === 'over') ? 1 : -1);
const forkName = ({ side }: { side: Side }) => (side < 0 ? 'left fork' : 'right fork');

const STEP = 0.25; // rope wound in per click
const R = (2 * STEP) / Math.PI; // drum radius: a click is a quarter turn
const TOP = 6; // clicks from a bucket's lowest to the top of its travel: the crank's whole travel
const START = TOP / 2; // both buckets hang halfway up at the start
const LOW = 0.03; // the lower bucket hangs this far off the floor with the other at its top
const H = 0.36, RB = 0.14, RT = 0.17; // bucket height, bottom and top radius
const RISE = 0.12; // the bail's crown above the rim
const SWIVEL = 0.14; // the square iron swivel at the crown: wider than the fork's slot, whichever way the bucket turns
const BAIL = H / 2 + RISE + 0.02; // the top of the swivel, where the rope is tied, above the bucket's centre
const EMPTY = 6, FULL = 12; // kg
// The crank's strength, N m: more than an empty bucket or the difference of the two needs, less than a full one.
const CRANK = 13;
const BX = 0.6; // the buckets hang this far either side of the middle
const ZB = -1.4; // the plane the windlass and ropes work in
const LANE = 0.07; // the left rope runs this far in front of that plane, the right one this far behind
const WALL = 1.05; // the pit's side walls stand this far either side of the middle
const RIM = 1.6;
/** A bucket's bottom above the floor, hanging so many clicks up. */
const lift = ({ clicks }: { clicks: number }) => LOW + clicks * STEP;
const FORK_TOP = lift({ clicks: TOP - 0.5 }); // halfway between the top two stops
const FORK_T = 0.05; // the fork's thickness
const FORK_MASS = 6; // heavy enough to stand level under the full bucket
const FORK_Y = FORK_TOP - FORK_T / 2;
const GAP = 0.14; // between the fork's two prongs, centre to centre
const PIN = WALL - GAP - 0.03; // the fork's pin, this far from the middle
const PRONG = 0.47;
const RP = 0.08; // pulley radius
const YC = lift({ clicks: TOP }) + H / 2 + BAIL + 0.12; // pulley centre: the swivel at the top of travel stays 12 cm under it
const YA = YC + RP - R; // the axle: a rope wound over runs level from the top of the drum to the top of its pulley
const BEAM = 2.42;
/** The body's own up axis stands within `degrees` of vertical, whichever way it is turned about it. */
const upright = (body: BodyRef, degrees = 6): Check => (s) => rotate(s.rotation(body.id), [0, 1, 0])[1] >= trig.cos((degrees * Math.PI) / 180);
const STONE = '#d9c9ab', SHADE = '#bfae8e', DARK_STONE = '#8c7a66', IRON = '#5a5550', ROPE = '#8a6a44', WOOD = '#b98a55';
const RUBBLE = ['#9a958c', '#857f76', '#aca69c'];

/** Where a rope leaves the drum on its way to the top of its pulley, from the axle: over the top, or, wound under,
 * where the line from the pulley's top touches the drum's underside. */
function leaves({ side, wound }: { side: Side; wound: Variant['wound'] }): [number, number] {
  if (wound === 'over') return [0, R];
  // Mirror the top of the drum in the line from the axle to the pulley's top: the other tangent from that point.
  const pulleyTopX = side * (BX - RP), pulleyTopY = R;
  const scale = (2 * R * R) / (pulleyTopX * pulleyTopX + pulleyTopY * pulleyTopY);
  return [scale * pulleyTopX, scale * pulleyTopY - R];
}

export default defineRoom<Variant>({
  id: 'two-buckets',
  number: 28,
  title: 'Two buckets',
  group: 'Pulleys and winches',
  abilities: ['planning'],
  goal: 'Set both buckets on the iron forks at the ledges, as the outlines show.',
  notes: 'One windlass works both ropes, and it is not strong enough to lift the full bucket by itself. The iron forks swing out from the ledges on the pit walls.',
  palette: 'sunroom',
  size: [6.5, 3.2, 6.5],
  spawn: { at: [0.25, 2.15], look: [0, 1.1, ZB] },
  variants: VARIANTS,
  solution: ({ full, wound }): SolutionStep[] => {
    // The full bucket up first, while the empty one goes down on the other rope and balances it; its fork out under
    // it; then back the other way, which sets it down and brings the empty one up alone; its fork; one click back.
    const raisesFull = raises({ side: full, wound });
    return [
      { click: 'windlass', times: raisesFull * (TOP - START) },
      { click: forkName({ side: full }), times: 1 },
      { click: 'windlass', times: -raisesFull * TOP },
      { click: forkName({ side: -full as Side }), times: 1 },
      { click: 'windlass', times: raisesFull },
    ];
  },
  build(r, { full, wound }) {
    // The pit: two side walls and a back wall up to the rim, a low lip in front, a dark floor.
    const zFront = -0.3, zBack = -2.0, wallT = 0.3;
    const pit: PartDef[] = [
      part.box([2 * WALL, 0.004, zFront - zBack], { at: [0, 0.002, (zFront + zBack) / 2], color: DARK_STONE, visualOnly: true }),
      part.box([2 * (WALL + wallT), RIM, wallT], { at: [0, RIM / 2, zBack - wallT / 2], color: STONE }),
      // The pit's inner faces, in shadow.
      part.box([2 * WALL, RIM - 0.01, 0.006], { at: [0, (RIM - 0.01) / 2, zBack + 0.003], color: SHADE, visualOnly: true }),
      ...[-1, 1].map((side) => part.box([0.006, RIM - 0.01, zFront - zBack], { at: [side * (WALL - 0.003), (RIM - 0.01) / 2, (zFront + zBack) / 2], color: SHADE, visualOnly: true })),
      part.box([2 * WALL, 0.18, 0.1], { at: [0, 0.09, zFront - 0.05], color: STONE }),
      part.box([2 * WALL, 0.04, 0.16], { at: [0, 0.2, zFront - 0.05], color: DARK_STONE }),
      part.box([2 * (WALL + wallT) + 0.06, 0.06, wallT + 0.06], { at: [0, RIM + 0.03, zBack - wallT / 2], color: DARK_STONE }),
    ];
    for (const side of [-1, 1]) {
      // Each side wall and its coping stop against the back wall's rather than running on through them.
      const x = side * (WALL + wallT / 2);
      pit.push(
        part.box([wallT, RIM, zFront - zBack], { at: [x, RIM / 2, (zFront + zBack) / 2], color: STONE }),
        part.box([wallT + 0.06, 0.06, zFront - zBack], { at: [x, RIM + 0.03, (zFront + zBack) / 2 + 0.03], color: DARK_STONE }),
      );
      // The ledge the fork lies folded on: too narrow to catch a bucket.
      const z = ZB - side * LANE;
      const ledgeW = WALL - PIN + 0.02, ledgeTop = FORK_TOP - FORK_T - 0.006;
      pit.push(
        part.box([ledgeW, 0.09, PRONG + 0.16], { at: [side * (WALL - ledgeW / 2), ledgeTop - 0.045, z - GAP / 2 + PRONG / 2], color: DARK_STONE }),
        part.wedge([ledgeW, 0.16, PRONG + 0.06], { at: [side * (WALL - ledgeW / 2), ledgeTop - 0.17, z - GAP / 2 + PRONG / 2], rot: side > 0 ? [0, 0, 180] : [180, 0, 0], color: DARK_STONE, visualOnly: true }),
      );
    }
    // The frame: two posts on the walls, a beam across, hangers for the windlass and the two pulleys.
    for (const side of [-1, 1]) {
      pit.push(part.box([0.12, BEAM - RIM, 0.12], { at: [side * (WALL + wallT / 2), (BEAM + RIM) / 2, ZB], color: WOOD }));
      const px = side * (BX - RP), z = ZB - side * LANE;
      pit.push(
        part.cylinder(RP, 0.035, { at: [px, YC, z], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.cylinder(0.022, 0.1, { at: [px, YC, z], rot: [90, 0, 0], color: WOOD, visualOnly: true }),
        part.box([0.03, BEAM - YC, 0.015], { at: [px, (BEAM + YC) / 2, z - 0.035], color: IRON, visualOnly: true }),
        part.box([0.03, BEAM - YC, 0.015], { at: [px, (BEAM + YC) / 2, z + 0.035], color: IRON, visualOnly: true }),
      );
    }
    pit.push(part.box([2 * (WALL + wallT) + 0.1, 0.12, 0.14], { at: [0, BEAM + 0.06, ZB], color: WOOD }));
    for (const dz of [-0.2, 0.2]) {
      pit.push(
        part.box([0.09, BEAM - YA + 0.06, 0.04], { at: [0, (BEAM + YA - 0.06) / 2, ZB + dz], color: WOOD, visualOnly: true }),
        part.cylinder(0.06, 0.06, { at: [0, YA, ZB + dz], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      );
    }
    const frame = r.body({ name: 'pit', at: [0, 0, 0], fixed: true, parts: pit });

    // The windlass: one drum, the left rope wound on its front half and the right on its back half, a crank in front.
    // Not too heavy, so the weak crank can still stop it on a stop when the full bucket is coming down.
    const drum = r.body({
      name: 'windlass', at: [0, YA, ZB], role: 'worked', mass: 20,
      parts: [
        part.cylinder(0.035, 0.7, { at: [0, 0, 0.13], rot: [90, 0, 0], color: IRON }),
        part.cylinder(R, 0.11, { at: [0, 0, LANE], rot: [90, 0, 0], color: WOOD }),
        part.cylinder(R, 0.11, { at: [0, 0, -LANE], rot: [90, 0, 0], color: WOOD }),
        ...[-1, 0, 1].map((k) => part.cylinder(R + 0.035, 0.022, { at: [0, 0, k * 2 * LANE], rot: [90, 0, 0] })),
        part.cylinder(R + 0.006, 0.08, { at: [0, 0, LANE], rot: [90, 0, 0], color: ROPE, visualOnly: true }),
        part.cylinder(R + 0.006, 0.08, { at: [0, 0, -LANE], rot: [90, 0, 0], color: ROPE, visualOnly: true }),
        // Spokes on the front flange, so the turning shows.
        part.box([2 * R + 0.05, 0.03, 0.012], { at: [0, 0, 2 * LANE + 0.015], color: IRON, visualOnly: true }),
        part.box([0.03, 2 * R + 0.05, 0.012], { at: [0, 0, 2 * LANE + 0.015], color: IRON, visualOnly: true }),
      ],
    });
    // Three quarter turns either way from the start: from one bucket at the top to the other.
    const stops = Array.from({ length: TOP + 1 }, (_, index) => ((index - START) * Math.PI) / 2);
    const crank = r.hinge(frame, drum, {
      at: [0, YA, ZB], axis: [0, 0, -1], stops, start: START,
      stiffness: 400, damping: 200, maxForce: CRANK,
      handle: { name: 'windlass', at: [0, 0, 0.48], normal: [0, 0, 1] },
    });

    // The buckets, alike but for the stones heaped in the full one, each hanging halfway down the pit on its rope.
    const ring = (rad: number, y: number): Vec3[] => Array.from({ length: 12 }, (_, i) => [rad * trig.cos((i * Math.PI) / 6), y, rad * trig.sin((i * Math.PI) / 6)]);
    const bucket = (side: Side, name: string): BodyRef => {
      const x = side * BX, z = ZB - side * LANE, heaped = side === full;
      // The full bucket's stones, heaped above its rim and under the swivel: one big one in the middle, seven round it.
      const stones: PartDef[] = heaped
        ? [[0, 0.025, 0, 0.06], ...Array.from({ length: 7 }, (_, index): number[] => {
          const angle = (index * 2 * Math.PI) / 7 + 0.4;
          return [0.095 * trig.cos(angle), 0.006 + 0.007 * (index % 3), 0.095 * trig.sin(angle), 0.045 + 0.005 * (index % 2)];
        })].map(([stoneX, stoneY, stoneZ, radius], index) => part.ball(radius, { at: [stoneX, H / 2 + stoneY, stoneZ], color: RUBBLE[index % RUBBLE.length], visualOnly: true }))
        : [];
      const b = r.body({
        name, at: [x, lift({ clicks: START }) + H / 2, z], mass: heaped ? FULL : EMPTY, color: WOOD, friction: 0.2, linearDamping: 0.6, angularDamping: 2,
        parts: [
          part.hull([...ring(RB, -H / 2), ...ring(RT, H / 2)]),
          part.cylinder(RT - 0.018, 0.006, { at: [0, H / 2 - 0.001, 0], color: heaped ? RUBBLE[0] : '#4a3a2c', visualOnly: true }),
          ...stones,
          part.cylinder(RB + 0.012 + (RT - RB) * 0.2, 0.025, { at: [0, -H / 2 + 0.06, 0], color: IRON, visualOnly: true }),
          part.cylinder(RB + 0.012 + (RT - RB) * 0.8, 0.025, { at: [0, H / 2 - 0.06, 0], color: IRON, visualOnly: true }),
          // The bail: an iron hoop over the top.
          ...[-1, 1].map((s) => part.box([0.016, RISE + 0.03, 0.016], { at: [s * (RT + 0.01), H / 2 + (RISE - 0.03) / 2, 0], color: IRON, visualOnly: true })),
          part.box([2 * (RT + 0.01) + 0.016, 0.016, 0.016], { at: [0, H / 2 + RISE, 0], color: IRON, visualOnly: true }),
          // The swivel the rope is tied to: wider than the fork's slot, so pulled up under a fork it meets both prongs.
          part.box([SWIVEL, 0.04, SWIVEL], { at: [0, H / 2 + RISE, 0], color: IRON }),
        ],
      });
      // The rope: from the drum to the top of the pulley, round it and down to the bail, just taut with the bucket
      // hanging where it starts.
      const px = side * (BX - RP), c = Math.SQRT1_2, [leaveX, leaveY] = leaves({ side, wound });
      const points: [BodyRef, Vec3][] = [
        [frame, [leaveX, YA + leaveY, z]], [frame, [px, YC + RP, z]], [frame, [px + side * RP * c, YC + RP * c, z]],
        [frame, [x, YC, z]], [b, [x, lift({ clicks: START }) + H / 2 + BAIL, z]],
      ];
      const path = points.slice(1).reduce((n, [, p], i) => n + trig.hypot(...p.map((v, k) => v - points[i][1][k])), 0);
      r.cable({ name: `${name} rope`, points, length: path, drum: { joint: crank, radius: raises({ side, wound }) * R } });
      return b;
    };
    const left = bucket(-1, 'left bucket');
    const right = bucket(1, 'right bucket');

    // The forks: two prongs that straddle the rope, on an upright pin at the ledge's edge. Folded, they lie
    // along the ledge pointing forward; swung out, they reach across under the bucket.
    const fork = (side: Side, name: string) => {
      const z = ZB - side * LANE, pin: Vec3 = [side * PIN, FORK_Y, z - GAP / 2];
      const f = r.body({
        name, at: pin, role: 'worked', mass: FORK_MASS, friction: 0.1,
        parts: [
          part.cylinder(0.03, 0.08, {}),
          part.box([0.03, FORK_T, PRONG], { at: [0, 0, PRONG / 2] }),
          part.box([0.03, FORK_T, PRONG], { at: [side * GAP, 0, PRONG / 2] }),
          part.box([GAP + 0.03, FORK_T, 0.04], { at: [side * GAP / 2, 0, 0] }),
          // Turned-up tips, so a bucket let down fast cannot skid off the end.
          part.box([0.03, 0.03, 0.025], { at: [0, FORK_T / 2 + 0.015, PRONG - 0.0125] }),
          part.box([0.03, 0.03, 0.025], { at: [side * GAP, FORK_T / 2 + 0.015, PRONG - 0.0125] }),
        ],
      });
      r.hinge(frame, f, {
        at: pin, axis: [0, 1, 0], stops: [0, -side * Math.PI / 2], start: 0,
        stiffness: 150, damping: 45, maxForce: 8,
        handle: { name, at: [0, 0.04, 0], normal: [0, 1, 0] },
      });
    };
    fork(-1, 'left fork');
    fork(1, 'right fork');

    // A bucket hangs from one rope and may come to rest turned any way about its own axis, so its outline
    // judges only where it stands, and a separate check that it stands upright.
    r.goal(
      r.outline(left, { at: [-BX, FORK_TOP + H / 2, ZB + LANE], angle: 180 }), upright(left),
      r.outline(right, { at: [BX, FORK_TOP + H / 2, ZB - LANE], angle: 180 }), upright(right),
    );
  },
});
