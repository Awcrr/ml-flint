//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drawing which way round the carried piece is: its ghost is inked along its creases as well as round its rim, so a
// still frame shows how each face of it lies (a key's bit up or down, a block on its side or end), not just its
// outline.

import * as THREE from 'three';
import type { PartDef } from '../core/types.ts';
import { OUTLINE_INK } from './style.ts';
import { creaseGeometry } from './shapes.ts';

/** How dark the creases are drawn: under the rim's full ink, so the outline still reads first. */
const CREASE_OPACITY = 0.8;
/** Faces meeting at more than this (degrees) make a crease; a curve drawn in facets does not. */
const CREASE_ANGLE = 30;

const creaseInk = new THREE.LineBasicMaterial({ color: OUTLINE_INK, transparent: true, opacity: CREASE_OPACITY });

/**
 * A part of the ghost's creases, to add to its mesh. A box is drawn with rounded edges, so its creases are drawn along
 * the middle of each rounding, a hair out: in front of the ghost's near faces, where its far ones hide them. Drawn
 * after the ghost.
 */
export function creasesOf(p: PartDef, mesh: THREE.Mesh): THREE.LineSegments {
  let edged = creaseGeometry(mesh.geometry);
  if (p.shape.kind === 'box') {
    // As shapes.ts rounds it: the middle of a rounding of radius r stands r (1 - 1/sqrt 2) in from the square edge.
    const r = Math.min(0.03, Math.min(...p.shape.size) * 0.25), inset = r * (1 - Math.SQRT1_2) - 0.0007;
    edged = new THREE.BoxGeometry(...(p.shape.size.map((v) => v - 2 * inset) as [number, number, number]));
  }
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(edged, CREASE_ANGLE), creaseInk);
  lines.raycast = () => {};
  lines.renderOrder = 2;
  return lines;
}
