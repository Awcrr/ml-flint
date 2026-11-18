//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What playing a room and watching one share: the renderer in the page, and the camera and controls, kept to the
// window's size.

import * as THREE from 'three';
import type { Sim } from '../core/sim.ts';
import type { RoomDesc } from '../core/types.ts';
import type { View } from '../view/scene.ts';
import { Player } from './player.ts';

export function stage(desc: RoomDesc, view: View, sim: () => Sim): { renderer: THREE.WebGLRenderer; player: Player } {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const app = document.getElementById('app')!;
  // The loading screen (index.html) goes once there is a room to draw.
  app.querySelector('.loading')?.remove();
  app.appendChild(renderer.domElement);
  const player = new Player(renderer.domElement, desc, view, sim);
  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    player.camera.aspect = window.innerWidth / window.innerHeight;
    player.camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize);
  resize();
  return { renderer, player };
}
