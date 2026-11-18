//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drawing gears between shafts that are not parallel: a bevel gear's teeth on its cone, a worm's helical thread, a
// rack's teeth, and a universal joint's two yokes and the cross between them.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildBounds, type Sim } from '../core/sim.ts';
import { cross, dot, normalize, quatConj, quatFromEuler, rotate, scale, sub, type Vec3 } from '../core/math.ts';
import { frontRadius, type GearingShape } from '../core/gearing.ts';
import type { RoomDesc } from '../core/types.ts';
import { CONTACT_OUTLINE, outlineOf, shade } from './style.ts';

/** The geometry of a bevel gear, a worm or a rack. */
export function gearingGeometry(shape: GearingShape): THREE.BufferGeometry {
  switch (shape.kind) {
    case 'bevel': return bevel(shape);
    case 'worm': return worm(shape);
    case 'rack': return rack(shape);
  }
}

/**
 * How far a gear's body stands back from its teeth's faces where the two would lie in one plane (metres): enough to
 * keep them apart in the depth buffer across the room, and never more than a tenth of how thick the gear is. Less
 * than the millimetre rooms set a solid disc in from a drawn gear's faces, so the drawn disc still covers it.
 */
export function recess(thickness: number): number {
  return Math.min(0.0006, thickness * 0.1);
}

/** Pieces made one: each gets its normals, drops what the toon look does not use, and comes unindexed. */
function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  return mergeGeometries(parts.map((g) => {
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    g.deleteAttribute('uv');
    return g.index ? g.toNonIndexed() : g;
  }))!;
}

/** A box whose eight corners are put where `corner` says, by the sign of each axis: a tapered tooth. */
function boxOnto(corner: (sx: number, sy: number, sz: number) => Vec3): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(2, 2, 2).toNonIndexed();
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...corner(Math.sign(p.getX(i)), Math.sign(p.getY(i)), Math.sign(p.getZ(i))));
  g.computeVertexNormals();
  return g;
}

/**
 * A bevel gear: its body a cone cut off at both faces, and teeth that stand either side of the pitch cone, running
 * from the back face towards the apex and shrinking towards it, as a real bevel gear's do.
 */
function bevel(s: Extract<GearingShape, { kind: 'bevel' }>): THREE.BufferGeometry {
  const g = (s.cone * Math.PI) / 180, sin = Math.sin(g), cos = Math.cos(g);
  const L = s.radius / sin; // from the apex to the back pitch circle, along the cone
  const f = Math.min(s.height / cos, 0.85 * L); // the teeth's length along the cone
  const apex = -s.height / 2 + s.radius / Math.tan(g);
  const pitch = (2 * Math.PI * s.radius) / s.teeth;
  const up = 0.26 * pitch, down = 0.24 * pitch; // the teeth stand this far out from the pitch cone at the back, and sink this far in
  const parts: THREE.BufferGeometry[] = [];
  const front = (L - f) / L;
  // The teeth end in the body's faces: the body stands a hair back from them, or the two fight where they overlap.
  const back = recess(s.height);
  parts.push(new THREE.CylinderGeometry(Math.max(0.001, frontRadius(s) - front * down * cos), s.radius - down * cos, s.height - 2 * back, 48));
  for (let i = 0; i < s.teeth; i++) {
    const a = (i / s.teeth) * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
    // Down the cone, out of its surface, and round it, at this tooth.
    const along: Vec3 = [sin * ca, -cos, sin * sa], out: Vec3 = [cos * ca, sin, cos * sa], round: Vec3 = [-sa, 0, ca];
    // (Round, out and in towards the apex keep the box's handedness, so its faces stay wound outwards.)
    parts.push(boxOnto((sx, sy, sz) => {
      const at = sz > 0 ? L - f : L, k = at / L;
      const lift = k * (sy > 0 ? up : -down), side = k * sx * (sy > 0 ? 0.13 : 0.27) * pitch;
      return [0, 1, 2].map((j) => at * along[j] + lift * out[j] + side * round[j] + (j === 1 ? apex : 0)) as Vec3;
    }));
  }
  return merge(parts);
}

/**
 * A worm: a shaft with its thread wound round it, right-handed, a ridge of trapezoid section standing out from the
 * pitch cylinder into the wheel's tooth spaces. Several starts wind side by side.
 */
function worm(s: Extract<GearingShape, { kind: 'worm' }>): THREE.BufferGeometry {
  const { radius: r, length: len, starts, pitch: p } = s;
  const lead = starts * p;
  const inner = r - 0.04 * p, outer = r + 0.42 * p, base = 0.27 * p, crest = 0.11 * p;
  // The thread's section, round the way it is swept: out along its lower flank, over its crest, in down its upper one.
  const section: [number, number][] = [[inner, -base], [outer, -crest], [outer, crest], [inner, base]];
  const y0 = -len / 2 + base, y1 = len / 2 - base;
  const turns = Math.max(0, (y1 - y0) / lead), n = Math.max(2, Math.ceil(turns * 36));
  const pos: number[] = [], index: number[] = [];
  const point = (rho: number, y: number, a: number) => { pos.push(rho * Math.cos(a), y, -rho * Math.sin(a)); };
  for (let k = 0; k < starts; k++) {
    const at = (i: number) => ({ y: y0 + ((y1 - y0) * i) / n, a: (2 * Math.PI * k) / starts + (2 * Math.PI * turns * i) / n });
    // Each face its own strip, so its shading runs smooth along the thread and breaks at the thread's edges.
    for (let e = 0; e < 3; e++) {
      const [ra, ya] = section[e], [rb, yb] = section[e + 1];
      const first = pos.length / 3;
      for (let i = 0; i <= n; i++) { const { y, a } = at(i); point(ra, y + ya, a); point(rb, y + yb, a); }
      for (let i = 0; i < n; i++) {
        const A = first + 2 * i, B = A + 1, A2 = A + 2, B2 = A + 3;
        index.push(A, A2, B, B, A2, B2);
      }
    }
    // The thread's two ends, cut square.
    for (const [i, flip] of [[0, false], [n, true]] as const) {
      const { y, a } = at(i);
      const first = pos.length / 3;
      for (const [rho, dy] of section) point(rho, y + dy, a);
      index.push(...(flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]).map((v) => first + v));
    }
  }
  const thread = new THREE.BufferGeometry();
  thread.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  thread.setIndex(index);
  thread.computeVertexNormals();
  return merge([new THREE.CylinderGeometry(r, r, len, 32), thread]);
}

/** A rack: its bar, and on its top face a row of teeth that stand into the pinion's tooth spaces, one at its middle. */
function rack(s: Extract<GearingShape, { kind: 'rack' }>): THREE.BufferGeometry {
  const [l, h, w] = s.size, p = s.pitch;
  const parts: THREE.BufferGeometry[] = [new RoundedBoxGeometry(l, h, w, 2, Math.min(0.006, Math.min(l, h, w) * 0.2))];
  const n = Math.floor((l / 2 - 0.3 * p) / p);
  // A hair narrower than the bar, so their sides do not fight where the teeth sink into it.
  const across = w / 2 - recess(w);
  for (let k = -n; k <= n; k++) {
    parts.push(boxOnto((sx, sy, sz) => [k * p + sx * (sy > 0 ? 0.12 : 0.27) * p, sy > 0 ? h / 2 + 0.42 * p : h / 2 - 0.04 * p, sz * across]));
  }
  return merge(parts);
}

/**
 * Universal joints: a yoke on the end of each shaft, drawn with its body, and the cross between them, which rides on
 * the driver and is turned every frame so one arm lies along each yoke. They are only drawn; the shafts' own parts are
 * what is solid.
 */
export function buildCardans(
  desc: RoomDesc, groups: Map<string, THREE.Group>, toon: (colour: string) => THREE.Material, colour: (body: string) => string,
): { meshes: THREE.Mesh[]; update(sim: Sim): void } {
  const meshes: THREE.Mesh[] = [];
  const crosses: { mesh: THREE.Mesh; driver: string; follower: string; yoke: Vec3; axis: Vec3 }[] = [];
  const body = (id: string) => desc.bodies.find((b) => b.id === id)!;
  /** A world point or direction in a body's frame where the room builds it. */
  const into = (id: string, v: Vec3, point: boolean) => rotate(quatConj(quatFromEuler(body(id).rot)), point ? sub(v, body(id).at) : v);
  const mesh = (geo: THREE.BufferGeometry, c: string, owner: string) => {
    const m = new THREE.Mesh(geo, toon(c));
    m.add(outlineOf(m, CONTACT_OUTLINE));
    m.userData.body = owner;
    meshes.push(m);
    return m;
  };
  for (const c of desc.cardans) {
    const driver = desc.joints.find((j) => j.id === c.driver)!, follower = desc.joints.find((j) => j.id === c.follower)!;
    const a1 = normalize(driver.axis), a2 = normalize(follower.axis);
    const yokes: [string, Vec3, Vec3][] = [[driver.b, a1, c.yoke], [follower.b, a2, normalize(cross(a2, c.yoke))]];
    for (const [id, axis, pins] of yokes) {
      // The yoke's back is on its shaft's side of the cross.
      const { min, max } = buildBounds(body(id));
      const side = Math.sign(dot(sub(scale([min[0] + max[0], min[1] + max[1], min[2] + max[2]], 0.5), c.at), axis)) || -1;
      const back = scale(axis, side);
      const m = mesh(yokeGeometry(c.size), colour(id), id);
      const local = new THREE.Matrix4().makeBasis(v3(into(id, pins, false)), v3(into(id, cross(back, pins), false)), v3(into(id, back, false)));
      local.setPosition(v3(into(id, c.at, true)));
      local.decompose(m.position, m.quaternion, m.scale);
      groups.get(id)!.add(m);
    }
    const cr = mesh(crossGeometry(c.size), shade(colour(driver.b), -0.4), driver.b);
    cr.position.set(...into(driver.b, c.at, true));
    groups.get(driver.b)!.add(cr);
    crosses.push({ mesh: cr, driver: driver.b, follower: follower.b, yoke: into(driver.b, c.yoke, false), axis: into(follower.b, a2, false) });
  }
  const basis = new THREE.Matrix4();
  return {
    meshes,
    update(sim) {
      for (const x of crosses) {
        // In the driver's frame its yoke stands still; the follower's axis is where the follower's body has it now.
        const axis = rotate(quatConj(sim.rotation(x.driver)), rotate(sim.rotation(x.follower), x.axis));
        const u2 = normalize(cross(axis, x.yoke));
        basis.makeBasis(v3(x.yoke), v3(cross(u2, x.yoke)), v3(u2));
        x.mesh.quaternion.setFromRotationMatrix(basis);
      }
    },
  };
}

const v3 = (v: Vec3) => new THREE.Vector3(...v);

/**
 * A yoke in its own frame: its pins' bosses at x = ±1.2 size, its arms running back along +z to a bar, and a hub
 * that reaches 2.5 size back from the cross, where its shaft's own part meets it.
 */
function yokeGeometry(size: number): THREE.BufferGeometry {
  const s = size;
  const parts: THREE.BufferGeometry[] = [];
  for (const x of [-1, 1]) {
    parts.push(new THREE.BoxGeometry(0.22 * s, 0.5 * s, 1.3 * s).translate(1.2 * s * x, 0, 0.55 * s));
    parts.push(new THREE.CylinderGeometry(0.27 * s, 0.27 * s, 0.3 * s, 16).rotateZ(Math.PI / 2).translate(1.2 * s * x, 0, 0));
  }
  parts.push(new THREE.BoxGeometry(2.62 * s, 0.5 * s, 0.32 * s).translate(0, 0, 1.2 * s));
  parts.push(new THREE.CylinderGeometry(0.34 * s, 0.34 * s, 1.2 * s, 20).rotateX(Math.PI / 2).translate(0, 0, 1.9 * s));
  return merge(parts);
}

/** The cross: an arm along x into the driver's yoke, one along z into the follower's, and a block where they meet. */
function crossGeometry(size: number): THREE.BufferGeometry {
  const s = size;
  return merge([
    new THREE.CylinderGeometry(0.17 * s, 0.17 * s, 2.3 * s, 14).rotateZ(Math.PI / 2),
    new THREE.CylinderGeometry(0.17 * s, 0.17 * s, 2.3 * s, 14).rotateX(Math.PI / 2),
    new THREE.BoxGeometry(0.55 * s, 0.55 * s, 0.55 * s),
  ]);
}
