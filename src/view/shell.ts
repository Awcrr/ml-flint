//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The room around the puzzle: floor, wainscoted walls, ceiling and a little dressing.

import * as THREE from 'three';
import { add, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { boundPoints } from '../core/sim.ts';
import type { RoomDesc } from '../core/types.ts';
import { OUTLINE, outlineOf, shade, type Palette } from './style.ts';
import { RAIL, SKIRTING, buildWalls } from './walls.ts';

export interface Shell {
  group: THREE.Group;
  /** Surfaces the crosshair stops on and pieces can be set down on. */
  surfaces: THREE.Object3D[];
  /** Footprints the player cannot walk through. */
  obstacles: { x: number; z: number; r: number }[];
  /** Each box of the room's interior walls (see walls.ts), never drawn: what parts flush on them and balloons meet. */
  pieces: THREE.Mesh[];
  /**
   * Hide each wall (with its trim) that a camera at `at` stands in or out past, and the ceiling once it is above it.
   * Outside the room there is then nothing. Above the ceiling, the interior walls are drawn cut off, as a plan.
   */
  cutAway(at: THREE.Vector3): void;
}

/**
 * A camera nearer a wall's face than this is in its trim, and the wall is cut away. It is less than the player keeps
 * the eye from a wall, so only a camera standing back from the robot gets this near one, by backing towards it: the
 * celebration's, once the room is solved, the view from above, and the watch page's Free camera.
 */
export const CUT = 0.12;
/** The largest a face of the room's floor, ceiling, walls or trim is drawn in one piece (metres). */
const TILE = 0.5;

interface Wall { at: [number, number, number]; along: 'x' | 'z'; inward: number }

/**
 * How far a rug's edge keeps in from the walls and from whatever stands on the floor: clear of the skirting, with a
 * little floor showing.
 */
export const RUG_CLEAR = 0.08;
/** A rug's size, where the room is big enough; smaller, by these, where it would fit nowhere clear. */
const RUG_SIZE = { width: 2.4, depth: 1.6 };
const RUG_SHRINK = [1, 0.85, 0.7, 0.55];
/** The steps a rug is moved in, away from the player's start, to find clear floor. */
const RUG_STEP = 0.05;
/** A part whose underside comes this near the floor stands on it. */
const ON_FLOOR = 0.02;

/** The dressing's two plants stand in the front corners, in pots of this radius at the rim. */
const PLANT_POT = 0.15;
const plantSpots = ({ size }: { size: Vec3 }) => [-1, 1].map((side) => ({ x: side * (size[0] / 2 - 0.38), z: size[2] / 2 - 0.38 }));

/** A stretch of floor, [x0, x1, z0, z1]. */
type Stretch = [number, number, number, number];

/** Where a rug lies on the floor: its middle, and its size. */
export interface Rug { x: number; z: number; width: number; depth: number }

/**
 * The floor that things stand on, each as the stretch it covers: every part of a fixed body, drawn or solid, whose
 * underside comes down to the floor, where the room builds it; a zone painted on the floor; the plants' pots.
 */
function standingOnFloor({ desc }: { desc: RoomDesc }): Stretch[] {
  const taken: Stretch[] = [];
  for (const body of desc.bodies.filter((candidate) => candidate.fixed)) {
    const bodyTurn = quatFromEuler(body.rot);
    for (const part of body.parts) {
      const partTurn = quatFromEuler(part.rot);
      const corners = boundPoints(part.shape).map((corner) => add(body.at, rotate(bodyTurn, add(part.at, rotate(partTurn, corner)))));
      const along = (axis: number) => corners.map((corner) => corner[axis]);
      // Clear above the floor, or sunk out of sight below it.
      if (Math.min(...along(1)) > ON_FLOOR || Math.max(...along(1)) <= 0) continue;
      taken.push([Math.min(...along(0)), Math.max(...along(0)), Math.min(...along(2)), Math.max(...along(2))]);
    }
  }
  for (const zone of desc.zones) {
    if (zone.look !== 'paint' || zone.at[1] - zone.size[1] / 2 > ON_FLOOR) continue;
    taken.push([zone.at[0] - zone.size[0] / 2, zone.at[0] + zone.size[0] / 2, zone.at[2] - zone.size[2] / 2, zone.at[2] + zone.size[2] / 2]);
  }
  if (desc.dressing.plants) {
    for (const plant of plantSpots({ size: desc.size })) taken.push([plant.x - PLANT_POT, plant.x + PLANT_POT, plant.z - PLANT_POT, plant.z + PLANT_POT]);
  }
  return taken;
}

/**
 * Where the room's rug lies, or null for none: as near under the player's start as it can, RUG_CLEAR in from the walls
 * and from everything standing on the floor, so that it never runs under the skirting or into a fixed part. Full size
 * if that fits anywhere clear, else the largest of the smaller sizes that does. Only drawn: nothing feels it.
 */
export function placeRug({ desc }: { desc: RoomDesc }): Rug | null {
  if (!desc.dressing.rug) return null;
  const [roomWidth, , roomDepth] = desc.size;
  const [startX, startZ] = desc.spawn.at;
  const taken = standingOnFloor({ desc });
  // From the start, or the nearest point to it where the rug fits between the walls, outwards in steps either way.
  const spots = ({ start, reach }: { start: number; reach: number }) => {
    const from = Math.max(-reach, Math.min(reach, start)), out = [from, -reach, reach];
    for (let offset = RUG_STEP; offset < 2 * reach; offset += RUG_STEP) out.push(...[from - offset, from + offset].filter((spot) => Math.abs(spot) < reach));
    return out;
  };
  for (const shrink of RUG_SHRINK) {
    const width = Math.min(RUG_SIZE.width, roomWidth - 2 * RUG_CLEAR) * shrink, depth = Math.min(RUG_SIZE.depth, roomDepth - 2 * RUG_CLEAR) * shrink;
    const clearAt = ({ x, z }: { x: number; z: number }) => taken.every(([x0, x1, z0, z1]) =>
      x1 + RUG_CLEAR <= x - width / 2 || x0 - RUG_CLEAR >= x + width / 2 || z1 + RUG_CLEAR <= z - depth / 2 || z0 - RUG_CLEAR >= z + depth / 2);
    const xs = spots({ start: startX, reach: roomWidth / 2 - RUG_CLEAR - width / 2 });
    const zs = spots({ start: startZ, reach: roomDepth / 2 - RUG_CLEAR - depth / 2 });
    const nearest = xs.flatMap((x) => zs.map((z) => ({ x, z, away: Math.hypot(x - startX, z - startZ) })))
      .sort((one, other) => one.away - other.away)
      .find(clearAt);
    if (nearest) return { x: nearest.x, z: nearest.z, width, depth };
  }
  return null;
}

/** The room's shell, and its interior walls (see walls.ts). */
export function buildShell(desc: RoomDesc, palette: Palette, toon: (c: string) => THREE.MeshToonMaterial): Shell {
  const group = new THREE.Group();
  const surfaces: THREE.Object3D[] = [];
  const obstacles: Shell['obstacles'] = [];
  const [w, h, d] = desc.size;
  const inner = buildWalls({ desc, palette, toon });
  if (inner) {
    group.add(inner.group);
    surfaces.push(...inner.pieces);
  }

  const box = (size: [number, number, number], at: [number, number, number], colour: string, surface = true, parent: THREE.Object3D = group) => {
    // In tiles no bigger than TILE: one face across the whole room, cut off close under the camera, has its depth
    // worked out too coarsely, and the rug or a board a few millimetres in front of it flickers through.
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size, ...size.map((s) => Math.max(1, Math.ceil(s / TILE))) as [number, number, number]), toon(colour));
    m.position.set(...at);
    parent.add(m);
    if (surface) surfaces.push(m);
    return m;
  };

  // Floor and ceiling stop at the walls' outer faces.
  box([w + 0.2, 0.2, d + 0.2], [0, -0.1, 0], palette.floor);
  const ceiling = box([w + 0.2, 0.1, d + 0.2], [0, h + 0.05, 0], shade(palette.wall, -0.05));

  // Each wall in bands up its face, a skirting board, a wainscot, a rail and the wall above, all flush with the face
  // the room's collider has, as the interior walls are drawn (walls.ts): trim standing out from it would draw a ball
  // against a wall sunk into the skirting.
  const bands: [number, number, string][] = [
    [0, SKIRTING, palette.trim], [SKIRTING, RAIL[0], shade(palette.wall, -0.16)], [RAIL[0], RAIL[1], palette.trim], [RAIL[1], h, palette.wall],
  ];
  const walls: Wall[] = [
    { at: [0, 0, -d / 2], along: 'x', inward: 1 },
    { at: [0, 0, d / 2], along: 'x', inward: -1 },
    { at: [-w / 2, 0, 0], along: 'z', inward: 1 },
    { at: [w / 2, 0, 0], along: 'z', inward: -1 },
  ];
  // Each wall is a group of its own, to be cut away when a camera stands back through it. A camera passes out
  // through what is marked `wall`, which no other surface is.
  const sides = walls.map(() => {
    const g = new THREE.Group();
    group.add(g);
    return g;
  });
  for (const [i, wall] of walls.entries()) {
    const len = wall.along === 'x' ? w : d;
    // A band of the wall from `y0` to `y1` up it, 10 cm thick behind its face.
    const run = (y0: number, y1: number, colour: string) => {
      const m = wall.along === 'x'
        ? box([len + 0.2, y1 - y0, 0.1], [0, (y0 + y1) / 2, wall.at[2] - wall.inward * 0.05], colour, true, sides[i])
        : box([0.1, y1 - y0, len + 0.2], [wall.at[0] - wall.inward * 0.05, (y0 + y1) / 2, 0], colour, true, sides[i]);
      m.userData.wall = true;
      return m;
    };
    for (const [y0, y1, colour] of bands) run(y0, y1, colour);
  }

  const rug = placeRug({ desc });
  if (rug) {
    // In tiles, as the floor under it is, so the few millimetres between them hold from across the room.
    const plane = (width: number, depth: number) => new THREE.PlaneGeometry(width, depth, Math.ceil(width / TILE), Math.ceil(depth / TILE));
    const mesh = new THREE.Mesh(plane(rug.width, rug.depth), toon(shade(palette.floor, 0.22)));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(rug.x, 0.002, rug.z);
    const inner = new THREE.Mesh(plane(rug.width - 0.3, rug.depth - 0.3), toon(shade(palette.floor, 0.34)));
    inner.position.z = 0.001;
    mesh.add(inner);
    group.add(mesh);
  }
  if (desc.dressing.plants) {
    for (const { x, z } of plantSpots({ size: desc.size })) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(PLANT_POT, 0.12, 0.3, 20), toon(shade(palette.accents[0], -0.1)));
      pot.position.set(x, 0.15, z);
      pot.add(outlineOf(pot, OUTLINE));
      group.add(pot);
      for (const [dx, dy, dz, r] of [[0, 0.46, 0, 0.17], [0.1, 0.38, 0.06, 0.12], [-0.09, 0.4, -0.05, 0.12]]) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), toon('#86b45c'));
        leaf.position.set(x + dx, dy, z + dz);
        leaf.add(outlineOf(leaf, OUTLINE));
        group.add(leaf);
      }
      obstacles.push({ x, z, r: 0.22 });
    }
  }

  return {
    group, surfaces, obstacles, pieces: inner?.pieces ?? [],
    cutAway(at: THREE.Vector3) {
      sides[0].visible = at.z > -d / 2 + CUT;
      sides[1].visible = at.z < d / 2 - CUT;
      sides[2].visible = at.x > -w / 2 + CUT;
      sides[3].visible = at.x < w / 2 - CUT;
      ceiling.visible = at.y < h - CUT;
      inner?.showPlan({ plan: !ceiling.visible });
    },
  };
}
