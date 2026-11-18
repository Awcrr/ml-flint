//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Faces that share a plane fight over the depth buffer and tear as the view moves. Room files build bodies from
// parts that sit flush (a strip along a case's edge, a lid level with a frame, a board against the wainscot), so
// wherever a part's face lies on a larger part's face, the smaller part is drawn a hair in front of it.

import * as THREE from 'three';

/** Faces nearer than this, in metres, are one plane. */
const FLUSH = 0.0005;

/**
 * Draw a material `layer` layers nearer, or farther below zero. Each is 1/16 of a pixel's worth of slope and four
 * depth steps: far more than rounding, far less than anything seen through.
 */
export function setLayer(mat: THREE.Material, layer: number): void {
  mat.polygonOffset = layer !== 0;
  mat.polygonOffsetFactor = -layer / 16;
  mat.polygonOffsetUnits = -4 * layer;
}

/**
 * Lift each part a layer above every larger part, or room mesh, that it lies flush against. Bodies must stand where
 * they start.
 */
export function layerFlushFaces(room: THREE.Object3D[], parts: THREE.Mesh[]): void {
  const box = (m: THREE.Mesh) => (m.geometry.boundingBox ?? (m.geometry.computeBoundingBox(), m.geometry.boundingBox!));
  const volume = (m: THREE.Mesh) => {
    const s = box(m).getSize(new THREE.Vector3()).multiply(m.getWorldScale(new THREE.Vector3()));
    return Math.max(s.x, 1e-3) * Math.max(s.y, 1e-3) * Math.max(s.z, 1e-3);
  };
  interface Placed { m: THREE.Mesh; layer: number; world: THREE.Box3; inverse: THREE.Matrix4 }
  const place = (m: THREE.Mesh, layer: number): Placed =>
    ({ m, layer, world: box(m).clone().applyMatrix4(m.matrixWorld).expandByScalar(FLUSH), inverse: m.matrixWorld.clone().invert() });
  const placed: Placed[] = [];
  // Not a mesh drawing many pieces at once (the interior walls', see walls.ts): its pieces stand in for it.
  for (const o of room) o.traverse((m) => { if ((m as THREE.Mesh).isMesh && !m.userData.outline && !m.userData.merged) placed.push(place(m as THREE.Mesh, 0)); });
  const order = parts.map((m) => ({ m, v: volume(m) })).sort((a, b) => b.v - a.v);
  for (const { m } of order) {
    const self = place(m, 0);
    for (const p of placed) if (p.layer >= self.layer && p.world.intersectsBox(self.world) && flush(p, m)) self.layer = p.layer + 1;
    placed.push(self);
    if (!self.layer) continue;
    m.material = (m.material as THREE.Material).clone();
    setLayer(m.material, self.layer);
  }

  /** Does a face of `a`'s box lie on the same face of `b`'s, seen in `a`'s frame, over some area? */
  function flush(a: Placed, b: THREE.Mesh): boolean {
    const A = box(a.m);
    const B = box(b).clone().applyMatrix4(a.inverse.clone().multiply(b.matrixWorld));
    if (!A.clone().expandByScalar(FLUSH).intersectsBox(B)) return false;
    const axes = ['x', 'y', 'z'] as const;
    return axes.some((k) => {
      const across = axes.filter((j) => j !== k).every((j) => Math.min(A.max[j], B.max[j]) - Math.max(A.min[j], B.min[j]) > FLUSH);
      return across && (Math.abs(A.max[k] - B.max[k]) < FLUSH || Math.abs(A.min[k] - B.min[k]) < FLUSH);
    });
  }
}
