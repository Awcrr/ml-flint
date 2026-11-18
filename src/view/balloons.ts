//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The balloon drop when a room is solved. Balloons in the room's colours come down from above the ceiling, only where
// the camera watching cannot see them come through it, sway as they fall, bounce off the machine, the robot and each
// other, and settle on the floor. They are only drawn: the simulation never feels them. Fewer come down for a person
// who had hints, and none for one who watched the solution. A click on one bursts it, in a flash and shreds of its skin.

import * as THREE from 'three';
import type { RoomDesc } from '../core/types.ts';
import { OUTLINE_INK, outlineOf, shade, type Palette } from './style.ts';
import { setLayer } from './layers.ts';
import type { Help } from './figure.ts';

/** A sphere a balloon bounces off: the robot is a few of them. */
export interface Sphere { at: THREE.Vector3; r: number }

export interface Balloons {
  group: THREE.Group;
  /**
   * Let them go `delay` seconds from now, falling around `around` and in view of `shot`, the camera they are watched
   * from, but never through the part of the ceiling it sees: as many as the person's `help` earns (see countFor).
   */
  drop(shot: THREE.Camera, around: THREE.Vector3, delay: number, help: Help): void;
  /** Move them on by `dt`, bouncing off the parts of the machine (`solids`) and `spheres`. */
  update(dt: number, solids: THREE.Mesh[], spheres: Sphere[]): void;
  /**
   * Burst the balloon a click along `ray` lands on: the nearest there, if it is in sight, not behind the machine or
   * the robot. It goes in a flash and shreds of its skin, which fall and lie where they land, and shoves the balloons
   * near it away. Where it was, and how many are left, or null if the click found none.
   */
  pop({ ray }: { ray: THREE.Ray }): { at: THREE.Vector3; left: number } | null;
  /** Whether a click along `ray` would burst one. */
  aimedAt({ ray }: { ray: THREE.Ray }): boolean;
}

/** How many, and how big (radius, metres). */
const COUNT = 42, SIZE = [0.13, 0.17];
/**
 * How many come down: all of them for a room solved unaided; with hints, 24 for one, 16 for two, 12 for three and so on
 * down to 8; and none once the solution was watched.
 */
const countFor = (help: Help) => (help.watched ? 0 : help.hints ? Math.max(8, Math.round(48 / (help.hints + 1))) : COUNT);
/** What is left of gravity once the air holds a balloon up, and how fast they fall at most (m/s²; m/s). */
const SINK = 2.4, FALL = [0.95, 1.35];
/** How hard they are pushed side to side as they fall (m/s²), and how fast that swings (Hz). */
const SWAY = 1.8, SWAY_RATE = [0.45, 0.9];
/** How much of its speed into a surface a balloon keeps when it bounces, and the speed below which it just stops. */
const BOUNCE = 0.62, STOP = 0.12;
/** How quickly sliding along the floor dies away, and how stiffly a balloon rights itself (per second). */
const RUB = 3, RIGHT = 9;
/** How far below its middle the knot hangs, in radii. */
const KNOT = 1.36;
/** The longest step taken at once (seconds): fast enough not to pass through anything a balloon could. */
const STEP = 1 / 120;
/** How far round its middle a click still finds a balloon, in radii: as far as its neck, and a little forgiving. */
const AIM = 1.2;
/** How many shreds a burst leaves, and how big they are, as a share of the balloon's radius. */
const SHREDS = 9, SHRED = 0.32;
/**
 * How fast shreds fly off (m/s), how much of gravity they feel through the air (m/s²), how quickly the air slows them
 * (per second), and how fast they tumble (radians a second).
 */
const FLING = [1.4, 2.8], SHRED_SINK = 6, SHRED_DRAG = 3.2, TUMBLE = [8, 22];
/** How far a burst shoves the balloons near it (metres), how hard at its middle (m/s), and how long its flash lasts (seconds). */
const BLAST = 0.8, SHOVE = 1.7, FLASH = 0.2;

/** The same numbers for the same room, so a solved room always looks the same. */
function seeded(text: string): () => number {
  let a = 0;
  for (const c of text) a = (Math.imul(a ^ c.charCodeAt(0), 2654435761) + 1) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A balloon of radius 1: round above, drawn out below to the neck. */
function balloonShape(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 28; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 28;
    let x = Math.cos(a), y = Math.sin(a);
    if (y < 0) { x *= 1 - 0.3 * (-y) ** 2.4; y *= 1.24; }
    pts.push(new THREE.Vector2(Math.max(x, 0), y));
  }
  return new THREE.LatheGeometry(pts, 36);
}

/**
 * A toon balloon's skin: the room's flat bands, a hard-edged shine where the key light glances off towards the eye,
 * and a pale band round its rim, as if lit through.
 */
function skin(base: THREE.MeshToonMaterial, colour: string): THREE.MeshToonMaterial {
  const m = base.clone();
  m.color.set(colour);
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', /* glsl */ `
      #if NUM_DIR_LIGHTS > 0
      {
        float shine = dot( normal, normalize( directionalLights[ 0 ].direction + geometryViewDir ) );
        float rim = 1.0 - saturate( dot( normal, geometryViewDir ) );
        outgoingLight = mix( outgoingLight, outgoingLight * 1.22 + 0.06, smoothstep( 0.62, 0.64, rim ) );
        outgoingLight = mix( outgoingLight, vec3( 1.0 ), 0.9 * smoothstep( 0.962, 0.968, shine ) );
      }
      #endif
      #include <opaque_fragment>`);
  };
  return m;
}

interface Balloon {
  /** Where it is, upright and unsquashed: `squash` flattens it along the vertical, `spin` turns it within. */
  root: THREE.Group;
  spin: THREE.Group;
  shadow: THREE.Mesh;
  r: number;
  p: THREE.Vector3;
  v: THREE.Vector3;
  /** How fast it turns (radians a second, about each axis). */
  w: THREE.Vector3;
  fall: number;
  sway: [number, number, number];
  /** Which way its top leans once it lies on the floor, the knot down to one side. */
  lie: THREE.Vector3;
  /** How far it is squashed, and how fast that is springing back. */
  squash: number;
  squashRate: number;
  /** Whether it rested on something on the last step. */
  resting: boolean;
  colour: THREE.Color;
}

/** A shred of a burst balloon: where it is, how fast it goes, how it is turned and tumbling, and whether it lies still. */
interface Shred { p: THREE.Vector3; v: THREE.Vector3; turn: THREE.Quaternion; tumble: THREE.Vector3; size: number; lying: boolean }

/** A jagged scrap of rubber, about 1 across, lying in its own x-y plane. */
function shredShape(): THREE.BufferGeometry {
  const corners: [number, number][] = [[-0.5, -0.28], [0.08, -0.5], [0.22, -0.18], [0.52, -0.1], [0.3, 0.46], [-0.1, 0.22], [-0.46, 0.4]];
  const shape = new THREE.Shape();
  shape.moveTo(...corners[0]);
  for (const corner of corners.slice(1)) shape.lineTo(...corner);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

/** A burst, as a comic draws one: a star of uneven spikes reaching out to 1, in its own x-y plane. */
function burstShape(): THREE.BufferGeometry {
  const spikes = 9, reach = [1, 0.78, 0.94, 0.7, 1, 0.82, 0.9, 0.74, 0.96];
  const shape = new THREE.Shape();
  for (let i = 0; i < 2 * spikes; i++) {
    const a = (Math.PI * i) / spikes, out = i % 2 === 0 ? reach[i / 2] : 0.42;
    if (i === 0) shape.moveTo(out * Math.cos(a), out * Math.sin(a));
    else shape.lineTo(out * Math.cos(a), out * Math.sin(a));
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

export function buildBalloons(desc: RoomDesc, palette: Palette, toon: (c: string) => THREE.MeshToonMaterial): Balloons {
  const group = new THREE.Group();
  group.visible = false;
  const [w, h, d] = desc.size;
  const random = seeded(desc.id);
  const pick = ([lo, hi]: number[]) => lo + (hi - lo) * random();

  const shape = balloonShape();
  const neck = new THREE.CylinderGeometry(0.05, 0.035, 0.1, 10).translate(0, -1.27, 0);
  const lip = new THREE.TorusGeometry(0.055, 0.028, 6, 14).rotateX(Math.PI / 2).translate(0, -1.33, 0);
  const blot = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
  const colours = [...palette.accents, palette.goal];
  const skins = colours.map((c) => skin(toon(c), c));
  const knots = colours.map((c) => toon(shade(c, -0.18)));

  const balloons: Balloon[] = [];
  /** The ones let go: the first so many. */
  let falling: Balloon[] = [];
  for (let i = 0; i < COUNT; i++) {
    const k = i % colours.length;
    const r = pick(SIZE);
    const root = new THREE.Group(), spin = new THREE.Group();
    const body = new THREE.Mesh(shape, skins[k]);
    // The outline is a fixed width, about a centimetre, however big the balloon.
    body.add(outlineOf(body, 0.011 / r));
    spin.add(body, new THREE.Mesh(neck, knots[k]), new THREE.Mesh(lip, knots[k]));
    spin.scale.setScalar(r);
    root.add(spin);
    group.add(root);
    // A soft shadow on the floor, a layer forward as the robot's is.
    const shadow = new THREE.Mesh(blot, new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthWrite: false }));
    setLayer(shadow.material as THREE.Material, 2);
    shadow.raycast = () => {};
    group.add(shadow);
    const tilt = pick([0.9, 1.25]), heading = pick([0, 2 * Math.PI]);
    balloons.push({
      root, spin, shadow, r, p: new THREE.Vector3(), v: new THREE.Vector3(), w: new THREE.Vector3(),
      fall: pick(FALL), sway: [pick(SWAY_RATE) * 2 * Math.PI, pick([0, 2 * Math.PI]), pick([0, 2 * Math.PI])],
      lie: new THREE.Vector3(Math.sin(tilt) * Math.cos(heading), Math.cos(tilt), Math.sin(tilt) * Math.sin(heading)),
      squash: 0, squashRate: 0, resting: false, colour: new THREE.Color(colours[k]),
    });
    spin.quaternion.setFromAxisAngle(new THREE.Vector3(pick([-1, 1]), 0, pick([-1, 1])).normalize(), pick([0, 0.3]));
    root.raycast = () => {};
  }

  // The shreds of every balloon burst, drawn as one, each in its balloon's colour: room for all of them.
  const shredSkin = toon('#ffffff').clone();
  shredSkin.side = THREE.DoubleSide;
  const shredMeshes = new THREE.InstancedMesh(shredShape(), shredSkin, COUNT * SHREDS);
  for (let i = 0; i < COUNT * SHREDS; i++) shredMeshes.setColorAt(i, new THREE.Color('#ffffff'));
  shredMeshes.count = 0;
  shredMeshes.frustumCulled = false;
  group.add(shredMeshes);
  const shreds: Shred[] = [];
  // A burst's flash, white inked round the edge, a few at a time, each turned to face the click that made it.
  const burst = burstShape();
  const flashes = Array.from({ length: 4 }, () => {
    const flash = new THREE.Group();
    const ink = new THREE.Mesh(burst, new THREE.MeshBasicMaterial({ color: OUTLINE_INK, transparent: true, depthWrite: false }));
    const glare = new THREE.Mesh(burst, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }));
    ink.scale.setScalar(1.12);
    glare.position.z = 0.002;
    flash.add(ink, glare);
    flash.visible = false;
    group.add(flash);
    return { flash, materials: [ink.material, glare.material], age: Infinity, size: 0 };
  });
  group.traverse((o) => { o.raycast = () => {}; });

  let wait = Infinity, time = 0;
  const up = new THREE.Vector3(0, 1, 0), face = new THREE.Vector3(0, 0, 1);
  const tmp = new THREE.Vector3(), local = new THREE.Vector3(), n = new THREE.Vector3(), turn = new THREE.Quaternion();
  const inverse = new THREE.Matrix4(), placed = new THREE.Matrix4(), scaled = new THREE.Vector3();
  const sphere = new THREE.Sphere(), crossing = new THREE.Vector3(), raycaster = new THREE.Raycaster();
  /** The parts of the machine as last drawn, which hide a balloon behind them from a click. */
  let lastSolids: THREE.Mesh[] = [];
  /** The parts of the machine this frame: each one's box in its own frame, and a sphere around it to skip it quickly. */
  let boxes: { box: THREE.Box3; world: THREE.Matrix4; inverse: THREE.Matrix4; at: THREE.Vector3; reach: number }[] = [];
  /** The robot's spheres, and how fast each moved over the last frame. */
  let solidsOf: { at: THREE.Vector3; r: number; v: THREE.Vector3 }[] = [];
  let lastSpheres: THREE.Vector3[] = [];

  /** Bounce a balloon off a surface whose outward normal is `normal`, moving at `with` (or still). */
  const bounce = (b: Balloon, normal: THREE.Vector3, depth: number, moving?: THREE.Vector3) => {
    b.p.addScaledVector(normal, depth);
    const rel = tmp.copy(b.v);
    if (moving) rel.sub(moving);
    const into = rel.dot(normal);
    if (into < 0) {
      // Squashed by how hard it came down, and back out to just under its speed in, unless that is a mere nudge.
      if (normal.y > 0.5) b.squashRate -= Math.min(1.4, -into) * 2.4;
      b.v.addScaledVector(normal, -into * (-into < STOP ? 1 : 1 + BOUNCE));
    }
    if (normal.y > 0.5) b.resting = true;
  };

  /** The balloon a click along `ray` lands on, if any is in sight there: the nearest, not behind a part or the robot. */
  const sighted = (ray: THREE.Ray): Balloon | null => {
    if (!group.visible) return null;
    let nearest: Balloon | null = null, distance = Infinity;
    for (const b of falling) {
      // Still above the ceiling, out of sight.
      if (b.p.y - b.r > h) continue;
      if (!ray.intersectSphere(sphere.set(b.root.position, AIM * b.r), crossing)) continue;
      const far = crossing.distanceTo(ray.origin);
      if (far < distance) { nearest = b; distance = far; }
    }
    if (!nearest) return null;
    raycaster.ray.copy(ray);
    raycaster.far = distance;
    if (raycaster.intersectObjects(lastSolids, false).length) return null;
    for (const s of solidsOf) {
      if (ray.intersectSphere(sphere.set(s.at, s.r), crossing) && crossing.distanceTo(ray.origin) < distance) return null;
    }
    return nearest;
  };

  /**
   * Where a shred at `p` that has gone into a part of the machine comes out, through the nearest face, and the way that
   * face looks; or null if it is in none.
   */
  const landing = (p: THREE.Vector3): { at: THREE.Vector3; facing: THREE.Vector3 } | null => {
    for (const s of boxes) {
      if (p.distanceTo(s.at) > s.reach) continue;
      local.copy(p).applyMatrix4(s.inverse);
      if (!s.box.containsPoint(local)) continue;
      // Out through the nearest face.
      let best = Infinity, axisOut = 0, outward = 1;
      for (let a = 0; a < 3; a++) {
        const below = local.getComponent(a) - s.box.min.getComponent(a), above = s.box.max.getComponent(a) - local.getComponent(a);
        if (below < best) { best = below; axisOut = a; outward = -1; }
        if (above < best) { best = above; axisOut = a; outward = 1; }
      }
      const facing = n.set(0, 0, 0).setComponent(axisOut, outward).transformDirection(s.world).clone();
      local.setComponent(axisOut, outward > 0 ? s.box.max.getComponent(axisOut) : s.box.min.getComponent(axisOut));
      return { at: local.clone().applyMatrix4(s.world), facing };
    }
    return null;
  };

  /** Lay a shred down on a face looking `facing`, flat and turned however it fell. */
  const lay = (shred: Shred, facing: THREE.Vector3) => {
    shred.turn.setFromUnitVectors(face, facing).multiply(turn.setFromAxisAngle(face, random() * 2 * Math.PI));
    shred.v.set(0, 0, 0);
    shred.lying = true;
  };

  /** Move the shreds on by `dt`: tumbling down through the air, onto the floor or a part's top, and lying there. */
  const moveShreds = (dt: number) => {
    shreds.forEach((shred, i) => {
      if (!shred.lying) {
        shred.v.y -= SHRED_SINK * dt;
        shred.v.multiplyScalar(Math.exp(-SHRED_DRAG * dt));
        shred.p.addScaledVector(shred.v, dt);
        const rate = shred.tumble.length();
        if (rate > 1e-6) shred.turn.premultiply(turn.setFromAxisAngle(n.copy(shred.tumble).divideScalar(rate), rate * dt));
        for (const [a, half] of [[0, w / 2], [2, d / 2]] as const) {
          if (Math.abs(shred.p.getComponent(a)) < half - 0.01) continue;
          shred.p.setComponent(a, Math.sign(shred.p.getComponent(a)) * (half - 0.01));
          shred.v.setComponent(a, -0.3 * shred.v.getComponent(a));
        }
        // Each a hair above the last, so those lying across each other never fight over which is on top.
        const floor = 0.004 + i * 0.00002;
        // Into a part: lying on it if its face there looks up, else glancing off and falling on.
        const onto = landing(shred.p);
        if (onto) {
          shred.p.copy(onto.at).addScaledVector(onto.facing, 0.003);
          if (onto.facing.y >= 0.5) lay(shred, onto.facing);
          else shred.v.addScaledVector(onto.facing, -1.3 * Math.min(0, shred.v.dot(onto.facing)));
        } else if (shred.p.y <= floor) { shred.p.y = floor; lay(shred, up); }
      }
      shredMeshes.setMatrixAt(i, placed.compose(shred.p, shred.turn, scaled.setScalar(shred.size)));
    });
    shredMeshes.count = shreds.length;
    shredMeshes.instanceMatrix.needsUpdate = true;
    for (const f of flashes) {
      if (f.age > FLASH) { f.flash.visible = false; continue; }
      f.age += dt;
      const u = Math.min(1, f.age / FLASH);
      f.flash.scale.setScalar(f.size * (0.55 + 0.75 * Math.sqrt(u)));
      for (const m of f.materials) m.opacity = 1 - Math.max(0, (u - 0.35) / 0.65) ** 1.5;
    }
  };

  return {
    group,

    drop(shot, around, delay, help) {
      falling = balloons.slice(0, countFor(help));
      if (!falling.length) return;
      balloons.forEach((b) => { b.root.visible = b.shadow.visible = falling.includes(b); });
      shot.updateMatrixWorld();
      const cam = shot.position;
      const seen = (x: number, y: number, z: number) => {
        const s = tmp.set(x, y, z).applyMatrix4(shot.matrixWorldInverse);
        if (s.z > -0.6) return null;
        return tmp.set(x, y, z).project(shot);
      };
      /**
       * Somewhere it falls in sight, mostly near the robot: not so near the camera that it fills the view, nor between
       * the camera and the robot where it would hide it, and not where the camera sees the ceiling it would come down
       * through (unless `anywhere`).
       */
      const toRobot = new THREE.Vector2(around.x - cam.x, around.z - cam.z);
      const spot = (anywhere: boolean): [number, number] | null => {
        for (let tries = 0; tries < 400; tries++) {
          const near = random() < 0.72;
          const g = Math.sqrt(-2 * Math.log(1 - random())) * 1.15, a = random() * 2 * Math.PI;
          const x = near ? around.x + g * Math.cos(a) : (random() - 0.5) * w;
          const z = near ? around.z + g * Math.sin(a) : (random() - 0.5) * d;
          if (Math.abs(x) > w / 2 - 0.25 || Math.abs(z) > d / 2 - 0.25) continue;
          if (Math.hypot(x - cam.x, z - cam.z) < 1.6) continue;
          const along = ((x - cam.x) * toRobot.x + (z - cam.z) * toRobot.y) / toRobot.lengthSq();
          const aside = Math.abs((x - cam.x) * toRobot.y - (z - cam.z) * toRobot.x) / toRobot.length();
          if (along > 0 && along < 1.05 && aside < 0.6) continue;
          const mid = seen(x, 1.1, z);
          if (!mid || Math.abs(mid.x) > 1.08 || Math.abs(mid.y) > 1.1) continue;
          const top = seen(x, h, z);
          if (!anywhere && top && top.y < 1.08 && Math.abs(top.x) < 1.08) continue;
          return [x, z];
        }
        return null;
      };
      const spots: [number, number][] = [];
      while (spots.length < falling.length) {
        const s = spot(false) ?? spot(true);
        if (!s) break;
        spots.push(s);
      }
      // Above the ceiling, the first falling straight through and the rest following on, more of them early.
      falling.forEach((b, i) => {
        const [x, z] = spots[i % Math.max(1, spots.length)] ?? [around.x, around.z];
        b.p.set(x + (random() - 0.5) * 0.1, h + b.r * 1.3 + 0.08 + random() ** 1.4 * 2.6, z + (random() - 0.5) * 0.1);
        b.v.set((random() - 0.5) * 0.3, -b.fall, (random() - 0.5) * 0.3);
        b.w.set((random() - 0.5) * 2, (random() - 0.5) * 2, (random() - 0.5) * 2);
        b.root.position.copy(b.p);
      });
      wait = delay;
      time = 0;
      group.visible = true;
    },

    update(dt, solids, spheres) {
      if (!group.visible || dt <= 0) return;
      wait -= dt;
      if (wait > 0) return;

      lastSolids = solids;
      boxes = [];
      for (const m of solids) {
        m.updateWorldMatrix(true, false);
        const box = m.geometry.boundingBox ?? (m.geometry.computeBoundingBox(), m.geometry.boundingBox!);
        const at = box.getCenter(new THREE.Vector3()).applyMatrix4(m.matrixWorld);
        boxes.push({ box, world: m.matrixWorld, inverse: inverse.copy(m.matrixWorld).invert().clone(), at, reach: box.getSize(tmp).length() / 2 });
      }
      solidsOf = spheres.map((s, i) => {
        const last = lastSpheres[i];
        return { at: s.at, r: s.r, v: last ? s.at.clone().sub(last).divideScalar(dt) : new THREE.Vector3() };
      });
      lastSpheres = spheres.map((s) => s.at.clone());

      const steps = Math.ceil(dt / STEP), sdt = dt / steps;
      for (let k = 0; k < steps; k++) {
        time += sdt;
        for (const b of falling) {
          // Falling: pulled down, held back by the air as the square of its speed, and swayed side to side.
          const drag = SINK / (b.fall * b.fall) * b.v.length();
          b.v.y -= SINK * sdt;
          b.v.multiplyScalar(Math.max(0, 1 - drag * sdt));
          if (!b.resting) {
            const [rate, px, pz] = b.sway;
            b.v.x += SWAY * Math.sin(rate * time + px) * sdt;
            b.v.z += SWAY * Math.cos(rate * 0.83 * time + pz) * sdt;
          }
          b.p.addScaledVector(b.v, sdt);
          b.resting = false;

          // The floor, which an upright balloon meets with its knot before it flops over, and the walls.
          const low = Math.max(b.r, KNOT * b.r * tmp.copy(up).applyQuaternion(b.spin.quaternion).y);
          if (b.p.y < low) bounce(b, up, low - b.p.y);
          for (const [i, half] of [[0, w / 2], [2, d / 2]] as const) {
            const over = Math.abs(b.p.getComponent(i)) + b.r - half;
            if (over > 0 && b.p.y < h) bounce(b, n.set(0, 0, 0).setComponent(i, -Math.sign(b.p.getComponent(i))), over);
          }
          // The machine: the nearest point of each part's box, in the part's own frame.
          for (const s of boxes) {
            if (b.p.distanceTo(s.at) > s.reach + b.r) continue;
            local.copy(b.p).applyMatrix4(s.inverse);
            const c = tmp.copy(local).clamp(s.box.min, s.box.max);
            const gap = local.distanceTo(c);
            if (gap >= b.r) continue;
            if (gap > 1e-6) n.copy(local).sub(c).divideScalar(gap);
            else n.set(0, 1, 0);
            const depth = b.r - gap;
            n.transformDirection(s.world);
            bounce(b, n.clone(), depth);
          }
          // The robot, which may be moving into it.
          for (const s of solidsOf) {
            const gap = b.p.distanceTo(s.at);
            if (gap >= b.r + s.r || gap < 1e-6) continue;
            bounce(b, n.copy(b.p).sub(s.at).divideScalar(gap).clone(), b.r + s.r - gap, s.v);
          }
          // Lying on the floor or a part, it slides to a stop.
          if (b.resting) {
            const rub = Math.exp(-RUB * sdt);
            b.v.x *= rub;
            b.v.z *= rub;
          }
        }
        // Each other: pushed apart half each, and bouncing off.
        for (let i = 0; i < falling.length; i++) {
          const a = falling[i];
          for (let j = i + 1; j < falling.length; j++) {
            const b = falling[j];
            const reach = a.r + b.r;
            n.copy(b.p).sub(a.p);
            const gap = n.length();
            if (gap >= reach || gap < 1e-6) continue;
            n.divideScalar(gap);
            a.p.addScaledVector(n, -(reach - gap) / 2);
            b.p.addScaledVector(n, (reach - gap) / 2);
            const into = tmp.copy(b.v).sub(a.v).dot(n);
            if (into < 0) {
              const push = (-into * (1 + BOUNCE)) / 2;
              a.v.addScaledVector(n, -push);
              b.v.addScaledVector(n, push);
            }
            if (n.y > 0.6) b.resting = true;
            if (n.y < -0.6) a.resting = true;
          }
        }
        // Turning: rolling as it slides along what it rests on, and righting itself, knot down as it falls and to one
        // side once lying.
        for (const b of falling) {
          const top = tmp.copy(up).applyQuaternion(b.spin.quaternion);
          const want = b.resting ? b.lie : n.set(b.v.x * 0.35, 1, b.v.z * 0.35).normalize();
          const right = local.crossVectors(top, want);
          b.w.addScaledVector(right, RIGHT * 2 * sdt).multiplyScalar(Math.exp(-3.5 * sdt));
          if (b.resting) {
            const roll = n.set(b.v.z, 0, -b.v.x).divideScalar(b.r);
            b.w.lerp(roll.add(right.multiplyScalar(RIGHT * 0.25)), 1 - Math.exp(-8 * sdt));
          }
          const angle = b.w.length();
          if (angle > 1e-6) b.spin.quaternion.premultiply(turn.setFromAxisAngle(n.copy(b.w).divideScalar(angle), angle * sdt));
          // The squash springs back, and overshoots a little.
          b.squashRate += (-260 * b.squash - 13 * b.squashRate) * sdt;
          b.squash += b.squashRate * sdt;
        }
      }

      for (const b of falling) {
        // Squashed about where it sits, so it stays on what it landed on.
        const s = THREE.MathUtils.clamp(b.squash, -0.28, 0.22);
        b.root.position.copy(b.p);
        b.root.position.y += b.r * Math.min(0, s);
        b.root.scale.set(1 - s * 0.5, 1 + s, 1 - s * 0.5);
        // Its shadow darkens and tightens as it comes down to the floor.
        const lift = Math.max(0, b.p.y - b.r);
        b.shadow.visible = lift < 1.2;
        b.shadow.position.set(b.p.x, 0.003, b.p.z);
        b.shadow.scale.setScalar(b.r * (0.8 + 0.4 * lift));
        (b.shadow.material as THREE.MeshBasicMaterial).opacity = 0.18 * (1 - lift / 1.2) ** 2;
      }
      moveShreds(dt);
    },

    pop({ ray }) {
      const b = sighted(ray);
      if (!b) return null;
      falling = falling.filter((other) => other !== b);
      b.root.visible = b.shadow.visible = false;
      const at = b.root.position.clone();
      // Shreds flung off all round, mostly out and up, carried on as it was going.
      for (let k = 0; k < SHREDS && shreds.length < COUNT * SHREDS; k++) {
        const out = new THREE.Vector3(random() - 0.5, random() - 0.35, random() - 0.5).normalize();
        const tumble = new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).setLength(pick(TUMBLE));
        shreds.push({
          p: at.clone().addScaledVector(out, b.r * 0.9), v: out.clone().multiplyScalar(pick(FLING)).add(b.v),
          turn: new THREE.Quaternion().setFromUnitVectors(face, out), tumble, size: b.r * SHRED * (0.75 + 0.5 * random()), lying: false,
        });
        shredMeshes.setColorAt(shreds.length - 1, b.colour);
      }
      if (shredMeshes.instanceColor) shredMeshes.instanceColor.needsUpdate = true;
      // The flash, facing back along the click.
      const f = flashes.reduce((oldest, other) => (other.age > oldest.age ? other : oldest));
      f.age = 0;
      f.size = 1.9 * b.r;
      f.flash.position.copy(at);
      f.flash.quaternion.setFromUnitVectors(face, tmp.copy(ray.direction).negate());
      f.flash.rotateZ(random() * 2 * Math.PI);
      f.flash.scale.setScalar(0.55 * f.size);
      f.flash.visible = true;
      for (const m of f.materials) m.opacity = 1;
      // Those near it shoved away, the nearer the harder, and set spinning.
      for (const other of falling) {
        const away = tmp.copy(other.p).sub(at), far = away.length();
        if (far > BLAST || far < 1e-6) continue;
        other.v.addScaledVector(away.divideScalar(far), SHOVE * (1 - far / BLAST));
        other.w.add(new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(4 * (1 - far / BLAST)));
      }
      return { at, left: falling.length };
    },

    aimedAt({ ray }) {
      return sighted(ray) !== null;
    },
  };
}
