//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Small vector and quaternion helpers, so the core needs no renderer.

import { trig } from './exact-math.ts';

export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number]; // x, y, z, w

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3): number => trig.hypot(a[0], a[1], a[2]);
export const normalize = (a: Vec3): Vec3 => {
  const l = length(a);
  return l > 0 ? scale(a, 1 / l) : [0, 0, 0];
};

export const IDENTITY: Quat = [0, 0, 0, 1];

/**
 * The turns quatFromEuler has worked out lately, by their angles: the page asks for a part's every frame (its box, the
 * carried piece's bounds), and exact sines take a microsecond where the engine's take 30 ns (see exact-math.ts).
 */
const turns = new Map<string, Quat>();

/** Euler angles in degrees, applied in X, then Y, then Z order (intrinsic XYZ, as three.js does). */
export function quatFromEuler(deg: Vec3 = [0, 0, 0]): Quat {
  // -0 apart from 0, as it can leave a -0 in the turn.
  const key = deg.map((d) => (Object.is(d, -0) ? '-0' : d)).join(' ');
  const known = turns.get(key);
  if (known) return [...known];
  const [x, y, z] = deg.map((d) => (d * Math.PI) / 360);
  const c1 = trig.cos(x), c2 = trig.cos(y), c3 = trig.cos(z);
  const s1 = trig.sin(x), s2 = trig.sin(y), s3 = trig.sin(z);
  const turn: Quat = [
    s1 * c2 * c3 + c1 * s2 * s3,
    c1 * s2 * c3 - s1 * c2 * s3,
    c1 * c2 * s3 + s1 * s2 * c3,
    c1 * c2 * c3 - s1 * s2 * s3,
  ];
  if (turns.size >= 4096) turns.clear();
  turns.set(key, turn);
  return [...turn];
}

/**
 * Euler angles (degrees, X then Y then Z, as a body's rot) of a turn: quatFromEuler's inverse, each angle to 1e-4 of a
 * degree so that a square turn reads as whole degrees.
 */
export function eulerOf({ turn }: { turn: Quat }): Vec3 {
  const [x, y, z, w] = turn;
  const m11 = 1 - 2 * (y * y + z * z), m12 = 2 * (x * y - z * w), m13 = 2 * (x * z + y * w);
  const m22 = 1 - 2 * (x * x + z * z), m23 = 2 * (y * z - x * w), m32 = 2 * (y * z + x * w), m33 = 1 - 2 * (x * x + y * y);
  const about = trig.asin(Math.max(-1, Math.min(1, m13)));
  const [first, last] = Math.abs(m13) < 0.9999999 ? [trig.atan2(-m23, m33), trig.atan2(-m12, m11)] : [trig.atan2(m32, m22), 0];
  return [first, about, last].map((radians) => Math.round((radians * 180) / Math.PI * 1e4) / 1e4 + 0) as Vec3;
}

export function quatAxisAngle(axis: Vec3, angle: number): Quat {
  const [x, y, z] = normalize(axis);
  const s = trig.sin(angle / 2);
  return [x * s, y * s, z * s, trig.cos(angle / 2)];
}

export function quatMul(a: Quat, b: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

export const quatConj = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];

export function rotate(q: Quat, v: Vec3): Vec3 {
  const p: Quat = [v[0], v[1], v[2], 0];
  const r = quatMul(quatMul(q, p), quatConj(q));
  return [r[0], r[1], r[2]];
}

/** Signed rotation of `q` about `axis` (the twist part of a swing-twist split). */
export function twistAngle(q: Quat, axis: Vec3): number {
  const a = normalize(axis);
  const proj = dot([q[0], q[1], q[2]], a);
  let angle = 2 * trig.atan2(proj, q[3]);
  if (angle > Math.PI) angle -= 2 * Math.PI;
  if (angle < -Math.PI) angle += 2 * Math.PI;
  return angle;
}

/** Angle between two orientations, in radians. */
export function quatAngle(a: Quat, b: Quat): number {
  const d = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]);
  return 2 * trig.acos(Math.min(1, d));
}

export const deg = (d: number): number => (d * Math.PI) / 180;

/** Evenly spaced stops from `from` to `to` inclusive. */
export function steps(from: number, to: number, count: number): number[] {
  if (count < 2) return [from];
  return Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));
}

/**
 * A cable's path through its points, `over` marking those it passes over only where it would otherwise run beneath
 * them: an edge lying level across the cable (a ramp's head, a sill). Such a point bends the cable over it, at its
 * height, where the cable's straight run between its neighbours passes it seen from above, while that run passes
 * under it there; otherwise it lies on that run, which it neither lengthens nor bends, so it pulls on nothing. It
 * lies strictly between its neighbours, so neither strand is ever of no length.
 */
export function overEdges(path: Vec3[], over: boolean[]): Vec3[] {
  const out = path.slice();
  for (let i = 1; i + 1 < path.length; i++) {
    if (!over[i]) continue;
    const a = out[i - 1], b = path[i + 1], p = path[i], d = sub(b, a);
    const level = d[0] * d[0] + d[2] * d[2];
    const t = level > 1e-12 ? ((p[0] - a[0]) * d[0] + (p[2] - a[2]) * d[2]) / level : 0.5;
    const on = add(a, scale(d, Math.max(0.01, Math.min(0.99, t))));
    out[i] = t > 0 && t < 1 && p[1] > on[1] ? [on[0], p[1], on[2]] : on;
  }
  return out;
}
