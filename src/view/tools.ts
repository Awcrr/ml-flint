//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The carried tool, drawn in the player's hand: from the hand toward what the crosshair is on, where a stroke would
// start from there (see core/tools.ts), in its own colours, so a person sees they hold it and where it points. A tool
// made of pieces is drawn as one, each piece seated on it where it sits on it (see Sim.joinedTo). Out on a stroke it is
// drawn where it is in the room instead, as any body is.

import * as THREE from 'three';
import { add, quatMul, rotate, type Quat, type Vec3 } from '../core/math.ts';
import type { RoomDesc } from '../core/types.ts';

export interface HeldTool {
  group: THREE.Group;
  /**
   * Draw the tool `id` in the hand at `pose`, with what is seated on it (`seated`, each piece where it sits in the
   * tool's frame), or nothing; lit up red while `flash`.
   */
  show(o: { id: string | null; pose: { at: Vec3; rot: Quat } | null; flash: boolean; seated: { id: string; at: Vec3; rot: Quat }[] }): void;
}

/**
 * A copy of each tool in the room, and of each piece once it is seated on one, from `meshes` (its parts as the room
 * draws them), none of it in the way of a click.
 */
export function buildHeldTool(desc: RoomDesc, meshes: (body: string) => THREE.Mesh[]): HeldTool {
  const group = new THREE.Group();
  const copies = new Map<string, THREE.Group>();
  const copyOf = (body: string): THREE.Group => {
    const made = copies.get(body);
    if (made) return made;
    const copy = new THREE.Group();
    for (const m of meshes(body)) {
      m.traverse((o) => { o.raycast = () => {}; });
      copy.add(m);
    }
    copy.visible = false;
    group.add(copy);
    copies.set(body, copy);
    return copy;
  };
  for (const b of desc.bodies) if (b.tool) copyOf(b.id);
  const red = new THREE.Color('#c0202c');
  return {
    group,
    show({ id, pose, flash, seated }) {
      // Where each copy is drawn: the tool's at the pose, and each piece seated on it where it sits on it.
      const drawn = new Map<string, { at: Vec3; rot: Quat }>();
      if (id !== null && pose !== null) {
        drawn.set(id, pose);
        for (const piece of seated) {
          copyOf(piece.id);
          drawn.set(piece.id, { at: add(pose.at, rotate(pose.rot, piece.at)), rot: quatMul(pose.rot, piece.rot) });
        }
      }
      for (const [body, copy] of copies) {
        const place = drawn.get(body);
        copy.visible = place !== undefined;
        if (!place) continue;
        copy.position.set(...place.at);
        copy.quaternion.set(...place.rot);
        copy.traverse((o) => {
          const mat = (o as THREE.Mesh).material as THREE.MeshToonMaterial | undefined;
          if (o.userData.outline || !mat?.emissive) return;
          if (flash) mat.emissive.copy(red).multiplyScalar(0.6);
          else mat.emissive.setRGB(0, 0, 0);
        });
      }
    },
  };
}
