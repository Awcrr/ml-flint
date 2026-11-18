//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The points and boxes that bound a body's shapes: for placement, for checking where a room puts things, and for the
// view's rug.

import { add, quatFromEuler, rotate, scale, type Vec3 } from './math.ts';
import { trig } from './exact-math.ts';
import { solidOf } from './gearing.ts';
import type { BodyDef, Shape } from './types.ts';

/** Corner points of a wedge: a ramp falling from full height at -X to nothing at +X. */
export function wedgePoints(size: Vec3): Vec3[] {
  const [hx, hy, hz] = size.map((v) => v / 2);
  return [
    [-hx, -hy, -hz], [hx, -hy, -hz], [-hx, hy, -hz],
    [-hx, -hy, hz], [hx, -hy, hz], [-hx, hy, hz],
  ];
}

/**
 * The sixteen points round a unit circle a round shape's bounds sample, as [cos, sin], worked out once: the page asks
 * for parts' bounds every frame, and exact sines are slow (see exact-math.ts).
 */
const RIM = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  return [trig.cos(a), trig.sin(a)] as const;
});

/** Points that bound a shape, for placement and for the view's rug: corners, or a sampling of a round outline. */
export function boundPoints(shape: Shape): Vec3[] {
  const corners = (h: Vec3): Vec3[] => {
    const out: Vec3[] = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) out.push([sx * h[0], sy * h[1], sz * h[2]]);
    return out;
  };
  switch (shape.kind) {
    case 'box': return corners(scale(shape.size, 0.5));
    case 'wedge': return wedgePoints(shape.size);
    case 'hull': return shape.points;
    case 'ball': return corners([shape.radius, shape.radius, shape.radius]);
    case 'cylinder': case 'gear': {
      const out: Vec3[] = [];
      for (const [cosine, sine] of RIM) {
        for (const y of [-shape.height / 2, shape.height / 2]) out.push([cosine * shape.radius, y, sine * shape.radius]);
      }
      return out;
    }
    case 'bevel': case 'worm': case 'rack': return boundPoints(solidOf(shape));
  }
}

/** A body's axis-aligned bounds in world coordinates at its build pose. */
export function buildBounds(def: BodyDef): { min: Vec3; max: Vec3 } {
  const q = quatFromEuler(def.rot);
  const pts = def.parts.filter((p) => !p.visualOnly).flatMap((p) => {
    const pq = quatFromEuler(p.rot);
    return boundPoints(p.shape).map((v) => add(def.at, rotate(q, add(p.at, rotate(pq, v)))));
  });
  if (pts.length === 0) return { min: def.at, max: def.at };
  return {
    min: [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]))) as Vec3,
    max: [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i]))) as Vec3,
  };
}
