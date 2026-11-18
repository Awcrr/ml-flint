//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Palettes, the toon ramp and outlines: the look every room shares.

import * as THREE from 'three';
import { setLayer } from './layers.ts';

export interface Palette {
  id: string;
  floor: string;
  wall: string;
  trim: string;
  /** Parts that never move. */
  fixed: string;
  /** Parts the player works by clicking. */
  worked: string;
  /** Heavy loose parts the player cannot pick up. */
  cargo: string;
  /**
   * The goal colour: outlines, painted zones, lit targets, a goal bulb's ring, and dressing a room gives it (`color:
   * 'goal'`) to mark a goal; and one of the balloons.
   */
  goal: string;
  accents: string[];
  light: string;
  ambient: number;
}

/** Warm, bright rooms: a quiet shell, saturated working parts, one goal colour. */
export const PALETTES: Palette[] = [
  { id: 'meadow', floor: '#a8825a', wall: '#f6efdd', trim: '#a98f6d', fixed: '#d8cfbc', worked: '#4fb0a5', cargo: '#b6c2c9', goal: '#f2a03d', accents: ['#e5674f', '#4fb0a5', '#f0c04a', '#7a9bd8', '#c185c8', '#8fbf5f'], light: '#fff6e0', ambient: 0.42 },
  { id: 'sunroom', floor: '#c99a63', wall: '#fff7e6', trim: '#c2a179', fixed: '#e8dcc4', worked: '#ef8f5a', cargo: '#c9c0b2', goal: '#5fb87c', accents: ['#ef8f5a', '#5fb87c', '#e8c34a', '#6fa8d0', '#d07fa8', '#9c8ad6'], light: '#fff3d8', ambient: 0.48 },
  { id: 'harbour', floor: '#8ba1ad', wall: '#eef6fa', trim: '#8fa3ad', fixed: '#cfdbe1', worked: '#3f8fc4', cargo: '#aeb9c0', goal: '#f4a259', accents: ['#3f8fc4', '#f4a259', '#5fc2b0', '#e2686f', '#8f7fd0', '#e8c552'], light: '#eef7ff', ambient: 0.4 },
  { id: 'orchard', floor: '#ad8455', wall: '#faf1e2', trim: '#a3855f', fixed: '#dfd3ba', worked: '#c85f52', cargo: '#bfb8a8', goal: '#4fa86a', accents: ['#c85f52', '#4fa86a', '#e9b84a', '#6b93c9', '#b077bb', '#8fb75c'], light: '#fff4e2', ambient: 0.44 },
  { id: 'workshop', floor: '#8e7c62', wall: '#f2ebdd', trim: '#94826c', fixed: '#d4cabb', worked: '#5f8fb0', cargo: '#b2aca2', goal: '#e07a4a', accents: ['#5f8fb0', '#e07a4a', '#7fb069', '#d8b44a', '#a97fc0', '#d9645f'], light: '#fdf2e4', ambient: 0.38 },
  { id: 'twilight', floor: '#6b6694', wall: '#dcd6f0', trim: '#6f6a8a', fixed: '#b8b2ce', worked: '#7f9fd8', cargo: '#a49fb8', goal: '#e89a2c', accents: ['#7f9fd8', '#e89a2c', '#6fc0b0', '#e0748f', '#a884d8', '#8fc46f'], light: '#eae6ff', ambient: 0.36 },
  { id: 'sherbet', floor: '#d59684', wall: '#fff2ee', trim: '#c99e90', fixed: '#f0d6cd', worked: '#e0736f', cargo: '#cbbdb8', goal: '#4fa8b8', accents: ['#e0736f', '#4fa8b8', '#f0b84a', '#7f9fd0', '#c07fc0', '#7fbf7f'], light: '#fff0ea', ambient: 0.5 },
];

export function paletteById(id: string): Palette {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0];
}

/**
 * A colour as a room gives one, to a part, a body or a belt: an index into the palette's accents, 'goal' for the
 * palette's goal colour, or a CSS colour.
 */
export const colourIn = ({ palette, colour }: { palette: Palette; colour: number | string }): string =>
  colour === 'goal' ? palette.goal : typeof colour === 'number' ? palette.accents[colour % palette.accents.length] : colour;

/** Lighten (amount > 0) or darken (amount < 0) a colour. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const mix = (v: number) => Math.max(0, Math.min(255, Math.round(v + (amount > 0 ? (255 - v) * amount : v * amount))));
  return `#${((mix((n >> 16) & 255) << 16) | (mix((n >> 8) & 255) << 8) | mix(n & 255)).toString(16).padStart(6, '0')}`;
}

/**
 * How far either side of each band's edge the light shades from one band into the next, as a share of the ramp (which
 * runs over the cosine of the light's angle from -1 to 1, so twice this in cosine: about 4° either side of the middle
 * edge). A hard step snaps a large flat face from band to band as it rocks by a degree across an edge, and it flickers.
 */
const SOFT = 0.035;

/** Four flat bands of light: the toy-like shading, each band shading into the next over a narrow edge. */
export function toonRamp(): THREE.Texture {
  const levels = [90, 170, 235, 255], n = 256;
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    let v = levels[0];
    for (let k = 1; k < levels.length; k++) {
      const t = Math.max(0, Math.min(1, (u - (k / levels.length - SOFT)) / (2 * SOFT)));
      v += (levels[k] - levels[k - 1]) * t * t * (3 - 2 * t);
    }
    data.fill(Math.round(v), i * 4, i * 4 + 3);
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, n, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export const OUTLINE_INK = 0x2c2622;
/** Scenery round the room gets a bold line. */
export const OUTLINE = 0.008;
/**
 * Every body in a room gets the same thin line, fixed or free, so contacts stay readable and the drawing never tells
 * what moves: that is found out by working it.
 */
export const CONTACT_OUTLINE = 0.004;

const inkMaterial = new THREE.MeshBasicMaterial({ color: OUTLINE_INK, side: THREE.BackSide });
// A layer behind what it lies on (see layers.ts): a part floated just its line's width over a surface, as Magazine and
// chute's ram is over the bench, has its shell's underside on that surface, where the two would fight, the line
// flickering.
setLayer(inkMaterial, -1);

/**
 * An inverted-hull outline: a dark back-faced copy grown by a fixed distance on each axis, so thin
 * plates keep a visible line instead of a ratio that vanishes on their thin side.
 */
export function outlineOf(mesh: THREE.Mesh, offset: number): THREE.Mesh {
  const geo = mesh.geometry;
  geo.computeBoundingBox();
  const size = new THREE.Vector3();
  geo.boundingBox!.getSize(size);
  const shell = new THREE.Mesh(geo, inkMaterial);
  shell.scale.set(
    size.x > 0 ? (size.x + 2 * offset) / size.x : 1,
    size.y > 0 ? (size.y + 2 * offset) / size.y : 1,
    size.z > 0 ? (size.z + 2 * offset) / size.z : 1,
  );
  // Grow about the shape's own centre, which for a hull or gear need not be its origin.
  const c = new THREE.Vector3();
  geo.boundingBox!.getCenter(c);
  shell.position.set(c.x * (1 - shell.scale.x), c.y * (1 - shell.scale.y), c.z * (1 - shell.scale.z));
  shell.userData.outline = true;
  shell.raycast = () => {};
  return shell;
}
