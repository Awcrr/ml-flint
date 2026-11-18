//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Handles: small physical grips drawn on every part a player works. The shape says how the part moves,
// never what moving it achieves.

import * as THREE from 'three';
import type { HandleDef } from '../core/types.ts';
import { CONTACT_OUTLINE, outlineOf } from './style.ts';

export function buildHandle(h: HandleDef, material: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, x: number, y: number, z: number, rz = 0, rx = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    m.add(outlineOf(m, CONTACT_OUTLINE));
    m.userData.handle = h.id;
    g.add(m);
  };
  const rod = (r: number, len: number) => new THREE.CylinderGeometry(r, r, len, 14);
  switch (h.look) {
    case 'slide': // a T-handle
      add(rod(0.016, 0.07), 0, 0.035, 0);
      add(rod(0.02, 0.17), 0, 0.075, 0, Math.PI / 2);
      break;
    case 'lift': // a bar on two posts
      add(rod(0.014, 0.06), -0.08, 0.03, 0);
      add(rod(0.014, 0.06), 0.08, 0.03, 0);
      add(rod(0.019, 0.2), 0, 0.064, 0, Math.PI / 2);
      break;
    case 'crank': // a hub, an arm and a knob
      add(rod(0.05, 0.03), 0, 0.015, 0);
      add(new THREE.BoxGeometry(0.15, 0.026, 0.034), 0.07, 0.036, 0);
      add(rod(0.019, 0.08), 0.135, 0.085, 0);
      break;
    case 'grip': // a rail along an edge
      add(rod(0.013, 0.05), -0.11, 0.025, 0);
      add(rod(0.013, 0.05), 0.11, 0.025, 0);
      add(rod(0.018, 0.27), 0, 0.055, 0, Math.PI / 2);
      break;
  }
  g.position.set(...h.at);
  const up = new THREE.Vector3(...h.normal).normalize();
  const bar = h.along && new THREE.Vector3(...h.along).projectOnPlane(up);
  if (bar && bar.lengthSq() > 1e-8) {
    // The bar (the handle's x axis) along `along`, square to the normal.
    bar.normalize();
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(bar, up, new THREE.Vector3().crossVectors(bar, up)));
  } else {
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
  }
  return g;
}
