//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hydraulics drawn: the fluid in each cylinder's bore and in each reservoir, the lines as pipes full of it, and their
// valves, a glass check valve's ball lifting off its seat while fluid passes. Synced from the simulation every frame.

import * as THREE from 'three';
import type { Sim } from '../core/sim.ts';
import type { RoomDesc } from '../core/types.ts';
import { CONTACT_OUTLINE, OUTLINE, outlineOf, shade } from './style.ts';

/** The fluid's colour, a hydraulic oil's red: no palette's goal or worked colour. */
const FLUID = '#c2185b';
/** A pipe's radius, and a valve's: its body's radius and length, and its ball's radius and lift. */
const PIPE = 0.018;
const VALVE_R = 0.05, VALVE_L = 0.18, BALL = 0.036, BALL_LIFT = 0.05;
const STEEL = '#8c939b';

export interface HydraulicsView {
  group: THREE.Group;
  update(sim: Sim): void;
}

/** The room's hydraulics, or null when it has none. */
export function buildHydraulics(desc: RoomDesc, toon: (colour: string) => THREE.MeshToonMaterial): HydraulicsView | null {
  const h = desc.hydraulics;
  if (!h.pistons.length) return null;
  const group = new THREE.Group();
  const fluid = toon(FLUID);
  const steel = toon(STEEL);
  const up = new THREE.Vector3(0, 1, 0);
  const noPick = (m: THREE.Object3D) => { m.raycast = () => {}; return m; };
  const add = <T extends THREE.Object3D>(m: T, parent: THREE.Object3D = group): T => { parent.add(noPick(m)); return m; };
  /** A unit-tall upright cylinder standing on its base, to be stretched between two points. */
  const column = (r: number) => new THREE.CylinderGeometry(r, r, 1, 28).translate(0, 0.5, 0);
  const stretch = (m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => {
    const d = b.clone().sub(a);
    const len = d.length();
    m.position.copy(a);
    m.scale.set(1, Math.max(len, 1e-4), 1);
    if (len > 1e-6) m.quaternion.setFromUnitVectors(up, d.divideScalar(len));
  };

  // The fluid in each bore, from the barrel's foot to the piston's face: seen through a glass barrel.
  const columns = h.pistons.map((p) => ({ id: p.id, mesh: add(new THREE.Mesh(column(p.radius * 0.97), fluid)) }));

  // The fluid in each reservoir, standing as deep as the simulation says.
  const pools = h.reservoirs.map((r) => {
    const m = add(new THREE.Mesh(column(r.radius * 0.97), fluid));
    m.position.set(...r.at);
    return { id: r.id, mesh: m };
  });

  // Pipes: each line in one run of straight pieces, or two either side of its valve. Pieces meet in balls, and each
  // run ends where its port is now (a cylinder's foot moves with its barrel).
  const pipeGeo = new THREE.CylinderGeometry(PIPE, PIPE, 1, 12).translate(0, 0.5, 0);
  const jointGeo = new THREE.SphereGeometry(PIPE, 12, 8);
  const piece = () => {
    const m = new THREE.Mesh(pipeGeo, fluid);
    m.add(outlineOf(m, CONTACT_OUTLINE));
    return add(m);
  };
  const lines = h.lines.map((l) => {
    const valved = l.check || l.valve !== undefined;
    // The valve sits on the piece of the pipe nearest its point, along it, from `from` to `to`.
    const ends = [l.from, l.to].map((id) => {
      const r = h.reservoirs.find((x) => x.id === id);
      return r ? new THREE.Vector3(r.at[0], r.at[1] + 0.03, r.at[2]) : new THREE.Vector3(...h.pistons.find((x) => x.id === id)!.foot);
    });
    const path = l.path.map((p) => new THREE.Vector3(...p));
    const pts = [ends[0], ...path, ends[1]];
    const at = new THREE.Vector3(...l.at);
    let seg = 0, best = Infinity;
    for (let i = 0; i + 1 < pts.length; i++) {
      const d = new THREE.Line3(pts[i], pts[i + 1]).closestPointToPoint(at, true, new THREE.Vector3()).distanceTo(at);
      if (d < best) { best = d; seg = i; }
    }
    const dir = pts[seg + 1].clone().sub(pts[seg]).normalize();
    if (dir.lengthSq() === 0) dir.set(1, 0, 0);
    const half = dir.clone().multiplyScalar(VALVE_L / 2);
    // The runs, as points: null stands for the port at that end, found anew each frame.
    const runs: (THREE.Vector3 | null)[][] = valved
      ? [[null, ...path.slice(0, seg), at.clone().sub(half)], [at.clone().add(half), ...path.slice(seg), null]]
      : [[null, ...path, null]];
    const drawn = runs.map((run) => ({
      run,
      pieces: run.slice(1).map(() => piece()),
      joints: run.slice(1, -1).map(() => add(new THREE.Mesh(jointGeo, fluid))),
    }));
    let ball: THREE.Mesh | null = null;
    if (valved) {
      const body = add(new THREE.Group());
      body.position.copy(at);
      body.quaternion.setFromUnitVectors(up, dir);
      if (l.check) {
        // A glass body, a dark seat at its upstream end, and the ball, which sits on the seat while the valve is shut.
        add(new THREE.Mesh(new THREE.CylinderGeometry(VALVE_R, VALVE_R, VALVE_L, 24), new THREE.MeshPhongMaterial({
          color: '#dfe9ee', transparent: true, opacity: 0.35, depthWrite: false, shininess: 80,
        })), body);
        for (const s of [-1, 1]) {
          const cap = add(new THREE.Mesh(new THREE.CylinderGeometry(VALVE_R + 0.006, VALVE_R + 0.006, 0.018, 24), steel), body);
          cap.position.y = (s * (VALVE_L - 0.018)) / 2;
          cap.add(noPick(outlineOf(cap, CONTACT_OUTLINE)));
        }
        const seat = add(new THREE.Mesh(new THREE.TorusGeometry(VALVE_R - 0.016, 0.009, 8, 24), toon(shade(STEEL, -0.5))), body);
        seat.rotation.x = Math.PI / 2;
        seat.position.y = -VALVE_L / 2 + 0.03;
        ball = add(new THREE.Mesh(new THREE.SphereGeometry(BALL, 20, 14), toon(shade(STEEL, -0.25))), body);
        ball.add(noPick(outlineOf(ball, CONTACT_OUTLINE)));
      } else {
        // A tap's body: a steel barrel on the pipe. What opens it (a screw, a lever) is the room's own part, set on it.
        const barrel = add(new THREE.Mesh(new THREE.CylinderGeometry(VALVE_R * 0.8, VALVE_R * 0.8, VALVE_L * 0.8, 20), steel), body);
        barrel.add(noPick(outlineOf(barrel, OUTLINE)));
      }
    }
    return { id: l.id, from: l.from, to: l.to, drawn, ball };
  });

  return {
    group,
    update(sim) {
      const f = sim.hydraulics;
      if (!f) return;
      for (const c of columns) {
        const [a, b] = f.column(c.id);
        stretch(c.mesh, new THREE.Vector3(...a), new THREE.Vector3(...b));
        c.mesh.visible = c.mesh.scale.y > 2e-4;
      }
      for (const p of pools) {
        const level = f.level(p.id);
        p.mesh.scale.set(1, Math.max(level, 1e-4), 1);
        p.mesh.visible = level > 1e-3;
      }
      for (const l of lines) {
        const port = (id: string) => new THREE.Vector3(...f.port(id));
        l.drawn.forEach(({ run, pieces, joints }, k) => {
          const pts = run.map((p, i) => p ?? port(i === 0 && k === 0 ? l.from : l.to));
          pieces.forEach((m, i) => stretch(m, pts[i], pts[i + 1]));
          joints.forEach((m, i) => m.position.copy(pts[i + 1]));
        });
        if (l.ball) l.ball.position.y = -VALVE_L / 2 + 0.03 + BALL * 0.75 + f.lift(l.id) * BALL_LIFT;
      }
    },
  };
}
