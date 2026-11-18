//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Three legs: three columns stand a plate in an outline tilted two ways.
//
// Three pedestals stand in a triangle, two near ones a metre apart and a back one 0.9 m behind their middle. Each has a
// socket on top that holds a column upright. Five square columns wait on a bench, 0.40, 0.48, 0.48, 0.56 and 0.64 m
// tall, and a broad plate with a grippy underside lies on a rack by the wall. Set down over the pedestals, the plate
// drops onto whatever tops stand there and settles in the plane they make. Its ghost hangs low at one corner and high
// at the opposite one; in v0, low at the front left and high at the back right: the plane of the 0.40 m column at the
// near left, the 0.56 m at the near right and the 0.64 m at the back. The back column alone sets the front-to-back tilt
// and the two near ones the side-to-side tilt, but the player first sees the ghost side-on, where the front-to-back
// tilt shows and the side-to-side one hardly does. Two equal 0.48 m columns in front with the 0.64 m behind match that
// view exactly, and leave the plate level from side to side, under the ghost's raised right edge. Heights step by 8 cm,
// so any one wrong column tilts the plate about five degrees or more off the ghost.
//
// Variants: which corner the ghost hangs low at, and so which column stands on which pedestal. The columns, the
// pedestals and the plate are the same in all three.
//   v0: low at the front left, high at the back right: 0.40 m near left, 0.56 m near right, 0.64 m back.
//   v1: low at the front right, high at the back left: 0.56 m near left, 0.40 m near right, 0.64 m back.
//   v2: low at the back right, high at the front left: 0.64 m near left, a 0.48 m near right, the other 0.48 m
//       at the back.
// From where the player starts, the near pedestals on the left and the back one on the right, v0's and v1's
// ghosts rise alike to the back, the back column's top 16 cm above the middle of the near pair's, and in both the
// two 0.48 m columns in front are the trap; v2's falls, the back top 8 cm below, which 0.64 and 0.48 m in front
// fit either way round. The side-to-side tilt shows there only in how much of the ghost's top is seen (v0's is
// nearly edge on, v1's and v2's face the player); from the front it is plain which side is low. No answer is one
// column from another: v1 swaps v0's near pair, and v2 has another column than either on every pedestal. Played
// on another variant, an answer leaves the plate 15 to 23.5 degrees off its ghost. A player tells the variants
// apart by looking at the ghost: from the start, whether it rises towards the back or falls; from the front,
// which side is low.
//
// Columns lock upright in their sockets, so the plate rests on three rigid tops. It touches each on the
// corner nearest the plate's low corner, and the ghost is worked out from those three corners. Set down anywhere
// over the pedestals, the plate is laid there level just above the tallest column and falls onto the tops,
// so its tilt comes from the columns, never from the hand: it settles within a degree of the ghost, which
// allows 2.5 degrees, while the nearest wrong set of columns is about 5 degrees off. The plate lies flat on a rack
// rather than leaning on the wall, because a carried piece keeps the attitude it was picked up in. The
// pedestals stand high enough that a column on the floor cannot reach the plate: the ghost's low corner is
// 0.66 m up in v0 and v1 and 0.67 m in v2.

import { defineRoom, part } from '../core/builder.ts';
import { cross, normalize, quatAxisAngle, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const F = 0.3; // the pedestals' tops, where the columns stand
const W = 0.1; // column width
const XL = -0.5, XR = 0.5, ZN = 0.45; // the near pedestals
const ZB = ZN - 0.9; // the back pedestal, behind their middle
const PLATE = 1.3, PT = 0.04;
const PZ = ZN - 0.45; // where the plate is laid, half way between the rows
const DROP_Y = F + 0.64 + PT / 2 + 0.006; // just clear of the tallest column
// The bench, across the far side of the room, and the columns on it in no particular order.
const BENCH_X = -2.6, BENCH_Z = 1.6, BENCH_Y = 0.45;
const COLUMNS: [string, number][] = [
  ['column 48', 0.48], ['column 64', 0.64], ['column 40', 0.40], ['column 56', 0.56], ['other column 48', 0.48],
];
// The plate's rack, against the far wall.
const RACK_X = -2.7, RACK_Z = -2.2, RACK_Y = 0.3;

/** A version of the room: the column the ghost's plane stands on at each pedestal, by name. */
interface Variant { left: string; right: string; back: string }
const VARIANTS: Variant[] = [
  { left: 'column 40', right: 'column 56', back: 'column 64' }, // low at the front left
  { left: 'column 56', right: 'column 40', back: 'column 64' }, // low at the front right
  { left: 'column 64', right: 'column 48', back: 'other column 48' }, // low at the back right
];
const height = (name: string) => COLUMNS.find(([columnName]) => columnName === name)![1];

/** The rotation that tilts a level plate's top onto `n` without turning it, as XYZ Euler degrees. */
function tiltOnto(n: Vec3): Vec3 {
  const [x, y, z, w] = quatAxisAngle(cross([0, 1, 0], n), trig.acos(n[1]));
  const m11 = 1 - 2 * (y * y + z * z), m12 = 2 * (x * y - z * w), m13 = 2 * (x * z + y * w);
  const m23 = 2 * (y * z - x * w), m33 = 1 - 2 * (x * x + y * y);
  const d = 180 / Math.PI;
  return [trig.atan2(-m23, m33) * d, trig.asin(Math.max(-1, Math.min(1, m13))) * d, trig.atan2(-m12, m11) * d];
}

/**
 * The ghost: the plate on the three columns' tops, each touched on its corner nearest the plate's low corner (in v0,
 * the front-left corners of the 0.40 m near left, the 0.56 m near right and the 0.64 m back). Its centre, where the
 * plate is laid, and its tilt.
 */
function ghost({ left, right, back }: Variant): { at: Vec3; normal: Vec3 } {
  const [leftHeight, rightHeight, backHeight] = [height(left), height(right), height(back)];
  // Towards the low side: left if the right column is the taller, front if the back one stands above the near pair.
  const lowSideX = rightHeight > leftHeight ? -1 : 1, lowSideZ = backHeight > (leftHeight + rightHeight) / 2 ? 1 : -1;
  const corner = ({ x, h, z }: { x: number; h: number; z: number }): Vec3 =>
    [x + lowSideX * W / 2, F + h, z + lowSideZ * W / 2];
  const leftCorner = corner({ x: XL, h: leftHeight, z: ZN });
  const rightCorner = corner({ x: XR, h: rightHeight, z: ZN });
  const backCorner = corner({ x: 0, h: backHeight, z: ZB });
  const normal = normalize(cross(sub(rightCorner, leftCorner), sub(backCorner, leftCorner)));
  const planeY = ({ x, z }: { x: number; z: number }) =>
    leftCorner[1] - (normal[0] * (x - leftCorner[0]) + normal[2] * (z - leftCorner[2])) / normal[1];
  return { at: [0, planeY({ x: 0, z: PZ }) + PT / 2 / normal[1], PZ], normal };
}

export default defineRoom<Variant>({
  id: 'three-legs',
  number: 22,
  title: 'Three legs',
  group: 'Building and stacking',
  abilities: ['spatial-cognition', 'quantitative-reasoning'],
  goal: 'Rest the plate in its outline on three columns.',
  notes: 'The socket on each pedestal holds one column upright. Set down over the pedestals, the plate settles on the column tops.',
  palette: 'meadow',
  size: [7, 3, 6],
  spawn: { at: [2.3, -0.2], look: [0, 0.75, -0.05] },
  variants: VARIANTS,
  solution: ({ left, right, back }) => [
    { take: left }, { put: left, on: 'left pedestal' },
    { take: right }, { put: right, on: 'right pedestal' },
    { take: back }, { put: back, on: 'back pedestal' },
    { take: 'plate' }, { put: 'plate', at: [0, DROP_Y, PZ] }, // aimed at where it settles over the pedestals
  ],
  build(r, variant) {
    // The bench, and the columns standing on it. A column's origin is at its foot, so any socket takes any column.
    const len = 1.3, depth = 0.42, top = 0.05;
    const legs = [-1, 1].flatMap((sx) => [-1, 1].map((sz) =>
      part.box([0.06, BENCH_Y - top, 0.06], { at: [sx * (depth / 2 - 0.05), (BENCH_Y - top) / 2, sz * (len / 2 - 0.06)] })));
    r.body({
      at: [BENCH_X, 0, BENCH_Z], fixed: true,
      parts: [part.box([depth, top, len], { at: [0, BENCH_Y - top / 2, 0] }), ...legs],
    });
    const columns = COLUMNS.map(([name, h], i) =>
      r.body({
        name, at: [BENCH_X, BENCH_Y + 0.002, BENCH_Z - 0.5 + i * 0.25], carry: true, mass: 1.2, friction: 0.9,
        parts: [part.box([W, h, W], { at: [0, h / 2, 0] })],
      }));

    // The pedestals: a foot, a shaft and a cap, with a collar round the socket 1 cm clear of a column. A socket
    // takes only a column.
    const pedestal = (name: string, x: number, z: number) => {
      const gap = W / 2 + 0.01, wall = 0.03, ch = 0.05;
      const parts = [
        part.box([0.34, 0.06, 0.34], { at: [0, 0.03, 0] }),
        part.box([0.24, F - 0.1, 0.24], { at: [0, (F - 0.1) / 2 + 0.06, 0] }),
        part.box([0.3, 0.04, 0.3], { at: [0, F - 0.02, 0] }),
      ];
      for (const s of [-1, 1]) {
        parts.push(part.box([wall, ch, 2 * (gap + wall)], { at: [s * (gap + wall / 2), F + ch / 2, 0] }));
        parts.push(part.box([2 * gap, ch, wall], { at: [0, F + ch / 2, s * (gap + wall / 2)] }));
      }
      r.body({ name, at: [x, 0, z], fixed: true, parts });
      r.seat({ name: `${name} socket`, at: [x, F, z], attach: 'weld', radius: 0.15, accepts: columns });
    };
    pedestal('left pedestal', XL, ZN);
    pedestal('right pedestal', XR, ZN);
    pedestal('back pedestal', 0, ZB);

    // The plate on its rack: two trestles by the far wall. A dark rubber skin shows its grippy underside.
    r.body({
      at: [RACK_X, 0, RACK_Z], fixed: true,
      parts: [-1, 1].flatMap((s) => [
        part.box([0.9, 0.05, 0.1], { at: [0, RACK_Y - 0.025, s * 0.45] }),
        part.box([0.07, RACK_Y - 0.05, 0.07], { at: [-0.36, (RACK_Y - 0.05) / 2, s * 0.45] }),
        part.box([0.07, RACK_Y - 0.05, 0.07], { at: [0.36, (RACK_Y - 0.05) / 2, s * 0.45] }),
      ]),
    });
    const plate = r.body({
      name: 'plate', at: [RACK_X, RACK_Y + PT / 2 + 0.002, RACK_Z], mass: 4, friction: 1.2, carry: true,
      linearDamping: 0.3, angularDamping: 0.6,
      parts: [
        part.box([PLATE, PT, PLATE], { color: '#d8b07a' }),
        part.box([PLATE + 0.004, 0.014, PLATE + 0.004], { at: [0, -PT / 2 + 0.0065, 0], color: '#4a4140', visualOnly: true }),
      ],
    });
    r.seat({ name: 'over the pedestals', at: [0, DROP_Y, PZ], radius: 1.0, accepts: [plate] });

    const { at, normal } = ghost(variant);
    r.goal(r.outline(plate, { at, rot: tiltOnto(normal), vertical: 0.025, angle: 2.5 }));
  },
});
