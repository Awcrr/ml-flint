//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Parts that break, drawn: shear pins through their joints, the pieces that come off (a pin that sheared, the shards
// of a body that shattered) falling and lying where they land, and the two loose ends of a cord that snapped. A
// shattered body and the handles of a broken joint are hidden. All of it is read from the simulation each frame, so a
// reset, or a recording played back, draws what the room holds.

import * as THREE from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import type { Sim } from '../core/sim.ts';
import type { Breakage, LooseEnd, Piece } from '../core/breaking.ts';
import type { CableDef, PinDef, RoomDesc } from '../core/types.ts';
import { CONTACT_OUTLINE, outlineOf } from './style.ts';

/** A pin's steel. */
const STEEL = '#7d838b';
/** How thick a rope or cable is drawn (metres across): a cord that breaks is drawn thinner the weaker it is. */
const CORD = 0.02;

/**
 * How thick to draw a cable, as a share of an ordinary one: a cord that breaks is thinner the weaker it is, its cross
 * section in step with its strength, from 6 mm across at 75 N or less to the ordinary 2 cm at 800 N and more.
 */
export function cordWidth(c: CableDef): number {
  return c.breaks === undefined ? 1 : Math.max(0.3, Math.min(1, Math.sqrt(c.breaks / 800)));
}

export interface BreakageView {
  /** Draw what has broken where it is now: after the bodies are placed, which it may hide. */
  update(sim: Sim): void;
}

export function buildBreakage(
  desc: RoomDesc,
  scene: THREE.Scene,
  parts: { groups: Map<string, THREE.Group>; meshesOf: Map<string, THREE.Mesh[]>; rope: THREE.Material; toon: (c: string) => THREE.MeshToonMaterial },
): BreakageView | null {
  // A cord that burns through parts as one that snaps does (see fire.ts).
  const snapping = desc.cables.filter((c) => c.breaks !== undefined || c.burns);
  if (!desc.pins.length && !snapping.length && !desc.joints.some((j) => j.breaks !== undefined) && !desc.bodies.some((b) => b.brittle !== undefined)) return null;
  const steel = parts.toon(STEEL);
  const up = new THREE.Vector3(0, 1, 0);

  /** A pin: a shank along Y through its middle, with a head on one end. */
  const pinMesh = (p: PinDef): THREE.Group => {
    const g = new THREE.Group();
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(p.radius, p.radius, p.length, 14), steel);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 1.8, p.radius * 1.8, p.radius * 0.9, 18), steel);
    head.position.y = p.length / 2;
    for (const m of [shank, head]) { m.add(outlineOf(m, CONTACT_OUTLINE)); m.raycast = () => {}; g.add(m); }
    scene.add(g);
    return g;
  };
  const pins = desc.pins.map((p) => ({ def: p, mesh: pinMesh(p) }));

  // The handles on each joint, to hide once it breaks.
  const handlesOf = new Map<string, THREE.Object3D[]>();
  for (const h of desc.handles) {
    parts.groups.get(h.body)!.traverse((o) => {
      if (o.userData.handle === h.id && o.parent && !(handlesOf.get(h.joint) ?? []).includes(o.parent)) {
        (handlesOf.get(h.joint) ?? handlesOf.set(h.joint, []).get(h.joint)!).push(o.parent);
      }
    });
  }

  // Pieces that came off, made as they appear; all made again for a new breakage (after a reset).
  let drawnFor: Breakage | null = null;
  const pieceMeshes: THREE.Object3D[] = [];
  const pieceMesh = (p: Piece): THREE.Object3D => {
    if (p.pin) return pinMesh(p.pin);
    // A shard is of the stuff its part is made of: glass stays glass, a little clearer than a pane so it shows, and unlined.
    const source = parts.meshesOf.get(p.body!)![p.part!];
    const glass = source.material instanceof THREE.MeshPhongMaterial;
    const material = glass ? (source.material as THREE.MeshPhongMaterial).clone() : source.material;
    if (glass) Object.assign(material, { opacity: 0.6, depthWrite: true });
    const m = new THREE.Mesh(new ConvexGeometry(p.points!.map((v) => new THREE.Vector3(...v))), material);
    if (!glass) m.add(outlineOf(m, CONTACT_OUTLINE));
    m.raycast = () => {};
    scene.add(m);
    return m;
  };

  // Loose ends: each a run of rope pieces, a few short strands frayed at its tip.
  const pieceGeo = new THREE.CylinderGeometry(CORD / 2, CORD / 2, 1, 8).translate(0, 0.5, 0);
  const ends = snapping.map((c) => ({ def: c, width: cordWidth(c), pool: [] as THREE.Mesh[] }));
  const segment = (pool: THREE.Mesh[], k: number, a: THREE.Vector3, b: THREE.Vector3, width: number): number => {
    let m = pool[k];
    if (!m) { m = new THREE.Mesh(pieceGeo, parts.rope); m.raycast = () => {}; scene.add(m); pool.push(m); }
    const len = a.distanceTo(b);
    m.visible = len > 1e-4;
    m.position.copy(a);
    m.scale.set(width, Math.max(len, 1e-4), width);
    m.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
    return k + 1;
  };

  return {
    update(sim) {
      const b = sim.breakage;
      if (!b) return;
      for (const [id, g] of parts.groups) if (b.broken(id)) g.visible = false;
      for (const [joint, hs] of handlesOf) for (const h of hs) h.visible = !b.broken(joint);
      for (const p of pins) {
        const pose = b.broken(p.def.id) ? null : b.pinPose(p.def.id);
        p.mesh.visible = pose !== null;
        if (pose) { p.mesh.position.set(...pose.at); p.mesh.quaternion.set(...pose.rot); }
      }
      if (drawnFor !== b) {
        for (const m of pieceMeshes) scene.remove(m);
        pieceMeshes.length = 0;
        drawnFor = b;
      }
      while (pieceMeshes.length < b.pieces.length) pieceMeshes.push(pieceMesh(b.pieces[pieceMeshes.length]));
      b.pieces.forEach((p, i) => {
        const pose = b.piecePose(p, sim.steps);
        pieceMeshes[i].position.set(...pose.at);
        pieceMeshes[i].quaternion.set(...pose.rot);
      });
      for (const e of ends) {
        let k = 0;
        if (b.broken(e.def.id)) for (const end of b.looseEnds(e.def.id)) k = drawEnd(sim, end, e.pool, k, e.width);
        for (; k < e.pool.length; k++) e.pool[k].visible = false;
      }
    },
  };

  /**
   * One loose end: the rope from where it is tied through the points it still runs over, then what is left of it
   * hanging from the last, down to whatever is below and lying along that, away from the body it is tied to, with its
   * tip frayed.
   */
  function drawEnd(sim: Sim, end: LooseEnd, pool: THREE.Mesh[], k: number, width: number): number {
    const r = (CORD / 2) * width;
    const pts = end.points.map((p) => new THREE.Vector3(...p));
    for (let i = 0; i + 1 < pts.length; i++) k = segment(pool, k, pts[i], pts[i + 1], width);
    const tip = pts[pts.length - 1].clone();
    // Away from the body it hangs from, level; from the room, away from the point before.
    const owner = end.bodies[end.bodies.length - 1];
    const from = owner !== null ? new THREE.Vector3(...sim.position(owner)) : pts.length > 1 ? pts[pts.length - 2] : tip.clone().add(new THREE.Vector3(-1, 0, 0));
    const away = tip.clone().sub(from).setY(0);
    if (away.lengthSq() < 1e-6) away.set(1, 0, 0);
    away.normalize();
    // Off the edge of the body it is tied to before it drops, so it does not hang through it.
    let left = end.tail;
    if (owner !== null) {
      const box = sim.bounds(owner);
      const out = Math.min(left, edgeDistance(tip, away, box) + r * 2);
      const next = tip.clone().addScaledVector(away, out);
      k = segment(pool, k, tip, next, width);
      tip.copy(next);
      left -= out;
    }
    // Down to whatever is below, then along it, stepping down over edges, until the rope runs out.
    const STEP = 0.03;
    for (let n = 0; n < 40 && left > 1e-3; n++) {
      const floor = (sim.surfaceBelow(tip.x, tip.z, tip.y - r) ?? [0, 0, 0])[1] + r;
      if (tip.y - floor > 1e-3) {
        const drop = Math.min(left, tip.y - floor);
        const next = tip.clone().setY(tip.y - drop);
        k = segment(pool, k, tip, next, width);
        tip.copy(next);
        left -= drop;
        continue;
      }
      const step = Math.min(left, STEP);
      const next = tip.clone().addScaledVector(away, step);
      k = segment(pool, k, tip, next, width);
      tip.copy(next);
      left -= step;
    }
    // The frayed tip: three short strands splayed from where it ends.
    const along = pts.length > 1 || end.tail > 0 ? tip.clone().sub(pool[k - 1]?.position ?? tip).normalize() : away;
    const side = new THREE.Vector3().crossVectors(along, up);
    if (side.lengthSq() < 1e-6) side.copy(away);
    side.normalize();
    for (const s of [-1, 0, 1]) {
      const dir = along.clone().addScaledVector(side, 0.55 * s).add(new THREE.Vector3(0, 0.15 * Math.abs(s), 0)).normalize();
      k = segment(pool, k, tip, tip.clone().addScaledVector(dir, 0.03), width * 0.4);
    }
    return k;
  }
}

/** How far from `at`, going level along `dir`, before leaving a box (0 if outside it). */
function edgeDistance(at: THREE.Vector3, dir: THREE.Vector3, box: { min: number[]; max: number[] }): number {
  let t = Infinity;
  for (const [i, a] of [[0, 'x'], [2, 'z']] as const) {
    const d = dir[a];
    if (Math.abs(d) < 1e-6) continue;
    t = Math.min(t, ((d > 0 ? box.max[i] : box.min[i]) - at[a]) / d);
  }
  return Number.isFinite(t) ? Math.max(0, t) : 0;
}
