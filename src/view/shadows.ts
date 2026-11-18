//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shadows and sections drawn (see src/core/shadows.ts), from the polygons the core works out each step, so what a
// player sees is what the goal judges. A lamp's bulb glows, with a soft halo. On a screen, its shadow is laid flat on its
// face, a dark shade of the board, and the shape painted on it is laid over that in the goal's colour, see-through, its
// edge lined: so the shape reads pale where it is lit and dark where the shadow covers it, and a shadow spilling outside
// it reads as plain shadow on the board. A sheet of light is a faint haze over the rectangle it lights, and its cut a lit
// line round what it meets, on the parts' faces; the shape its cut must be is painted on its plaque as a screen's is.

import * as THREE from 'three';
import type { Sim } from '../core/sim.ts';
import type { Point2, RoomDesc } from '../core/types.ts';
import { PANEL_COLOUR, unionOutline, type Edge2, type Frame, type Polygon2 } from '../core/shadows.ts';
import { haloTexture } from './circuit.ts';
import { setLayer } from './layers.ts';
import { shade, toonRamp, type Palette } from './style.ts';

/** A shadow on a board: a dark shade of the board. */
const SHADOW = shade(PANEL_COLOUR, -0.62);
/** A lamp's bulb, lit, and how wide its halo spreads (metres). */
const GLOW = '#fff6d6', HALO = 0.32;
/** How opaque the painted shape is, over the board and over the shadow on it. */
const PAINT_OPACITY = 0.62;
/** How far in front of a board its shadow, its paint and the paint's edge are laid (metres), each a layer nearer. */
const SHADOW_LIFT = 0.0008, PAINT_LIFT = 0.0014, EDGE_LIFT = 0.002;
/** How thick a sheet's lit line is (its radius, metres), and how faint the haze over its rectangle. */
const LIT_LINE = 0.0028, HAZE = 0.07;

export interface ShadowsView {
  group: THREE.Group;
  /** Lay each screen's shadow, each sheet's cut and each board where they now stand. */
  update(sim: Sim): void;
}

/** Fans of triangles filling convex polygons, flat on z = `lift` and facing +z: a mesh's positions and normals. */
function fanFill({ geometry, polygons, lift }: { geometry: THREE.BufferGeometry; polygons: Polygon2[]; lift: number }): void {
  const triangles = polygons.reduce((total, polygon) => total + Math.max(0, polygon.length - 2), 0);
  let positions = geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
  if (!positions || positions.count < triangles * 3) {
    const room = Math.max(48, 2 * triangles * 3);
    positions = new THREE.BufferAttribute(new Float32Array(room * 3), 3);
    const normals = new THREE.BufferAttribute(new Float32Array(room * 3), 3);
    for (let index = 0; index < room; index++) normals.setXYZ(index, 0, 0, 1);
    geometry.setAttribute('position', positions);
    geometry.setAttribute('normal', normals);
  }
  let vertex = 0;
  for (const polygon of polygons) {
    for (let corner = 1; corner + 1 < polygon.length; corner++) {
      for (const point of [polygon[0], polygon[corner], polygon[corner + 1]]) positions.setXYZ(vertex++, point[0], point[1], lift);
    }
  }
  geometry.setDrawRange(0, vertex);
  positions.needsUpdate = true;
  geometry.computeBoundingSphere();
}

/** Place a group on a frame: its x along the frame's right, y along its up, z along the way it faces. */
function placeOn({ object, frame }: { object: THREE.Object3D; frame: Frame }): void {
  object.position.set(...frame.at);
  object.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...frame.right), new THREE.Vector3(...frame.up), new THREE.Vector3(...frame.normal)));
}

/** The drawing of a room's lamps, screens and sheets of light, or null in a room without any. */
export function buildShadows({ desc, palette, meshesOf }: { desc: RoomDesc; palette: Palette; meshesOf: Map<string, THREE.Mesh[]> }): ShadowsView | null {
  const light = desc.shadows;
  if (!light) return null;
  const group = new THREE.Group();
  const ramp = toonRamp();
  const quiet = (object: THREE.Object3D) => { object.raycast = () => {}; return object; };

  // Lamps: the bulb lit, and a halo round it.
  const halo = haloTexture();
  const glowing = new THREE.MeshBasicMaterial({ color: GLOW });
  for (const lamp of light.lamps) {
    const bulb = meshesOf.get(lamp.body)![lamp.bulb];
    bulb.material = glowing;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: GLOW, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 }));
    sprite.scale.setScalar(HALO);
    bulb.add(quiet(sprite));
  }

  // A shape painted on a board: its pieces filled in the goal's colour, see-through, and its edge lined.
  const paintMaterial = new THREE.MeshToonMaterial({ color: palette.goal, gradientMap: ramp, transparent: true, opacity: PAINT_OPACITY, depthWrite: false });
  setLayer(paintMaterial, 3);
  const edgeMaterial = new THREE.LineBasicMaterial({ color: shade(palette.goal, -0.3) });
  setLayer(edgeMaterial, 4);
  const painted = ({ shape, offset }: { shape: Point2[][]; offset: Point2 }): THREE.Group => {
    const board = new THREE.Group();
    const pieces = shape.map((piece) => piece.map(([u, v]) => [u + offset[0], v + offset[1]] as Point2));
    const fill = new THREE.Mesh(new THREE.BufferGeometry(), paintMaterial);
    fanFill({ geometry: fill.geometry, polygons: pieces, lift: PAINT_LIFT });
    // The edge of the shape as a whole, not of each piece: where two pieces meet, no line.
    const { edges } = unionOutline({ polygons: pieces });
    const line = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edges.flatMap(([from, to]) => [new THREE.Vector3(from[0], from[1], EDGE_LIFT), new THREE.Vector3(to[0], to[1], EDGE_LIFT)])), edgeMaterial);
    board.add(quiet(fill), quiet(line));
    return board;
  };

  // Screens: the shadow, under the painted shape.
  const shadowMaterial = new THREE.MeshToonMaterial({ color: SHADOW, gradientMap: ramp });
  setLayer(shadowMaterial, 2);
  const screens = light.screens.map((def) => {
    const board = new THREE.Group();
    const shadow = new THREE.Mesh(new THREE.BufferGeometry(), shadowMaterial);
    shadow.frustumCulled = false;
    shadow.userData.shadowOn = def.id;
    board.add(quiet(shadow), painted({ shape: def.target, offset: [0, 0] }));
    group.add(board);
    return { id: def.id, board, shadow, drawn: null as Polygon2[] | null };
  });

  // Sheets: the haze over the rectangle lit, the lit line round each cut, and the shape on the plaque, centred.
  const sheets = light.sheets.map((def) => {
    const lit = new THREE.MeshBasicMaterial({ color: def.color });
    const slit = meshesOf.get(def.body)![def.slit];
    slit.material = lit;
    const plane = new THREE.Group();
    const haze = new THREE.Mesh(new THREE.PlaneGeometry(def.size[0], def.size[1]), new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity: HAZE, depthWrite: false, side: THREE.DoubleSide }));
    plane.add(quiet(haze));
    group.add(plane);
    let plaque: THREE.Group | null = null;
    if (def.plaque) {
      const xs = def.target.flat().map((point) => point[0]), ys = def.target.flat().map((point) => point[1]);
      const middle: Point2 = def.target.length ? [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2] : [0, 0];
      plaque = painted({ shape: def.target, offset: [-middle[0], -middle[1]] });
      group.add(plaque);
    }
    return { id: def.id, plane, plaque, lit, rods: [] as THREE.Mesh[], drawn: null as Edge2[] | null };
  });
  const rod = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0);
  const up = new THREE.Vector3(0, 1, 0);

  return {
    group,
    update(sim) {
      const shadows = sim.shadows;
      if (!shadows) return;
      for (const screen of screens) {
        placeOn({ object: screen.board, frame: shadows.frame({ id: screen.id }) });
        const { shadow } = shadows.screen({ id: screen.id });
        if (shadow !== screen.drawn) {
          fanFill({ geometry: screen.shadow.geometry, polygons: shadow, lift: SHADOW_LIFT });
          screen.drawn = shadow;
        }
      }
      for (const sheet of sheets) {
        placeOn({ object: sheet.plane, frame: shadows.frame({ id: sheet.id }) });
        if (sheet.plaque) placeOn({ object: sheet.plaque, frame: shadows.frame({ id: sheet.id, plaque: true }) });
        const { outline } = shadows.sheet({ id: sheet.id });
        if (outline === sheet.drawn) continue;
        sheet.drawn = outline;
        // Each edge a rod on the part's face: set out by its own thickness from the cut's edge, and run on past each
        // end by as much, so the line closes round each corner.
        outline.forEach(([from, to], index) => {
          let line = sheet.rods[index];
          if (!line) {
            line = new THREE.Mesh(rod, sheet.lit);
            line.userData.cutBy = sheet.id;
            quiet(line);
            sheet.plane.add(line);
            sheet.rods.push(line);
          }
          const run = new THREE.Vector3(to[0] - from[0], to[1] - from[1], 0);
          const span = run.length();
          run.divideScalar(span);
          const outward = new THREE.Vector3(run.y, -run.x, 0).multiplyScalar(LIT_LINE);
          line.position.set(from[0], from[1], 0).add(outward).addScaledVector(run, -LIT_LINE);
          line.scale.set(LIT_LINE, span + 2 * LIT_LINE, LIT_LINE);
          line.quaternion.setFromUnitVectors(up, run);
          line.visible = true;
        });
        for (let index = outline.length; index < sheet.rods.length; index++) sheet.rods[index].visible = false;
      }
    },
  };
}
