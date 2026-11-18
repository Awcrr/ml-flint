//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Interior walls (r.wall, src/core/walls.ts), drawn as the room's own walls are: in the wall's colour, with a skirting
// board, a wainscot band and a rail along both faces (flush with them, so walls that meet never fight over a face), and
// inked round as every body is. A building may have a hundred pieces of wall, so they are drawn in a few meshes for the
// whole room, one for each colour and one of ink. Seen from above the ceiling (the solution from above, the watch page's
// view from above), each is drawn cut off a metre up instead, its cut lined dark, as a plan is drawn: the walk shows
// between them, and the rooms read as rooms.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { add, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import type { RoomDesc } from '../core/types.ts';
import { CONTACT_OUTLINE, OUTLINE_INK, shade, type Palette } from './style.ts';

/** The bands up a wall's face, here and on the room's own walls (shell.ts): the skirting's top, and the rail's foot and top. */
export const SKIRTING = 0.13, RAIL = [0.86 - 0.0275, 0.86 + 0.0275] as const;
/** How high a wall seen from above the ceiling is cut off, and how deep the dark line along its cut is (metres). */
export const PLAN = 1, CUT_LINE = 0.012;
/** The largest a face is drawn in one piece (metres), as the shell's are, so a face cut off close to the camera holds its depth. */
const TILE = 0.5;

export interface Walls {
  group: THREE.Group;
  /**
   * Each box of every wall where it stands, one mesh each and never drawn: what the crosshair stops on, what the room's
   * own trim is fitted round, what parts lying flush on a wall are lifted off, and what balloons bounce off.
   */
  pieces: THREE.Mesh[];
  /** Drawn whole, or, with `plan` (the camera stands above the ceiling, which is cut away), cut off as a plan. */
  showPlan({ plan }: { plan: boolean }): void;
}

/**
 * A box of wall: its wall (the body), where it stands, and its size; and in the wall's own frame (x along it, y up) how
 * far along it runs and how high, [x0, x1, y0, y1].
 */
interface Piece { wall: string; at: Vec3; turn: THREE.Quaternion; size: Vec3; foot: number; top: number; span: [number, number, number, number] }

/**
 * The room's interior walls, drawn, or null in a room without any. `toon` gives the material of a colour, as the
 * scene's are.
 */
export function buildWalls({ desc, palette, toon }: { desc: RoomDesc; palette: Palette; toon: (colour: string) => THREE.Material }): Walls | null {
  const pieces: Piece[] = [];
  /** Each wall's frame where it stands, how thick it is, and how high its lintels' feet are (its doorways' heads). */
  const frames = new Map<string, { matrix: THREE.Matrix4; thickness: number; heads: number[] }>();
  for (const body of desc.bodies) {
    if (!body.wall) continue;
    const bodyTurn = quatFromEuler(body.rot);
    const turn = new THREE.Quaternion(...bodyTurn);
    const heads = body.wall.doorways.filter((doorway) => doorway.lintel).map((doorway) => doorway.height);
    frames.set(body.id, { matrix: new THREE.Matrix4().compose(new THREE.Vector3(...body.at), turn, new THREE.Vector3(1, 1, 1)), thickness: body.wall.thickness, heads });
    for (const part of body.parts) {
      if (part.shape.kind !== 'box' || part.visualOnly) continue;
      const at = add(body.at, rotate(bodyTurn, part.at)), size = part.shape.size;
      pieces.push({
        wall: body.id, at, turn, size, foot: at[1] - size[1] / 2, top: at[1] + size[1] / 2,
        span: [part.at[0] - size[0] / 2, part.at[0] + size[0] / 2, part.at[1] - size[1] / 2, part.at[1] + size[1] / 2],
      });
    }
  }
  if (!pieces.length) return null;

  const trim = palette.trim, wainscot = shade(palette.wall, -0.16), cutLine = shade(palette.trim, -0.45);
  /** The bands up a face: from, to, and colour. */
  const bands: [number, number, string][] = [[0, SKIRTING, trim], [SKIRTING, RAIL[0], wainscot], [RAIL[0], RAIL[1], trim], [RAIL[1], Infinity, palette.wall]];
  /** A box of `size` on the piece's middle line, its middle at `height`, in tiles no bigger than TILE, where it stands. */
  const boxOf = ({ piece, size, height }: { piece: Piece; size: Vec3; height: number }) => {
    const geometry = new THREE.BoxGeometry(...size, ...size.map((side) => Math.max(1, Math.ceil(side / TILE))) as Vec3);
    return geometry.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(piece.at[0], height, piece.at[2]), piece.turn, new THREE.Vector3(1, 1, 1)));
  };
  /**
   * Every piece drawn from its foot up to `top` (where it is cut off lower, its cut drawn as a dark line), in its bands,
   * merged into one mesh for each colour; and each wall's ink, merged into one more.
   */
  const drawnUpTo = ({ top }: { top: number }) => {
    const byColour = new Map<string, THREE.BufferGeometry[]>();
    const addTo = ({ colour, geometry }: { colour: string; geometry: THREE.BufferGeometry }) => {
      if (!byColour.has(colour)) byColour.set(colour, []);
      byColour.get(colour)!.push(geometry);
    };
    const shown = pieces.filter((piece) => Math.min(piece.top, top) - piece.foot >= 1e-3);
    for (const piece of shown) {
      const upTo = Math.min(piece.top, top);
      const cut = piece.top > top + 1e-3;
      const bandsTop = cut ? upTo - CUT_LINE : upTo;
      // Split where a lintel beside it starts, so the edge the two faces share has the same corners on both: else a
      // hairline shows down it.
      const heads = frames.get(piece.wall)!.heads;
      for (const [from, to, colour] of bands) {
        const low = Math.max(from, piece.foot), high = Math.min(to, bandsTop);
        const cuts = [low, ...heads.filter((head) => head > low + 1e-4 && head < high - 1e-4).sort((a, b) => a - b), high];
        for (let k = 0; k + 1 < cuts.length; k++) {
          if (cuts[k + 1] - cuts[k] > 1e-4) addTo({ colour, geometry: boxOf({ piece, size: [piece.size[0], cuts[k + 1] - cuts[k], piece.size[2]], height: (cuts[k] + cuts[k + 1]) / 2 }) });
        }
      }
      if (cut) addTo({ colour: cutLine, geometry: boxOf({ piece, size: [piece.size[0], CUT_LINE, piece.size[2]], height: upTo - CUT_LINE / 2 }) });
    }
    const ink = [...frames].flatMap(([wall, { matrix, thickness }]) => {
      const spans = shown.filter((piece) => piece.wall === wall).map(({ span: [x0, x1, y0, y1] }): [number, number, number, number] => [x0, x1, y0, Math.min(y1, top)]);
      return spans.length ? [inkShell({ spans, thickness, grown: CONTACT_OUTLINE }).applyMatrix4(matrix)] : [];
    });
    const drawn = new THREE.Group();
    for (const [colour, geometries] of byColour) drawn.add(merged({ geometry: mergeGeometries(geometries)!, material: toon(colour) }));
    if (ink.length) drawn.add(merged({ geometry: mergeGeometries(ink)!, material: inkMaterial }));
    return drawn;
  };

  const group = new THREE.Group();
  const whole = drawnUpTo({ top: Infinity }), plan = drawnUpTo({ top: PLAN });
  plan.visible = false;
  // Never drawn, but what the crosshair stops on, and only while the walls are whole.
  const solids = pieces.map((piece) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...piece.size), unseen);
    // So a camera standing back from the robot (the watch page's Free camera) can keep this side of it.
    mesh.userData.innerWall = true;
    mesh.position.set(...piece.at);
    mesh.quaternion.copy(piece.turn);
    mesh.updateMatrixWorld();
    whole.add(mesh);
    return mesh;
  });
  group.add(whole, plan);
  return {
    group, pieces: solids,
    showPlan({ plan: asPlan }) {
      whole.visible = !asPlan;
      plan.visible = asPlan;
    },
  };
}

/**
 * A wall's ink, in its own frame: one closed shell round its boxes (`spans`, [x0, x1, y0, y1] along and up the wall),
 * each grown `grown` every way and `thickness` thick, drawn from inside as every body's line is (an inverted hull). One
 * shell, with no faces where two boxes meet, so a lintel's seam with the wall beside it draws no line, as two shells
 * would, each standing a hair proud of the face there. Built on the grid of the grown boxes' edges: a face on each side
 * of a filled cell that has no filled cell beyond it, in tiles no longer than TILE.
 */
function inkShell({ spans, thickness, grown }: { spans: [number, number, number, number][]; thickness: number; grown: number }): THREE.BufferGeometry {
  const grownSpans = spans.map(([x0, x1, y0, y1]) => [x0 - grown, x1 + grown, y0 - grown, y1 + grown]);
  /** The grown boxes' edges along the wall (`axis` 0) or up it (2), each once, in order. */
  const edges = ({ axis }: { axis: 0 | 2 }) => [...new Set(grownSpans.flatMap((span) => [span[axis], span[axis + 1]]))].sort((a, b) => a - b);
  const xs = edges({ axis: 0 }), ys = edges({ axis: 2 });
  /** Whether the grid's cell `along` and `up` lies inside a grown box. */
  const filled = ({ along, up }: { along: number; up: number }) => along >= 0 && up >= 0 && along < xs.length - 1 && up < ys.length - 1
    && grownSpans.some(([x0, x1, y0, y1]) => {
      const x = (xs[along] + xs[along + 1]) / 2, y = (ys[up] + ys[up + 1]) / 2;
      return x > x0 && x < x1 && y > y0 && y < y1;
    });
  const half = thickness / 2 + grown;
  const positions: number[] = [], normals: number[] = [];
  /** A quad with these corners, counter-clockwise seen from where its normal points. */
  const quad = ({ corners, normal }: { corners: Vec3[]; normal: Vec3 }) => {
    for (const k of [0, 1, 2, 0, 2, 3]) { positions.push(...corners[k]); normals.push(...normal); }
  };
  /** Steps from `from` to `to` no longer than TILE. */
  const tiles = ({ from, to }: { from: number; to: number }) => {
    const count = Math.max(1, Math.ceil((to - from) / TILE));
    return Array.from({ length: count }, (_, k) => [from + ((to - from) * k) / count, from + ((to - from) * (k + 1)) / count]);
  };
  for (let along = 0; along < xs.length - 1; along++) for (let up = 0; up < ys.length - 1; up++) {
    if (!filled({ along, up })) continue;
    const [x0, x1, y0, y1] = [xs[along], xs[along + 1], ys[up], ys[up + 1]];
    // Its two faces, front and back: behind the wall's own faces, so never seen, but closing the shell.
    quad({ corners: [[x0, y0, half], [x1, y0, half], [x1, y1, half], [x0, y1, half]], normal: [0, 0, 1] });
    quad({ corners: [[x0, y0, -half], [x0, y1, -half], [x1, y1, -half], [x1, y0, -half]], normal: [0, 0, -1] });
    // Its edges with nothing filled beyond: the line round the wall.
    if (!filled({ along: along + 1, up })) for (const [a, b] of tiles({ from: y0, to: y1 })) quad({ corners: [[x1, a, half], [x1, a, -half], [x1, b, -half], [x1, b, half]], normal: [1, 0, 0] });
    if (!filled({ along: along - 1, up })) for (const [a, b] of tiles({ from: y0, to: y1 })) quad({ corners: [[x0, a, -half], [x0, a, half], [x0, b, half], [x0, b, -half]], normal: [-1, 0, 0] });
    if (!filled({ along, up: up + 1 })) for (const [a, b] of tiles({ from: x0, to: x1 })) quad({ corners: [[a, y1, half], [b, y1, half], [b, y1, -half], [a, y1, -half]], normal: [0, 1, 0] });
    if (!filled({ along, up: up - 1 })) for (const [a, b] of tiles({ from: x0, to: x1 })) quad({ corners: [[a, y0, -half], [b, y0, -half], [b, y0, half], [a, y0, half]], normal: [0, -1, 0] });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return geometry;
}

const inkMaterial = new THREE.MeshBasicMaterial({ color: OUTLINE_INK, side: THREE.BackSide });
const unseen = new THREE.MeshBasicMaterial({ visible: false });

/** One mesh drawing many pieces of wall: the crosshair passes it (it stops on the pieces), and flush faces are not found on it. */
function merged({ geometry, material }: { geometry: THREE.BufferGeometry; material: THREE.Material }): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.raycast = () => {};
  mesh.userData.merged = true;
  return mesh;
}
