//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Geometry for each shape a room can use.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Shape } from '../core/types.ts';
import { wedgePoints } from '../core/sim.ts';
import { gearingGeometry, recess } from './gearing.ts';

/**
 * The longest a triangle's edge is drawn (metres). A broad flat face drawn as two long triangles, cut off close by the
 * camera, has its depth worked out too coarsely, and what lies a little in front of or behind it shows through.
 */
const TILE = 0.5;
/** A box thinner than this (metres) is drawn square: rounded, its edges would be slivers too thin to be drawn true. */
const SQUARE = 0.01;
const tiles = new TessellateModifier(TILE, 24);

export function geometryOf(shape: Shape): THREE.BufferGeometry {
  switch (shape.kind) {
    case 'box': {
      const [w, h, d] = shape.size;
      const r = Math.min(0.03, Math.min(w, h, d) * 0.25);
      return tiled(Math.min(w, h, d) < SQUARE ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 3, r));
    }
    case 'ball':
      return new THREE.SphereGeometry(shape.radius, 28, 18);
    case 'cylinder':
      return new THREE.CylinderGeometry(shape.radius, shape.radius, shape.height, 32);
    case 'wedge':
      return tiled(convex(wedgePoints(shape.size)));
    case 'hull':
      return tiled(convex(shape.points));
    case 'gear': {
      const { radius, height, teeth } = shape;
      // The teeth run into the disc: its faces stand a hair back from theirs, or the two fight where they overlap.
      const parts: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(radius * 0.9, radius * 0.9, height - 2 * recess(height), 40)];
      const toothW = ((2 * Math.PI * radius) / teeth) * 0.5;
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        const t = new THREE.BoxGeometry(radius * 0.22, height, toothW);
        t.rotateY(-a);
        t.translate(Math.cos(a) * radius * 0.92, 0, Math.sin(a) * radius * 0.92);
        parts.push(t.toNonIndexed());
      }
      parts[0] = parts[0].toNonIndexed();
      return mergeGeometries(parts)!;
    }
    case 'bevel': case 'worm': case 'rack':
      return gearingGeometry(shape);
  }
}

function convex(points: [number, number, number][]): THREE.BufferGeometry {
  return new ConvexGeometry(points.map((p) => new THREE.Vector3(...p)));
}

/**
 * Cut into triangles no longer than TILE, where any is longer; most parts are left as they are. The shape as it was
 * is kept in `userData.plain`, for finding its creases: cut, its flat faces' slivers can read as edges.
 */
function tiled(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  geometry.computeBoundingBox();
  const size = geometry.boundingBox!.getSize(new THREE.Vector3());
  if (Math.max(size.x, size.y, size.z) <= TILE) return geometry;
  const cut = tiles.modify(geometry);
  cut.userData.plain = geometry;
  return cut;
}

/** The geometry to find a part's creases on: as it was before it was cut into tiles. */
export const creaseGeometry = (geometry: THREE.BufferGeometry): THREE.BufferGeometry => geometry.userData.plain ?? geometry;

/**
 * A coil spring filling a cylinder `height` tall about its centre: seven turns of wire between two flat end rings,
 * the wire thicker for a stiffer spring (as the fourth root of its stiffness, N/m), so springs side by side are told
 * apart.
 */
export function coilGeometry(radius: number, height: number, stiffness: number): THREE.BufferGeometry {
  const wire = Math.min(0.25 * radius, Math.max(0.05 * radius, 0.0045 * (stiffness / 100) ** 0.25));
  const ring = Math.min(1.5 * wire, height / 8), turns = 7, n = turns * 24, r = radius - wire;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(new THREE.Vector3(Math.cos(t * turns * 2 * Math.PI) * r, -height / 2 + ring + t * (height - 2 * ring), Math.sin(t * turns * 2 * Math.PI) * r));
  }
  const parts = [
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 6, false),
    new THREE.CylinderGeometry(radius, radius, ring, 24).translate(0, -height / 2 + ring / 2, 0),
    new THREE.CylinderGeometry(radius, radius, ring, 24).translate(0, height / 2 - ring / 2, 0),
  ].map((g) => g.toNonIndexed());
  return mergeGeometries(parts)!;
}
