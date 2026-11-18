//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Water drawn: each tank's water as a see-through solid cut level by its surface, pale just under the surface and
// deepening toward the bottom, its far walls and floor drawn as well as its near ones, so that looking down through the
// surface shows deep water. The surface is clear seen from above and paler edge on, as water is; the waterline is lined,
// with foam either side of the line, so the level reads from across the room. Falling streams narrow as the water speeds
// up and carry a streak of light that runs down them; where one lands, rings run out over the water and drops splash up.
// Pipes are flanged where they meet a tank, with a collar at a spout. A murky tank's water is drawn opaque and brown,
// from outside and in, so nothing in it shows, and the crosshair stops at it (see TankDef.murky).

import * as THREE from 'three';
import type { Sim } from '../core/sim.ts';
import type { RoomDesc } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { OUTLINE, outlineOf, toonRamp } from './style.ts';
import { setLayer } from './layers.ts';

/**
 * Clear water: its colour just under the surface and deep down, its surface, the line along the waterline, a stream,
 * and the foam along the waterline and where a stream lands: one blue, the same in every palette.
 */
const SHALLOW = '#46c1f2', DEEP = '#1565c9', SURFACE = '#bde7fa', EDGE = '#1c67a3', STREAM = '#b4e3fa', FOAM = '#f5fcff';
/** Murky water's body, its surface, the lines along its edges, and a stream of it: one brown, the same in every palette. */
const MURK = '#6b5536', MURK_SURFACE = '#97805a', MURK_EDGE = '#3f311d', MURK_STREAM = '#8a7149';
const PIPE = '#b9784a';
/**
 * How deep (metres) clear water has turned two thirds of the way from its colour just under the surface to its colour
 * deep down, and how solid it is at each. Its far walls and floor are drawn as well as its near ones, so a sight line
 * through it crosses it twice, and each is drawn less solid than the water looks.
 */
const DEPTH_SCALE = 0.15, SHALLOW_OPACITY = 0.28, DEEP_OPACITY = 0.55;
/**
 * The share of clear water's colour, standing or falling, that shows whatever light falls on it: light goes through
 * water, so it does not darken as a painted face does when turned from the light.
 */
const GLOW = 0.5;
/**
 * Clear water's surface: how solid it is seen from straight above; how solid seen edge on, and how far it pales toward
 * the foam there, as water reflects more of the room the lower it is seen; and how sharply it turns so as it turns away.
 */
const SURFACE_OPACITY = 0.4, SURFACE_RIM_OPACITY = 0.85, SURFACE_RIM_PALE = 0.5, SURFACE_RIM_POWER = 2;
/** The foam along clear water's waterline, on the surface and down the sides: how wide (metres), how solid, how white. */
const FOAM_WIDTH = 0.008, FOAM_OPACITY = 0.7, FOAM_WHITE = 0.75;
/** A stream's radius for its rate (cubic metres a second): as wide as it would be at about 1.6 m/s, and never a thread. */
const streamRadius = (rate: number) => 0.006 + Math.sqrt(rate / 5);
/**
 * A falling stream narrows as it speeds up: its radius goes as the minus quarter power of one plus how far it has
 * fallen over this (metres), the height water falls to reach the 1.6 m/s streamRadius takes it to start at.
 */
const FALL_SCALE = 0.13;
/** A falling stream's radius, `fallen` metres below where it starts to fall at `radius`. */
const narrowed = ({ radius, fallen }: { radius: number; fallen: number }) => radius * Math.pow(1 + fallen / FALL_SCALE, -0.25);
/** How solid a clear stream is seen square on, and edge on. */
const STREAM_OPACITY = 0.6, STREAM_RIM_OPACITY = 0.95;
/**
 * The streak of light down a clear stream, broken into dashes as it falls: how far apart they are (metres), what share
 * of the way between them each runs, and how fast they run down (metres a second).
 */
const DASH_SPACING = 0.09, DASH_SHARE = 0.55, DASH_SPEED = 0.9;
/** How thick the ink is round a stream, and the lines along the water's edges. */
const STREAM_INK = 0.004, EDGE_LINE = 0.0035;
/**
 * Where a stream lands on water, rings run out from it: how many at once, how long each takes (seconds), and how far
 * past the stream each runs (metres), and twice the stream's radius further; never as far as the tank's walls.
 */
const RIPPLES = 3, RIPPLE_TIME = 1.1, RIPPLE_REACH = 0.05;
/**
 * Where a stream lands, drops splash up and out: how many, how long a hop takes (seconds), and how far out and how high
 * each hops (metres), and further for a wider stream (see splash); on water, never past where its rings run to.
 */
const DROPS = 5, HOP_TIME = 0.45, HOP_OUT = 0.02, HOP_UP = 0.012;
/**
 * A stream is still drawn this long after it stops (seconds of the room's time), so a spill that runs one step and
 * not the next, from a tank brimming at its rim, does not flicker; and one starting this near (metres) where a stream
 * was last drawn is that stream.
 */
const LINGER = 0.25, SAME = 0.02;
/** A stream lands on a tank's water if it ends this near (metres) the tank's level. */
const ON_WATER = 0.005;

export interface WaterView {
  group: THREE.Group;
  /** What the crosshair stops at: each murky tank's water, its surface and its sides. Clear water it passes through. */
  surfaces: THREE.Object3D[];
  update(sim: Sim): void;
}

export function buildWater(desc: RoomDesc): WaterView | null {
  if (!desc.water) return null;
  const group = new THREE.Group();
  const ramp = toonRamp();
  const up = new THREE.Vector3(0, 1, 0);
  const v3 = (p: Vec3) => new THREE.Vector3(p[0], p[1], p[2]);
  /** The room's time, which runs a stream's dashes, ripples and drops. */
  const time = { value: 0 };

  // Tanks: the water's sides and bottom, its surface, and the line along its waterline, rebuilt every frame.
  const sideMaterial = clearWaterMaterial({ ramp, surface: false });
  const topMaterial = clearWaterMaterial({ ramp, surface: true });
  // Murky water hides what is in it: opaque, its sides seen from inside too, so not even a camera that went in sees out.
  const murkSideMaterial = new THREE.MeshToonMaterial({ color: MURK, gradientMap: ramp, side: THREE.DoubleSide });
  const murkTopMaterial = new THREE.MeshToonMaterial({ color: MURK_SURFACE, gradientMap: ramp, side: THREE.DoubleSide });
  // A layer forward: the water's sides lie on the faces of the tank that holds it, and would flicker against them.
  for (const material of [sideMaterial, topMaterial, murkSideMaterial, murkTopMaterial]) setLayer(material, 1);
  const edgeMaterial = new THREE.MeshBasicMaterial({ color: EDGE });
  const murkEdgeMaterial = new THREE.MeshBasicMaterial({ color: MURK_EDGE });
  // Two layers forward, so the lines show over the water and the glass it stands against.
  setLayer(edgeMaterial, 2);
  setLayer(murkEdgeMaterial, 2);
  const rod = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0);
  const surfaces: THREE.Object3D[] = [];
  /** A mesh of `size` corners for a tank's water; one of murky water stops the crosshair (see surfaces). */
  const mesh = ({ size, material, murky }: { size: number; material: THREE.Material; murky: boolean }) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(size * 3), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(size * 3), 3));
    geo.setAttribute('fromWaterline', new THREE.BufferAttribute(new Float32Array(size), 1));
    const m = new THREE.Mesh(geo, material);
    m.frustumCulled = false;
    if (murky) surfaces.push(m);
    else m.raycast = () => {};
    group.add(m);
    return m;
  };
  const tanks = desc.water.tanks.map((t) => {
    const murky = !!t.murky;
    return {
      id: t.id, murky,
      sides: mesh({ size: 96, material: murky ? murkSideMaterial : sideMaterial, murky }),
      top: mesh({ size: 24, material: murky ? murkTopMaterial : topMaterial, murky }),
      edgeMaterial: murky ? murkEdgeMaterial : edgeMaterial,
      edges: [] as THREE.Mesh[],
    };
  });

  /**
   * Fill a mesh with triangles, relative to `origin`, flat shaded, each corner marked with how far it lies from the
   * waterline (see clearWaterMaterial).
   */
  const fill = ({ mesh, triangles, origin }: { mesh: THREE.Mesh; triangles: { corners: Vec3[]; fromWaterline: number[] }[]; origin: THREE.Vector3 }) => {
    const positions = mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    const normals = mesh.geometry.getAttribute('normal') as THREE.BufferAttribute;
    const marks = mesh.geometry.getAttribute('fromWaterline') as THREE.BufferAttribute;
    let count = 0;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), normal = new THREE.Vector3();
    for (const triangle of triangles) {
      if (count + 3 > positions.count) break;
      a.set(...triangle.corners[0]).sub(origin);
      b.set(...triangle.corners[1]).sub(origin);
      c.set(...triangle.corners[2]).sub(origin);
      normal.subVectors(c, b).cross(new THREE.Vector3().subVectors(a, b)).normalize();
      [a, b, c].forEach((corner, index) => {
        positions.setXYZ(count, corner.x, corner.y, corner.z);
        normals.setXYZ(count, normal.x, normal.y, normal.z);
        marks.setX(count, triangle.fromWaterline[index]);
        count++;
      });
    }
    mesh.geometry.setDrawRange(0, count);
    positions.needsUpdate = normals.needsUpdate = marks.needsUpdate = true;
  };
  /** A tank's water as fans over its faces, each corner marked with how far it lies below `level`. */
  const bodyTriangles = ({ faces, level }: { faces: Vec3[][]; level: number }) => faces.flatMap((face) =>
    face.slice(1, -1).map((_, index) => {
      const corners = [face[0], face[index + 1], face[index + 2]];
      return { corners, fromWaterline: corners.map((corner) => Math.max(0, level - corner[1])) };
    }));
  /**
   * A tank's surface as a fan about its middle, each corner marked with how far it lies in from the surface's edge: the
   * middle with how far it is from the edge across from it, each corner on the edge with none, so the marks run evenly
   * across each triangle from that edge.
   */
  const surfaceTriangles = ({ surface }: { surface: Vec3[] }) => {
    if (surface.length < 3) return [];
    const middle = surface.reduce<Vec3>((sum, corner) => [sum[0] + corner[0], sum[1] + corner[1], sum[2] + corner[2]], [0, 0, 0])
      .map((total) => total / surface.length) as Vec3;
    return surface.map((corner, index) => {
      const next = surface[(index + 1) % surface.length];
      return { corners: [middle, corner, next], fromWaterline: [distanceToEdge({ point: middle, from: corner, to: next }), 0, 0] };
    });
  };

  /** Lay a rod of radius r from a to b. */
  const lay = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, r: number) => {
    const d = b.clone().sub(a);
    m.position.copy(a);
    m.scale.set(r, Math.max(d.length(), 1e-4), r);
    m.quaternion.setFromUnitVectors(up, d.normalize());
  };

  // Streams: a column from where the water starts to fall, narrowing as it falls; a short run from the rim over the lip;
  // a ring where it lands, rings running out over the water it lands on, and drops splashing up. Each column is inked
  // round its edge, as a part is, so a still frame shows a stream, not a rod. The column's rings bunch toward its top,
  // where it narrows fastest.
  const column = new THREE.CylinderGeometry(1, 1, 1, 14, 16).translate(0, -0.5, 0);
  const columnPositions = column.getAttribute('position') as THREE.BufferAttribute;
  for (let index = 0; index < columnPositions.count; index++) columnPositions.setY(index, -(columnPositions.getY(index) ** 2));
  const lipGeo = new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0);
  const ringGeo = new THREE.TorusGeometry(1, 0.28, 6, 20).rotateX(Math.PI / 2);
  const rippleGeo = new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2);
  const dropGeo = new THREE.IcosahedronGeometry(1, 1);
  const fallMaterial = streamMaterial({ ramp, murky: false, falling: true, time });
  const splashMaterial = streamMaterial({ ramp, murky: false, falling: false, time });
  // Murky water running out of its tank is as murky as in it.
  const murkFallMaterial = streamMaterial({ ramp, murky: true, falling: true, time });
  const murkSplashMaterial = streamMaterial({ ramp, murky: true, falling: false, time });
  const fallInk = streamInk({ color: EDGE });
  const murkFallInk = streamInk({ color: MURK_EDGE });
  // Where clear water lands on water, its ring is foam.
  const foamMaterial = new THREE.MeshToonMaterial({ color: FOAM, gradientMap: ramp, transparent: true, opacity: 0.85 });
  interface StreamMeshes {
    fall: THREE.Mesh; fallInk: THREE.Mesh; lip: THREE.Mesh; ring: THREE.Mesh; ripples: THREE.Mesh[]; drops: THREE.Mesh[];
    start: THREE.Vector3; end: THREE.Vector3; seen: number; lipped: boolean;
    /** Its radius where it lands; and, landing on water, how far out its rings may run. */
    landingRadius: number; rippleReach: number | null;
  }
  const streams: StreamMeshes[] = [];
  const stream = (i: number) => {
    if (streams[i]) return streams[i];
    const make = (geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.raycast = () => {}; group.add(m); return m; };
    const fall = make(column, fallMaterial);
    const ink = new THREE.Mesh(column, fallInk);
    ink.raycast = () => {};
    fall.add(ink);
    // Each ring fades on its own, so has its own material; two layers forward, so it lies over the water's surface.
    const ripples = Array.from({ length: RIPPLES }, () => {
      const material = new THREE.MeshBasicMaterial({ color: FOAM, transparent: true, depthWrite: false });
      setLayer(material, 2);
      return make(rippleGeo, material);
    });
    const drops = Array.from({ length: DROPS }, () => make(dropGeo, splashMaterial));
    return (streams[i] = {
      fall, fallInk: ink, lip: make(lipGeo, splashMaterial), ring: make(ringGeo, splashMaterial), ripples, drops,
      start: new THREE.Vector3(Infinity, 0, 0), end: new THREE.Vector3(), seen: -Infinity, lipped: false, landingRadius: 0, rippleReach: null,
    });
  };
  /** Run a stream's rings out over the water it lands on, and hop its drops, as the room's time now has them. */
  const splash = ({ meshes }: { meshes: StreamMeshes }) => {
    meshes.ripples.forEach((ripple, index) => {
      ripple.visible = meshes.fall.visible && meshes.rippleReach !== null;
      if (!ripple.visible) return;
      const phase = (time.value / RIPPLE_TIME + index / RIPPLES) % 1;
      const radius = meshes.landingRadius * 1.3 + meshes.rippleReach! * phase;
      ripple.position.set(meshes.end.x, meshes.end.y + 0.003, meshes.end.z);
      ripple.scale.setScalar(radius);
      (ripple.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - phase) * Math.min(1, phase * 8);
    });
    const hopOut = Math.min(HOP_OUT + meshes.landingRadius * 1.5, meshes.rippleReach ?? Infinity);
    meshes.drops.forEach((drop, index) => {
      drop.visible = meshes.fall.visible;
      if (!drop.visible) return;
      // Each hop goes out a new way, so the drops do not stand in a ring.
      const hops = time.value / HOP_TIME + index / DROPS;
      const phase = hops % 1, way = index * 2.4 + Math.floor(hops) * 1.7;
      const out = hopOut * (0.3 + 0.7 * phase), height = (HOP_UP + meshes.landingRadius * 2.5) * 4 * phase * (1 - phase);
      drop.position.set(meshes.end.x + Math.cos(way) * out, meshes.end.y + height, meshes.end.z + Math.sin(way) * out);
      drop.scale.setScalar(Math.max(0.0025, meshes.landingRadius * 0.3) * (1 - 0.4 * phase));
    });
  };

  // Pipes: a run of straight lengths with a ball at each bend, a flange at each tank and a collar at a spout, rebuilt
  // when an end moves with its tank.
  const pipeMaterial = new THREE.MeshToonMaterial({ color: PIPE, gradientMap: ramp });
  const pipes = desc.water.pipes.map((p) => ({ def: p, group: new THREE.Group(), path: [] as Vec3[] }));
  for (const p of pipes) group.add(p.group);
  const buildPipe = (p: (typeof pipes)[number], path: Vec3[]) => {
    for (const c of p.group.children) (c as THREE.Mesh).geometry.dispose();
    p.group.clear();
    const R = p.def.bore + 0.012;
    const piece = (geo: THREE.BufferGeometry, at: THREE.Vector3, dir?: THREE.Vector3) => {
      const m = new THREE.Mesh(geo, pipeMaterial);
      m.position.copy(at);
      if (dir) m.quaternion.setFromUnitVectors(up, dir);
      m.add(outlineOf(m, OUTLINE / 2));
      m.raycast = () => {};
      p.group.add(m);
    };
    const pts = path.map(v3);
    for (let i = 0; i + 1 < pts.length; i++) {
      const d = pts[i + 1].clone().sub(pts[i]);
      const len = d.length();
      if (len < 1e-4) continue;
      piece(new THREE.CylinderGeometry(R, R, len, 16).translate(0, len / 2, 0), pts[i], d.normalize());
      if (i > 0) piece(new THREE.SphereGeometry(R * 1.12, 16, 10), pts[i]);
    }
    const end = (at: THREE.Vector3, toward: THREE.Vector3, r: number, l: number) => {
      const d = toward.clone().sub(at);
      if (d.lengthSq() < 1e-8) return;
      piece(new THREE.CylinderGeometry(r, r, l, 18).translate(0, l / 2, 0), at, d.normalize());
    };
    end(pts[0], pts[1], R * 1.7, 0.02);
    const last = pts.length - 1;
    end(pts[last], pts[last - 1], 'tank' in p.def.to ? R * 1.7 : R * 1.25, 'tank' in p.def.to ? 0.02 : 0.05);
  };

  return {
    group,
    surfaces,
    update(sim) {
      const water = sim.water;
      if (!water) return;
      time.value = sim.time;
      for (const t of tanks) {
        const solid = water.solid(t.id);
        t.sides.visible = t.top.visible = !!solid;
        for (const e of t.edges) e.visible = false;
        if (!solid) continue;
        // Placed at the water's middle, so it is drawn in turn with the glass round it.
        const corners = solid.faces.flat();
        const origin = corners.reduce((m, p) => m.add(v3(p)), new THREE.Vector3()).divideScalar(corners.length);
        t.sides.position.copy(origin);
        t.top.position.copy(origin);
        const level = Math.max(...corners.map((corner) => corner[1]));
        fill({ mesh: t.sides, triangles: bodyTriangles({ faces: solid.faces, level }), origin });
        fill({ mesh: t.top, triangles: surfaceTriangles({ surface: solid.surface }), origin });
        if (t.murky) {
          // Found by the crosshair where it is now, not where it was last drawn.
          for (const m of [t.sides, t.top]) {
            m.geometry.computeBoundingSphere();
            m.updateMatrixWorld();
          }
        }
        // Lines along the waterline, which is what shows the level from across the room: the rest of clear water's
        // edges lie along its tank's. Murky water, and water brimming over every rim, is lined along every edge.
        const lined = t.murky || solid.surface.length < 3 ? solid.faces : [solid.surface];
        let k = 0;
        for (const poly of lined) {
          for (let i = 0; i < poly.length; i++) {
            const a = v3(poly[i]), b = v3(poly[(i + 1) % poly.length]);
            if (a.distanceTo(b) < 1e-3) continue;
            let m = t.edges[k];
            if (!m) { m = new THREE.Mesh(rod, t.edgeMaterial); m.raycast = () => {}; group.add(m); t.edges.push(m); }
            lay(m, a, b, EDGE_LINE);
            m.visible = true;
            k++;
          }
        }
      }
      const drawn = new Set<number>();
      const lingers = (j: number) => { const since = sim.time - streams[j].seen; return since >= 0 && since < LINGER; };
      for (const s of water.streams) {
        if (s.hidden) continue;
        const start = v3(s.start), end = v3(s.end), from = v3(s.from);
        // Drawn by the same meshes as when it last ran, else by any not still lingering.
        let i = streams.findIndex((st, j) => !drawn.has(j) && st.start.distanceTo(start) < SAME);
        if (i < 0) i = streams.findIndex((_, j) => !drawn.has(j) && !lingers(j));
        if (i < 0) i = streams.length;
        drawn.add(i);
        const st = stream(i);
        st.start.copy(start);
        st.end.copy(end);
        st.seen = sim.time;
        const r = streamRadius(s.rate);
        const len = Math.max(start.y - end.y, 1e-3);
        st.landingRadius = narrowed({ radius: r, fallen: len });
        // On water, its rings run out no nearer the tank's walls than a little way in.
        const landed = s.into === null ? null : water.solid(s.into);
        const onWater = !!landed && landed.surface.length >= 3 && Math.abs(end.y - water.level(s.into!)) < ON_WATER;
        st.rippleReach = onWater
          ? Math.min(RIPPLE_REACH + st.landingRadius * 2, distanceToSurfaceEdge({ point: s.end, surface: landed!.surface }) - st.landingRadius * 1.3 - 0.004)
          : null;
        if (st.rippleReach !== null && st.rippleReach < 0.005) st.rippleReach = null;
        st.fall.material = s.murky ? murkFallMaterial : fallMaterial;
        st.fallInk.material = s.murky ? murkFallInk : fallInk;
        st.lip.material = s.murky ? murkSplashMaterial : splashMaterial;
        st.ring.material = s.murky ? murkSplashMaterial : onWater ? foamMaterial : splashMaterial;
        for (const drop of st.drops) drop.material = s.murky ? murkSplashMaterial : splashMaterial;
        st.fall.position.copy(start);
        st.fall.scale.set(r, len, r);
        st.fallInk.scale.set(1 + STREAM_INK / r, 1, 1 + STREAM_INK / r);
        st.fall.visible = true;
        st.lip.visible = st.lipped = from.distanceTo(start) > 1e-3;
        if (st.lip.visible) lay(st.lip, from, start, r);
        st.ring.position.set(end.x, end.y + 0.004, end.z);
        st.ring.scale.setScalar(st.landingRadius * 1.9);
        st.ring.visible = true;
      }
      streams.forEach((st, j) => {
        if (!drawn.has(j)) {
          st.fall.visible = st.ring.visible = lingers(j);
          st.lip.visible = st.lipped && lingers(j);
        }
        splash({ meshes: st });
      });
      for (const p of pipes) {
        const path = water.pipePath(p.def.id);
        const moved = path.length !== p.path.length || path.some((q, j) => Math.abs(q[0] - p.path[j][0]) + Math.abs(q[1] - p.path[j][1]) + Math.abs(q[2] - p.path[j][2]) > 1e-3);
        if (moved) { buildPipe(p, path); p.path = path; }
      }
    },
  };
}

/** How far `point` lies from the line through `from` and `to`, seen from above. */
function distanceToEdge({ point, from, to }: { point: Vec3; from: Vec3; to: Vec3 }): number {
  const alongX = to[0] - from[0], alongZ = to[2] - from[2];
  const length = Math.hypot(alongX, alongZ);
  if (length < 1e-9) return Math.hypot(point[0] - from[0], point[2] - from[2]);
  return Math.abs(alongX * (point[2] - from[2]) - alongZ * (point[0] - from[0])) / length;
}

/** How far `point`, inside a surface (its corners in order round it), lies from the nearest of its edges, seen from above. */
function distanceToSurfaceEdge({ point, surface }: { point: Vec3; surface: Vec3[] }): number {
  return Math.min(...surface.map((corner, index) => distanceToEdge({ point, from: corner, to: surface[(index + 1) % surface.length] })));
}

const glslFloat = (value: number) => value.toFixed(4);

/** A band `width` either side of `at`, its edges softened over `blur`, the change in `d` across a pixel. */
const BAND = /* glsl */ `
  float waterBand(float d, float at, float width, float blur) {
    return 1.0 - smoothstep(width - blur, width + blur, abs(d - at));
  }
`;

/**
 * Clear water's material. Its body runs from SHALLOW just under the surface to DEEP deep down, and is more solid as it
 * deepens; its surface is clear seen from above, and paler and more solid edge on. Both are foamy along the waterline.
 * Each corner is marked with how far it lies from the waterline (see fill). Drawn on both sides, so that the far walls
 * and floor of the water show through its near side and through its surface.
 */
function clearWaterMaterial({ ramp, surface }: { ramp: THREE.Texture; surface: boolean }): THREE.MeshToonMaterial {
  const material = new THREE.MeshToonMaterial({
    color: surface ? SURFACE : SHALLOW, gradientMap: ramp, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    if (surface) shader.defines = { ...shader.defines, WATER_SURFACE: '' };
    Object.assign(shader.uniforms, { waterDeep: { value: new THREE.Color(DEEP) }, waterFoam: { value: new THREE.Color(FOAM) } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float fromWaterline;\nvarying float vFromWaterline;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFromWaterline = fromWaterline;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 waterDeep, waterFoam;\nvarying float vFromWaterline;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${CLEAR_COLOUR}`)
      .replace('#include <opaque_fragment>', `${CLEAR_LIGHT}\n#include <opaque_fragment>`);
  };
  // The body and the surface compile to different programs.
  material.customProgramCacheKey = () => (surface ? 'water-surface' : 'water-body');
  return material;
}

// Runs before the water is lit: its colour and how solid it is, by depth.
const CLEAR_COLOUR = /* glsl */ `
  #ifdef WATER_SURFACE
    diffuseColor.a = ${glslFloat(SURFACE_OPACITY)};
  #else
    float deep = 1.0 - exp(-vFromWaterline / ${glslFloat(DEPTH_SCALE)});
    diffuseColor = vec4(mix(diffuseColor.rgb, waterDeep, deep), mix(${glslFloat(SHALLOW_OPACITY)}, ${glslFloat(DEEP_OPACITY)}, deep));
  #endif
`;

// Runs once the light on the water is worked out (outgoingLight), before it is written out.
const CLEAR_LIGHT = /* glsl */ `
  outgoingLight = mix(outgoingLight, diffuseColor.rgb, ${glslFloat(GLOW)});
  #ifdef WATER_SURFACE
    float facing = abs(dot(normal, normalize(vViewPosition)));
    float rim = pow(1.0 - facing, ${glslFloat(SURFACE_RIM_POWER)});
    diffuseColor.a = mix(diffuseColor.a, ${glslFloat(SURFACE_RIM_OPACITY)}, rim);
    outgoingLight = mix(outgoingLight, waterFoam, rim * ${glslFloat(SURFACE_RIM_PALE)});
  #endif
  float foamBlur = fwidth(vFromWaterline);
  float foam = 1.0 - smoothstep(${glslFloat(FOAM_WIDTH)} - foamBlur, ${glslFloat(FOAM_WIDTH)} + foamBlur, vFromWaterline);
  outgoingLight = mix(outgoingLight, waterFoam, foam * ${glslFloat(FOAM_WHITE)});
  diffuseColor.a = max(diffuseColor.a, foam * ${glslFloat(FOAM_OPACITY)});
`;

/** Narrows a falling column as the water speeds up (see FALL_SCALE): the column runs down from 0 to -1, scaled to its length. */
const TAPER = /* glsl */ `
  transformed.xz *= pow(1.0 + max(-position.y, 0.0) * length(modelMatrix[1].xyz) / ${glslFloat(FALL_SCALE)}, -0.25);
`;

/**
 * A stream's material, clear or murky; `falling` for its column, else for the run over a rim and the splash where it
 * lands. A falling column narrows as the water speeds up. Clear water is more solid toward its edges, and streaked with
 * light down its upper left, as round glass is (glass.ts); down a falling column the streak is broken into dashes that
 * run down it, by the room's `time`.
 */
function streamMaterial({ ramp, murky, falling, time }: { ramp: THREE.Texture; murky: boolean; falling: boolean; time: { value: number } }): THREE.MeshToonMaterial {
  const material = murky
    ? new THREE.MeshToonMaterial({ color: MURK_STREAM, gradientMap: ramp })
    : new THREE.MeshToonMaterial({ color: STREAM, gradientMap: ramp, transparent: true });
  material.onBeforeCompile = (shader) => {
    shader.defines = { ...shader.defines, ...(murky ? {} : { STREAM_CLEAR: '' }), ...(falling ? { STREAM_FALLING: '' } : {}) };
    shader.uniforms.waterTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vStreamHeight;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef STREAM_FALLING\n${TAPER}\n#endif\nvStreamHeight = (modelMatrix * vec4(transformed, 1.0)).y;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float waterTime;\nvarying float vStreamHeight;\n${BAND}`)
      .replace('#include <opaque_fragment>', `${STREAM_LIGHT}\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `stream-${murky ? 'murky' : 'clear'}-${falling ? 'falling' : 'splash'}`;
  return material;
}

// Runs once the light on a stream is worked out (outgoingLight), before it is written out.
const STREAM_LIGHT = /* glsl */ `
  #ifdef STREAM_CLEAR
    outgoingLight = mix(outgoingLight, diffuseColor.rgb, ${glslFloat(GLOW)});
    float facing = abs(dot(normal, normalize(vViewPosition)));
    diffuseColor.a = mix(${glslFloat(STREAM_OPACITY)}, ${glslFloat(STREAM_RIM_OPACITY)}, pow(1.0 - facing, 2.0));
    float towardLight = dot(normal.xy, vec2(-0.70710678, 0.70710678));
    float glint = waterBand(towardLight, 0.55, 0.15, fwidth(towardLight));
    #ifdef STREAM_FALLING
      float along = (vStreamHeight + waterTime * ${glslFloat(DASH_SPEED)}) / ${glslFloat(DASH_SPACING)};
      glint *= waterBand(fract(along), 0.5, ${glslFloat(DASH_SHARE / 2)}, fwidth(along));
    #endif
    outgoingLight = mix(outgoingLight, vec3(1.0), glint * 0.85);
  #endif
`;

/** The ink round a falling column, narrowing with it. */
function streamInk({ color }: { color: string }): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${TAPER}`);
  };
  material.customProgramCacheKey = () => 'stream-ink';
  return material;
}
