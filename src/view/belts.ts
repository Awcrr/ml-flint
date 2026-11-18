//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Belts and chains, laid round their pulleys every frame, and the grooved pulleys and toothed sprockets they run on.
//
// A belt is a flat band inked round its edges; a chain a run of links, inner and outer by turns. Each frame they are
// laid along their path from where they have run to, so marks on them travel with them: a belt carries a laced seam
// and a clip and a chain one brass link, and a still frame shows how far it has run. A slack one sags, in its own
// plane. Where a crossed belt's two runs cross, one passes in front of the other.

import * as THREE from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Sim } from '../core/sim.ts';
import type { BeltDef, PartDef, RoomDesc } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { BELT_THICK, CHAIN_PITCH, type BeltState } from '../core/belts.ts';
import { CONTACT_OUTLINE, OUTLINE_INK, colourIn, toonRamp, type Palette } from './style.ts';

/** The deepest a slack run sags, as a share of its span: plainly loose, never a loop. */
const SAG = 0.22;
/** How finely a belt is laid along its path (metres between cross-sections). */
const BELT_STEP = 0.01;
/** How long each mark on a belt is, and how far it stands proud of the band, so it shows even edge on (metres). */
const MARK = 0.07, PROUD = 0.0025;
/** A belt's own colour and its marks': not the worked parts' colour, so nothing on a belt looks like a handle. */
const BELT = '#3d322b', SEAM = '#efe4c6', CLIP = '#a3adb3';
const STEEL = '#8a949c', BRASS = '#d4a64a';

const ink = new THREE.MeshBasicMaterial({ color: OUTLINE_INK, side: THREE.BackSide });

interface Drawn { def: BeltDef; update(sim: Sim): void }

/** Every belt and chain in a room, in one group, and how to lay them out each frame. */
export function buildBelts(desc: RoomDesc, palette: Palette): { group: THREE.Group; update(sim: Sim): void } {
  const group = new THREE.Group();
  const ramp = toonRamp();
  const drawn: Drawn[] = desc.belts.map((def) => (def.kind === 'chain' ? chain(def, group, ramp, palette) : belt(def, group, ramp, palette)));
  return { group, update: (sim) => { for (const d of drawn) d.update(sim); } };
}

/**
 * Points along each arc a belt lies in round its pulleys (see BeltArc), with Math's own sines: drawn only, they need no
 * exact ones.
 */
function arcPoints({ state }: { state: BeltState }): Vec3[][] {
  return state.arcs.map((arc) => Array.from({ length: arc.steps + 1 }, (_, k) => {
    const angle = arc.from + (arc.turn * k) / arc.steps;
    return arc.at(Math.cos(angle), Math.sin(angle));
  }));
}

/**
 * The belt's middle line round its loop where it is now (`st`, from Sim.belt): each pulley's arc and the runs between
 * them, a crossing run moved along the normal to its side, a slack belt's runs sagging by its slack. It starts where
 * the belt comes onto its first pulley.
 */
function loop({ st, def, offset }: { st: BeltState; def: BeltDef; offset: number }): THREE.Vector3[] {
  const n = new THREE.Vector3(...st.normal);
  const arcs = arcPoints({ state: st }).map((a) => a.map((p) => new THREE.Vector3(...p)));
  const count = arcs.length;
  // Each run from the end of one arc to the start of the next.
  const runs = arcs.map((a, x) => [a[a.length - 1], arcs[(x + 1) % count][0]] as const);
  const spans = runs.map(([a, b]) => a.distanceTo(b));
  // The slack, shared among the open runs by length (not the short chords between pulleys nearly touching).
  const slack = st.taut ? 0 : def.length - st.path;
  const open = spans.reduce((t, s) => t + (s > 0.05 ? s : 0), 0);
  const pts: THREE.Vector3[] = [];
  arcs.forEach((arc, x) => {
    const from = st.crossing[(x + count - 1) % count], to = st.crossing[x];
    arc.forEach((p, k) => {
      if (k === arc.length - 1 && spans[x] < 1e-4) return;
      const side = arc.length > 1 ? from + ((to - from) * k) / (arc.length - 1) : to;
      pts.push(p.clone().addScaledVector(n, side * offset));
    });
    const [a, b] = runs[x], s = spans[x];
    const extra = slack > 0 && s > 0.05 ? (slack * s) / open : 0;
    // A shallow curve over a span s that sags by d is longer by 8d²/3s.
    const d = Math.min(Math.sqrt((3 * s * extra) / 8), SAG * s);
    if (d < 1e-3) return;
    // Down, across the run, in the belt's plane (never out of it, down through a table under pulleys on upright
    // axles); for a run that stands near upright, or a belt lying flat, out of the loop.
    const u = b.clone().sub(a).divideScalar(s);
    const down = new THREE.Vector3(0, -1, 0).addScaledVector(u, u.y).addScaledVector(n, n.y);
    const out = new THREE.Vector3(...st.outward[x]);
    const bow = down.clone().addScaledVector(out, Math.max(0, 1 - down.length() / 0.3)).normalize();
    const pieces = Math.max(4, Math.ceil(s / 0.04));
    for (let k = 1; k < pieces; k++) {
      const t = k / pieces;
      pts.push(a.clone().lerp(b, t).addScaledVector(bow, 4 * d * t * (1 - t)).addScaledVector(n, to * offset));
    }
  });
  return pts;
}

/**
 * How far along its loop a belt's marks (or a chain's brass link) start: halfway along its first run as the room builds
 * it, so they are in view, not hidden in a pulley's groove.
 */
function startOf({ st }: { st: BeltState }): number {
  const arcs = arcPoints({ state: st });
  const arc = arcs[0], next = arcs[1 % arcs.length][0];
  let s = 0;
  for (let k = 1; k < arc.length; k++) s += Math.hypot(arc[k][0] - arc[k - 1][0], arc[k][1] - arc[k - 1][1], arc[k][2] - arc[k - 1][2]);
  const end = arc[arc.length - 1];
  return s + Math.hypot(next[0] - end[0], next[1] - end[1], next[2] - end[2]) / 2;
}

/** `count` points along a closed line at even spacing, the first `start` metres along it. */
function along(pts: THREE.Vector3[], start: number, count: number): THREE.Vector3[] {
  const m = pts.length;
  const cum = [0];
  for (let i = 0; i < m; i++) cum.push(cum[i] + pts[i].distanceTo(pts[(i + 1) % m]));
  const total = cum[m];
  const at: THREE.Vector3[] = [];
  let seg = 0;
  const first = ((start % total) + total) % total;
  for (let k = 0; k < count; k++) {
    let s = first + (k * total) / count;
    if (s >= total) s -= total;
    if (s < cum[seg]) seg = 0;
    while (seg < m - 1 && cum[seg + 1] < s) seg++;
    const len = cum[seg + 1] - cum[seg];
    at.push(pts[seg].clone().lerp(pts[(seg + 1) % m], len > 0 ? (s - cum[seg]) / len : 0));
  }
  return at;
}

/**
 * A flat belt: a band of rectangular section laid along its loop, with an inked shell round it a little bigger, drawn
 * from inside. Its cross-sections are spaced evenly from where it has run to, so its two marks (a laced seam and a
 * steel clip, each a little proud of the band), always the first cross-sections and the ones halfway round, travel
 * with it.
 */
function belt(def: BeltDef, group: THREE.Group, ramp: THREE.Texture, palette: Palette): Drawn {
  const count = Math.max(48, Math.min(1500, Math.round(def.length / BELT_STEP)));
  const band = ribbon(count), shell = ribbon(count);
  const colour = new THREE.Color(def.color === undefined ? BELT : colourIn({ palette, colour: def.color }));
  const marks = [new THREE.Color(SEAM), new THREE.Color(CLIP)];
  const long = Math.max(2, Math.round(MARK / (def.length / count)));
  const colours = new Float32Array(count * 8 * 3), proud = new Float32Array(count);
  for (let k = 0; k < count; k++) {
    const mark = k < long ? 0 : k >= count >> 1 && k < (count >> 1) + long ? 1 : -1;
    const c = mark < 0 ? colour : marks[mark];
    // The marks stand proud, but for their first and last cross-sections, so their ends step up square.
    if (mark >= 0 && k % (count >> 1) > 0 && k % (count >> 1) < long - 1) proud[k] = PROUD;
    for (let v = 0; v < 8; v++) colours.set([c.r, c.g, c.b], (k * 8 + v) * 3);
  }
  band.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  const mesh = new THREE.Mesh(band, new THREE.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: ramp }));
  const line = new THREE.Mesh(shell, ink);
  for (const m of [mesh, line]) { m.raycast = () => {}; m.frustumCulled = false; group.add(m); }
  let start: number | undefined;
  return {
    def,
    update(sim) {
      const st = sim.belt(def.id);
      mesh.visible = line.visible = st !== null;
      if (!st) return;
      const pts = loop({ st, def, offset: BELT_THICK });
      start ??= startOf({ st });
      const at = along(pts, start + st.travel, count);
      const n = new THREE.Vector3(...st.normal);
      lay(band, at, n, def.width / 2, BELT_THICK / 2, proud, true);
      lay(shell, at, n, def.width / 2 + CONTACT_OUTLINE, BELT_THICK / 2 + CONTACT_OUTLINE, proud, false);
    },
  };
}

/** A closed band of `count` rectangular cross-sections, each face with its own corners so it shades flat. */
function ribbon(count: number): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 8 * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 8 * 3), 3));
  const index: number[] = [];
  for (let k = 0; k < count; k++) {
    const next = (k + 1) % count;
    for (let f = 0; f < 4; f++) {
      const a = (k * 4 + f) * 2, b = a + 1, a2 = (next * 4 + f) * 2, b2 = a2 + 1;
      index.push(a, b, a2, b, b2, a2);
    }
  }
  g.setIndex(index);
  return g;
}

/**
 * Lay a band's cross-sections at points along its line: `width` either side along the normal, `thick` either side
 * across it (and `proud` more at each). Each face's two corners run along T x face normal, so it winds outwards.
 */
function lay(g: THREE.BufferGeometry, at: THREE.Vector3[], normal: THREE.Vector3, width: number, thick: number, proud: Float32Array, normals: boolean): void {
  const pos = g.getAttribute('position') as THREE.BufferAttribute, nor = g.getAttribute('normal') as THREE.BufferAttribute;
  const count = at.length;
  const t = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Vector3(), e = new THREE.Vector3();
  for (let k = 0; k < count; k++) {
    t.subVectors(at[(k + 1) % count], at[(k + count - 1) % count]).normalize();
    u.copy(normal).addScaledVector(t, -t.dot(normal)).normalize();
    v.crossVectors(t, u);
    // Faces out across the band (+v, -v) and along the normal (+u, -u): how far out each lies, and how far its corners
    // run along T x its normal.
    const w = width + proud[k] / 2, h = thick + proud[k];
    const faces: [THREE.Vector3, number, number, number][] = [[v, 1, h, w], [v, -1, h, w], [u, 1, w, h], [u, -1, w, h]];
    faces.forEach(([dir, sign, out, half], f) => {
      c.copy(dir).multiplyScalar(sign);
      e.crossVectors(t, c);
      const i = (k * 4 + f) * 2;
      pos.setXYZ(i, at[k].x + c.x * out - e.x * half, at[k].y + c.y * out - e.y * half, at[k].z + c.z * out - e.z * half);
      pos.setXYZ(i + 1, at[k].x + c.x * out + e.x * half, at[k].y + c.y * out + e.y * half, at[k].z + c.z * out + e.z * half);
      if (normals) { nor.setXYZ(i, c.x, c.y, c.z); nor.setXYZ(i + 1, c.x, c.y, c.z); }
    });
  }
  pos.needsUpdate = true;
  if (normals) nor.needsUpdate = true;
  g.computeBoundingSphere();
}

/**
 * A roller chain: its links laid end to end round its loop from where it has run to, inner and outer by turns, the
 * outer ones with pin heads. One outer link is brass, so a still frame shows how far it has run.
 */
function chain(def: BeltDef, group: THREE.Group, ramp: THREE.Texture, palette: Palette): Drawn {
  const count = Math.max(8, 2 * Math.round(def.length / (2 * CHAIN_PITCH)));
  const p = def.length / count, w = def.width, plate = Math.min(0.0025, w / 10), high = 0.62 * CHAIN_PITCH;
  const gap = w - 4 * plate;
  const link = (z: number, pins: boolean) => {
    const parts: THREE.BufferGeometry[] = [];
    for (const side of [-1, 1]) {
      const sides = new THREE.BoxGeometry(p + 0.45 * high, high, plate);
      sides.translate(0, 0, side * z);
      parts.push(sides.toNonIndexed());
      if (pins) for (const end of [-1, 1]) {
        const pin = new THREE.CylinderGeometry(0.16 * CHAIN_PITCH, 0.16 * CHAIN_PITCH, 0.003, 10);
        pin.rotateX(Math.PI / 2);
        pin.translate((end * p) / 2, 0, side * (z + plate / 2 + 0.0015));
        parts.push(pin.toNonIndexed());
      }
    }
    return mergeGeometries(parts)!;
  };
  const material = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: ramp });
  const inner = new THREE.InstancedMesh(link(gap / 2 + plate / 2, false), material, count / 2);
  const outer = new THREE.InstancedMesh(link(gap / 2 + 1.5 * plate, true), material, count / 2);
  const steel = new THREE.Color(typeof def.color === 'string' ? colourIn({ palette, colour: def.color }) : STEEL), dark = steel.clone().multiplyScalar(0.72);
  for (let i = 0; i < count / 2; i++) {
    inner.setColorAt(i, dark);
    outer.setColorAt(i, i === 0 ? new THREE.Color(BRASS) : steel);
  }
  for (const m of [inner, outer]) { m.raycast = () => {}; m.frustumCulled = false; group.add(m); }
  const x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), mid = new THREE.Vector3();
  const frame = new THREE.Matrix4();
  let start: number | undefined;
  return {
    def,
    update(sim) {
      const st = sim.belt(def.id);
      inner.visible = outer.visible = st !== null;
      if (!st) return;
      const pts = loop({ st, def, offset: 0 });
      start ??= startOf({ st }) - p / 2;
      const at = along(pts, start + st.travel, count);
      const n = new THREE.Vector3(...st.normal);
      for (let k = 0; k < count; k++) {
        const a = at[k], b = at[(k + 1) % count];
        x.subVectors(b, a).normalize();
        z.copy(n).addScaledVector(x, -x.dot(n)).normalize();
        y.crossVectors(z, x);
        mid.addVectors(a, b).multiplyScalar(0.5);
        frame.makeBasis(x, y, z).setPosition(mid);
        (k % 2 ? inner : outer).setMatrixAt(k >> 1, frame);
      }
      inner.instanceMatrix.needsUpdate = outer.instanceMatrix.needsUpdate = true;
    },
  };
}

// --- pulleys and sprockets ----------------------------------------------------------------------------------------

/** A pulley's or sprocket's shape: a rim on spokes round a hub, axis along local Y as a cylinder's. */
export function wheelGeometry(p: PartDef): THREE.BufferGeometry {
  const { radius: r, height: h } = p.shape as { radius: number; height: number };
  const parts: THREE.BufferGeometry[] = [];
  const rim = Math.max(0.012, 0.13 * r);
  if (p.wheel === 'pulley') {
    // Flanges standing out past the groove the belt lies in, either side.
    const lip = Math.max(0.01, 0.12 * r) + BELT_THICK, side = Math.max(0.005, 0.16 * h), inside = r - rim;
    parts.push(
      annulus(inside, r + lip, h / 2, 1), annulus(inside, r + lip, -h / 2, -1),
      tube(r + lip, h / 2 - side, h / 2, 1), tube(r + lip, -h / 2, -h / 2 + side, 1),
      annulus(r, r + lip, h / 2 - side, -1), annulus(r, r + lip, -h / 2 + side, 1),
      tube(r, -h / 2 + side, h / 2 - side, 1), tube(inside, -h / 2, h / 2, -1),
    );
    spokes(parts, inside, r, h);
  } else {
    // A plate with a tooth for each link of chain round its pitch circle.
    const teeth = Math.max(8, Math.round((2 * Math.PI * r) / CHAIN_PITCH)), root = r - 0.32 * CHAIN_PITCH, inside = root - rim;
    parts.push(annulus(inside, root, h / 2, 1), annulus(inside, root, -h / 2, -1), tube(root, -h / 2, h / 2, 1), tube(inside, -h / 2, h / 2, -1));
    const tooth = (a: number) => {
      const pts: THREE.Vector3[] = [];
      for (const [rr, half] of [[root - 0.05 * CHAIN_PITCH, 0.3 * CHAIN_PITCH], [r + 0.3 * CHAIN_PITCH, 0.1 * CHAIN_PITCH]]) {
        for (const s of [-1, 1]) for (const y of [-0.42 * h, 0.42 * h]) pts.push(new THREE.Vector3(rr, y, s * half));
      }
      const g = new ConvexGeometry(pts);
      g.rotateY(-a);
      return g.toNonIndexed();
    };
    for (let i = 0; i < teeth; i++) parts.push(tooth(((i + 0.5) / teeth) * 2 * Math.PI));
    spokes(parts, inside, r, h);
  }
  // Merged with positions and normals only: the hull teeth have no uv.
  return mergeGeometries(parts.map((g) => { const flat = g.index ? g.toNonIndexed() : g; flat.deleteAttribute('uv'); return flat; }))!;
}

/** Five spokes from a hub out to the rim's inside, and the hub. */
function spokes(parts: THREE.BufferGeometry[], inside: number, r: number, h: number): void {
  const hub = Math.max(0.014, 0.24 * r);
  const c = new THREE.CylinderGeometry(hub, hub, h * 1.15, 20);
  parts.push(c.toNonIndexed());
  for (let i = 0; i < 5; i++) {
    const len = inside - hub * 0.7 + 0.004;
    const s = new THREE.BoxGeometry(len, Math.max(0.006, 0.45 * h), Math.max(0.008, 0.15 * r));
    s.translate(hub * 0.7 + len / 2, 0, 0);
    s.rotateY((i / 5) * 2 * Math.PI);
    parts.push(s.toNonIndexed());
  }
}

const SEGMENTS = 48;

/** A flat ring from r0 to r1 at height y, facing up (+1) or down (-1). */
function annulus(r0: number, r1: number, y: number, facing: 1 | -1): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const a = (i / SEGMENTS) * 2 * Math.PI, b = ((i + 1) / SEGMENTS) * 2 * Math.PI;
    const p = (rr: number, t: number) => [rr * Math.cos(t), y, rr * Math.sin(t)];
    // Going round from a to b about +Y, a face winds facing down; swap two corners to face up.
    const quad = [p(r0, a), p(r1, a), p(r1, b), p(r0, a), p(r1, b), p(r0, b)];
    if (facing > 0) { [quad[1], quad[2]] = [quad[2], quad[1]]; [quad[4], quad[5]] = [quad[5], quad[4]]; }
    for (const q of quad) { pos.push(...q); nor.push(0, facing, 0); }
  }
  return made(pos, nor);
}

/** A band round at radius r from height y0 to y1, facing out (+1) or in (-1). */
function tube(r: number, y0: number, y1: number, facing: 1 | -1): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const a = (i / SEGMENTS) * 2 * Math.PI, b = ((i + 1) / SEGMENTS) * 2 * Math.PI;
    const p = (t: number, y: number) => [r * Math.cos(t), y, r * Math.sin(t)];
    // Going round from a to b and up, a face winds facing in; swap two corners to face out.
    const quad = [p(a, y0), p(b, y0), p(b, y1), p(a, y0), p(b, y1), p(a, y1)];
    if (facing > 0) { [quad[1], quad[2]] = [quad[2], quad[1]]; [quad[4], quad[5]] = [quad[5], quad[4]]; }
    for (const q of quad) { pos.push(...q); nor.push((facing * q[0]) / r, 0, (facing * q[2]) / r); }
  }
  return made(pos, nor);
}

function made(pos: number[], nor: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
